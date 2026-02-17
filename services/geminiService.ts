
import { GoogleGenAI, Type } from "@google/genai";
import { Cronometrista, TeamAssignment, Role } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function suggestTeam(
  availableCrono: Cronometrista[],
  neededCorsie: number,
  currentTeam: TeamAssignment
): Promise<Partial<TeamAssignment>> {
  
  const prompt = `
    Dati i seguenti cronometristi disponibili con le loro qualifiche (nome, id, servizi svolti, qualifiche):
    ${availableCrono.map(c => `- ${c.nome} (ID: ${c.id}, Servizi: ${c.serviziSvolti}, Qualifiche: ${c.qualifiche.join(', ')})`).join('\n')}
    
    STATO ATTUALE DEL TEAM (NON cambiare i ruoli già occupati):
    - DSC: ${currentTeam.dscId || 'DA ASSEGNARE'}
    - Specialista 1: ${currentTeam.specialistaIds[0] || 'DA ASSEGNARE'}
    - Specialista 2: ${currentTeam.specialistaIds[1] || 'DA ASSEGNARE'}
    - Corsie: ${currentTeam.corsiaIds.map((id, i) => `Corsia ${i+1}: ${id || 'DA ASSEGNARE'}`).join(', ')}

    REGOLE DI ASSEGNAZIONE:
    1. VINCOLO QUALIFICHE (MANDATORIO): Assegna un cronometrista a un ruolo SOLO se quel ruolo è presente nelle sue "Qualifiche".
       - Per DSC: deve avere qualifica "DSC"
       - Per Specialista: deve avere qualifica "Specialista"
       - Per Corsia/Riserva: deve avere qualifica "Corsia"
    2. RISPETTA LO STATO ATTUALE: Mantieni gli ID già presenti.
    3. ESPERIENZA: Per DSC e SPECIALISTI mancanti, scegli i più senior (più servizi).
    4. CRESCITA: Per CORSIA, dai priorità a chi ha meno servizi tra quelli qualificati.
    5. UNICITÀ: Un cronometrista = un solo ruolo.

    Restituisci un oggetto JSON con dscId, specialistaIds, corsiaIds, riservaId.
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
            dscId: { type: Type.STRING },
            specialistaIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            corsiaIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            riservaId: { type: Type.STRING },
          },
          required: ["dscId", "specialistaIds", "corsiaIds"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini suggestion failed:", error);
    // Fallback logic could be improved here but we prioritize AI for qualification matching
    return currentTeam;
  }
}
