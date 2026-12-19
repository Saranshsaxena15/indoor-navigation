import path from "path";
import cors from "cors";
import express from "express";
import { fileURLToPath } from "url";
import { allowedRoutePairs, destinations, floorPlan, getDestinationById, getNodeById, nodes } from "./data/graph.js";
import { findShortestPath } from "./services/astar.js";
import { buildDirectionsWithScale } from "./services/directions.js";

const app = express();
const port = process.env.PORT || 4000;
const __filename = fileURLToPath(import.meta.url);
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;

app.use(cors());
app.use(express.json());

let sessionState = {
  startNodeId: "entrance",
};

const router = express.Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true });
});

router.get("/graph", (_req, res) => {
  res.json({
    floorPlan,
    nodes,
    destinations,
    allowedRoutePairs,
  });
});

router.post("/set-start", (req, res) => {
  const { nodeId } = req.body;
  const destination = getDestinationById(nodeId);
  const node = destination ? getNodeById(destination.nodeId) : getNodeById(nodeId);

  if (!node) {
    return res.status(400).json({ error: "Unknown node id." });
  }

  sessionState = {
    ...sessionState,
    startNodeId: nodeId,
  };

  return res.json({
    message: "Start node updated from QR scan.",
    startNode: node,
  });
});

router.post("/get-path", (req, res) => {
  const { startNodeId, destinationNodeId, metersPerUnit } = req.body;
  const startDestination = startNodeId ? getDestinationById(startNodeId) : null;
  const destination = getDestinationById(destinationNodeId);
  const effectiveStartId = startDestination?.nodeId ?? startNodeId ?? sessionState.startNodeId;
  const effectiveDestinationId = destination?.nodeId ?? destinationNodeId;

  try {
    const result = findShortestPath(effectiveStartId, effectiveDestinationId);
    const directions = buildDirectionsWithScale(result.path, metersPerUnit ?? null);
    res.json({
      startNode: getNodeById(effectiveStartId),
      destinationNode: getNodeById(effectiveDestinationId),
      totalDistance: result.totalDistance,
      totalDistanceMeters: metersPerUnit
        ? Number((result.totalDistance * metersPerUnit).toFixed(2))
        : null,
      path: result.path,
      directions,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.use(router);
app.use("/api", router);

if (isDirectRun) {
  app.listen(port, () => {
    console.log(`Indoor navigation backend running on http://localhost:${port}`);
  });
}

export default app;
