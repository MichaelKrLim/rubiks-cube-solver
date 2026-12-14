import { Canvas } from "@react-three/fiber";
import { Quaternion, Vector3 } from "three";
import { OrbitControls } from "@react-three/drei";
import { GizmoHelper, GizmoViewport } from "@react-three/drei";
import RubiksCube from "./RubiksCube";
import { useState } from "react";

export interface SingleCubeState {
  position: [number, number, number];
  homePosition: [number, number, number];
  rotation: Quaternion;
}

function createSolvedCube(): SingleCubeState[] {
  const positions: SingleCubeState[] = [];
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        if (!(x == 0 && y == 0 && z == 0)) {
          positions.push({
            position: [x, y, z],
            homePosition: [x, y, z],
            rotation: new Quaternion(),
          });
        }
      }
    }
  }
  return positions;
}

function turn({
  state,
  axis,
  layer,
  direction,
}: {
  state: SingleCubeState[];
  axis: number;
  layer: number;
  direction: number;
}): SingleCubeState[] {
  // axis is an index, 0=x, 1=y, 2=z
  const axes = [
    new Vector3(1, 0, 0),
    new Vector3(0, 1, 0),
    new Vector3(0, 0, 1),
  ];

  const q = new Quaternion().setFromAxisAngle(
    axes[axis],
    (Math.PI / 2) * direction,
  ); // create the rotation based on the axis and direction

  return state.map((cube) => {
    if (cube.position[axis] != layer) {
      // if it's not on this layer, don't modify
      return cube;
    }

    // apply the position and rotation mutations
    const newPosition = new Vector3(...cube.position).applyQuaternion(q);
    const newRotation = new Quaternion(...cube.rotation).premultiply(q);

    // round new position to avoid floating point issues
    return {
      ...cube,
      position: [
        Math.round(newPosition.x),
        Math.round(newPosition.y),
        Math.round(newPosition.z),
      ],
      rotation: newRotation,
    };
  });
}

function App() {
  const [cubeState, setCubeState] =
    useState<SingleCubeState[]>(createSolvedCube);

  return (
    <div className="h-screen w-screen">
      <Canvas camera={{ position: [3, 3, 5], fov: 70 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 5, 3]} intensity={1} />
        <RubiksCube state={cubeState} />
        <OrbitControls />
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport />
        </GizmoHelper>
      </Canvas>
      <button
        onClick={() => {
          setCubeState((s) =>
            turn({ state: s, axis: 0, layer: 1, direction: 1 }),
          );
        }}
      >
        turn
      </button>
    </div>
  );
}
export default App;
