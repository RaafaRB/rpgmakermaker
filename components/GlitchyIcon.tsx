
import React from 'react';
import type { Ability } from '../types';
import { FloraIcon, MateriaIcon, AetherIcon, UnformedIcon } from './Icons';

interface GlitchyIconProps {
  ability: Ability;
  onClick: (id: string, name: string) => void;
}

const iconMap: Record<Ability['iconType'], React.ReactNode> = {
    flora: <FloraIcon />,
    materia: <MateriaIcon />,
    aether: <AetherIcon />,
    unformed: <UnformedIcon />,
};

const GlitchyIcon: React.FC<GlitchyIconProps> = ({ ability, onClick }) => {
  const baseClasses = "relative group flex items-center justify-center h-16 w-16 bg-slate-800 border-2 border-slate-600 rounded-lg cursor-pointer transition-all duration-200 hover:border-violet-400 hover:bg-slate-700";
  const glitchClasses = ability.isGlitched ? "glitch-active border-red-500 animate-pulse" : "";
  const iconColor = ability.isGlitched ? "text-red-400" : "text-slate-300";

  return (
    <div className="relative">
      <div
        onClick={() => onClick(ability.id, ability.name)}
        className={`${baseClasses} ${glitchClasses}`}
      >
        <div className={`w-8 h-8 ${iconColor} group-hover:text-violet-300 transition-colors`}>
          {iconMap[ability.iconType]}
        </div>
      </div>
      <div className="absolute bottom-full mb-2 w-max max-w-xs left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 border border-slate-700">
        <p className="font-bold">{ability.name}</p>
        <p className="font-normal">{ability.description}</p>
        {ability.isGlitched && <p className="text-red-400 font-bold glitch-text-shadow font-roboto-mono">Anomaly Detected</p>}
      </div>
    </div>
  );
};

export default GlitchyIcon;
