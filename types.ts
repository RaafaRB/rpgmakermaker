import type { ReactNode } from 'react';

// Player now has a description that can be used to generate its avatar
export interface Player {
  name: string;
  description: string;
  imageUrl: string | null;
  imageIsLoading: boolean;
  level: number;
  resonance: number;
  maxResonance: number;
  realityStrain: number;
}

export interface Ability {
  id: string; // e.g., 'ability1', 'ability2'
  name: string;
  iconType: 'flora' | 'materia' | 'aether' | 'unformed';
  isGlitched: boolean;
  description: string;
}

export interface ChatMessage {
  author: string; // Changed from 'Player' | 'AI' to support multiple speakers
  text: string;
  isThinking?: boolean;
}

export interface Choice {
    text: string;
}

export interface Quest {
  title: string;
  description: string;
  imagePrompt: string;
  imageUrl: string | null;
  imageIsLoading: boolean;
}

export interface InventoryItem {
  name: string;
  description: string;
  imagePrompt: string;
  imageUrl: string | null;
  imageIsLoading: boolean;
}

export interface Character {
  name: string;
  description: string;
  imagePrompt: string;
  imageUrl: string | null;
  imageIsLoading: boolean;
}

export interface CodexEntry {
  name: string;
  description: string;
  imagePrompt: string;
  imageUrl: string | null;
  imageIsLoading: boolean;
}

// The background is now a full object, to be dynamically generated
export interface Background {
    seed: string;
    description: string;
    imageUrl: string | null;
    imageIsLoading: boolean;
}

export interface AIResponsePayload {
  chat: {
    author: string;
    text: string;
  };
  choices?: Choice[];
  quest?: {
    title: string;
    description: string;
    imagePrompt: string;
  };
  storySummaryUpdate?: string;
  background?: {
    seed: string;
    description: string;
  };
  newCharacter?: {
    name: string;
    description: string;
    imagePrompt: string;
  };
  newInventoryItem?: {
    name: string;
    description: string;
    imagePrompt: string;
  };
  newCodexEntry?: {
    name: string;
    description: string;
    imagePrompt: string;
  };
  playerUpdate?: {
    description: string;
  };
  grantResonance?: number;
  generatedAbilities?: {
    name: string;
    description: string;
    iconType: 'flora' | 'materia' | 'aether';
  }[];
}

export interface WorldState {
  player: Player;
  abilities: Ability[];
  chatHistory: ChatMessage[];
  currentQuest: Quest;
  interactionHistory: string[];
  background: Background; // Changed from backgroundSeed
  inventory: InventoryItem[];
  characters: Character[];
  codex: CodexEntry[];
  storySummary: string;
}