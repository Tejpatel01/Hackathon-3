// src/components/Home.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { audioManager } from '../utils/AudioManager';

const games = [
  { name: 'Code Quest', path: '/code-quest', icon: '🤖', color: '#3498db', accent: '#1d6fa5' },
  { name: 'Music Maestro', path: '/music-maestro', icon: '🎵', color: '#9b59b6', accent: '#8e44ad' },
  { name: 'Time Travel Math', path: '/time-math', icon: '⏳', color: '#1abc9c', accent: '#16a085' },
  { name: 'Grammar Galaxy', path: '/grammar-galaxy', icon: '🚀', color: '#e67e22', accent: '#d35400' },
  { name: 'Fraction Frenzy', path: '/fraction-frenzy', icon: '🍕', color: '#e74c3c', accent: '#c0392b' },
  { name: 'Math Meteor Defense', path: '/math-meteor', icon: '☄️', color: '#2ecc71', accent: '#27ae60' },
  { name: 'Science Lab', path: '/science-lab', icon: '🧪', color: '#f1c40f', accent: '#f39c12' },
  { name: 'GeoQuest', path: '/geo-quest', icon: '🌍', color: '#9b59b6', accent: '#8e44ad' },
];

// Calculate positions based on screen size and number of games
const calculatePositions = (width, height) => {
  const positions = [];
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.35;
  const angleStep = (Math.PI * 2) / games.length;
  
  // Outer ring positions
  games.forEach((game, i) => {
    const angle = i * angleStep;
    positions.push({
      ...game,
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
      z: 1
    });
  });
  
  return positions;
};

const planetVariants = {
  initial: { scale: 1, rotate: 0 },
  hover: {
    scale: 1.2,
    rotate: [0, -5, 0, 5, 0],
    transition: { 
      scale: { type: 'spring', stiffness: 300, damping: 10 },
      rotate: { duration: 1.5, repeat: Infinity }
    }
  }
};

const sparkleVariants = {
  initial: { scale: 0, opacity: 0 },
  hover: { 
    scale: [1, 1.5, 0], 
    opacity: [1, 1, 0],
    transition: { duration: 1.2, repeat: Infinity, delay: Math.random() * 0.3 }
  }
};

const SoundButton = ({ isMusicOn, toggleMusic }) => (
  <motion.button
    onClick={toggleMusic}
    whileHover={{ scale: 1.1, rotate: 5 }}
    whileTap={{ scale: 0.9 }}
    style={{
      position: 'absolute',
      top: '20px',
      right: '20px',
      background: 'rgba(0,0,0,0.7)',
      border: '2px solid rgba(255,255,255,0.3)',
      borderRadius: '50%',
      width: '60px',
      height: '60px',
      color: 'white',
      cursor: 'pointer',
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.8rem',
      backdropFilter: 'blur(10px)',
      boxShadow: '0 0 15px rgba(255,255,255,0.2)'
    }}
  >
    {isMusicOn ? '🔊' : '🔇'}
  </motion.button>
);

const AudioSettingsPanel = ({ audioSettings, setAudioSettings, onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 20 }}
    style={{
      position: 'absolute',
      top: '90px',
      right: '20px',
      background: 'rgba(0,0,0,0.7)',
      padding: '1rem',
      borderRadius: '10px',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255,255,255,0.2)',
      zIndex: 100,
      minWidth: '250px'
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h4 style={{ marginTop: 0, color: 'white' }}>Audio Settings</h4>
      <motion.button
        onClick={onClose}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          background: 'none',
          border: 'none',
          color: 'white',
          cursor: 'pointer',
          fontSize: '1.2rem',
          padding: '0'
        }}
      >
        ×
      </motion.button>
    </div>
    <div style={{ marginBottom: '0.5rem' }}>
      <label style={{ display: 'block', marginBottom: '0.3rem', color: 'white' }}>Music Volume</label>
      <input 
        type="range" 
        min="0" 
        max="1" 
        step="0.1"
        value={audioSettings.musicVolume}
        onChange={(e) => {
          const volume = parseFloat(e.target.value);
          setAudioSettings({...audioSettings, musicVolume: volume});
          audioManager.setBackgroundVolume(volume);
        }}
        style={{ width: '100%' }}
      />
    </div>
    <div style={{ marginBottom: '0.5rem' }}>
      <label style={{ display: 'block', marginBottom: '0.3rem', color: 'white' }}>SFX Volume</label>
      <input 
        type="range" 
        min="0" 
        max="1" 
        step="0.1"
        value={audioSettings.sfxVolume}
        onChange={(e) => {
          const volume = parseFloat(e.target.value);
          setAudioSettings({...audioSettings, sfxVolume: volume});
          audioManager.setSFXVolume(volume);
        }}
        style={{ width: '100%' }}
      />
    </div>
    <div>
      <label style={{ display: 'block', marginBottom: '0.3rem', color: 'white' }}>Ambient Volume</label>
      <input 
        type="range" 
        min="0" 
        max="1" 
        step="0.1"
        value={audioSettings.ambientVolume}
        onChange={(e) => {
          const volume = parseFloat(e.target.value);
          setAudioSettings({...audioSettings, ambientVolume: volume});
          audioManager.setAmbientVolume(volume);
        }}
        style={{ width: '100%' }}
      />
    </div>
  </motion.div>
);

const FloatingTitle = () => (
  <motion.div
    animate={{
      y: [0, -15, 0],
      scale: [1, 1.05, 1],
      opacity: [0.9, 1, 0.9]
    }}
    transition={{
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut'
    }}
    style={{ 
      textAlign: 'center',
      textShadow: '0 0 20px rgba(255,255,255,0.7)',
      zIndex: 10,
      position: 'relative',
      padding: '2rem 0'
    }}
  >
    <motion.h1 
      style={{ 
        fontSize: 'clamp(2.5rem, 8vw, 4.5rem)', 
        margin: 0, 
        fontWeight: '800', 
        background: 'linear-gradient(to right, #12c2e9, #c471ed, #f64f59)',
        WebkitBackgroundClip: 'text', 
        WebkitTextFillColor: 'transparent',
        letterSpacing: '1px',
        marginBottom: '0.5rem'
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
    >
      Cosmic Explorer
    </motion.h1>
    <motion.p 
      style={{ 
        fontSize: 'clamp(1rem, 3vw, 1.5rem)', 
        margin: 0, 
        color: '#e0f7fa',
        fontWeight: 300,
        maxWidth: '600px',
        margin: '0 auto',
        lineHeight: '1.6'
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4 }}
    >
      Journey through galaxies of knowledge. Select a planet to begin your adventure!
    </motion.p>
  </motion.div>
);

const Particle = ({ top, left, size, color, delay, duration, path }) => {
  const pathRef = useRef(path || [
    { x: 0, y: 0 },
    { x: Math.random() * 100 - 50, y: Math.random() * 100 - 50 },
    { x: Math.random() * 100 - 50, y: Math.random() * 100 - 50 }
  ]);

  return (
    <motion.div
      style={{
        position: 'absolute',
        top: `${top}%`,
        left: `${left}%`,
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: color,
        pointerEvents: 'none',
        zIndex: 0
      }}
      animate={{
        scale: [0, size/3, 0],
        opacity: [0, 0.8, 0],
        rotate: [0, 180, 360],
        x: pathRef.current.map(p => p.x),
        y: pathRef.current.map(p => p.y)
      }}
      transition={{
        duration: duration || 5 + Math.random() * 10,
        repeat: Infinity,
        delay: delay || Math.random() * 2,
        ease: "easeInOut",
        times: [0, 0.5, 1]
      }}
    />
  );
};

const Nebula = () => {
  const colors = [
    'rgba(138, 43, 226, 0.1)',
    'rgba(0, 191, 255, 0.1)',
    'rgba(255, 105, 180, 0.1)',
    'rgba(50, 205, 50, 0.1)'
  ];
  
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
      {colors.map((color, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            top: `${10 + Math.random() * 80}%`,
            left: `${10 + Math.random() * 80}%`,
            width: `${300 + Math.random() * 500}px`,
            height: `${300 + Math.random() * 500}px`,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
            opacity: 0.1,
            filter: 'blur(80px)'
          }}
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.1, 0.3, 0.1],
            x: [0, Math.random() * 200 - 100],
            y: [0, Math.random() * 200 - 100]
          }}
          transition={{
            duration: 20 + Math.random() * 30,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

const PlanetRing = ({ color, size, delay }) => (
  <motion.div
    style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: `${size}%`,
      height: '2px',
      background: `linear-gradient(to right, transparent, ${color}, transparent)`,
      transform: 'translate(-50%, -50%) rotate(20deg)',
      zIndex: -1
    }}
    initial={{ opacity: 0, scale: 0 }}
    animate={{ 
      opacity: [0, 0.7, 0],
      scale: [0, 1, 0],
      rotate: 360
    }}
    transition={{ 
      duration: 8,
      repeat: Infinity,
      ease: 'linear',
      delay
    }}
  />
);

const PlanetIcon = ({ game, isHovered, handleGameHover, handleGameClick }) => {
  const [showRings, setShowRings] = useState(false);
  
  useEffect(() => {
    if (isHovered) {
      const timer = setTimeout(() => setShowRings(true), 300);
      return () => clearTimeout(timer);
    } else {
      setShowRings(false);
    }
  }, [isHovered]);

  return (
    <div
      style={{
        position: 'absolute',
        top: `${game.y}px`,
        left: `${game.x}px`,
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        zIndex: isHovered ? 10 : game.z,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        perspective: '1000px'
      }}
    >
      <motion.div
        variants={planetVariants}
        initial="initial"
        whileHover="hover"
        onHoverStart={() => handleGameHover(game, true)}
        onHoverEnd={() => handleGameHover(game, false)}
        onClick={handleGameClick}
        style={{
          width: 'clamp(80px, 10vw, 120px)',
          height: 'clamp(80px, 10vw, 120px)',
          cursor: 'pointer',
          position: 'relative',
          filter: isHovered ? `drop-shadow(0 0 25px ${game.color})` : 'none'
        }}
      >
        <motion.div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: `radial-gradient(circle at 30% 30%, ${game.color}, ${game.accent})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            border: `3px solid rgba(255,255,255,0.7)`,
            boxShadow: `0 0 25px ${game.color}, inset 0 0 25px rgba(0,0,0,0.5)`,
            transformStyle: 'preserve-3d',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {game.icon}
          
          <motion.div
            style={{
              position: 'absolute',
              top: '20%',
              left: '30%',
              width: '25%',
              height: '25%',
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.2)',
              boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
            }}
            animate={{
              x: [0, 10, 0],
              y: [0, 5, 0]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          />
        </motion.div>
        
        {showRings && (
          <>
            <PlanetRing color={game.color} size={180} delay={0} />
            <PlanetRing color={game.accent} size={220} delay={0.5} />
            <PlanetRing color={game.color} size={260} delay={1} />
          </>
        )}
        
        <motion.div 
          variants={sparkleVariants} 
          style={{ position: 'absolute', top: 5, left: 5, fontSize: '1.2rem' }}
        >
          ✨
        </motion.div>
        <motion.div 
          variants={sparkleVariants} 
          style={{ position: 'absolute', bottom: 10, right: 10, fontSize: '1rem' }}
        >
          ⭐
        </motion.div>
        
        {isHovered && (
          <>
            <motion.div
              style={{
                position: 'absolute',
                top: '-15px',
                left: '-15px',
                right: '-15px',
                bottom: '-15px',
                borderRadius: '50%',
                border: `2px solid ${game.color}`,
                zIndex: -1
              }}
              animate={{
                scale: [1, 1.4, 1],
                opacity: [0.7, 0.3, 0.7]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity
              }}
            />
            <motion.div
              style={{
                position: 'absolute',
                top: '-25px',
                left: '-25px',
                right: '-25px',
                bottom: '-25px',
                borderRadius: '50%',
                border: `1px solid ${game.color}`,
                zIndex: -1
              }}
              animate={{
                scale: [1, 1.6, 1],
                opacity: [0.5, 0.1, 0.5]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: 0.5
              }}
            />
          </>
        )}
      </motion.div>
      
      <motion.div 
        style={{ 
          marginTop: 'clamp(10px, 2vw, 20px)', 
          fontWeight: 'bold', 
          background: 'rgba(10,10,30,0.8)',
          padding: 'clamp(0.3rem, 1vw, 0.6rem) clamp(0.6rem, 2vw, 1.2rem)',
          borderRadius: '30px',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.2)',
          boxShadow: '0 0 15px rgba(0,0,0,0.5)',
          fontSize: 'clamp(0.8rem, 2vw, 1.2rem)',
          letterSpacing: '0.5px',
          color: 'white'
        }}
        animate={{
          y: isHovered ? [-8, 0, -8] : 0,
          scale: isHovered ? 1.15 : 1,
          textShadow: isHovered ? `0 0 10px ${game.color}` : 'none'
        }}
        transition={{
          duration: 1.5,
          repeat: isHovered ? Infinity : 0,
          ease: 'easeInOut'
        }}
      >
        {game.name}
      </motion.div>
    </div>
  );
};

const ConstellationLine = ({ fromX, fromY, toX, toY, delay }) => {
  const length = Math.sqrt(Math.pow(toX - fromX, 2) + Math.pow(toY - fromY, 2));
  const angle = Math.atan2(toY - fromY, toX - fromX);
  
  return (
    <motion.div
      style={{
        position: 'absolute',
        top: `${fromY}px`,
        left: `${fromX}px`,
        width: `${length}px`,
        height: '2px',
        background: 'linear-gradient(to right, rgba(100, 200, 255, 0), rgba(100, 200, 255, 0.8), rgba(100, 200, 255, 0))',
        transformOrigin: 'left center',
        transform: `rotate(${angle}rad)`,
        zIndex: 1
      }}
      initial={{ opacity: 0, width: 0 }}
      animate={{ 
        opacity: [0, 0.8, 0.8, 0],
        width: [0, `${length}px`]
      }}
      transition={{ 
        duration: 3, 
        delay,
        repeat: Infinity,
        repeatDelay: 2,
        ease: "easeInOut" 
      }}
    />
  );
};

const Constellation = ({ positions }) => {
  const connections = [
    { from: 0, to: 1, delay: 0.2 },
    { from: 0, to: 2, delay: 0.4 },
    { from: 1, to: 3, delay: 0.6 },
    { from: 2, to: 4, delay: 0.8 },
    { from: 3, to: 5, delay: 1.0 },
    { from: 4, to: 6, delay: 1.2 },
    { from: 5, to: 7, delay: 1.4 },
    { from: 6, to: 7, delay: 1.6 },
    { from: 7, to: 0, delay: 1.8 },
  ];

  return (
    <>
      {connections.map((conn, i) => {
        const fromGame = positions[conn.from];
        const toGame = positions[conn.to];
        return (
          <ConstellationLine 
            key={i}
            fromX={fromGame.x}
            fromY={fromGame.y}
            toX={toGame.x}
            toY={toGame.y}
            delay={conn.delay}
          />
        );
      })}
    </>
  );
};

const ShootingStar = () => {
  const startX = Math.random() * 100;
  const startY = Math.random() * 100;
  const endX = startX + (Math.random() * 60 - 30);
  const endY = startY + (Math.random() * 60 - 30);
  
  return (
    <motion.div
      style={{
        position: 'absolute',
        top: `${startY}%`,
        left: `${startX}%`,
        width: '100px',
        height: '2px',
        background: 'linear-gradient(to right, transparent, #fff, transparent)',
        transform: `rotate(${Math.atan2(endY - startY, endX - startX)}rad)`,
        zIndex: 1
      }}
      initial={{ opacity: 0, x: 0, y: 0 }}
      animate={{
        x: [0, endX - startX],
        y: [0, endY - startY],
        opacity: [0, 1, 0]
      }}
      transition={{
        duration: 2 + Math.random() * 3,
        delay: Math.random() * 10,
        repeat: Infinity,
        repeatDelay: Math.random() * 15,
        ease: "easeOut"
      }}
      onAnimationStart={() => {
        if (Math.random() > 0.7) {
          audioManager.play('sparkle');
        }
      }}
    />
  );
};

export default function Home() {
  const [isMusicOn, setIsMusicOn] = useState(() => {
    return localStorage.getItem('musicPlaying') === 'true';
  });
  const [hoveredGame, setHoveredGame] = useState(null);
  const [showAudioSettings, setShowAudioSettings] = useState(false);
  const [audioSettings, setAudioSettings] = useState({
    musicVolume: 0.5,
    sfxVolume: 0.7,
    ambientVolume: 0.3
  });
  const [positions, setPositions] = useState([]);
  const containerRef = useRef(null);
  const particlesRef = useRef([]);
  const backgroundRef = useRef(null);
  const navigate = useNavigate();
  const initializedRef = useRef(false);

  useEffect(() => {
    const updatePositions = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setPositions(calculatePositions(width, height));
      }
    };

    updatePositions();
    window.addEventListener('resize', updatePositions);
    
    return () => window.removeEventListener('resize', updatePositions);
  }, []);

  useEffect(() => {
    if (initializedRef.current || positions.length === 0) return;
    initializedRef.current = true;

    particlesRef.current = Array(50).fill(0).map(() => ({
      top: Math.random() * 100,
      left: Math.random() * 100,
      size: 1 + Math.random() * 3,
      color: `hsl(${Math.random() * 360}, 100%, 80%)`,
      delay: Math.random() * 3,
      duration: 3 + Math.random() * 5
    }));

    audioManager.setBackgroundVolume(audioSettings.musicVolume);
    audioManager.setSFXVolume(audioSettings.sfxVolume);
    audioManager.setAmbientVolume(audioSettings.ambientVolume);

    audioManager.play('ambient');
    
    const welcomeTimer = setTimeout(() => {
      audioManager.play('welcome');
    }, 1000);
    
    if (isMusicOn) {
      const musicTimer = setTimeout(() => {
        audioManager.play('background');
      }, 1500);
      return () => clearTimeout(musicTimer);
    }
    
    const animateBackground = () => {
      if (backgroundRef.current) {
        const time = Date.now() * 0.0001;
        const x = Math.sin(time) * 10;
        const y = Math.cos(time * 0.7) * 5;
        backgroundRef.current.style.backgroundPosition = `${50 + x}% ${50 + y}%`;
      }
      requestAnimationFrame(animateBackground);
    };
    
    animateBackground();
    
    return () => {
      clearTimeout(welcomeTimer);
    };
  }, [isMusicOn, positions]);

  const toggleMusic = () => {
    const newState = !isMusicOn;
    setIsMusicOn(newState);
    if (newState) {
      audioManager.play('background');
    } else {
      audioManager.stop('background');
    }
    audioManager.play('click');
  };

  const handleGameHover = (game, isHovering) => {
    if (isHovering) {
      setHoveredGame(game);
      audioManager.play('hover');
      audioManager.play('sparkle');
    } else {
      setHoveredGame(null);
    }
  };

  const handlePlanetClick = (game) => {
    audioManager.play('select');
    audioManager.play('transition');
    setTimeout(() => {
      navigate(game.path);
    }, 500);
  };

  return (
    <div 
      ref={backgroundRef}
      onClick={() => audioManager.resumeAudioContext()}
      style={{
        width: '100vw',
        height: '100vh',
        position: 'relative',
        overflow: 'hidden',
        background: 'radial-gradient(circle at center, #0c1445 0%, #070a29 70%, #000000 100%)',
        fontFamily: "'Poppins', sans-serif",
        display: 'flex',
        flexDirection: 'column',
        backgroundSize: '400% 400%',
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }}
    >
      <SoundButton isMusicOn={isMusicOn} toggleMusic={toggleMusic} />
      
      <motion.button 
        onClick={() => {
          audioManager.play('click');
          setShowAudioSettings(!showAudioSettings);
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          position: 'absolute',
          top: '90px',
          right: '20px',
          background: 'rgba(0,0,0,0.7)',
          border: 'none',
          color: 'white',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          cursor: 'pointer',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.2rem',
          backdropFilter: 'blur(5px)',
          border: '1px solid rgba(255,255,255,0.2)'
        }}
      >
        ⚙️
      </motion.button>
      
      <AnimatePresence>
        {showAudioSettings && (
          <AudioSettingsPanel 
            audioSettings={audioSettings} 
            setAudioSettings={setAudioSettings}
            onClose={() => {
              audioManager.play('click');
              setShowAudioSettings(false);
            }}
          />
        )}
      </AnimatePresence>

      <Nebula />
      
      {particlesRef.current.map((particle, i) => (
        <Particle key={i} {...particle} />
      ))}
      
      <FloatingTitle />

      <div 
        ref={containerRef}
        style={{
          flex: 1,
          position: 'relative',
          width: '100%',
          maxWidth: '1400px',
          margin: '0 auto',
          zIndex: 2,
          minHeight: '500px' // Ensure enough space for planets
        }}
      >
        {positions.length > 0 && (
          <>
            <Constellation positions={positions} />
            
            {positions.map((game, index) => (
              <PlanetIcon 
                key={game.name}
                game={game}
                isHovered={hoveredGame === game}
                handleGameHover={handleGameHover}
                handleGameClick={() => handlePlanetClick(game)}
              />
            ))}
          </>
        )}
      </div>
      
      {Array(5).fill(0).map((_, i) => (
        <ShootingStar key={i} />
      ))}
      
      <motion.div
        style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          fontSize: 'clamp(2rem, 5vw, 3rem)',
          zIndex: 3
        }}
        animate={{
          y: [0, -30, 0],
          x: [0, 10, 0],
          rotate: [0, 5, -5, 0]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        👨‍🚀
      </motion.div>
      
      <motion.div
        style={{
          position: 'absolute',
          top: '15%',
          right: '15%',
          fontSize: 'clamp(2rem, 5vw, 3rem)',
          zIndex: 3,
          filter: 'drop-shadow(0 0 10px #00ffcc)'
        }}
        animate={{
          y: [0, -20, 0],
          x: [0, -15, 0]
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        🛸
      </motion.div>
    </div>
  );
}