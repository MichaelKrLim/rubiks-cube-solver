import { useRef } from "react";
import { axes, type ActiveMove, type SingleCubeState } from "./cube";
import { Group } from "three";
import { useFrame } from "@react-three/fiber";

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
