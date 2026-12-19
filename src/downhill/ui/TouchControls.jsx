import { useRef } from "react";
import { padSteer } from "../sim/input.js";

// A steering pad (bottom left) and a brake button (bottom right), each
// tracking its own pointer so a thumb on each works at once. They write to
// the shared input state without React renders. Keyboard players use keys,
// so the pads are hidden from assistive technology.
export default function TouchControls({ inputRef }) {
  const pad = useRef(null);
  const knob = useRef(null);
  const padPointer = useRef(null);
  const brakePointer = useRef(null);
  const brake = useRef(null);

  const setSteer = (value) => {
    inputRef.current.touchSteer = value;
    if (knob.current) knob.current.style.transform = `translateX(${value * 100}%)`;
  };

  const steerFrom = (event) => {
    const box = pad.current.getBoundingClientRect();
    setSteer(padSteer(event.clientX - box.left, box.width));
  };

  const padDown = (event) => {
    event.preventDefault();
    padPointer.current = event.pointerId;
    pad.current.setPointerCapture?.(event.pointerId);
    steerFrom(event);
  };
  const padMove = (event) => {
    if (event.pointerId === padPointer.current) steerFrom(event);
  };
  const padUp = (event) => {
    if (event.pointerId !== padPointer.current) return;
    padPointer.current = null;
    setSteer(0);
  };

  const setBrake = (on) => {
    inputRef.current.touchBrake = on;
    brake.current?.classList.toggle("is-pressed", on);
  };
  const brakeDown = (event) => {
    event.preventDefault();
    brakePointer.current = event.pointerId;
    brake.current.setPointerCapture?.(event.pointerId);
    setBrake(true);
  };
  const brakeUp = (event) => {
    if (event.pointerId !== brakePointer.current) return;
    brakePointer.current = null;
    setBrake(false);
  };

  return (
    <div className="downhill-touch" aria-hidden="true">
      <div
        ref={pad}
        className="downhill-touch__pad"
        onPointerDown={padDown}
        onPointerMove={padMove}
        onPointerUp={padUp}
        onPointerCancel={padUp}
        onLostPointerCapture={padUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="downhill-touch__arrow">◀</span>
        <span className="downhill-touch__track">
          <span ref={knob} className="downhill-touch__knob" />
        </span>
        <span className="downhill-touch__arrow">▶</span>
      </div>
      <div
        ref={brake}
        className="downhill-touch__brake"
        onPointerDown={brakeDown}
        onPointerUp={brakeUp}
        onPointerCancel={brakeUp}
        onLostPointerCapture={brakeUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        Brake
      </div>
    </div>
  );
}
