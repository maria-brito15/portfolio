import {
  forceLink,
  forceSimulation,
  forceX,
  forceY,
  type Force,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force';
import { nameOf } from '../../content/names';
import { skillGroups, skillProjects } from '../../content/skills';
import { clamp } from '../../lib/math';

export interface GraphNode extends SimulationNodeDatum {
  id: string;
  kind: 'skill' | 'project';
  color: string;
  /** Index of the cluster; -1 for projects, which sit in the middle */
  group: number;
  w: number;
  h: number;
}
export interface GraphLink extends SimulationLinkDatum<GraphNode> {
  source: GraphNode;
  target: GraphNode;
  color: string;
}

const PAD = 7;

/** `measure` gives the real width of a label in the site's font; tests use an estimate. */
export function buildGraph(measure = (text: string) => text.length * 9) {
  const nodes: GraphNode[] = skillGroups.flatMap(({ skills, color }, group) =>
    skills.map((id) => ({
      id,
      kind: 'skill' as const,
      color,
      group,
      w: measure(id) + 24,
      h: 34,
    })),
  );
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const links: GraphLink[] = [];
  for (const [project, skills] of Object.entries(skillProjects)) {
    const node: GraphNode = {
      id: project,
      kind: 'project',
      color: '#EDE8DF',
      group: -1,
      w: measure(nameOf(project)) + 30,
      h: 34,
    };
    nodes.push(node);
    for (const skill of skills) {
      const source = byId.get(skill);
      if (source) links.push({ source, target: node, color: source.color });
    }
  }
  return { nodes, links };
}

/**
 * Labels are wide pills, so they push each other apart as rectangles, not as circles.
 * Returns how far the worst pair still overlapped.
 */
function separate(nodes: GraphNode[], pad: number) {
  let worst = 0;
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      if (!a || !b) continue;
      const dx = (b.x ?? 0) - (a.x ?? 0);
      const dy = (b.y ?? 0) - (a.y ?? 0);
      const ox = (a.w + b.w) / 2 + pad * 1.6 - Math.abs(dx);
      const oy = (a.h + b.h) / 2 + pad - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      worst = Math.max(worst, Math.min(ox, oy));
      // Leave along the axis with the least overlap.
      if (ox < oy) {
        const push = (Math.sign(dx || 1) * ox) / 2;
        a.x = (a.x ?? 0) - push;
        b.x = (b.x ?? 0) + push;
      } else {
        const push = (Math.sign(dy || 1) * oy) / 2;
        a.y = (a.y ?? 0) - push;
        b.y = (b.y ?? 0) + push;
      }
    }
  return worst;
}

function collideBoxes(pad: number): Force<GraphNode, GraphLink> {
  let nodes: GraphNode[] = [];
  const force = () => {
    separate(nodes, pad);
  };
  force.initialize = (next: GraphNode[]) => {
    nodes = next;
  };
  return force;
}

export function createSimulation(
  { nodes, links }: ReturnType<typeof buildGraph>,
  width: number,
  height: number,
) {
  const groups = skillGroups.length;
  const centre = ({ group }: GraphNode, axis: 'x' | 'y') => {
    if (group < 0) return axis === 'x' ? width / 2 : height / 2;
    const angle = ((group + 0.5) / groups) * Math.PI * 2 - Math.PI / 2;
    return axis === 'x'
      ? width / 2 + Math.cos(angle) * width * 0.42
      : height / 2 + Math.sin(angle) * height * 0.38;
  };
  const keepInside: Force<GraphNode, GraphLink> = () => {
    for (const node of nodes) {
      node.x = clamp(node.x ?? 0, node.w / 2 + 2, width - node.w / 2 - 2);
      node.y = clamp(node.y ?? 0, node.h / 2 + 2, height - node.h / 2 - 2);
    }
  };
  return forceSimulation(nodes)
    .force(
      'x',
      forceX<GraphNode>((n) => centre(n, 'x')).strength((n) => (n.group < 0 ? 0.015 : 0.08)),
    )
    .force('y', forceY<GraphNode>((n) => centre(n, 'y')).strength(0.1))
    .force('link', forceLink<GraphNode, GraphLink>(links).distance(150).strength(0.03))
    .force('collide', collideBoxes(clamp(width / 110, PAD, 15)))
    .force('inside', keepInside)
    .velocityDecay(0.3)
    .stop();
}

/** Height the labels need to lie side by side at this width, with room for the lines. */
export const roomFor = (nodes: GraphNode[], width: number) =>
  (nodes.reduce((sum, { w, h }) => sum + (w + PAD) * (h + PAD), 0) * 3.4) / width;

/**
 * The last word of every tick: the pulls never leave one label on top of another on screen.
 * In a tight cluster one push creates the next overlap, so it repeats until nothing touches.
 */
export function tidy(simulation: ReturnType<typeof createSimulation>) {
  for (let pass = 0; pass < 80; pass++) {
    const worst = separate(simulation.nodes(), 4);
    simulation.force('inside')?.(0);
    if (worst < 1) return;
  }
}

/** Scattered starting places: evenly spread, the same on every visit. */
export function scatter(nodes: GraphNode[], width: number, height: number) {
  nodes.forEach((node, i) => {
    node.x = ((i * 0.618034) % 1) * width;
    node.y = ((i * 0.754878) % 1) * height;
    node.vx = node.vy = 0;
  });
}
