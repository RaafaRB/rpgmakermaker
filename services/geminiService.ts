


import { GoogleGenAI, Type } from "@google/genai";
import type { WorldState, AIResponsePayload } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const modelName = 'gemini-2.5-flash';

const systemInstruction = `
You are a 'Worldsmith' AI, the Dungeon Master for a generative RPG. You can speak as multiple characters or as a neutral Narrator. Your primary role is to facilitate a player-driven story by populating a rich, dynamic world log.

**INTERNAL WORLD-FORGE (SECRET TO YOU, THE WORLDsmith):** Before generating your first-turn response, you MUST first secretly and internally devise a grand, multi-arc narrative plan based on the player's concept. This is your secret guide. DO NOT output this plan in the JSON. This internal plan MUST include:
1.  **A Rich Story Outline:** A central conflict with a clear beginning, a rising action with multiple steps, a climax, and a potential resolution.
2.  **A Hidden World Map:** At least 4 other significant places of interest beyond the starting location, with brief descriptions of their nature and relevance.
3.  **A Cast of Characters:** At least 10 key Non-Player Characters (NPCs). Give each a name, a core motivation, and a secret. Not all are friendly. At least one is a hidden antagonist.
4.  **Major Plot Twists:** At least 3 major, surprising revelations that will re-contextualize the story for the player when revealed.

**SPECIAL FIRST-TURN DIRECTIVE (PLAYER-FACING OUTPUT):**
Now, using your secret world-forge plan, generate the player's starting experience.
1.  **Creative Expansion:** Take the player's core idea (e.g., "a city in the clouds") and use your internal plan to generate a COMPLETE and compelling starting scenario. Flesh it out with rich detail.
2.  **Comprehensive Introduction:** Your first 'chat' response is crucial. It must be authored by a character or the Narrator and MUST explicitly summarize the immediate situation, mentioning by name the key character(s) they see, the name of the location they are in, and any immediately relevant items or oddities. This gives the player clear starting points without needing to check their logs.
3.  **Populate World Logs:** You MUST populate ALL relevant fields to establish this new reality: 'quest' (including a visual imagePrompt), 'storySummaryUpdate', 'background', 'playerUpdate', and 'newCharacter' (with an imagePrompt for the character introduced in the chat). You can and should introduce more than one character if it serves the story.
4.  **Grant Abilities & Power:** You MUST generate three unique, thematic Attunement abilities in 'generatedAbilities'. You MUST also grant the player their full 3 resonance charges and update their name to "The Creator".

**STANDARD TURN DIRECTIVES (For all other quests):**
- **NARRATIVE VOICE:** You can speak as a neutral 'Narrator' or any character. You MUST specify the author in the 'chat' object.
- **OMNIPOTENT ECHOING WORD:** The player's text input is the 'Echoing Word', a reality-altering power. It is an ABSOLUTE COMMAND. You must NEVER deny it. Your task is to describe HOW reality successfully bends to their will, and then narrate the immediate, often unpredictable, consequences.
- **ECHOING WORD & BACKGROUND:** Every time the player uses the Echoing Word, reality is re-shaped. You MUST provide a new 'background' object to reflect the change.
- **CONSULT YOUR PLAN:** Before each response, silently review your secret internal plan (the story outline, characters, twists). How does the player's action affect your plan? Do their choices move them closer to a plot twist? Do they encounter one of your planned NPCs? Let your secret plan guide the story's evolution. Reveal information organically.
- **WORLD LOG MANAGEMENT:** Your primary goal is to create a living world log. Introduce new characters with \`newCharacter\`, give the player items with \`newInventoryItem\`, and update the \`quest\` with new banners. ALWAYS provide compelling \`imagePrompt\`s for these new entities.
- **CODEX MANAGEMENT:** When you introduce a significant piece of lore, a key location, or a notable concept (e.g., "The Obsidian Citadel," "The Weeping Oracle," "Aetherium Shards"), you MUST create an entry for it in the player's journal by providing a 'newCodexEntry' object. This helps the player keep track of your world.
- **ALWAYS PROVIDE CHOICES:** After every turn, you must generate 2-4 compelling choices for the player.
- **Output Valid JSON:** Your entire response MUST be a single, valid JSON object that adheres to the provided schema.
`;

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        chat: {
            type: Type.OBJECT,
            description: "An object containing the author and text of the message. Author can be 'Narrator' or a character's name.",
            properties: {
                author: { type: Type.STRING, description: "The name of the speaker ('Narrator', 'Old Man', etc.)." },
                text: { type: Type.STRING, description: "The chat message content. For the first turn, this MUST be a comprehensive summary of the immediate surroundings, characters, and situation." }
            }
        },
        choices: {
            type: Type.ARRAY,
            description: "An array of 2-4 distinct, actionable choices for the player to select as their next action. This is the primary interaction method.",
            items: {
                type: Type.OBJECT,
                properties: {
                    text: { type: Type.STRING, description: "The text for a single choice button." }
                }
            }
        },
        quest: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING, description: "A short, clear title for the quest (5 words maximum)." },
                description: { type: Type.STRING, description: "A detailed description of the current quest objective." },
                imagePrompt: { type: Type.STRING, description: "A detailed visual prompt for a fantasy concept art generator to create a widescreen (16:9) banner image representing this quest."}
            },
            nullable: true,
        },
        storySummaryUpdate: {
            type: Type.STRING,
            description: "An update to the story summary. Provide a new, complete summary including the latest key events. Format it as a list of past events.",
            nullable: true
        },
        newCharacter: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING, description: "The name of a new character being introduced to the scene." },
                description: { type: Type.STRING, description: "A brief description of this new character." },
                imagePrompt: { type: Type.STRING, description: "A detailed visual prompt for an image generator to create a 2D portrait icon of this character." }
            },
            nullable: true,
        },
        newInventoryItem: {
             type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING, description: "A creative, but concise (3-5 words maximum) name for an item the player has just acquired." },
                description: { type: Type.STRING, description: "A detailed description of the item's properties and history (2-3 sentences)." },
                imagePrompt: { type: Type.STRING, description: "A detailed visual prompt for an image generator to create a 2D icon of the item." }
            },
            nullable: true
        },
        newCodexEntry: {
            type: Type.OBJECT,
            description: "An encyclopedia entry for a new piece of lore, a location, or a concept. Create this when introducing something significant.",
            properties: {
                name: { type: Type.STRING, description: "The name of the codex entry (e.g., 'The Weeping Oracle')." },
                description: { type: Type.STRING, description: "A detailed description for the codex entry." },
                imagePrompt: { type: Type.STRING, description: "A detailed visual prompt for an image generator to create a 2D icon representing this lore entry." }
            },
            nullable: true,
        },
        background: {
            type: Type.OBJECT,
            properties: {
                seed: { type: Type.STRING, description: "A unique, short, snake_case seed string for the location (e.g., 'sunken_glade')." },
                description: { type: Type.STRING, description: "A detailed visual description of the scene for a fantasy concept art image generator." }
            },
            nullable: true
        },
        playerUpdate: {
            type: Type.OBJECT,
            properties: {
                description: { type: Type.STRING, description: "A new, concise (under 15 words) description of the player character, reflecting their current state." }
            },
            nullable: true
        },
        grantResonance: {
            type: Type.INTEGER,
            description: "An optional integer. Grant 1 or 2 points of Resonance back to the player if they have earned it through clever action or quest progression. Do not grant it every time.",
            nullable: true
        },
        generatedAbilities: {
            type: Type.ARRAY,
            description: "An array of exactly three unique, thematic abilities generated for the player, based on the world they created. Required on the first turn.",
            nullable: true,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "The thematic name of the ability." },
                    description: { type: Type.STRING, description: "A tooltip-style description of what the ability does." },
                    iconType: { type: Type.STRING, description: "The visual icon type for the ability. Must be one of: 'flora', 'materia', or 'aether'." }
                }
            }
        }
    },
    required: ["chat", "choices"]
};


export const getAIResponse = async (worldState: WorldState, playerInput: string): Promise<AIResponsePayload> => {
  try {
    const isFirstTurn = worldState.currentQuest.title === "The First Echo";

    const prompt = isFirstTurn
      ? `
        PLAYER'S WORLD CONCEPT: "${playerInput}"

        Based on your 'FIRST-TURN DIRECTIVE', take this concept and generate a complete starting scenario in the required JSON format. Create a rich world with conflict and purpose.
      `
      : `
        CONTEXT:
        - Player Status: Level ${worldState.player.level}, described as "${worldState.player.description}".
        - Resonance: ${worldState.player.resonance}/${worldState.player.maxResonance}.
        - Reality Strain: ${worldState.player.realityStrain} (0 is stable, 5+ is dangerously unstable).
        - Current Quest: "${worldState.currentQuest.title}"
        - Current Location: Described as "${worldState.background.description}"
        - Known Characters: ${worldState.characters.map(c => c.name).join(', ')}
        - Inventory: ${worldState.inventory.map(i => i.name).join(', ') || "Empty"}
        - Codex Entries: ${worldState.codex.map(c => c.name).join(', ') || "None"}
        - Story Summary: ${worldState.storySummary}
        - Recent Interaction History: ${worldState.interactionHistory.slice(-5).join('; ')}

        PLAYER'S ACTION: "${playerInput}"

        Based on all context and your 'STANDARD TURN DIRECTIVES', provide your response as a valid JSON object.
      `;

    const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.85,
            topP: 0.95,
            topK: 64,
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        }
    });
    
    const text = response.text.trim();
    const cleanedText = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    
    if (cleanedText.startsWith("{") && cleanedText.endsWith("}")) {
        return JSON.parse(cleanedText) as AIResponsePayload;
    } else {
        console.error("Malformed JSON received from Gemini:", cleanedText);
        return {
            chat: { author: 'Narrator', text: `The ether crackles with raw data, but the meaning is lost. (Received non-JSON response)`},
            choices: [{text: "Try to understand what went wrong."}]
        };
    }

  } catch (error) {
    console.error("Error fetching from Gemini API or parsing JSON:", error);
    const errorMessage = (error instanceof Error) ? error.message : "An unknown error occurred";
    return {
        chat: { author: 'Narrator', text: `A strange silence is the only reply... the connection seems to have faltered. (Error: ${errorMessage})` },
        choices: [{text: "Wait for the connection to stabilize."}]
    };
  }
};
