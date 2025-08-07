import React, { useState } from 'react';
import type { Quest, Character, InventoryItem } from '../types';
import type { ModalItem } from '../App';

interface SidePanelProps {
  quest: Quest;
  characters: Character[];
  inventory: InventoryItem[];
  isOpen: boolean;
  onClose: () => void;
  onItemClick: (item: ModalItem) => void;
}

type ActiveTab = 'objective' | 'characters' | 'inventory';

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
        <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-violet-400"></div>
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


const SidePanel: React.FC<SidePanelProps> = ({ quest, characters, inventory, isOpen, onClose, onItemClick }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('objective');

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 z-30 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>
      <aside 
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-900/80 backdrop-blur-lg border-l-2 border-slate-700 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="p-4 h-full flex flex-col">
            <div className="flex justify-between items-center mb-2 flex-shrink-0">
                <div className="flex items-center gap-4 w-full">
                    <div className="h-px flex-grow bg-slate-700"></div>
                    <h2 className="font-cinzel text-2xl text-violet-200 tracking-widest">World Log</h2>
                    <div className="h-px flex-grow bg-slate-700"></div>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-white ml-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            <div className="border-b-2 border-slate-700 mb-4 flex-shrink-0">
                <TabButton activeTab={activeTab} setTab={setActiveTab} tabName="objective">Objective</TabButton>
                <TabButton activeTab={activeTab} setTab={setActiveTab} tabName="characters">Characters</TabButton>
                <TabButton activeTab={activeTab} setTab={setActiveTab} tabName="inventory">Inventory</TabButton>
            </div>

            <div className="overflow-y-auto flex-grow">
                {activeTab === 'objective' && (
                     <div className="space-y-4">
                        <div className="w-full h-48 bg-slate-800 rounded-md border-2 border-slate-600">
                            {quest.imageIsLoading ? <LoadingSpinner /> : quest.imageUrl && 
                                <img src={quest.imageUrl} alt={quest.title} className="w-full h-full object-cover rounded-md" />
                            }
                        </div>
                        <h3 className="text-2xl font-bold font-cinzel tracking-wide text-slate-100">{quest.title}</h3>
                        <p className="text-slate-300 font-serif whitespace-pre-wrap text-base">{quest.description}</p>
                    </div>
                )}
                 {activeTab === 'characters' && (
                    <div>
                        {characters.length === 0 ? <p className="text-slate-400 italic text-center py-4">No key characters met yet.</p> : (
                            <div className="grid grid-cols-2 gap-4">
                                {characters.map(char => (
                                    <button 
                                        key={char.name}
                                        onClick={() => onItemClick(char)}
                                        className="group text-left bg-slate-800/50 p-2 rounded-lg border border-slate-700 hover:bg-slate-700/70 hover:border-violet-500 transition-all focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    >
                                        <div className="w-full h-32 bg-slate-700 rounded-md mb-2 overflow-hidden">
                                            {char.imageIsLoading ? <LoadingSpinner /> : char.imageUrl &&
                                                <img src={char.imageUrl} alt={char.name} className="w-full h-full object-cover rounded-md group-hover:scale-105 transition-transform duration-300"/>
                                            }
                                        </div>
                                        <h4 className="font-bold text-center font-cinzel tracking-wider">{char.name}</h4>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                 )}
                 {activeTab === 'inventory' && (
                     <div>
                        {inventory.length === 0 ? <p className="text-slate-400 italic text-center py-4">Inventory is empty.</p> : (
                            <div className="grid grid-cols-4 gap-3">
                                {inventory.map(item => (
                                    <button 
                                        key={item.name}
                                        onClick={() => onItemClick(item)}
                                        className="group relative aspect-square text-left bg-slate-800 rounded-md border-2 border-slate-600 hover:border-violet-400 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-400"
                                    >
                                        {item.imageIsLoading ? <LoadingSpinner /> : item.imageUrl &&
                                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover rounded-md group-hover:scale-105 transition-transform"/>
                                        }
                                        <div className="absolute bottom-0 left-0 right-0 p-1 bg-gradient-to-t from-black/80 to-transparent">
                                            <p className="font-bold text-xs text-center font-cinzel tracking-wider text-white truncate">{item.name}</p>
                                        </div>
                                        <div className="absolute top-full mt-1 w-max left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 border border-slate-700">
                                            <p className="font-bold font-cinzel tracking-wider text-violet-300">{item.name}</p>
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

export default SidePanel;
