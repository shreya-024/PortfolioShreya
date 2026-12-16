import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { STOP_X, PROP_OFFSET } from '../story';
import { scroll, world } from '../scroll';
import { projects } from '../data/projects';
import { makeLabel, makeProjectScreen } from './textures';

const m = (color, o = {}) => <meshStandardMaterial color={color} roughness={0.75} {...o} />;

function Sign({ text, bg, fg, position, size = [1.5, 0.47], fontSize = 72, rotation = [0, 0, 0] }) {
  const map = useMemo(() => makeLabel(text, { bg, fg, size: fontSize }), [text, bg, fg, fontSize]);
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
  const experience = useRef();
  useFrame(() => {
    if (experience.current) experience.current.visible = scroll.smooth < 0.7;
  });
  const nodes = useMemo(
    () => [
      [-0.72, 0.08, 0],
      [-0.36, 0.38, 0.05],
      [0, 0.16, -0.05],
      [0.36, 0.4, 0.05],
      [0.72, 0.08, 0],
    ],
    []
  );
  const lines = useMemo(() => {
    const pts = [];
    [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]].forEach(([a, b]) => {
      pts.push(new THREE.Vector3(...nodes[a]), new THREE.Vector3(...nodes[b]));
    });
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [nodes]);
  return (
    <group ref={experience} position={[STOP_X.experience + PROP_OFFSET, 0, -1.7]}>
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
        <group key={x} position={[x, 0.75, 0.68]}>
          <RoundedBox args={[0.42, 0.42, 0.06]} radius={0.05} position={[0, 0, -0.035]}>
            {m('#cfbaf6')}
          </RoundedBox>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.29, 0.29]} />
            <meshBasicMaterial color="#fff0c7" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group position={[-0.4, 0, 1.35]}>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.035, 0.05, 1.45, 8]} />
          {m('#cfa98c')}
        </mesh>
        <Sign text="CoachIn '26" bg="#ffffff" fg="#a98ae8" position={[0, 1.38, 0.08]} size={[0.82, 0.24]} fontSize={46} />
        <Sign text="Placement Coordinator" bg="#f7a8b8" fg="#ffffff" position={[0, 0.96, 0.08]} size={[0.82, 0.24]} fontSize={42} />
        <Sign text="AI Durg" bg="#cfbaf6" fg="#ffffff" position={[0, 0.54, 0.08]} size={[0.82, 0.24]} fontSize={46} />
      </group>
      <group position={[0, 1.92, 2.35]}>
        {nodes.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshStandardMaterial color={i % 2 ? '#f08aa4' : '#a98ae8'} emissive={i % 2 ? '#f08aa4' : '#a98ae8'} emissiveIntensity={0.25} />
          </mesh>
        ))}
        <lineSegments geometry={lines}>
          <lineBasicMaterial color="#c6b5ea" transparent opacity={0.24} />
        </lineSegments>
      </group>
    </group>
  );
}

// 2. Projects: one floating monitor per entry in projects.js
function Monitor({ project, position, active, scale }) {
  const map = useMemo(() => makeProjectScreen(project.title, project.color), [project]);
  return (
    <Float speed={1.1} floatIntensity={0.06} rotationIntensity={0.03} position={position}>
      <group scale={scale}>
        <RoundedBox args={[1.5, 0.98, 0.08]} radius={0.06}>
          {m(active ? '#fff3e6' : '#c6bfd3', { roughness: 0.4 })}
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.38, 0.86]} />
          <meshBasicMaterial map={map} toneMapped={false} transparent={!active} opacity={active ? 1 : 0.52} />
        </mesh>
        <mesh position={[0, -0.62, -0.02]}>
          <cylinderGeometry args={[0.04, 0.06, 0.25, 10]} />
          {m(active ? project.color : '#a99bbd')}
        </mesh>
      </group>
    </Float>
  );
}

function Projects({ mobile }) {
  const list = projects.slice(0, 5);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const onProjectChange = (event) => setActive(event.detail % list.length);
    window.addEventListener('portfolio-project-change', onProjectChange);
    return () => window.removeEventListener('portfolio-project-change', onProjectChange);
  }, [list.length]);
  return (
    <group position={[STOP_X.projects + PROP_OFFSET - 0.35, 0, -1.7]}>
      {list.map((p, i) => {
        const isActive = i === active;
        const position = mobile
          ? [isActive ? 0 : 0.32, isActive ? 2.0 : 2.22, isActive ? 0.6 : -0.45]
          : [isActive ? 0 : 0.32, isActive ? 1.02 : 1.24, isActive ? 0.55 : -0.45];
        return <Monitor key={p.id} project={p} position={position} active={isActive} scale={isActive ? 0.78 : 0.56} />;
      })}
      <mesh position={[0, 0.03, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.9, 40]} />
        {m('#f9c9d9', { roughness: 1 })}
      </mesh>
    </group>
  );
}

// 3. Achievements: a podium with a trophy and confetti
function OrbitStar({ radius, speed, height, phase, depth, color = '#ffd37a', scale = 1 }) {
  const ref = useRef();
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
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const angle = clock.elapsedTime * speed + phase;
    ref.current.position.set(Math.cos(angle) * radius, height + Math.sin(angle * 1.8 + phase) * 0.08, depth + Math.sin(angle) * radius * 0.22);
    ref.current.rotation.z = angle * 0.35;
  });
  return (
    <mesh ref={ref} geometry={geo} scale={scale}>
      <meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={0.35} />
    </mesh>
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
    <group position={[STOP_X.achievements + PROP_OFFSET - 1.6, 0, -1.6]}>
      <RoundedBox args={[1.6, 0.35, 1.0]} radius={0.06} position={[0, 0.18, 0]}>
        {m('#cfbaf6')}
      </RoundedBox>
      <RoundedBox args={[0.9, 0.5, 0.9]} radius={0.06} position={[0, 0.6, 0]}>
        {m('#f7a8b8')}
      </RoundedBox>
      <mesh geometry={cup} position={[0, 0.85, 0]} scale={1.15}>
        <meshStandardMaterial color="#ffd37a" roughness={0.25} metalness={0.5} emissive="#ffcf70" emissiveIntensity={0.2} side={THREE.DoubleSide} />
      </mesh>
      <OrbitStar radius={0.58} speed={0.42} height={2.2} phase={0} depth={0.18} scale={0.4} color="#ff9fbe" />
      <OrbitStar radius={0.88} speed={-0.3} height={2.72} phase={2.1} depth={0} scale={0.36} color="#b79cff" />
      <OrbitStar radius={1.16} speed={0.22} height={2.2} phase={4.2} depth={-0.18} scale={0.32} />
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
      <group position={[-1.8, 0, 2.9]}>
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
    </group>
  );
}

export default function Stops({ mobile = false }) {
  return (
    <>
      <Experience />
      <Projects mobile={mobile} />
      <Achievements />
      <Contact />
    </>
  );
}
