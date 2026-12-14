import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GizmoHelper, GizmoViewport } from "@react-three/drei";
import RubiksCube from "./RubiksCube";
import { useState } from "react";
import {
  type SingleCubeState,
  createSolvedCube,
  type ActiveMove,
  turn,
} from "./cube";
import { Button } from "../components/ui/button";
import { movesMap } from "./moves";

function App() {
  const [cubeState, setCubeState] =
    useState<SingleCubeState[]>(createSolvedCube);

  const [activeMove, setActiveMove] = useState<ActiveMove | null>(null);

  function onMoveComplete() {
    if (activeMove) {
      setCubeState((s) =>
        turn({
          state: s,
          activeMove,
        }),
      );
      setActiveMove(null);
    }
  }

  return (
    <div className="relative h-screen w-screen">
      <Canvas camera={{ position: [3, 3, 5], fov: 70 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[2, 5, 3]} intensity={1} />
        <RubiksCube
          state={cubeState}
          activeMove={activeMove}
          onMoveComplete={onMoveComplete}
        />
        <OrbitControls />
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport />
        </GizmoHelper>
      </Canvas>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 pointer-events-none">
        {[...movesMap].map(([notation, move]) => {
          return (
            <Button
              key={notation}
              onClick={() => {
                if (activeMove == null) {
                  setActiveMove(move);
                }
              }}
            >
              {notation}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
export default App;
