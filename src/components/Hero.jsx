import { motion } from 'framer-motion';
import { useStore } from '../store.jsx';
import { FACE_DEFS } from '../lib/cube.js';

export default function Hero() {
  const { faces } = useStore();
  const filled = Object.values(faces).filter((f) => f.mode !== 'empty').length;

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white/65">
          <span className="relative h-1.5 w-1.5">
            <span className="absolute inset-0 rounded-full bg-cube-orange" />
            <span className="absolute inset-0 rounded-full bg-cube-orange animate-ping opacity-70" />
          </span>
          A Rubik's Cube Photo Gallery
        </div>

        <h1 className="mt-4 font-display text-[40px] leading-[1.05] font-bold tracking-tight md:text-[54px]">
          Your photos,{' '}
          <span className="text-grad">shattered onto a turning cube.</span>
        </h1>

        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/65">
          Drop in up to six images. Each one is sliced into a 3×3 sticker grid and
          mapped onto a face of a real, rotating 3×3×3 Rubik's cube. Drag, spin,
          explode the pieces — see your gallery the way it's never been seen.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-[12px] text-white/55">
          <span className="rounded-full bg-white/[0.05] px-3 py-1 border border-white/10">
            {filled} / {FACE_DEFS.length} faces in play
          </span>
          <span className="rounded-full bg-white/[0.05] px-3 py-1 border border-white/10">
            54 stickers
          </span>
          <span className="rounded-full bg-white/[0.05] px-3 py-1 border border-white/10">
            27 cubies
          </span>
        </div>
      </motion.div>
    </div>
  );
}
