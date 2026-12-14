import type { SingleCubeState } from "./App";

function SingleCube({ state }: { state: SingleCubeState }) {
  const [x, y, z] = state.position;
  const [hx, hy, hz] = state.homePosition;
  return (
    <mesh position={[x * 1.05, y * 1.05, z * 1.05]} quaternion={state.rotation}>
      <boxGeometry args={[1, 1, 1]} />

      {hx == 1 && <meshStandardMaterial attach="material-0" color="red" />}
      {hx == -1 && <meshStandardMaterial attach="material-1" color="orange" />}
      {hy == 1 && <meshStandardMaterial attach="material-2" color="white" />}
      {hy == -1 && <meshStandardMaterial attach="material-3" color="yellow" />}
      {hz == 1 && <meshStandardMaterial attach="material-4" color="green" />}
      {hz == -1 && <meshStandardMaterial attach="material-5" color="blue" />}
    </mesh>
  );
}

function RubiksCube({ state }: { state: SingleCubeState[] }) {
  return (
    <group>
      {state.map((singleCube) => (
        <SingleCube
          state={singleCube}
          key={singleCube.homePosition.join(",")}
        />
      ))}
    </group>
  );
}
export default RubiksCube;
