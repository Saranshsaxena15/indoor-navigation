import { nodes } from "./graph.js";

export const accessPoints = [
  { id: "AP1", x: 100, y: 150, txPower: -33 },
  { id: "AP2", x: 350, y: 340, txPower: -37 },
  { id: "AP3", x: 580, y: 620, txPower: -35 },
  { id: "AP4", x: 520, y: 120, txPower: -40 },
];

function createFingerprint(node, adjustments = {}) {
  const apRssi = (ap) => {
    const distance = Math.max(1, Math.hypot(node.x - ap.x, node.y - ap.y));
    return ap.txPower - 18 * Math.log10(distance);
  };

  return {
    nodeId: node.id,
    label: node.label,
    x: node.x,
    y: node.y,
    rss: {
      AP1: Math.round(apRssi(accessPoints[0]) + (adjustments.AP1 ?? 0)),
      AP2: Math.round(apRssi(accessPoints[1]) + (adjustments.AP2 ?? 0)),
      AP3: Math.round(apRssi(accessPoints[2]) + (adjustments.AP3 ?? 0)),
      AP4: Math.round(apRssi(accessPoints[3]) + (adjustments.AP4 ?? 0)),
    },
  };
}

export const fingerprints = nodes.map((node, index) =>
  createFingerprint(node, {
    AP1: index % 2 === 0 ? 1 : -1,
    AP2: index % 3 === 0 ? -2 : 1,
    AP3: index % 4 === 0 ? 2 : -1,
    AP4: index % 5 === 0 ? -1 : 0,
  })
);
