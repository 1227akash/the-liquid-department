'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function LuxuryLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    if (window.sessionStorage.getItem('tld_intro_seen')) return;

    setVisible(true);
    window.sessionStorage.setItem('tld_intro_seen', '1');
    const timer = window.setTimeout(() => setVisible(false), 900);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
          className="fixed inset-0 z-[80] pointer-events-none bg-obsidian flex flex-col items-center justify-center"
        >
          <motion.div
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-px h-14 bg-gradient-to-b from-transparent via-gold to-crimson mb-4 origin-top"
          />
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="font-heading text-2xl sm:text-3xl tracking-[0.25em] text-gradient-gold uppercase text-center px-4"
          >
            The Liquid Department
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
