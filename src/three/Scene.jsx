import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { scroll, world, sampleKeys, smooth01, lerp } from '../scroll';
import { charX, DESK_CAM } from '../story';
import Character from './Character';
import DeskSet from './DeskSet';
import World from './World';
import Stops from './Stops';

function CameraRig() {
  const { camera, size, pointer } = useThree();
  const tmp = useRef({ p: new THREE.Vector3(), l: new THREE.Vector3() });

  useFrame((state) => {
    const p = scroll.smooth;
    const t = state.clock.elapsedTime;
    const portrait = size.width / size.height < 0.95;

    // desk camera blends into a side-follow camera as she starts walking
    const d = sampleKeys(DESK_CAM, p);
    const cx = charX(p);
    const f = [cx + 2.2, 1.55, 4.5, cx + 0.2, 1.0, 0];
    const w = smooth01((p - 0.4) / 0.1);
    const v = d.map((a, i) => a + (f[i] - a) * w);
    const wins = smooth01((p - 0.81) / 0.025) * (1 - smooth01((p - 0.92) / 0.02));

    const { p: pos, l: look } = tmp.current;
    look.set(v[3], v[4], v[5]);
    pos.set(v[0], v[1], v[2]);
    // Center the avatar and trophy in the stage area beside the Wins card.
    pos.x += wins * 0.48;
    look.x += wins * 0.48;
    if (portrait) look.y -= wins * 0.38;
    // pull back on tall screens so she still fits
    if (portrait) pos.sub(look).multiplyScalar(1.45).add(look);

    pos.x += pointer.x * 0.22;
    pos.y += pointer.y * 0.1 + Math.sin(t * 0.6) * 0.015;
    camera.position.copy(pos);
    camera.lookAt(look);

    // shift her to the left/top so the glass cards have room
    const hero = 1 - smooth01((p - 0.04) / 0.14);
    camera.fov = portrait ? 46 : 35;
    const ox = portrait ? 0 : lerp(0.2, -0.14, hero) * size.width;
    const oy = portrait ? lerp(0.2, 0.05, hero) * size.height : 0;
    camera.setViewOffset(size.width, size.height, ox, oy, size.width, size.height);
  });
  return null;
}

function ReadySignal({ onReady }) {
  const n = useRef(0);
  useFrame(() => {
    if (n.current === 3) onReady();
    n.current++;
  });
  return null;
}

export default function Scene({ dark, mobile, onReady }) {
  const [dpr, setDpr] = useState(mobile ? 1.5 : 1.75);
  const shadows = !mobile;

  useEffect(() => {
    world.target = dark ? 1 : 0;
  }, [dark]);

  return (
    <Canvas
      className="!fixed inset-0 z-0"
      dpr={[1, dpr]}
      shadows={shadows ? 'soft' : false}
      flat
      camera={{ fov: 35, near: 0.1, far: 160, position: [0.45, 1.42, 2.1] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.4))} />
      <Suspense fallback={null}>
        <World lite={mobile} shadows={shadows} />
        <DeskSet shadows={shadows} />
        <Stops mobile={mobile} />
        <Character shadows={shadows} />
        <CameraRig />
        <ReadySignal onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
