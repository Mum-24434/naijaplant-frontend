'use client';
import { useEffect, useState } from 'react';

interface Leaf {
  id: number;
  x: number;
  duration: number;
  delay: number;
  size: number;
  rotation: number;
}

export default function LeafParticles({ count = 12 }: { count?: number }) {
  const [leaves, setLeaves] = useState<Leaf[]>([]);

  useEffect(() => {
    setLeaves(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        duration: 8 + Math.random() * 12,
        delay: Math.random() * 10,
        size: 16 + Math.random() * 24,
        rotation: Math.random() * 360
      }))
    );
  }, [count]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {leaves.map(leaf => (
        <div
          key={leaf.id}
          className="absolute leaf-particle"
          style={{
            left: `${leaf.x}%`,
            top: '-60px',
            width: leaf.size,
            height: leaf.size,
            animation: `leafFall ${leaf.duration}s linear ${leaf.delay}s infinite`
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M12 2C6 2 2 7 2 12C2 17 6 21 12 21C17 21 21 17 21 12C21 7 17 2 12 2Z"
              fill="currentColor"
              className="text-forest-600 opacity-40"
              style={{ transform: `rotate(${leaf.rotation}deg)`, transformOrigin: 'center' }}
            />
            <path
              d="M12 2L12 21M2 12L21 12"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-forest-500 opacity-30"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}
