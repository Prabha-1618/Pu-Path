# PU Path | Campus Navigation

New students often know their room number, such as Lab 407, but not which building entrance, staircase, or corridor to take. PU Path gives step-by-step directions from a campus gate or indoor starting point right to the exact room door.

## Live demo

- **Landing page**: https://pu-path.vercel.app/
- **Lab 407 shortcut**: https://pu-path.vercel.app/map?dest=lab_407

Walkthrough from the Lab 407 shortcut:

1. Start at **Main Gate** and follow the blue route along campus paths to the **Academic Block** entrance (~102 m).
2. Select **Enter building** to open **Ground Floor (G)** first, showing **Ramp Entrance** along **Main Corridor** (turning right at **Central Lobby** and **East Junction**) to the **Stair B** entrance.
3. Take **Stair B** up from Floor G to Floor 4, then tap **I’m on Floor 4** to switch to the **Floor 4** plan with the **Stair B** landing highlighted.
4. Follow the corridor arrow up **East Wing** to **Lab 407 door** (on your left).

## What works

- **2D and 3D campus views**: Switch anytime with the **2D | 3D** control while keeping the selected start, destination, route, floor, and **Avoid stairs** option intact.
- **Searchable rooms, lifts, stairs, and landmarks**: Search rooms and offices (`Lab 407`, `Lab 307`, `Lab 207`, `Classroom 101`, `Admissions Office`, `Accounts Office`), `lift` / `elevator`, `Stair A` / `Stair B`, gates, cafes, hostels (`H1–H4`, `G1–G2`), and sports grounds, or open **Filters** (`All`, `Academic`, `Hostels`, `Food & Dining`, `Sports`, `Admin`).
- **Interactive indoor floor plans**: View multi-level plans for **Academic Block** (`G–5`) and ground-floor halls for **Admin 1** and **Admin 2**, tap any room/lift/stair for **Directions** or **Start here**, and tap blue turn arrows to inspect individual turn steps.
- **Nearest mapped washroom and lift**: Computes walking distance from your chosen start (`Nearest washroom`, `Nearest mapped lift`) instead of straight-line distance.
- **Avoid stairs**: Uses only mapped step-free connections (**Ramp Entrance** and the demo **Lift** serving **Floors G–2**). **Main Gate → Lab 207** produces a **Demo step-free route** via **Lift (Floor G → Floor 2)**, while **Main Gate → Lab 407** shows **No mapped step-free route** because Floor 4 has no mapped lift or ramp.
- **Location assist (`Use my location`)**: Requests browser GPS only when tapped; suggests a nearby outdoor start for confirmation on a reliable fix, or falls back indoors and on denied/low-accuracy fixes to a manual floor-and-landmark picker.

## How it works

- **Stack**: React 19, Vite 8, Three.js (`three`), and inline SVG.
- **Rendering**: Three.js renders the 3D campus ([CampusModel.jsx](frontend/src/CampusModel.jsx)), while SVG renders the flat 2D campus map ([CampusMap2D.jsx](frontend/src/CampusMap2D.jsx)) and indoor floor views ([IndoorFloorView.jsx](frontend/src/IndoorFloorView.jsx)).
- **Routing engine**: Dijkstra’s algorithm in [navigation.js](frontend/src/navigation.js) computes shortest paths over connected outdoor walkways, entrances, indoor corridors, junctions, stairwells, lifts, and doors defined in [campusData.js](frontend/src/campusData.js) and [campusLocations.js](frontend/src/campusLocations.js), deriving left/right turns from corridor heading vectors.
- **Imported base model vs team additions**: The central quad and base exterior building shells (`Ground`, `Lecture_Block_1`, `Lecture_Block_2`, `Library_Hall_0`, `Campus_Cafe_3`, `Fountain_4`, and `Main Gate`) come from the imported [PU Path Sample Campus.glb](frontend/src/assets/PU%20Path%20Sample%20Campus.glb). The team built the added landmarks (`Gate No. 4`, `Cibus Cafe`, `Cafegram`, `Football Ground`, `Cricket Ground`, `Basketball Court`, `Volleyball Court`, `H1–H4` and `G1–G2` hostels), gate signs, flat 2D map, indoor floor plans, search/filters, and routing logic.

## Run locally

Requires Node.js and npm. From the repository root:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (`/` for the landing page and `/map` for the campus map).

Additional verified commands inside `frontend/`:

```sh
npm run build                                        # Production build (vite build)
npm run preview                                      # Preview the production build
npm run lint                                         # Check code with oxlint
node --test src/navigation.test.mjs src/markerLayout.test.mjs  # Run navigation & marker tests
```

## Prototype limits and next step

- The 3D campus scene, added hostel/sports placements, and indoor floor plans (`Academic Block` G–5, `Lift` G–2, `Admin 1`, `Admin 2`) are **sample demo layouts**, not verified Poornima University architectural data.
- Indoor starting points and floor changes are **user-confirmed** (`Start here`, manual floor picker, or **I’m on Floor 4**), not live indoor GPS or IPS tracking.
- On narrow phone viewports (`<= 640px`), `/map` currently shows a laptop/desktop notice in [Root.jsx](frontend/src/Root.jsx).
- **Next step**: Verify one real Academic Block route (entrance, stairwell, and floor map) with the university and test it on campus with a first-year student.

## Team and credits

- **Team Solvers**: Manish Kumar (team lead), Kshitij Jain, and Prabha Trivedi
- **3D Base Model**: [“University Campus” by vinish.dev](https://vinish.dev/free-3d-models/public-place-scenes/university-campus), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
