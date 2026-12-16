import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { scroll, world, lerp } from '../scroll';
import { charX } from '../story';

// deterministic random so the world is the same every load
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

const DAY = { top: '#cdb9f8', bot: '#ffe6ee', fog: '#fbe3ee', hemiSky: '#fff3f8', hemiGround: '#d8c3f2', sun: '#fff0e0' };
const NIGHT = { top: '#0f0a22', bot: '#3b2766', fog: '#2a1d4d', hemiSky: '#7b78e6', hemiGround: '#2c2150', sun: '#a9b8ff' };

const c1 = new THREE.Color();
const c2 = new THREE.Color();
const mix = (a, b, t, out) => out.set(a).lerp(c2.set(b), t);

export function Atmosphere({ shadows }) {
  const { scene } = useThree();
  const hemi = useRef();
  const sun = useRef();
  const ambient = useRef();
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } },
        vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: [
          'uniform vec3 top;',
          'uniform vec3 bot;',
          'varying vec3 vP;',
          'void main(){',
          '  float h = clamp(vP.y*1.6+0.1,0.0,1.0);',
          '  gl_FragColor = vec4(mix(bot, top, pow(h,0.7)), 1.0);',
          '  #include <colorspace_fragment>',
          '}',
        ].join('\n'),
      }),
    []
  );
  const sky = useRef();
  const stars = useRef();
  const sunDisc = useRef();
  const moon = useRef();

  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(DAY.fog, 14, 55);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    world.night += (world.target - world.night) * (1 - Math.exp(-dt * 2.5));
    const n = world.night;
    const cx = charX(scroll.smooth);

    mix(DAY.top, NIGHT.top, n, skyMat.uniforms.top.value);
    mix(DAY.bot, NIGHT.bot, n, skyMat.uniforms.bot.value);
    mix(DAY.fog, NIGHT.fog, n, scene.fog.color);
    sky.current.position.copy(camera.position);

    mix(DAY.hemiSky, NIGHT.hemiSky, n, hemi.current.color);
    mix(DAY.hemiGround, NIGHT.hemiGround, n, hemi.current.groundColor);
    hemi.current.intensity = lerp(1.25, 0.55, n);
    ambient.current.intensity = lerp(0.35, 0.18, n);

    mix(DAY.sun, NIGHT.sun, n, sun.current.color);
    sun.current.intensity = lerp(2.1, 0.9, n);
    sun.current.position.set(cx + 4, 8, 5.5);
    sun.current.target.position.set(cx, 0, 0);
    sun.current.target.updateMatrixWorld();

    stars.current.visible = n > 0.2;
    stars.current.position.set(camera.position.x, 0, camera.position.z);
    sunDisc.current.visible = n < 0.6;
    moon.current.visible = n >= 0.6;
    sunDisc.current.position.set(cx + 16, 11, -38);
    moon.current.position.set(cx + 16, 11, -38);
  });

  return (
    <>
      <mesh ref={sky} renderOrder={-10} frustumCulled={false} material={skyMat}>
        <sphereGeometry args={[90, 24, 16]} />
      </mesh>
      <group ref={stars}>
        <Stars radius={70} depth={25} count={1400} factor={4} saturation={0.4} fade speed={0.6} />
      </group>
      <mesh ref={sunDisc}>
        <sphereGeometry args={[3.2, 24, 16]} />
        <meshBasicMaterial color="#fff2c9" fog={false} />
      </mesh>
      <mesh ref={moon}>
        <sphereGeometry args={[2.6, 24, 16]} />
        <meshBasicMaterial color="#f4f0ff" fog={false} />
      </mesh>
      <hemisphereLight ref={hemi} />
      <ambientLight ref={ambient} />
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0006}
      />
    </>
  );
}

const BLOSSOM = ['#f9b8cc', '#ffd0dc', '#cfb9f6', '#bfe6d2', '#ffc6b8'];

function Trees({ count }) {
  const trunk = useRef();
  const canopy = useRef();
  const data = useMemo(() => {
    const r = rng(42);
    const out = [];
    for (let i = 0; i < count; i++) {
      let x = -9 + r() * 52;
      const z = -3.6 - r() * 9;
      if (Math.abs(x) < 3 && z > -6) x += 5; // keep the desk area open
      out.push({ x, z, s: 0.8 + r() * 0.9, c: BLOSSOM[Math.floor(r() * BLOSSOM.length)] });
    }
    return out;
  }, [count]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    data.forEach((d, i) => {
      m.compose(new THREE.Vector3(d.x, 0.45 * d.s, d.z), new THREE.Quaternion(), new THREE.Vector3(d.s, d.s, d.s));
      trunk.current.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(d.x, 1.35 * d.s, d.z), new THREE.Quaternion(), new THREE.Vector3(d.s * 1.1, d.s * 0.95, d.s * 1.1));
      canopy.current.setMatrixAt(i, m);
      canopy.current.setColorAt(i, col.set(d.c));
    });
    trunk.current.instanceMatrix.needsUpdate = true;
    canopy.current.instanceMatrix.needsUpdate = true;
    canopy.current.instanceColor.needsUpdate = true;
  }, [data]);
  return (
    <>
      <instancedMesh ref={trunk} args={[null, null, count]}>
        <cylinderGeometry args={[0.07, 0.11, 0.9, 8]} />
        <meshStandardMaterial color="#b88a7a" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={canopy} args={[null, null, count]}>
        <icosahedronGeometry args={[0.65, 2]} />
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>
    </>
  );
}

function Flowers({ count }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const r = rng(7);
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    const palette = ['#ff9fbe', '#ffffff', '#b79cff', '#ffd37a'];
    for (let i = 0; i < count; i++) {
      const front = r() > 0.55;
      const z = front ? 1.4 + r() * 1.8 : -(0.9 + r() * 1.4);
      m.compose(new THREE.Vector3(-8 + r() * 48, 0.07, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1).multiplyScalar(0.8 + r() * 0.8));
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(i, col.set(palette[Math.floor(r() * palette.length)]));
    }
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [count]);
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <sphereGeometry args={[0.07, 8, 6]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

function Stones() {
  const ref = useRef();
  const n = 34;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      m.compose(new THREE.Vector3(1.9 + i * 0.82, 0.012, 0.02 + Math.sin(i * 1.7) * 0.06), new THREE.Quaternion(), new THREE.Vector3(1, 1, 0.8));
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[null, null, n]}>
      <cylinderGeometry args={[0.34, 0.34, 0.025, 20]} />
      <meshStandardMaterial color="#fff4e8" roughness={0.9} />
    </instancedMesh>
  );
}

function Hills() {
  const hills = useMemo(() => {
    const r = rng(11);
    const cols = ['#d9c8f3', '#f6c6d8', '#c9ead8', '#e6d6fa'];
    return Array.from({ length: 14 }, (_, i) => ({
      x: -20 + i * 6.2 + r() * 3,
      z: -24 - r() * 12,
      s: 7 + r() * 6,
      c: cols[i % cols.length],
    }));
  }, []);
  return (
    <>
      {hills.map((h, i) => (
        <mesh key={i} position={[h.x, -h.s * 0.45, h.z]} scale={[h.s * 1.6, h.s, h.s * 1.2]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color={h.c} roughness={1} />
        </mesh>
      ))}
    </>
  );
}

function Clouds({ count }) {
  const group = useRef();
  const clouds = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: count }, (_, i) => ({
      x: -14 + i * (60 / count) + r() * 4,
      y: 6 + r() * 4,
      z: -16 - r() * 8,
      s: 0.9 + r() * 0.9,
    }));
  }, [count]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current.children.forEach((c, i) => {
      c.position.y = clouds[i].y + Math.sin(t * 0.25 + i) * 0.25;
    });
  });
  return (
    <group ref={group}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={c.s}>
          {[
            [0, 0, 0, 1.3],
            [1.3, -0.15, 0.1, 1.0],
            [-1.3, -0.2, 0, 0.95],
            [0.5, 0.5, 0, 0.9],
          ].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]}>
              <sphereGeometry args={[r, 16, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={1} emissive="#ffffff" emissiveIntensity={0.15} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function Ground({ shadows }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, 0, -14]} receiveShadow={shadows}>
      <planeGeometry args={[220, 100]} />
      <meshStandardMaterial color="#f4e6f3" roughness={1} />
    </mesh>
  );
}

export default function World({ lite, shadows }) {
  return (
    <>
      <Atmosphere shadows={shadows} />
      <Ground shadows={shadows} />
      <Stones />
      <Hills />
      <Trees count={lite ? 22 : 44} />
      <Flowers count={lite ? 80 : 170} />
      <Clouds count={lite ? 5 : 9} />
    </>
  );
}
