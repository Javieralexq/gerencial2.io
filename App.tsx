
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Printer, 
  BrainCircuit, 
  ChevronDown, 
  ChevronUp, 
  Save, 
  Plus, 
  Trash2,
  FileText,
  Info,
  Download,
  History,
  Check,
  FileDown,
  Loader2,
  Table,
  ShieldCheck
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { InspectionData, InspectionItem, RatingValue, ActionPlanRow } from './types';
import { INITIAL_ITEMS, COMPANY_INFO, GRAVITY_LEVELS, getComplianceLevel, getComplianceColor } from './constants';
import { analyzeInspection } from './services/geminiService';

// Logo reconstructed based on the provided reference image (red molecules + bold black text)
const PolycoasLogo = () => (
  <div className="flex flex-col items-center">
    <div className="w-16 h-12 relative flex items-center justify-center mb-1">
      <svg viewBox="0 0 100 80" className="w-full h-full drop-shadow-sm">
        {/* Molecular structure - red circles and red connections as seen in the reference */}
        <g stroke="#ff3333" strokeWidth="3" fill="none">
          {/* Circles */}
          <circle cx="50" cy="12" r="6" />
          <circle cx="35" cy="27" r="6" />
          <circle cx="65" cy="27" r="6" />
          <circle cx="50" cy="42" r="6" />
          <circle cx="35" cy="57" r="6" />
          <circle cx="65" cy="57" r="6" />
          <circle cx="50" cy="72" r="6" />
          
          {/* Red Connections */}
          <line x1="50" y1="18" x2="35" y2="21" />
          <line x1="50" y1="18" x2="65" y2="21" />
          <line x1="35" y1="33" x2="50" y2="36" />
          <line x1="65" y1="33" x2="50" y2="36" />
          <line x1="50" y1="48" x2="35" y2="51" />
          <line x1="50" y1="48" x2="65" y2="51" />
          <line x1="35" y1="63" x2="50" y2="66" />
          <line x1="65" y1="63" x2="50" y2="66" />
        </g>
      </svg>
    </div>
    <div className="flex items-center -mt-2">
      <span className="text-xl font-[1000] tracking-tighter text-black leading-none uppercase">POLYCOAS</span>
      <span className="text-[12px] font-[1000] text-black ml-0.5 leading-none mt-1">!</span>
    </div>
  </div>
);

export default function App() {
  const reportRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState<InspectionData>({
    objective: '',
    inspector: '',
    area: '',
    workersCount: '',
    supervisor: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    periodicity: '',
    type: 'PLANEADA',
    items: INITIAL_ITEMS,
    actionPlan: [],
    registratorName: '',
    registratorRole: '',
    registratorDate: new Date().toISOString().split('T')[0]
  });

  const [history, setHistory] = useState<any[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting'>('idle');
  const [aiAnalysis, setAiAnalysis] = useState<{ summary: string, critical_risk: string, top_recommendations: string[] } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showPlan, setShowPlan] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('polycoas_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const stats = useMemo(() => {
    const counts = {
      cumple: formData.items.filter(i => i.rating === 2).length,
      parcial: formData.items.filter(i => i.rating === 1).length,
      noCumple: formData.items.filter(i => i.rating === 0).length,
      unrated: formData.items.filter(i => i.rating === null).length
    };
    const score = (counts.cumple * 2) + (counts.parcial * 1);
    const level = getComplianceLevel(score);
    return { ...counts, score, level };
  }, [formData.items]);

  const chartData = [
    { name: 'Cumple', value: stats.cumple, color: '#22c55e' },
    { name: 'Parcial', value: stats.parcial, color: '#f97316' },
    { name: 'No Cumple', value: stats.noCumple, color: '#ef4444' },
  ];

  const handleRatingChange = (id: number, rating: RatingValue) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, rating } : item)
    }));
  };

  const addActionPlanRow = () => {
    const newRow: ActionPlanRow = {
      itemId: 1,
      observation: '',
      cause: '',
      severity: 1,
      plan: '',
      responsible: '',
      targetDate: '',
      executedDate: ''
    };
    setFormData(prev => ({ ...prev, actionPlan: [...prev.actionPlan, newRow] }));
  };

  const updateActionPlanRow = (index: number, field: keyof ActionPlanRow, value: any) => {
    setFormData(prev => ({
      ...prev,
      actionPlan: prev.actionPlan.map((row, i) => i === index ? { ...row, [field]: value } : row)
    }));
  };

  const removeActionPlanRow = (index: number) => {
    setFormData(prev => ({
      ...prev,
      actionPlan: prev.actionPlan.filter((_, i) => i !== index)
    }));
  };

  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeInspection(formData);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleSave = () => {
    setSaveStatus('saving');
    const entry = {
      ...formData,
      stats,
      savedAt: new Date().toISOString()
    };
    const updatedHistory = [entry, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('polycoas_history', JSON.stringify(updatedHistory));
    
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 500);
  };

  const handleExportExcel = () => {
    if (history.length === 0) {
      alert("No hay datos en el historial para exportar. Guarde una inspección primero.");
      return;
    }

    // Define headers - Including all information requested
    const headers = [
      "Fecha Guardado", "Inspector", "Área", "Supervisor", "N° Trabajadores", 
      "Objetivo", "Fecha Inspección", "Hora", "Tipo", "Puntaje", 
      "Nivel Cumplimiento", "Cant. Cumple", "Cant. Parcial", "Cant. No Cumple"
    ];
    
    // Add columns for each item in the checklist (based on standard 17 items)
    for(let i = 1; i <= 17; i++) {
      headers.push(`Item ${i}`);
    }

    // Map history to rows
    const rows = history.map(entry => {
      const itemRatings = entry.items.sort((a: any, b: any) => a.id - b.id).map((item: any) => {
        if (item.rating === 2) return "Cumple";
        if (item.rating === 1) return "Parcial";
        if (item.rating === 0) return "No Cumple";
        return "N/A";
      });

      return [
        entry.savedAt,
        entry.inspector,
        entry.area,
        entry.supervisor,
        entry.workersCount,
        entry.objective.replace(/\n/g, ' '), // sanitize multiline for CSV
        entry.date,
        entry.time,
        entry.type,
        entry.stats.score,
        entry.stats.level,
        entry.stats.cumple,
        entry.stats.parcial,
        entry.stats.noCumple,
        ...itemRatings
      ].map(cell => `"${cell || ''}"`).join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Log_Inspecciones_Polycoas_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPdf = async () => {
    if (!reportRef.current) return;
    setExportStatus('exporting');
    
    await new Promise(r => setTimeout(r, 200));

    try {
      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        ignoreElements: (el) => el.classList.contains('no-print-force')
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      
      const orientation = imgWidth > imgHeight * 1.2 ? 'l' : 'p';
      const pdf = new jsPDF({
        orientation: orientation,
        unit: 'px',
        format: [imgWidth, imgHeight]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Inspeccion_${COMPANY_INFO.name}_${formData.date}.pdf`);
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Hubo un error al generar el PDF.');
    } finally {
      setExportStatus('idle');
    }
  };

  const handlePrint = () => window.print();

  return (
    <div className={`min-h-screen pb-20 ${exportStatus === 'exporting' ? 'pdf-export-mode' : ''}`}>
      {/* WEB NAVIGATION BAR */}
      <header className="bg-white border-b sticky top-0 z-50 no-print shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
             <PolycoasLogo />
             <div className="h-10 w-px bg-gray-200 hidden md:block"></div>
             <div>
               <h1 className="text-sm font-black text-black uppercase">Inspección Digital</h1>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">SSMA System v4.0</p>
             </div>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            <button 
              onClick={handleSave}
              className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all ${saveStatus === 'saved' ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
            >
              {saveStatus === 'saved' ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-tighter">Guardar</span>
            </button>
            <button 
              onClick={handleExportExcel}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 transition-colors"
              title="Descargar base de datos acumulada en Excel"
            >
              <Table className="w-4 h-4" />
              <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-tighter">Log Excel</span>
            </button>
            <button 
              onClick={handleExportPdf}
              disabled={exportStatus === 'exporting'}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {exportStatus === 'exporting' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
              <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-tighter">PDF</span>
            </button>
            <button 
              onClick={handleAiAnalysis}
              disabled={isAnalyzing}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
            >
              <BrainCircuit className="w-4 h-4" />
              <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-tighter">IA</span>
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-tighter">Imprimir</span>
            </button>
          </div>
        </div>
      </header>

      <main ref={reportRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* OFFICIAL DOCUMENT HEADER */}
        <div className="border-[2.5px] border-black overflow-hidden bg-white">
          <div className="grid grid-cols-12 min-h-[120px]">
            {/* Cell 1: Logo (Left) */}
            <div className="col-span-3 border-r-[2px] border-black flex flex-col items-center justify-center p-4">
              <PolycoasLogo />
            </div>
            
            {/* Cell 2: Title and Company (Middle) */}
            <div className="col-span-6 border-r-[2px] border-black flex flex-col text-center">
              <div className="h-1/3 border-b-[2px] border-black flex items-center justify-center px-4">
                <h2 className="text-[#ff0000] font-[1000] uppercase text-xl leading-none tracking-tight">POLYCOAS SAC</h2>
              </div>
              <div className="h-1/3 border-b-[2px] border-black flex items-center justify-center px-4">
                <h3 className="text-sm font-[1000] text-black uppercase leading-none tracking-wide">SISTEMA INTEGRADO DE GESTIÓN</h3>
              </div>
              <div className="h-1/3 flex items-center justify-center px-4">
                <h1 className="text-[#0052cc] font-[1000] uppercase text-xl tracking-wider">INSPECCIÓN GERENCIAL</h1>
              </div>
            </div>
            
            {/* Cell 3: Metadata Table (Right) */}
            <div className="col-span-3 flex flex-col text-[11px] font-[1000] uppercase text-black">
              <div className="flex-1 border-b-[2px] border-black flex">
                <div className="w-[45%] border-r-[2px] border-black flex items-center justify-center bg-white px-2">CÓDIGO</div>
                <div className="w-[55%] flex items-center justify-center px-2 text-center text-black font-[1000]">{COMPANY_INFO.code}</div>
              </div>
              <div className="flex-1 border-b-[2px] border-black flex">
                <div className="w-[45%] border-r-[2px] border-black flex items-center justify-center bg-white px-2">VERSIÓN</div>
                <div className="w-[55%] flex items-center justify-center px-2 text-center text-black font-[1000]">{COMPANY_INFO.version}</div>
              </div>
              <div className="flex-1 border-b-[2px] border-black flex">
                <div className="w-[45%] border-r-[2px] border-black flex items-center justify-center bg-white px-2">ÁREA</div>
                <div className="w-[55%] flex items-center justify-center px-2 text-center text-black font-[1000]">{COMPANY_INFO.area}</div>
              </div>
              <div className="flex-1 flex text-black">
                <div className="w-[45%] border-r-[2px] border-black flex items-center justify-center bg-white px-2">PÁGINA</div>
                <div className="w-[55%] flex items-center justify-center px-2 text-center text-black font-[1000]">1 / 2</div>
              </div>
            </div>
          </div>
        </div>

        {/* DATOS GENERALES FORM */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center no-print-force">
            <h2 className="text-xs font-black uppercase tracking-widest text-gray-500">I. INFORMACIÓN GENERAL</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="col-span-1 md:col-span-2 lg:col-span-3">
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Objetivo de la Inspección</label>
              <textarea 
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 h-20 px-3 py-2 border text-sm font-medium"
                value={formData.objective}
                onChange={(e) => setFormData({...formData, objective: e.target.value})}
                placeholder="Defina el alcance de la inspección..."
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Inspector</label>
              <input type="text" className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border text-sm font-bold" value={formData.inspector} onChange={e => setFormData({...formData, inspector: e.target.value})} />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Área Específica</label>
              <input type="text" className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border text-sm font-bold" value={formData.area} onChange={e => setFormData({...formData, area: e.target.value})} />
            </div>
            <div className="relative">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-black text-gray-400 uppercase">N° Trabajadores en Centro Laboral</label>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, workersCount: 'Según el registro'})}
                  className="text-[9px] font-black text-blue-600 hover:text-blue-800 uppercase no-print-force"
                >
                  Usar "Según el registro"
                </button>
              </div>
              <input 
                type="text" 
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border text-sm font-bold" 
                value={formData.workersCount} 
                onChange={e => setFormData({...formData, workersCount: e.target.value})} 
                placeholder="Ej: 15 o Según el registro"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Supervisor Encargado</label>
              <input type="text" className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border text-sm font-bold" value={formData.supervisor} onChange={e => setFormData({...formData, supervisor: e.target.value})} />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Fecha de Inspección</label>
              <input type="date" className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border text-sm font-bold" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
            </div>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Hora</label>
              <input type="time" className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border text-sm font-bold" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
            </div>
            <div className="flex items-center gap-6 mt-4 md:mt-0 col-span-1 md:col-span-2 lg:col-span-1">
                {(['PLANEADA', 'INOPINADA', 'OTRO'] as const).map(type => (
                  <label key={type} className="flex items-center gap-2 text-[11px] font-[1000] text-gray-600 cursor-pointer uppercase">
                    <input 
                      type="radio" 
                      name="type" 
                      checked={formData.type === type} 
                      onChange={() => setFormData({...formData, type})}
                      className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                    />
                    {type}
                  </label>
                ))}
            </div>
          </div>
        </section>

        {/* ANALYTICS SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-4 gap-6 no-print-force">
          <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center">
            <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-6">Puntaje SST</h3>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.filter(d => d.value > 0)}
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center mt-4">
              <div className="text-4xl font-[1000] text-black leading-none">{stats.score} <span className="text-sm text-gray-300 font-bold uppercase">/ 34</span></div>
              <div className={`mt-3 inline-block px-5 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider border-2 ${getComplianceColor(stats.level)} shadow-sm`}>
                {stats.level}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <BrainCircuit className="text-purple-600 w-5 h-5" />
                <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest">Análisis AI</h3>
              </div>
            </div>
            <div className="p-8 flex-1 flex flex-col justify-center">
              {!aiAnalysis ? (
                <div className="text-center space-y-4">
                  <div className="bg-purple-50 p-4 rounded-full w-12 h-12 flex items-center justify-center mx-auto">
                    <BrainCircuit className="text-purple-400 w-6 h-6" />
                  </div>
                  <p className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Esperando interacción...</p>
                </div>
              ) : (
                <div className="space-y-6 animate-fadeIn">
                  <p className="text-gray-700 text-sm leading-relaxed font-medium italic px-4">"{aiAnalysis.summary}"</p>
                  <div className="p-3 bg-red-50 border-l-4 border-red-500 rounded text-[11px] text-red-700 font-[1000] uppercase tracking-wide">
                    {aiAnalysis.critical_risk}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CHECKLIST */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h2 className="text-xs font-black uppercase tracking-widest text-gray-500">II. CRITERIOS DE EVALUACIÓN</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-400 uppercase w-16 text-center">ITEM</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-400 uppercase w-64">CATEGORÍA</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-400 uppercase">CRITERIO</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-400 uppercase w-48 text-center">VALORACIÓN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {formData.items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-all group">
                    <td className="px-4 py-4 text-xs font-[1000] text-gray-300 text-center">{item.id}</td>
                    <td className="px-4 py-4">
                      <span className="text-[10px] font-black text-blue-400 uppercase bg-blue-50 px-2 py-1 rounded">{item.category}</span>
                    </td>
                    <td className="px-4 py-4 text-[13px] font-bold text-gray-700 leading-snug">{item.criterion}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {[
                          { val: 2, label: 'C', color: 'green' },
                          { val: 1, label: 'CP', color: 'orange' },
                          { val: 0, label: 'NC', color: 'red' }
                        ].map(({ val, label, color }) => (
                          <button
                            key={val}
                            onClick={() => handleRatingChange(item.id, val as RatingValue)}
                            className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-[11px] font-black transition-all ${item.rating === val ? `bg-${color}-600 border-${color}-600 text-white shadow-md` : 'bg-white border-gray-100 text-gray-200 hover:border-gray-300 no-print-force'}`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* PLAN DE ACCIÓN */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center no-print-force">
            <h2 className="text-xs font-black uppercase tracking-widest text-gray-500">III. PLAN DE ACCIÓN</h2>
            <button 
                onClick={addActionPlanRow}
                className="px-5 py-2 bg-[#1a1a1a] text-white text-[11px] font-black uppercase rounded-lg hover:bg-black transition-all shadow-sm"
              >
                + Añadir Fila
            </button>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1200px]">
              <thead className="bg-gray-100 border-b-2 border-gray-200">
                <tr>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-500 uppercase w-20 text-center">ITEM</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-500 uppercase">HALLAZGO</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-500 uppercase w-28 text-center">NIVEL</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-500 uppercase">ACCIÓN</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-500 uppercase w-48">RESPONSABLE</th>
                  <th className="px-4 py-4 text-[11px] font-black text-gray-500 uppercase w-36">FECHA</th>
                  <th className="px-4 py-4 w-12 no-print-force"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {formData.actionPlan.length === 0 && (
                   <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-300 text-[12px] font-black uppercase tracking-widest bg-gray-50/30">Sin hallazgos registrados</td></tr>
                )}
                {formData.actionPlan.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 text-center">
                      <input type="number" className="w-12 rounded border-gray-200 text-xs px-1 py-1 font-black text-center" value={row.itemId} onChange={e => updateActionPlanRow(idx, 'itemId', parseInt(e.target.value))} />
                    </td>
                    <td className="px-4 py-3">
                      <input type="text" className="w-full rounded border-gray-200 text-xs px-2 py-1.5 font-medium" value={row.observation} onChange={e => updateActionPlanRow(idx, 'observation', e.target.value)} />
                    </td>
                    <td className="px-4 py-3">
                      <select className="w-full rounded border-gray-200 text-[11px] px-1 py-1.5 font-black text-center" value={row.severity} onChange={e => updateActionPlanRow(idx, 'severity', parseInt(e.target.value))}>
                        {[1,2,3,4,5,6].map(l => <option key={l} value={l}>L{l}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <input type="text" className="w-full rounded border-gray-200 text-xs px-2 py-1.5 font-medium text-blue-600" value={row.plan} onChange={e => updateActionPlanRow(idx, 'plan', e.target.value)} />
                    </td>
                    <td className="px-4 py-3">
                      <input type="text" className="w-full rounded border-gray-200 text-xs px-2 py-1.5 font-bold" value={row.responsible} onChange={e => updateActionPlanRow(idx, 'responsible', e.target.value)} />
                    </td>
                    <td className="px-4 py-3">
                      <input type="date" className="w-full rounded border-gray-200 text-[11px] px-2 py-1.5 font-bold" value={row.targetDate} onChange={e => updateActionPlanRow(idx, 'targetDate', e.target.value)} />
                    </td>
                    <td className="px-4 py-3 text-center no-print-force">
                      <button onClick={() => removeActionPlanRow(idx)} className="text-gray-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* VALIDACIÓN */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h2 className="text-xs font-black uppercase tracking-widest text-gray-500">IV. VALIDACIÓN</h2>
          </div>
          <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-24">
            <div className="flex flex-col items-center">
               <div className="w-full max-w-sm border-b-2 border-black h-20 mb-3"></div>
               <p className="text-[11px] font-[1000] text-black uppercase">FIRMA DEL INSPECTOR</p>
               <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase italic">{formData.inspector || '---'}</p>
            </div>
            <div className="flex flex-col items-center">
               <div className="w-full max-w-sm border-b-2 border-black h-20 mb-3"></div>
               <p className="text-[11px] font-[1000] text-black uppercase">FIRMA DEL SUPERVISOR</p>
               <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase italic">{formData.supervisor || '---'}</p>
            </div>
          </div>
        </section>

        {/* ENHANCED FOOTER */}
        <footer className="border-t-2 border-gray-100 pt-10 pb-16 mt-16 px-2">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <p className="text-[11px] font-[1000] text-gray-900 uppercase tracking-widest leading-none">
                  {COMPANY_INFO.fullName}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-2 py-0.5 bg-gray-900 text-white text-[9px] font-black rounded uppercase tracking-tighter">Documento Controlado</span>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[9px] font-bold rounded uppercase border border-blue-100">SIG-SSMA-V4</span>
                <span className="text-[9px] text-gray-400 font-bold uppercase italic">Confidencial</span>
              </div>
            </div>
            
            <div className="flex flex-col md:items-end space-y-2">
              <div className="flex items-center gap-2 md:justify-end">
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-tighter">RUC:</span>
                <span className="text-[11px] text-gray-800 font-[1000] uppercase">{COMPANY_INFO.ruc}</span>
              </div>
              <div className="flex items-start gap-2 md:justify-end max-w-md md:text-right">
                <span className="text-[10px] text-gray-400 font-black uppercase tracking-tighter shrink-0 mt-0.5">DIR:</span>
                <span className="text-[10px] text-gray-500 font-bold uppercase leading-relaxed tracking-tight">
                  {COMPANY_INFO.address}
                </span>
              </div>
            </div>
          </div>
          
          <div className="mt-12 flex flex-col items-center space-y-4">
             <div className="h-px w-24 bg-gray-200"></div>
             <p className="text-[9px] text-gray-300 font-black uppercase tracking-[0.5em] text-center">
               Innovación y Excelencia en Recubrimientos Industriales
             </p>
             <p className="text-[8px] text-gray-200 font-bold uppercase tracking-widest">
               © {new Date().getFullYear()} POLYCOAS SAC - Todos los derechos reservados
             </p>
          </div>
        </footer>
      </main>

      {/* MOBILE BAR */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-full py-3 px-8 flex justify-around gap-6 md:hidden no-print shadow-2xl z-50">
         <button onClick={handleExportExcel} className="text-emerald-700 flex flex-col items-center">
            <Table className="w-6 h-6" />
            <span className="text-[8px] font-black uppercase mt-1">Excel</span>
         </button>
         <button onClick={handleExportPdf} disabled={exportStatus === 'exporting'} className="text-red-600 flex flex-col items-center">
            {exportStatus === 'exporting' ? <Loader2 className="w-6 h-6 animate-spin" /> : <FileDown className="w-6 h-6" />}
            <span className="text-[8px] font-black uppercase mt-1">PDF</span>
         </button>
         <button onClick={handleSave} className={`flex flex-col items-center ${saveStatus === 'saved' ? 'text-green-500' : 'text-blue-600'}`}>
            {saveStatus === 'saved' ? <Check className="w-6 h-6" /> : <Save className="w-6 h-6" />}
            <span className="text-[8px] font-black uppercase mt-1">Save</span>
         </button>
         <button onClick={handlePrint} className="text-gray-600 flex flex-col items-center">
            <Printer className="w-6 h-6" />
            <span className="text-[8px] font-black uppercase mt-1">Print</span>
         </button>
      </div>
    </div>
  );
}
