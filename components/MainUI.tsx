import React from 'react';
import type { WorldState, Ability, Choice } from '../types';
import type { ModalItem } from '../App';
import TopBar from './TopBar';
import NarrativePanel from './NarrativePanel';
import SidePanel from './SidePanel';
import PlayerPanel from './PlayerPanel';
import AttunementBar from './AttunementBar';
import RealityStrainVignette from './RealityStrainVignette';
import DetailModal from './DetailModal';

interface MainUIProps {
    worldState: WorldState;
    onChatSubmit: (message: string) => void;
    onAbilityClick: (ability: Ability) => void;
    onChoiceClick: (choice: Choice) => void;
    isAILoading: boolean;
    isSidePanelOpen: boolean;
    setSidePanelOpen: (isOpen: boolean) => void;
    isPlayerPanelOpen: boolean;
    setPlayerPanelOpen: (isOpen: boolean) => void;
    activeVFX: Ability['iconType'] | null;
    choices: Choice[];
    modalItem: ModalItem | null;
    setModalItem: (item: ModalItem | null) => void;
}

const WorldView: React.FC<{ background: WorldState['background']}> = ({ background }) => {
    const bgStyle = background.imageUrl ? { backgroundImage: `url(${background.imageUrl})` } : {};
    return (
        <div 
            className="absolute inset-0 bg-slate-800 bg-cover bg-center transition-all duration-1000"
            style={bgStyle}
        >
            <div className="absolute inset-0 bg-black/10"></div>
            {background.imageIsLoading && (
                 <div className="w-full h-full bg-slate-900/80 backdrop-blur-sm flex justify-center items-center">
                    <div className="text-center">
                        <div className="w-16 h-16 border-8 border-dashed rounded-full animate-spin border-violet-500 mx-auto"></div>
                        <p className="mt-4 text-violet-300 font-roboto-mono text-lg">Conjuring the world...</p>
                    </div>
                 </div>
            )}
        </div>
    );
};

const VFXOverlay: React.FC<{ activeVFX: Ability['iconType'] | null }> = ({ activeVFX }) => {
    if (!activeVFX || activeVFX === 'unformed') return null;
    
    const vfxClassMap: Record<string, string> = {
        flora: 'vfx-flora-active',
        materia: 'vfx-materia-active',
        aether: 'vfx-aether-active',
    };

    const vfxClass = vfxClassMap[activeVFX] || '';
    
    return <div className={`absolute inset-0 z-0 pointer-events-none ${vfxClass}`}></div>
}

const MainUI: React.FC<MainUIProps> = ({ 
    worldState, 
    onChatSubmit, 
    onAbilityClick,
    onChoiceClick,
    isAILoading, 
    isSidePanelOpen, 
    setSidePanelOpen, 
    isPlayerPanelOpen,
    setPlayerPanelOpen,
    activeVFX,
    choices,
    modalItem,
    setModalItem
}) => {
    
    return (
        <main className="h-screen w-screen bg-slate-900 text-slate-200 overflow-hidden relative">
            <WorldView background={worldState.background} />
            <VFXOverlay activeVFX={activeVFX} />
            <RealityStrainVignette strainLevel={worldState.player.realityStrain} />

            <TopBar 
                player={worldState.player}
                onMissionDataClick={() => setSidePanelOpen(true)}
                onPlayerPanelClick={() => setPlayerPanelOpen(true)}
            />
            
            <AttunementBar abilities={worldState.abilities} onAbilityClick={onAbilityClick} isLoading={isAILoading} />

            <NarrativePanel 
                messages={worldState.chatHistory}
                choices={choices}
                onChoiceClick={onChoiceClick}
                onSendMessage={onChatSubmit}
                isLoading={isAILoading}
                resonance={worldState.player.resonance}
                maxResonance={worldState.player.maxResonance}
            />

            <SidePanel 
                quest={worldState.currentQuest}
                characters={worldState.characters}
                inventory={worldState.inventory}
                isOpen={isSidePanelOpen}
                onClose={() => setSidePanelOpen(false)}
                onItemClick={setModalItem}
            />
            
            <PlayerPanel
                player={worldState.player}
                abilities={worldState.abilities}
                codex={worldState.codex}
                storySummary={worldState.storySummary}
                isOpen={isPlayerPanelOpen}
                onClose={() => setPlayerPanelOpen(false)}
                onItemClick={setModalItem}
            />

            <DetailModal 
                isOpen={!!modalItem}
                onClose={() => setModalItem(null)}
                item={modalItem}
            />
        </main>
    );
};

export default MainUI;
