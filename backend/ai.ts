import { GoogleGenAI } from "@google/genai";
import { Product, SalesReport } from '../shared/types';

let ai: GoogleGenAI | null = null;

try {
    if (process.env.API_KEY) {
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
} catch (e) {
    console.error("Backend: Failed to initialize Gemini client", e);
}

// Helper to handle Quota errors gracefully
const handleGeminiError = (error: any, defaultMsg: string): string => {
    // Check for various forms of Rate Limit / Quota Exceeded errors
    if (
        error?.status === 429 || 
        error?.code === 429 || 
        error?.status === 'RESOURCE_EXHAUSTED' || 
        error?.message?.includes('429') ||
        error?.message?.includes('quota')
    ) {
        console.warn("Backend: AI Quota Exceeded.");
        return "AI Service Limit Reached. Please try again later.";
    }
    
    console.error(`Backend: ${defaultMsg} Error:`, error);
    return defaultMsg;
};

export const generateProductDescription = async (productName: string): Promise<string> => {
    if (!ai) return "AI Service Unavailable";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Write a short, catchy marketing description (max 20 words) for a product named "${productName}" on a cafe menu.`,
        });
        return response.text || "No description generated.";
    } catch (error) {
        return handleGeminiError(error, "Description generation failed.");
    }
};

export const analyzeSales = async (data: SalesReport[]): Promise<string> => {
    if (!ai) return "AI Service Unavailable";
    try {
        const dataStr = JSON.stringify(data);
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Analyze this sales data JSON: ${dataStr}. Provide 3 short bullet points with insights on trends and a recommendation for next week. Keep it very brief and business focused.`,
        });
        return response.text || "No analysis available.";
    } catch (error) {
        return handleGeminiError(error, "Sales analysis failed.");
    }
};

export const askBusinessAssistant = async (query: string, contextData: string): Promise<string> => {
    if (!ai) return "AI Service Unavailable. Please check your API Key.";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `You are a helpful business assistant for a Point of Sale system called BIGSTOP POS.
            Context Data: ${contextData}
            User Query: ${query}
            Answer concisely and professionally.`,
        });
        return response.text || "I couldn't generate an answer.";
    } catch (error) {
        return handleGeminiError(error, "Sorry, I encountered an error processing your request.");
    }
}