import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

function Wheel({ position }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh castShadow>
        <torusGeometry args={[0.48, 0.105, 20, 64]} />
        <meshStandardMaterial
          color="#171a19"
          roughness={0.82}
          metalness={0.05}
        />
      </mesh>

      <mesh>
        <cylinderGeometry args={[0.365, 0.365, 0.11, 48]} />
        <meshStandardMaterial
          color="#777b77"
          metalness={0.82}
          roughness={0.3}
        />
      </mesh>

      <mesh>
        <cylinderGeometry args={[0.075, 0.075, 0.125, 32]} />
        <meshStandardMaterial
          color="#252a27"
          metalness={0.9}
          roughness={0.22}
        />
      </mesh>

      {Array.from({ length: 10 }).map((_, index) => (
        <mesh
          key={index}
          rotation={[0, 0, (index * Math.PI) / 5]}
        >
          <boxGeometry args={[0.018, 0.68, 0.018]} />
          <meshStandardMaterial
            color="#b5b8b2"
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

function MotorcycleModel() {
  const bikeRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const previousX = useRef(0);
  const rotationTarget = useRef(0);

  useFrame((state, delta) => {
    if (!bikeRef.current) return;

    if (!dragging) {
      rotationTarget.current += delta * 0.22;
    }

    bikeRef.current.rotation.y = THREE.MathUtils.damp(
      bikeRef.current.rotation.y,
      rotationTarget.current,
      4,
      delta
    );

    bikeRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.7) * 0.025;
  });

  const handlePointerDown = (event) => {
    event.stopPropagation();
    setDragging(true);
    previousX.current = event.clientX;
    event.target.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!dragging) return;

    const movement = event.clientX - previousX.current;
    rotationTarget.current += movement * 0.009;
    previousX.current = event.clientX;
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  return (
    <group
      ref={bikeRef}
      position={[0, -0.35, 0]}
      rotation={[0, -0.55, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Rear and front wheels */}
      <Wheel position={[-1.35, 0.48, 0]} />
      <Wheel position={[1.35, 0.48, 0]} />

      {/* Main chassis */}
      <mesh
        position={[0, 0.94, 0]}
        rotation={[0, 0, -0.08]}
        castShadow
      >
        <boxGeometry args={[1.9, 0.12, 0.12]} />
        <meshStandardMaterial
          color="#343b36"
          metalness={0.75}
          roughness={0.3}
        />
      </mesh>

      {/* Engine */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[0.78, 0.68, 0.55]} />
        <meshStandardMaterial
          color="#555b56"
          metalness={0.82}
          roughness={0.36}
        />
      </mesh>

      {/* Engine side covers */}
      <mesh position={[0, 0.8, 0.29]}>
        <cylinderGeometry args={[0.2, 0.2, 0.07, 32]} />
        <meshStandardMaterial
          color="#a0a39b"
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>

      {/* Fuel tank */}
      <mesh
        position={[-0.1, 1.48, 0]}
        scale={[1.05, 0.65, 0.7]}
        castShadow
      >
        <sphereGeometry args={[0.53, 48, 32]} />
        <meshStandardMaterial
          color="#252b27"
          metalness={0.65}
          roughness={0.26}
        />
      </mesh>

      {/* Tank highlight */}
      <mesh position={[-0.1, 1.63, 0.355]} scale={[0.6, 0.11, 0.025]}>
        <sphereGeometry args={[0.4, 24, 16]} />
        <meshStandardMaterial
          color="#4e5b50"
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Seat */}
      <mesh
        position={[-0.92, 1.48, 0]}
        rotation={[0, 0, -0.04]}
        castShadow
      >
        <boxGeometry args={[0.9, 0.16, 0.46]} />
        <meshStandardMaterial
          color="#171a18"
          roughness={0.85}
        />
      </mesh>

      {/* Rear mudguard */}
      <mesh position={[-1.35, 1.13, 0]}>
        <boxGeometry args={[0.65, 0.055, 0.55]} />
        <meshStandardMaterial color="#202522" roughness={0.4} />
      </mesh>

      {/* Front fork */}
      <mesh
        position={[1.1, 1.1, 0]}
        rotation={[0, 0, -0.19]}
      >
        <cylinderGeometry args={[0.045, 0.045, 1.3, 16]} />
        <meshStandardMaterial
          color="#c2c3bd"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>

      {/* Front mudguard */}
      <mesh position={[1.35, 1.05, 0]}>
        <boxGeometry args={[0.66, 0.05, 0.53]} />
        <meshStandardMaterial color="#252b27" roughness={0.35} />
      </mesh>

      {/* Handlebar */}
      <mesh
        position={[1.02, 1.83, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.035, 0.035, 0.95, 16]} />
        <meshStandardMaterial
          color="#777c76"
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>

      {/* Headlight */}
      <mesh
        position={[1.12, 1.55, 0.16]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.2, 0.2, 0.13, 32]} />
        <meshStandardMaterial
          color="#d8d0b8"
          emissive="#8e7951"
          emissiveIntensity={0.35}
          metalness={0.35}
          roughness={0.2}
        />
      </mesh>

      {/* Exhaust */}
      <mesh
        position={[-0.15, 0.52, -0.35]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.075, 0.11, 1.15, 24]} />
        <meshStandardMaterial
          color="#777b75"
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>

      {/* Rear suspension */}
      <mesh
        position={[-0.9, 0.88, -0.13]}
        rotation={[0, 0, -0.4]}
      >
        <cylinderGeometry args={[0.045, 0.045, 0.58, 16]} />
        <meshStandardMaterial
          color="#b2b4ad"
          metalness={0.9}
          roughness={0.3}
        />
      </mesh>

      {/* Footrest */}
      <mesh position={[0.1, 0.5, 0.35]}>
        <boxGeometry args={[0.38, 0.045, 0.07]} />
        <meshStandardMaterial color="#333a35" metalness={0.8} />
      </mesh>
    </group>
  );
}

export default function MotorcycleScene() {
  return (
    <div className="h-[330px] w-full cursor-grab touch-pan-y active:cursor-grabbing sm:h-[430px] lg:h-[550px]">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [4, 2.4, 5.8], fov: 37 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.2} />

        <directionalLight
          position={[4, 7, 5]}
          intensity={2.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <spotLight
          position={[-4, 5, -3]}
          intensity={1.2}
          angle={0.6}
          penumbra={1}
        />

        <Environment preset="studio" />

        <MotorcycleModel />

        <ContactShadows
          position={[0, -0.39, 0]}
          opacity={0.38}
          scale={7}
          blur={2.5}
          far={3}
        />
      </Canvas>
    </div>
  );
}