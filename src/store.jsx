import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FACE_DEFS } from './lib/cube.js';

// Each face is one of:
//   { mode: 'empty',  image: null, images: [], names: [] }
//   { mode: 'split',  image: <blobUrl>, images: [], names: [<name>] }
//   { mode: 'mosaic', image: null, images: [<9 blobUrls>], names: [<9 names>] }
//
// 'split'  = one photo sliced into a 3x3 grid across the face.
// 'mosaic' = nine distinct photos, one per sticker.

const StoreContext = createContext(null);

const initialFaces = () =>
  Object.fromEntries(
    FACE_DEFS.map((f) => [f.id, { id: f.id, mode: 'empty', image: null, images: [], names: [] }]),
  );

function revokeFace(face) {
  if (!face) return;
  if (face.image && face.image.startsWith('blob:')) URL.revokeObjectURL(face.image);
  if (face.images?.length) {
    for (const u of face.images) {
      if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
    }
  }
}

export function StoreProvider({ children }) {
  const [faces, setFaces] = useState(initialFaces);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotateSpeed, setRotateSpeed] = useState(1);
  const [explode, setExplode] = useState(0);

  // Last operation summary so the UI can confirm a bulk drop ("9+9+2 across 4 faces").
  const [lastDistribution, setLastDistribution] = useState(null);

  useEffect(() => {
    return () => {
      Object.values(faces).forEach(revokeFace);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setFaceImage = useCallback((faceId, file) => {
    setFaces((prev) => {
      revokeFace(prev[faceId]);
      const url = file ? URL.createObjectURL(file) : null;
      return {
        ...prev,
        [faceId]: file
          ? { id: faceId, mode: 'split', image: url, images: [], names: [file.name] }
          : { id: faceId, mode: 'empty', image: null, images: [], names: [] },
      };
    });
  }, []);

  const clearFace = useCallback((faceId) => {
    setFaces((prev) => {
      revokeFace(prev[faceId]);
      return { ...prev, [faceId]: { id: faceId, mode: 'empty', image: null, images: [], names: [] } };
    });
  }, []);

  const clearAll = useCallback(() => {
    setFaces((prev) => {
      Object.values(prev).forEach(revokeFace);
      return initialFaces();
    });
    setLastDistribution(null);
  }, []);

  // Core bulk distribute: groups of 9 → mosaic faces, remainder → split faces.
  const distributeImages = useCallback((files) => {
    if (!files || !files.length) return;

    setFaces((prev) => {
      Object.values(prev).forEach(revokeFace);
      const next = initialFaces();

      const summary = { mosaic: 0, split: 0, used: 0, total: files.length, dropped: 0 };
      let cursor = 0;
      let faceIdx = 0;

      // 1. Pull as many groups-of-9 as we have files AND faces for.
      while (faceIdx < FACE_DEFS.length && files.length - cursor >= 9) {
        const slice = files.slice(cursor, cursor + 9);
        const fid = FACE_DEFS[faceIdx].id;
        next[fid] = {
          id: fid,
          mode: 'mosaic',
          image: null,
          images: slice.map((f) => URL.createObjectURL(f)),
          names: slice.map((f) => f.name),
        };
        cursor += 9;
        faceIdx++;
        summary.mosaic++;
        summary.used += 9;
      }

      // 2. Remainder (1..8 files): each takes its own face in split mode.
      while (faceIdx < FACE_DEFS.length && cursor < files.length) {
        const file = files[cursor];
        const fid = FACE_DEFS[faceIdx].id;
        next[fid] = {
          id: fid,
          mode: 'split',
          image: URL.createObjectURL(file),
          images: [],
          names: [file.name],
        };
        cursor++;
        faceIdx++;
        summary.split++;
        summary.used++;
      }

      summary.dropped = files.length - cursor;
      setLastDistribution(summary);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      faces,
      setFaceImage,
      clearFace,
      clearAll,
      distributeImages,
      autoRotate, setAutoRotate,
      rotateSpeed, setRotateSpeed,
      explode, setExplode,
      lastDistribution,
    }),
    [faces, setFaceImage, clearFace, clearAll, distributeImages, autoRotate, rotateSpeed, explode, lastDistribution],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
