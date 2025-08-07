import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        textAlign: 'center',
        padding: '2rem',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
      }}
    >
      <motion.div
        initial={{ scale: 0.8, y: -20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
        style={{
          background: 'rgba(0,0,0,0.7)',
          padding: '3rem',
          borderRadius: '20px',
          maxWidth: '600px',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
        }}
      >
        <h1 style={{ 
          fontSize: '5rem', 
          marginBottom: '1rem', 
          background: 'linear-gradient(90deg, #ff416c, #ff4b2b)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          404
        </h1>
        <p style={{ 
          fontSize: '1.5rem', 
          marginBottom: '2rem',
          color: '#e2e8f0'
        }}>
          Oops! The page you're looking for doesn't exist.
        </p>
        <Link 
          to="/" 
          style={{
            padding: '1rem 2rem',
            background: 'linear-gradient(90deg, #00dbde 0%, #fc00ff 100%)',
            borderRadius: '10px',
            color: 'white',
            textDecoration: 'none',
            fontSize: '1.2rem',
            display: 'inline-block',
            transition: 'transform 0.3s'
          }}
          whileHover={{ scale: 1.05 }}
        >
          Go Back Home
        </Link>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 0.5 }}
        style={{
          position: 'absolute',
          bottom: '2rem',
          color: '#cbd5e1',
          fontSize: '0.9rem'
        }}
      >
        Try one of these instead: 
        <Link to="/grammar-galaxy" style={{ color: '#4ECDC4', margin: '0 0.5rem' }}>Grammar Galaxy</Link>
        <Link to="/fraction-frenzy" style={{ color: '#FFD166', margin: '0 0.5rem' }}>Fraction Frenzy</Link>
        <Link to="/code-quest" style={{ color: '#A78BFA', margin: '0 0.5rem' }}>Code Quest</Link>
        <Link to="/science-lab" style={{ color: '#FF6B6B', margin: '0 0.5rem' }}>Science Lab</Link>
      </motion.div>
    </motion.div>
  );
}