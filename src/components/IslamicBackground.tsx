
import React, { useMemo } from 'react';
import { motion } from 'motion/react';

// --- ICONS ---
const StarIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const MoonIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z" />
  </svg>
);

const LanternIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12,2L12,2c-0.55,0-1,0.45-1,1v1H8c-1.1,0-2,0.9-2,2v9c0,1.1,0.9,2,2,2h1v3h-1c-0.55,0-1,0.45-1,1s0.45,1,1,1h8 c0.55,0,1-0.45,1-1s-0.45-1-1-1h-1v-3h1c1.1,0,2-0.9,2-2V6c0-1.1-0.9-2-2-2h-3V3C13,2.45,12.55,2,12,2z M12,15 c-1.66,0-3-1.34-3-3s1.34-3,3-3s3,1.34,3,3S13.66,15,12,15z" />
  </svg>
);

const CircleIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <circle cx="12" cy="12" r="8" />
  </svg>
);

interface Particle {
  id: number;
  type: 'star' | 'moon' | 'lantern' | 'circle';
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  rotation: number;
}

const IslamicBackground: React.FC = () => {
  const particles = useMemo(() => {
    const items: Particle[] = [];
    const count = 15; 

    for (let i = 0; i < count; i++) {
      const typeRand = Math.random();
      let type: 'star' | 'moon' | 'lantern' | 'circle' = 'star';
      if (typeRand > 0.85) type = 'moon';
      else if (typeRand > 0.90) type = 'lantern';
      else if (typeRand > 0.95) type = 'circle';

      items.push({
        id: i,
        type,
        left: Math.random() * 100,
        size: type === 'circle' ? Math.random() * 0.5 + 0.2 : Math.random() * 1.5 + 0.8, 
        duration: Math.random() * 25 + 20, 
        delay: Math.random() * -20,
        opacity: Math.random() * 0.3 + 0.1,
        rotation: Math.random() * 360,
      });
    }
    return items;
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-gradient-to-br from-slate-50 via-gray-100 to-slate-100 dark:from-slate-950 dark:via-gray-900 dark:to-slate-900 transition-colors duration-700">
      
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 0.9, 1] 
        }}
        transition={{ duration: 15, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-300/20 via-emerald-300/5 to-transparent dark:from-emerald-900/20 dark:via-emerald-900/5 dark:to-transparent rounded-full opacity-70" 
      />
      
      <motion.div 
        animate={{ 
          scale: [1, 0.9, 1.1, 1] 
        }}
        transition={{ duration: 18, repeat: Infinity, repeatType: "mirror", ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-300/20 via-blue-300/5 to-transparent dark:from-blue-900/20 dark:via-blue-900/5 dark:to-transparent rounded-full opacity-70" 
      />
      
      <motion.div 
        animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.7, 0.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-teal-200/20 via-teal-200/5 to-transparent dark:from-teal-900/20 dark:via-teal-900/5 dark:to-transparent rounded-full" 
      />

      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: "110vh", x: 0, rotate: 0, opacity: 0 }}
          animate={{ 
            y: "-10vh", 
            x: 50, 
            rotate: p.rotation + 45,
            opacity: [0, p.opacity, p.opacity, 0] 
          }}
          transition={{ 
            duration: p.duration, 
            repeat: Infinity, 
            ease: "linear",
            delay: p.delay 
          }}
          className="absolute text-emerald-400/40 dark:text-slate-600/40"
          style={{
            left: `${p.left}%`,
            width: `${p.size}rem`,
            height: `${p.size}rem`,
          }}
        >
          {p.type === 'star' && <motion.div animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.8, 1.2, 0.8] }} transition={{ duration: 4, repeat: Infinity }}><StarIcon className="w-full h-full" /></motion.div>}
          {p.type === 'moon' && <MoonIcon className="w-full h-full opacity-80" />}
          {p.type === 'lantern' && <LanternIcon className="w-full h-full opacity-70" />}
          {p.type === 'circle' && <CircleIcon className="w-full h-full opacity-50" />}
        </motion.div>
      ))}
      
      <div className="absolute inset-0 bg-transparent opacity-[0.04] dark:opacity-[0.06]" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}></div>

    </div>
  );
};

export default IslamicBackground;
