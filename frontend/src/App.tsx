import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function App() {
  const positions: [number, number, number][] = [];

  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        positions.push([x, y, z]);
      }
    }
  }
  return (
    <div className="h-screen w-screen">
      <Canvas camera={{ position: [3, 3, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 5, 3]} intensity={1} />
        <mesh>
          {positions.map(([x, y, z]) => (
            <mesh key={`${x},${y},${z}`} position={[x, y, z]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="blue" />
            </mesh>
          ))}
        </mesh>
        <OrbitControls />
      </Canvas>
    </div>
  );
}
export default App;
