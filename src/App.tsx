/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Intro from './components/Intro';
import Game from './components/Game';

export default function App() {
  const [started, setStarted] = useState(false);

  return (
    <div className="min-h-screen w-full overflow-hidden flex items-center justify-center">
      <AnimatePresence mode="wait">
        {!started ? (
          <motion.div 
            key="intro" 
            className="w-full h-full flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
          >
            <Intro onPlay={() => setStarted(true)} />
          </motion.div>
        ) : (
          <motion.div 
            key="game" 
            className="w-full h-full flex items-center justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Game />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
