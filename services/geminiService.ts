import { GoogleGenAI, Type } from "@google/genai";
import { InvoiceData, InvoiceItem, ClientDetails } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We only want to extract/generate specific parts based on the user prompt
// to update the state, rather than replacing the whole sender info every time.
interface PartialInvoiceResponse {
  client?: ClientDetails;
  items?: InvoiceItem[];
  notes?: string;
  invoiceNumber?: string;
}

export const generateInvoiceFromText = async (
  prompt: string,
  currentInvoice: InvoiceData
): Promise<Partial<InvoiceData>> => {
  if (!prompt.trim()) return {};

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        You are an intelligent invoice assistant. 
        Extract invoice details from the following natural language description.
        If information is missing, infer reasonable defaults based on the context (e.g., if "web design" is mentioned, assume a standard rate if not given, or use placeholders).
        
        The user said: "${prompt}"

        Return a JSON object containing any identified client details, line items, and notes.
        Ensure 'amount' in items is calculated as quantity * rate.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            client: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                company: { type: Type.STRING },
                address: { type: Type.STRING },
                email: { type: Type.STRING }
              },
              nullable: true
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  rate: { type: Type.NUMBER },
                  amount: { type: Type.NUMBER }
                }
              },
              nullable: true
            },
            notes: { type: Type.STRING, nullable: true },
            invoiceNumber: { type: Type.STRING, nullable: true }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return {};
    
    const data = JSON.parse(text) as PartialInvoiceResponse;
    
    // Merge structure
    const updates: Partial<InvoiceData> = {};
    if (data.client) updates.client = { ...currentInvoice.client, ...data.client };
    if (data.items) updates.items = data.items;
    if (data.notes) updates.notes = data.notes;
    if (data.invoiceNumber) updates.invoiceNumber = data.invoiceNumber;

    return updates;

  } catch (error) {
    console.error("AI Generation Error:", error);
    throw new Error("Failed to process request. Please check your text input.");
  }
};