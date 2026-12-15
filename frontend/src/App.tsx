import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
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
import { NeutralToneMapping } from "three";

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
    <div className="relative h-screen w-full">
      <Canvas
        camera={{ position: [4, 4, 6], fov: 70 }}
        gl={{ toneMapping: NeutralToneMapping }}
      >
        <color attach="background" args={["#1c1c1c"]} />
        <directionalLight position={[2, 0, 0]} intensity={3} />
        <directionalLight position={[0, 2, 0]} intensity={3} />
        <directionalLight position={[0, 0, 2]} intensity={3} />
        <directionalLight position={[-2, 0, 0]} intensity={3} />
        <directionalLight position={[0, -2, 0]} intensity={3} />
        <directionalLight position={[0, 0, -2]} intensity={3} />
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
              variant="secondary"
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
          variant="secondary"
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
          variant="secondary"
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
