import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface MoodAnalysis {
  mood: string;
  score: number; // 1-10
  summary: string;
  techniques: string[];
}

export async function analyzeJournalEntry(text: string): Promise<MoodAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following student journal entry for mood and emotional state. 
    Provide a mood label (e.g., Anxious, Happy, Overwhelmed, Calm), a mood score from 1-10 (1 being very low/distressed, 10 being very positive), 
    a brief empathetic summary, and 3 specific coping techniques or self-care suggestions.
    
    Journal Entry: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mood: { type: Type.STRING },
          score: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          techniques: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["mood", "score", "summary", "techniques"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function findLocalCounsellors(lat: number, lng: number) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Find verified mental health counsellors, student support centers, or psychologists nearby for a student seeking support.",
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      }
    }
  });

  return {
    text: response.text,
    places: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
}
