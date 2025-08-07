import React, { useState } from 'react';
import type { Player, Ability, CodexEntry } from '../types';
import { FloraIcon, MateriaIcon, AetherIcon, UnformedIcon } from './Icons';
import type { ModalItem } from '../App';

interface PlayerPanelProps {
  player: Player;
  abilities: Ability[];
  storySummary: string;
  codex: CodexEntry[];
  isOpen: boolean;
  onClose: () => void;
  onItemClick: (item: ModalItem) => void;
}

type ActiveTab = 'status' | 'journey' | 'codex';

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
        <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-violet-400"></div>
    </div>
);

const SectionHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex items-center gap-4 my-4">
        <div className="h-px flex-grow bg-slate-700"></div>
        <h3 className="font-cinzel text-xl text-violet-300 tracking-widest flex-shrink-0">{children}</h3>
        <div className="h-px flex-grow bg-slate-700"></div>
    </div>
);

const TabButton: React.FC<{ activeTab: ActiveTab; tabName: ActiveTab; setTab: (tab: ActiveTab) => void; children: React.ReactNode }> = ({ activeTab, tabName, setTab, children }) => (
    <button
        onClick={() => setTab(tabName)}
        className={`px-4 py-2 font-bold font-cinzel tracking-wider transition-colors duration-200 ${
            activeTab === tabName
                ? 'bg-slate-700 text-violet-300 border-b-2 border-violet-400'
                : 'text-slate-400 hover:bg-slate-800'
        }`}
    >
        {children}
    </button>
);


const PlayerPanel: React.FC<PlayerPanelProps> = ({ player, abilities, storySummary, codex, isOpen, onClose, onItemClick }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('status');

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 z-30 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>
      <aside 
        className={`fixed top-0 left-0 h-full w-full max-w-md bg-slate-900/80 backdrop-blur-lg border-r-2 border-slate-700 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="p-4 h-full flex flex-col">
            <div className="flex justify-between items-center mb-2 flex-shrink-0">
                <div className="flex items-center gap-4 w-full">
                     <div className="h-px flex-grow bg-slate-700"></div>
                    <h2 className="font-cinzel text-2xl text-violet-200 tracking-widest">Scribe's Log</h2>
                     <div className="h-px flex-grow bg-slate-700"></div>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-white ml-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>

            <div className="border-b-2 border-slate-700 mb-4 flex-shrink-0">
                <TabButton activeTab={activeTab} setTab={setActiveTab} tabName="status">Status</TabButton>
                <TabButton activeTab={activeTab} setTab={setActiveTab} tabName="journey">Journey</TabButton>
                <TabButton activeTab={activeTab} setTab={setActiveTab} tabName="codex">Codex</TabButton>
            </div>

            <div className="overflow-y-auto pr-2 flex-grow">
                {activeTab === 'status' && (
                    <div className="space-y-4">
                        <div className="flex flex-col gap-4 items-center">
                            <div className="w-48 h-48 bg-slate-800 rounded-md border-2 border-slate-600 flex-shrink-0">
                                {player.imageIsLoading ? <LoadingSpinner /> : player.imageUrl &&
                                    <img src={player.imageUrl} alt={player.name} className="w-full h-full object-cover rounded-md" />
                                }
                            </div>
                            <div className="text-center">
                                <h4 className="text-xl font-bold text-slate-100 font-cinzel tracking-wider">{player.name}, Level {player.level}</h4>
                                <p className="text-sm text-slate-300 font-serif italic whitespace-pre-wrap mt-2">"{player.description}"</p>
                            </div>
                        </div>
                        <SectionHeader>Attunements</SectionHeader>
                        <div className="space-y-3">
                            {abilities.map(ability => (
                                <div key={ability.id} className="flex gap-4 items-start p-2 bg-slate-800/30 rounded-lg">
                                    <div className="w-12 h-12 bg-slate-700 rounded-md flex-shrink-0 border border-slate-600 p-2">
                                        <div className={`w-full h-full ${ability.iconType === 'unformed' ? 'text-slate-500' : 'text-violet-300'}`}>
                                            <AttunementIcon type={ability.iconType} />
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="font-bold font-cinzel text-violet-300">{ability.name}</h4>
                                        <p className="text-sm text-slate-400 font-serif">{ability.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                 {activeTab === 'journey' && (
                    <div>
                        <SectionHeader>The Story So Far</SectionHeader>
                        <p className="text-slate-300 font-serif whitespace-pre-wrap text-base">{storySummary}</p>
                    </div>
                 )}
                {activeTab === 'codex' && (
                    <div>
                        {codex.length === 0 ? <p className="text-slate-400 italic text-center py-4">Your codex is empty. Discover more about the world to fill its pages.</p> : (
                            <div className="grid grid-cols-4 gap-3">
                                {codex.map(entry => (
                                     <button 
                                        key={entry.name}
                                        onClick={() => onItemClick(entry)}
                                        className="group relative aspect-square text-left bg-slate-800 rounded-md border-2 border-slate-600 hover:border-violet-400 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-400"
                                    >
                                        {entry.imageIsLoading ? <LoadingSpinner /> : entry.imageUrl &&
                                            <img src={entry.imageUrl} alt={entry.name} className="w-full h-full object-cover rounded-md group-hover:scale-105 transition-transform"/>
                                        }
                                        <div className="absolute bottom-0 left-0 right-0 p-1 bg-gradient-to-t from-black/80 to-transparent">
                                            <p className="font-bold text-xs text-center font-cinzel tracking-wider text-white truncate">{entry.name}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                 )}
            </div>
        </div>
      </aside>
    </>
  );
};


const AttunementIcon: React.FC<{ type: Ability['iconType'] }> = ({ type }) => {
    const iconMap: Record<Ability['iconType'], React.ReactNode> = {
        flora: <FloraIcon />,
        materia: <MateriaIcon />,
        aether: <AetherIcon />,
        unformed: <UnformedIcon />,
    };
    return iconMap[type];
}

export default PlayerPanel;
