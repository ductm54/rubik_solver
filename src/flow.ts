/**
 * The three steps of a session: Scan the cube, Solve it (learn the steps), Record the solve.
 * `flowLinks` gives each step's address, carrying the cube along as its scramble.
 */
export type FlowStep = 'cube' | 'solve' | 'timer';
export type FlowSource = 'scan' | 'manual';

export interface FlowCube {
  /** Moves that turn a solved cube into this one; '' when no cube is chosen yet. */
  scramble: string;
  source: FlowSource;
}

export function flowLinks(c: FlowCube | null): Record<FlowStep, string> {
  if (!c) return { cube: '#cube&scan', solve: '#solve', timer: '#timer' };
  const s = encodeURIComponent(c.scramble);
  return {
    cube: '#cube&scan',
    solve: `#solve&scramble=${s}`,
    timer: `#timer&${new URLSearchParams({ scramble: c.scramble, source: c.source })}`,
  };
}
