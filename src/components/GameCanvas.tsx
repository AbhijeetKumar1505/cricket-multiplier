/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { GameStatus } from '../types';

interface GameCanvasProps {
  status: GameStatus;
  multiplier: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ status, multiplier }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballPosRef = useRef({ x: 50, y: 250 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let ballSpeed = 2;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Field (Green)
      ctx.fillStyle = '#1a3a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Pitch (Brown)
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(150, 200, 300, 100);

      // Draw Wickets
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(160, 210); ctx.lineTo(160, 290);
      ctx.moveTo(440, 210); ctx.lineTo(440, 290);
      ctx.stroke();

      // Draw Ball
      if (status === GameStatus.PLAYING) {
        ballPosRef.current.x += ballSpeed * multiplier;
        ballPosRef.current.y = 250 - Math.abs(Math.sin(ballPosRef.current.x / 50) * 40); // Better arc
        
        if (ballPosRef.current.x > canvas.width) ballPosRef.current.x = 0; // Reset for loop
      } else if (status === GameStatus.WAITING) {
        ballPosRef.current.x = 170;
        ballPosRef.current.y = 250;
      } else if (status === GameStatus.CRASHED) {
        // Draw "OUT!" or something
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 48px sans-serif';
        ctx.fillText('OUT!', 200, 150);
      }

      ctx.beginPath();
      ctx.arc(ballPosRef.current.x, ballPosRef.current.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = status === GameStatus.CRASHED ? '#ff4444' : '#ffffff';
      ctx.fill();
      ctx.closePath();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationFrameId);
  }, [status, multiplier]);

  return (
    <div className="relative w-full h-64 bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
      <canvas
        ref={canvasRef}
        width={600}
        height={300}
        className="w-full h-full object-cover"
      />
      <div className="absolute top-4 left-4 flex flex-col gap-1">
        <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Live Match</span>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${status === GameStatus.PLAYING ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`} />
          <span className="text-sm font-medium text-zinc-200">{status}</span>
        </div>
      </div>
    </div>
  );
};
