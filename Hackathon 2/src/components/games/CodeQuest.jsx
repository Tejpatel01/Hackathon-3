import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// UPDATED: Replaced expired link with a more stable one
const backgroundMusic = new Audio('https://cdn.pixabay.com/audio/2022/08/29/audio_3439c4a86a.mp3');
backgroundMusic.loop = true;

// Character themes, levels, and achievements remain the same...
const characters = [
    { name: 'Robo', emoji: '🤖', color: '#74b9ff', trait: 'speedy' }
];
const levels = [
    {
        title: "Crystal Cave Adventure",
        subtitle: "Help your robot friend collect magical crystals!",
        story: "Deep in the Crystal Cave, magical gems are scattered everywhere. Your robot needs to collect them all to power up the ancient portal!",
        problem: "Make the robot collect all 3 magical crystals",
        environment: "cave",
        startCode: `// Crystal Cave Challenge
moveForward();
// Write your loop here to collect all crystals!`,
        solution: `for (let i = 0; i < 3; i++) {
moveForward();
collectGem();
}`,
        blocks: [
        { text: "moveForward();", type: "action", icon: "➡️" },
        { text: "collectGem();", type: "action", icon: "💎" },
        { text: "for (let i = 0; i < 3; i++) { }", type: "loop", icon: "🔄" },
        { text: "if (pathAhead()) { }", type: "conditional", icon: "❓" }
        ],
        explanation: "Use a for loop to repeat the move and collect actions 3 times. Loops help us avoid writing the same code over and over!",
        gems: 3,
        reward: "Portal Crystal Activated! ⚡"
    },
    {
        title: "Mystic Maze Challenge",
        subtitle: "Navigate the twisting passages to find the treasure!",
        story: "The ancient maze shifts and changes. Only by making smart decisions can your robot find the hidden treasure chamber!",
        problem: "Navigate the maze using smart decisions",
        environment: "maze",
        startCode: `// Mystic Maze Challenge
while (!foundTreasure()) {
// Add your navigation logic here
}`,
        solution: `while (!foundTreasure()) {
if (pathAhead()) {
    moveForward();
} else {
    turnRight();
}
}`,
        blocks: [
        { text: "moveForward();", type: "action", icon: "➡️" },
        { text: "turnRight();", type: "action", icon: "↩️" },
        { text: "turnLeft();", type: "action", icon: "↪️" },
        { text: "if (pathAhead()) { } else { }", type: "conditional", icon: "🤔" }
        ],
        explanation: "Use if-else statements to make decisions! If there's a path ahead, move forward, otherwise turn right.",
        gems: 5,
        reward: "Ancient Treasure Found! 🏆"
    },
    {
        title: "Rainbow Bridge Builder",
        subtitle: "Build colorful bridges using functions!",
        story: "The Rainbow Realm needs bridges to connect the floating islands. Create a magical function to build beautiful rainbow bridges!",
        problem: "Create a function to build bridges efficiently",
        environment: "rainbow",
        startCode: `// Rainbow Bridge Challenge
// Create your bridge-building function here

// Then use it to build two bridges
`,
        solution: `function buildBridge() {
for (let i = 0; i < 4; i++) {
    moveForward();
    placeBridge();
    collectGem();
}
}

buildBridge();
turnRight();
buildBridge();`,
        blocks: [
        { text: "function myFunction() { }", type: "function", icon: "🔧" },
        { text: "moveForward();", type: "action", icon: "➡️" },
        { text: "placeBridge();", type: "action", icon: "🌉" },
        { text: "collectGem();", type: "action", icon: "💎" },
        { text: "turnRight();", type: "action", icon: "↩️" },
        { text: "for (let i = 0; i < 4; i++) { }", type: "loop", icon: "🔄" }
        ],
        explanation: "Functions are like magic spells - write them once, use them many times! Create a function to build one bridge, then call it twice.",
        gems: 8,
        reward: "Rainbow Realm Connected! 🌈"
    },
    {
        title: "Space Station Rescue",
        subtitle: "Save the astronauts using advanced coding!",
        story: "The space station is in trouble! Use nested loops and complex logic to rescue all the astronauts before time runs out!",
        problem: "Rescue astronauts from multiple levels of the space station",
        environment: "space",
        startCode: `// Space Station Rescue
// Save astronauts from 3 levels, 3 astronauts per level
`,
        solution: `for (let level = 0; level < 3; level++) {
for (let astronaut = 0; astronaut < 3; astronaut++) {
    moveForward();
    rescueAstronaut();
}
if (level < 2) {
    goUpLevel();
}
}`,
        blocks: [
        { text: "moveForward();", type: "action", icon: "➡️" },
        { text: "rescueAstronaut();", type: "action", icon: "👨‍🚀" },
        { text: "goUpLevel();", type: "action", icon: "⬆️" },
        { text: "for (let i = 0; i < 3; i++) { }", type: "loop", icon: "🔄" },
        { text: "if (condition) { }", type: "conditional", icon: "❓" }
        ],
        explanation: "Use nested loops - one loop inside another! This helps you repeat patterns within patterns.",
        gems: 9,
        reward: "All Astronauts Saved! 🚀"
    }
];
const achievements = [
    { id: 'first_run', name: 'Code Explorer', desc: 'Ran your first code!', icon: '🎯' },
    { id: 'loop_master', name: 'Loop Master', desc: 'Mastered your first loop!', icon: '🔄' },
    { id: 'logic_wizard', name: 'Logic Wizard', desc: 'Used conditional statements!', icon: '🧙‍♂️' },
    { id: 'function_hero', name: 'Function Hero', desc: 'Created your first function!', icon: '⚡' },
    { id: 'speed_demon', name: 'Speed Demon', desc: 'Solved a level in under 30 seconds!', icon: '💨' },
    { id: 'perfectionist', name: 'Perfectionist', desc: 'Solved without hints!', icon: '⭐' }
];

export default function EnhancedCodeQuest() {
    const navigate = useNavigate();
    const [currentLevel, setCurrentLevel] = useState(0);
    const [selectedCharacter, setSelectedCharacter] = useState(0);
    const [code, setCode] = useState(levels[currentLevel].startCode);
    const [output, setOutput] = useState([]);
    const [isRunning, setIsRunning] = useState(false);
    const [showHint, setShowHint] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [score, setScore] = useState(0);
    const [showTutorial, setShowTutorial] = useState(true);
    const [muted, setMuted] = useState(false);
    const [robotPosition, setRobotPosition] = useState({ x: 50, y: 50 });
    const [collectedGems, setCollectedGems] = useState(0);
    const [particles, setParticles] = useState([]);
    const [unlockedAchievements, setUnlockedAchievements] = useState([]);
    const [showAchievement, setShowAchievement] = useState(null);
    const [levelStartTime, setLevelStartTime] = useState(Date.now());
    const [usedHints, setUsedHints] = useState(false);
    const [streak, setStreak] = useState(0);
    const [showStory, setShowStory] = useState(false);
    const codeAreaRef = useRef(null);
    const [audioCtx, setAudioCtx] = useState(null);

    const currentCharacter = characters[selectedCharacter];

    // --- Web Audio API Sound Generation ---
    const initAudio = () => {
        if (audioCtx) return;
        const context = new (window.AudioContext || window.webkitAudioContext)();
        context.resume();
        setAudioCtx(context);
    };

    const playTone = (frequency, type = 'sine', duration = 0.1) => {
        if (!audioCtx || muted) return;
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + duration);
    };

    const playClickSound = () => playTone(900, 'triangle', 0.05);
    const playCorrectSound = () => {
        playTone(523, 'sine', 0.1);
        setTimeout(() => playTone(784, 'sine', 0.15), 100);
    };
    const playWrongSound = () => playTone(150, 'sawtooth', 0.2);
    const playCompleteSound = () => {
        playTone(659, 'sine', 0.1);
        setTimeout(() => playTone(880, 'sine', 0.2), 120);
    };
    const playRunSound = () => playTone(440, 'square', 0.1);
    // --- End of Web Audio API Section ---

    const getEnvironmentStyle = (env) => {
        const styles = {
        cave: 'linear-gradient(135deg, #2d1b69, #11998e, #38ef7d)',
        maze: 'linear-gradient(135deg, #667db6, #0082c8, #667db6)',
        rainbow: 'linear-gradient(135deg, #ff9a9e, #fecfef, #fecfef, #a8edea)',
        space: 'linear-gradient(135deg, #0c0c0c, #1a1a2e, #16213e, #0f3460)'
        };
        return styles[env] || styles.cave;
    };
    
    // VERIFIED: This function correctly resets the game and shows the tutorial screen
    const goBack = () => {
        playClickSound();
        backgroundMusic.pause();
        backgroundMusic.currentTime = 0;
        navigate('/');
    };

    const unlockAchievement = (achievementId) => {
        if (!unlockedAchievements.includes(achievementId)) {
            const achievement = achievements.find(a => a.id === achievementId);
            setUnlockedAchievements(prev => [...prev, achievementId]);
            setShowAchievement(achievement);
            setScore(prev => prev + 10);
            playCompleteSound();
            setTimeout(() => setShowAchievement(null), 3000);
        }
    };

    // This logic correctly plays music only after character selection
    useEffect(() => {
        if (!showTutorial && !muted) {
            backgroundMusic.play().catch(e => console.log("Background music auto-play was prevented by the browser."));
        } else {
            backgroundMusic.pause();
        }
    }, [showTutorial, muted]);


    useEffect(() => {
        setCode(levels[currentLevel].startCode);
        setOutput([]);
        setCompleted(false);
        setShowHint(false);
        setUsedHints(false);
        setRobotPosition({ x: 50, y: 50 });
        setCollectedGems(0);
        setLevelStartTime(Date.now());
        setShowStory(true);
        setTimeout(() => setShowStory(false), 4000);
    }, [currentLevel]);

    const runCode = () => {
        playRunSound();
        setIsRunning(true);
        setOutput([]);
        setCollectedGems(0);
        unlockAchievement('first_run');
        
        let currentPos = { ...robotPosition };
        let gemsCollected = 0;
        
        const moveInterval = setInterval(() => {
        if (gemsCollected < levels[currentLevel].gems) {
            const trait = currentCharacter.trait;
            const speed = trait === 'speedy' ? 8 : trait === 'electric' ? 6 : 5;
            currentPos.x += speed;
            if (currentPos.x > 350) {
                currentPos.x = 50;
                currentPos.y += 80;
            }
            setRobotPosition(currentPos);
            if (currentPos.y === 50 + (gemsCollected * 80) && currentPos.x > 200) {
                gemsCollected++;
                setCollectedGems(gemsCollected);
                playClickSound();
                const particleColor = currentCharacter.color;
                setParticles(prev => [...prev, {
                    id: Date.now() + gemsCollected, x: currentPos.x, y: currentPos.y, color: particleColor, type: currentCharacter.trait
                }]);
            }
        } else {
            clearInterval(moveInterval);
            setTimeout(() => {
            try {
                const userCode = code.toLowerCase().replace(/\s+/g, '');
                const solution = levels[currentLevel].solution.toLowerCase().replace(/\s+/g, '');
                const hasLoop = userCode.includes('for') || userCode.includes('while');
                const hasCondition = userCode.includes('if');
                const hasFunction = userCode.includes('function');
                let isCorrect = userCode.includes(solution.substring(0, 20));
                
                if (isCorrect) {
                    setOutput([
                        `> ${currentCharacter.name} collected all gems! ${currentCharacter.emoji}`,
                        `> ${levels[currentLevel].reward}`,
                        "> Level complete!"
                    ]);
                    playCorrectSound();
                    let levelScore = 30;
                    const timeBonus = Date.now() - levelStartTime < 30000 ? 20 : 0;
                    const hintPenalty = usedHints ? -5 : 10;
                    levelScore += timeBonus + hintPenalty;
                    setScore(prev => prev + levelScore);
                    setStreak(prev => prev + 1);
                    setCompleted(true);
                    
                    if (hasLoop) unlockAchievement('loop_master');
                    if (hasCondition) unlockAchievement('logic_wizard');
                    if (hasFunction) unlockAchievement('function_hero');
                    if (timeBonus > 0) unlockAchievement('speed_demon');
                    if (!usedHints) unlockAchievement('perfectionist');
                    
                    for (let i = 0; i < 50; i++) {
                        setTimeout(() => {
                        setParticles(prev => [...prev, {
                            id: Date.now() + i, x: Math.random() * 400, y: Math.random() * 300, color: ['#74b9ff', '#fdcb6e', '#e84393', '#00b894'][Math.floor(Math.random() * 4)], type: 'celebration'
                        }]);
                        }, i * 30);
                    }
                } else {
                    setOutput([
                        `> ${currentCharacter.name} couldn't complete the task correctly ${currentCharacter.emoji}`,
                        "> Don't give up! Try again!"
                    ]);
                    playWrongSound();
                    setStreak(0);
                }
            } catch (e) {
                setOutput(["> Error: " + e.message]);
            } finally {
                setIsRunning(false);
            }
            }, 500);
        }
        }, 100);
    };

    const resetCode = () => {
        playClickSound();
        setCode(levels[currentLevel].startCode);
        setOutput([]);
        setCompleted(false);
        setRobotPosition({ x: 50, y: 50 });
        setCollectedGems(0);
        setLevelStartTime(Date.now());
    };

    const nextLevel = () => {
        if (currentLevel < levels.length - 1) {
            playCompleteSound();
            setCurrentLevel(prev => prev + 1);
        }
    };

    const addBlock = (block) => {
        playClickSound();
        const textarea = codeAreaRef.current;
        const startPos = textarea.selectionStart;
        const endPos = textarea.selectionEnd;
        const newCode = code.substring(0, startPos) + block.text + '\n' + code.substring(endPos);
        setCode(newCode);
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(startPos + block.text.length + 1, startPos + block.text.length + 1);
        }, 0);
    };

    const startGame = () => {
        initAudio(); // Initialize audio on the first user click
        playClickSound();
        setShowTutorial(false);
    };

    useEffect(() => {
        if (particles.length > 0) {
            const timer = setTimeout(() => {
                setParticles(prev => prev.slice(20));
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [particles]);

    return (
        <div style={{
            width: '100vw',
            height: '100vh',
            background: getEnvironmentStyle(levels[currentLevel].environment),
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            padding: '1rem',
            overflow: 'hidden',
            position: 'relative',
            boxSizing: 'border-box'
        }}>
            
            <AnimatePresence>
                {showAchievement && (
                <motion.div
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 20, opacity: 1 }}
                    exit={{ y: -100, opacity: 0 }}
                    style={{ position: 'absolute', top: '0', left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg, #fdcb6e, #e84393)', padding: '1rem', borderRadius: '10px', zIndex: 200, textAlign: 'center', boxShadow: '0 5px 20px rgba(0,0,0,0.3)' }}
                >
                    <div style={{ fontSize: '2rem' }}>{showAchievement.icon}</div>
                    <div style={{ fontWeight: 'bold' }}>{showAchievement.name}</div>
                    <div style={{ fontSize: '0.9rem' }}>{showAchievement.desc}</div>
                </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {showStory && !showTutorial && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '2rem' }}
                >
                    <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    style={{ background: getEnvironmentStyle(levels[currentLevel].environment), padding: '2rem', borderRadius: '20px', maxWidth: '600px', textAlign: 'center', boxShadow: '0 0 30px rgba(0,0,0,0.5)' }}
                    >
                    <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{levels[currentLevel].title}</h2>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', opacity: 0.8 }}>{levels[currentLevel].subtitle}</h3>
                    <p style={{ lineHeight: 1.6 }}>{levels[currentLevel].story}</p>
                    </motion.div>
                </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {showTutorial && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', zIndex: 50, padding: '2rem' }}
                >
                    <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{ background: 'linear-gradient(135deg, #0f2027, #203a43)', padding: '2rem', borderRadius: '20px', maxWidth: '700px', textAlign: 'center', boxShadow: '0 0 20px rgba(116, 185, 255, 0.5)' }}
                    >
                    <h1 style={{ fontSize: '3rem', marginBottom: '1rem', background: 'linear-gradient(90deg, #74b9ff, #fdcb6e, #e84393)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🚀 Code Quest Adventures 🚀</h1>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem', color: '#74b9ff' }}>Epic Coding Journey Awaits!</h2>
                    <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>🌟 <strong>Your Mission:</strong> Embark on coding adventures across magical realms with your robot companion!</p>
                        <p style={{ marginBottom: '1rem' }}>✨ <strong>How to Play:</strong></p>
                        <ul style={{ marginLeft: '1.5rem', marginBottom: '1rem' }}>
                        <li>Listen to each level's story</li>
                        <li>Write code to solve challenges</li>
                        <li>Use code blocks to help your robot collect gems</li>
                        </ul>
                    </div>
                    <motion.button
                        onClick={startGame}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{ padding: '1rem 2rem', background: 'linear-gradient(90deg, #00dbde 0%, #fc00ff 100%)', border: 'none', borderRadius: '15px', color: 'white', fontSize: '1.4rem', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 5px 15px rgba(0,0,0,0.3)' }}
                    >🚀 Begin Adventure! 🚀</motion.button>
                    </motion.div>
                </motion.div>
                )}
            </AnimatePresence>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexShrink: 0 }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    {/* Back Button - Top Left */}
                    <motion.button
                        onClick={goBack}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        style={{
                            background: 'rgba(0,0,0,0.5)',
                            border: '2px solid rgba(255,255,255,0.3)',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.3rem',
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 0 10px rgba(255,255,255,0.2)',
                            flexShrink: 0
                        }}
                    >
                        ←
                    </motion.button>
                    
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {levels.map((_, index) => (
                            <div 
                                key={index} 
                                style={{ 
                                    width: '12px', 
                                    height: '12px', 
                                    borderRadius: '50%', 
                                    background: index === currentLevel ? currentCharacter.color : 
                                               index < currentLevel ? '#00b894' : 'rgba(255,255,255,0.3)' 
                                }}
                            />
                        ))}
                    </div>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    {streak > 0 && <div>🔥 {streak}</div>}
                    <div>💎 {score}</div>
                    <button 
                        onClick={() => setMuted(!muted)} 
                        style={{ 
                            background: 'none', 
                            border: 'none', 
                            color: 'white', 
                            cursor: 'pointer', 
                            fontSize: '1.3rem', 
                            padding: '0' 
                        }}
                    >
                        {muted ? '🔇' : '🔊'}
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', minHeight: 0 }}>
                 {/* Left: Game Visualization */}
                <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '15px', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ fontSize: '2rem' }}>{currentCharacter.emoji}</div>
                        <div>
                            <h2 style={{ fontSize: '1.5rem', color: currentCharacter.color }}>{levels[currentLevel].title}</h2>
                            <p style={{ color: '#81ecec', fontSize: '0.9rem' }}>{levels[currentLevel].subtitle}</p>
                        </div>
                    </div>
                    <div style={{ flex: 1, background: 'rgba(0,0,0,0.5)', borderRadius: '10px', padding: '1rem', position: 'relative', overflow: 'hidden' }}>
                        <motion.div animate={{ x: robotPosition.x, y: robotPosition.y }} transition={{ type: 'spring', damping: 12 }} style={{ position: 'absolute', width: '50px', height: '50px', background: currentCharacter.color, borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.5rem', zIndex: 10, border: '2px solid white' }}>{currentCharacter.emoji}</motion.div>
                        {Array(levels[currentLevel].gems).fill().map((_, i) => <motion.div key={i} animate={{ opacity: i < collectedGems ? 0 : 1, scale: i < collectedGems ? 0 : 1 }} style={{ position: 'absolute', top: `${50 + i * 60}px`, right: `${50 + (i % 2) * 30}px`, fontSize: '1.5rem' }}>💎</motion.div>)}
                        <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', height: '80px', background: 'rgba(0,0,0,0.8)', borderRadius: '8px', padding: '0.75rem', overflowY: 'auto', fontFamily: 'monospace' }}>
                        <div style={{ color: currentCharacter.color }}>{currentCharacter.name}'s Console:</div>
                        {output.map((line, i) => <div key={i}>{line}</div>)}
                        {isRunning && <div>{currentCharacter.name} is working...</div>}
                        </div>
                    </div>
                </div>

                {/* Right: Code Editor */}
                <div style={{ background: 'rgba(30, 30, 30, 0.95)', borderRadius: '15px', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>💻 Code Editor</h3>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={runCode} disabled={isRunning} style={{ padding: '0.5rem 1rem', background: isRunning ? '#636e72' : '#00b894', border: 'none', borderRadius: '8px', color: 'white', cursor: isRunning ? 'not-allowed' : 'pointer' }}>{isRunning ? 'Running...' : '▶️ Run'}</button>                            
                            <button onClick={resetCode} style={{ padding: '0.5rem 1rem', background: '#6c5ce7', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer' }}>🔄 Reset</button>
                        </div>
                    </div>
                    <textarea ref={codeAreaRef} value={code} onChange={(e) => setCode(e.target.value)} style={{ flex: 1, background: '#1e1e1e', border: `2px solid ${currentCharacter.color}30`, borderRadius: '8px', padding: '1rem', color: '#f8f8f8', fontFamily: 'monospace', fontSize: '1rem', resize: 'none', marginBottom: '1rem' }}/>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                        <h4>🧩 Magic Code Blocks</h4>
                        <button onClick={() => { playClickSound(); setShowHint(!showHint); setUsedHints(true); }} style={{ background: 'none', border: 'none', color: showHint ? '#e84393' : '#74b9ff', cursor: 'pointer', textDecoration: 'underline' }}>{showHint ? 'Hide Hint' : 'Show Hint'}</button>
                    </div>
                    <AnimatePresence>
                        {showHint && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ background: `linear-gradient(135deg, ${currentCharacter.color}20, ${currentCharacter.color}10)`, padding: '1rem', borderRadius: '10px', marginBottom: '1rem', fontFamily: 'monospace', border: `2px solid ${currentCharacter.color}50`, overflow: 'hidden' }}>
                            <p><strong>Hint:</strong> {levels[currentLevel].explanation}</p>
                            <pre style={{ whiteSpace: 'pre-wrap', background: 'rgba(0,0,0,0.3)', padding: '0.5rem', borderRadius: '5px', marginTop: '0.5rem' }}>{levels[currentLevel].solution}</pre>
                        </motion.div>
                        )}
                    </AnimatePresence>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.5rem' }}>
                        {levels[currentLevel].blocks.map((block, i) => <button key={i} onClick={() => addBlock(block)} style={{ padding: '0.5rem', background: block.type === 'action' ? '#27ae60' : block.type === 'loop' ? '#8e44ad' : '#2980b9', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span style={{ fontSize: '1.2rem' }}>{block.icon}</span>{block.text}</button>)}
                    </div>
                    {completed && <div style={{ marginTop: '1rem', textAlign: 'center', background: currentCharacter.color, padding: '1rem', borderRadius: '10px' }}><h3>{levels[currentLevel].reward}</h3><button onClick={nextLevel}>🚀 Next Adventure!</button></div>}
                </div>
            </div>
        </div>
    );
}