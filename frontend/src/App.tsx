import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GizmoHelper, GizmoViewport } from "@react-three/drei";

function SingleCube({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <mesh key={`${x},${y},${z}`} position={[x * 1.05, y * 1.05, z * 1.05]}>
      <boxGeometry args={[1, 1, 1]} />

      {x == 1 && <meshStandardMaterial attach="material-0" color="red" />}
      {x == -1 && <meshStandardMaterial attach="material-1" color="orange" />}
      {y == 1 && <meshStandardMaterial attach="material-2" color="white" />}
      {y == -1 && <meshStandardMaterial attach="material-3" color="yellow" />}
      {z == 1 && <meshStandardMaterial attach="material-4" color="green" />}
      {z == -1 && <meshStandardMaterial attach="material-5" color="blue" />}
    </mesh>
  );
}

function App() {
  const positions: [number, number, number][] = [];

  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        if (!(x == 0 && y == 0 && z == 0)) {
          positions.push([x, y, z]);
        }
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
            <SingleCube x={x} y={y} z={z} />
          ))}
        </mesh>
        <OrbitControls />
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport />
        </GizmoHelper>
      </Canvas>
    </div>
  );
}
export default App;
