import { useEffect, useRef } from 'react';
import { releaseJoystick, setJoystickVector } from '../../input/joystick';

// Analog stick for touch screens. The pointer is captured on the base, so
// the stick keeps tracking even when the finger slides off the edge. Knob
// movement updates the DOM directly, not React state, so it stays smooth.
export default function VirtualJoystick() {
  const baseRef = useRef(null);
  const knobRef = useRef(null);
  const activePointer = useRef(null);
  const origin = useRef({ x: 0, y: 0, radius: 1 });

  const applyKnob = (clientX, clientY) => {
    const { x: cx, y: cy, radius } = origin.current;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const len = Math.hypot(dx, dy);
    const scale = len > radius ? radius / len : 1;
    const ox = dx * scale;
    const oy = dy * scale;

    knobRef.current.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
    // Screen Y grows downward, so negate it to get "up is positive".
    setJoystickVector(ox / radius, -oy / radius);
  };

  const onPointerDown = (e) => {
    if (activePointer.current !== null) return;
    e.preventDefault();

    const base = baseRef.current;
    const knob = knobRef.current;
    const rect = base.getBoundingClientRect();

    activePointer.current = e.pointerId;
    origin.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      radius: Math.max(1, rect.width / 2 - knob.offsetWidth / 2),
    };

    try {
      base.setPointerCapture(e.pointerId);
    } catch {
      // Capture is optional; the stick still works inside its bounds.
    }

    knob.classList.add('is-active');
    applyKnob(e.clientX, e.clientY);
  };

  const onPointerMove = (e) => {
    if (e.pointerId !== activePointer.current) return;
    applyKnob(e.clientX, e.clientY);
  };

  const onPointerEnd = (e) => {
    if (e.pointerId !== activePointer.current) return;

    const base = baseRef.current;
    activePointer.current = null;

    try {
      base.releasePointerCapture(e.pointerId);
    } catch {
      // Already released.
    }

    knobRef.current.classList.remove('is-active');
    knobRef.current.style.transform = 'translate3d(0, 0, 0)';
    releaseJoystick();
  };

  // If the stick unmounts mid-drag, stop the movement it was driving.
  useEffect(() => () => releaseJoystick(), []);

  return (
    <div
      className="joystick"
      ref={baseRef}
      role="application"
      aria-label="Movement joystick"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
    >
      <div className="joystick-ring" />
      <div className="joystick-knob" ref={knobRef} />
    </div>
  );
}