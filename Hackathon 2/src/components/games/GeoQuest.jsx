import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Particle effect for celebrations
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

// Enhanced list of countries
const allCountries = [
  { 
    name: "France", 
    capital: "Paris", 
    flag: "🇫🇷", 
    code: "FR", 
    continent: "Europe", 
    landmarks: ["Eiffel Tower", "Louvre Museum"],
    color: "#0055A4"
  },
  { 
    name: "Japan", 
    capital: "Tokyo", 
    flag: "🇯🇵", 
    code: "JP", 
    continent: "Asia", 
    landmarks: ["Mount Fuji", "Tokyo Tower"],
    color: "#BC002D"
  },
  { 
    name: "Brazil", 
    capital: "Brasília", 
    flag: "🇧🇷", 
    code: "BR", 
    continent: "South America", 
    landmarks: ["Christ the Redeemer", "Amazon Rainforest"],
    color: "#009C3B"
  },
  { 
    name: "USA", 
    capital: "Washington, D.C.", 
    flag: "🇺🇸", 
    code: "US", 
    continent: "North America", 
    landmarks: ["Statue of Liberty", "Grand Canyon"],
    color: "#3C3B6E"
  },
  { 
    name: "Australia", 
    capital: "Canberra", 
    flag: "🇦🇺", 
    code: "AU", 
    continent: "Australia", 
    landmarks: ["Sydney Opera House", "Uluru"],
    color: "#012169"
  },
  { 
    name: "Egypt", 
    capital: "Cairo", 
    flag: "🇪🇬", 
    code: "EG", 
    continent: "Africa", 
    landmarks: ["Pyramids of Giza", "The Sphinx"],
    color: "#CE1126"
  },
  { 
    name: "India", 
    capital: "New Delhi", 
    flag: "🇮🇳", 
    code: "IN", 
    continent: "Asia", 
    landmarks: ["Taj Mahal", "Gateway of India"],
    color: "#FF9933"
  },
  { 
    name: "Italy", 
    capital: "Rome", 
    flag: "🇮🇹", 
    code: "IT", 
    continent: "Europe", 
    landmarks: ["Colosseum", "Leaning Tower of Pisa"],
    color: "#009246"
  },
  { 
    name: "Canada", 
    capital: "Ottawa", 
    flag: "🇨🇦", 
    code: "CA", 
    continent: "North America", 
    landmarks: ["CN Tower", "Niagara Falls"],
    color: "#D80621"
  },
  { 
    name: "China", 
    capital: "Beijing", 
    flag: "🇨🇳", 
    code: "CN", 
    continent: "Asia", 
    landmarks: ["Great Wall of China", "Forbidden City"],
    color: "#DE2910"
  }
];

const gameModes = [
  { 
    name: "Flag Challenge", 
    key: "flag", 
    question: "Which country's flag is this?",
    icon: "🏴",
    color: "#FF6B6B"
  },
  { 
    name: "Capital Quiz", 
    key: "capital", 
    question: "What is the capital of",
    icon: "🏛️",
    color: "#4ECDC4"
  },
  { 
    name: "Landmark Match", 
    key: "landmark", 
    question: "In which country is the",
    icon: "🗽",
    color: "#FFD166"
  }
];

// Helper function to shuffle an array
const shuffleArray = (array) => [...array].sort(() => Math.random() - 0.5);

export default function GeoQuest() {
  const [shuffledCountries, setShuffledCountries] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentMode, setCurrentMode] = useState(0);
  const [score, setScore] = useState(0);
  const [options, setOptions] = useState([]);
  const [feedback, setFeedback] = useState({ message: "", correct: false });
  const [isAnswered, setIsAnswered] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [showParticles, setShowParticles] = useState(false);
  const [particleColor, setParticleColor] = useState("#ffffff");
  const [currentCountryColor, setCurrentCountryColor] = useState("#1d976c");

  const generateQuestion = (questionIndex, modeIndex, countries) => {
    const currentCountry = countries[questionIndex];
    setCurrentCountryColor(currentCountry.color);
    
    let correctAnswer;
    let distractors;

    if (modeIndex === 0) {
      correctAnswer = currentCountry.name;
      distractors = allCountries.filter(c => c.name !== correctAnswer).map(c => c.name);
    } else if (modeIndex === 1) {
      correctAnswer = currentCountry.capital;
      distractors = allCountries.filter(c => c.capital !== correctAnswer).map(c => c.capital);
    } else {
      correctAnswer = currentCountry.name;
      distractors = allCountries.filter(c => c.name !== correctAnswer).map(c => c.name);
    }

    const shuffledDistractors = shuffleArray(distractors).slice(0, 3);
    const allOptions = shuffleArray([correctAnswer, ...shuffledDistractors]);
    setOptions(allOptions);
    setTimeLeft(15);
  };
  
  const startGame = (modeIndex) => {
    const newShuffledCountries = shuffleArray(allCountries);
    setShuffledCountries(newShuffledCountries);
    setCurrentMode(modeIndex);
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setCurrentQuestionIndex(0);
    setIsAnswered(false);
    setSelectedAnswer(null);
    generateQuestion(0, modeIndex, newShuffledCountries);
    setShowParticles(true);
  };

  useEffect(() => {
    if (!gameStarted || gameOver || isAnswered) return;
    
    const timer = timeLeft > 0 && setInterval(() => setTimeLeft(timeLeft - 1), 1000);
    
    if (timeLeft === 0) {
      setFeedback({ message: "Time's up!", correct: false });
      setIsAnswered(true);
      setTimeout(nextQuestion, 2000);
    }
    
    return () => clearInterval(timer);
  }, [timeLeft, gameStarted, gameOver, isAnswered]);

  const checkAnswer = (selectedOption) => {
    if (isAnswered) return;

    setSelectedAnswer(selectedOption);
    const country = shuffledCountries[currentQuestionIndex];
    let correctAnswer;
    
    if (currentMode === 0) correctAnswer = country.name;
    else if (currentMode === 1) correctAnswer = country.capital;
    else correctAnswer = country.name;

    const isCorrect = selectedOption === correctAnswer;

    if (isCorrect) {
      setScore(prev => prev + 10);
      setFeedback({ message: "Correct! 🎉", correct: true });
      setParticleColor("#00ff00");
    } else {
      setFeedback({ message: `Nice try! The answer was ${correctAnswer}.`, correct: false });
      setParticleColor("#ff0000");
    }
    
    setIsAnswered(true);
    setTimeout(() => {
      setParticleColor("#ffffff");
      nextQuestion();
    }, 2000);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < shuffledCountries.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      generateQuestion(nextIndex, currentMode, shuffledCountries);
      setIsAnswered(false);
      setSelectedAnswer(null);
      setFeedback({ message: "", correct: false });
    } else {
      setGameOver(true);
      setShowParticles(false);
    }
  };

  const currentCountry = gameStarted && !gameOver ? shuffledCountries[currentQuestionIndex] : null;

  let correctAnswer = "";
  if (currentCountry) {
    if (currentMode === 0) correctAnswer = currentCountry.name;
    else if (currentMode === 1) correctAnswer = currentCountry.capital;
    else correctAnswer = currentCountry.name;
  }

  const getButtonColor = (option) => {
    if (!isAnswered) return currentCountryColor;
    if (option === correctAnswer) return '#2ecc71';
    if (option === selectedAnswer) return '#ff7675';
    return '#b2bec3';
  };

  const progress = currentQuestionIndex / shuffledCountries.length * 100;

  return (
    <div style={{
      width: '100vw', 
      height: '100vh',
      background: `linear-gradient(135deg, ${currentCountryColor}, #1d976c)`,
      padding: '2rem', 
      color: 'white', 
      overflow: 'auto',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      position: 'relative',
      transition: 'background 0.5s ease'
    }}>
      {showParticles && <ParticleEffect particles={50} color={particleColor} />}
      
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
          backdropFilter: 'blur(5px)',
          boxShadow: '0 0 10px rgba(0,0,0,0.1)'
        }}
      >
        ← Back
      </motion.button>

      {!gameStarted ? (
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
              textShadow: '0 0 10px rgba(0,0,0,0.3)',
              background: 'linear-gradient(to right, #ff9a9e, #fad0c4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 'bold'
            }}
          >
            GeoQuest Adventure
          </motion.h1>
          
          <motion.p 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={{ 
              fontSize: '1.5rem', 
              marginBottom: '3rem',
              maxWidth: '600px',
              textShadow: '0 0 5px rgba(0,0,0,0.3)'
            }}
          >
            Test your geography knowledge and travel the world!
          </motion.p>
          
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '2rem',
            marginBottom: '3rem'
          }}>
            {gameModes.map((mode, index) => (
              <motion.div
                key={mode.key}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => startGame(index)}
                style={{
                  padding: '2rem',
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: '20px',
                  border: '1px solid rgba(255,255,255,0.3)',
                  backdropFilter: 'blur(10px)',
                  cursor: 'pointer',
                  textAlign: 'center',
                  minWidth: '200px',
                  boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
                }}
              >
                <div style={{ 
                  fontSize: '3rem',
                  marginBottom: '1rem',
                  background: 'rgba(255,255,255,0.3)',
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto'
                }}>
                  {mode.icon}
                </div>
                <h3 style={{ 
                  fontSize: '1.8rem', 
                  marginBottom: '0.5rem',
                  fontWeight: 'bold'
                }}>
                  {mode.name}
                </h3>
                <p>{mode.question}</p>
              </motion.div>
            ))}
          </div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{ 
              background: 'rgba(255,255,255,0.2)',
              padding: '1.5rem',
              borderRadius: '15px',
              backdropFilter: 'blur(5px)',
              maxWidth: '600px'
            }}
          >
            <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>How to Play:</h3>
            <ul style={{ textAlign: 'left', paddingLeft: '1.5rem' }}>
              <li>Choose a game mode to start</li>
              <li>Answer questions about countries around the world</li>
              <li>Earn points for correct answers</li>
              <li>Try to complete all questions!</li>
            </ul>
          </motion.div>
        </div>
      ) : gameOver ? (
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
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ 
                fontSize: '3.5rem', 
                marginBottom: '1rem',
                background: 'linear-gradient(to right, #ff9a9e, #fad0c4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 'bold'
              }}
            >
              Journey Complete!
            </motion.h1>
            
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '2rem',
                borderRadius: '20px',
                backdropFilter: 'blur(10px)',
                marginBottom: '2rem',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
              }}
            >
              <p style={{ fontSize: '2rem', marginBottom: '1rem' }}>Your Final Score</p>
              <div style={{ 
                fontSize: '4rem', 
                fontWeight: 'bold',
                background: 'linear-gradient(to right, #ff9a9e, #fad0c4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                {score}
              </div>
              <p style={{ fontSize: '1.2rem', marginTop: '1rem' }}>
                You explored {shuffledCountries.length} countries!
              </p>
            </motion.div>
            
            <motion.button
                whileHover={{ 
                  scale: 1.05,
                  background: 'rgba(255,255,255,0.3)'
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setGameStarted(false)}
                style={{ 
                  padding: '1rem 2rem', 
                  background: 'rgba(255,255,255,0.2)',
                  border: '2px solid white',
                  borderRadius: '15px', 
                  fontSize: '1.2rem', 
                  cursor: 'pointer', 
                  fontWeight: 'bold',
                  color: 'white',
                  backdropFilter: 'blur(5px)',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
                }}
            >
                Play Again
            </motion.button>
        </div>
      ) : (
        currentCountry && 
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          height: '100%', 
          maxWidth: '800px', 
          margin: '0 auto',
          position: 'relative',
          zIndex: 10
        }}>
          {/* Progress bar */}
          <div style={{ 
            height: '10px', 
            width: '100%', 
            background: 'rgba(255,255,255,0.3)', 
            borderRadius: '5px', 
            marginBottom: '1rem'
          }}>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
              style={{ 
                height: '100%', 
                background: 'white', 
                borderRadius: '5px'
              }}
            />
          </div>
          
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '1rem', 
            textShadow: '1px 1px 3px rgba(0,0,0,0.3)',
            alignItems: 'center'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem',
              fontSize: '1.2rem',
              background: 'rgba(255,255,255,0.2)',
              padding: '0.5rem 1rem',
              borderRadius: '50px',
              backdropFilter: 'blur(5px)'
            }}>
              <span style={{ fontSize: '1.5rem' }}>{gameModes[currentMode].icon}</span>
              <div>
                {gameModes[currentMode].name}
              </div>
            </div>
            
            <div style={{ 
              background: timeLeft < 5 ? 'rgba(255,0,0,0.3)' : 'rgba(255,255,255,0.2)',
              padding: '0.5rem 1rem',
              borderRadius: '50px',
              fontSize: '1.2rem',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'background 0.3s'
            }}>
              <span style={{ fontSize: '1.5rem' }}>⏱️</span> 
              <span style={{ fontWeight: 'bold' }}>{timeLeft}s</span>
            </div>
            
            <div style={{ 
              background: 'rgba(255,255,255,0.2)',
              padding: '0.5rem 1rem',
              borderRadius: '50px',
              fontSize: '1.2rem',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span style={{ fontSize: '1.5rem' }}>⭐</span> 
              <span style={{ fontWeight: 'bold' }}>{score}</span>
            </div>
          </div>
          
          <motion.div 
            key={`${currentMode}-${currentQuestionIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            style={{ 
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'center', 
              background: 'rgba(255,255,255,0.9)', 
              borderRadius: '20px', 
              padding: '3rem', 
              backdropFilter: 'blur(10px)',
              textAlign: 'center', 
              color: '#2d3436',
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
            }}
          >
            {currentMode === 0 && (
              <>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  style={{ 
                    fontSize: '1.5rem', 
                    marginBottom: '2rem',
                    fontWeight: 'bold',
                    color: currentCountryColor
                  }}
                >
                  {gameModes[currentMode].question}
                </motion.p>
                
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'center',
                    marginBottom: '2rem'
                  }}
                >
                  <div style={{
                    width: '180px',
                    height: '120px',
                    background: 'white',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
                    border: `4px solid ${currentCountryColor}`
                  }}>
                    <img 
                      src={`https://flagsapi.com/${currentCountry.code}/shiny/64.png`} 
                      alt={`${currentCountry.name} flag`}
                      style={{ height: '80px' }}
                    />
                  </div>
                </motion.div>
              </>
            )}
            
            {currentMode === 1 && (
              <div style={{ margin: '2rem 0' }}>
                <motion.h2 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  style={{ 
                    fontSize: '2rem', 
                    marginBottom: '1rem',
                    fontWeight: 'bold',
                    color: currentCountryColor
                  }}
                >
                  {gameModes[currentMode].question}
                </motion.h2>
                
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 'bold',
                    margin: '1.5rem 0',
                    textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  {currentCountry.name}
                </motion.div>
              </div>
            )}
            
            {currentMode === 2 && (
              <div style={{ margin: '2rem 0' }}>
                <motion.h2 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  style={{ 
                    fontSize: '2rem', 
                    marginBottom: '1rem',
                    fontWeight: 'bold',
                    color: currentCountryColor
                  }}
                >
                  {gameModes[currentMode].question}
                </motion.h2>
                
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  style={{
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    margin: '1.5rem 0',
                    textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  {currentCountry.landmarks[0]}
                </motion.div>
              </div>
            )}
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '1.5rem',
              marginTop: '2rem'
            }}>
              {options.map((option, index) => (
                <motion.button
                  key={option}
                  onClick={() => checkAnswer(option)}
                  disabled={isAnswered}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  whileHover={{ 
                    scale: isAnswered ? 1 : 1.05,
                    boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
                  }}
                  whileTap={{ scale: isAnswered ? 1 : 0.95 }}
                  style={{
                    padding: '1.5rem',
                    background: getButtonColor(option),
                    border: 'none', 
                    borderRadius: '15px', 
                    color: 'white',
                    fontSize: '1.2rem', 
                    cursor: isAnswered ? 'default' : 'pointer', 
                    fontWeight: 'bold',
                    opacity: isAnswered && option !== correctAnswer && option !== selectedAnswer ? 0.6 : 1,
                    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                    minHeight: '80px'
                  }}
                >
                  {option}
                </motion.button>
              ))}
            </div>
            
            <div style={{ height: '60px', marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AnimatePresence>
                {isAnswered && (
                  <motion.p
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{
                      background: feedback.correct ? '#2ecc71' : '#ff7675',
                      color: 'white', 
                      padding: '1rem 2rem', 
                      borderRadius: '50px',
                      display: 'inline-block',
                      fontWeight: 'bold',
                      fontSize: '1.2rem',
                      boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
                    }}
                  >
                    {feedback.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
          
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            width: '100%', 
            marginTop: 'auto',
            padding: '1.5rem 0'
          }}>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGameStarted(false)}
              style={{
                padding: '0.8rem 1.5rem', 
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)', 
                borderRadius: '50px',
                color: 'white', 
                fontSize: '1rem', 
                cursor: 'pointer',
                backdropFilter: 'blur(5px)',
                fontWeight: 'bold'
              }}
            >
              Change Mode
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}