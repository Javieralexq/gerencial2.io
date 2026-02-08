
import React from 'react';
import { InspectionItem } from './types';

export const INITIAL_ITEMS: InspectionItem[] = [
  { id: 1, category: 'Liderazgo y Compromiso Gerencial', criterion: 'La política de la empresa POLYCOAS se encuentra publicada y actualizada?', rating: null },
  { id: 2, category: 'Liderazgo y Compromiso Gerencial', criterion: 'Los trabajadores conocen el contenido de las Políticas de SST, hacer preguntas.', rating: null },
  { id: 3, category: 'Liderazgo y Compromiso Gerencial', criterion: 'Los trabajadores participan de las charlas matinales de NDAD? Ver registros', rating: null },
  { id: 4, category: 'Liderazgo y Compromiso Gerencial', criterion: 'El trabajador conoce donde formalizar los reportes de actos, condiciones, incidentes y accidentes de POLYCOAS?', rating: null },
  { id: 5, category: 'Desarrollo y Ejecución de SST', criterion: 'Conocen lo trabajadores los estandares que se debe cumplir en su punto de trabajo? Preguntar', rating: null },
  { id: 6, category: 'Desarrollo y Ejecución de SST', criterion: 'Los trabajadores conocen las estadisticas de seguridad de POLYCOAS (accidentes e incidentes)', rating: null },
  { id: 7, category: 'Desarrollo y Ejecución de SST', criterion: 'Los trabajadores conocen los objetivos, metas e indicadores del SGSST', rating: null },
  { id: 8, category: 'Desarrollo y Ejecución de SST', criterion: 'Conocen los trabajadores cual es el tema de la charla matinal del día? Preguntar', rating: null },
  { id: 9, category: 'Desarrollo y Ejecución de SST', criterion: 'Se mantienen medios de comunicación con información actualizada del SG-SST? Preguntar', rating: null },
  { id: 10, category: 'Desarrollo y Ejecución de SST', criterion: 'Los trabajadores conocen a los representantes del Comité? Preguntar', rating: null },
  { id: 11, category: 'Seguridad Industrial', criterion: '¿El trabajador conoce el alcance del trabajo? Preguntar', rating: null },
  { id: 12, category: 'Seguridad Industrial', criterion: '¿El trabajador conoce la ruta correcta de evacución y sabe donde está el punto de reunión mas cercano? Preguntar', rating: null },
  { id: 13, category: 'Seguridad Industrial', criterion: '¿El trabajador conoce donde se encuentra el lavaojos y la ducha para emergencias mas cercano? Preguntar', rating: null },
  { id: 14, category: 'Seguridad Industrial', criterion: '¿Fue difundido el desarrollo del ATS a todos los trabajadores? Preguntar', rating: null },
  { id: 15, category: 'Seguridad Industrial', criterion: '¿Cuenta el trabajador con los elementos de protección personal completos, en buen estado y los utiliza adecuadamente?', rating: null },
  { id: 16, category: 'Seguridad Industrial', criterion: '¿Las areas de trabajo se encuentran en buenas condiciones de orden y limpieza?', rating: null },
  { id: 17, category: 'Seguridad Industrial', criterion: '¿El area de trabajo se encuentra debidamente señalizada?', rating: null },
];

export const GRAVITY_LEVELS = [
  { level: 1, label: 'Nivel 1', description: 'Lesión ambulatoria sin atención médica obligatoria. Mantiene capacidad laboral.' },
  { level: 2, label: 'Nivel 2', description: 'Atención médica obligatoria. Mantiene capacidad laboral.' },
  { level: 3, label: 'Nivel 3', description: 'Atención médica necesaria. Actividad restringida temporalmente.' },
  { level: 4, label: 'Nivel 4', description: 'Atención médica y descanso laboral a partir del día siguiente.' },
  { level: 5, label: 'Nivel 5', description: 'Incapacidad parcial/total, mutilaciones o fatalidades.' },
  { level: 6, label: 'Nivel 6', description: 'Múltiples víctimas, deficiencia física permanente o fatalidad.' },
];

export const COMPANY_INFO = {
  name: "POLYCOAS SAC",
  fullName: "POLYMERS COATINGS & ADHESIVES SOLUTIONS SAC",
  ruc: "20492735842",
  address: "JR. JOSE RAMON PIZARRO 980 DPTO 201 PUEBLO LIBRE - LIMA",
  activity: "SERVICIO SOLUCIONES EN REVESTIMIENTO POLIMERICOS, RECUBRIMIENTOS Y ADHESIVOS INDUSTRIALES",
  code: "REG-POL-04-01",
  version: "4.0 (06/01/2025)",
  area: "SSMA"
};

export const getComplianceLevel = (score: number) => {
  if (score >= 34) return 'Excelente';
  if (score >= 29) return 'Muy bueno';
  if (score >= 24) return 'Bueno';
  if (score >= 19) return 'Regular';
  return 'Pare';
};

export const getComplianceColor = (level: string) => {
  switch (level) {
    case 'Excelente': return 'text-green-600 bg-green-50 border-green-200';
    case 'Muy bueno': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    case 'Bueno': return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'Regular': return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'Pare': return 'text-red-600 bg-red-50 border-red-200';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};
