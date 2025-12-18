
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the GoogleGenAI client with the API key from environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Service to interact with Gemini API for study topic explanations.
 */
export const geminiService = {
  async getTopicExplanation(topic: string, course: string) {
    const prompt = `أنت خبير في تقنيات أوراكل. اشرح باختصار وبطريقة سهلة للمبتدئين موضوع "${topic}" في سياق ${course}. 
    قم بتضمين مثال كود SQL أو PL/SQL إذا كان ذلك ممكناً. 
    قم بالرد بتنسيق JSON يحتوي على الحقول: explanation (نص الشرح), exampleCode (كود برمجي اختياري), exercise (تمرين بسيط للممارسة).`;

    // Updated to 'gemini-3-pro-preview' for complex text and coding tasks.
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            exampleCode: { type: Type.STRING },
            exercise: { type: Type.STRING }
          },
          required: ["explanation", "exercise"]
        }
      }
    });

    try {
      // Use the .text property to access the response content directly.
      const text = response.text || '{}';
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return { 
        explanation: response.text || "عذراً، حدث خطأ في معالجة الرد.", 
        exercise: "حاول كتابة استعلام بسيط بنفسك." 
      };
    }
  }
};
