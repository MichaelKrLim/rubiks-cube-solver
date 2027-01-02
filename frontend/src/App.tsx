import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GizmoHelper, GizmoViewport } from "@react-three/drei";
import RubiksCube from "./RubiksCube";
import { useState } from "react";
import { createSolvedCube, turn } from "./cube";
import { Button } from "../components/ui/button";
import { movesMap } from "./moves";
import {
  convertToStateString,
  convertScanToCubeState,
} from "./stateConversion";
import { NeutralToneMapping } from "three";
import { CubeScanner } from "./scanner/CubeScanner";
import type { ActiveMove, ScanResult, SingleCubeState } from "./types";
import { solveCube } from "./api";

function App() {
  const [cubeState, setCubeState] =
    useState<SingleCubeState[]>(createSolvedCube);
  const [queue, setQueue] = useState<ActiveMove[]>([]);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [error, setError] = useState("");
  const [loadingSolve, setLoadingSolve] = useState(false);

  const activeMove = queue[0] ?? null;

  function onMoveComplete() {
    const finishedMove = queue[0];
    if (finishedMove) {
      setCubeState((s) =>
        turn({
          state: s,
          activeMove: finishedMove,
        }),
      );
      setQueue((q) => q.slice(1));
    }
  }

  async function getSolution() {
    setError("");
    setLoadingSolve(true);
    try {
      return await solveCube(convertToStateString(cubeState));
    } catch (err) {
      setError(`failed to get solution: ${err}`);
    } finally {
      setLoadingSolve(false);
    }
  }

  function onImport(scanResult: ScanResult) {
    const state = convertScanToCubeState(scanResult);
    setCubeState(state);
    setQueue([]);
    setIsScannerOpen(false);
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
          state={cubeState}
          activeMove={activeMove}
          onMoveComplete={onMoveComplete}
        />
        <OrbitControls />
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport />
        </GizmoHelper>
      </Canvas>
      {error && (
        <div className="absolute bottom-18 left-1/2 -translate-x-1/2">
          <p className="text-destructive">{error}</p>
        </div>
      )}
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
          key="solve"
          disabled={loadingSolve}
          onClick={async () => {
            const moves = await getSolution();
            if (!moves) {
              return;
            }
            const runMoves = Array.from(moves.moves).flatMap((notation) => {
              const move = movesMap.get(notation);
              if (move == undefined) {
                return [];
              }

              return [{ ...move }];
            });
            setQueue((q) => [...q, ...runMoves]);
          }}
        >
          solve
        </Button>

        <Button
          key="scanner"
          onClick={() => {
            setIsScannerOpen(!isScannerOpen);
            setError("");
          }}
        >
          {isScannerOpen ? "close" : "open"} scanner
        </Button>
      </div>
      {isScannerOpen && (
        <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 ">
          <CubeScanner
            onReset={() => {
              setError("");
            }}
            onImport={(scanResult: ScanResult) => {
              setError("");
              try {
                onImport(scanResult);
              } catch (e) {
                setError(e instanceof Error ? e.message : String(e));
              }
            }}
          ></CubeScanner>
        </div>
      )}
    </div>
  );
}
export default App;
