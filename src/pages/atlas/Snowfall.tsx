import React, { useState } from 'react';

function makeFlake(): React.CSSProperties {
  const depth = Math.random();
  const size = 1.5 + depth * depth * 3;
  const duration = 24 - 14 * depth + Math.random() * 4;
  return {
    left: `${Math.random() * 104 - 2}%`,
    width: size,
    height: size,
    opacity: 0.3 + depth * 0.45,
    animationDuration: `${duration}s`,
    animationDelay: `${-Math.random() * duration}s`,
    '--sway': `${(Math.random() - 0.5) * 60}px`,
    '--period': `${2 + Math.random() * 3}s`,
  } as React.CSSProperties;
}

export default function Snowfall() {
  const [flakes] = useState(() => Array.from({ length: 72 }, makeFlake));
  return (
    <div aria-hidden="true" className="atlas-snow">
      {flakes.map((style, index) => (
        <span key={index} style={style} />
      ))}
    </div>
  );
}
