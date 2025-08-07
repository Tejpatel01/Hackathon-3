import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

// --- Sound effects and trials data remain the same ---
const loadAudio = (src) => {
  const audio = new Audio(src);
  audio.load();
  return audio;
};
const correctSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3');
const wrongSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3');
const sliceSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-quick-jump-arcade-game-239.mp3');
const completeSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3');
const backgroundMusic = loadAudio('https://assets.mixkit.co/music/preview/mixkit-game-show-idea-288.mp3');
backgroundMusic.loop = true;

const initialTrials = [
  { name: "The Pepperoni Trial", toppingName: "Pepperoni", toppingColor: "#D32F2F", isUnlocked: true, problems: [{ question: "Cover 1/4 of the pizza in Pepperoni", answer: 2 }, { question: "Cover 1/2 of the pizza in Pepperoni", answer: 4 }, { question: "Cover 3/8 of the pizza in Pepperoni", answer: 3 }] },
  { name: "The Mushroom Mastery", toppingName: "Mushroom", toppingColor: "#8D6E63", isUnlocked: false, problems: [{ question: "Add Mushrooms to 1/8 of the pizza", answer: 1 }, { question: "Add Mushrooms to 5/8 of the pizza", answer: 5 }, { question: "Add Mushrooms to 1/2 of the pizza", answer: 4 }] },
  { name: "The Olive Challenge", toppingName: "Olive", toppingColor: "#333333", isUnlocked: false, problems: [{ question: "Place Olives on 3/4 of the pizza", answer: 6 }, { question: "Place Olives on 2/8 of the pizza", answer: 2 }] }
];


const Pizza = ({ slices, onToggleSlice, currentToppingColor }) => {
  const centerX = 150, centerY = 150, radius = 140;
  const getPathForSlice = (i) => { const s = i*45, e = s+45, sr = {x:centerX+radius*Math.cos(s*Math.PI/180),y:centerY+radius*Math.sin(s*Math.PI/180)}, er={x:centerX+radius*Math.cos(e*Math.PI/180),y:centerY+radius*Math.sin(e*Math.PI/180)}; return `M ${centerX},${centerY} L ${sr.x},${sr.y} A ${radius},${radius} 0 0,1 ${er.x},${er.y} Z`; };
  const getToppingPosition = (i) => { const a=(i*45)+22.5, r=radius*0.6; return { x:centerX+r*Math.cos(a*Math.PI/180), y:centerY+r*Math.sin(a*Math.PI/180) }; };
  return (<motion.svg width="300" height="300" viewBox="0 0 300 300"><defs><filter id="ds" height="130%"><feGaussianBlur in="SourceAlpha" stdDeviation="3"/><feOffset dx="2" dy="2" result="ob"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="150" cy="150" r="150" fill="#E2A766"/><circle cx="150" cy="150" r="145" fill="#FBC02D" filter="url(#ds)"/><g>{Array(8).fill(null).map((_,i)=><motion.path key={i} d={getPathForSlice(i)} fill="transparent" stroke="#D32F2F" strokeWidth="1" strokeDasharray="5 5" onClick={()=>onToggleSlice(i)} style={{cursor:'pointer'}}/>)}{slices.map((hasTopping,i)=>hasTopping&&(<motion.circle key={`t-${i}`} cx={getToppingPosition(i).x} cy={getToppingPosition(i).y} r="20" fill={currentToppingColor} initial={{scale:0}} animate={{scale:1}} exit={{scale:0}} onClick={()=>onToggleSlice(i)} style={{cursor:'pointer'}}/>))}</g></motion.svg>);
};


// NEW: The Chef Mascot component now uses EMOJIS!
const ChefMascot = ({ status }) => {
  const chefEmojis = {
    welcome: '👋',
    idle: '🤔',
    correct: '😄',
    incorrect: '😥',
    celebrate: '🥳',
  };

  const currentEmoji = chefEmojis[status] || chefEmojis.idle;

  // Animation varies based on status
  const animationVariants = {
    correct: { scale: [1, 1.4, 1], rotate: [0, 10, -10, 10, 0], transition: { duration: 0.7 } },
    incorrect: { x: [0, -15, 15, -15, 0], transition: { duration: 0.5 } },
    celebrate: { y: [0, -25, 0], transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' } }
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', left: '20px', zIndex: 150 }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={status} // Change emoji when status changes
          initial={{ opacity: 0, y: 50, scale: 0.5 }}
          animate={{ opacity: 1, y: 0, scale: 1, ...animationVariants[status] }}
          exit={{ opacity: 0, y: 50, scale: 0.5 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          style={{ fontSize: '12rem', textShadow: '4px 4px 8px rgba(0,0,0,0.2)' }}
        >
          {currentEmoji}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};


export default function FractionFrenzy() {
  const navigate = useNavigate(); // Initialize navigate
  const [trials, setTrials] = useState(initialTrials);
  const [currentTrialIndex, setCurrentTrialIndex] = useState(0);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [slices, setSlices] = useState(Array(8).fill(false));
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [gameComplete, setGameComplete] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  const [muted, setMuted] = useState(false);
  const [combo, setCombo] = useState(0);
  
  // State to control the chef's animation
  const [chefStatus, setChefStatus] = useState('welcome');

  const currentTrial = trials[currentTrialIndex];
  const currentProblem = currentTrial.problems[currentProblemIndex];

  useEffect(() => {
    if (!showTutorial && !gameComplete && !muted) {
      backgroundMusic.volume = 0.3;
      backgroundMusic.play().catch(e => console.log("Auto-play prevented"));
    } else {
      backgroundMusic.pause();
    }
    return () => { backgroundMusic.pause(); backgroundMusic.currentTime = 0; };
  }, [showTutorial, gameComplete, muted]);

  const playSound = (sound) => {
    if (muted) return;
    sound.currentTime = 0;
    sound.play().catch(e => console.log("Sound play prevented"));
  };
  
  useEffect(() => {
    if (gameComplete) {
      setChefStatus('celebrate');
    }
  }, [gameComplete]);

  const toggleSlice = (index) => {
    if (gameComplete || showFeedback) return;
    playSound(sliceSound);
    const newSlices = [...slices];
    newSlices[index] = !newSlices[index];
    setSlices(newSlices);
  };
  
  const advanceGame = () => {
    const isLastProblemInTrial = currentProblemIndex === currentTrial.problems.length - 1;
    const isLastTrial = currentTrialIndex === trials.length - 1;
    if (isLastProblemInTrial) {
      if (isLastTrial) { setGameComplete(true); playSound(completeSound); } 
      else {
        playSound(completeSound);
        setShowUnlockModal(true);
        const newTrials = [...trials]; newTrials[currentTrialIndex + 1].isUnlocked = true; setTrials(newTrials);
        setTimeout(() => {
          setShowUnlockModal(false); setCurrentTrialIndex(prev => prev + 1); setCurrentProblemIndex(0); setSlices(Array(8).fill(false)); setChefStatus('idle');
        }, 3000);
      }
    } else {
      setCurrentProblemIndex(prev => prev + 1); setSlices(Array(8).fill(false)); setChefStatus('idle');
    }
  };

  const checkAnswer = () => {
    if (showFeedback) return;
    const selectedCount = slices.filter(s => s).length;
    const { answer } = currentProblem;
    const isCorrect = selectedCount === answer;
    if (isCorrect) {
      setChefStatus('correct');
      playSound(correctSound); setScore(prev => prev + 100 + (combo * 20)); setCombo(prev => prev + 1); setFeedback('Excellent! 🎉');
    } else {
      setChefStatus('incorrect');
      playSound(wrongSound); setCombo(0); setFeedback(`Not quite! The problem asked for ${answer} slices.`);
    }
    setShowFeedback(true);
    setTimeout(() => {
      setShowFeedback(false);
      if (isCorrect) { advanceGame(); } 
      else { setChefStatus('idle'); }
    }, 2000);
  };

  const restartGame = () => {
    setTrials(initialTrials); setCurrentTrialIndex(0); setCurrentProblemIndex(0); setSlices(Array(8).fill(false)); setScore(0);
    setFeedback(''); setShowFeedback(false); setGameComplete(false); setCombo(0);
    setShowTutorial(true); setChefStatus('welcome');
  };
  
  const startGame = () => {
    setShowTutorial(false);
    setChefStatus('idle');
  };
  
  // Function to go back to home
  const goBack = () => {
    navigate('/');
  };

  return (
    <div style={{
      width: '100vw', height: '100vh', background: "#87CEEB",
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', overflow: 'hidden', position: 'relative', fontFamily: '"Luckiest Guy", cursive'
    }}>
      <ChefMascot status={chefStatus} />
        
      {/* --- Mute/Back Buttons --- */}
      <motion.button 
        onClick={() => setMuted(!muted)} 
        whileHover={{ scale: 1.1 }} 
        style={{ 
          position: 'absolute', 
          top: '1rem', 
          right: '1rem', 
          background: 'white', 
          border: '3px solid #333', 
          borderRadius: '50%', 
          cursor: 'pointer', 
          zIndex: 100, 
          width: '50px', 
          height: '50px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontSize: '1.5rem',
        }}> 
        {muted ? '🔇' : '🔊'} 
      </motion.button>
      
      {/* Back Button - Top Left */}
      <motion.button 
        onClick={goBack}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          position: 'absolute',
          top: '1rem',
          left: '1rem',
          background: 'rgba(0,0,0,0.5)',
          border: '2px solid rgba(255,255,255,0.3)',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          color: 'white',
          cursor: 'pointer',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.5rem',
          backdropFilter: 'blur(5px)',
          boxShadow: '0 0 15px rgba(255,255,255,0.2)'
        }}
      >
        ←
      </motion.button>
      
      {/* Tutorial / Game Complete Modals */}
      <AnimatePresence>
        {(showTutorial || gameComplete) && (
          <motion.div key="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', zIndex: 200 }}>
            <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ background: '#fff', padding: '2rem', borderRadius: '20px', maxWidth: '600px', textAlign: 'center', border: '5px solid #FBC02D', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }}>
              {gameComplete ? (<> <h1 style={{ fontSize: '3rem', color: '#D32F2F' }}>You're a Pizza Master!</h1> <p style={{ fontSize: '2rem', margin: '1rem 0' }}>Final Score: {score}</p> <motion.button onClick={restartGame} whileHover={{ scale: 1.05 }} style={{ padding: '1rem 2rem', background: '#e17055', border: '3px solid #333', borderRadius: '15px', color: 'white', fontSize: '1.5rem', cursor: 'pointer' }}>Play Again</motion.button> </>) 
              : (<> <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#D32F2F' }}>🍕 Fraction Frenzy 🍕</h1> <h2 style={{ fontSize: '1.8rem', color: '#333' }}>The Topping Trials</h2> <p style={{ fontFamily: 'Arial, sans-serif', margin: '1rem 0', color: '#2d3436' }}>Complete fraction challenges to unlock new toppings!</p> <motion.button onClick={startGame} whileHover={{ scale: 1.05 }} style={{ padding: '1rem 2rem', background: '#e17055', border: '3px solid #333', borderRadius: '15px', color: 'white', fontSize: '1.5rem', cursor: 'pointer' }}>Start Cooking!</motion.button> </>)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Topping Unlock Modal */}
      <AnimatePresence>
        {showUnlockModal && (
          <motion.div key="unlock-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, background: 'rgba(0,0,0,0.5)' }}>
            <motion.div initial={{ scale: 0.5, y: 50 }} animate={{ scale: 1, y: 0, transition: { type: 'spring', damping: 15, stiffness: 300 } }} style={{ background: 'white', padding: '2rem 4rem', borderRadius: '25px', textAlign: 'center' }}>
              <h2 style={{ fontSize: '2.5rem', color: '#27ae60' }}>Topping Unlocked!</h2>
              <motion.div style={{ fontSize: '3rem', margin: '1rem 0', color: currentTrial.toppingColor }}>{currentTrial.toppingName}</motion.div>
              <p style={{ fontFamily: 'Arial, sans-serif', color: '#333' }}>You can now use {currentTrial.toppingName}!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Area */}
      {!showTutorial && !gameComplete && (
        <motion.div key="game-area" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)', borderRadius: '30px', padding: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', maxWidth: '800px', width: '100%', textAlign: 'center', border: '5px solid white' }}>
          <div style={{ marginBottom: '1rem' }}> <h2 style={{ fontSize: '2rem', color: '#333', textTransform: 'uppercase' }}>{currentTrial.name}</h2> <p style={{ fontSize: '1.2rem', fontFamily: 'Arial, sans-serif' }}>Problem {currentProblemIndex + 1} of {currentTrial.problems.length}</p> </div>
          <div style={{ marginBottom: '1rem', minHeight: '60px', background: 'white', borderRadius: '15px', padding: '1rem' }}> <h3 style={{ fontSize: '2rem', color: '#D32F2F' }}>{currentProblem.question}</h3> </div>
          <div style={{ margin: '0 auto 1rem' }}> <Pizza slices={slices} onToggleSlice={toggleSlice} currentToppingColor={currentTrial.toppingColor} /> </div>
          <AnimatePresence> {showFeedback && (<motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', fontFamily: 'Arial, sans-serif' }}> <p style={{ background: feedback.includes('Excellent') ? 'rgba(46, 204, 113, 0.2)' : 'rgba(231, 76, 60, 0.2)', color: feedback.includes('Excellent') ? '#27ae60' : '#c0392b', padding: '1rem', borderRadius: '10px', fontWeight: 'bold' }}>{feedback}</p> </motion.div>)} </AnimatePresence>
          <motion.button onClick={checkAnswer} disabled={showFeedback} whileHover={{ scale: 1.05 }} style={{ padding: '1rem 2rem', background: '#27ae60', border: '3px solid #333', borderRadius: '15px', color: 'white', fontSize: '1.5rem', cursor: 'pointer', marginTop: '1rem' }}>Check My Pizza!</motion.button>
        </motion.div>
      )}
    </div>
  );
}