import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api";
import { FloorPlanMap } from "./components/FloorPlanMap";
import { QRScanner } from "./components/QRScanner";

const SNAP_THRESHOLD = 12;
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD;

function distanceBetween(pointA, pointB) {
  if (!pointA || !pointB) {
    return Infinity;
  }

  return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
}

function formatNodeLabelFromId(id) {
  return id.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function slugifyIdentifier(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function getNodeIdFromQrPayload(decodedText) {
  const trimmed = decodedText.trim();
  if (!trimmed) {
    throw new Error("QR payload is empty.");
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (typeof parsed === "string" && parsed.trim()) {
      return parsed.trim();
    }

    if (parsed?.nodeId) {
      return String(parsed.nodeId).trim();
    }

    if (parsed?.id) {
      return String(parsed.id).trim();
    }
  } catch (_error) {
    return trimmed;
  }

  throw new Error("QR payload must contain a nodeId.");
}

function snapCoordinate(value, candidates, threshold) {
  let snappedValue = value;
  let bestDistance = threshold;

  candidates.forEach((candidate) => {
    const difference = Math.abs(candidate - value);
    if (difference <= bestDistance) {
      snappedValue = candidate;
      bestDistance = difference;
    }
  });

  return snappedValue;
}

function getAlignedPosition(position, nodes, selectedNodeId, autoAlignEnabled) {
  if (!autoAlignEnabled) {
    return {
      x: Number(position.x.toFixed(2)),
      y: Number(position.y.toFixed(2)),
    };
  }

  const referenceNodes = nodes.filter((node) => node.id !== selectedNodeId);
  const alignedX = snapCoordinate(
    position.x,
    referenceNodes.map((node) => node.x),
    SNAP_THRESHOLD
  );
  const alignedY = snapCoordinate(
    position.y,
    referenceNodes.map((node) => node.y),
    SNAP_THRESHOLD
  );

  return {
    x: Number(alignedX.toFixed(2)),
    y: Number(alignedY.toFixed(2)),
  };
}

const PRIORITY_PLACE_IDS = [
  "director_office",
  "reception",
  "office_area",
  "entrance",
  "boys_washroom",
  "girls_washroom",
  "water_cooler",
];

function sortPlacesByLabel(items) {
  return [...items].sort((left, right) =>
    left.label.localeCompare(right.label, undefined, { numeric: true, sensitivity: "base" })
  );
}

function buildPlaceGroups(items) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const priority = PRIORITY_PLACE_IDS.map((id) => byId.get(id)).filter(Boolean);
  const remaining = items.filter((item) => !PRIORITY_PLACE_IDS.includes(item.id));

  const classRooms = sortPlacesByLabel(remaining.filter((item) => /^class_room_/i.test(item.id)));
  const labs = sortPlacesByLabel(
    remaining.filter((item) => /(?:^|_)(?:ece|cse)_lab_/i.test(item.id) || /lab/i.test(item.id))
  );
  const others = sortPlacesByLabel(
    remaining.filter(
      (item) => !/^class_room_/i.test(item.id) && !/(?:^|_)(?:ece|cse)_lab_/i.test(item.id) && !/lab/i.test(item.id)
    )
  );

  return { priority, classRooms, labs, others };
}

function PlaceAccordionSelect({ label, placeholder, value, groups, onSelect }) {
  const [open, setOpen] = useState(false);

  const selectedOption =
    groups.priority.find((item) => item.id === value) ??
    groups.classRooms.find((item) => item.id === value) ??
    groups.labs.find((item) => item.id === value) ??
    groups.others.find((item) => item.id === value) ??
    null;

  const handleSelect = (nextId) => {
    onSelect(nextId);
    setOpen(false);
  };

  const renderItems = (items) =>
    items.map((node) => (
      <button key={node.id} type="button" className="accordion-option" onClick={() => handleSelect(node.id)}>
        {node.label}
      </button>
    ));

  return (
    <div className="field">
      <span>{label}</span>
      <div className={`accordion-select ${open ? "accordion-select-open" : ""}`}>
        <button
          type="button"
          className="accordion-trigger"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
        >
          <span>{selectedOption?.label ?? placeholder}</span>
          <span className="accordion-chevron">{open ? "-" : "+"}</span>
        </button>

        {open && (
          <div className="accordion-panel">
            {groups.priority.length > 0 && (
              <details className="accordion-group" open>
                <summary>Priority Places</summary>
                <div className="accordion-group-items">{renderItems(groups.priority)}</div>
              </details>
            )}

            {groups.classRooms.length > 0 && (
              <details className="accordion-group">
                <summary>Class Rooms</summary>
                <div className="accordion-group-items">{renderItems(groups.classRooms)}</div>
              </details>
            )}

            {groups.labs.length > 0 && (
              <details className="accordion-group">
                <summary>Labs</summary>
                <div className="accordion-group-items">{renderItems(groups.labs)}</div>
              </details>
            )}

            {groups.others.length > 0 && (
              <details className="accordion-group">
                <summary>Other Places</summary>
                <div className="accordion-group-items">{renderItems(groups.others)}</div>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [graph, setGraph] = useState({
    floorPlan: { width: 768, height: 822 },
    nodes: [],
    destinations: [],
    allowedRoutePairs: [],
  });
  const [currentNode, setCurrentNode] = useState(null);
  const [destinationId, setDestinationId] = useState("");
  const [pathResult, setPathResult] = useState({ path: [], directions: [], totalDistance: 0 });
  const [status, setStatus] = useState("Loading updated graph...");
  const [calibrationMode, setCalibrationMode] = useState(false);
  const [calibrationPoints, setCalibrationPoints] = useState([]);
  const [referenceDistanceMeters, setReferenceDistanceMeters] = useState("20");
  const [metersPerUnit, setMetersPerUnit] = useState(null);
  const [editableNodes, setEditableNodes] = useState([]);
  const [nodeEditorMode, setNodeEditorMode] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState("");
  const [autoAlignNodes, setAutoAlignNodes] = useState(true);
  const [newNodeDraft, setNewNodeDraft] = useState({
    id: "",
    label: "",
    kind: "hall",
    roomId: "",
  });
  const [editableEdges, setEditableEdges] = useState([]);
  const [routeEditorMode, setRouteEditorMode] = useState(false);
  const [selectedRouteStartId, setSelectedRouteStartId] = useState("");
  const [selectedRouteEndId, setSelectedRouteEndId] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const lastReroutedPositionRef = useRef(null);
  const deepLinkAppliedRef = useRef(false);

  useEffect(() => {
    api
      .getGraph()
      .then((result) => {
        setGraph(result);
        setEditableNodes(result.nodes);
        setEditableEdges(result.allowedRoutePairs ?? []);
        setSelectedNodeId(result.nodes[0]?.id ?? "");
        setSelectedRouteStartId(result.nodes[0]?.id ?? "");
        setSelectedRouteEndId(result.nodes[1]?.id ?? result.nodes[0]?.id ?? "");

        const fallbackPlaces =
          result.destinations?.length > 0
            ? result.destinations
            : result.nodes
                .filter((node) => node.kind === "door")
                .map((node) => ({
                  id: node.roomId ?? node.id,
                  label: node.roomId ? node.roomId.replaceAll("_", " ").toUpperCase() : node.label,
                  nodeId: node.id,
                  x: node.x,
                  y: node.y,
                  routeX: node.x,
                  routeY: node.y,
                }));

        const defaultStart = fallbackPlaces.find((node) => node.id === "entrance") ?? fallbackPlaces[0] ?? null;
        setCurrentNode(defaultStart);
        setStatus(
          fallbackPlaces.length > 0
            ? "Updated map loaded. Pick a start point or scan a QR to begin."
            : "Map loaded, but no places were returned. Restart the backend and refresh."
        );
      })
      .catch((error) => setStatus(error.message));
  }, []);

  const placeOptions = useMemo(() => {
    if (graph.destinations.length > 0) {
      return graph.destinations;
    }

    return graph.nodes
      .filter((node) => node.kind === "door")
      .map((node) => ({
        id: node.roomId ?? node.id,
        label: node.roomId ? node.roomId.replaceAll("_", " ").toUpperCase() : node.label,
        nodeId: node.id,
        x: node.x,
        y: node.y,
        routeX: node.x,
        routeY: node.y,
      }));
  }, [graph.destinations, graph.nodes]);

  const destination = useMemo(
    () => placeOptions.find((node) => node.id === destinationId) ?? null,
    [destinationId, placeOptions]
  );
  const groupedPlaceOptions = useMemo(() => buildPlaceGroups(placeOptions), [placeOptions]);
  const selectedEditableNode = useMemo(
    () => editableNodes.find((node) => node.id === selectedNodeId) ?? null,
    [editableNodes, selectedNodeId]
  );
  const selectedRouteExists = useMemo(
    () =>
      editableEdges.some(
        ([from, to]) =>
          (from === selectedRouteStartId && to === selectedRouteEndId) ||
          (from === selectedRouteEndId && to === selectedRouteStartId)
      ),
    [editableEdges, selectedRouteEndId, selectedRouteStartId]
  );

  const refreshPath = useCallback(
    async (startNodeOverride) => {
      if (!destinationId) {
        return;
      }

      const result = await api.getPath({
        destinationNodeId: destinationId,
        startNodeId: startNodeOverride?.id ?? currentNode?.id,
        metersPerUnit,
      });
      setPathResult(result);
      lastReroutedPositionRef.current = startNodeOverride ?? currentNode ?? null;
    },
    [currentNode, destinationId, metersPerUnit]
  );

  const applyStartSelection = useCallback(
    async (requestedId, sourceLabel) => {
      const result = await api.setStart(requestedId);
      const startDestination =
        placeOptions.find((item) => item.nodeId === result.startNode.id) ??
        placeOptions.find((item) => item.id === requestedId) ??
        placeOptions.find((item) => item.nodeId === requestedId) ?? {
          id: requestedId,
          label: result.startNode.label,
          nodeId: result.startNode.id,
          x: result.startNode.x,
          y: result.startNode.y,
          routeX: result.startNode.x,
          routeY: result.startNode.y,
        };

      setCurrentNode(startDestination);
      await refreshPath(startDestination);
      setStatus(`${sourceLabel} set start node to ${startDestination?.label ?? result.startNode.label}.`);
      return startDestination;
    },
    [placeOptions, refreshPath]
  );

  const handleScan = useCallback(
    async (decodedText) => {
      try {
        const requestedId = getNodeIdFromQrPayload(decodedText);
        await applyStartSelection(requestedId, "QR scan");
      } catch (error) {
        setStatus(`QR scan failed: ${error.message}`);
      }
    },
    [applyStartSelection]
  );

  useEffect(() => {
    if (deepLinkAppliedRef.current || placeOptions.length === 0) {
      return;
    }

    deepLinkAppliedRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("start") ?? params.get("nodeId");

    if (!requestedId) {
      return;
    }

    applyStartSelection(requestedId, "Link")
      .then(() => {
        setStatus(`Opened from QR link. Start node set to ${requestedId.replaceAll("_", " ").toUpperCase()}.`);
      })
      .catch((error) => {
        setStatus(`QR link failed: ${error.message}`);
      });
  }, [applyStartSelection, placeOptions.length]);

  const handleDestinationChange = async (event) => {
    const nextDestinationId = event.target.value;
    setDestinationId(nextDestinationId);

    if (!nextDestinationId) {
      setPathResult({ path: [], directions: [], totalDistance: 0 });
      lastReroutedPositionRef.current = null;
      return;
    }

    try {
      const result = await api.getPath({
        destinationNodeId: nextDestinationId,
        startNodeId: currentNode?.id,
        metersPerUnit,
      });
      setPathResult(result);
      lastReroutedPositionRef.current = currentNode ?? null;
      setStatus(`Route updated to ${nextDestinationId.replaceAll("_", " ").toUpperCase()}.`);
    } catch (error) {
      setStatus(error.message);
    }
  };

  const handleMapClick = (position) => {
    if (calibrationMode) {
      setCalibrationPoints((current) => {
        if (current.length === 0) {
          return [position];
        }
        if (current.length === 1) {
          return [current[0], position];
        }
        return [position];
      });
      return;
    }

    if (nodeEditorMode) {
      if (!selectedNodeId) {
        setStatus("Select a node in the editor first.");
        return;
      }

      const alignedPosition = getAlignedPosition(position, editableNodes, selectedNodeId, autoAlignNodes);
      setEditableNodes((current) =>
        current.map((node) =>
          node.id === selectedNodeId
            ? {
                ...node,
                x: alignedPosition.x,
                y: alignedPosition.y,
              }
            : node
        )
      );
      setStatus(
        `Moved ${selectedNodeId} to (${alignedPosition.x}, ${alignedPosition.y}). Copy the JSON and paste it into graph.js.`
      );
      return;
    }

    const nearest = placeOptions.reduce((best, node) => {
      const candidateDistance = distanceBetween(position, node);
      if (!best || candidateDistance < best.distance) {
        return { node, distance: candidateDistance };
      }
      return best;
    }, null)?.node;

    if (!nearest) {
      return;
    }

    setCurrentNode(nearest);
    if (destinationId) {
      refreshPath(nearest).catch((error) => setStatus(error.message));
    }
  };

  const nudgeSelectedNode = (dx, dy) => {
    if (!selectedNodeId) {
      return;
    }

    setEditableNodes((current) =>
      current.map((node) => {
        if (node.id !== selectedNodeId) {
          return node;
        }

        const alignedPosition = getAlignedPosition(
          { x: node.x + dx, y: node.y + dy },
          current,
          selectedNodeId,
          autoAlignNodes
        );

        return {
          ...node,
          x: alignedPosition.x,
          y: alignedPosition.y,
        };
      })
    );
  };

  const addNode = () => {
    const nextId = slugifyIdentifier(newNodeDraft.id || newNodeDraft.label);
    if (!nextId) {
      setStatus("Enter a node id or label before adding a node.");
      return;
    }

    if (editableNodes.some((node) => node.id === nextId)) {
      setStatus("That node id already exists. Choose a different id.");
      return;
    }

    const label = newNodeDraft.label.trim() || formatNodeLabelFromId(nextId);
    const baseNode = selectedEditableNode ?? editableNodes[editableNodes.length - 1];
    const nextNode = {
      id: nextId,
      label,
      kind: newNodeDraft.kind,
      x: Number((baseNode?.x ?? graph.floorPlan.width / 2).toFixed(2)),
      y: Number((baseNode?.y ?? graph.floorPlan.height / 2).toFixed(2)),
    };

    if (newNodeDraft.kind === "door") {
      nextNode.roomId = slugifyIdentifier(newNodeDraft.roomId || nextId);
    }

    setEditableNodes((current) => [...current, nextNode]);
    setSelectedNodeId(nextId);
    setNewNodeDraft({
      id: "",
      label: "",
      kind: "hall",
      roomId: "",
    });
    setStatus(`Added ${nextId}. Click on the map to place it precisely.`);
  };

  const handleAdminUnlock = () => {
    if (ADMIN_PASSWORD && adminPassword === ADMIN_PASSWORD) {
      setAdminUnlocked(true);
      setAdminPassword("");
      setStatus("Admin tools unlocked.");
      return;
    }

    setStatus("Incorrect admin password.");
  };

  const copyNodesJson = async () => {
    const json = JSON.stringify(editableNodes, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setStatus("Updated nodes JSON copied. Paste it into backend/src/data/graph.js.");
    } catch (_error) {
      setStatus("Could not copy automatically. Use the JSON box to copy the nodes manually.");
    }
  };

  const copyEdgesJson = async () => {
    const json = JSON.stringify(editableEdges, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setStatus("Allowed route pairs copied. Paste them into backend/src/data/graph.js.");
    } catch (_error) {
      setStatus("Could not copy automatically. Use the JSON box to copy the route pairs manually.");
    }
  };

  const deleteSelectedNode = () => {
    if (!selectedNodeId) {
      setStatus("Select a node before deleting.");
      return;
    }

    const remainingNodes = editableNodes.filter((node) => node.id !== selectedNodeId);
    setEditableNodes(remainingNodes);
    setSelectedNodeId(remainingNodes[0]?.id ?? "");
    setStatus(`Deleted ${selectedNodeId} from the editable node list. Copy the JSON to persist the change.`);
  };

  const addAllowedRoute = () => {
    if (!selectedRouteStartId || !selectedRouteEndId) {
      setStatus("Choose both route nodes first.");
      return;
    }
    if (selectedRouteStartId === selectedRouteEndId) {
      setStatus("A route must connect two different nodes.");
      return;
    }
    if (selectedRouteExists) {
      setStatus("That allowed route already exists.");
      return;
    }

    setEditableEdges((current) => [...current, [selectedRouteStartId, selectedRouteEndId]]);
    setStatus(`Added allowed route: ${selectedRouteStartId} <-> ${selectedRouteEndId}`);
  };

  const removeAllowedRoute = () => {
    if (!selectedRouteExists) {
      setStatus("That route pair is not in the allowed route list.");
      return;
    }

    setEditableEdges((current) =>
      current.filter(
        ([from, to]) =>
          !(
            (from === selectedRouteStartId && to === selectedRouteEndId) ||
            (from === selectedRouteEndId && to === selectedRouteStartId)
          )
      )
    );
    setStatus(`Removed allowed route: ${selectedRouteStartId} <-> ${selectedRouteEndId}`);
  };

  const applyCalibration = async () => {
    if (calibrationPoints.length !== 2) {
      setStatus("Pick two points on the scale bar first.");
      return;
    }

    const distanceUnits = distanceBetween(calibrationPoints[0], calibrationPoints[1]);
    const referenceMeters = Number(referenceDistanceMeters);

    if (!referenceMeters || referenceMeters <= 0 || !Number.isFinite(referenceMeters)) {
      setStatus("Enter a valid real-world distance in meters.");
      return;
    }

    const nextMetersPerUnit = referenceMeters / distanceUnits;
    setMetersPerUnit(nextMetersPerUnit);
    setCalibrationMode(false);
    setStatus(`Calibration applied: 1 map unit = ${nextMetersPerUnit.toFixed(4)} m`);

    if (destinationId) {
      try {
        const result = await api.getPath({
          destinationNodeId: destinationId,
          startNodeId: currentNode?.id,
          metersPerUnit: nextMetersPerUnit,
        });
        setPathResult(result);
      } catch (error) {
        setStatus(error.message);
      }
    }
  };

  return (
    <div className="design-shell">
      <aside className="design-sidebar">
        <div className="design-brand">MAP-IN</div>

        <nav className="design-nav">
          <button type="button" className="design-nav-item design-nav-item-active">
            <span className="design-nav-icon">M</span>
            <span>Map</span>
          </button>
          <button type="button" className="design-nav-item">
            <span className="design-nav-icon">S</span>
            <span>Search</span>
          </button>
          <button type="button" className="design-nav-item">
            <span className="design-nav-icon">D</span>
            <span>Directory</span>
          </button>
          <button type="button" className="design-nav-item">
            <span className="design-nav-icon">C</span>
            <span>Controls</span>
          </button>
          <button type="button" className="design-nav-item" onClick={() => setAdminOpen((current) => !current)}>
            <span className="design-nav-icon">A</span>
            <span>{adminOpen ? "Hide Admin" : "Admin Tools"}</span>
          </button>
        </nav>

        <div className="design-sidebar-footer">
          <span className="credit-label">Developed by</span>
          <span className="credit-names">Saransh Saxena, Rajveer Singh, Asit Shastri, Rohan</span>
          <span className="credit-guide">Guided by Kaustubh Dhondge</span>
        </div>

        {adminOpen && (
          <div className="panel admin-panel design-admin-panel">
            <div className="panel-header">
              <h3>Admin Access</h3>
              {adminUnlocked && <span className="admin-badge">Unlocked</span>}
            </div>
            {!adminUnlocked ? (
              <>
                <label className="field">
                  <span>Password</span>
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(event) => setAdminPassword(event.target.value)}
                    placeholder="Enter admin password"
                  />
                </label>
                <div className="button-row">
                  <button type="button" onClick={handleAdminUnlock}>
                    Unlock Editors
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="panel-header mini-header">
                  <h3>Node Editor</h3>
                  <button
                    className="button-ghost"
                    type="button"
                    onClick={() => {
                      setNodeEditorMode((current) => !current);
                      setCalibrationPoints([]);
                    }}
                  >
                    {nodeEditorMode ? "Hide Nodes Edit" : "Show Nodes Edit"}
                  </button>
                </div>
                {nodeEditorMode && (
                  <>
                    <div className="editor-toolbar">
                      <label className="toggle-chip">
                        <input
                          type="checkbox"
                          checked={autoAlignNodes}
                          onChange={(event) => setAutoAlignNodes(event.target.checked)}
                        />
                        <span>Auto-align nodes</span>
                      </label>
                      <span className="muted">Snap threshold: {SNAP_THRESHOLD}px</span>
                    </div>
                    <label className="field">
                      <span>Select node</span>
                      <select value={selectedNodeId} onChange={(event) => setSelectedNodeId(event.target.value)}>
                        {editableNodes.map((node) => (
                          <option key={node.id} value={node.id}>
                            {node.id}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p className="muted">
                      {selectedEditableNode
                        ? `Current coordinates: x=${selectedEditableNode.x}, y=${selectedEditableNode.y}`
                        : "No node selected."}
                    </p>
                    <div className="node-creator">
                      <div className="node-creator-header">
                        <strong>Add New Node</strong>
                        <span className="muted">New nodes are added near the selected node for quick placement.</span>
                      </div>
                      <label className="field compact-field">
                        <span>Node id</span>
                        <input
                          type="text"
                          value={newNodeDraft.id}
                          onChange={(event) => setNewNodeDraft((current) => ({ ...current, id: event.target.value }))}
                          placeholder="example_hall_node"
                        />
                      </label>
                      <label className="field compact-field">
                        <span>Label</span>
                        <input
                          type="text"
                          value={newNodeDraft.label}
                          onChange={(event) => setNewNodeDraft((current) => ({ ...current, label: event.target.value }))}
                          placeholder="Example Hall Node"
                        />
                      </label>
                      <div className="button-row split-row">
                        <label className="field compact-field">
                          <span>Kind</span>
                          <select
                            value={newNodeDraft.kind}
                            onChange={(event) =>
                              setNewNodeDraft((current) => ({
                                ...current,
                                kind: event.target.value,
                                roomId: event.target.value === "door" ? current.roomId : "",
                              }))
                            }
                          >
                            <option value="hall">Hall</option>
                            <option value="door">Door</option>
                          </select>
                        </label>
                        {newNodeDraft.kind === "door" && (
                          <label className="field compact-field">
                            <span>Room id</span>
                            <input
                              type="text"
                              value={newNodeDraft.roomId}
                              onChange={(event) =>
                                setNewNodeDraft((current) => ({ ...current, roomId: event.target.value }))
                              }
                              placeholder="room_id"
                            />
                          </label>
                        )}
                      </div>
                      <button type="button" onClick={addNode}>
                        Add Node
                      </button>
                    </div>
                    <div className="button-row">
                      <button type="button" onClick={() => nudgeSelectedNode(0, -10)}>
                        Up
                      </button>
                      <button type="button" onClick={() => nudgeSelectedNode(-10, 0)}>
                        Left
                      </button>
                      <button type="button" onClick={() => nudgeSelectedNode(10, 0)}>
                        Right
                      </button>
                      <button type="button" onClick={() => nudgeSelectedNode(0, 10)}>
                        Down
                      </button>
                    </div>
                    <div className="button-row">
                      <button type="button" onClick={copyNodesJson}>
                        Copy Nodes JSON
                      </button>
                      <button type="button" onClick={deleteSelectedNode} disabled={!selectedNodeId}>
                        Delete Node
                      </button>
                    </div>
                    <div className="button-row">
                      <button
                        type="button"
                        onClick={() => {
                          setEditableNodes(graph.nodes);
                          setSelectedNodeId(graph.nodes[0]?.id ?? "");
                          setStatus("Node editor reset to the last loaded graph.");
                        }}
                      >
                        Reset Nodes
                      </button>
                    </div>
                    <label className="field">
                      <span>Updated nodes JSON</span>
                      <textarea className="nodes-json" readOnly value={JSON.stringify(editableNodes, null, 2)} rows={10} />
                    </label>
                  </>
                )}

                <div className="panel-header mini-header">
                  <h3>Route Editor</h3>
                  <button
                    className="button-ghost"
                    type="button"
                    onClick={() => {
                      setRouteEditorMode((current) => !current);
                      setNodeEditorMode(false);
                      setCalibrationPoints([]);
                    }}
                  >
                    {routeEditorMode ? "Hide Routes Edit" : "Show Routes Edit"}
                  </button>
                </div>
                {routeEditorMode && (
                  <>
                    <label className="field">
                      <span>From node</span>
                      <select value={selectedRouteStartId} onChange={(event) => setSelectedRouteStartId(event.target.value)}>
                        {editableNodes.map((node) => (
                          <option key={`from-${node.id}`} value={node.id}>
                            {node.id}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>To node</span>
                      <select value={selectedRouteEndId} onChange={(event) => setSelectedRouteEndId(event.target.value)}>
                        {editableNodes.map((node) => (
                          <option key={`to-${node.id}`} value={node.id}>
                            {node.id}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p className="muted">
                      {selectedRouteExists
                        ? "This node pair is currently allowed."
                        : "This node pair is currently blocked."}
                    </p>
                    <div className="button-row">
                      <button type="button" onClick={addAllowedRoute}>
                        Add Allowed Route
                      </button>
                      <button type="button" onClick={removeAllowedRoute}>
                        Remove Route
                      </button>
                    </div>
                    <div className="button-row">
                      <button type="button" onClick={copyEdgesJson}>
                        Copy Route JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditableEdges(graph.allowedRoutePairs ?? []);
                          setStatus("Route editor reset to the last loaded graph.");
                        }}
                      >
                        Reset Routes
                      </button>
                    </div>
                    <label className="field">
                      <span>Allowed route pairs JSON</span>
                      <textarea className="nodes-json" readOnly value={JSON.stringify(editableEdges, null, 2)} rows={10} />
                    </label>
                  </>
                )}

                <div className="panel-header mini-header">
                  <h3>Scale Calibration</h3>
                  <button
                    className="button-ghost"
                    type="button"
                    onClick={() => {
                      setCalibrationMode((current) => !current);
                      setCalibrationPoints([]);
                    }}
                  >
                    {calibrationMode ? "Cancel" : "Pick Scale"}
                  </button>
                </div>
                <label className="field">
                  <span>Known scale-bar length (meters)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={referenceDistanceMeters}
                    onChange={(event) => setReferenceDistanceMeters(event.target.value)}
                  />
                </label>
                <p className="muted">
                  {calibrationPoints.length === 0 && "Start calibration, then click the first end of the scale bar."}
                  {calibrationPoints.length === 1 && "Now click the second end of the scale bar."}
                  {calibrationPoints.length === 2 &&
                    `Measured ${distanceBetween(calibrationPoints[0], calibrationPoints[1]).toFixed(2)} map units.`}
                </p>
                <div className="button-row">
                  <button type="button" disabled={calibrationPoints.length !== 2} onClick={applyCalibration}>
                    Apply Calibration
                  </button>
                  <button type="button" onClick={() => setCalibrationPoints([])}>
                    Reset Points
                  </button>
                </div>
                <p className="muted">
                  {metersPerUnit ? `Active scale: 1 unit = ${metersPerUnit.toFixed(4)} m` : "No calibration applied yet."}
                </p>

                <div className="panel-header mini-header">
                  <h3>QR Sheet</h3>
                  <a className="button-link" href="/qr-sheet.html" target="_blank" rel="noreferrer">
                    Open Deep-Link QR Codes
                  </a>
                </div>
                <p className="muted">
                  These QR codes open the app directly with the start point already filled, so visitors can scan from a
                  normal phone camera.
                </p>
              </>
            )}
          </div>
        )}
      </aside>

      <main className="design-stage">
        <div className="design-topbar">
          <div className="design-search glass-strip">
            <span className="design-search-icon">Search</span>
            <input type="text" placeholder="Search destinations, rooms, and facilities..." />
            <span className="design-search-icon">Voice</span>
          </div>
          <div className="design-topbar-actions">
            <button type="button" className="design-circle-button">N</button>
            <button type="button" className="design-circle-button">U</button>
          </div>
        </div>

        <div className="design-mobile-header">
          <div>
            <span className="eyebrow">Indoor Navigation Experience</span>
            <h1>MAP-IN</h1>
          </div>
          <button className="button-ghost admin-toggle" type="button" onClick={() => setAdminOpen((current) => !current)}>
            {adminOpen ? "Hide Admin" : "Admin"}
          </button>
        </div>

        <section className="design-map-region">
          <div className="design-floor-chips">
            <button type="button" className="design-floor-chip design-floor-chip-active">L4</button>
            <button type="button" className="design-floor-chip">L3</button>
            <button type="button" className="design-floor-chip">L2</button>
            <button type="button" className="design-floor-chip">L1</button>
          </div>

          <div className="design-map-frame">
            <FloorPlanMap
              floorPlan={graph.floorPlan}
              path={pathResult.path}
              currentNode={currentNode}
              destination={destination}
              editableNodes={editableNodes}
              nodeEditorMode={nodeEditorMode}
              selectedNodeId={selectedNodeId}
              editableEdges={editableEdges}
              routeEditorMode={routeEditorMode}
              selectedRouteStartId={selectedRouteStartId}
              selectedRouteEndId={selectedRouteEndId}
              calibrationMode={calibrationMode}
              calibrationPoints={calibrationPoints}
              autoAlignNodes={autoAlignNodes}
              onNodeSelect={setSelectedNodeId}
              onMapClick={handleMapClick}
              minimal
            />
          </div>

          <div className="design-map-controls">
            <button type="button" className="design-circle-button">+</button>
            <button type="button" className="design-circle-button">-</button>
            <button type="button" className="design-circle-button design-circle-button-primary">Me</button>
          </div>

          <div className="design-bottom-sheet">
            <div className="design-sheet-header">
              <div>
                <span className="sheet-label">Destination</span>
                <h2>Choose where you'd like to go</h2>
                <p className="status-inline">{status}</p>
              </div>
            </div>

            <div className="design-sheet-grid">
              <div className="panel design-panel-block">
                <h3>Start Point</h3>
                <p className="muted">Current location: {currentNode?.label ?? "Not set"}</p>
                <PlaceAccordionSelect
                  label="Jump to a marked place"
                  placeholder="Choose current place"
                  value={currentNode?.id ?? ""}
                  groups={groupedPlaceOptions}
                  onSelect={(nextId) => {
                    const nextNode = placeOptions.find((node) => node.id === nextId) ?? null;
                    setCurrentNode(nextNode);
                    if (nextNode && destinationId) {
                      refreshPath(nextNode).catch((error) => setStatus(error.message));
                    }
                  }}
                />
                <QRScanner onScan={handleScan} compact />
              </div>

              <div className="panel design-panel-block">
                <h3>Destination</h3>
                <PlaceAccordionSelect
                  label="Select destination"
                  placeholder="Choose a place"
                  value={destinationId}
                  groups={groupedPlaceOptions}
                  onSelect={(nextId) => {
                    handleDestinationChange({ target: { value: nextId } });
                  }}
                />
                <p className="muted">Tap any point on the map and the nearest mapped place becomes your starting point.</p>
              </div>

              <div className="panel design-panel-block design-directions-block">
                <h3>Directions</h3>
                <ol className="directions">
                  {pathResult.directions.length === 0 ? (
                    <li>Select a destination to generate directions.</li>
                  ) : (
                    pathResult.directions.map((step, index) => <li key={`${step}-${index}`}>{step}</li>)
                  )}
                </ol>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
