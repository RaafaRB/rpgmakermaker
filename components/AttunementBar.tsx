import React from 'react';
import type { Ability } from '../types';
import AttunementButton from './AttunementButton';

interface AttunementBarProps {
  abilities: Ability[];
  onAbilityClick: (ability: Ability) => void;
  isLoading: boolean;
}

const AttunementBar: React.FC<AttunementBarProps> = ({ abilities, onAbilityClick, isLoading }) => {
  return (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-4">
      {abilities.map((ability) => (
        <AttunementButton
          key={ability.id}
          ability={ability}
          onClick={onAbilityClick}
          disabled={isLoading}
        />
      ))}
    </div>
  );
};

export default AttunementBar;