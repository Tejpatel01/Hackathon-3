// src/utils/AudioManager.js
export class AudioManager {
  constructor() {
    this.audioContext = null;
    this.sounds = {};
    this.isBackgroundPlaying = false;
    this.backgroundSource = null;
    this.backgroundGain = null;
    this.ambientSource = null;
    this.ambientGain = null;
    this.sfxVolume = 1.0;
    this.musicVolume = 0.5;
    this.ambientVolume = 0.3;
    this.beepInterval = null;
    this.sequenceTimeout = null;
    this.initialize();
  }

  initialize() {
    try {
      // Create audio context on user interaction
      document.addEventListener('click', this.createAudioContext.bind(this), { once: true });
      document.addEventListener('touchstart', this.createAudioContext.bind(this), { once: true });
    } catch (error) {
      console.error("Audio initialization failed:", error);
    }
  }

  createAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.createSounds();
      
      // Restore playback state if music was playing before refresh
      if (localStorage.getItem('musicPlaying') === 'true') {
        this.play('background');
      }
    }
  }

  createSounds() {
    this.sounds = {
      hover: this.createWhooshSound(),
      click: this.createClickSound(),
      sparkle: this.createSparkleSound(),
      select: this.createSelectSound(),
      ambient: this.createAmbientSound(),
      welcome: this.createWelcomeSound(),
      success: this.createSuccessSound(),
      failure: this.createFailureSound(),
      transition: this.createTransitionSound(),
      achievement: this.createAchievementSound(),
      cosmic: this.createCosmicPadSound()
    };
  }

  resumeAudioContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  createWhooshSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      const pan = this.audioContext.createStereoPanner();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);
      
      gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      
      pan.pan.value = Math.random() * 2 - 1;
      
      osc.connect(gain);
      gain.connect(pan);
      pan.connect(this.audioContext.destination);
      
      osc.start(now);
      osc.stop(now + 0.3);
    };
  }

  createClickSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.05);
      
      gain.gain.setValueAtTime(0.4 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      
      osc.start(now);
      osc.stop(now + 0.1);
    };
  }

  createSparkleSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const osc1 = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(2093, now);
      osc1.frequency.exponentialRampToValueAtTime(3136, now + 0.3);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(2637, now);
      osc2.frequency.exponentialRampToValueAtTime(4186, now + 0.3);
      
      gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioContext.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.5);
      osc2.stop(now + 0.5);
    };
  }

  createSelectSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const osc1 = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(440, now);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(554.37, now);
      
      gain.gain.setValueAtTime(0.5 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioContext.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.5);
      osc2.stop(now + 0.5);
    };
  }

  createCosmicPadSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const osc1 = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      const filter = this.audioContext.createBiquadFilter();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(110, now);
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(220, now);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + 4);
      filter.Q.setValueAtTime(2, now);
      
      gain.gain.setValueAtTime(0.1 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 5);
      
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioContext.destination);
      
      const lfo = this.audioContext.createOscillator();
      const lfoGain = this.audioContext.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.3;
      lfoGain.gain.value = 10;
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfoGain.connect(osc2.frequency);
      
      osc1.start(now);
      osc2.start(now);
      lfo.start(now);
      
      osc1.stop(now + 5);
      osc2.stop(now + 5);
      lfo.stop(now + 5);
    };
  }

  createAmbientSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext || this.ambientSource) return;
      
      const bufferSize = this.audioContext.sampleRate * 2;
      const whiteNoiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const pinkNoiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      
      const whiteData = whiteNoiseBuffer.getChannelData(0);
      const pinkData = pinkNoiseBuffer.getChannelData(0);
      
      let b0, b1, b2, b3, b4, b5, b6;
      b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
      
      for (let i = 0; i < bufferSize; i++) {
        whiteData[i] = Math.random() * 2 - 1;
        
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        pinkData[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        pinkData[i] *= 0.11;
        b6 = white * 0.115926;
      }
      
      this.ambientSource = this.audioContext.createBufferSource();
      this.ambientSource.buffer = whiteNoiseBuffer;
      this.ambientSource.loop = true;
      
      const pinkSource = this.audioContext.createBufferSource();
      pinkSource.buffer = pinkNoiseBuffer;
      pinkSource.loop = true;
      
      const whiteFilter = this.audioContext.createBiquadFilter();
      whiteFilter.type = 'bandpass';
      whiteFilter.frequency.value = 300;
      whiteFilter.Q.value = 0.5;
      
      const pinkFilter = this.audioContext.createBiquadFilter();
      pinkFilter.type = 'highpass';
      pinkFilter.frequency.value = 100;
      
      this.ambientGain = this.audioContext.createGain();
      this.ambientGain.gain.value = 0.02 * this.ambientVolume;
      
      const pinkGain = this.audioContext.createGain();
      pinkGain.gain.value = 0.01 * this.ambientVolume;
      
      this.ambientSource.connect(whiteFilter);
      whiteFilter.connect(this.ambientGain);
      
      pinkSource.connect(pinkFilter);
      pinkFilter.connect(pinkGain);
      
      this.ambientGain.connect(this.audioContext.destination);
      pinkGain.connect(this.audioContext.destination);
      
      this.ambientSource.start();
      pinkSource.start();
      
      this.beepInterval = setInterval(() => {
        if (Math.random() > 0.6 && this.audioContext) {
          const now = this.audioContext.currentTime;
          const osc = this.audioContext.createOscillator();
          const gainNode = this.audioContext.createGain();
          const panNode = this.audioContext.createStereoPanner();
          
          const type = Math.random() > 0.5 ? 'sine' : 'triangle';
          const baseFreq = 400 + Math.random() * 1200;
          const duration = 0.1 + Math.random() * 0.3;
          
          osc.type = type;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq + (Math.random() * 500), now + duration);
          
          gainNode.gain.setValueAtTime(0.05 * this.sfxVolume, now);
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration * 2);
          
          panNode.pan.value = Math.random() * 2 - 1;
          
          osc.connect(gainNode);
          gainNode.connect(panNode);
          panNode.connect(this.audioContext.destination);
          
          osc.start(now);
          osc.stop(now + duration * 2);
        }
      }, 2000 + Math.random() * 3000);
      
      setInterval(() => {
        if (Math.random() > 0.8 && this.audioContext) {
          this.play('cosmic');
        }
      }, 8000 + Math.random() * 10000);
    };
  }

  createWelcomeSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const sequence = [
        { note: 523.25, duration: 0.3 },
        { note: 659.25, duration: 0.3 },
        { note: 783.99, duration: 0.6 }
      ];
      
      sequence.forEach((tone, i) => {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(tone.note, now + i * 0.4);
        
        gain.gain.setValueAtTime(0.3 * this.sfxVolume, now + i * 0.4);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.4 + tone.duration);
        
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        osc.start(now + i * 0.4);
        osc.stop(now + i * 0.4 + tone.duration);
      });
    };
  }

  createSuccessSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const osc1 = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now);
      osc1.frequency.exponentialRampToValueAtTime(1046.5, now + 0.3);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, now);
      osc2.frequency.exponentialRampToValueAtTime(1318.51, now + 0.3);
      
      gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.audioContext.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.5);
      osc2.stop(now + 0.5);
    };
  }

  createFailureSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.5);
      
      gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
      
      osc.connect(gain);
      gain.connect(this.audioContext.destination);
      
      osc.start(now);
      osc.stop(now + 0.6);
    };
  }

  createTransitionSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const noise = this.audioContext.createBufferSource();
      const buffer = this.audioContext.createBuffer(1, this.audioContext.sampleRate * 0.5, this.audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < buffer.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      noise.buffer = buffer;
      
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1000;
      
      const gain = this.audioContext.createGain();
      gain.gain.setValueAtTime(0.5 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioContext.destination);
      
      noise.start(now);
      noise.stop(now + 0.5);
    };
  }

  createAchievementSound() {
    return () => {
      this.resumeAudioContext();
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      const sequence = [
        { note: 1046.5, duration: 0.1 },
        { note: 1318.51, duration: 0.1 },
        { note: 1567.98, duration: 0.1 },
        { note: 2093, duration: 0.3 }
      ];
      
      sequence.forEach((tone, i) => {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(tone.note, now + i * 0.15);
        
        gain.gain.setValueAtTime(0.3 * this.sfxVolume, now + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + tone.duration);
        
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + tone.duration);
      });
    };
  }

  async loadMusicTrack(url) {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      return await this.audioContext.decodeAudioData(arrayBuffer);
    } catch (error) {
      console.error("Error loading music track:", error);
      throw error;
    }
  }

  initBackgroundMusic() {
    this.resumeAudioContext();
    if (!this.audioContext || this.backgroundSource) return;
    
    this.loadMusicTrack('https://assets.mixkit.co/music/preview/mixkit-game-show-suspense-waiting-668.mp3')
      .then(buffer => {
        this.backgroundSource = this.audioContext.createBufferSource();
        this.backgroundSource.buffer = buffer;
        this.backgroundSource.loop = true;
        
        this.backgroundGain = this.audioContext.createGain();
        this.backgroundGain.gain.value = this.musicVolume;
        
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        
        this.backgroundSource.connect(filter);
        filter.connect(this.backgroundGain);
        this.backgroundGain.connect(this.audioContext.destination);
        
        this.backgroundSource.start();
        this.isBackgroundPlaying = true;
        localStorage.setItem('musicPlaying', 'true');
      })
      .catch(error => {
        console.error("Using fallback music:", error);
        this.createFallbackBackgroundMusic();
      });
  }

  createFallbackBackgroundMusic() {
    this.backgroundSource = this.audioContext.createOscillator();
    this.backgroundGain = this.audioContext.createGain();
    
    this.backgroundSource.type = 'sine';
    this.backgroundGain.gain.value = 0.1 * this.musicVolume;
    
    const notes = [261.63, 329.63, 392.00, 523.25];
    let noteIndex = 0;
    
    const playNote = () => {
      if (!this.audioContext) return;
      
      const now = this.audioContext.currentTime;
      this.backgroundSource.frequency.setValueAtTime(notes[noteIndex], now);
      
      noteIndex = (noteIndex + 1) % notes.length;
      
      if (this.isBackgroundPlaying) {
        this.sequenceTimeout = setTimeout(playNote, 500);
      }
    };
    
    this.backgroundSource.connect(this.backgroundGain);
    this.backgroundGain.connect(this.audioContext.destination);
    
    this.backgroundSource.start();
    playNote();
    this.isBackgroundPlaying = true;
    localStorage.setItem('musicPlaying', 'true');
  }

  play(soundName) {
    if (!this.audioContext) {
      this.createAudioContext();
      return;
    }
    
    try {
      if (soundName === 'background') {
        if (!this.isBackgroundPlaying) {
          this.initBackgroundMusic();
          this.isBackgroundPlaying = true;
          localStorage.setItem('musicPlaying', 'true');
        }
      } else if (this.sounds[soundName]) {
        this.sounds[soundName]();
      }
    } catch (error) {
      console.error(`Error playing ${soundName}:`, error);
    }
  }

  stop(soundName) {
    if (!this.audioContext) return;
    
    if (soundName === 'background' && this.isBackgroundPlaying) {
      clearTimeout(this.sequenceTimeout);
      if (this.backgroundSource) {
        this.backgroundSource.stop();
        this.backgroundSource.disconnect();
        this.backgroundSource = null;
      }
      this.isBackgroundPlaying = false;
      localStorage.setItem('musicPlaying', 'false');
    } else if (soundName === 'ambient' && this.ambientSource) {
      clearInterval(this.beepInterval);
      this.ambientSource.stop();
      this.ambientSource.disconnect();
      this.ambientSource = null;
    }
  }

  toggleBackgroundMusic() {
    if (this.isBackgroundPlaying) {
      this.stop('background');
    } else {
      this.play('background');
    }
  }

  setBackgroundVolume(volume) {
    this.musicVolume = volume;
    if (this.backgroundGain) {
      this.backgroundGain.gain.value = volume;
    }
  }

  setSFXVolume(volume) {
    this.sfxVolume = volume;
  }

  setAmbientVolume(volume) {
    this.ambientVolume = volume;
    if (this.ambientGain) {
      this.ambientGain.gain.value = 0.02 * volume;
    }
  }

  cleanup() {
    this.stop('background');
    this.stop('ambient');
    clearInterval(this.beepInterval);
    clearTimeout(this.sequenceTimeout);
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
    }
  }
}

export const audioManager = new AudioManager();
