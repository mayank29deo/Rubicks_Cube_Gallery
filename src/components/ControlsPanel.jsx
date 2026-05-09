import { motion } from 'framer-motion';
import { useStore } from '../store.jsx';

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-lg px-3 py-2 hover:bg-white/[0.04] transition-colors"
    >
      <span className="text-xs font-medium text-white/80">{label}</span>
      <span
        className={`relative h-5 w-9 rounded-full transition-colors ${
          checked ? 'bg-gradient-to-r from-cube-orange to-cube-red' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}

function Slider({ label, value, onChange, min, max, step, format }) {
  return (
    <div className="px-3 py-2">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-white/80">{label}</span>
        <span className="text-[11px] tabular-nums text-white/50">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[#ff8a3d]"
      />
    </div>
  );
}

export default function ControlsPanel() {
  const {
    autoRotate, setAutoRotate,
    rotateSpeed, setRotateSpeed,
    explode, setExplode,
  } = useStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 }}
      className="glass rounded-2xl p-2"
    >
      <h3 className="px-3 pt-2 pb-1 font-display text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
        Cube Controls
      </h3>
      <Toggle label="Auto rotate" checked={autoRotate} onChange={setAutoRotate} />
      <Slider
        label="Rotation speed"
        value={rotateSpeed}
        onChange={setRotateSpeed}
        min={0}
        max={3}
        step={0.05}
        format={(v) => `${v.toFixed(2)}×`}
      />
      <Slider
        label="Explode pieces"
        value={explode}
        onChange={setExplode}
        min={0}
        max={1.5}
        step={0.01}
        format={(v) => v.toFixed(2)}
      />
      <div className="px-3 pb-2 pt-1 text-[10px] leading-relaxed text-white/40">
        Drag the cube to orbit · scroll to zoom
      </div>
    </motion.div>
  );
}
