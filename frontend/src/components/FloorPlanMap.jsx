export function FloorPlanMap({
  floorPlan,
  path,
  currentNode,
  destination,
  editableNodes,
  nodeEditorMode,
  selectedNodeId,
  editableEdges,
  routeEditorMode,
  selectedRouteStartId,
  selectedRouteEndId,
  calibrationPoints,
  calibrationMode,
  autoAlignNodes,
  onNodeSelect,
  onMapClick,
  minimal = false,
}) {
  const pathPoints = path.map((node) => `${node.x},${node.y}`).join(" ");
  const calibrationLine =
    calibrationPoints.length === 2
      ? `${calibrationPoints[0].x},${calibrationPoints[0].y} ${calibrationPoints[1].x},${calibrationPoints[1].y}`
      : "";
  const currentMarkerX = currentNode?.routeX ?? currentNode?.x ?? null;
  const currentMarkerY = currentNode?.routeY ?? currentNode?.y ?? null;
  const currentLabel = currentNode ? `You are here: ${currentNode.label}` : "";
  const currentPopupWidth = Math.max(150, currentLabel.length * 7.2);
  const currentPopupX = currentMarkerX != null ? currentMarkerX - currentPopupWidth / 2 : 0;
  const currentPopupY = currentMarkerY != null ? currentMarkerY - 56 : 0;

  return (
    <div className={minimal ? "map-card map-card-minimal" : "map-card"}>
      {!minimal && (
        <div className="map-header">
          <div>
            <h2>Floor Plan</h2>
            <p>Beautiful routing, manual node control, and hallway-safe navigation on the current campus layout.</p>
          </div>
        </div>
      )}

      <svg
        className="map-canvas"
        viewBox={`0 0 ${floorPlan.width} ${floorPlan.height}`}
        onClick={(event) => {
          const svg = event.currentTarget;
          const screenMatrix = svg.getScreenCTM();
          if (!screenMatrix) {
            return;
          }

          const svgPoint = svg.createSVGPoint();
          svgPoint.x = event.clientX;
          svgPoint.y = event.clientY;

          const translatedPoint = svgPoint.matrixTransform(screenMatrix.inverse());
          onMapClick({
            x: Number(translatedPoint.x.toFixed(2)),
            y: Number(translatedPoint.y.toFixed(2)),
          });
        }}
      >
        <image href="/2D_Map.png" width={floorPlan.width} height={floorPlan.height} />

        {path.length > 1 && (
          <polyline
            points={pathPoints}
            fill="none"
            stroke="#4f7cff"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.92"
          />
        )}

        {calibrationPoints.map((point, index) => (
          <circle
            key={`calibration-${index}`}
            cx={point.x}
            cy={point.y}
            r="9"
            fill="#8b5cf6"
            stroke="white"
            strokeWidth="3"
          />
        ))}

        {calibrationPoints.length === 2 && (
          <polyline
            points={calibrationLine}
            fill="none"
            stroke="#8b5cf6"
            strokeWidth="6"
            strokeDasharray="10 8"
            strokeLinecap="round"
          />
        )}

        {nodeEditorMode &&
          editableNodes.map((node) => {
            const selected = node.id === selectedNodeId;
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={selected ? "11" : "8"}
                  className={selected ? "editor-node editor-node-selected" : "editor-node"}
                  onClick={(event) => {
                    event.stopPropagation();
                    onNodeSelect(node.id);
                  }}
                />
                {selected && (
                  <text x={node.x + 14} y={node.y - 12} className="editor-node-label">
                    {node.id}
                  </text>
                )}
              </g>
            );
          })}

        {routeEditorMode &&
          editableEdges.map(([from, to], index) => {
            const fromNode = editableNodes.find((node) => node.id === from);
            const toNode = editableNodes.find((node) => node.id === to);
            if (!fromNode || !toNode) {
              return null;
            }

            const selected =
              (selectedRouteStartId === from && selectedRouteEndId === to) ||
              (selectedRouteStartId === to && selectedRouteEndId === from);

            return (
              <line
                key={`${from}-${to}-${index}`}
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                className={selected ? "editor-edge editor-edge-selected" : "editor-edge"}
              />
            );
          })}

        {destination && (
          <circle
            cx={destination.routeX ?? destination.x}
            cy={destination.routeY ?? destination.y}
            r="10"
            fill="#ff4d67"
            stroke="white"
            strokeWidth="3"
          />
        )}

        {currentNode && (
          <g>
            <rect
              x={currentPopupX}
              y={currentPopupY}
              width={currentPopupWidth}
              height="30"
              rx="10"
              className="you-are-here-box"
            />
            <text x={currentMarkerX} y={currentPopupY + 20} textAnchor="middle" className="you-are-here-text">
              {currentLabel}
            </text>
            <line
              x1={currentMarkerX}
              y1={currentPopupY + 30}
              x2={currentMarkerX}
              y2={currentMarkerY - 12}
              className="you-are-here-line"
            />
            <circle
              cx={currentMarkerX}
              cy={currentMarkerY}
              r="10"
              fill="#34d399"
              stroke="white"
              strokeWidth="3"
            />
          </g>
        )}

        {calibrationMode && calibrationPoints.length < 2 && (
          <text x="20" y="30" className="map-hint">
            Click the two ends of the scale bar
          </text>
        )}

        {nodeEditorMode && selectedNodeId && (
          <text x="20" y="58" className="map-hint map-hint-secondary">
            Node editor: click anywhere to place {selectedNodeId}
          </text>
        )}

        {nodeEditorMode && (
          <text x="20" y="82" className="map-hint map-hint-secondary">
            {autoAlignNodes ? "Auto-align is on: nodes snap to nearby x/y lines." : "Auto-align is off."}
          </text>
        )}

        {routeEditorMode && selectedRouteStartId && selectedRouteEndId && (
          <text x="20" y={nodeEditorMode ? "106" : "58"} className="map-hint map-hint-secondary">
            Route editor: {selectedRouteStartId} &lt;-&gt; {selectedRouteEndId}
          </text>
        )}
      </svg>
    </div>
  );
}




