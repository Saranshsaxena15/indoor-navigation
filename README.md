# Indoor navigation

**[Try it live](https://saranshsaxena15.github.io/indoor-navigation/)**. Runs fully in the browser, no server needed. Set `VITE_STATIC=1` when building to get the same version.

GPS does not work well inside buildings. This web app gets you around a campus building instead: scan a QR code to say where you are, pick a room, and follow the route on the floor plan.

![Floor plan](frontend/public/final_draft.png)

## How it works

- **Where am I?** QR codes around the building each hold a location ID. Scanning one sets your starting point. You can also pick it by hand.
- **Which way?** The building is a graph of 74 points (doors, hallways, corners). A* finds the shortest path between two rooms.
- **What do I do?** The path is drawn on the map and turned into steps such as "Turn left and continue about 34 units to Hallway".
- **Admin tools.** You can set the map scale to get distances in metres, and edit points and routes on the map.

## Results

I checked every pair of the 27 destinations in both directions. All 702 routes were found.

Example, Entrance to Library: 845 map units in 11 moves.

## Run it

You need Node.js 20 or newer.

```bash
cd backend
npm install
npm run dev
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the address Vite prints, usually `http://localhost:5173`. Printable QR codes are at `/qr-sheet.html`.

To use the admin tools, copy `frontend/.env.example` to `frontend/.env` and set `VITE_ADMIN_PASSWORD`. This only hides the editors in the interface. The value ends up in the built JavaScript, so it is not real security.

`vercel.json` is set up for deploying both parts to Vercel.

## API

| Route | What it does |
|---|---|
| `GET /api/graph` | Floor plan, points and destinations |
| `POST /api/set-start` | Set the start from a scanned `nodeId` |
| `POST /api/get-path` | Route and directions between two places |

## Project layout

```
backend/src/data/graph.js          building map as a graph
backend/src/services/astar.js      shortest path
backend/src/services/directions.js turn-by-turn text
backend/src/services/wifi.js       WiFi positioning experiment
frontend/src/App.jsx               main screen
```

## Limitations

- Your position only updates when you scan a code. There is no live tracking.
- `wifi.js` has a WiFi fingerprinting approach (nearest neighbours on signal strength), but it uses simulated signals and is not connected to the app.
- The server remembers one start point for everyone, so it is a prototype and not ready for many users.
