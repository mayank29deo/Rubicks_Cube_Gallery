import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store.jsx';
import { FACE_DEFS } from '../lib/cube.js';

function ModeBadge({ mode }) {
  if (mode === 'empty') return null;
  const label = mode === 'mosaic' ? 'Mosaic · 9' : 'Split · 1';
  const cls =
    mode === 'mosaic'
      ? 'bg-cube-purple/25 text-cube-purple'
      : 'bg-cube-orange/25 text-cube-orange';
  return (
    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${cls}`}>
      {label}
    </span>
  );
}

function FacePreview({ face, def }) {
  if (face.mode === 'mosaic') {
    return (
      <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-px bg-white/15">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="overflow-hidden bg-[#1a1129]">
            {face.images?.[i] ? (
              <img
                src={face.images[i]}
                alt={face.names?.[i] || ''}
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : (
              <div className="h-full w-full" style={{ background: `${def.color}1c` }} />
            )}
          </div>
        ))}
      </div>
    );
  }
  if (face.mode === 'split' && face.image) {
    return (
      <>
        <img
          src={face.image}
          alt={face.names?.[0] || def.label}
          className="h-full w-full object-cover"
          draggable={false}
        />
        <span className="grid-overlay" />
      </>
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center">
      <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">
        Click to upload
      </span>
    </div>
  );
}

function FaceCard({ def, face, onPick, onClear }) {
  const fileRef = useRef(null);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
      className="glass rounded-xl p-3"
    >
      <div className="flex items-center justify-between mb-2 gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ background: def.color, boxShadow: `0 0 12px ${def.color}99` }}
          />
          <span className="text-xs font-display font-semibold uppercase tracking-wider text-white/85">
            {def.label}
          </span>
          <ModeBadge mode={face.mode} />
        </div>
        {face.mode !== 'empty' && (
          <button
            type="button"
            onClick={() => onClear(def.id)}
            className="shrink-0 text-[10px] uppercase tracking-wider text-white/40 hover:text-cube-red transition-colors"
            title="Remove image(s)"
          >
            Clear
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="face-thumb relative block w-full overflow-hidden aspect-square"
        style={{
          background:
            face.mode === 'empty' ? `${def.color}1c` : '#1a1129',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${face.mode}-${face.image || face.images?.[0] || 'empty'}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0"
          >
            <FacePreview face={face} def={def} />
          </motion.div>
        </AnimatePresence>
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(def.id, file);
          e.target.value = '';
        }}
      />

      <p className="mt-2 truncate text-[11px] text-white/45" title={face.names?.[0] || ''}>
        {face.mode === 'mosaic'
          ? `${face.images.filter(Boolean).length} photos`
          : face.names?.[0] || ''}
      </p>
    </motion.div>
  );
}

export default function FaceManager() {
  const { faces, setFaceImage, clearFace, clearAll, lastDistribution } = useStore();
  const filled = Object.values(faces).filter((f) => f.mode !== 'empty').length;
  const totalPhotos = Object.values(faces).reduce(
    (acc, f) => acc + (f.mode === 'mosaic' ? f.images.filter(Boolean).length : f.mode === 'split' ? 1 : 0),
    0,
  );

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-white/80">
            Faces
          </h3>
          <p className="text-[11px] text-white/40">
            {filled}/{FACE_DEFS.length} faces · {totalPhotos} photos in play
          </p>
        </div>
        {filled > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-[11px] uppercase tracking-wider text-white/45 hover:text-cube-red transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {lastDistribution && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-white/10 bg-gradient-to-r from-cube-purple/10 to-cube-orange/10 px-3 py-2 text-[11px] text-white/70"
        >
          Distributed <span className="text-white">{lastDistribution.used}</span> of{' '}
          <span className="text-white">{lastDistribution.total}</span> photos —{' '}
          {lastDistribution.mosaic > 0 && (
            <span className="text-cube-purple">{lastDistribution.mosaic} mosaic</span>
          )}
          {lastDistribution.mosaic > 0 && lastDistribution.split > 0 && ' · '}
          {lastDistribution.split > 0 && (
            <span className="text-cube-orange">{lastDistribution.split} split</span>
          )}
          {lastDistribution.dropped > 0 && (
            <span className="text-cube-red"> · {lastDistribution.dropped} unused</span>
          )}
        </motion.div>
      )}

      <div className="grid grid-cols-3 gap-3">
        {FACE_DEFS.map((def) => (
          <FaceCard
            key={def.id}
            def={def}
            face={faces[def.id]}
            onPick={setFaceImage}
            onClear={clearFace}
          />
        ))}
      </div>
    </div>
  );
}
