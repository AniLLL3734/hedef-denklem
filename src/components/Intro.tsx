import { motion } from 'motion/react';
import { Play } from 'lucide-react';

interface IntroProps {
  onPlay: () => void;
}

export default function Intro({ onPlay }: IntroProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-6xl font-light tracking-[0.2em] text-gray-700 mb-4 ml-4">
          OYUNMABEDI
        </h1>
        <p className="text-xs md:text-sm tracking-[0.3em] text-gray-400 uppercase mb-12">
          oyunmabedi.netlify.app
        </p>

        <div className="max-w-md mx-auto text-left px-6 py-8 neu-flat rounded-3xl mb-12 text-gray-600">
          <h2 className="text-lg font-medium mb-3 tracking-wider uppercase text-gray-700">Nasıl Oynanır?</h2>
          <ul className="text-sm space-y-2 mb-6 opacity-80 list-disc pl-4 marker:text-gray-400">
            <li>Başla noktasından başlayarak sadece yatay ve dikey yönde ilerleyebilirsiniz.</li>
            <li>Geçtiğiniz karelerdeki matematiksel işlemler (+3, x2 vb.) anlık puanınıza uygulanır.</li>
            <li>Her kareden yalnızca <span className="font-semibold text-gray-700">bir kez</span> geçebilirsiniz.</li>
          </ul>

          <h2 className="text-lg font-medium mb-3 tracking-wider uppercase text-gray-700">Oyunun Amacı</h2>
          <p className="text-sm opacity-80 leading-relaxed">
            Çıkış karesine vardığınızda, ulaşmış olduğunuz anlık puanın bölümde istenen <span className="font-semibold text-blue-500">Hedef</span> puana tam olarak eşit olması gerekmektedir. Puanlar basamak basamak toplanır/çarpılır.
          </p>
        </div>
      </motion.div>

      <motion.button
        onClick={onPlay}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="neu-button w-24 h-24 flex items-center justify-center text-gray-500 hover:text-gray-700 rounded-full"
      >
        <Play size={32} className="ml-2" strokeWidth={1.5} />
      </motion.button>
    </div>
  );
}
