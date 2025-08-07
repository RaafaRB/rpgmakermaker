import React from 'react';
import type { Player } from '../types';

interface TopBarProps {
  player: Player;
  onMissionDataClick: () => void;
  onPlayerPanelClick: () => void;
}

const LoadingSpinner = () => (
    <div className="w-full h-full flex justify-center items-center">
        <div className="w-6 h-6 border-2 border-dashed rounded-full animate-spin border-violet-300"></div>
    </div>
);

const TopBar: React.FC<TopBarProps> = ({ player, onMissionDataClick, onPlayerPanelClick }) => {
  return (
    <header className="absolute top-0 left-0 right-0 bg-slate-900/50 backdrop-blur-md p-2 shadow-lg z-20 flex justify-between items-center">
      <div className="relative group">
        <button onClick={onPlayerPanelClick} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
            <div className="w-14 h-14 rounded-full border-2 border-violet-400 bg-slate-800 flex-shrink-0 overflow-hidden">
            {player.imageIsLoading ? <LoadingSpinner /> : player.imageUrl &&
                <img src={player.imageUrl} alt="Player Avatar" className="w-full h-full object-cover" />
            }
            </div>
            <div>
            <h1 className="text-2xl font-bold text-slate-100 font-cinzel tracking-wider">{player.name}</h1>
            <p className="text-sm text-violet-300 font-serif">Level {player.level} &bull; Scribe of Ouroboros</p>
            </div>
        </button>
        <div className="absolute top-full mt-2 left-0 w-max max-w-xs bg-slate-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 border border-slate-700">
            <p className="font-bold font-cinzel tracking-widest">Scribe's Log</p>
        </div>
      </div>
      
      <div className="relative group">
        <button 
          onClick={onMissionDataClick}
          aria-label="Open Mission Data"
          className="bg-slate-800/80 border-2 border-slate-600 rounded-lg p-3 hover:bg-violet-900/50 hover:border-violet-400 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-violet-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        </button>
        <div className="absolute top-full mt-2 right-0 w-max max-w-xs bg-slate-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 border border-slate-700">
            <p className="font-bold font-cinzel tracking-widest">World Log</p>
        </div>
      </div>
    </header>
  );
};

export default TopBar;