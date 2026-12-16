# Shreya Kumari | 3D scroll portfolio

React + React Three Fiber + drei + GSAP ScrollTrigger + Tailwind.

## Run
    npm install
    npm run dev        # local
    npm run build      # outputs dist/, deploy to Vercel as a Vite project

## Edit your content
- `src/data/profile.js`  about, skills, experience, achievements, links
- `src/data/projects.js` add a project object and it appears in the Projects card AND as a floating monitor in 3D

## How the scroll story works
`src/story.js` holds every scroll timing: where she walks, camera keyframes, and which scroll range each card shows in.

## Swapping in a real rigged GLB later
The character in `src/three/Character.jsx` is a procedural stand-in built from pivots (hips, torso, head, arms, legs).
To use a Mixamo or Ready Player Me model, load it with `useGLTF` and `useAnimations`, then crossfade Sit/Type/Walk/Idle
actions from `sitAmount(scroll.smooth)` and the walk speed. Everything else stays the same.

## Fallbacks
- Low-end phones, reduced-motion users and no-WebGL browsers get the light 2D page automatically (`src/device.js`).
- The "2D" / "3D" button switches manually and remembers the choice.
