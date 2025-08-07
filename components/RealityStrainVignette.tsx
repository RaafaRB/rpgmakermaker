import React from 'react';

interface RealityStrainVignetteProps {
  strainLevel: number;
}

const RealityStrainVignette: React.FC<RealityStrainVignetteProps> = ({ strainLevel }) => {
  if (strainLevel === 0) {
    return null;
  }

  // Calculate opacity: starts becoming visible at strain 1, maxes out around strain 5
  const opacity = Math.min(strainLevel * 0.25, 0.85);
  const animationClass = strainLevel > 2 ? 'animate-[static-flicker_2s_infinite_steps(1)]' : '';


  return (
    <div 
        className={`reality-strain-effect ${animationClass}`}
        style={{ opacity: opacity }}
    ></div>
  );
};

export default RealityStrainVignette;
