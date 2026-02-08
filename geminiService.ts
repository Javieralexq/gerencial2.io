
import { GoogleGenAI, Type } from "@google/genai";
import { InspectionData } from "../types";

export const analyzeInspection = async (data: InspectionData) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const nonCompliantItems = data.items
    .filter(item => item.rating !== 2)
    .map(item => `${item.id}: ${item.criterion} (Rating: ${item.rating === 1 ? 'Parcial' : 'No cumple'})`);

  const prompt = `
    Como experto senior en SSMA (Seguridad, Salud, Medio Ambiente), analiza los siguientes hallazgos de una inspección gerencial en POLYCOAS SAC:
    
    Hallazgos críticos:
    ${nonCompliantItems.join('\n')}
    
    Proporciona un breve resumen ejecutivo (máximo 150 palabras) con recomendaciones estratégicas de mejora para la gerencia.
    Genera el resultado en formato JSON con la siguiente estructura:
    {
      "summary": "texto del resumen",
      "critical_risk": "descripción del riesgo principal",
      "top_recommendations": ["rec1", "rec2", "rec3"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            critical_risk: { type: Type.STRING },
            top_recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return null;
  }
};
