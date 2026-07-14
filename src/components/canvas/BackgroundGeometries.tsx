import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshTransmissionMaterial } from '@react-three/drei';
import { MathUtils } from 'three';

export default function BackgroundGeometries() {
  const groupRef = useRef<any>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    
    // Slow, passive rotation for the whole background group
    groupRef.current.rotation.y += delta * 0.05;
    
    // Parallax effect based on scroll and mouse
    const scrollY = window.scrollY;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? scrollY / maxScroll : 0;
    
    const targetY = MathUtils.lerp(groupRef.current.position.y, progress * 4, 0.05);
    groupRef.current.position.y = targetY;
  });

  return (
    <group ref={groupRef} position={[0, 0, -5]}>
      {/* Top Left Dodecahedron */}
      <Float speed={1.5} rotationIntensity={2} floatIntensity={3}>
        <mesh position={[-2.5, 2, -2]} scale={1.2}>
          <dodecahedronGeometry args={[1, 0]} />
          <MeshTransmissionMaterial
            thickness={0.2}
            chromaticAberration={0.5}
            ior={1.2}
            color="#FF007F"
            resolution={256}
            transmission={0.9}
            roughness={0.4}
            wireframe={true}
          />
        </mesh>
      </Float>

      {/* Top Right Octahedron */}
      <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
        <mesh position={[3, 1.5, -4]} scale={1.5}>
          <octahedronGeometry args={[1, 0]} />
          <MeshTransmissionMaterial
            thickness={0.5}
            chromaticAberration={0.8}
            ior={1.5}
            color="#00E5FF"
            resolution={256}
            transmission={0.95}
            roughness={0.1}
          />
        </mesh>
      </Float>

      {/* Middle Left Tetrahedron */}
      <Float speed={1.2} rotationIntensity={2.5} floatIntensity={1.5}>
        <mesh position={[-3, -1, -6]} scale={1.8}>
          <tetrahedronGeometry args={[1, 0]} />
          <MeshTransmissionMaterial
            thickness={0.3}
            chromaticAberration={0.3}
            ior={1.3}
            color="#4A90E2"
            resolution={256}
            transmission={0.9}
            roughness={0.2}
            wireframe={true}
          />
        </mesh>
      </Float>

      {/* Bottom Right Torus */}
      <Float speed={2.5} rotationIntensity={2} floatIntensity={2.5}>
        <mesh position={[2.5, -2.5, -3]} scale={1}>
          <torusGeometry args={[1, 0.3, 16, 32]} />
          <MeshTransmissionMaterial
            thickness={0.4}
            chromaticAberration={0.6}
            ior={1.4}
            color="#FFFFFF"
            resolution={256}
            transmission={0.95}
            roughness={0.3}
          />
        </mesh>
      </Float>
    </group>
  );
}
