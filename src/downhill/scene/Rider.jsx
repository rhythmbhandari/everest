// A low-poly rider. The simulator moves `rootRef` (position, heading and the
// slope's pitch) and rolls `leanRef` into the turn each frame.

const JACKET = "#ffb347";
const PANTS = "#24313f";
const HELMET = "#e6eef5";
const SKI = "#d8343b";
const BOARD = "#2f6fd6";

function Body() {
  return (
    <group>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 0.42, 0.04]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.15, 0.8, 0.17]} />
          <meshLambertMaterial color={PANTS} />
        </mesh>
      ))}
      <mesh position={[0, 1.05, -0.06]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.44, 0.6, 0.26]} />
        <meshLambertMaterial color={JACKET} />
      </mesh>
      {[-0.29, 0.29].map((x) => (
        <mesh key={x} position={[x, 0.98, -0.16]} rotation={[-0.9, 0, x > 0 ? -0.25 : 0.25]}>
          <boxGeometry args={[0.11, 0.52, 0.12]} />
          <meshLambertMaterial color={JACKET} />
        </mesh>
      ))}
      <mesh position={[0, 1.5, -0.2]}>
        <sphereGeometry args={[0.15, 12, 10]} />
        <meshLambertMaterial color={HELMET} />
      </mesh>
      <mesh position={[0, 1.49, -0.33]}>
        <boxGeometry args={[0.22, 0.07, 0.04]} />
        <meshLambertMaterial color="#1a2633" />
      </mesh>
    </group>
  );
}

function Skis() {
  return (
    <group>
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.03, -0.1]}>
          <boxGeometry args={[0.09, 0.04, 1.7]} />
          <meshLambertMaterial color={SKI} />
        </mesh>
      ))}
      <Body />
    </group>
  );
}

function Snowboard() {
  return (
    <group>
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[0.28, 0.05, 1.5]} />
        <meshLambertMaterial color={BOARD} />
      </mesh>
      {/* Standing across the board, facing its right-hand side. */}
      <group rotation={[0, -Math.PI / 2 + 0.35, 0]}>
        <Body />
      </group>
    </group>
  );
}

export default function Rider({ gear, rootRef, leanRef }) {
  return (
    <group ref={rootRef}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.75, 20]} />
        <meshBasicMaterial color="#25344a" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <group ref={leanRef}>{gear === "snowboard" ? <Snowboard /> : <Skis />}</group>
    </group>
  );
}
