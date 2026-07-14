import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh, MathUtils } from 'three';
import { MeshTransmissionMaterial, Float } from '@react-three/drei';

export default function NarrativeObject() {
  const meshRef = useRef<Mesh>(null);
  const materialRef = useRef<any>(null);
  const { viewport } = useThree();

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    const scrollY = window.scrollY;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? scrollY / maxScroll : 0;

    // Base rotation
    meshRef.current.rotation.x += delta * 0.1;
    meshRef.current.rotation.y += delta * 0.15;

    // Cursor interaction
    const targetX = (state.pointer.x * Math.PI) * 0.2;
    const targetY = (state.pointer.y * Math.PI) * 0.2;

    // 5-Scene Logic interpolation
    let targetPosX = 0;
    let targetPosY = 0;
    let targetPosZ = 0;
    let wireframe = false;

    if (progress < 0.15) {
      // Scene 1: Hook - Center, large, follows cursor
      targetPosX = state.pointer.x * 2;
      targetPosY = state.pointer.y * 2;
      targetPosZ = 2;
    } else if (progress < 0.35) {
      // Scene 2: Context - Moves to the background right
      targetPosX = 3;
      targetPosY = 1;
      targetPosZ = -2;
    } else if (progress < 0.75) {
      // Scene 3: Journey - Interacts with horizontal scroll (moves left to right)
      const journeyProgress = (progress - 0.35) / 0.40;
      targetPosX = MathUtils.lerp(4, -4, journeyProgress);
      targetPosY = 0;
      targetPosZ = 1;
    } else if (progress < 0.95) {
      // Scene 4: Climax - Explodes to center, wireframe mode
      targetPosX = 0;
      targetPosY = 0;
      targetPosZ = 4;
      wireframe = true;
    } else {
      // Scene 5: Resolution - Sinks into the background
      targetPosX = 0;
      targetPosY = -2;
      targetPosZ = -5;
    }

    meshRef.current.position.x = MathUtils.lerp(meshRef.current.position.x, targetPosX, 0.05);
    meshRef.current.position.y = MathUtils.lerp(meshRef.current.position.y, targetPosY, 0.05);
    meshRef.current.position.z = MathUtils.lerp(meshRef.current.position.z, targetPosZ, 0.05);

    // Apply cursor rotation on top of base rotation
    meshRef.current.rotation.y = MathUtils.lerp(meshRef.current.rotation.y, meshRef.current.rotation.y + targetX, 0.05);
    meshRef.current.rotation.x = MathUtils.lerp(meshRef.current.rotation.x, meshRef.current.rotation.x - targetY, 0.05);

    if (materialRef.current) {
      materialRef.current.wireframe = wireframe;
    }
  });

  const scale = Math.min(viewport.width / 4, 3);

  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <mesh ref={meshRef} scale={scale}>
        <icosahedronGeometry args={[1, 4]} />
        <MeshTransmissionMaterial
          ref={materialRef}
          backside
          backsideThickness={1}
          thickness={0.5}
          chromaticAberration={0.8}
          anisotropy={0.3}
          distortion={0.5}
          distortionScale={0.5}
          temporalDistortion={0.1}
          ior={1.5}
          color="#00E5FF"
          resolution={512}
          transmission={1}
          roughness={0.1}
        />
      </mesh>
    </Float>
  );
}
