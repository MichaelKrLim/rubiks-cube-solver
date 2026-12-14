import { useMemo, useRef } from "react";
import { axes, type ActiveMove, type SingleCubeState } from "./cube";
import { BoxGeometry, Group, MeshStandardMaterial } from "three";
import { useFrame } from "@react-three/fiber";

const black = new MeshStandardMaterial({ color: "black" });
const red = new MeshStandardMaterial({ color: "red" });
const orange = new MeshStandardMaterial({ color: "orange" });
const white = new MeshStandardMaterial({ color: "white" });
const yellow = new MeshStandardMaterial({ color: "yellow" });
const green = new MeshStandardMaterial({ color: "green" });
const blue = new MeshStandardMaterial({ color: "blue" });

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
      position={[x * 1.05, y * 1.05, z * 1.05]}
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
  const angle = useRef(0);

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
      angle.current = 0;
      lastMoveRef.current = activeMove;
      doneRef.current = false;
    }

    if (doneRef.current) {
      // not a new move but already finished
      return;
    }

    const speed = Math.PI * 2;

    // incrementally add to the angle of the side
    let newAngle = angle.current + delta * speed * activeMove.direction;

    if (Math.abs(newAngle) > Math.PI / 2) {
      newAngle = (Math.PI / 2) * activeMove.direction;
    }

    angle.current = newAngle;

    moveGroupRef.current.setRotationFromAxisAngle(
      axes[activeMove.axis],
      angle.current,
    );

    if (Math.abs(angle.current) >= Math.PI / 2) {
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
