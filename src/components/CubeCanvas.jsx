import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Float } from '@react-three/drei';
import RubiksCube from './RubiksCube.jsx';

export default function CubeCanvas() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [5.5, 4.2, 6.2], fov: 38 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={[0x0a0612]} />
      <fog attach="fog" args={[0x0a0612, 14, 28]} />

      {/* All-local lighting — no HDR fetch required. */}
      <ambientLight intensity={0.6} />
      <hemisphereLight args={['#fff1d4', '#1a0e2a', 0.55]} />
      <directionalLight
        position={[6, 8, 5]}
        intensity={1.5}
        color="#fff1d4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-5, 3, -4]} intensity={0.35} color="#b5a0ff" />
      <pointLight position={[0, -4, 4]} intensity={0.6} color="#ff8a3d" />
      <pointLight position={[4, 2, -4]} intensity={0.35} color="#ffe15a" />

      <Suspense fallback={null}>
        <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
          <RubiksCube />
        </Float>
        <ContactShadows
          position={[0, -2.7, 0]}
          opacity={0.55}
          scale={12}
          blur={2.6}
          far={5}
          color="#06030d"
        />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.12}
        minDistance={4.5}
        maxDistance={12}
      />
    </Canvas>
  );
}
