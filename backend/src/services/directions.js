function vector(from, to) {
  return { x: to.x - from.x, y: to.y - from.y };
}

function cross(a, b) {
  return a.x * b.y - a.y * b.x;
}

function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

export function buildDirections(path) {
  return buildDirectionsWithScale(path, null);
}

export function buildDirectionsWithScale(path, metersPerUnit = null) {
  if (path.length <= 1) {
    return ["You are already at the destination."];
  }

  const steps = [`Start at ${path[0].label}.`];
  const formatDistance = (distanceInUnits) => {
    if (!metersPerUnit) {
      return `about ${Math.round(distanceInUnits)} units`;
    }

    const meters = distanceInUnits * metersPerUnit;
    return `about ${meters.toFixed(1)} m`;
  };

  for (let i = 1; i < path.length; i += 1) {
    const current = path[i];
    const previous = path[i - 1];
    const currentVector = vector(previous, current);
    const distance = Math.hypot(currentVector.x, currentVector.y);

    if (i === 1) {
      steps.push(`Go straight for ${formatDistance(distance)} to ${current.label}.`);
      continue;
    }

    const before = vector(path[i - 2], previous);
    const turn = cross(before, currentVector);
    const alignment = dot(before, currentVector);

    if (Math.abs(turn) < 20 && alignment > 0) {
      steps.push(`Continue straight for ${formatDistance(distance)} to ${current.label}.`);
    } else if (turn > 0) {
      steps.push(`Turn left and continue ${formatDistance(distance)} to ${current.label}.`);
    } else {
      steps.push(`Turn right and continue ${formatDistance(distance)} to ${current.label}.`);
    }
  }

  steps.push(`You have arrived at ${path[path.length - 1].label}.`);
  return steps;
}
