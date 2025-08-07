import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const modelName = 'imagen-3.0-generate-002';

const iconStyleTemplate = "2D game icon, fantasy style, vibrant colors, detailed, on a simple dark background, cel-shaded, thick black outlines.";

const sceneStyleTemplate = "Epic fantasy concept art, atmospheric lighting, detailed, painterly style, wide angle.";

async function generate(prompt: string, aspectRatio: '1:1' | '16:9'): Promise<string | null> {
    try {
        const response = await ai.models.generateImages({
            model: modelName,
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0 && response.generatedImages[0].image.imageBytes) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            console.error("Imagen API did not return valid image data for prompt:", prompt);
            return null;
        }
    } catch (error) {
        console.error(`Error calling Imagen API for prompt "${prompt}":`, error);
        return null;
    }
}

/**
 * Generates a square icon for an item or character.
 * @param description - The description of the icon to generate.
 * @returns A promise that resolves to a `data:image/jpeg;base64,...` string or null.
 */
export const generateIcon = async (description: string): Promise<string | null> => {
    const fullPrompt = `${iconStyleTemplate} ${description}`;
    return generate(fullPrompt, '1:1');
};

/**
 * Generates a widescreen scene for the background.
 * @param description - The description of the scene to generate.
 * @returns A promise that resolves to a `data:image/jpeg;base64,...` string or null.
 */
export const generateScene = async (description: string): Promise<string | null> => {
    const fullPrompt = `${sceneStyleTemplate} ${description}`;
    return generate(fullPrompt, '16:9');
};