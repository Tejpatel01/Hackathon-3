import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// Sound effects with preloading
const loadAudio = (src) => {
  const audio = new Audio(src);
  audio.load();
  return audio;
};

const correctSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-quest-game-magic-notification-2637.mp3');
const wrongSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-player-losing-or-failing-2042.mp3');
const levelUpSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3');
const hintSound = loadAudio('https://assets.mixkit.co/sfx/preview/mixkit-interface-hint-notification-911.mp3');
const backgroundMusic = loadAudio('https://assets.mixkit.co/music/preview/mixkit-game-show-idea-288.mp3');
backgroundMusic.loop = true;

// Shuffle array function
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Process levels to shuffle answer positions
const processLevels = (levels) => {
  return levels.map(level => ({
    ...level,
    questions: shuffleArray(level.questions).map(question => ({
      ...question,
      options: shuffleArray([...question.options])
    }))
  }));
};

// Data
const initialLevels = [
    // Level 1: Nouns (8 Questions)
    {
        name: "Noun Nebula",
        color: "#4ECDC4", // Teal
        questions: [
            { sentence: "The ___ orbits the planet.", options: ["spaceship", "fly", "beautifully"], answer: "spaceship", explanation: "'Spaceship' is a noun, which is a person, place, or thing." },
            { sentence: "That bright light is a distant ___.", options: ["star", "shining", "see"], answer: "star", explanation: "'Star' is a noun, naming a thing." },
            { sentence: "An ___ explores the cosmos.", options: ["astronaut", "brave", "travel"], answer: "astronaut", explanation: "'Astronaut' is a noun because it names a person." },
            { sentence: "We landed on the dusty ___.", options: ["moon", "quietly", "was"], answer: "moon", explanation: "'Moon' is a noun as it's a place/thing." },
            { sentence: "The telescope gives a clear ___.", options: ["view", "look", "clearly"], answer: "view", explanation: "'View' is a noun, which is an idea or thing you can see." },
            { sentence: "Our ___ is the Milky Way.", options: ["galaxy", "huge", "exists"], answer: "galaxy", explanation: "'Galaxy' is a noun because it names a place." },
            { sentence: "She studies the gravity of the ___.", options: ["planet", "strong", "pulls"], answer: "planet", explanation: "'Planet' is a noun; it's a thing." },
            { sentence: "The mission needs a skilled ___.", options: ["pilot", "fly", "quickly"], answer: "pilot", explanation: "'Pilot' is a noun because it names a person." },
        ]
    },
    // Level 2: Verbs (8 Questions)
    {
        name: "Verb Vortex",
        color: "#FF6B6B", // Red
        questions: [
            { sentence: "The stars ___ brightly at night.", options: ["twinkle", "light", "very"], answer: "twinkle", explanation: "'Twinkle' is a verb; it's an action." },
            { sentence: "The rocket will ___ soon.", options: ["launch", "engine", "upward"], answer: "launch", explanation: "'Launch' is a verb, which is an action word." },
            { sentence: "Scientists ___ the data.", options: ["analyze", "report", "careful"], answer: "analyze", explanation: "'Analyze' is a verb describing what scientists do." },
            { sentence: "Astronauts ___ in zero gravity.", options: ["float", "helmet", "gentle"], answer: "float", explanation: "'Float' is a verb; it's an action." },
            { sentence: "The engines will ___ with great force.", options: ["ignite", "fire", "loudly"], answer: "ignite", explanation: "'Ignite' is a verb, which is an action word." },
            { sentence: "Did you ___ the new comet?", options: ["see", "eye", "bright"], answer: "see", explanation: "'See' is a verb; it's something you do." },
            { sentence: "The spaceship will ___ the Earth.", options: ["orbit", "circle", "slowly"], answer: "orbit", explanation: "'Orbit' is a verb, which is an action." },
            { sentence: "We must ___ for signs of life.", options: ["search", "look", "everywhere"], answer: "search", explanation: "'Search' is a verb; it's an action." },
        ]
    },
    // Level 3: Adjectives (8 Questions)
    {
        name: "Adjective Asteroids",
        color: "#FFD166", // Yellow
        questions: [
            { sentence: "The ___ planet is made of gas.", options: ["enormous", "size", "it"], answer: "enormous", explanation: "'Enormous' is an adjective; it describes the planet." },
            { sentence: "Mars is known as the ___ Planet.", options: ["Red", "color", "looks"], answer: "Red", explanation: "'Red' is an adjective because it describes the planet." },
            { sentence: "The astronaut wore a ___ suit.", options: ["bulky", "size", "protects"], answer: "bulky", explanation: "'Bulky' is an adjective; it describes the suit." },
            { sentence: "The stars are ___ and far away.", options: ["ancient", "age", "are"], answer: "ancient", explanation: "'Ancient' is an adjective describing the stars." },
            { sentence: "The spaceship's journey was ___.", options: ["long", "time", "flew"], answer: "long", explanation: "'Long' is an adjective because it describes the journey." },
            { sentence: "We saw a ___ meteor shower.", options: ["dazzling", "light", "shone"], answer: "dazzling", explanation: "'Dazzling' is an adjective describing the shower." },
            { sentence: "The silence in space is ___.", options: ["absolute", "totally", "sound"], answer: "absolute", explanation: "'Absolute' is an adjective describing the silence." },
            { sentence: "Mission control gave a ___ signal.", options: ["clear", "clarity", "spoke"], answer: "clear", explanation: "'Clear' is an adjective; it describes the signal." },
        ]
    },
    // Level 4: Adverbs (8 Questions)
    {
        name: "Adverb Alley",
        color: "#1E90FF", // Dodger Blue
        questions: [
            { sentence: "The spaceship travels ___ through space.", options: ["swiftly", "swift", "moves"], answer: "swiftly", explanation: "'Swiftly' is an adverb; it describes how the spaceship travels." },
            { sentence: "The stars shine ___ in the dark.", options: ["brightly", "bright", "are"], answer: "brightly", explanation: "'Brightly' is an adverb because it describes how the stars shine." },
            { sentence: "The astronaut checked the controls ___.", options: ["carefully", "careful", "checked"], answer: "carefully", explanation: "'Carefully' is an adverb describing how she checked." },
            { sentence: "The probe landed ___ on the surface.", options: ["softly", "soft", "land"], answer: "softly", explanation: "'Softly' is an adverb describing how the probe landed." },
            { sentence: "The team worked together ___.", options: ["flawlessly", "flawless", "team"], answer: "flawlessly", explanation: "'Flawlessly' is an adverb; it describes how they worked." },
            { sentence: "We will arrive ___ at the space station.", options: ["soon", "quick", "arrival"], answer: "soon", explanation: "'Soon' is an adverb of time; it describes when we will arrive." },
            { sentence: "The nebula is ___ beautiful.", options: ["incredibly", "incredible", "is"], answer: "incredibly", explanation: "'Incredibly' is an adverb describing the adjective 'beautiful'." },
            { sentence: "He spoke ___ about his mission.", options: ["proudly", "proud", "talked"], answer: "proudly", explanation: "'Proudly' is an adverb describing how he spoke." },
        ]
    },
    // Level 5: Pronouns (6 Questions)
    {
        name: "Pronoun Plasma",
        color: "#9370DB", // Medium Purple
        questions: [
            { sentence: "The captain said ___ would lead the way.", options: ["she", "captain", "her"], answer: "she", explanation: "'She' is a pronoun that takes the place of 'the captain'." },
            { sentence: "The planets are huge, and ___ are far apart.", options: ["they", "planets", "them"], answer: "they", explanation: "'They' is a pronoun that takes the place of 'the planets'." },
            { sentence: "Give the telescope to ___.", options: ["me", "I", "mine"], answer: "me", explanation: "'Me' is an object pronoun. 'Give to I' is incorrect." },
            { sentence: "This spaceship is faster than ___.", options: ["ours", "we", "our"], answer: "ours", explanation: "'Ours' is a possessive pronoun." },
            { sentence: "The robot fixed ___.", options: ["itself", "it", "its"], answer: "itself", explanation: "'Itself' is a reflexive pronoun because the robot did the action to itself." },
            { sentence: "Is this the astronaut ___ you met?", options: ["whom", "who", "which"], answer: "whom", explanation: "'Whom' is the object of the verb 'met'. (You met whom)." },
        ]
    },
    // Level 6: Prepositions (6 Questions)
    {
        name: "Prepositional Planets",
        color: "#32CD32", // Lime Green
        questions: [
            { sentence: "The satellite flies ___ the Earth.", options: ["around", "circle", "is"], answer: "around", explanation: "'Around' is a preposition showing the satellite's path." },
            { sentence: "We traveled ___ the asteroid belt.", options: ["through", "across", "path"], answer: "through", explanation: "'Through' is a preposition showing movement." },
            { sentence: "The astronaut is ___ the spaceship.", options: ["inside", "safe", "is"], answer: "inside", explanation: "'Inside' is a preposition that shows location." },
            { sentence: "The message came ___ mission control.", options: ["from", "sent", "they"], answer: "from", explanation: "'From' is a preposition showing the origin." },
            { sentence: "Hide ___ the large space rock!", options: ["behind", "back", "there"], answer: "behind", explanation: "'Behind' is a preposition showing location." },
            { sentence: "The supplies will last ___ the winter.", options: ["until", "for", "long"], answer: "until", explanation: "'Until' is a preposition of time." },
        ]
    },
    // Level 7: Conjunctions (6 Questions)
    {
        name: "Conjunction Comets",
        color: "#FFA500", // Orange
        questions: [
            { sentence: "The mission was long ___ successful.", options: ["but", "also", "was"], answer: "but", explanation: "'But' is a conjunction that connects two contrasting ideas." },
            { sentence: "We can study Mars ___ we can study Venus.", options: ["or", "either", "planets"], answer: "or", explanation: "'Or' is a conjunction that presents a choice." },
            { sentence: "The engines ignited, ___ the rocket lifted off.", options: ["so", "then", "flew"], answer: "so", explanation: "'So' is a conjunction that shows a result." },
            { sentence: "___ the spaceship is old, it still runs well.", options: ["Although", "Because", "Still"], answer: "Although", explanation: "'Although' is a subordinating conjunction introducing a contrast." },
            { sentence: "He checked the oxygen levels ___ the fuel gauge.", options: ["and", "with", "also"], answer: "and", explanation: "'And' is a conjunction that joins two similar items." },
            { sentence: "Don't leave ___ I give the signal.", options: ["until", "when", "wait"], answer: "until", explanation: "'Until' is a subordinating conjunction of time." },
        ]
    }
];


const levels = processLevels(initialLevels);
const foodEmojis = ['🍎', '🍕', '🍪', '🍇', '🍔', '🍓', '🍩', '🍊'];


// Starry background component
const StarryBackground = () => (
    <>
        <style>
            {`
                @keyframes animateStars {
                    from { transform: translateY(0px); }
                    to { transform: translateY(-2000px); }
                }
                .stars { position: absolute; top: 0; left: 0; right: 0; bottom: 0; width: 100%; height: 100%; display: block; background: transparent; }
                .stars1 { background: url('https://s3-us-west-2.amazonaws.com/s.cdpn.io/1231630/stars.png'); z-index: 1; animation: animateStars 150s linear infinite; }
                .stars2 { background: url('https://s3-us-west-2.amazonaws.com/s.cdpn.io/1231630/stars.png'); z-index: 2; animation: animateStars 100s linear infinite; }
                .stars3 { background: url('https://s3-us-west-2.amazonaws.com/s.cdpn.io/1231630/stars.png'); z-index: 3; animation: animateStars 75s linear infinite; }
            `}
        </style>
        <div className="stars stars1"></div>
        <div className="stars stars2"></div>
        <div className="stars stars3"></div>
    </>
);


export default function GrammarGalaxy() {
  const navigate = useNavigate();
  const [currentLevel, setCurrentLevel] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [hints, setHints] = useState(5);
  const [gameOver, setGameOver] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  const [muted, setMuted] = useState(false);
  
  const [selectedOption, setSelectedOption] = useState(null);
  const [planetState, setPlanetState] = useState('neutral');
  const [isDropping, setIsDropping] = useState(false);
  const [hintToWiggle, setHintToWiggle] = useState(null);
  const [animationPath, setAnimationPath] = useState(null); // State for animation path

  const gameAreaRef = useRef(null);
  const planetRef = useRef(null);

  useEffect(() => {
    if (!showTutorial && !muted) {
      backgroundMusic.volume = 0.3;
      backgroundMusic.play().catch(e => console.log("Auto-play prevented"));
    }
    return () => backgroundMusic.pause();
  }, [showTutorial, muted]);

  const playSound = (sound) => {
    if (muted) return;
    sound.currentTime = 0;
    sound.play().catch(e => console.log("Sound play prevented"));
  };
  
  const useHint = () => {
    if (hints > 0 && !hintToWiggle) {
        playSound(hintSound);
        setHints(prev => prev - 1);
        const currentQ = levels[currentLevel].questions[currentQuestion];
        setHintToWiggle(currentQ.answer);
    }
  };

  const handleDrop = (option, isCorrect) => {
    if (isDropping) return;
    
    setIsDropping(true);
    setSelectedOption(option); // This triggers the animation

    if (isCorrect) {
      playSound(correctSound);
      setPlanetState('happy');
      setScore(prev => prev + 10);
    } else {
      playSound(wrongSound);
      setPlanetState('sad');
      setLives(prev => prev - 1);
    }

    // Wait for animations and sound, then move to the next step
    setTimeout(() => {
      if (isCorrect) {
        nextQuestion();
      } else if (lives - 1 > 0) { // Check lives-1 because state update is async
        setSelectedOption(null);
        setPlanetState('neutral');
        setIsDropping(false);
        setAnimationPath(null); // Reset the path for wrong answer
      } else {
        setGameOver(true);
      }
    }, 1500);
  };

  const nextQuestion = () => {
    setPlanetState('neutral');
    setIsDropping(false);
    setSelectedOption(null);
    setHintToWiggle(null);
    setAnimationPath(null); // Reset animation path for next question

    const currentLvl = levels[currentLevel];
    if (currentQuestion < currentLvl.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else if (currentLevel < levels.length - 1) {
      playSound(levelUpSound);
      setCurrentLevel(prev => prev + 1);
      setCurrentQuestion(0);
    } else {
      setGameOver(true);
    }
  };

  const restartGame = () => {
    setCurrentLevel(0);
    setCurrentQuestion(0);
    setScore(0);
    setLives(3);
    setHints(5);
    setGameOver(false);
    setShowTutorial(true);
    setPlanetState('neutral');
    setIsDropping(false);
    setSelectedOption(null);
    setHintToWiggle(null);
    setAnimationPath(null); // Reset animation path on restart
  };
  
  const startGame = () => {
    setShowTutorial(false);
    playSound(backgroundMusic);
  };
  
  const getPlanetEmoji = () => {
    switch (planetState) {
        case 'happy': return '😄';
        case 'sad': return '😥';
        default: return '😐';
    }
  };
  
  const goBack = () => {
    navigate('/');
  };

  return (
    <div ref={gameAreaRef} style={{
      position: 'relative', width: '100vw', height: '100vh',
      background: `url('https://s3-us-west-2.amazonaws.com/s.cdpn.io/1231630/galaxy.png')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      overflow: 'hidden', padding: '2rem', color: 'white',
      fontFamily: '"Fredoka One", "Comic Sans MS", cursive', 
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>

      <StarryBackground />
      
      {/* Back Button */}
      {!showTutorial && !gameOver && (
        <motion.button
          onClick={goBack}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            background: 'rgba(0,0,0,0.5)',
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
          ←
        </motion.button>
      )}

      <AnimatePresence>
        {showTutorial && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', zIndex: 100 }}>
            <div style={{ 
              background: 'linear-gradient(to top, #302b63, #24243e)', 
              padding: '3rem', 
              borderRadius: '30px', 
              textAlign: 'center', 
              border: '2px solid #4ECDC4', 
              boxShadow: '0 0 20px #4ECDC4',
              maxWidth: '800px',
              width: '90%'
            }}>
              <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', color: '#FFD166' }}>Grammar Galaxy</h1>
              
              <div style={{ 
                background: 'rgba(0,0,0,0.3)', 
                padding: '1.5rem', 
                borderRadius: '20px',
                marginBottom: '2rem'
              }}>
                <h2 style={{ 
                  fontSize: '2rem', 
                  marginBottom: '1rem', 
                  color: '#4ECDC4',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  How to Play
                </h2>
                
                <ul style={{ 
                  listStyleType: 'none', 
                  paddingLeft: '0', 
                  fontSize: '1.2rem',
                  textAlign: 'left'
                }}>
                  <li style={{ marginBottom: '1rem', display: 'flex', alignItems: 'flex-start' }}>
                    <div style={{
                      background: '#FF6B6B',
                      borderRadius: '50%',
                      minWidth: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '10px',
                      flexShrink: 0
                    }}>•</div>
                    <span><strong>Objective:</strong> Feed the hungry planet with correct words!</span>
                  </li>
                  <li style={{ marginBottom: '1rem', display: 'flex', alignItems: 'flex-start' }}>
                    <div style={{
                      background: '#FF6B6B',
                      borderRadius: '50%',
                      minWidth: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '10px',
                      flexShrink: 0
                    }}>•</div>
                    <span><strong>Gameplay:</strong> Drag the correct word-food to the planet</span>
                  </li>
                  <li style={{ marginBottom: '1rem', display: 'flex', alignItems: 'flex-start' }}>
                    <div style={{
                      background: '#FF6B6B',
                      borderRadius: '50%',
                      minWidth: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '10px',
                      flexShrink: 0
                    }}>•</div>
                    <span><strong>Level Up:</strong> Complete a level to unlock the next galaxy</span>
                  </li>
                  <li style={{ marginBottom: '1rem', display: 'flex', alignItems: 'flex-start' }}>
                    <div style={{
                      background: '#FF6B6B',
                      borderRadius: '50%',
                      minWidth: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '10px',
                      flexShrink: 0
                    }}>•</div>
                    <span><strong>Lives:</strong> You lose a life for each wrong answer</span>
                  </li>
                </ul>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <motion.button 
                  onClick={goBack}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ 
                    padding: '0.8rem 1.5rem', 
                    fontSize: '1.2rem', 
                    cursor: 'pointer', 
                    background: 'transparent', 
                    color: 'white', 
                    border: '2px solid #FF6B6B', 
                    borderRadius: '15px', 
                    fontWeight: 'bold',
                    minWidth: '150px'
                  }}
                >
                  Back
                </motion.button>
                <motion.button 
                  onClick={startGame}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ 
                    padding: '0.8rem 1.5rem', 
                    fontSize: '1.2rem', 
                    cursor: 'pointer', 
                    background: '#FFD166', 
                    color: 'black', 
                    border: 'none', 
                    borderRadius: '15px', 
                    fontWeight: 'bold',
                    minWidth: '150px'
                  }}
                >
                  Start Mission
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {gameOver && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', zIndex: 100 }}>
              <div style={{ 
                background: 'linear-gradient(to top, #302b63, #24243e)', 
                padding: '3rem', 
                borderRadius: '30px', 
                textAlign: 'center', 
                border: '2px solid #FF6B6B', 
                boxShadow: '0 0 20px #FF6B6B',
                maxWidth: '600px',
                width: '90%'
              }}>
              <h2 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#FFD166' }}>Mission Over!</h2>
              <p style={{ fontSize: '2rem', marginBottom: '2rem' }}>Your score: <strong style={{color: '#4ECDC4'}}>{score}</strong></p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <motion.button 
                  onClick={goBack}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ 
                    padding: '0.8rem 1.5rem', 
                    fontSize: '1.2rem', 
                    cursor: 'pointer', 
                    background: 'transparent', 
                    color: 'white', 
                    border: '2px solid #FF6B6B', 
                    borderRadius: '15px', 
                    fontWeight: 'bold',
                    minWidth: '150px'
                  }}
                >
                  Back
                </motion.button>
                <motion.button 
                  onClick={restartGame}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ 
                    padding: '0.8rem 1.5rem', 
                    fontSize: '1.2rem', 
                    cursor: 'pointer', 
                    background: '#FFD166', 
                    color: 'black', 
                    border: 'none', 
                    borderRadius: '15px', 
                    fontWeight: 'bold',
                    minWidth: '150px'
                  }}
                >
                  Play Again
                </motion.button>
              </div>
            </div>
          </motion.div>
      )}

      {!showTutorial && !gameOver && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ width: '100%', maxWidth: '900px', position: 'relative', zIndex: 5 }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(5px)', padding: '1rem 1.5rem', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.2)', marginBottom: '2rem', fontSize: '1.2rem' }}>
            <div>Level: <strong style={{color: levels[currentLevel].color}}>{levels[currentLevel].name}</strong></div>
            <div>Score: <strong style={{color: '#FFD166'}}>{score}</strong></div>
            <div style={{display: 'flex', gap: '0.5rem', fontSize: '1.5rem'}}>
                {Array(lives).fill('').map((_, i) => <span key={i}>❤️</span>)}
            </div>
          </div>
          
          <div style={{ position: 'relative', background: '#F0F8FF', color: 'black', padding: '1.5rem 2rem', borderRadius: '25px', textAlign: 'center', fontSize: '1.8rem', marginBottom: '220px' }}> 
            {levels[currentLevel].questions[currentQuestion].sentence.replace('___', '___')}
            <div style={{
                content: '""', position: 'absolute', bottom: '-29px', left: '50%',
                transform: 'translateX(-50%)', border: '15px solid transparent', borderTopColor: '#F0F8FF'
            }} />
          </div>

          <motion.div
            ref={planetRef}
            style={{ 
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '150px', height: '150px', borderRadius: '50%',
                background: levels[currentLevel].color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '5rem', zIndex: 10,
                boxShadow: `0 0 25px ${levels[currentLevel].color}, 0 0 40px rgba(255,255,255,0.5)`
            }}
            animate={{ scale: planetState === 'neutral' ? 1 : 1.1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 10 }}
          >
            {getPlanetEmoji()}
          </motion.div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            {levels[currentLevel].questions[currentQuestion].options.map((option, index) => {
              const isSelected = selectedOption === option;

              return (
                <motion.div
                  key={option}
                  drag
                  dragConstraints={gameAreaRef}
                  onDragEnd={(event, info) => {
                    const planetBounds = planetRef.current.getBoundingClientRect();
                    const isOverPlanet =
                      info.point.x > planetBounds.left && info.point.x < planetBounds.right &&
                      info.point.y > planetBounds.top && info.point.y < planetBounds.bottom;

                    if (isOverPlanet && !isDropping) {
                      const optionRect = event.target.getBoundingClientRect();
                      const finalX = optionRect.left - gameAreaRef.current.getBoundingClientRect().left;
                      const finalY = optionRect.top - gameAreaRef.current.getBoundingClientRect().top;
                      const planetCenterX = planetRef.current.offsetLeft + (planetRef.current.offsetWidth / 2);
                      const planetCenterY = planetRef.current.offsetTop + (planetRef.current.offsetHeight / 2);
                      const deltaX = planetCenterX - (finalX + optionRect.width / 2);
                      const deltaY = planetCenterY - (finalY + optionRect.height / 2);
                      
                      setAnimationPath({ x: info.offset.x + deltaX, y: info.offset.y + deltaY });
                      
                      const isCorrect = option === levels[currentLevel].questions[currentQuestion].answer;
                      handleDrop(option, isCorrect);
                    }
                  }}
                  animate={{
                    x: isSelected && animationPath ? animationPath.x : 0,
                    y: isSelected && animationPath ? animationPath.y : 0,
                    opacity: isSelected ? 0 : 1,
                    scale: isSelected ? 0.5 : 1,
                    rotate: hintToWiggle === option ? [0, 10, -10, 10, 0] : 0
                  }}
                  transition={{ 
                    type: 'spring', 
                    stiffness: 500, 
                    damping: 30, 
                    rotate: { duration: 0.5, repeat: Infinity } 
                  }}
                  style={{
                    width: '120px', height: '120px', background: 'rgba(255,255,255,0.15)',
                    borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center',
                    justifyContent: 'center', cursor: 'grab', zIndex: 20,
                    border: '2px solid rgba(255,255,255,0.5)',
                    boxShadow: `0 0 15px ${levels[currentLevel].color}`
                  }}
                  whileTap={{ cursor: 'grabbing', scale: 1.1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <span style={{fontSize: '2.5rem'}}>{foodEmojis[index % foodEmojis.length]}</span>
                  <span style={{fontWeight: 'bold', marginTop: '5px', fontSize: '1.1rem'}}>{option}</span>
                </motion.div>
              );
            })}
          </div>

            <div style={{ position: 'absolute', bottom: '-80px', right: '20px' }}>
                <motion.button
                    onClick={useHint}
                    disabled={hints === 0 || isDropping || hintToWiggle}
                    animate={{ scale: (hints > 0 && !isDropping && !hintToWiggle) ? [1, 1.1, 1] : 1 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    style={{
                        padding: '1rem', background: '#FFD166', color: 'black',
                        border: 'none', borderRadius: '50%', fontSize: '1.5rem',
                        width: '70px', height: '70px', cursor: 'pointer',
                        opacity: (hints > 0 && !isDropping && !hintToWiggle) ? 1 : 0.5,
                        boxShadow: '0 0 20px #FFD166'
                    }}
                >
                    💡<span style={{fontSize: '1rem'}}>({hints})</span>
                </motion.button>
            </div>
        </motion.div>
      )}
    </div>
  );
}