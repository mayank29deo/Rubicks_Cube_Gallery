import { Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { StoreProvider } from './store.jsx';
import Hero from './components/Hero.jsx';
import UploadPanel from './components/UploadPanel.jsx';
import FaceManager from './components/FaceManager.jsx';
import ControlsPanel from './components/ControlsPanel.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const CubeCanvas = lazy(() => import('./components/CubeCanvas.jsx'));

function CanvasFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="text-xs uppercase tracking-[0.2em] text-white/40">Building cube…</div>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid grid-cols-2 gap-0.5">
        <span className="h-3 w-3 rounded-sm bg-cube-orange" />
        <span className="h-3 w-3 rounded-sm bg-cube-yellow" />
        <span className="h-3 w-3 rounded-sm bg-cube-purple" />
        <span className="h-3 w-3 rounded-sm bg-cube-blue" />
      </span>
      <span className="font-display text-base font-bold tracking-tight">
        Cubed<span className="text-cube-orange">.</span>
      </span>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
    <StoreProvider>
      <div className="relative min-h-screen overflow-hidden">
        {/* decorative blobs */}
        <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-cube-purple/15 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-cube-orange/15 blur-[140px]" />

        <header className="relative z-20 mx-auto flex w-full max-w-[1500px] items-center justify-between px-6 py-5">
          <Logo />
          <div className="flex items-center gap-3 text-[11px] text-white/50">
            <span className="hidden md:inline">Drag · Scroll · Spin</span>
            <a
              href="https://github.com"
              onClick={(e) => e.preventDefault()}
              className="btn-ghost rounded-full px-3 py-1.5 text-[11px] font-medium text-white/80"
            >
              About
            </a>
          </div>
        </header>

        <main className="relative z-10 mx-auto grid w-full max-w-[1500px] grid-cols-1 gap-6 px-6 pb-10 lg:grid-cols-[1fr_minmax(360px,420px)]">
          {/* Left: hero + cube */}
          <section className="flex min-h-[70vh] flex-col gap-4">
            <Hero />

            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.05 }}
              className="glass-strong relative flex-1 overflow-hidden rounded-3xl"
              style={{ minHeight: '520px' }}
            >
              <div className="pointer-events-none absolute inset-0 z-10">
                <div className="absolute left-4 top-4 rounded-full bg-black/40 backdrop-blur px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/65 border border-white/10">
                  Live preview
                </div>
                <div className="absolute right-4 bottom-4 rounded-full bg-black/40 backdrop-blur px-3 py-1 text-[10px] tracking-wider text-white/55 border border-white/10">
                  3D · WebGL
                </div>
              </div>
              <Suspense fallback={<CanvasFallback />}>
                <CubeCanvas />
              </Suspense>
            </motion.div>
          </section>

          {/* Right: controls */}
          <aside className="flex flex-col gap-5">
            <UploadPanel />
            <FaceManager />
            <ControlsPanel />

            <div className="glass rounded-2xl p-4 text-[11px] leading-relaxed text-white/55">
              <p className="text-white/70 font-medium mb-1">How it works</p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Drop 1–6 photos. They're auto-distributed across the cube's faces.</li>
                <li>Each photo is sliced into a 3×3 grid — one piece per sticker.</li>
                <li>Drag the cube to orbit; tweak controls to change the vibe.</li>
              </ol>
            </div>
          </aside>
        </main>

        <footer className="relative z-10 mx-auto max-w-[1500px] px-6 pb-8 pt-2 text-[10px] uppercase tracking-[0.22em] text-white/30">
          Made with three.js · framer-motion · tailwind
        </footer>
      </div>
    </StoreProvider>
    </ErrorBoundary>
  );
}
