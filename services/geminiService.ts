import { GoogleGenAI } from "@google/genai";
import { Message, Role } from "../types";

const MODEL_NAME = 'gemini-3-pro-preview';

// Initialize the client
// API Key is guaranteed to be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Sends a chat message to Gemini, including history.
 * We manually manage history to ensure multimodal content (images) 
 * is correctly preserved in the context for every turn.
 */
export const sendMessageToGemini = async (
  history: Message[],
  newMessage?: string
): Promise<string> => {
  try {
    // Convert our internal Message type to the SDK's Content format
    const contents = history.map(msg => ({
      role: msg.role,
      parts: msg.parts
    }));

    // If there's a new text message to add (for follow-ups)
    if (newMessage) {
      contents.push({
        role: Role.USER,
        parts: [{ text: newMessage }]
      });
    }

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: {
        systemInstruction: "You are a highly skilled and encouraging professional home organizer. Your goal is to help the user declutter and organize their space. When analyzing a room photo, identify specific zones, point out clutter, and suggest practical storage solutions, layout changes, or habits. Be structured in your output (use Markdown lists, bold text for emphasis). If the user asks follow-up questions, maintain the context of the original image.",
      }
    });

    // Handle the response
    const text = response.text;
    if (!text) {
      throw new Error("No text returned from Gemini.");
    }

    return text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
