import React, { useState, useCallback, useEffect } from 'react';
import MainUI from './components/MainUI';
import Intro from './components/Intro';
import { getAIResponse } from './services/geminiService';
import { generateIcon, generateScene } from './services/imagenService';
import type { WorldState, ChatMessage, Ability, AIResponsePayload, Choice, Character, InventoryItem, CodexEntry } from './types';

const initialAbilities: Ability[] = [
    { id: 'ability1', name: 'Unformed Echo', iconType: 'unformed', isGlitched: false, description: "A potential waiting for a form." },
    { id: 'ability2', name: 'Unformed Echo', iconType: 'unformed', isGlitched: false, description: "A potential waiting for a form." },
    { id: 'ability3', name: 'Unformed Echo', iconType: 'unformed', isGlitched: false, description: "A potential waiting for a form." },
];

const initialState: WorldState = {
    player: { 
        name: 'The Echo', 
        description: 'A nascent will, poised before the blank page of reality.',
        imageUrl: null,
        imageIsLoading: true,
        level: 1,
        resonance: 1,
        maxResonance: 1,
        realityStrain: 0,
    },
    abilities: initialAbilities,
    chatHistory: [
        { author: '???', text: "The page is blank. The Word is yours. Speak. Create." }
    ],
    currentQuest: { 
        title: "The First Echo", 
        description: "In the silent chaos that remains, an unknown voice has commanded you to speak a new reality into existence. Use your Echoing Word to describe the first piece of a new world.",
        imagePrompt: "",
        imageUrl: null,
        imageIsLoading: false,
    },
    interactionHistory: ['Game Start.'],
    storySummary: "The old universe was unmade in a cosmic war between its two creator gods. You are a new consciousness, an echo of their power, born into the resulting void. An unknown entity has prompted you to create the first piece of a new reality.",
    characters: [],
    inventory: [],
    codex: [],
    background: {
        seed: 'the_void',
        description: 'A swirling, formless chaos of purple and black energy. A void waiting for a command to take shape. Ethereal, abstract, cosmic concept art.',
        imageUrl: null,
        imageIsLoading: true,
    },
};

export type ModalItem = Character | InventoryItem | CodexEntry;

const App: React.FC = () => {
    const [worldState, setWorldState] = useState<WorldState>(initialState);
    const [isAILoading, setIsAILoading] = useState(false);
    const [isSidePanelOpen, setSidePanelOpen] = useState(false);
    const [isPlayerPanelOpen, setPlayerPanelOpen] = useState(false);
    const [activeVFX, setActiveVFX] = useState<Ability['iconType'] | null>(null);
    const [showIntro, setShowIntro] = useState(true);
    const [currentChoices, setCurrentChoices] = useState<Choice[]>([]);
    const [modalItem, setModalItem] = useState<ModalItem | null>(null);
    
    useEffect(() => {
        const fetchInitialImages = async () => {
            const playerImg = await generateIcon(worldState.player.description);
            setWorldState(prev => ({
                ...prev,
                player: { ...prev.player, imageUrl: playerImg, imageIsLoading: false },
            }));

            const backgroundImg = await generateScene(worldState.background.description);
            setWorldState(prev => ({
                ...prev,
                background: { ...prev.background, imageUrl: backgroundImg, imageIsLoading: false }
            }));
        };
        if (!showIntro) {
            fetchInitialImages();
        }
    }, [showIntro]);

    const processAIResponse = useCallback(async (payload: AIResponsePayload) => {
        const isFirstTurn = worldState.currentQuest.title === "The First Echo";

        setCurrentChoices(payload.choices || []);
        setWorldState(prevState => {
            const newHistory = [...prevState.chatHistory];
            const thinkingIndex = newHistory.findIndex(m => m.isThinking);
            const newChatMessage = { author: payload.chat.author, text: payload.chat.text };

            if (thinkingIndex !== -1) {
                newHistory[thinkingIndex] = newChatMessage;
            } else {
                newHistory.push(newChatMessage);
            }

            let newResonance = prevState.player.resonance;
            let newMaxResonance = prevState.player.maxResonance;
            let finalPlayerName = prevState.player.name;
            let newAbilities = prevState.abilities;
            let newCharacters = prevState.characters;
            let newInventory = prevState.inventory;
            let newCodex = prevState.codex;

            if(payload.grantResonance) {
                newResonance = Math.min(prevState.player.resonance + payload.grantResonance, prevState.player.maxResonance);
            }

            if (isFirstTurn) {
                newMaxResonance = payload.grantResonance || 3;
                newResonance = newMaxResonance;
                finalPlayerName = "The Creator";
                if (payload.generatedAbilities && payload.generatedAbilities.length === 3) {
                    newAbilities = payload.generatedAbilities.map((ab, index) => ({
                        id: `ability${index + 1}`,
                        name: ab.name,
                        description: ab.description,
                        iconType: ab.iconType,
                        isGlitched: false,
                    }));
                }
            }
            
            if (payload.newCharacter) {
                const newChar: Character = { ...payload.newCharacter, imageUrl: null, imageIsLoading: true };
                newCharacters = [...newCharacters, newChar];
            }
            if (payload.newInventoryItem) {
                const newItem: InventoryItem = { ...payload.newInventoryItem, imageUrl: null, imageIsLoading: true };
                newInventory = [...newInventory, newItem];
            }
            if (payload.newCodexEntry) {
                const newEntry: CodexEntry = { ...payload.newCodexEntry, imageUrl: null, imageIsLoading: true };
                newCodex = [...newCodex, newEntry];
            }
            
            return {
                ...prevState,
                chatHistory: newHistory,
                abilities: newAbilities,
                characters: newCharacters,
                inventory: newInventory,
                codex: newCodex,
                currentQuest: payload.quest ? { ...payload.quest, imageUrl: null, imageIsLoading: !!payload.quest.imagePrompt } : prevState.currentQuest,
                storySummary: payload.storySummaryUpdate || prevState.storySummary,
                player: { 
                    ...prevState.player,
                    name: finalPlayerName,
                    description: payload.playerUpdate?.description || prevState.player.description,
                    imageUrl: payload.playerUpdate ? null : prevState.player.imageUrl,
                    imageIsLoading: payload.playerUpdate ? true : prevState.player.imageIsLoading,
                    resonance: newResonance,
                    maxResonance: newMaxResonance,
                },
                background: payload.background ? { ...prevState.background, ...payload.background, imageUrl: null, imageIsLoading: true } : prevState.background,
                interactionHistory: [...prevState.interactionHistory, `${payload.chat.author}: "${payload.chat.text}"`],
            };
        });

        // Fire off async image generation tasks after the state has been updated
        if (payload.playerUpdate) {
            const imageUrl = await generateIcon(payload.playerUpdate.description);
            setWorldState(prev => ({ ...prev, player: { ...prev.player, imageUrl, imageIsLoading: false } }));
        }
        if (payload.background) {
            const imageUrl = await generateScene(payload.background.description);
            setWorldState(prev => ({ ...prev, background: { ...prev.background, imageUrl, imageIsLoading: false } }));
        }
        if (payload.quest && payload.quest.imagePrompt) {
            const imageUrl = await generateScene(payload.quest.imagePrompt);
            setWorldState(prev => ({...prev, currentQuest: {...prev.currentQuest, imageUrl, imageIsLoading: false}}));
        }
        if (payload.newCharacter) {
            const imageUrl = await generateIcon(payload.newCharacter.imagePrompt);
            setWorldState(prev => ({...prev, characters: prev.characters.map(c => c.name === payload.newCharacter!.name ? {...c, imageUrl, imageIsLoading: false} : c)}));
        }
        if (payload.newInventoryItem) {
            const imageUrl = await generateIcon(payload.newInventoryItem.imagePrompt);
            setWorldState(prev => ({...prev, inventory: prev.inventory.map(i => i.name === payload.newInventoryItem!.name ? {...i, imageUrl, imageIsLoading: false} : i)}));
        }
        if (payload.newCodexEntry) {
            const imageUrl = await generateIcon(payload.newCodexEntry.imagePrompt);
            setWorldState(prev => ({...prev, codex: prev.codex.map(c => c.name === payload.newCodexEntry!.name ? {...c, imageUrl, imageIsLoading: false} : c)}));
        }
    }, [worldState.currentQuest.title]);

    const sendInteractionToAI = useCallback(async (input: string) => {
        setIsAILoading(true);
        setCurrentChoices([]);
        const stateForAI = { ...worldState };
        
        setWorldState(prevState => ({
            ...prevState,
            interactionHistory: [...prevState.interactionHistory, `Player Action: "${input}"`],
            chatHistory: [...prevState.chatHistory, { author: 'Narrator', text: '...', isThinking: true }],
        }));
        
        const responsePayload = await getAIResponse(stateForAI, input);
        await processAIResponse(responsePayload);
        setIsAILoading(false);
    }, [worldState, processAIResponse]);
    
    const handleChoiceClick = useCallback((choice: Choice) => {
        if(isAILoading) return;
        const playerMessage: ChatMessage = { author: 'Player', text: `*You decide to ${choice.text.toLowerCase()}*`};
        setWorldState(prevState => ({
            ...prevState,
            chatHistory: [...prevState.chatHistory, playerMessage],
        }));
        sendInteractionToAI(`The player chooses to: "${choice.text}"`);
    }, [isAILoading, sendInteractionToAI]);

    const handleChatSubmit = useCallback((message: string) => {
        if (isAILoading || worldState.player.resonance <= 0) return;
        
        const playerMessage: ChatMessage = { author: 'Player', text: message };
        setWorldState(prevState => ({
            ...prevState,
            chatHistory: [...prevState.chatHistory, playerMessage],
            player: {
                ...prevState.player,
                resonance: prevState.player.resonance - 1,
                realityStrain: prevState.player.realityStrain + 1,
            }
        }));

        sendInteractionToAI(`The player uses the Echoing Word: "${message}"`);
    }, [isAILoading, sendInteractionToAI, worldState.player.resonance]);
    
    const handleAbilityClick = useCallback((ability: Ability) => {
        if (isAILoading || ability.iconType === 'unformed') return;

        setActiveVFX(ability.iconType);
        setTimeout(() => setActiveVFX(null), 1200);

        const interactionText = `The player uses the '${ability.name}'.`;
        const playerMessage: ChatMessage = { author: 'Player', text: `*You channel the ${ability.name}...*`};

        setWorldState(prevState => ({
            ...prevState,
            chatHistory: [...prevState.chatHistory, playerMessage],
        }));

        sendInteractionToAI(interactionText);
    }, [isAILoading, sendInteractionToAI]);

    if (showIntro) {
        return <Intro onFinish={() => setShowIntro(false)} />;
    }

    return (
        <MainUI
            worldState={worldState}
            onChatSubmit={handleChatSubmit}
            onAbilityClick={handleAbilityClick}
            onChoiceClick={handleChoiceClick}
            isAILoading={isAILoading}
            isSidePanelOpen={isSidePanelOpen}
            setSidePanelOpen={setSidePanelOpen}
            isPlayerPanelOpen={isPlayerPanelOpen}
            setPlayerPanelOpen={setPlayerPanelOpen}
            activeVFX={activeVFX}
            choices={currentChoices}
            modalItem={modalItem}
            setModalItem={setModalItem}
        />
    );
};

export default App;
