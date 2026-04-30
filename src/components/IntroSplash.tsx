import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const IntroSplash = ({ onFinish }: { onFinish: () => void }) => {
  // Lock Scroll & Clicks
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const timerEnd = setTimeout(onFinish, 2500); 

    return () => {
      clearTimeout(timerEnd);
    };
  }, [onFinish]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      className="fixed inset-0 z-[9999] bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center pointer-events-auto"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
       <motion.div 
         initial={{ scale: 0.8, opacity: 0 }}
         animate={{ scale: 1, opacity: 1 }}
         exit={{ scale: 1.1, opacity: 0 }}
         transition={{ duration: 0.8 }}
         className="w-48 h-48 md:w-64 md:h-64"
       >
           <img 
             src="/gambar/logo.png" 
             alt="Logo Minnatul Huda" 
             className="w-full h-full object-contain drop-shadow-xl"
           />
       </motion.div>
    </motion.div>
  );
};

export default IntroSplash;

