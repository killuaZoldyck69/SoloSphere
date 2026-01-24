import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize the new client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const generateJobDescription = async (title, category) => {
  try {
    console.log("Generating with Gemini 3 Flash:", { title, category });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // The new model released Dec 2025
      contents: `Write a professional job description for a freelance micro-job.
      
      Job Title: ${title}
      Category: ${category}
      
      The description should be 3 paragraphs long, engaging, and suitable for a marketplace.`,
    });

    // The new SDK returns text directly on the response object
    const text = response.text;

    return text.trim();
  } catch (error) {
    console.error("Gemini 3 API Error:", error);
    throw new Error("AI generation failed: " + error.message);
  }
};
