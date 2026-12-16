import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { STOP_X, PROP_OFFSET } from '../story';
import { world } from '../scroll';
import { projects } from '../data/projects';
import { makeLabel, makeProjectScreen } from './textures';

const m = (color, o = {}) => <meshStandardMaterial color={color} roughness={0.75} {...o} />;

function Sign({ text, bg, fg, position, size = [1.5, 0.47], rotation = [0, 0, 0] }) {
  const map = useMemo(() => makeLabel(text, { bg, fg }), [text, bg, fg]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  );
}

function Glow({ color = '#ffe6a8', size = [0.3, 0.3] }) {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.emissiveIntensity = 0.35 + world.night * 1.6;
  });
  return (
    <>
      <planeGeometry args={size} />
      <meshStandardMaterial ref={ref} color={color} emissive={color} emissiveIntensity={0.4} />
    </>
  );
}

// 1. Experience: a little mentor hub with an AI network floating above
function Experience() {
  const nodes = useMemo(
    () => [
      [0, 2.5, 0],
      [-0.8, 2.2, 0.2],
      [0.8, 2.3, -0.1],
      [-0.4, 2.9, -0.2],
      [0.5, 2.9, 0.2],
      [1.2, 2.8, 0],
      [-1.2, 2.7, 0],
    ],
    []
  );
  const lines = useMemo(() => {
    const pts = [];
    [[0, 1], [0, 2], [0, 3], [0, 4], [3, 4], [4, 5], [2, 5], [1, 6], [3, 6], [1, 3]].forEach(([a, b]) => {
      pts.push(new THREE.Vector3(...nodes[a]), new THREE.Vector3(...nodes[b]));
    });
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [nodes]);
  return (
    <group position={[STOP_X.experience + PROP_OFFSET, 0, -1.7]}>
      <RoundedBox args={[2.0, 1.3, 1.3]} radius={0.08} position={[0, 0.65, 0]}>
        {m('#fff3e6')}
      </RoundedBox>
      <mesh position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.65, 0.8, 4]} />
        {m('#f7a8b8')}
      </mesh>
      <RoundedBox args={[0.38, 0.65, 0.06]} radius={0.04} position={[0, 0.33, 0.66]}>
        {m('#cfbaf6')}
      </RoundedBox>
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.75, 0.66]}>
          <Glow />
        </mesh>
      ))}
      <Sign text="CoachIn '26" bg="#ffffff" fg="#a98ae8" position={[0, 1.05, 0.67]} size={[1.0, 0.31]} />
      <Sign text="AI Durg" bg="#cfbaf6" fg="#ffffff" position={[1.5, 0.45, 0.5]} size={[0.9, 0.28]} rotation={[0, -0.3, 0]} />
      <group>
        {nodes.map((p, i) => (
          <Float key={i} speed={1.5} floatIntensity={0.25} rotationIntensity={0}>
            <mesh position={p}>
              <sphereGeometry args={[0.09, 14, 12]} />
              <meshStandardMaterial color={i % 2 ? '#f08aa4' : '#a98ae8'} emissive={i % 2 ? '#f08aa4' : '#a98ae8'} emissiveIntensity={0.5} />
            </mesh>
          </Float>
        ))}
        <lineSegments geometry={lines}>
          <lineBasicMaterial color="#a98ae8" transparent opacity={0.55} />
        </lineSegments>
      </group>
    </group>
  );
}

// 2. Projects: one floating monitor per entry in projects.js
function Monitor({ project, position }) {
  const map = useMemo(() => makeProjectScreen(project.title, project.color), [project]);
  return (
    <Float speed={1.4} floatIntensity={0.5} rotationIntensity={0.15} position={position}>
      <group>
        <RoundedBox args={[1.5, 0.98, 0.08]} radius={0.06}>
          {m('#fff3e6', { roughness: 0.4 })}
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.38, 0.86]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.62, -0.02]}>
          <cylinderGeometry args={[0.04, 0.06, 0.25, 10]} />
          {m(project.color)}
        </mesh>
      </group>
    </Float>
  );
}

function Projects() {
  const list = projects.slice(0, 5);
  const n = list.length;
  return (
    <group position={[STOP_X.projects + PROP_OFFSET, 0, -1.7]}>
      {list.map((p, i) => {
        const a = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2;
        return <Monitor key={p.id} project={p} position={[a * 1.35, 1.6 + Math.abs(a) * -0.25 + (i % 2) * 0.35, -Math.abs(a) * 0.4]} />;
      })}
      <mesh position={[0, 0.03, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 40]} />
        {m('#f9c9d9', { roughness: 1 })}
      </mesh>
      <Sparkles count={24} scale={[3.6, 2.4, 1.5]} position={[0, 1.6, 0]} size={3} speed={0.3} color="#ffffff" />
    </group>
  );
}

// 3. Achievements: a podium with a trophy and confetti
function Star({ position, color = '#ffd37a', scale = 1 }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.2 : 0.5;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
  }, []);
  return (
    <Float speed={2} floatIntensity={0.6} rotationIntensity={1}>
      <mesh geometry={geo} position={position} scale={scale}>
        <meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={0.35} />
      </mesh>
    </Float>
  );
}

function Achievements() {
  const cup = useMemo(() => {
    const pts = [
      [0.0, 0.0], [0.28, 0.0], [0.3, 0.05], [0.12, 0.1], [0.08, 0.35], [0.2, 0.42], [0.4, 0.75], [0.42, 0.95], [0.0, 0.95],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 28);
  }, []);
  return (
    <group position={[STOP_X.achievements + PROP_OFFSET, 0, -1.6]}>
      <RoundedBox args={[1.6, 0.35, 1.0]} radius={0.06} position={[0, 0.18, 0]}>
        {m('#cfbaf6')}
      </RoundedBox>
      <RoundedBox args={[0.9, 0.5, 0.9]} radius={0.06} position={[0, 0.6, 0]}>
        {m('#f7a8b8')}
      </RoundedBox>
      <mesh geometry={cup} position={[0, 0.85, 0]} scale={1.15}>
        <meshStandardMaterial color="#ffd37a" roughness={0.25} metalness={0.5} emissive="#ffcf70" emissiveIntensity={0.2} side={THREE.DoubleSide} />
      </mesh>
      <Star position={[-1.0, 2.1, 0.2]} scale={0.5} color="#ff9fbe" />
      <Star position={[1.0, 2.4, 0]} scale={0.42} color="#b79cff" />
      <Star position={[0.0, 2.7, -0.2]} scale={0.38} />
      <Sparkles count={40} scale={[3.2, 2.6, 2]} position={[0, 1.7, 0]} size={4} speed={0.5} color="#ffe9a8" />
    </group>
  );
}

// 4. Contact: a cottage and a mailbox with letters floating out
function Contact() {
  return (
    <group position={[STOP_X.contact + PROP_OFFSET, 0, -1.7]}>
      <RoundedBox args={[2.1, 1.3, 1.4]} radius={0.08} position={[0, 0.65, 0]}>
        {m('#ffe9f0')}
      </RoundedBox>
      <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.75, 0.9, 4]} />
        {m('#a98ae8')}
      </mesh>
      <RoundedBox args={[0.42, 0.7, 0.06]} radius={0.04} position={[0, 0.36, 0.72]}>
        {m('#f7a8b8')}
      </RoundedBox>
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.8, 0.72]}>
          <Glow />
        </mesh>
      ))}
      {/* mailbox */}
      <group position={[0.1, 0, 2.9]}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
          {m('#cfa98c')}
        </mesh>
        <RoundedBox args={[0.5, 0.34, 0.34]} radius={0.12} position={[0, 0.9, 0]}>
          {m('#f08aa4')}
        </RoundedBox>
        <mesh position={[0.28, 1.0, 0]}>
          <boxGeometry args={[0.04, 0.22, 0.04]} />
          {m('#ffd37a')}
        </mesh>
      </group>
      {[
        [-0.9, 2.3, 0.8, 0],
        [0.2, 2.8, 0.6, 1.4],
        [1.2, 2.4, 0.9, 2.6],
      ].map(([x, y, z, o], i) => (
        <Float key={i} speed={1.6 + o * 0.1} floatIntensity={0.8} rotationIntensity={0.6}>
          <group position={[x, y, z]}>
            <mesh>
              <boxGeometry args={[0.38, 0.26, 0.03]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.02, 0.02]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.2, 0.14, 3]} />
              <meshStandardMaterial color="#f7a8b8" roughness={0.5} />
            </mesh>
          </group>
        </Float>
      ))}
      <Sparkles count={30} scale={[3.6, 2.6, 2]} position={[0, 1.8, 0.5]} size={3.5} speed={0.35} color="#ffc6dc" />
    </group>
  );
}

export default function Stops() {
  return (
    <>
      <Experience />
      <Projects />
      <Achievements />
      <Contact />
    </>
  );
}
