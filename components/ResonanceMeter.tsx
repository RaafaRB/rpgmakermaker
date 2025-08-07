import React from 'react';

interface ResonanceMeterProps {
    current: number;
    max: number;
}

const ResonanceMeter: React.FC<ResonanceMeterProps> = ({ current, max }) => {
    return (
        <div className="flex items-center justify-center gap-2 mb-3">
            <p className="text-xs font-roboto-mono text-slate-400 mr-2">Resonance:</p>
            {Array.from({ length: max }).map((_, index) => {
                const isActive = index < current;
                return (
                    <div 
                        key={index} 
                        className={`
                            w-5 h-5 rounded-full border-2 
                            ${isActive ? 'bg-violet-500 border-violet-300 shadow-[0_0_8px_rgba(196,181,253,0.7)]' : 'bg-slate-700 border-slate-500'}
                            transition-all duration-300
                        `}
                        title={`Resonance Charge ${index + 1}`}
                    ></div>
                );
            })}
        </div>
    );
};

export default ResonanceMeter;
