// Enhanced audio synthesis for realistic cricket game sounds
export const playSound = (type: 'bet' | 'cashout' | 'crash' | 'win' | 'multiplier' | 'hit_six' | 'hit_four' | 'hit_single' | 'wicket_stumps' | 'start') => {
  if (typeof window === 'undefined') return;

  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    const playTone = (freq: number, duration: number, volume: number, type: OscillatorType = 'sine', rampFreq?: number) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = type;
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);
      if (rampFreq) {
        oscillator.frequency.exponentialRampToValueAtTime(rampFreq, audioContext.currentTime + duration);
      }
      
      gain.gain.setValueAtTime(volume, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    };

    const playNoise = (duration: number, volume: number, filterFreq: number) => {
      const bufferSize = audioContext.sampleRate * duration;
      const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = audioContext.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = audioContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, audioContext.currentTime);

      const gain = audioContext.createGain();
      gain.gain.setValueAtTime(volume, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(audioContext.destination);

      whiteNoise.start(audioContext.currentTime);
      whiteNoise.stop(audioContext.currentTime + duration);
    };

    switch (type) {
      case 'bet':
        playTone(600, 0.15, 0.2, 'sine', 800);
        break;
      case 'cashout':
        playTone(800, 0.3, 0.2, 'sine', 1200);
        setTimeout(() => playTone(1000, 0.3, 0.2, 'sine', 1500), 100);
        break;
      case 'start':
        playTone(400, 0.2, 0.1, 'sine', 500);
        break;
      case 'crash':
      case 'wicket_stumps':
        // Wood hitting wood sound (stumps)
        playTone(150, 0.1, 0.4, 'triangle', 50);
        playTone(300, 0.15, 0.3, 'square', 100);
        playNoise(0.5, 0.2, 1000); // Crowd groan
        break;
      case 'hit_six':
        // Sharp wood hit + crowd cheer
        playTone(1200, 0.05, 0.5, 'square', 800);
        playNoise(1.5, 0.3, 3000); // High crowd cheer
        break;
      case 'hit_four':
        playTone(1000, 0.05, 0.4, 'square', 700);
        playNoise(1.0, 0.2, 2000); // Moderate crowd cheer
        break;
      case 'hit_single':
        playTone(900, 0.05, 0.3, 'square', 600);
        break;
      case 'multiplier':
        playTone(800, 0.1, 0.1, 'sine', 900);
        break;
      case 'win':
        playTone(1000, 0.5, 0.2, 'sine', 1500);
        break;
    }
  } catch (e) {
    // Silently fail if audio context not available
  }
};
