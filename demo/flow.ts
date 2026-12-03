/**
 * The Scan → Solve → Record bar above the Cube, Solve and Timer views. It remembers the cube
 * the session works on (for this tab only), so each step opens on it.
 */
import { type FlowCube, type FlowSource, type FlowStep, flowLinks } from '../src/flow';

const KEY = 'flow.cube';
const STEPS: FlowStep[] = ['cube', 'solve', 'timer'];
let route: string | null = null;

function read(): FlowCube | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as FlowCube | null;
    return v && typeof v.scramble === 'string' ? v : null;
  } catch {
    return null;
  }
}

/** The cube is now this one. `source` stays as it was when the same cube is passed on again. */
export function setFlow(scramble: string, source?: FlowSource) {
  const prev = read();
  const next: FlowCube = { scramble, source: source ?? (prev?.scramble === scramble ? prev.source : 'manual') };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: the links just carry no cube */
  }
  render();
}

/** Which view is open: the bar shows on the three steps only. */
export function showFlow(next: string) {
  route = next;
  render();
}

function render() {
  const bar = document.getElementById('flow');
  if (!bar) return;
  const at = STEPS.indexOf(route as FlowStep);
  bar.hidden = at < 0;
  const links = flowLinks(read());
  STEPS.forEach((step, i) => {
    const a = bar.querySelector<HTMLAnchorElement>(`a[data-step="${step}"]`)!;
    a.href = links[step];
    a.classList.toggle('done', i < at);
    if (i === at) a.setAttribute('aria-current', 'step');
    else a.removeAttribute('aria-current');
  });
}

/** Where a step opens now: on the cube the session works on. */
export function flowLink(step: FlowStep): string {
  return flowLinks(read())[step];
}
