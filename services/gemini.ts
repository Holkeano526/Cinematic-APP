
import { GoogleGenAI } from "@google/genai";
import { ModelType, GenerationConfig } from "../types";

export const generatePortrait = async (
  prompt: string,
  config: GenerationConfig,
  referenceImageBase64?: string
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure environment is configured correctly.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const contents: any = {
    parts: [
      { text: prompt }
    ]
  };

  if (referenceImageBase64) {
    contents.parts.unshift({
      inlineData: {
        data: referenceImageBase64.split(',')[1],
        mimeType: 'image/png'
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: config.model,
      contents: contents,
      config: {
        imageConfig: {
          aspectRatio: config.aspectRatio,
          ...(config.model === ModelType.PRO && { imageSize: config.imageSize || "1K" })
        }
      },
    });

    let imageUrl = '';
    
    // Iterate through parts to find the image
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      throw new Error("The model did not return an image part in the response.");
    }

    return imageUrl;
  } catch (error: any) {
    console.error("Gemini Image Generation Error:", error);
    if (error?.message?.includes("Requested entity was not found")) {
        throw new Error("PRO_KEY_ERROR");
    }
    throw error;
  }
};
