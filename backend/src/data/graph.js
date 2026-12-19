export const floorPlan = {
  width: 768,
  height: 822,
};

export const nodes = [
  { id: "entrance_top", label: "Entrance", kind: "door", x: 632.77, y: 84.63 },
  { id: "right_hall_top", label: "Hallway", kind: "hall", x: 632.77, y: 203.03 },
  { id: "right_hall_mid", label: "Hallway", kind: "hall", x: 632.77, y: 468.27 },
  { id: "reception_lobby", label: "RECEPTION LOBBY", kind: "hall", x: 632.77, y: 576.16 },
  { id: "reception_door", label: "Reception", kind: "door", roomId: "reception", x: 632.77, y: 613.49 },
  { id: "reception_turn", label: "Hallway", kind: "hall", x: 598.61, y: 577.42 },
  { id: "office_area_door", label: "OFFICE AREA", kind: "door", roomId: "office_area", x: 632.77, y: 695.33 },
  { id: "conference_turn", label: "Hallway", kind: "hall", x: 688.13, y: 727.6 },
  { id: "conference_room_door", label: "CONFERENCE ROOM", kind: "door", roomId: "conference_room", x: 650.68, y: 768.8 },
  { id: "director_office_door", label: "Director's Office", kind: "door", roomId: "director_office", x: 688.13, y: 768.8 },
  { id: "left_hall_726", label: "Hallway", kind: "hall", x: 294.39, y: 651.61 },
  { id: "left_hall_708", label: "Hallway", kind: "hall", x: 228.01, y: 613.49 },
  { id: "left_hall_607", label: "Hallway", kind: "hall", x: 228.01, y: 576.16 },
  { id: "left_hall_510", label: "Hallway", kind: "hall", x: 228.01, y: 543.5 },
  { id: "left_hall_414", label: "Hallway", kind: "hall", x: 228.01, y: 432.46 },
  { id: "left_hall_315", label: "Hallway", kind: "hall", x: 228.01, y: 303.86 },
  { id: "cross_291_left", label: "Hallway", kind: "hall", x: 273.83, y: 445.19 },
  { id: "cross_205_left", label: "Hallway", kind: "hall", x: 228.01, y: 341.32 },
  { id: "cross_127_left", label: "Hallway", kind: "hall", x: 273.83, y: 500.38 },
  { id: "center_hall_726", label: "Hallway", kind: "hall", x: 262.25, y: 651.61 },
  { id: "center_hall_331", label: "Hallway", kind: "hall", x: 330.39, y: 651.61 },
  { id: "center_hall_395", label: "Hallway", kind: "hall", x: 370.4, y: 651.61 },
  { id: "center_hall_459", label: "Hallway", kind: "hall", x: 414.71, y: 651.61 },
  { id: "center_hall_533", label: "Hallway", kind: "hall", x: 508.61, y: 579.92 },
  { id: "center_hall_608", label: "Hallway", kind: "hall", x: 553.65, y: 579.92 },
  { id: "mid_hall_291", label: "Hallway", kind: "hall", x: 385.07, y: 521.18 },
  { id: "theatre_turn", label: "Hallway", kind: "hall", x: 451.85, y: 579.92 },
  { id: "open_area_theatre_door", label: "OPEN AREA THEATRE Door", kind: "door", roomId: "open_area_theatre", x: 451.85, y: 527.48 },
  { id: "canteen_door", label: "CANTEEN Door", kind: "door", roomId: "canteen", x: 305.07, y: 521.18 },
  { id: "class_room_5_door", label: "CLASS ROOM 5 Door", kind: "door", roomId: "class_room_5", x: 206.22, y: 627.74 },
  { id: "class_room_6_door", label: "CLASS ROOM 6 Door", kind: "door", roomId: "class_room_6", x: 206.22, y: 543.5 },
  { id: "faculty_room_door", label: "FACULTY ROOM Door", kind: "door", roomId: "faculty_room", x: 206.22, y: 483.65 },
  { id: "ece_lab_1_door", label: "ECE LAB 1 Door", kind: "door", roomId: "ece_lab_1", x: 206.22, y: 418.72 },
  { id: "ece_lab_2_door", label: "ECE LAB 2 Door", kind: "door", roomId: "ece_lab_2", x: 206.22, y: 341.32 },
  { id: "ece_lab_3_door", label: "ECE LAB 3 Door", kind: "door", roomId: "ece_lab_3", x: 206.22, y: 255.69 },
  { id: "boys_washroom_door", label: "BOYS WASHROOM", kind: "door", roomId: "boys_washroom", x: 206.22, y: 203.03 },
  { id: "gym_door", label: "GYM Door", kind: "door", roomId: "gym", x: 249.91, y: 191.86 },
  { id: "cse_lab_1_door", label: "CSE LAB 1 Door", kind: "door", roomId: "cse_lab_1", x: 294.39, y: 369.47 },
  { id: "cse_lab_2_door", label: "CSE LAB 2 Door", kind: "door", roomId: "cse_lab_2", x: 294.39, y: 291.38 },
  { id: "cse_lab_3_door", label: "CSE LAB 3 Door", kind: "door", roomId: "cse_lab_3", x: 305.07, y: 213.99 },
  { id: "class_room_4_door", label: "CLASS ROOM 4 Door", kind: "door", roomId: "class_room_4", x: 262.25, y: 684.58 },
  { id: "class_room_3_door", label: "CLASS ROOM 3 Door", kind: "door", roomId: "class_room_3", x: 330.39, y: 684.58 },
  { id: "library_door", label: "LIBRARY", kind: "door", roomId: "library", x: 370.4, y: 684.58 },
  { id: "faculty_room_2_door", label: "FACULTY ROOM 2 Door", kind: "door", roomId: "faculty_room_2", x: 414.71, y: 684.58 },
  { id: "class_room_2_door", label: "CLASS ROOM 2 Door", kind: "door", roomId: "class_room_2", x: 508.61, y: 684.58 },
  { id: "class_room_1_door", label: "CLASS ROOM 1 Door", kind: "door", roomId: "class_room_1", x: 561.91, y: 683.15 },
  { id: "water_cooler_door", label: "WATER COOLER", kind: "door", roomId: "water_cooler", x: 206.22, y: 668.42 },
  { id: "girls_washroom_door", label: "GIRL'S WASHROOM", kind: "door", roomId: "girls_washroom", x: 206.22, y: 695.33 },
  { id: "oat_turn", label: "Oat Turn", kind: "hall", x: 385.07, y: 576.16 },
  { id: "canteen_turn", label: "Canteen turn", kind: "hall", x: 273.83, y: 521.18 },
  { id: "ri1", label: "ri1", kind: "hall", x: 228.01, y: 500.38 },
  { id: "r12", label: "r12", kind: "hall", x: 273.83, y: 468.27 },
  { id: "ri3", label: "ri3", kind: "hall", x: 273.83, y: 418.72 },
  { id: "le1", label: "le1", kind: "hall", x: 228.01, y: 369.47 },
  { id: "le2", label: "le2", kind: "hall", x: 228.01, y: 392.51 },
  { id: "le3", label: "le3", kind: "hall", x: 228.01, y: 468.27 },
  { id: "le4", label: "le4", kind: "hall", x: 228.01, y: 651.61 },
  { id: "do1", label: "do1", kind: "hall", x: 632.77, y: 651.61 },
  { id: "do2", label: "do2", kind: "hall", x: 650.68, y: 727.6 },
  { id: "do3", label: "do3", kind: "hall", x: 553.65, y: 654.82 },
  { id: "do4", label: "do4", kind: "hall", x: 508.61, y: 651.61 },
  { id: "he1", label: "he1", kind: "hall", x: 414.71, y: 577.42 },
  { id: "he2", label: "he2", kind: "hall", x: 385.07, y: 543.5 },
  { id: "he3", label: "he3", kind: "hall", x: 344.81, y: 521.18 },
  { id: "l5", label: "l5", kind: "hall", x: 228.01, y: 255.69 },
  { id: "l6", label: "l6", kind: "hall", x: 228.01, y: 213.99 },
  { id: "r5", label: "r5", kind: "hall", x: 273.83, y: 213.99 },
  { id: "r6", label: "r6", kind: "hall", x: 273.83, y: 255.69 },
  { id: "r7", label: "r7", kind: "hall", x: 273.83, y: 291.38 },
  { id: "r8", label: "r8", kind: "hall", x: 273.83, y: 323.84 },
  { id: "r9", label: "r9", kind: "hall", x: 273.83, y: 356.3 },
  { id: "r10", label: "r10", kind: "hall", x: 273.83, y: 392.51 },
  { id: "he8", label: "he8", kind: "hall", x: 483.38, y: 579.92 },
  { id: "he10", label: "he10", kind: "hall", x: 468.4, y: 651.61 },
];

function getNode(id) {
  return nodes.find((node) => node.id === id);
}

function destination(id, label, nodeId) {
  const node = getNode(nodeId);
  return {
    id,
    label,
    nodeId,
    x: node.x,
    y: node.y,
    routeX: node.x,
    routeY: node.y,
  };
}

export const destinations = [
  destination("entrance", "ENTRANCE", "entrance_top"),
  destination("reception_lobby", "RECEPTION LOBBY", "reception_lobby"),
  destination("boys_washroom", "BOYS WASHROOM", "boys_washroom_door"),
  destination("gym", "GYM", "gym_door"),
  destination("cse_lab_3", "CSE LAB 3", "cse_lab_3_door"),
  destination("cse_lab_2", "CSE LAB 2", "cse_lab_2_door"),
  destination("cse_lab_1", "CSE LAB 1", "cse_lab_1_door"),
  destination("ece_lab_3", "ECE LAB 3", "ece_lab_3_door"),
  destination("ece_lab_2", "ECE LAB 2", "ece_lab_2_door"),
  destination("ece_lab_1", "ECE LAB 1", "ece_lab_1_door"),
  destination("faculty_room", "FACULTY ROOM", "faculty_room_door"),
  destination("class_room_6", "CLASS ROOM 6", "class_room_6_door"),
  destination("class_room_5", "CLASS ROOM 5", "class_room_5_door"),
  destination("water_cooler", "WATER COOLER", "water_cooler_door"),
  destination("girls_washroom", "GIRL'S WASHROOM", "girls_washroom_door"),
  destination("canteen", "CANTEEN", "canteen_door"),
  destination("open_area_theatre", "OPEN AREA THEATRE", "open_area_theatre_door"),
  destination("reception", "RECEPTION", "reception_door"),
  destination("office_area", "OFFICE AREA", "office_area_door"),
  destination("class_room_4", "CLASS ROOM 4", "class_room_4_door"),
  destination("class_room_3", "CLASS ROOM 3", "class_room_3_door"),
  destination("library", "LIBRARY", "library_door"),
  destination("faculty_room_2", "FACULTY ROOM 2", "faculty_room_2_door"),
  destination("class_room_2", "CLASS ROOM 2", "class_room_2_door"),
  destination("class_room_1", "CLASS ROOM 1", "class_room_1_door"),
  destination("conference_room", "CONFERENCE ROOM", "conference_room_door"),
  destination("director_office", "DIRECTOR'S OFFICE", "director_office_door"),
];

export const allowedRoutePairs = [
  ["entrance_top", "right_hall_top"],
  ["right_hall_top", "right_hall_mid"],
  ["right_hall_mid", "reception_lobby"],
  ["reception_lobby", "reception_door"],
  ["reception_lobby", "reception_turn"],
  ["reception_lobby", "do1"],
  ["reception_turn", "center_hall_608"],

  ["do1", "office_area_door"],
  ["do1", "do2"],
  ["do2", "conference_turn"],
  ["conference_turn", "conference_room_door"],
  ["conference_turn", "director_office_door"],

  ["left_hall_708", "class_room_5_door"],
  ["left_hall_607", "class_room_6_door"],
  ["left_hall_708", "left_hall_607"],
  ["left_hall_607", "left_hall_510"],
  ["left_hall_510", "ri1"],
  ["ri1", "faculty_room_door"],
  ["ri1", "le3"],
  ["ri1", "cross_127_left"],
  ["le3", "left_hall_414"],
  ["le3", "r12"],
  ["left_hall_414", "ece_lab_1_door"],
  ["left_hall_414", "le2"],
  ["le2", "le1"],
  ["le1", "cross_205_left"],
  ["cross_205_left", "left_hall_315"],
  ["cross_205_left", "ece_lab_2_door"],
  ["left_hall_315", "l5"],
  ["l5", "ece_lab_3_door"],
  ["l5", "l6"],
  ["l6", "boys_washroom_door"],
  ["l6", "r5"],

  ["left_hall_708", "le4"],
  ["le4", "water_cooler_door"],
  ["le4", "girls_washroom_door"],
  ["le4", "left_hall_726"],
  ["left_hall_726", "center_hall_726"],

  ["center_hall_726", "class_room_4_door"],
  ["center_hall_726", "center_hall_331"],
  ["center_hall_331", "class_room_3_door"],
  ["center_hall_331", "center_hall_395"],
  ["center_hall_395", "library_door"],
  ["center_hall_395", "center_hall_459"],
  ["center_hall_459", "faculty_room_2_door"],
  ["center_hall_459", "he10"],
  ["he10", "do4"],
  ["he10", "he8"],
  ["do4", "class_room_2_door"],
  ["do4", "do3"],
  ["do3", "class_room_1_door"],
  ["he8", "center_hall_533"],
  ["he8", "theatre_turn"],
  ["center_hall_533", "center_hall_608"],

  ["theatre_turn", "open_area_theatre_door"],
  ["theatre_turn", "he1"],
  ["he1", "oat_turn"],
  ["oat_turn", "he2"],
  ["he2", "mid_hall_291"],
  ["mid_hall_291", "he3"],
  ["he3", "canteen_turn"],
  ["canteen_turn", "canteen_door"],
  ["canteen_turn", "cross_127_left"],

  ["r5", "gym_door"],
  ["r5", "cse_lab_3_door"],
  ["r5", "r6"],
  ["l5", "r6"],
  ["r6", "r7"],
  ["r7", "cse_lab_2_door"],
  ["r7", "r8"],
  ["r8", "r9"],
  ["r9", "cse_lab_1_door"],
  ["r9", "r10"],
  ["r10", "ri3"],
  ["ri3", "cross_291_left"],
  ["cross_291_left", "cross_127_left"],
  ["center_hall_608", "do3"],
];

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export const edges = allowedRoutePairs.flatMap(([from, to]) => {
  const fromNode = getNode(from);
  const toNode = getNode(to);
  const weight = Number(distance(fromNode, toNode).toFixed(2));
  return [
    { from, to, weight },
    { from: to, to: from, weight },
  ];
});

function getDestination(id) {
  return destinations.find((destinationItem) => destinationItem.id === id);
}

export function getNodeById(id) {
  return getNode(id);
}

export function getDestinationById(id) {
  return getDestination(id);
}

export function getNeighbors(id) {
  return edges.filter((edge) => edge.from === id);
}

export function getClosestDestination({ x, y }) {
  return destinations.reduce((best, destinationItem) => {
    const candidate = Math.hypot(destinationItem.x - x, destinationItem.y - y);
    if (!best || candidate < best.distance) {
      return { destination: destinationItem, distance: candidate };
    }
    return best;
  }, null).destination;
}
