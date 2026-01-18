
import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptItem, BillData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Parses a receipt image into structured data using Gemini.
 */
export const parseReceipt = async (base64Image: string): Promise<BillData> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: "Analyze this receipt. Extract all line items with their names and prices. Also extract the tax amount and tip amount if available. If no tip is listed, use 0. Return ONLY JSON.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                price: { type: Type.NUMBER },
              },
              required: ["name", "price"],
            },
          },
          tax: { type: Type.NUMBER },
          tip: { type: Type.NUMBER },
        },
        required: ["items", "tax", "tip"],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}');
  return {
    items: (parsed.items || []).map((item: any, index: number) => ({
      ...item,
      id: `item-${index}`,
      assignedTo: [],
    })),
    tax: parsed.tax || 0,
    tip: parsed.tip || 0,
  };
};

/**
 * Processes a chat command to update item assignments.
 */
export const processChatCommand = async (
  command: string,
  items: ReceiptItem[],
  existingPeople: string[]
): Promise<{ assignments: Record<string, string[]>, message: string }> => {
  const itemsContext = items.map(i => `${i.id}: ${i.name} ($${i.price})`).join('\n');
  const peopleContext = existingPeople.length > 0 ? `Known people: ${existingPeople.join(', ')}` : 'No people assigned yet.';

  const prompt = `
    User Command: "${command}"
    
    Current Receipt Items:
    ${itemsContext}
    
    ${peopleContext}
    
    Identify who should be assigned to which items based on the user command. 
    A person can have multiple items, and multiple people can share one item.
    If a new name is mentioned, add it.
    If the user says "X had everything", assign X to all items.
    If the user says "Split the pizza between A and B", assign A and B to the pizza.
    
    Return a JSON object with:
    1. 'assignments': A map of itemId to an array of person names (OVERWRITE existing assignments for those specific items if mentioned).
    2. 'message': A friendly confirmation of what you did.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          assignments: {
            type: Type.OBJECT,
            additionalProperties: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          message: { type: Type.STRING }
        },
        required: ["assignments", "message"]
      }
    },
  });

  return JSON.parse(response.text || '{}');
};
