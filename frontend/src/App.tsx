import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GizmoHelper, GizmoViewport } from "@react-three/drei";
import RubiksCube from "./RubiksCube";
import { useState } from "react";
import { createSolvedCube, turn } from "./cube";
import { Button } from "../components/ui/button";
import { movesMap } from "./moves";
import { exportState } from "./stateExporter";
import { NeutralToneMapping } from "three";
import { CubeScanner } from "./scanner/CubeScanner";
import type { ActiveMove, SingleCubeState } from "./types";

// NOTE: remove once connected to the API
const moves = "RUrurFRRuruRUrf";

function App() {
  const [scanResult, setScanResult] =
    useState<SingleCubeState[]>(createSolvedCube);

  const [queue, setQueue] = useState<ActiveMove[]>([]);

  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const activeMove = queue[0] ?? null;

  function onMoveComplete() {
    const finishedMove = queue[0];
    if (finishedMove) {
      setScanResult((s) =>
        turn({
          state: s,
          activeMove: finishedMove,
        }),
      );
      setQueue((q) => q.slice(1));
    }
  }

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
          state={scanResult}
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
            const runMoves = Array.from(moves).flatMap((notation) => {
              const move = movesMap.get(notation);
              if (move == undefined) {
                return [];
              }

              return [{ ...move }];
            });
            setQueue((q) => [...q, ...runMoves]);
          }}
        >
          run
        </Button>

        <Button
          key="export"
          onClick={() => {
            exportState(scanResult);
          }}
        >
          export
        </Button>
        <Button
          key="scanner"
          onClick={() => {
            setIsScannerOpen(!isScannerOpen);
          }}
        >
          {isScannerOpen ? "close" : "open"} scanner
        </Button>
      </div>
      {isScannerOpen && (
        <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 ">
          <CubeScanner></CubeScanner>
        </div>
      )}
    </div>
  );
}
export default App;
