import { useMemo, useRef } from "react";
import { BoxGeometry, Group, MeshStandardMaterial } from "three";
import { useFrame } from "@react-three/fiber";
import { type SingleCubeState, type ActiveMove, axes } from "./types";

const MOVE_DURATION = 0.3;

function quadraticEaseInOut(p: number) {
  if (p < 0.5) {
    return 2 * p * p;
  } else {
    return -2 * p * p + 4 * p - 1;
  }
}

const black = new MeshStandardMaterial({ color: "black" });
const red = new MeshStandardMaterial({ color: "#E60000" });
const orange = new MeshStandardMaterial({ color: "#FF5900" });
const white = new MeshStandardMaterial({ color: "#e0e0e0" });
const yellow = new MeshStandardMaterial({ color: "#FFD500" });
const green = new MeshStandardMaterial({ color: "#00B554" });
const blue = new MeshStandardMaterial({ color: "#0047BF" });

const boxGeometry = new BoxGeometry(1, 1, 1);

function getMaterials(homePosition: [number, number, number]) {
  const [hx, hy, hz] = homePosition;

  return [
    hx == 1 ? red : black,
    hx == -1 ? orange : black,
    hy == 1 ? white : black,
    hy == -1 ? yellow : black,
    hz == 1 ? green : black,
    hz == -1 ? blue : black,
  ];
}

function SingleCube({ state }: { state: SingleCubeState }) {
  const [x, y, z] = state.position;

  const materials = useMemo(
    () => getMaterials(state.homePosition),
    [state.homePosition],
  );
  return (
    <mesh
      position={[x * 1.01, y * 1.01, z * 1.01]}
      quaternion={state.rotation}
      material={materials}
      geometry={boxGeometry}
    />
  );
}

function RubiksCube({
  state,
  activeMove,
  onMoveComplete,
}: {
  state: SingleCubeState[];
  activeMove: ActiveMove | null;
  onMoveComplete: () => void;
}) {
  const moveGroupRef = useRef<Group>(null);
  const lastMoveRef = useRef<ActiveMove | null>(null);
  const doneRef = useRef(false);
  const progress = useRef(0);

  let moveGroup: SingleCubeState[] = [];
  let otherGroup: SingleCubeState[] = state;

  if (activeMove) {
    moveGroup = state.filter(
      (cube) => cube.position[activeMove.axis] == activeMove.layer,
    );
    otherGroup = state.filter(
      (cube) => cube.position[activeMove.axis] != activeMove.layer,
    );
  }

  useFrame((_, delta) => {
    if (activeMove == null || moveGroupRef.current == null) {
      return;
    }

    if (activeMove !== lastMoveRef.current) {
      // new move

      progress.current = 0;
      lastMoveRef.current = activeMove;
      doneRef.current = false;
    }

    if (doneRef.current) {
      // not a new move but already finished
      return;
    }

    progress.current = Math.min(progress.current + delta / MOVE_DURATION, 1);

    const eased = quadraticEaseInOut(progress.current);

    const newAngle = (Math.PI / 2) * activeMove.direction * eased;

    moveGroupRef.current.setRotationFromAxisAngle(
      axes[activeMove.axis],
      newAngle,
    );

    if (progress.current >= 1) {
      onMoveComplete();
      doneRef.current = true;
    }
  });

  return (
    <>
      {moveGroup.length > 0 && (
        <group ref={moveGroupRef}>
          {moveGroup.map((singleCube) => (
            <SingleCube
              state={singleCube}
              key={singleCube.homePosition.join(",")}
            />
          ))}
        </group>
      )}
      <group>
        {otherGroup.map((singleCube) => (
          <SingleCube
            state={singleCube}
            key={singleCube.homePosition.join(",")}
          />
        ))}
      </group>
    </>
  );
}
export default RubiksCube;
