import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenAI({ apiKey }) : null;

export async function generateCharacterPortrait(race: string, realm: string, traits: string[]): Promise<string | null> {
  if (!genAI) {
    console.error("Gemini API key not found");
    return null;
  }

  try {
    const prompt = `A high-quality 2D character portrait for a xianxia (Chinese fantasy) cultivation game.
Character details:
- Race: ${race}
- Cultivation Realm: ${realm}
- Traits: ${traits.join(", ")}

Art Style: A polished, detailed digital painting with traditional ink wash influences. Mystical and atmospheric lighting, clean background. The character should look powerful and legendary corresponding to their realm. Focus on the waist-up portrait.`;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: prompt,
    });
    
    // Find image in parts
    for (const part of response.candidates?.[0].content.parts || []) {
      if (part.inlineData && part.inlineData.mimeType.startsWith("image/")) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    return null;
  } catch (error) {
    console.error("Error generating character portrait:", error);
    return null;
  }
}

export async function generateFactionBanner(name: string, ideology: string, color: string): Promise<string | null> {
  if (!genAI) return null;

  try {
    const prompt = `A mystical faction banner or sect sigil for a xianxia (Chinese fantasy) cultivation game.
Faction details:
- Name: ${name}
- Ideology: ${ideology}
- Primary Color Theme: ${color}

Art Style: A symbolic, symmetrical crest or emblem. It should look like a legendary sect's seal. Incorporate traditional Chinese motifs (dragons, phoenixes, lotus, swords, or abstract energy swirls). The design should be clean, iconic, and set against a dark, textured silk or stone background. High contrast, glowing elements.`;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: prompt,
    });
    
    // Find image in parts
    for (const part of response.candidates?.[0].content.parts || []) {
      if (part.inlineData && part.inlineData.mimeType.startsWith("image/")) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    return null;
  } catch (error) {
    console.error("Error generating faction banner:", error);
    return null;
  }
}
