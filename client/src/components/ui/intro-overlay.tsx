import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

export function IntroOverlay() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Show for 2 seconds then fade out
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8 } }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ 
              scale: [0.8, 1.1, 1],
              opacity: 1,
            }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            {/* Logo Image */}
            <div className="w-32 h-32 md:w-48 md:h-48 mb-6 relative">
              <div className="absolute inset-0 border-4 border-primary transform rotate-6" />
              <div className="absolute inset-0 border-4 border-white transform -rotate-3" />
              <div className="w-full h-full relative z-10 bg-black overflow-hidden flex items-center justify-center">
                <img 
                  src="/images/logo.jpeg" 
                  alt="Shoe Box Logo"
                  className="w-full h-full object-contain" 
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML += '<div class="flex items-center justify-center h-full w-full bg-black text-white font-display font-bold text-4xl border-2 border-white">SB</div>'
                  }}
                />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-display font-bold text-white tracking-widest uppercase">
              Shoe <span className="text-primary">Box</span>
            </h1>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "100px" }}
              transition={{ delay: 0.5, duration: 1 }}
              className="h-1 bg-primary mt-4"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
