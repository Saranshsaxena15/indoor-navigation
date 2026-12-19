import { accessPoints, fingerprints } from "../data/fingerprints.js";
import { getClosestNode } from "../data/graph.js";

function euclideanRssiDistance(input, fingerprint) {
  const apIds = new Set([...Object.keys(input), ...Object.keys(fingerprint)]);
  let sum = 0;

  for (const apId of apIds) {
    const inputValue = input[apId] ?? -95;
    const fingerprintValue = fingerprint[apId] ?? -95;
    sum += (inputValue - fingerprintValue) ** 2;
  }

  return Math.sqrt(sum);
}

export function simulateRSSI(x, y, noiseLevel = 2.5) {
  const rss = {};

  for (const ap of accessPoints) {
    const distance = Math.max(1, Math.hypot(x - ap.x, y - ap.y));
    const base = ap.txPower - 18 * Math.log10(distance);
    const noise = (Math.random() * 2 - 1) * noiseLevel;
    rss[ap.id] = Number((base + noise).toFixed(2));
  }

  return rss;
}

export function smoothRSSI(history, current, alpha = 0.55) {
  if (!history) {
    return current;
  }

  const smoothed = {};
  for (const key of new Set([...Object.keys(history), ...Object.keys(current)])) {
    const previous = history[key] ?? current[key];
    const next = current[key] ?? previous;
    smoothed[key] = Number((alpha * next + (1 - alpha) * previous).toFixed(2));
  }
  return smoothed;
}

export function predictLocation(rssiInput, k = 3) {
  const ranked = fingerprints
    .map((fingerprint) => ({
      ...fingerprint,
      distance: euclideanRssiDistance(rssiInput, fingerprint.rss),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, k);

  const weighted = ranked.reduce(
    (acc, item) => {
      const weight = 1 / Math.max(item.distance, 1);
      acc.x += item.x * weight;
      acc.y += item.y * weight;
      acc.total += weight;
      acc.matches.push({
        nodeId: item.nodeId,
        label: item.label,
        distance: Number(item.distance.toFixed(2)),
        weight: Number(weight.toFixed(4)),
      });
      return acc;
    },
    { x: 0, y: 0, total: 0, matches: [] }
  );

  const position = {
    x: Number((weighted.x / weighted.total).toFixed(2)),
    y: Number((weighted.y / weighted.total).toFixed(2)),
  };

  const nearestNode = getClosestNode(position);

  return {
    position,
    nearestNode,
    matches: weighted.matches,
  };
}
