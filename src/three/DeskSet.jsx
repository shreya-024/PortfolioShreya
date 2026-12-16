import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { scroll, world, smooth01 } from '../scroll';
import { sitAmount } from '../story';
import { makeScreen, makeGlyph } from './textures';

const mat = (color, o = {}) => <meshStandardMaterial color={color} roughness={0.7} {...o} />;

function Heart({ color = '#ff8fb0', scale = 1 }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.3);
    s.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5);
    return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 });
  }, []);
  return (
    <mesh geometry={geo} scale={scale}>
      <meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={0.25} />
    </mesh>
  );
}

function Laptop() {
  const screen = useMemo(() => makeScreen('#f7a8b8', 4), []);
  return (
    <group position={[0, 0.77, 0.62]}>
      <RoundedBox args={[0.5, 0.02, 0.34]} radius={0.008} position={[0, 0.01, 0]}>
        {mat('#f4f1f8', { roughness: 0.35 })}
      </RoundedBox>
      {/* keys */}
      <mesh position={[0, 0.022, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.18]} />
        <meshStandardMaterial color="#d9d3e6" roughness={0.8} />
      </mesh>
      {/* lid hinged at the back edge, leaning away from her */}
      <group position={[0, 0.02, 0.17]} rotation={[0.28, 0, 0]}>
        <RoundedBox args={[0.5, 0.33, 0.014]} radius={0.007} position={[0, 0.165, 0]}>
          {mat('#f4f1f8', { roughness: 0.35 })}
        </RoundedBox>
        {/* screen faces her (-z) */}
        <mesh position={[0, 0.165, -0.0075]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.46, 0.29]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        {/* heart sticker on the back */}
        <group position={[0, 0.17, 0.012]} rotation={[0, 0, 0]}>
          <Heart scale={0.09} />
        </group>
      </group>
    </group>
  );
}

function Chair() {
  const g = useRef();
  useFrame(() => {
    const sit = sitAmount(scroll.smooth);
    g.current.position.z = -0.04 - (1 - sit) * 0.6;
    g.current.rotation.y = (1 - sit) * 0.5;
  });
  return (
    <group ref={g} position={[0, 0, -0.04]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.27, 0.25, 0.06, 28]} />
        {mat('#cfbaf6', { roughness: 0.6 })}
      </mesh>
      <RoundedBox args={[0.46, 0.46, 0.06]} radius={0.03} position={[0, 0.58, -0.27]} rotation={[-0.08, 0, 0]}>
        {mat('#cfbaf6', { roughness: 0.6 })}
      </RoundedBox>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.3, 10]} />
        {mat('#6d5a85', { roughness: 0.4 })}
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0.15, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.014, 0.014, 0.3, 8]} />
              {mat('#6d5a85', { roughness: 0.4 })}
            </mesh>
            <mesh position={[0.29, 0.022, 0]}>
              <sphereGeometry args={[0.025, 10, 8]} />
              {mat('#3a2a4f')}
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Lamp() {
  const light = useRef();
  useFrame(() => {
    light.current.intensity = 0.2 + world.night * 2.2;
  });
  return (
    <group position={[-0.58, 0.77, 0.52]}>
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.03, 20]} />
        {mat('#f7a8b8')}
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.009, 0.009, 0.38, 8]} />
        {mat('#f7a8b8')}
      </mesh>
      <mesh position={[0.05, 0.4, 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.1, 0.12, 20, 1, true]} />
        <meshStandardMaterial color="#fff0c9" side={THREE.DoubleSide} emissive="#ffe6a8" emissiveIntensity={0.6} />
      </mesh>
      <pointLight ref={light} position={[0.08, 0.34, 0.05]} color="#ffd9a0" distance={3} decay={2} />
    </group>
  );
}

function Mug() {
  return (
    <group position={[0.62, 0.77, 0.5]}>
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.04, 0.035, 0.09, 18]} />
        {mat('#fff6ee')}
      </mesh>
      <mesh position={[0.048, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.022, 0.007, 8, 14]} />
        {mat('#fff6ee')}
      </mesh>
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.034, 18]} />
        {mat('#b87a5a')}
      </mesh>
      <Sparkles count={6} scale={[0.1, 0.25, 0.1]} position={[0, 0.2, 0]} size={2.5} speed={0.4} color="#ffffff" opacity={0.7} />
    </group>
  );
}

function Plant() {
  return (
    <group position={[0.78, 0.77, 0.8]}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.07, 0.05, 0.12, 16]} />
        {mat('#f7a8b8')}
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 1.3) * 0.05, 0.2, Math.cos(i * 1.3) * 0.05]} rotation={[Math.cos(i * 1.3) * 0.5, 0, -Math.sin(i * 1.3) * 0.5]} scale={[0.5, 1.5, 0.3]}>
          <sphereGeometry args={[0.07, 12, 10]} />
          {mat(i % 2 ? '#9ae6c3' : '#7fd6b0')}
        </mesh>
      ))}
    </group>
  );
}

function Books() {
  return (
    <group position={[-0.7, 0.77, 0.85]} rotation={[0, 0.3, 0]}>
      {[
        ['#f7a8b8', 0.04, 0.26],
        ['#cfbaf6', 0.035, 0.24],
        ['#fff0c9', 0.03, 0.22],
      ].map(([c, h, w], i) => (
        <RoundedBox key={i} args={[w, h, 0.18]} radius={0.006} position={[0, 0.02 + i * 0.04, 0]} rotation={[0, i * 0.15, 0]}>
          {mat(c)}
        </RoundedBox>
      ))}
    </group>
  );
}

const GLYPHS = [
  ['{ }', '#f08aa4', [-0.9, 1.9, 0.2]],
  ['</>', '#a98ae8', [1.0, 2.0, -0.3]],
  ['AI', '#f08aa4', [-1.1, 1.3, 0.9]],
  ['01', '#7fd6b0', [1.15, 1.4, 0.7]],
  ['py', '#a98ae8', [0.3, 2.35, -0.2]],
  ['λ', '#f08aa4', [-0.5, 2.25, 0.5]],
  ['SQL', '#7fd6b0', [1.5, 1.0, 0.6]],
];

function GlyphField() {
  const sprites = useRef([]);
  const textures = useMemo(() => GLYPHS.map(([t, c]) => makeGlyph(t, c)), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const sit = sitAmount(scroll.smooth);
    const hero = smooth01((scroll.smooth - 0.03) / 0.12);
    sprites.current.forEach((s, i) => {
      if (!s) return;
      const base = GLYPHS[i][2];
      s.position.set(base[0], base[1] + Math.sin(t * 0.9 + i * 1.7) * 0.09, base[2] + Math.cos(t * 0.6 + i) * 0.05);
      s.material.opacity = sit * hero * 0.95;
      s.visible = s.material.opacity > 0.01;
    });
  });
  return (
    <group>
      {GLYPHS.map(([t], i) => (
        <sprite key={t} ref={(el) => (sprites.current[i] = el)} scale={[0.34, 0.34, 1]}>
          <spriteMaterial map={textures[i]} transparent depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

export default function DeskSet({ shadows }) {
  return (
    <group>
      {/* rug */}
      <mesh position={[0, 0.008, 0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={shadows}>
        <circleGeometry args={[2.1, 48]} />
        {mat('#f9c9d9', { roughness: 1 })}
      </mesh>
      <mesh position={[0, 0.012, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.75, 48]} />
        {mat('#fff1f5', { roughness: 1 })}
      </mesh>

      {/* desk */}
      <group position={[0, 0, 0.62]}>
        <RoundedBox args={[1.8, 0.06, 0.74]} radius={0.025} position={[0, 0.74, 0]} castShadow={shadows} receiveShadow={shadows}>
          {mat('#fff1e0', { roughness: 0.55 })}
        </RoundedBox>
        {[
          [-0.82, 0.3],
          [0.82, 0.3],
          [-0.82, -0.3],
          [0.82, -0.3],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.36, z]} castShadow={shadows}>
            <cylinderGeometry args={[0.03, 0.025, 0.72, 10]} />
            {mat('#e9b8c7', { roughness: 0.5 })}
          </mesh>
        ))}
      </group>
      <group position={[0, 0, 0]}>
        <Laptop />
        <Lamp />
        <Mug />
        <Plant />
        <Books />
      </group>
      <Chair />
      <GlyphField />
    </group>
  );
}
