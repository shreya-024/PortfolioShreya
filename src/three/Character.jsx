import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scroll, smooth01, lerp } from '../scroll';
import { charX, sitAmount } from '../story';

// Procedural stand-in for a rigged GLB. Same idea as a skeleton: nested pivots
// (hips > torso > head, shoulder > elbow, hip > knee) driven by scroll.
// Styled after the pink beanie + round glasses reference.

const C = {
  skin: '#ffd8c6',
  hoodie: '#f5a5a6',
  hoodieShade: '#ea8e9a',
  white: '#fffaf5',
  hair: '#2a2733',
  pants: '#c3aff0',
  sole: '#f8bfcf',
  beanie: '#fbc7c0',
  pom: '#ffe3df',
  blush: '#ff9fa8',
  frame: '#26222e',
};

function useMats() {
  return useMemo(() => {
    const m = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, ...extra });
    return {
      skin: m(C.skin, { roughness: 0.5 }),
      hoodie: m(C.hoodie, { roughness: 0.85 }),
      hoodieShade: m(C.hoodieShade, { roughness: 0.9 }),
      white: m(C.white, { roughness: 0.8 }),
      hair: m(C.hair, { roughness: 0.4 }),
      pants: m(C.pants, { roughness: 0.8 }),
      shoe: m('#ffffff', { roughness: 0.5 }),
      sole: m(C.sole, { roughness: 0.6 }),
      beanie: m(C.beanie, { roughness: 0.95 }),
      pom: m(C.pom, { roughness: 1 }),
      blush: new THREE.MeshStandardMaterial({ color: C.blush, roughness: 0.9, transparent: true, opacity: 0.55 }),
      eye: new THREE.MeshStandardMaterial({ color: '#15121b', roughness: 0.15, metalness: 0.1 }),
      shine: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      frame: m(C.frame, { roughness: 0.35 }),
      lens: new THREE.MeshStandardMaterial({ color: '#dff1ff', roughness: 0.05, transparent: true, opacity: 0.12 }),
      mouth: m('#c2566b', { roughness: 0.5 }),
    };
  }, []);
}

function Head({ mats, eyesRef }) {
  return (
    <group>
      {/* hair behind and around the face */}
      <mesh material={mats.hair} position={[0, 0.0, -0.05]} scale={[1.12, 1.02, 1.04]}>
        <sphereGeometry args={[0.41, 32, 24]} />
      </mesh>
      {/* head */}
      <mesh material={mats.skin} scale={[1.07, 0.97, 1]}>
        <sphereGeometry args={[0.4, 40, 32]} />
      </mesh>
      {/* ears */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={mats.skin} position={[s * 0.42, -0.04, 0]} scale={[0.5, 1, 0.8]}>
          <sphereGeometry args={[0.075, 16, 12]} />
        </mesh>
      ))}
      {/* side hair locks */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={mats.hair} position={[s * 0.4, 0.02, 0.1]} rotation={[0, 0, s * 0.1]} scale={[0.5, 1.5, 0.8]}>
          <sphereGeometry args={[0.1, 16, 12]} />
        </mesh>
      ))}
      {/* eyes (scaled for blinking) */}
      <group ref={eyesRef}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.165, -0.035, 0.345]}>
            <mesh material={mats.eye} scale={[1, 1.15, 0.55]}>
              <sphereGeometry args={[0.085, 24, 20]} />
            </mesh>
            <mesh material={mats.shine} position={[0.03, 0.04, 0.045]}>
              <sphereGeometry args={[0.024, 12, 10]} />
            </mesh>
            <mesh material={mats.shine} position={[-0.025, -0.035, 0.048]}>
              <sphereGeometry args={[0.012, 10, 8]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* eyebrows */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={mats.hair} position={[s * 0.17, 0.115, 0.365]} rotation={[0, 0, s * -0.18 + Math.PI / 2]}>
          <capsuleGeometry args={[0.009, 0.075, 4, 8]} />
        </mesh>
      ))}
      {/* round glasses */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.165, -0.035, 0.375]}>
          <mesh material={mats.frame}>
            <torusGeometry args={[0.135, 0.013, 12, 40]} />
          </mesh>
          <mesh material={mats.lens} position={[0, 0, -0.005]}>
            <circleGeometry args={[0.135, 32]} />
          </mesh>
          <mesh material={mats.frame} position={[s * 0.135, 0, -0.17]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.34, 6]} />
          </mesh>
        </group>
      ))}
      <mesh material={mats.frame} position={[0, -0.02, 0.385]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.06, 6]} />
      </mesh>
      {/* nose, blush, smile */}
      <mesh material={mats.skin} position={[0, -0.1, 0.392]} scale={[1, 0.8, 0.8]}>
        <sphereGeometry args={[0.026, 12, 10]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} material={mats.blush} position={[s * 0.255, -0.14, 0.3]} rotation={[0, s * 0.7, 0]} scale={[1.4, 0.8, 0.3]}>
          <sphereGeometry args={[0.07, 16, 12]} />
        </mesh>
      ))}
      <mesh material={mats.mouth} position={[0, -0.155, 0.382]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.055, 0.0085, 8, 24, Math.PI]} />
      </mesh>

      {/* beanie, tilted back like the reference */}
      <group position={[0, 0.1, -0.02]} rotation={[-0.2, 0, 0]}>
        <mesh material={mats.beanie}>
          <sphereGeometry args={[0.435, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        </mesh>
        <mesh material={mats.beanie} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 1.0, 1]}>
          <torusGeometry args={[0.4, 0.075, 16, 48]} />
        </mesh>
        {/* fluffy pom */}
        <group position={[0, 0.5, -0.05]}>
          <mesh material={mats.pom}>
            <sphereGeometry args={[0.13, 20, 16]} />
          </mesh>
          {[
            [0.09, 0.05, 0.04],
            [-0.08, 0.06, 0.05],
            [0.02, 0.1, -0.07],
            [-0.04, -0.07, 0.09],
            [0.08, -0.04, -0.07],
            [-0.09, -0.02, -0.06],
          ].map((p, i) => (
            <mesh key={i} material={mats.pom} position={p}>
              <sphereGeometry args={[0.065, 12, 10]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

function Arm({ mats, refUpper, refFore, side }) {
  return (
    <group ref={refUpper} position={[side * 0.27, 0.5, 0]}>
      <mesh material={mats.hoodie} position={[0, -0.13, 0]}>
        <capsuleGeometry args={[0.08, 0.14, 6, 12]} />
      </mesh>
      <group ref={refFore} position={[0, -0.26, 0]}>
        <mesh material={mats.hoodie} position={[0, -0.13, 0]}>
          <capsuleGeometry args={[0.078, 0.14, 6, 12]} />
        </mesh>
        <mesh material={mats.hoodieShade} position={[0, -0.255, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.045, 14]} />
        </mesh>
        <mesh material={mats.skin} position={[0, -0.31, 0.01]} scale={[1, 1.05, 0.85]}>
          <sphereGeometry args={[0.058, 14, 12]} />
        </mesh>
      </group>
    </group>
  );
}

function Leg({ mats, refThigh, refKnee, side }) {
  return (
    <group ref={refThigh} position={[side * 0.1, 0, 0]}>
      <mesh material={mats.pants} position={[0, -0.14, 0]}>
        <capsuleGeometry args={[0.085, 0.14, 6, 12]} />
      </mesh>
      <group ref={refKnee} position={[0, -0.28, 0]}>
        <mesh material={mats.pants} position={[0, -0.15, 0]}>
          <capsuleGeometry args={[0.075, 0.16, 6, 12]} />
        </mesh>
        {/* shoe */}
        <mesh material={mats.shoe} position={[0, -0.34, 0.05]} scale={[1, 0.7, 1.5]}>
          <sphereGeometry args={[0.09, 16, 12]} />
        </mesh>
        <mesh material={mats.sole} position={[0, -0.385, 0.05]} scale={[1.02, 0.35, 1.52]}>
          <sphereGeometry args={[0.09, 16, 10]} />
        </mesh>
      </group>
    </group>
  );
}

export default function Character({ shadows }) {
  const mats = useMats();
  const root = useRef();
  const hips = useRef();
  const torso = useRef();
  const head = useRef();
  const eyes = useRef();
  const armL = useRef();
  const foreL = useRef();
  const armR = useRef();
  const foreR = useRef();
  const thighL = useRef();
  const kneeL = useRef();
  const thighR = useRef();
  const kneeR = useRef();
  const blob = useRef();
  const st = useRef({ phase: 0, amp: 0, face: 0, prevX: 0, dir: 1 });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scroll.smooth;
    const s = st.current;

    const x = charX(p);
    const sit = sitAmount(p);
    const dx = x - s.prevX;
    s.prevX = x;
    const vx = dx / Math.max(dt, 1e-3);
    if (Math.abs(vx) > 0.4) s.dir = vx > 0 ? 1 : -1;

    // walking amount, eased so she settles into idle when scrolling stops
    s.amp += (Math.min(1, Math.abs(vx) / 1.3) - s.amp) * (1 - Math.exp(-dt * 7));
    s.phase += Math.abs(dx) * 5.4;
    const walk = s.amp * (1 - sit);
    const ph = s.phase;
    const sw = Math.sin(ph);
    const sw2 = Math.sin(ph + Math.PI);

    // facing: +z at desk, turns to +x to walk, waves at camera when idle at a stop
    const turnIn = smooth01((p - 0.43) / 0.05);
    const walking = smooth01(s.amp * 2.5);
    const facingTarget = lerp(0, lerp(0.5, s.dir * (Math.PI / 2), walking), turnIn);
    s.face += (facingTarget - s.face) * (1 - Math.exp(-dt * 6));

    root.current.position.x = x;
    root.current.rotation.y = s.face;

    // body
    const bob = Math.abs(Math.cos(ph)) * 0.035 * walk;
    const breath = Math.sin(t * 2.1) * 0.006;
    hips.current.position.y = lerp(0.64, 0.42, sit) + bob + breath;
    torso.current.rotation.x = lerp(0.12 * walk, 0.1, sit);
    torso.current.rotation.z = Math.sin(ph) * 0.04 * walk;

    // legs
    thighL.current.rotation.x = lerp(-0.7 * walk * sw, -1.53, sit);
    thighR.current.rotation.x = lerp(-0.7 * walk * sw2, -1.53, sit);
    kneeL.current.rotation.x = lerp(0.1 * walk + 0.75 * walk * Math.max(0, Math.cos(ph)), 1.5, sit);
    kneeR.current.rotation.x =
      lerp(0.1 * walk + 0.75 * walk * Math.max(0, Math.cos(ph + Math.PI)), 1.5, sit) +
      Math.sin(t * 3.2) * 0.04 * sit;

    // arms
    const typing = sit;
    const waveW = (1 - walking) * (1 - sit) * smooth01((p - 0.5) / 0.03);
    armL.current.rotation.x = lerp(-0.6 * walk * sw2, -1.0, typing);
    armL.current.rotation.z = lerp(0.12, -0.3, typing);
    foreL.current.rotation.x = lerp(-0.25 * walk - 0.1, -0.5 + Math.sin(t * 13) * 0.07 * typing, typing);
    foreL.current.rotation.z = lerp(0, -0.25, typing);

    armR.current.rotation.x = lerp(lerp(-0.6 * walk * sw, -1.0, typing), -0.4, waveW);
    armR.current.rotation.z = lerp(lerp(-0.12, 0.3, typing), -2.5, waveW);
    foreR.current.rotation.x = lerp(-0.25 * walk - 0.1, -0.5 + Math.sin(t * 11 + 1.3) * 0.07 * typing, typing);
    foreR.current.rotation.z = lerp(0.25 * typing, Math.sin(t * 9) * 0.55, waveW);

    // head: looks at the viewer in the hero, glances at the screen later
    const hero = 1 - smooth01(p / 0.2);
    head.current.rotation.y = lerp(0, 0.22, hero) * sit + Math.sin(t * 0.5) * 0.08 * sit;
    head.current.rotation.x =
      lerp(0.02, lerp(0.22, 0.08, hero), sit) + Math.sin(t * 3.1) * 0.02 * sit + Math.cos(ph * 2) * 0.03 * walk;
    head.current.rotation.z = Math.sin(t * 0.9) * 0.05;

    // blink
    const tb = t % 3.4;
    const b = tb < 0.14 ? 1 - Math.sin((tb / 0.14) * Math.PI) * 0.92 : 1;
    eyes.current.scale.y = b;

    if (blob.current) {
      blob.current.visible = !shadows;
    }
  });

  return (
    <group ref={root}>
      <mesh ref={blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.38, 24]} />
        <meshBasicMaterial color="#6a4a8a" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <group ref={hips} position={[0, 0.64, 0]}>
        {/* pelvis */}
        <mesh material={mats.pants} position={[0, 0.02, 0]} scale={[1.2, 0.8, 1]} castShadow={shadows}>
          <sphereGeometry args={[0.17, 20, 16]} />
        </mesh>
        <Leg mats={mats} refThigh={thighL} refKnee={kneeL} side={1} />
        <Leg mats={mats} refThigh={thighR} refKnee={kneeR} side={-1} />

        <group ref={torso}>
          {/* hoodie body */}
          <mesh material={mats.hoodie} position={[0, 0.27, 0]} scale={[1.08, 1, 0.92]} castShadow={shadows}>
            <capsuleGeometry args={[0.2, 0.2, 8, 20]} />
          </mesh>
          {/* hem */}
          <mesh material={mats.hoodieShade} position={[0, 0.0, 0]} scale={[1.08, 1, 0.92]}>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 24]} />
          </mesh>
          {/* white top peeking out */}
          <mesh material={mats.white} position={[0, 0.4, 0.15]} scale={[1, 1.1, 0.3]}>
            <sphereGeometry args={[0.1, 16, 12]} />
          </mesh>
          {/* hood bunched at the neck */}
          <mesh material={mats.hoodieShade} position={[0, 0.5, -0.03]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
            <torusGeometry args={[0.17, 0.065, 12, 28]} />
          </mesh>
          {/* strings */}
          {[-1, 1].map((s) => (
            <mesh key={s} material={mats.white} position={[s * 0.05, 0.33, 0.2]}>
              <capsuleGeometry args={[0.009, 0.1, 4, 6]} />
            </mesh>
          ))}
          {/* pocket */}
          <mesh material={mats.hoodieShade} position={[0, 0.1, 0.18]} scale={[1.6, 0.7, 0.2]}>
            <sphereGeometry args={[0.09, 16, 10]} />
          </mesh>

          <Arm mats={mats} refUpper={armL} refFore={foreL} side={1} />
          <Arm mats={mats} refUpper={armR} refFore={foreR} side={-1} />

          <group ref={head} position={[0, 0.93, 0]}>
            <Head mats={mats} eyesRef={eyes} />
          </group>
        </group>
      </group>
    </group>
  );
}
