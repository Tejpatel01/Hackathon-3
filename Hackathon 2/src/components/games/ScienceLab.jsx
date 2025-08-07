import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom'; // Added for navigation

// --- Sound Effects ---
const playSound = (url, volume = 0.5) => {
    const sound = new Audio(url);
    sound.volume = volume;
    sound.play().catch(e => console.error("Sound play failed:", e));
};
const backgroundMusic = new Audio('https://assets.mixkit.co/music/preview/mixkit-game-show-idea-288.mp3');
backgroundMusic.loop = true;
backgroundMusic.volume = 0.2;

// --- Expanded Game Data ---
const elements = [
  { id: 1, name: "Water", formula: "H₂O", emoji: "💧", color: "#74b9ff" },
  { id: 2, name: "Oxygen", formula: "O₂", emoji: "🌬️", color: "#ff7675" },
  { id: 3, name: "Hydrogen", formula: "H₂", emoji: "⚛️", color: "#a29bfe" },
  { id: 4, name: "Carbon", formula: "C", emoji: "🪨", color: "#636e72" },
  { id: 5, name: "Sodium", formula: "Na", emoji: "🧂", color: "#fdcb6e" },
  { id: 6, name: "Chlorine", formula: "Cl₂", emoji: "☣️", color: "#55efc4" },
  { id: 9, name: "Nitrogen", formula: "N₂", emoji: "🌫️", color: "#81ecec" },
  { id: 10, name: "Iron", formula: "Fe", emoji: "🛡️", color: "#d63031" },
  { id: 11, name: "Copper", formula: "Cu", emoji: "🔶", color: "#e17055" },
  { id: 12, name: "Sulfur", formula: "S", emoji: "🟨", color: "#ffeaa7" },
  { id: 13, name: "Potassium", formula: "K", emoji: "🍌", color: "#a3e4d7" },
];

const compounds = [
  { id: 7, name: "Salt", formula: "NaCl", emoji: "🧂", color: "#ffffff", funFact: "This is the same stuff you sprinkle on your french fries!" },
  { id: 8, name: "Carbon Dioxide", formula: "CO₂", emoji: "💨", color: "#dfe6e9", funFact: "Plants breathe this in, and we breathe it out!" },
  { id: 15, name: "Ammonia", formula: "NH₃", emoji: "🧴", color: "#a5b1c2", funFact: "Ammonia is a powerful cleaning agent!" },
  { id: 16, name: "Rust", formula: "Fe₂O₃", emoji: "🔩", color: "#d35400", funFact: "Rust is what happens when iron gets wet and meets oxygen." },
  { id: 19, name: "Copper Sulfide", formula: "CuS", emoji: "🔷", color: "#00cec9", funFact: "This creates beautiful dark blue crystals!" },
  { id: 21, name: "Soggy Banana", formula: "K+H₂O", emoji: "🤢", color: "#e17055", funFact: "Potassium reacts with water, but this is just for fun!" },
  { id: 22, name: "Coal", formula: "C+H", emoji: "💎", color: "#2d3436", funFact: "Under pressure, carbon and hydrogen can form diamonds!" },
];

const allItems = [...elements, ...compounds];

const reactions = [
  { reactants: [2, 3], product: 1, description: "Rockets use this reaction for thrust!" },
  { reactants: [5, 6], product: 7, description: "Creates table salt in a bright flash!" },
  { reactants: [4, 2], product: 8, description: "This is what happens when things burn!" },
  { reactants: [3, 9], product: 15, description: "This is the famous Haber process for making fertilizer." },
  { reactants: [10, 2], product: 16, description: "A very slow reaction that we call rusting." },
  { reactants: [11, 12], product: 19, description: "Copper and Sulfur combine to make this crystal." },
  { reactants: [13, 1], product: 21, description: "A silly, soggy result!" },
  { reactants: [4, 3], product: 22, description: "Just for fun! This isn't real chemistry." },
];

const characters = [
    { name: "Chef Chem", emoji: "👨‍🍳", color: "#e17055" },
    { name: "Dr. Astro", emoji: "👩‍🚀", color: "#a29bfe" },
    { name: "Sparky the Robot", emoji: "🤖", color: "#74b9ff" },
    { name: "Farmer Flora", emoji: "👩‍🌾", color: "#55efc4" },
];

const challenges = [
    { character: 0, compoundId: 7, request: "I need Salt (NaCl) for my cosmic pretzels!" },
    { character: 1, compoundId: 1, request: "My rocket boosters need Water (H₂O) to cool down!" },
    { character: 2, compoundId: 8, request: "My sensors detect a need for Carbon Dioxide (CO₂)!" },
    { character: 3, compoundId: 15, request: "My super-veggies need Ammonia (NH₃) to grow strong!" },
    { character: 2, compoundId: 16, request: "My hull is getting rusty! I need to study some Rust (Fe₂O₃)." },
];

export default function ScienceLab() {
    const navigate = useNavigate(); // Hook for navigation
    const [beakerContents, setBeakerContents] = useState([]);
    const [result, setResult] = useState(null);
    const [discovered, setDiscovered] = useState([]);
    const [score, setScore] = useState(100);
    const [activeModal, setActiveModal] = useState('tutorial');
    const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
    const [hintLevel, setHintLevel] = useState(0);
    const beakerRef = useRef(null);
    const gameAreaRef = useRef(null);
    const [finalProduct, setFinalProduct] = useState(null);
    const [panelElements, setPanelElements] = useState(elements);
    
    const [labBackground, setLabBackground] = useState('default');
    const [beakerStyle, setBeakerStyle] = useState('default');
    const [purchasedItems, setPurchasedItems] = useState(['default_bg', 'default_beaker']);

    // Handle back navigation
    const handleBack = () => {
        navigate('/'); // Navigate to home page
    };

    const handleDrop = (event, info, element) => {
        const beakerRect = beakerRef.current.getBoundingClientRect();
        if (info.point.x > beakerRect.left && info.point.x < beakerRect.right && info.point.y > beakerRect.top && info.point.y < beakerRect.bottom) {
            if (beakerContents.length < 2 && !beakerContents.some(item => item.id === element.id)) {
                setBeakerContents(prev => [...prev, element]);
                setPanelElements(prev => prev.filter(item => item.id !== element.id));
                playSound('https://assets.mixkit.co/sfx/preview/mixkit-bubbles-in-water-1173.mp3');
            }
        }
    };

    const mixElements = () => {
        if (beakerContents.length !== 2) return;
        playSound('https://assets.mixkit.co/sfx/preview/mixkit-science-fiction-alarm-1705.mp3');
        
        const selectedIds = beakerContents.map(item => item.id).sort();
        const reaction = reactions.find(r => r.reactants.sort().join(',') === selectedIds.join(','));
        
        const returnElementsToPanel = () => {
            setPanelElements(prev => [...prev, ...beakerContents].sort((a, b) => a.id - b.id));
            setBeakerContents([]);
        };

        if (reaction) {
            const product = allItems.find(item => item.id === reaction.product);
            setFinalProduct(product);
            
            const isNewDiscovery = !discovered.includes(product.id);
            if (isNewDiscovery) {
                setDiscovered(prev => [...prev, product.id]);
                playSound('https://assets.mixkit.co/sfx/preview/mixkit-unlock-game-notification-253.mp3');
            }
            
            if (product.id === challenges[currentChallengeIndex].compoundId) {
                setResult({ success: true, message: `Challenge Complete! You made ${product.name}!`, item: product });
                setScore(prev => prev + 50 + (isNewDiscovery ? 25 : 0));
                playSound('https://assets.mixkit.co/sfx/preview/mixkit-sparkling-success-notification-1859.mp3');
                setTimeout(() => {
                    setCurrentChallengeIndex(prev => (prev + 1) % challenges.length);
                    setResult(null);
                    setHintLevel(0);
                    setFinalProduct(null);
                    setBeakerContents([]);
                    setPanelElements(elements);
                }, 2500);
            } else {
                setResult({ success: false, message: `Interesting! You made ${product.name}, but it's not what was ordered.`, item: product });
                playSound('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3');
                 setTimeout(() => {
                    setResult(null);
                    setFinalProduct(null);
                    returnElementsToPanel();
                }, 2500);
            }
        } else {
            setResult({ success: false, message: "No reaction occurred. Try a different mix!", item: null });
            playSound('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3');
            returnElementsToPanel();
        }
    };
    
    const getHint = () => {
        if (score < 10 && hintLevel === 0) {
            playSound('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3');
            setResult({ success: false, message: "Not enough Science Bux for a hint!", item: null });
            return;
        }
        if (hintLevel === 0) setScore(s => s - 10);
        setHintLevel(h => h + 1);
        playSound('https://assets.mixkit.co/sfx/preview/mixkit-interface-hint-notification-911.mp3');
    };

    return (
        <div ref={gameAreaRef} style={{...styles.mainContainer, ...backgrounds[labBackground]}}>
            <AnimatePresence>
                {activeModal && (
                    <ModalOverlay onClose={() => setActiveModal(null)}>
                        {activeModal === 'tutorial' && <Tutorial onStart={() => setActiveModal(null)} />}
                        {activeModal === 'book' && <DiscoveryBook discoveredItems={discovered.map(id => allItems.find(item => item.id === id))} />}
                        {activeModal === 'shop' && <LabShop score={score} setScore={setScore} purchased={purchasedItems} setPurchased={setPurchasedItems} setBackground={setLabBackground} setBeaker={setBeakerStyle} />}
                    </ModalOverlay>
                )}
            </AnimatePresence>

            <div style={styles.topHud}>
                {/* Back button to navigate home */}
                <button onClick={handleBack} style={styles.backButton}>
                  ← Back to Home
                </button>
                <div style={{display:'flex', gap:'0.5rem'}}>
                  <button onClick={() => setActiveModal('book')}>📖 Discovery Book</button>
                </div>
                <div style={styles.score}>� {score}</div>
                <div style={{display:'flex', gap:'0.5rem'}}>
                  <button onClick={() => setActiveModal('shop')}>🛒 Lab Shop</button>
                </div>
            </div>

            <ChallengeDisplay challenge={challenges[currentChallengeIndex]} onHint={getHint} hintLevel={hintLevel} />

            <div style={styles.mainContent}>
                <div style={styles.panel}>
                    <h2 style={styles.panelHeader}>Elements</h2>
                    <div style={styles.elementGrid}>
                        <AnimatePresence>
                            {panelElements.map(el => <ElementCard key={el.id} element={el} onDrop={handleDrop} gameAreaRef={gameAreaRef} />)}
                        </AnimatePresence>
                    </div>
                </div>
                <div style={{...styles.panel, alignItems: 'center'}}>
                    <Beaker beakerRef={beakerRef} contents={beakerContents} beakerStyle={beakerStyle} finalProduct={finalProduct} />
                    <button onClick={mixElements} disabled={beakerContents.length !== 2} style={{...styles.mixButton, opacity: beakerContents.length === 2 ? 1 : 0.5}}>Mix Elements</button>
                    <AnimatePresence>
                        {result && <ResultDisplay result={result} />}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

// --- UI Components ---
const ModalOverlay = ({ children, onClose }) => (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} style={styles.modalOverlay} onClick={onClose}>
        <motion.div initial={{scale:0.8}} animate={{scale:1}} exit={{scale:0.8}} onClick={(e) => e.stopPropagation()} style={styles.modalContent}>
            {children}
        </motion.div>
    </motion.div>
);

const Tutorial = ({ onStart }) => (
    <>
        <h1 style={{fontSize:'2rem', color:'#74b9ff'}}>Welcome to the Science Lab!</h1>
        <p style={{margin:'1rem 0'}}>Help the characters by mixing elements to create the compounds they need. Discover new recipes, unlock pages in your Discovery Book, and spend your Science Bux to upgrade your lab!</p>
        <button onClick={onStart} style={styles.mixButton}>Let's Get Cooking!</button>
    </>
);

const ChallengeDisplay = ({ challenge, onHint, hintLevel }) => {
    const character = characters[challenge.character];
    const requiredReaction = reactions.find(r => r.product === challenge.compoundId);
    const ingredient1 = allItems.find(item => item.id === requiredReaction.reactants[0]);
    const ingredient2 = allItems.find(item => item.id === requiredReaction.reactants[1]);

    let hintText = `First ingredient is: ${ingredient1.name}`;
    if (hintLevel >= 2) hintText = `Solution: Mix ${ingredient1.name} + ${ingredient2.name}`;

    return (
        <motion.div key={challenge.compoundId} initial={{y:-20, opacity:0}} animate={{y:0, opacity:1}} style={styles.challengeContainer}>
            <div style={{fontSize: '3rem', ...styles.glowingText(character.color)}}>{character.emoji}</div>
            <div style={{flex: 1}}>
                <h3 style={{color: character.color}}>{character.name} needs your help!</h3>
                <p>"{challenge.request}"</p>
                <AnimatePresence>{hintLevel > 0 && (<motion.p initial={{opacity:0}} animate={{opacity:1}} style={{marginTop:'0.5rem', color:'#fdcb6e', fontWeight:'bold'}}>{hintText}</motion.p>)}</AnimatePresence>
            </div>
            <button onClick={onHint} style={styles.hintButton} disabled={hintLevel >= 2}>{hintLevel < 2 ? "💡 Get Hint (10🧪)" : "✅ Solution Shown"}</button>
        </motion.div>
    );
};

const ElementCard = ({ element, onDrop, gameAreaRef }) => (
    <motion.div
        layoutId={element.id}
        drag
        dragConstraints={gameAreaRef}
        dragElastic={0.8}
        onDragEnd={(event, info) => onDrop(event, info, element)}
        whileDrag={{ scale: 1.2, zIndex: 100, boxShadow: "0px 10px 20px rgba(0,0,0,0.3)" }}
        style={{...styles.elementCard, background: element.color}}
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.5 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
        <div style={styles.elementEmoji}>{element.emoji}</div>
        <div style={{fontWeight:'bold'}}>{element.name}</div>
        <div style={{fontSize:'0.8rem', opacity:0.8}}>{element.formula}</div>
    </motion.div>
);

const Beaker = ({ beakerRef, contents, beakerStyle, finalProduct }) => (
    <div ref={beakerRef} style={{...styles.beaker, ...beakerStyles[beakerStyle].main}}>
        <div style={{...styles.beakerTop, ...beakerStyles[beakerStyle].top}} />
        <AnimatePresence>
            {finalProduct ? (
                <motion.div
                    key="final-product"
                    initial={{ height: 0 }}
                    animate={{ height: '100%' }}
                    exit={{ opacity: 0 }}
                    style={{...styles.liquidLayer, background: finalProduct.color}}
                >
                    {finalProduct.name}
                </motion.div>
            ) : (
                contents.map((item, index) => (
                    <motion.div
                        key={item.id}
                        initial={{ height: 0 }}
                        animate={{ height: '50%' }}
                        exit={{ height: 0 }}
                        style={{...styles.liquidLayer, background: item.color, bottom: `${index * 50}%`}}
                    >
                        {item.name}
                    </motion.div>
                ))
            )}
        </AnimatePresence>
    </div>
);

const ResultDisplay = ({ result }) => (
    <motion.div initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} exit={{y:20, opacity:0}}
        style={{...styles.resultBox, borderLeft: `5px solid ${result.success ? '#2ecc71' : '#e74c3c'}`}}>
        <p style={{fontWeight:'bold', color: result.success ? '#2ecc71' : '#e74c3c'}}>{result.message}</p>
        {result.item && result.item.funFact && <p style={{fontSize:'0.8rem', marginTop:'0.5rem'}}>Fun Fact: {result.item.funFact}</p>}
    </motion.div>
);

const DiscoveryBook = ({ discoveredItems }) => (
    <>
        <h2 style={{color:'#74b9ff'}}>My Discovery Book</h2>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:'1rem', marginTop:'1rem', maxHeight:'400px', overflowY:'auto', paddingRight:'1rem'}}>
            {allItems.map(item => {
                const isDiscovered = discoveredItems.some(d => d.id === item.id);
                return (
                    <div key={item.id} style={{...styles.bookPage, opacity: isDiscovered ? 1 : 0.4}}>
                        <div style={{fontSize:'2rem'}}>{isDiscovered ? item.emoji : '❓'}</div>
                        <h3>{isDiscovered ? item.name : 'Undiscovered'}</h3>
                        {isDiscovered && <p style={{fontSize:'0.8rem'}}>{item.funFact}</p>}
                    </div>
                );
            })}
        </div>
    </>
);

const LabShop = ({ score, setScore, purchased, setPurchased, setBackground, setBeaker }) => {
    const items = {
        backgrounds: [
            { id: 'default_bg', name: 'Classic Lab', cost: 0, style: 'default' },
            { id: 'space_bg', name: 'Space Station', cost: 100, style: 'space' },
            { id: 'underwater_bg', name: 'Underwater', cost: 100, style: 'underwater' },
        ],
        beakers: [
            { id: 'default_beaker', name: 'Classic Beaker', cost: 0, style: 'default' },
            { id: 'volcano_beaker', name: 'Volcano Flask', cost: 75, style: 'volcano' },
            { id: 'coconut_beaker', name: 'Coconut Cup', cost: 75, style: 'coconut' },
        ]
    };

    const handlePurchase = (item, type) => {
        if (purchased.includes(item.id)) {
            if (type === 'bg') setBackground(item.style);
            if (type === 'beaker') setBeaker(item.style);
        } else if (score >= item.cost) {
            setScore(s => s - item.cost);
            setPurchased(p => [...p, item.id]);
            if (type === 'bg') setBackground(item.style);
            if (type === 'beaker') setBeaker(item.style);
        } else {
            playSound('https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3');
        }
    };

    return (
        <>
            <h2 style={{color:'#74b9ff'}}>Lab Shop</h2>
            <p>Your Science Bux: 🧪{score}</p>
            <h3 style={{marginTop:'1.5rem'}}>Lab Backgrounds</h3>
            <div style={{display:'flex', gap:'1rem'}}>
                {items.backgrounds.map(item => (
                    <button key={item.id} onClick={() => handlePurchase(item, 'bg')} style={styles.shopItem}>
                        {item.name} <br/> {purchased.includes(item.id) ? 'Equip' : `🧪${item.cost}`}
                    </button>
                ))}
            </div>
            <h3 style={{marginTop:'1.5rem'}}>Beaker Styles</h3>
            <div style={{display:'flex', gap:'1rem'}}>
                {items.beakers.map(item => (
                    <button key={item.id} onClick={() => handlePurchase(item, 'beaker')} style={styles.shopItem}>
                        {item.name} <br/> {purchased.includes(item.id) ? 'Equip' : `🧪${item.cost}`}
                    </button>
                ))}
            </div>
        </>
    );
};

// --- Styles ---
const styles = {
    mainContainer: { width:'100vw', height:'100vh', color:'white', display:'flex', flexDirection:'column', gap:'1rem', padding:'1rem', boxSizing:'border-box', transition: 'background 0.5s ease' },
    topHud: { 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        width: '100%', 
        flexShrink: 0, 
        padding: '0 1rem',
        flexWrap: 'wrap' 
    },
    backButton: {
        background: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.3)',
        color: 'white',
        padding: '0.5rem 1rem',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'all 0.2s',
        margin: '0.25rem',
        ':hover': {
            background: 'rgba(255,255,255,0.2)'
        }
    },
    score: { 
        background:'rgba(255,255,255,0.1)', 
        padding:'0.5rem 1rem', 
        borderRadius:'10px', 
        fontSize:'1.2rem',
        margin: '0.25rem'
    },
    challengeContainer: { background:'rgba(0,0,0,0.3)', padding:'1rem', borderRadius:'15px', display:'flex', alignItems:'center', gap:'1rem', border:'1px solid rgba(255,255,255,0.1)' },
    glowingText: (color) => ({ textShadow: `0 0 15px ${color}` }),
    mainContent: { flex:1, display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem', minHeight:0 },
    panel: { background:'rgba(0,0,0,0.3)', borderRadius:'15px', padding:'1.5rem', display:'flex', flexDirection:'column', border:'1px solid rgba(255,255,255,0.1)' },
    panelHeader: { fontSize:'1.5rem', marginBottom:'1rem', color:'#fdcb6e' },
    elementGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(100px, 1fr))', gap:'1rem', paddingRight:'0.5rem' },
    elementCard: { padding:'0.5rem', borderRadius:'10px', textAlign:'center', cursor:'grab', transition:'all 0.2s' },
    elementEmoji: { fontSize:'1.5rem' },
    beaker: { position:'relative', width:'200px', height:'250px', margin:'auto', border:'3px solid rgba(255,255,255,0.5)', borderRadius:'0 0 30px 30px', borderTop:'none', overflow:'hidden' },
    beakerTop: { position:'absolute', top:'-30px', left:'50%', transform:'translateX(-50%)', width:'80px', height:'30px', border:'3px solid rgba(255,255,255,0.5)', borderRadius:'10px 10px 0 0', borderBottom:'none' },
    liquidLayer: { position: 'absolute', left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 'bold', fontSize: '1.2rem', textShadow: '0 0 5px white' },
    mixButton: { padding:'1rem 2rem', background:'#00b894', color:'white', border:'none', borderRadius:'10px', fontSize:'1.1rem', cursor:'pointer', fontWeight:'bold', marginTop:'1rem' },
    resultBox: { position:'absolute', bottom:'20px', left:'20px', right:'20px', padding:'1rem', background:'rgba(0,0,0,0.7)', borderRadius:'10px' },
    modalOverlay: { position:'fixed', top:0, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.8)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:200 },
    modalContent: { background:'linear-gradient(135deg, #0f2027, #203a43)', padding:'2rem', borderRadius:'20px', maxWidth:'90%', width:'700px', textAlign:'center', border:`2px solid #74b9ff` },
    bookPage: { background:'rgba(255,255,255,0.1)', padding:'1rem', borderRadius:'10px' },
    shopItem: { padding:'1rem', borderRadius:'10px', border:'2px solid white', background:'rgba(255,255,255,0.2)', color:'white', cursor:'pointer' },
    hintButton: { background:'#6c5ce7', border:'none', color:'white', padding:'0.5rem 1rem', borderRadius:'10px', cursor:'pointer' }
};

const backgrounds = {
    default: { background: 'linear-gradient(to right, #0f2027, #203a43, #2c5364)' },
    space: { background: 'linear-gradient(135deg, #0c0c0c, #1a1a2e, #16213e, #0f3460)' },
    underwater: { background: 'linear-gradient(135deg, #003973, #E5E5BE)' },
};

const beakerStyles = {
    default: { main: {}, top: {} },
    volcano: { main: { borderRadius:'0 0 80px 80px', background:'linear-gradient(#444, #111)' }, top: { background:'#444' } },
    coconut: { main: { borderRadius:'50px', background:'#8d6e63' }, top: { width:'100px', height:'20px', borderRadius:'20px', top:'-10px', background:'#d4ac0d' } },
};