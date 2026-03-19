'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ConfettiItem {
  id: number;
  x: number;
  y: number;
  delay: number;
  colorIndex: number;
  randomX: number;
}

export default function Confetti({ trigger }: { trigger?: boolean }) {
  const [confettis, setConfettis] = useState<ConfettiItem[]>([]);

  useEffect(() => {
    if (trigger) {
      const newConfettis = [...Array(30)].map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: -10,
        delay: Math.random() * 0.2,
        colorIndex: Math.floor(Math.random() * 5),
        randomX: (Math.random() - 0.5) * 100,
      }));
      setConfettis(newConfettis);

      const timer = setTimeout(() => setConfettis([]), 2000);
      return () => clearTimeout(timer);
    }
  }, [trigger]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {confettis.map(confetti => (
        <motion.div
          key={confetti.id}
          className="absolute w-2 h-2 rounded-full"
          style={{
            left: `${confetti.x}%`,
            top: `${confetti.y}%`,
            backgroundColor: ['#ff6b35', '#ffd60a', '#00b4d8', '#ff3333', '#00ff00'][
              confetti.colorIndex
            ],
          }}
          initial={{
            opacity: 1,
            y: -10,
            x: 0,
          }}
          animate={{
            opacity: 0,
            y: 100,
            x: confetti.randomX,
            rotate: 360,
          }}
          transition={{
            duration: 2,
            delay: confetti.delay,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  );
}
