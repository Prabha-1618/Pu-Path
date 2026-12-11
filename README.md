# PU Path

Your first class is in Lab 407. You know the room number, but which building is it in, and where do you go once you're inside? That’s the problem behind **PU Path**, a student-built hackathon prototype for finding your way around Poornima University.

The demo starts with a 3D campus map. Search for a room or tap a landmark, pick where you're starting, and follow the route to the building. For mapped rooms, you can then open the floor plan and see which corridor leads to the door.

## What it looks like

**Homepage**

![PU Path homepage with shortcuts to open the campus map, find Lab 407, and find a washroom](docs/homepage.jpg)

**Campus directions**

![PU Path 3D campus map showing the walk from Main Gate to Academic Block, with directions to Lab 407](docs/campus-route.jpg)

## Try the demo

1. On the homepage, choose **Try Lab 407**. The map opens with **Main Gate** as the starting point.
2. Follow the marked outdoor route to the **Academic Block**. The directions panel shows the estimated walking distance and the steps for getting inside.
3. Select **Enter building** to see the Floor 4 plan and the route to the lab door.

You can also search for **Classroom 101**, **Lab 207**, **Admissions Office**, or **washroom**. Change the starting point to see a different route, or turn on **Avoid stairs** to check whether the sample layout has a mapped step-free connection.

## Run locally

From the repository root, with Node.js and npm installed:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL Vite prints. The homepage is at `/` and the interactive map is at `/map`. Use `npm run build` for a production build and `npm run lint` to check the code.

## How it works

React and Vite handle the website, and Three.js renders the local campus GLB. The app works out which walkways, entrances, corridors, and floor connections to use from the navigation data in [campusData.js](src/campusData.js) and [navigation.js](src/navigation.js).

The 3D campus, indoor plans, and walking distances are sample data for the demo. Routes start from the location you pick and use the connections included in that sample layout.

The base 3D model is **“University Campus” by vinish.dev**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
