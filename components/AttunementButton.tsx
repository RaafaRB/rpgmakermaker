import React from 'react';
import type { Ability } from '../types';
import { FloraIcon, MateriaIcon, AetherIcon, UnformedIcon } from './Icons';

interface AttunementButtonProps {
  ability: Ability;
  onClick: (ability: Ability) => void;
  disabled: boolean;
}

const iconMap: Record<Ability['iconType'], React.ReactNode> = {
    flora: <FloraIcon />,
    materia: <MateriaIcon />,
    aether: <AetherIcon />,
    unformed: <UnformedIcon />,
};

const AttunementButton: React.FC<AttunementButtonProps> = ({ ability, onClick, disabled }) => {
  const baseClasses = `
    relative flex items-center justify-center h-14 w-14 
    bg-slate-800/50 border-2 border-slate-600 rounded-full cursor-pointer 
    transition-all duration-300 
    hover:border-violet-400 hover:bg-slate-700/80 hover:scale-110
    disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:bg-slate-800/50
    shadow-lg backdrop-blur-sm
  `;

  return (
    <div className="relative group">
      <button
        onClick={() => onClick(ability)}
        disabled={disabled || ability.iconType === 'unformed'}
        className={baseClasses}
        aria-label={`Use ${ability.name}`}
      >
        <div className="w-7 h-7 text-slate-300 group-hover:text-violet-300 transition-colors">
          {iconMap[ability.iconType]}
        </div>
      </button>
      <div 
        className="absolute bottom-full mb-3 w-max max-w-xs left-1/2 -translate-x-1/2 
        bg-slate-900/90 text-white text-xs rounded-md py-2 px-3 
        opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 
        border border-slate-700 shadow-xl backdrop-blur-sm"
      >
        <p className="font-bold text-violet-300 font-major-mono">{ability.name}</p>
        <p className="font-normal font-roboto-mono">{ability.description}</p>
      </div>
    </div>
  );
};

export default AttunementButton;
