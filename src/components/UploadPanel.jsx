import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { useStore } from '../store.jsx';
import { FACE_DEFS } from '../lib/cube.js';

export default function UploadPanel() {
  const { distributeImages } = useStore();

  const onDrop = useCallback(
    (accepted) => {
      if (!accepted || accepted.length === 0) return;
      // Up to 54 photos: 6 faces × 9 stickers each.
      distributeImages(accepted.slice(0, FACE_DEFS.length * 9));
    },
    [distributeImages],
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp'] },
    multiple: true,
    noClick: false,
    maxFiles: FACE_DEFS.length * 9,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="glass rounded-2xl p-5"
    >
      <div
        {...getRootProps()}
        className={`relative cursor-pointer rounded-xl border-2 border-dashed p-6 transition-all duration-200 ${
          isDragActive
            ? 'border-cube-orange bg-cube-orange/10'
            : 'border-white/20 hover:border-white/35 hover:bg-white/[0.03]'
        }`}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center justify-center gap-3 text-center">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cube-orange to-cube-red opacity-80 blur-md" />
            <div className="relative grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-cube-orange to-cube-red shadow-lg">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
          </div>

          <div>
            <p className="font-display text-base font-semibold text-white">
              {isDragActive ? 'Drop to shatter onto the cube' : 'Drop images, or click to upload'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/55">
              Drop up to <span className="text-white/85">54 photos</span>. Groups of 9 fill a whole
              face (one per sticker); leftovers each take their own face split into 9 pieces.
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); open(); }}
            className="btn-ghost mt-1 rounded-full px-4 py-1.5 text-xs font-medium text-white/85"
          >
            Browse files
          </button>
        </div>
      </div>
    </motion.div>
  );
}
