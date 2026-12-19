import { getNeighbors, getNodeById } from "../data/graph.js";

function heuristic(nodeA, nodeB) {
  return Math.hypot(nodeA.x - nodeB.x, nodeA.y - nodeB.y);
}

function reconstructPath(cameFrom, current) {
  const path = [current];
  while (cameFrom.has(current)) {
    current = cameFrom.get(current);
    path.unshift(current);
  }
  return path;
}

export function findShortestPath(startId, goalId) {
  const start = getNodeById(startId);
  const goal = getNodeById(goalId);

  if (!start || !goal) {
    throw new Error("Invalid start or destination node.");
  }

  const openSet = new Set([startId]);
  const cameFrom = new Map();
  const gScore = new Map([[startId, 0]]);
  const fScore = new Map([[startId, heuristic(start, goal)]]);

  while (openSet.size > 0) {
    let current = null;
    let currentScore = Infinity;

    for (const nodeId of openSet) {
      const score = fScore.get(nodeId) ?? Infinity;
      if (score < currentScore) {
        current = nodeId;
        currentScore = score;
      }
    }

    if (current === goalId) {
      const pathIds = reconstructPath(cameFrom, current);
      const pathNodes = pathIds.map((id) => getNodeById(id));
      const totalDistance = pathIds.slice(1).reduce((sum, id, index) => {
        const prev = getNodeById(pathIds[index]);
        const next = getNodeById(id);
        return sum + heuristic(prev, next);
      }, 0);

      return {
        path: pathNodes,
        totalDistance: Number(totalDistance.toFixed(2)),
      };
    }

    openSet.delete(current);

    for (const edge of getNeighbors(current)) {
      const tentativeGScore = (gScore.get(current) ?? Infinity) + edge.weight;
      if (tentativeGScore < (gScore.get(edge.to) ?? Infinity)) {
        cameFrom.set(edge.to, current);
        gScore.set(edge.to, tentativeGScore);
        const neighbor = getNodeById(edge.to);
        fScore.set(edge.to, tentativeGScore + heuristic(neighbor, goal));
        openSet.add(edge.to);
      }
    }
  }

  throw new Error("No route found.");
}
