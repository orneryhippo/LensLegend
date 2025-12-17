import { GoogleGenAI, Type, Modality } from "@google/genai";
import { decodeBase64, decodeAudioData } from "./audioUtils";
import { LandmarkInfo } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Step 1: Identify the landmark from the image.
 * Uses gemini-3-pro-preview for high-quality image understanding.
 */
export const identifyLandmark = async (base64Image: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image
          }
        },
        {
          text: "Identify the primary landmark or tourist attraction in this image. Return ONLY the name of the landmark. If there is no clear landmark, return 'Unknown'."
        }
      ]
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          landmarkName: { type: Type.STRING }
        },
        required: ['landmarkName']
      }
    }
  });

  const jsonText = response.text || "{}";
  try {
    const data = JSON.parse(jsonText);
    return data.landmarkName || "Unknown";
  } catch (e) {
    console.error("Failed to parse landmark identification", e);
    return "Unknown";
  }
};

/**
 * Step 2: Fetch history using Search Grounding.
 * Uses gemini-2.5-flash with googleSearch tool.
 */
export const getLandmarkHistory = async (landmarkName: string): Promise<LandmarkInfo> => {
  const prompt = `Write a short, engaging script (approx 60-80 words) for a tour guide describing ${landmarkName}. Focus on interesting historical facts or legends. Keep it conversational.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      // Note: responseMimeType JSON is NOT allowed with googleSearch
    }
  });

  // Extract grounding metadata
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const sources = chunks
    .filter((c: any) => c.web)
    .map((c: any) => ({
      uri: c.web.uri,
      title: c.web.title
    }));

  return {
    name: landmarkName,
    description: response.text || "Could not retrieve history.",
    sources: sources
  };
};

/**
 * Step 3: Generate Speech (TTS).
 * Uses gemini-2.5-flash-preview-tts.
 */
export const generateNarration = async (text: string): Promise<AudioBuffer> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!base64Audio) {
    throw new Error("No audio data returned from Gemini TTS");
  }

  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  return await decodeAudioData(decodeBase64(base64Audio), audioContext);
};