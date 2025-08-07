import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Visual Components for Questions ---
const PyramidVisual = ({ count }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
    {Array.from({ length: count }).map((_, i) => (
      <motion.div
        key={i}
        initial={{ scale: 0, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ delay: i * 0.1, type: "spring", stiffness: 300 }}
      >
        <svg width="40" height="40" viewBox="0 0 100 100">
          <polygon points="50,10 90,90 10,90" fill="#f5af19" />
          <line x1="50" y1="10" x2="50" y2="90" stroke="#a07612" strokeWidth="3" />
        </svg>
      </motion.div>
    ))}
  </div>
);

const PaintPaletteVisual = () => (
  <motion.div 
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    transition={{ type: "spring", stiffness: 300 }}
    style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginBottom: '20px' }}
  >
    <motion.div 
      animate={{ 
        rotate: [0, 15, -15, 0],
        y: [0, -10, 0]
      }}
      transition={{ 
        duration: 2, 
        repeat: Infinity, 
        repeatType: "reverse" 
      }}
      style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#0072ff', border: '3px solid white' }} 
    />
    <motion.span 
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 1.5, repeat: Infinity }}
      style={{fontSize: '2rem', color: 'white'}}
    >
      +
    </motion.span>
    <motion.div 
      animate={{ 
        rotate: [0, -15, 15, 0],
        y: [0, 10, 0]
      }}
      transition={{ 
        duration: 2.5, 
        repeat: Infinity, 
        repeatType: "reverse" 
      }}
      style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'yellow', border: '3px solid white' }} 
    />
  </motion.div>
);

const RocketVisual = ({ count }) => (
  <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '20px' }}>
    {Array.from({ length: count }).map((_, i) => (
      <motion.span
        key={i}
        initial={{ y: 100, opacity: 0 }}
        animate={{ 
          y: 0, 
          opacity: 1,
          rotate: [0, 5, -5, 0]
        }}
        transition={{ 
          delay: i * 0.2,
          duration: 0.5,
          rotate: { duration: 2, repeat: Infinity }
        }}
        style={{ fontSize: '3rem' }}
      >
        🚀
      </motion.span>
    ))}
  </div>
);

const ParticleEffect = ({ particles = 30, color = "#ffffff" }) => {
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
      {Array.from({ length: particles }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ 
            x: Math.random() * window.innerWidth, 
            y: Math.random() * window.innerHeight,
            scale: 0,
            opacity: 1
          }}
          animate={{ 
            x: Math.random() * window.innerWidth, 
            y: Math.random() * window.innerHeight - 100,
            scale: [0, 1, 0],
            rotate: Math.random() * 360
          }}
          transition={{ 
            duration: 1.5, 
            repeat: Infinity,
            delay: Math.random() * 2
          }}
          style={{
            position: 'absolute',
            width: '10px',
            height: '10px',
            background: color,
            borderRadius: '50%',
            zIndex: 10
          }}
        />
      ))}
    </div>
  );
};

// --- Main Game Data ---
const timePeriods = [
  {
    name: "Ancient Egypt",
    year: "3000 BCE",
    background: "linear-gradient(to right, #f5af19, #f12711)",
    icon: "🏺",
    particles: "#f5af19",
    problems: [
      {
        question: "If a pyramid has 4 sides and you're building 7 pyramids, how many sides total?",
        answer: "28",
        options: ["21", "28", "35"],
        visual: <PyramidVisual count={7} />,
        explanation: "4 sides × 7 pyramids = 28 sides"
      },
      {
        question: "A pharaoh orders 50 loaves of bread to be divided equally among 10 workers. How many loaves does each worker get?",
        answer: "5",
        options: ["5", "10", "500"],
        visual: <PyramidVisual count={1} />,
        explanation: "50 loaves ÷ 10 workers = 5 loaves each"
      }
    ]
  },
  {
    name: "The Renaissance",
    year: "1500 CE",
    background: "linear-gradient(to right, #00c6ff, #0072ff)",
    icon: "🎨",
    particles: "#00c6ff",
    problems: [
      {
        question: "An artist mixes 3 parts blue to 1 part yellow. For 12 parts blue, how much yellow is needed?",
        answer: "4",
        options: ["3", "12", "4"],
        visual: <PaintPaletteVisual />,
        explanation: "The ratio is 3:1. So, 12 divided by 3 is 4."
      },
      {
        question: "A sculptor needs 8 hours to carve a statue. If she works 5 hours per day, how many days will it take?",
        answer: "2",
        options: ["1", "2", "3"],
        visual: <PaintPaletteVisual />,
        explanation: "8 hours ÷ 5 hours/day = 1.6 days ≈ 2 days"
      }
    ]
  },
  {
    name: "The Space Age",
    year: "2050 CE",
    background: "linear-gradient(to right, #1a1a2e, #16213e)",
    icon: "🚀",
    particles: "#8a2be2",
    problems: [
      {
        question: "A rocket needs 5 fuel cells to reach the Moon. How many cells are needed for 3 rockets?",
        answer: "15",
        options: ["8", "53", "15"],
        visual: <RocketVisual count={3} />,
        explanation: "5 fuel cells × 3 rockets = 15 fuel cells"
      },
      {
        question: "An astronaut travels at 25,000 mph. How many hours to reach Mars (140 million miles away)?",
        answer: "5600",
        options: ["5600", "560", "56"],
        visual: <RocketVisual count={1} />,
        explanation: "140,000,000 miles ÷ 25,000 mph = 5,600 hours"
      }
    ]
  }
];

// --- Mascot Component ---
const ChronoMascot = ({ state }) => {
  const animations = {
    idle: { 
      rotate: [0, 5, -5, 0], 
      y: [0, -10, 0],
      transition: { 
        duration: 2, 
        repeat: Infinity, 
        ease: "easeInOut" 
      } 
    },
    happy: { 
      scale: [1, 1.5, 1], 
      rotate: [0, 15, -15, 15, 0], 
      transition: { 
        duration: 0.7,
        rotate: { times: [0, 0.2, 0.4, 0.6, 1] }
      } 
    },
    sad: { 
      y: [0, -10, 0], 
      rotate: [0, -10, 10, -10, 0], 
      transition: { 
        duration: 0.7,
        rotate: { times: [0, 0.2, 0.4, 0.6, 1] }
      } 
    },
    warp: {
      scale: [1, 1.2, 0.8, 1.5, 0.1],
      rotate: [0, 180, 360, 540, 720],
      transition: { duration: 1.5 }
    }
  };

  return (
    <motion.div 
      animate={state}
      variants={animations}
      style={{ 
        fontSize: '5rem', 
        position: 'absolute', 
        bottom: '20px', 
        right: '20px', 
        zIndex: 50,
        filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.5))'
      }}
    >
      🤖
    </motion.div>
  );
};

export default function TimeTravelMath() {
  const [currentPeriod, setCurrentPeriod] = useState(0);
  const [currentProblem, setCurrentProblem] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameActive, setGameActive] = useState(false);
  const [mascotState, setMascotState] = useState('idle');
  const [isWarping, setIsWarping] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [particleColor, setParticleColor] = useState("#ffffff");

  useEffect(() => {
    if (!gameActive || isWarping) return;
    
    const timer = timeLeft > 0 && setInterval(() => setTimeLeft(timeLeft - 1), 1000);
    
    if (timeLeft === 0) {
      setGameActive(false);
      setFeedback("Time's up!");
      setShowFeedback(true);
      setMascotState('sad');
    }
    
    return () => clearInterval(timer);
  }, [timeLeft, gameActive, isWarping]);

  const startGame = () => {
    setCurrentPeriod(0);
    setCurrentProblem(0);
    setScore(0);
    setTimeLeft(60);
    setGameActive(true);
    setFeedback("");
    setShowFeedback(false);
    setMascotState('idle');
    setParticleColor(timePeriods[0].particles);
    setShowParticles(true);
  };

  const checkAnswer = (answer) => {
    if (showFeedback) return;

    const correctAnswer = timePeriods[currentPeriod].problems[currentProblem].answer;
    
    if (answer === correctAnswer) {
      setScore(prev => prev + 10);
      setFeedback("Correct! ⏳ +10 Score!");
      setMascotState('happy');
      setParticleColor("#00ff00");
      setTimeout(() => {
        nextProblem();
        setParticleColor(timePeriods[currentPeriod].particles);
      }, 1500);
    } else {
      setFeedback(`Try again! The correct answer is ${correctAnswer}.`);
      setMascotState('sad');
      setParticleColor("#ff0000");
      setTimeout(() => {
        setShowFeedback(false);
        setMascotState('idle');
        setParticleColor(timePeriods[currentPeriod].particles);
      }, 1500);
    }
    
    setShowFeedback(true);
  };

  const nextProblem = () => {
    setShowFeedback(false);
    setMascotState('idle');

    if (currentProblem < timePeriods[currentPeriod].problems.length - 1) {
      setCurrentProblem(prev => prev + 1);
    } else if (currentPeriod < timePeriods.length - 1) {
      warpToNextPeriod();
    } else {
      setGameActive(false);
      setFeedback("You've completed your journey!");
      setShowFeedback(true);
      setMascotState('happy');
    }
  };

  const warpToNextPeriod = () => {
    setMascotState('warp');
    setIsWarping(true);
    setTimeout(() => {
      setCurrentPeriod(prev => prev + 1);
      setCurrentProblem(0);
      setIsWarping(false);
      setMascotState('idle');
      setParticleColor(timePeriods[currentPeriod + 1].particles);
    }, 1500);
  };

  const problemData = timePeriods[currentPeriod]?.problems?.[currentProblem] || {};

  return (
    <div style={{
      width: '100vw', 
      height: '100vh',
      background: timePeriods[currentPeriod]?.background || "linear-gradient(to right, #1a1a2e, #16213e)",
      padding: '2rem', 
      color: 'white', 
      overflow: 'hidden',
      position: 'relative', 
      transition: 'background 1s ease'
    }}>
      {showParticles && <ParticleEffect particles={50} color={particleColor} />}
      
      <AnimatePresence>
        {isWarping && (
          <motion.div
            initial={{ scale: 0, rotate: 0 }}
            animate={{ scale: 50, rotate: 360 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            style={{
              position: 'absolute', 
              top: '50%', 
              left: '50%',
              width: '100px', 
              height: '100px',
              background: 'radial-gradient(circle, #fff, #00c6ff, #1a1a2e)',
              borderRadius: '50%', 
              zIndex: 999
            }}
          />
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => window.location.href = '/'} 
        style={{
          position: 'absolute', 
          top: '1rem', 
          left: '1rem', 
          padding: '0.5rem 1rem',
          background: 'rgba(255,255,255,0.1)', 
          border: '1px solid rgba(255,255,255,0.3)',
          borderRadius: '10px', 
          color: 'white', 
          cursor: 'pointer', 
          zIndex: 100,
          backdropFilter: 'blur(5px)'
        }}
      >
        ← Back
      </motion.button>

      {!gameActive ? (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100%', 
          textAlign: 'center',
          zIndex: 10,
          position: 'relative'
        }}>
          <motion.h1 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            style={{ 
              fontSize: '3.5rem', 
              marginBottom: '1rem',
              textShadow: '0 0 10px rgba(255,255,255,0.5)',
              background: 'linear-gradient(to right, #f5af19, #00c6ff, #8a2be2)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Time Travel Math
          </motion.h1>
          
          <motion.p 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={{ 
              fontSize: '1.5rem', 
              marginBottom: '3rem',
              maxWidth: '600px',
              textShadow: '0 0 5px rgba(0,0,0,0.5)'
            }}
          >
            Solve math problems across different historical eras and save the timeline!
          </motion.p>
          
          <motion.button 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ 
              scale: 1.1,
              background: 'rgba(255,255,255,0.3)'
            }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame} 
            style={{
              padding: '1.5rem 3rem', 
              background: 'rgba(255,255,255,0.2)',
              border: '2px solid white', 
              borderRadius: '15px', 
              color: 'white',
              fontSize: '1.5rem', 
              cursor: 'pointer', 
              backdropFilter: 'blur(10px)',
              boxShadow: '0 0 15px rgba(255,255,255,0.3)'
            }}
          >
            Start Journey
          </motion.button>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{ 
              display: 'flex', 
              gap: '2rem', 
              marginTop: '3rem',
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}
          >
            {timePeriods.map((period, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -10 }}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '15px',
                  padding: '1.5rem',
                  border: '1px solid rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(5px)',
                  minWidth: '180px',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{period.icon}</div>
                <h3 style={{ marginBottom: '0.5rem' }}>{period.name}</h3>
                <p>{period.year}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      ) : (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          height: '100%', 
          maxWidth: '800px', 
          margin: '0 auto',
          position: 'relative',
          zIndex: 10
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '2rem', 
            textShadow: '1px 1px 3px #000',
            alignItems: 'center',
            background: 'rgba(0,0,0,0.3)',
            padding: '1rem',
            borderRadius: '15px',
            backdropFilter: 'blur(5px)',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <motion.div 
              animate={{ x: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem',
                fontSize: '1.2rem' 
              }}
            >
              <span style={{ fontSize: '2rem' }}>{timePeriods[currentPeriod].icon}</span>
              <div>
                <div>{timePeriods[currentPeriod].name}</div>
                <div>({timePeriods[currentPeriod].year})</div>
              </div>
            </motion.div>
            
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <div style={{ 
                background: 'rgba(255,255,255,0.1)',
                padding: '0.5rem 1rem',
                borderRadius: '10px',
                fontSize: '1.2rem'
              }}>
                Score: <span style={{ fontWeight: 'bold' }}>{score}</span>
              </div>
              <div style={{ 
                background: timeLeft < 10 ? 'rgba(255,0,0,0.3)' : 'rgba(255,255,255,0.1)',
                padding: '0.5rem 1rem',
                borderRadius: '10px',
                fontSize: '1.2rem',
                transition: 'background 0.3s'
              }}>
                Time: <span style={{ fontWeight: 'bold' }}>{timeLeft}s</span>
              </div>
            </div>
          </div>
          
          <motion.div 
            key={`${currentPeriod}-${currentProblem}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            style={{ 
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'center', 
              background: 'rgba(0,0,0,0.3)', 
              borderRadius: '20px', 
              padding: '3rem', 
              backdropFilter: 'blur(10px)',
              textAlign: 'center',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}
          >
            {problemData.visual}
            
            <motion.h2 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ 
                fontSize: '1.8rem', 
                marginBottom: '2rem', 
                minHeight: '80px',
                textShadow: '0 2px 4px rgba(0,0,0,0.5)'
              }}
            >
              {problemData.question}
            </motion.h2>
            
            <div style={{ height: '50px', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
              <AnimatePresence>
              {showFeedback && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    background: feedback.includes('Correct') 
                      ? 'linear-gradient(to right, #00b09b, #96c93d)' 
                      : 'linear-gradient(to right, #ff416c, #ff4b2b)',
                    color: 'white', 
                    padding: '1rem 2rem', 
                    borderRadius: '50px',
                    display: 'inline-block',
                    fontWeight: 'bold',
                    boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
                  }}
                >
                  {feedback}
                </motion.div>
              )}
              </AnimatePresence>
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1.5rem',
              marginTop: '2rem'
            }}>
              {problemData.options.map(option => (
                  <motion.button
                      key={option}
                      onClick={() => checkAnswer(option)}
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: '0 0 15px rgba(255,255,255,0.5)',
                        y: -5
                      }}
                      whileTap={{ scale: 0.95 }}
                      style={{
                          padding: '1.2rem 0.5rem', 
                          background: 'rgba(255,255,255,0.9)',
                          border: 'none', 
                          borderRadius: '15px', 
                          color: '#16213e',
                          fontSize: '1.5rem', 
                          fontWeight: 'bold', 
                          cursor: 'pointer',
                          boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
                          minHeight: '80px'
                      }}
                  >
                      {option}
                  </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
      
      <ChronoMascot state={mascotState} />
    </div>
  );
}