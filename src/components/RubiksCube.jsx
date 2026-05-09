import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import Cubie from './Cubie.jsx';
import { CUBIE_POSITIONS, SPACING } from '../lib/cube.js';
import { loadImageToTexture, subTextureFor } from '../lib/stickerGeometry.js';
import { useStore } from '../store.jsx';

// Build a stable cache key so we know when a face's contents truly changed.
function cacheKeyFor(face) {
  if (!face || face.mode === 'empty') return 'empty';
  if (face.mode === 'split') return `split:${face.image || ''}`;
  if (face.mode === 'mosaic') return `mosaic:${(face.images || []).join('|')}`;
  return 'empty';
}

// For each face, returns an array of 9 textures (or null) indexed by row*3+col.
function useFaceTextures(faces) {
  // cache: faceId -> { key, ownTextures: THREE.Texture[], subs: (THREE.Texture|null)[9] }
  const cacheRef = useRef({});
  const [version, bump] = useState(0);

  useEffect(() => {
    let cancelled = false;

    // Drop entries whose key changed or whose face no longer exists.
    for (const id of Object.keys(cacheRef.current)) {
      const cur = cacheRef.current[id];
      const fresh = faces[id];
      const freshKey = cacheKeyFor(fresh);
      if (!fresh || cur.key !== freshKey) {
        cur.ownTextures.forEach((t) => t && t.dispose());
        delete cacheRef.current[id];
      }
    }

    // Build entries for current state.
    Object.values(faces).forEach((face) => {
      const key = cacheKeyFor(face);
      if (key === 'empty') return;

      const cur = cacheRef.current[face.id];
      if (cur && cur.key === key) return;

      if (face.mode === 'split' && face.image) {
        loadImageToTexture(face.image)
          .then((base) => {
            if (cancelled) { base.dispose(); return; }
            const subs = new Array(9);
            for (let row = 0; row < 3; row++) {
              for (let col = 0; col < 3; col++) {
                subs[row * 3 + col] = subTextureFor(base, col, row);
              }
            }
            // Replace any prior cache entry for this face.
            const prior = cacheRef.current[face.id];
            if (prior) prior.ownTextures.forEach((t) => t && t.dispose());
            cacheRef.current[face.id] = {
              key,
              ownTextures: [base, ...subs],
              subs,
            };
            bump((v) => v + 1);
          })
          .catch(() => {});
      } else if (face.mode === 'mosaic' && face.images?.length) {
        // Load 9 separate images. Any missing slot stays null.
        const promises = face.images.map((url) =>
          url ? loadImageToTexture(url).catch(() => null) : Promise.resolve(null),
        );
        Promise.all(promises).then((textures) => {
          if (cancelled) {
            textures.forEach((t) => t && t.dispose());
            return;
          }
          const subs = new Array(9).fill(null);
          for (let i = 0; i < 9; i++) subs[i] = textures[i] || null;

          const prior = cacheRef.current[face.id];
          if (prior) prior.ownTextures.forEach((t) => t && t.dispose());
          cacheRef.current[face.id] = {
            key,
            ownTextures: textures.filter(Boolean),
            subs,
          };
          bump((v) => v + 1);
        });
      }
    });

    return () => { cancelled = true; };
  }, [faces]);

  return useMemo(() => {
    const out = {};
    for (const [id, entry] of Object.entries(cacheRef.current)) {
      out[id] = entry.subs;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);
}

function explodeOffsetFor(gx, gy, gz, amount) {
  const len = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
  return [gx / len * amount, gy / len * amount, gz / len * amount];
}

export default function RubiksCube() {
  const groupRef = useRef();
  const { faces, autoRotate, rotateSpeed, explode } = useStore();
  const faceTextures = useFaceTextures(faces);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.4 * rotateSpeed;
      groupRef.current.rotation.x += delta * 0.12 * rotateSpeed;
    }
  });

  return (
    <group ref={groupRef}>
      {CUBIE_POSITIONS.map(([gx, gy, gz]) => {
        const [ex, ey, ez] = explodeOffsetFor(gx, gy, gz, explode);
        return (
          <Cubie
            key={`${gx},${gy},${gz}`}
            gridPos={[gx, gy, gz]}
            position={[gx * SPACING + ex, gy * SPACING + ey, gz * SPACING + ez]}
            faceTextures={faceTextures}
          />
        );
      })}
    </group>
  );
}
