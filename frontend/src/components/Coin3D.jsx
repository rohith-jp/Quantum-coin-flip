import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';

function createCoinFaceTexture(title, subtitle, accentColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Metallic dark-gold radial base
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  grad.addColorStop(0, '#2A233A');
  grad.addColorStop(0.58, '#161325');
  grad.addColorStop(0.86, '#C8922A');
  grad.addColorStop(1, '#F59E0B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer engraved ring
  ctx.beginPath();
  ctx.arc(256, 256, 226, 0, Math.PI * 2);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#FCD34D';
  ctx.stroke();

  // Inner neon accent ring
  ctx.beginPath();
  ctx.arc(256, 256, 186, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  // Main emblem text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 92px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 232);

  // Quantum bit / label
  ctx.fillStyle = accentColor;
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 256, 322);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function CoinMesh({ isFlipping, result, flipTrigger, mode }) {
  const groupRef = useRef();
  const animRef = useRef({
    active: false,
    elapsed: 0,
    duration: 1.35,
    startRotX: 0,
    targetRotX: 0,
  });

  const headsTexture = useMemo(
    () => createCoinFaceTexture('HEADS', '|0⟩ · H', '#06B6D4'),
    []
  );
  const tailsTexture = useMemo(
    () => createCoinFaceTexture('TAILS', '|1⟩ · T', '#8B5CF6'),
    []
  );

  // Trigger deterministic rotation whenever flipTrigger increments
  useEffect(() => {
    if (flipTrigger === 0 || !groupRef.current) return;
    const currentX = groupRef.current.rotation.x;
    // Cylinder top (+Y) is Heads; rotated +PI/2 on X faces camera at 0 rad.
    // Tails (-Y) faces camera at PI rad.
    const desiredMod = result === 'Tails' ? Math.PI : 0;
    const fullSpins = Math.PI * 2 * 5;
    const base = Math.ceil(currentX / (Math.PI * 2)) * (Math.PI * 2);
    const targetRotX = base + fullSpins + desiredMod;

    animRef.current = {
      active: true,
      elapsed: 0,
      duration: 1.35,
      startRotX: currentX,
      targetRotX,
    };
  }, [flipTrigger, result]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const anim = animRef.current;

    if (anim.active) {
      anim.elapsed += delta;
      const t = Math.min(anim.elapsed / anim.duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      groupRef.current.rotation.x =
        anim.startRotX + (anim.targetRotX - anim.startRotX) * eased;
      // Subtle parabolic toss arc
      groupRef.current.position.y = Math.sin(t * Math.PI) * 1.15;
      groupRef.current.rotation.z = Math.sin(t * Math.PI * 2) * 0.14;

      if (t >= 1) {
        anim.active = false;
        groupRef.current.position.y = 0;
        groupRef.current.rotation.z = 0;
      }
    } else if (isFlipping) {
      groupRef.current.rotation.x += delta * 14;
    } else {
      // Gentle idle hover rotation
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.18;
    }
  });

  const rimColor = mode === 'Quantum' ? '#8B5CF6' : '#F59E0B';

  return (
    <Float speed={1.8} rotationIntensity={0.08} floatIntensity={0.22}>
      <group ref={groupRef}>
        {/* Rotate cylinder so circular faces point toward +Z (camera) when rotation.x = 0 */}
        <group rotation={[Math.PI / 2, 0, 0]}>
          {/* Metallic Coin Edge / Cylinder Body */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[1.55, 1.55, 0.18, 64]} />
            <meshStandardMaterial
              color="#D97706"
              metalness={0.9}
              roughness={0.22}
              emissive={rimColor}
              emissiveIntensity={0.14}
            />
          </mesh>

          {/* Heads Face (+Y of cylinder -> faces +Z camera at rotX = 0) */}
          <mesh position={[0, 0.092, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.52, 64]} />
            <meshStandardMaterial
              map={headsTexture}
              metalness={0.55}
              roughness={0.28}
            />
          </mesh>

          {/* Tails Face (-Y of cylinder -> faces +Z camera at rotX = PI) */}
          <mesh position={[0, -0.092, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.52, 64]} />
            <meshStandardMaterial
              map={tailsTexture}
              metalness={0.55}
              roughness={0.28}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

class CoinErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function Coin3D({
  isFlipping = false,
  result = 'Heads',
  flipTrigger = 0,
  mode = 'Quantum',
  height = 320,
}) {
  const fallbackBadge = (
    <div
      style={{ height }}
      className="w-full flex items-center justify-center"
    >
      <div className="w-44 h-44 rounded-full border-4 border-amber-400 bg-gradient-to-br from-purple-900 to-slate-900 flex flex-col items-center justify-center shadow-xl">
        <span className="text-2xl font-extrabold text-white">{result.toUpperCase()}</span>
        <span className="text-xs font-mono text-cyan-300 mt-1">
          {result === 'Heads' ? '|0⟩ · H' : '|1⟩ · T'}
        </span>
      </div>
    </div>
  );

  return (
    <CoinErrorBoundary fallback={fallbackBadge}>
      <div style={{ height }} className="w-full relative">
        <Canvas
          shadows
          camera={{ position: [0, 0.2, 5.2], fov: 42 }}
          dpr={[1, 2]}
        >
          <ambientLight intensity={0.75} />
          <directionalLight position={[4, 6, 5]} intensity={2.2} color="#ffffff" castShadow />
          <pointLight position={[-4, -2, 3]} intensity={1.8} color="#8B5CF6" />
          <pointLight position={[4, -2, 3]} intensity={1.6} color="#06B6D4" />

          <CoinMesh
            isFlipping={isFlipping}
            result={result}
            flipTrigger={flipTrigger}
            mode={mode}
          />

          <ContactShadows
            position={[0, -2.15, 0]}
            opacity={0.55}
            scale={7}
            blur={2.4}
            far={4}
            color={mode === 'Quantum' ? '#8B5CF6' : '#06B6D4'}
          />
        </Canvas>
      </div>
    </CoinErrorBoundary>
  );
}

