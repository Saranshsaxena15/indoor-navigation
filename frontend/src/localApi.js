// Runs the backend's routing code in the browser, so the app can be hosted as plain files.
import {
  allowedRoutePairs,
  destinations,
  floorPlan,
  getDestinationById,
  getNodeById,
  nodes,
} from "../../backend/src/data/graph.js";
import { findShortestPath } from "../../backend/src/services/astar.js";
import { buildDirectionsWithScale } from "../../backend/src/services/directions.js";

const toNodeId = (id) => getDestinationById(id)?.nodeId ?? id;

export const localApi = {
  getGraph: async () => ({ floorPlan, nodes, destinations, allowedRoutePairs }),

  setStart: async (nodeId) => {
    const startNode = getNodeById(toNodeId(nodeId));
    if (!startNode) throw new Error("Unknown node id.");
    return { message: "Start node updated from QR scan.", startNode };
  },

  getPath: async ({ startNodeId, destinationNodeId, metersPerUnit }) => {
    const startId = toNodeId(startNodeId ?? "entrance");
    const endId = toNodeId(destinationNodeId);
    const result = findShortestPath(startId, endId);
    return {
      startNode: getNodeById(startId),
      destinationNode: getNodeById(endId),
      totalDistance: result.totalDistance,
      totalDistanceMeters: metersPerUnit ? Number((result.totalDistance * metersPerUnit).toFixed(2)) : null,
      path: result.path,
      directions: buildDirectionsWithScale(result.path, metersPerUnit ?? null),
    };
  },
};
