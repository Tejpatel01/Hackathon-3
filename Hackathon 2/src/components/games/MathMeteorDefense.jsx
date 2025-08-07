import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MathMeteorDefense() {
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentProblem, setCurrentProblem] = useState(generateProblem());
  const [answer, setAnswer] = useState('');
  const [meteors, setMeteors] = useState([]);
  const [trailParticles, setTrailParticles] = useState([]);
  const [gameActive, setGameActive] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [explodingMeteors, setExplodingMeteors] = useState([]);
  const gameAreaRef = useRef(null);

  // NEW: State to track the current level
  const [level, setLevel] = useState(1);

  const [isGameOverSequenceActive, setIsGameOverSequenceActive] = useState(false);
  const [impactMeteors, setImpactMeteors] = useState([]);
  const [isEarthDestroyed, setIsEarthDestroyed] = useState(false);
  
  const [laserTarget, setLaserTarget] = useState(null);

  function generateProblem() {
    const operations = ['+', '-', '*'];
    const op = operations[Math.floor(Math.random() * operations.length)];
    let a = Math.floor(Math.random() * 10) + 1;
    let b = Math.floor(Math.random() * 10) + 1;

    if (op === '-') {
      if (b > a) [a, b] = [b, a];
      if (a === b) a++;
    }

    return { a, b, op, answer: eval(`${a} ${op} ${b}`) };
  }

  function startGame() {
    setScore(0);
    setLives(3);
    setGameActive(true);
    setShowInstructions(false);
    setMeteors([]);
    setTrailParticles([]);
    setIsGameOverSequenceActive(false);
    setImpactMeteors([]);
    setIsEarthDestroyed(false);
    setLevel(1); // NEW: Reset level to 1
    spawnMeteor(); // Spawn the first meteor
  }

  // CHANGED: This function now only spawns ONE meteor and does NOT loop.
  function spawnMeteor() {
    const startX = Math.random() * 800;
    const newMeteor = {
      id: Date.now(),
      x: startX,
      y: -50,
      targetX: gameAreaRef.current ? gameAreaRef.current.offsetWidth * (0.85 + Math.random() * 0.1) : 700,
      size: 40 + Math.random() * 10,
    };
    setMeteors(prev => [...prev, newMeteor]);
  }

  // NEW: This useEffect hook handles leveling up and spawning new meteors.
  useEffect(() => {
    if (!gameActive) return;

    // A new level for every 10 points (one correct answer). You can change 10 to a higher number.
    const newLevel = Math.floor(score / 10) + 1;
    
    if (newLevel > level) {
      setLevel(newLevel);
      spawnMeteor(); // Spawn a new meteor for the new level!
    }
  }, [score, level, gameActive]);


  useEffect(() => {
    if (!gameActive) return;

    const moveInterval = setInterval(() => {
      setMeteors(prevMeteors =>
        prevMeteors.map(m => {
          const angle = Math.atan2(240 - m.y, m.targetX - m.x);
          const speed = 2.0;
          const newX = m.x + Math.cos(angle) * speed;
          const newY = m.y + Math.sin(angle) * speed;

          setTrailParticles(prev => [
            ...prev,
            { id: Math.random(), x: m.x, y: m.y, size: Math.random() * 5 + 2 }
          ]);

          return { ...m, x: newX, y: newY };
        }).filter(m => {
          if (m.y > 240) {
            handleMeteorHitGround(m.id);
            return false;
          }
          return true;
        })
      );
    }, 16);

    return () => clearInterval(moveInterval);
  }, [gameActive]);

  function handleMeteorHitGround(id) {
    if (meteors.some(m => m.id === id)) {
      setLives(l => l > 0 ? l - 1 : 0);
      const meteor = meteors.find(m => m.id === id);
      setExplodingMeteors(prev => [...prev, { ...meteor, id: `explode-${id}`, y: 240, x: meteor.targetX }]);
      setMeteors(prev => prev.filter(m => m.id !== id));
    }
  }

  function checkAnswer() {
    if (parseInt(answer) === currentProblem.answer) {
      setScore(s => s + 10);
      shootMeteor(meteors[0]?.id, true);
    } else {
      setLives(l => l > 0 ? l - 1 : 0);
    }
    setAnswer('');
    setCurrentProblem(generateProblem());
  }

  function handleKeyPress(e) {
    if (e.key === 'Enter') checkAnswer();
  }

  useEffect(() => {
    if (lives <= 0 && gameActive) {
      setGameActive(false);
      setIsGameOverSequenceActive(true);
      setMeteors([]);

      const createImpact = (delay, id) => {
        setTimeout(() => {
          setImpactMeteors(prev => [...prev, { id }]);
        }, delay);
      };
      createImpact(200, 1);
      createImpact(600, 2);
      createImpact(1000, 3);

      setTimeout(() => {
        setIsEarthDestroyed(true);
      }, 1500);

      setTimeout(() => {
        setIsGameOverSequenceActive(false);
      }, 3000);
    }
  }, [lives, gameActive]);

  function shootMeteor(id, fromLaser = false) {
    const meteor = meteors.find(m => m.id === id);
    if (!meteor) return;

    if (fromLaser) {
      setLaserTarget({ x: meteor.x, y: meteor.y });
      setTimeout(() => setLaserTarget(null), 150);
    }

    setExplodingMeteors(prev => [...prev, { ...meteor, id: `explode-${id}` }]);
    setMeteors(prev => prev.filter(m => m.id !== id));
    setScore(s => s + (fromLaser ? 10 : 5));

    setTimeout(() => {
      setExplodingMeteors(prev => prev.filter(m => m.id !== `explode-${id}`));
    }, 500);
  }

  const stars = Array.from({ length: 100 }).map((_, i) => ({ id: i, top: Math.random() * 100, left: Math.random() * 100, size: Math.random() * 3, opacity: 0.2 + Math.random() * 0.8, animationDuration: 5 + Math.random() * 10 }));

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100vh',
      background: 'linear-gradient(to bottom, #000428, #004e92)',
      overflow: 'hidden', color: 'white', fontFamily: 'sans-serif'
    }}>
      {stars.map(star => (
        <motion.div key={star.id} initial={{ opacity: star.opacity }} animate={{ opacity: [star.opacity, star.opacity * 0.5, star.opacity] }} transition={{ duration: star.animationDuration, repeat: Infinity, ease: "easeInOut" }} style={{ position: 'absolute', top: `${star.top}%`, left: `${star.left}%`, width: `${star.size}px`, height: `${star.size}px`, background: 'white', borderRadius: '50%' }} />
      ))}

      <div style={{
        position: 'relative', width: '100%', height: '100%',
        padding: '2rem', display: 'flex', flexDirection: 'column',
        alignItems: 'center'
      }}>
        <button onClick={() => window.location.href = '/'} style={{ position: 'absolute', top: '1rem', left: '1rem', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '10px', color: 'white', cursor: 'pointer', zIndex: 100 }}>
          ← Back
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '800px', marginBottom: '2rem', zIndex: 100 }}>
          <div style={{ fontSize: '1.5rem', color: '#4ECDC4' }}>Score: {score}</div>
          {/* Display the current level */}
          <div style={{ fontSize: '1.5rem', color: '#FFD700' }}>Level: {level}</div>
          <div style={{ fontSize: '1.5rem', color: '#FF6B6B' }}>Lives: {Array(lives > 0 ? lives : 0).fill('❤️').join(' ')}</div>
        </div>

        {showInstructions && (
          <motion.div
            style={{
              position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              background: 'rgba(0,0,0,0.7)', padding: '2rem', borderRadius: '20px',
              textAlign: 'center', backdropFilter: 'blur(10px)', maxWidth: '600px', zIndex: 200
            }}
          >
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>How to Play</h2>
            <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
              <p style={{ margin: '1rem 0' }}>🚀 <strong>Objective:</strong> Protect Earth from incoming meteors!</p>
              <p style={{ margin: '1rem 0' }}>🔢 <strong>Gameplay:</strong> Solve the math problem to shoot down the meteor.</p>
              <p style={{ margin: '1rem 0' }}>💥 <strong>Level Up:</strong> A new meteor appears after each correct answer.</p>
              <p style={{ margin: '1rem 0' }}>❤️ <strong>Lives:</strong> You lose a life if a meteor hits the ground or if you answer incorrectly.</p>
            </div>
            <motion.button onClick={startGame} whileHover={{ scale: 1.05 }} style={{ padding: '1rem 2rem', background: 'linear-gradient(90deg, #00dbde 0%, #fc00ff 100%)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}>
              Start Game
            </motion.button>
          </motion.div>
        )}

        {(!gameActive && !showInstructions && !isGameOverSequenceActive) && (
          <motion.div
            style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'rgba(0,0,0,0.7)', padding: '2rem', borderRadius: '20px', textAlign: 'center', backdropFilter: 'blur(10px)', zIndex: 100 }}
          >
            <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
              {isEarthDestroyed ? 'Earth Has Been Destroyed!' : 'Game Over'}
            </h2>
            <p style={{ marginBottom: '2rem' }}>Final Score: {score}</p>
            <p style={{ marginBottom: '2rem' }}>You Reached Level: {level}</p>
            <motion.button onClick={startGame} whileHover={{ scale: 1.05 }} style={{ padding: '1rem 2rem', background: 'linear-gradient(90deg, #00dbde 0%, #fc00ff 100%)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}>
              Play Again
            </motion.button>
          </motion.div>
        )}

        {(gameActive || isGameOverSequenceActive) && (
          <>
            <div ref={gameAreaRef} style={{
              position: 'relative', width: '100%', maxWidth: '800px',
              height: '300px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.1)', marginBottom: '2rem', overflow: 'hidden'
            }}>

              {!isEarthDestroyed && (
                <motion.div style={{ position: 'absolute', right: '20px', bottom: '0', width: '100px', height: '100px', background: 'radial-gradient(circle at 30% 30%, #1e88e5, #0d47a1)', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '1.5rem', fontWeight: 'bold', boxShadow: '0 0 20px rgba(30, 136, 229, 0.7)', zIndex: 10 }}>
                  🌎
                </motion.div>
              )}
              
              <div style={{
                position: 'absolute',
                bottom: -15,
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: '50px',
                zIndex: 11
              }}>
                🔫
              </div>
              
              {laserTarget && gameAreaRef.current && (
                <motion.div
                    style={{
                        position: 'absolute',
                        bottom: 10,
                        left: `${gameAreaRef.current.offsetWidth / 2}px`,
                        height: '3px',
                        background: 'linear-gradient(to top, #00dbde, #fc00ff)',
                        transformOrigin: 'bottom center',
                        zIndex: 10,
                    }}
                    initial={{ width: 0, rotate: '-90deg' }}
                    animate={{
                        width: Math.sqrt(
                            Math.pow(laserTarget.x - gameAreaRef.current.offsetWidth / 2, 2) +
                            Math.pow(laserTarget.y - 300, 2)
                        ),
                        rotate: (Math.atan2(
                            laserTarget.y - 300,
                            laserTarget.x - gameAreaRef.current.offsetWidth / 2
                        ) * 180 / Math.PI) + 90
                    }}
                    transition={{ duration: 0.1, ease: 'linear' }}
                />
              )}

              <AnimatePresence>
                {isEarthDestroyed && ( <motion.div initial={{ scale: 0, opacity: 1 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 1.5, ease: 'easeOut' }} style={{ position: 'absolute', right: '20px', bottom: '0', width: '100px', height: '100px', background: 'radial-gradient(circle, #ff9800, #ff5722, #b71c1c)', borderRadius: '50%', zIndex: 20 }} /> )}
                {impactMeteors.map(impact => ( <motion.div key={impact.id} initial={{ x: `${Math.random() * 80}%`, y: -50, scale: 0.5 }} animate={{ x: `${85 + Math.random() * 5}%`, y: '220px', scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: 'easeIn' }} style={{ position: 'absolute', top: 0, width: '20px', height: '20px', background: 'radial-gradient(circle, #ff5252, #b71c1c)', borderRadius: '50%', zIndex: 15 }} /> ))}
              </AnimatePresence>

              <AnimatePresence>
                {trailParticles.map(p => (
                  <motion.div key={p.id} initial={{ scale: 1, opacity: 1 }} animate={{ scale: 0, opacity: 0 }} transition={{ duration: 0.5 + Math.random() * 0.5 }} onAnimationComplete={() => setTrailParticles(prev => prev.filter(particle => particle.id !== p.id))} style={{ position: 'absolute', left: p.x, top: p.y, width: p.size, height: p.size, background: ['#ff9800', '#ff5722', '#ffc107'][Math.floor(Math.random() * 3)], borderRadius: '50%', zIndex: 4 }} />
                ))}
              </AnimatePresence>

              <AnimatePresence>
                {meteors.map(meteor => (
                  <motion.div key={meteor.id} onClick={() => shootMeteor(meteor.id)} style={{ position: 'absolute', left: meteor.x, top: meteor.y, fontSize: `${meteor.size}px`, zIndex: 5, cursor: 'pointer', filter: 'drop-shadow(0 0 10px #ff5252)' }}>
                    ☄️
                  </motion.div>
                ))}
              </AnimatePresence>

              <AnimatePresence>
                {explodingMeteors.map(meteor => ( <motion.div key={meteor.id} initial={{ scale: 1, opacity: 1 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 0.5 }} style={{ position: 'absolute', left: `${meteor.x}px`, top: `${meteor.y || 240}px`, width: `${meteor.size}px`, height: `${meteor.size}px`, background: 'radial-gradient(circle, #ff9800, #ff5722)', borderRadius: '50%', zIndex: 15, pointerEvents: 'none' }} /> ))}
              </AnimatePresence>
            </div>

            {gameActive && (
              <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ background: 'rgba(0,0,0,0.5)', padding: '2rem', borderRadius: '20px', width: '100%', maxWidth: '600px', backdropFilter: 'blur(10px)' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', textAlign: 'center' }}>
                  Solve: {currentProblem.a} {currentProblem.op} {currentProblem.b} = ?
                </h3>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <input type="number" value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyPress={handleKeyPress} style={{ flex: 1, padding: '1rem', fontSize: '1.2rem', borderRadius: '10px', border: 'none', background: 'rgba(255,255,255,0.9)', color: 'black' }} autoFocus />
                  <motion.button onClick={checkAnswer} whileHover={{ scale: 1.05 }} style={{ padding: '0 2rem', background: 'linear-gradient(90deg, #00dbde 0%, #fc00ff 100%)', border: 'none', borderRadius: '10px', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}>
                    Fire!
                  </motion.button>
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}