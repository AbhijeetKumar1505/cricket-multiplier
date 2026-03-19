// Simple audio generation for dopamine-driven game sounds
export const playSound = (type: 'bet' | 'cashout' | 'crash' | 'win' | 'multiplier') => {
  if (typeof window === 'undefined') return;

  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    switch (type) {
      case 'bet':
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(800, audioContext.currentTime + 0.1);
        break;
      case 'cashout':
        oscillator.frequency.setValueAtTime(900, audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(1200, audioContext.currentTime + 0.2);
        break;
      case 'crash':
        oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(80, audioContext.currentTime + 0.3);
        break;
      case 'win':
        oscillator.frequency.setValueAtTime(1000, audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(1400, audioContext.currentTime + 0.3);
        break;
      case 'multiplier':
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(900, audioContext.currentTime + 0.15);
        break;
    }

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (e) {
    // Silently fail if audio context not available
  }
};
