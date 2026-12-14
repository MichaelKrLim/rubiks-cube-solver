import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GizmoHelper, GizmoViewport } from "@react-three/drei";
import RubiksCube from "./RubiksCube";
import { useEffect, useState } from "react";
import {
  type SingleCubeState,
  createSolvedCube,
  type ActiveMove,
  turn,
} from "./cube";
import { Button } from "../components/ui/button";
import { movesMap } from "./moves";
import { exportState } from "./stateExporter";

const moves = "RUrurFRRuruRUrf";

function App() {
  const [cubeState, setCubeState] =
    useState<SingleCubeState[]>(createSolvedCube);

  const [activeMove, setActiveMove] = useState<ActiveMove | null>(null);
  const [queue, setQueue] = useState<ActiveMove[]>([]);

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

  useEffect(() => {
    if (activeMove == null && queue.length > 0) {
      const nextMove = queue[0];
      setActiveMove(nextMove);
      setQueue((q) => q.slice(1));
    }
  }, [activeMove, queue]);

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
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 ">
        {[...movesMap].map(([notation, move]) => {
          return (
            <Button
              key={notation}
              onClick={() => {
                setQueue((q) => [...q, { ...move }]);
              }}
            >
              {notation}
            </Button>
          );
        })}
        <Button
          key="run"
          onClick={() => {
            setQueue(
              Array.from(moves).flatMap((notation) => {
                const move = movesMap.get(notation);
                if (move == undefined) {
                  return [];
                }

                return [{ ...move }];
              }),
            );
          }}
        >
          run
        </Button>

        <Button
          key="export"
          onClick={() => {
            exportState(cubeState);
          }}
        >
          export
        </Button>
      </div>
    </div>
  );
}
export default App;
