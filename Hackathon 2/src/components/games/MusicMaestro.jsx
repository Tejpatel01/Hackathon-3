import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Indian music notes with frequencies matching traditional sargam
const indianNotes = [
  { note: 'Sa', key: 'a', color: '#FF6B6B', frequency: 240 },  // Lower Sa (C)
  { note: 'Re', key: 's', color: '#FFD166', frequency: 270 },  // Re (D)
  { note: 'Ga', key: 'd', color: '#06D6A0', frequency: 300 },  // Ga (E)
  { note: 'Ma', key: 'f', color: '#118AB2', frequency: 320 },  // Ma (F)
  { note: 'Pa', key: 'j', color: '#073B4C', frequency: 360 },  // Pa (G)
  { note: 'Dha', key: 'k', color: '#A78BFA', frequency: 400 }, // Dha (A)
  { note: 'Ni', key: 'l', color: '#EF476F', frequency: 450 },  // Ni (B)
  { note: 'Sa', key: ';', color: '#FF6B6B', frequency: 480 }   // Higher Sa (C)
];

export default function KeyboardPianoGame() {
  const navigate = useNavigate();
  const [currentNote, setCurrentNote] = useState(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [showFeedback, setShowFeedback] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  
  const synth = useRef(null);
  const timerRef = useRef(null);
  const audioInitialized = useRef(false); // To track if audio is ready
  const baseNoteDuration = 4000;
  const speedIncrement = 20;
  const minNoteDuration = 2000;

  // Initialize audio context and synth
  useEffect(() => {
    // This function sets up the audio. It needs to be triggered by a user click.
    const initAudio = async () => {
      // Check if Tone.js is loaded and not already initialized.
      if (window.Tone && !audioInitialized.current) {
        // This is the crucial step to enable audio in the browser.
        await window.Tone.start(); 
        console.log('Audio is ready and enabled by user interaction.');
        
        // Create the custom synth for an Indian music feel
        synth.current = new window.Tone.Synth({
          oscillator: { type: "sine", modulationType: "sine", modulationIndex: 2, harmonicity: 1.5 },
          envelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.5 },
          volume: -8
        }).toDestination();

        audioInitialized.current = true; // Mark as initialized
      }
    };

    // Add a one-time click listener to the whole document to run initAudio.
    // Any click (like the 'Start Game' button) will trigger this.
    document.addEventListener('click', initAudio, { once: true });

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (synth.current) synth.current.dispose();
      document.removeEventListener('click', initAudio);
    };
  }, []); // Empty dependency array ensures this effect runs only once on mount.

  // This is the function that plays the sound.
  const playNote = useCallback((noteObj, volume = 1.0) => {
    // Only play if the synth has been created
    if (synth.current) {
      try {
        // Adjust volume (Tone.js uses decibels)
        synth.current.volume.value = volume === 1.0 ? -8 : -20;
        // Trigger the note with its specific frequency
        synth.current.triggerAttackRelease(
          noteObj.frequency, 
          "8n" // Play for the duration of an eighth note
        );
      } catch (e) {
        console.error("Error playing note:", e);
      }
    }
  }, []);

  // Handle keyboard input (Using useCallback for performance)
  const handleKeyDown = useCallback((e) => {
    if (!gameStarted || gameOver || e.repeat) return;
    
    const pressedKey = e.key.toLowerCase();
    const correctNote = indianNotes.find(n => n.key === pressedKey);
    
    // If an invalid key is pressed, do nothing
    if (!correctNote) return;

    // Check against the current note on screen
    if (currentNote && pressedKey === currentNote.key) {
      handleCorrectNote();
    } else {
      handleWrongNote(correctNote);
    }
  }, [gameStarted, gameOver, currentNote, lives]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);


  const handleCorrectNote = () => {
    playNote(currentNote); // <-- PLAYS CORRECT SOUND
    setScore(prev => prev + 10);
    setShowFeedback({ correct: true, note: currentNote.note });
    generateNewNote();
  };

  const handleWrongNote = (playedNote = null) => {
    if (playedNote) {
      playNote(playedNote, 0.3); // <-- PLAYS WRONG SOUND (quietly)
    }
    setShowFeedback({ correct: false, note: playedNote?.note || currentNote?.note });
    
    const newLives = lives - 1;
    setLives(newLives);
    
    if (newLives <= 0) {
      endGame();
    } else {
      generateNewNote();
    }
  };
  
  // --- All other functions (generateNewNote, startGame, etc.) remain the same ---
  // (The rest of your component code is perfect and does not need changes)
  // vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv
  
  const generateNewNote = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    const randomIndex = Math.floor(Math.random() * indianNotes.length);
    const newNote = indianNotes[randomIndex];
    setCurrentNote(newNote);
    
    const duration = Math.max(
      minNoteDuration, 
      baseNoteDuration - (score * speedIncrement)
    );
    
    timerRef.current = setTimeout(() => {
      if (!gameOver && gameStarted) {
        handleWrongNote();
      }
    }, duration);
  };

  const startGame = () => {
    setScore(0);
    setLives(3);
    setGameStarted(true);
    setGameOver(false);
    setCountdown(3);
    setShowFeedback(null);
    setShowInstructions(false);
  };

  const endGame = () => {
    setGameOver(true);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const goBack = () => {
    navigate('/');
  };

  // Countdown before game starts
  useEffect(() => {
    if (gameStarted && countdown > 0) {
      const timer = setTimeout(() => setCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !gameOver) {
      generateNewNote();
    }
  }, [gameStarted, countdown, gameOver]);

  return (
    <div style={{
      width: '100vw', minHeight: '100vh',
      background: 'linear-gradient(to right, #4b6cb7, #182848)',
      padding: '1rem', color: 'white', overflow: 'hidden',
      position: 'relative', fontFamily: "'Poppins', sans-serif",
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {/* Back Button */}
      <button onClick={goBack} style={{
        position: 'absolute', top: '1rem', left: '1rem', padding: '0.5rem 1rem',
        background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)',
        borderRadius: '10px', color: 'white', cursor: 'pointer', zIndex: 100
      }}>
        ← Back to Home
      </button>

      {!gameStarted ? (
        // Start Screen JSX (no changes needed)
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          textAlign: 'center',
          maxWidth: '800px',
          padding: '2rem'
        }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Sargam Typing Challenge</h1>
          <p style={{ fontSize: '1.5rem', marginBottom: '3rem' }}>
            Type the correct keys for Indian music notes (Sa Re Ga Ma...)
          </p>
          
          <div style={{ 
            background: 'rgba(0,0,0,0.3)',
            padding: '2rem',
            borderRadius: '15px',
            marginBottom: '2rem',
            width: '100%'
          }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>Key Bindings:</h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '1rem'
            }}>
              {indianNotes.map(({note, key, color}) => (
                <div key={note+key} style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  background: color,
                  padding: '0.5rem',
                  borderRadius: '5px'
                }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{note}</div>
                  <div style={{ 
                    background: 'rgba(0,0,0,0.3)',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '0.5rem',
                    fontSize: '1.2rem',
                    fontWeight: 'bold'
                  }}>
                    {key.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <motion.button 
              whileHover={{ scale: 1.1 }} 
              whileTap={{ scale: 0.9 }} 
              onClick={startGame}
              style={{
                padding: '1.5rem 3rem', 
                background: 'rgba(255,255,255,0.2)',
                border: '2px solid white', 
                borderRadius: '15px', 
                color: 'white',
                fontSize: '1.5rem', 
                cursor: 'pointer', 
                backdropFilter: 'blur(10px)'
              }}
            >
              Start Game
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.05 }} 
              whileTap={{ scale: 0.95 }} 
              onClick={() => setShowInstructions(true)}
              style={{
                padding: '1.5rem 2rem', 
                background: 'rgba(0,0,0,0.2)',
                border: '2px solid white', 
                borderRadius: '15px', 
                color: 'white',
                fontSize: '1.5rem', 
                cursor: 'pointer'
              }}
            >
              How to Play
            </motion.button>
          </div>

          <AnimatePresence>
            {showInstructions && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(0,0,0,0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1000,
                  padding: '2rem'
                }}
                onClick={() => setShowInstructions(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, y: 50 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 50 }}
                  style={{
                    background: 'linear-gradient(to bottom, #4b6cb7, #182848)',
                    padding: '2rem',
                    borderRadius: '15px',
                    maxWidth: '600px',
                    maxHeight: '80vh',
                    overflowY: 'auto',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                    How to Play
                  </h2>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Game Objective:</h3>
                    <p style={{ lineHeight: '1.6' }}>
                      Press the correct keyboard keys corresponding to the Indian music notes (Sargam) that appear on screen.
                      Each correct press plays the authentic note sound and earns you 10 points.
                    </p>
                  </div>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Lives System:</h3>
                    <p style={{ lineHeight: '1.6' }}>
                      You start with 3 lives (❤️). Each wrong key press or missed note costs you 1 life.
                      The game ends when you lose all 3 lives.
                    </p>
                  </div>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Note Sounds:</h3>
                    <p style={{ lineHeight: '1.6' }}>
                      Correct notes will play authentic Indian music tones (Sa, Re, Ga, Ma, Pa, Dha, Ni).
                      Wrong notes will play quieter versions of the notes you pressed.
                    </p>
                  </div>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowInstructions(false)}
                    style={{
                      padding: '1rem 2rem',
                      background: 'rgba(255,255,255,0.2)',
                      border: '2px solid white',
                      borderRadius: '10px',
                      color: 'white',
                      fontSize: '1.2rem',
                      cursor: 'pointer',
                      marginTop: '1rem',
                      display: 'block',
                      margin: '0 auto'
                    }}
                  >
                    Got It!
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        // Game Screen JSX (no changes needed)
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          width: '100%',
          maxWidth: '600px',
          padding: '1rem'
        }}>
          {countdown > 0 ? (
            <motion.div
              key="countdown"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              style={{
                fontSize: '5rem',
                fontWeight: 'bold'
              }}
            >
              {countdown}
            </motion.div>
          ) : (
            <>
              <div style={{ 
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
                marginBottom: '1rem'
              }}>
                <div style={{ 
                  fontSize: '1.5rem',
                  color: gameOver ? '#FF6B6B' : 'white'
                }}>
                  Score: {score}
                </div>
                <div style={{ 
                  fontSize: '1.5rem',
                  color: lives <= 1 ? '#FF6B6B' : '#06D6A0'
                }}>
                  Lives: {Array(lives).fill('❤️').join(' ')}
                </div>
              </div>
              
              {gameOver && (
                <div style={{ 
                  fontSize: '2rem',
                  color: '#FF6B6B',
                  marginBottom: '1rem',
                  textAlign: 'center'
                }}>
                  Game Over! Final Score: {score}
                </div>
              )}
              
              <AnimatePresence>
                {currentNote && !gameOver && (
                  <motion.div
                    key={currentNote.note + currentNote.key}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      width: '200px',
                      height: '200px',
                      background: currentNote.color,
                      borderRadius: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '4rem',
                      fontWeight: 'bold',
                      boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
                      marginBottom: '2rem'
                    }}
                  >
                    {currentNote.note}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    onAnimationComplete={() => setTimeout(() => setShowFeedback(null), 500)}
                    style={{
                      fontSize: '1.5rem',
                      color: showFeedback.correct ? '#06D6A0' : '#FF6B6B',
                      marginBottom: '1rem',
                      textAlign: 'center',
                      minHeight: '2rem'
                    }}
                  >
                    {showFeedback.correct ? 'Correct! +10' : `Wrong! -1 Life`}
                  </motion.div>
                )}
              </AnimatePresence>

              {gameOver && (
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startGame}
                    style={{
                      padding: '1rem 2rem',
                      background: 'rgba(255,255,255,0.2)',
                      border: '2px solid white',
                      borderRadius: '10px',
                      color: 'white',
                      fontSize: '1.2rem',
                      cursor: 'pointer'
                    }}
                  >
                    Play Again
                  </motion.button>

                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={goBack}
                    style={{
                      padding: '1rem 2rem',
                      background: 'rgba(0,0,0,0.3)',
                      border: '2px solid white',
                      borderRadius: '10px',
                      color: 'white',
                      fontSize: '1.2rem',
                      cursor: 'pointer'
                    }}
                  >
                    Back to Home
                  </motion.button>
                </div>
              )}

              {!gameOver && (
                <div style={{ 
                  marginTop: '2rem',
                  background: 'rgba(0,0,0,0.3)',
                  padding: '1rem',
                  borderRadius: '10px',
                  width: '100%',
                  textAlign: 'center'
                }}>
                  <h3 style={{ marginBottom: '0.5rem' }}>Quick Reference:</h3>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    {indianNotes.map(({note, key, color}) => (
                      <div key={note+key} style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        background: color,
                        padding: '0.5rem',
                        borderRadius: '5px',
                        minWidth: '50px'
                      }}>
                        <div>{note}</div>
                        <div style={{ fontWeight: 'bold' }}>{key.toUpperCase()}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}