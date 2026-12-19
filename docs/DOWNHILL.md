# Everest Downhill

A replayable 3D skiing and snowboarding game at `/downhill/`, reached from the expedition's "Play Downhill" link. This document records the game's design and the plan for the next milestone. Its decisions are summarised in [ARCHITECTURE.md](ARCHITECTURE.md).

## Milestone 1 (built)

One fictional beginner run, two gears that handle differently, and a retry that is always one key or tap away.

### Code layout

Everything lives under `src/downhill/`, so `pnpm test` and `pnpm lint` cover it.

| Layer | Files | Depends on |
| --- | --- | --- |
| Course data | `course/courses.js` | nothing |
| Course geometry and grading | `course/track.js`, `course/grade.js` | course data |
| Simulation | `sim/gear.js`, `sim/rider.js`, `sim/run.js`, `sim/input.js`, `sim/bestTimes.js` | course geometry |
| Rendering | `scene/` (R3F) | simulation and course geometry, read only |
| UI | `ui/`, `DownhillPage.jsx` | all of the above |

The simulation is plain JavaScript with no Three.js or React, tested with Node's runner. The scene only reads the run state.

### Course: Cedar Line

Inspired by the wide groomed cruisers of the Coast Mountains around Whistler, without copying any resort's trail map or run names. 820 m down the fall line, 7–14° (steepest 30 m stretch 13.9°), 36–48 m of groomed piste with soft snow and then trees on either side, 11 gates 70 m apart with 14–16 m openings, a run-out past the finish. The course is defined independently of the Everest DEM.

### Gear

| | Skis | Snowboard |
| --- | --- | --- |
| Edge change | 0.08 s | 0.3 s |
| Turn rate at full edge | 1.9 rad/s | 1.35 rad/s |
| Speed lost to tight turns | higher | lower |
| Speed lost while the input is ahead of the edge (skidding) | low | high |
| Snow friction saved in a steady, moderate carve | none | 45 % |
| Braking | 4.2 m/s² | 3.6 m/s² |

Skis respond quickly through tight turns. The board rewards smooth, held carves: with the same aim-at-the-gate steering, a gentle controller finishes in 59.6 s and an abrupt one in 66.7 s on the board, against 57.3–57.6 s on skis either way. Both gears clear every gate without assists (tested with a plain steering controller that only uses the player's inputs).

### Rules

- A gate is judged when the rider crosses its line: between the poles is a pass, otherwise a miss.
- A miss adds 5 s and the run carries on to the finish.
- The finish time is interpolated to the line.
- Timed runs save a best time per course and gear in `localStorage`, including penalties; practice runs have no clock and save nothing.
- Leaving the piste costs speed in soft snow. The tree line stops the rider, costs speed and turns them back toward the piste.

### Controls and screens

- Keyboard: ← → or A D steer (eased over 0.18 s so a tap corrects and a hold turns), ↓ S or Space brake, P or Esc pause and resume, R retry.
- Touch: an analog steering pad bottom left and a Brake button bottom right, each tracking its own finger, so steering and braking work together.
- While riding, the HUD shows time, gate progress (with missed count) and speed, plus Pause and Retry. Instructions are on the start and pause screens.
- The start, pause and finish cards keep their actions pinned at the bottom of the card, so Ride, Resume and Retry are on screen at every size.
- Missed gates, the finish, and the start of a run are announced in a polite live region.
- The game pauses when the tab is hidden or the window loses focus.
- With reduced motion the camera faces down the fall line instead of swinging with the rider, follows without lag and keeps a fixed field of view.

## Grading scale

Every course is graded on the same five factors, each from 1 (Beginner) to 4 (Expert), and takes its hardest factor's level (`course/grade.js`). The thresholds are the game's own, not a resort standard. Symbols follow the North American convention (green circle, blue square, black diamond, double black diamond).

| Factor | Measured as | 1 Beginner | 2 Intermediate | 3 Advanced | 4 Expert |
| --- | --- | --- | --- | --- | --- |
| Steepness | steepest 30 m stretch | ≤ 15° | ≤ 22° | ≤ 30° | > 30° |
| Width | narrowest piste | ≥ 30 m | ≥ 20 m | ≥ 12 m | < 12 m |
| Turn spacing | closest pair of gates along the fall line | ≥ 60 m | ≥ 40 m | ≥ 25 m | < 25 m |
| Surface | course surface | groomed | powder | variable | ice |
| Obstacles | marked hazards per km | 0 | ≤ 5 | ≤ 15 | > 15 |

Cedar Line is level 1 on every factor.

## Next milestone: world tour (plan only)

Not built. Each course stays fictional and "inspired by" a region, with no copied trail maps, run names or resort branding. Courses are data (`course/courses.js`), so most of the work is new surfaces, obstacles and their tests.

| Order | Course (working name) | Inspired by | Target grade | What's new |
| --- | --- | --- | --- | --- |
| 1 | Birch Hollow | Niseko, Hokkaido | Intermediate (powder surface) | Powder: higher drag, less edge grip, and speed held by staying in the fall line. Light snowfall in the scene. Birch trees instead of conifers |
| 2 | Aiguille Couloir | Chamonix | Advanced (steepness, width) | 24–28° pitches, a 14 m couloir, gates 30–40 m apart. Rock walls as obstacles that stop the rider like the tree line |
| 3 | Basin Line | Treble Cone, Wānaka | Advanced, later | A wide open basin with natural features (rolls, a lip) and variable snow. Needs a jump model, so it follows the other two |

Work per course:

1. Course data and a grade test that pins its level and each factor.
2. Surface and obstacle rules in the simulation, each with tests (for powder: a rider who leaves the fall line slows more than on groom).
3. An autopilot test showing both gears finish every course without assists, as for Cedar Line.
4. A course picker on the start screen with the grade line, and best times per course and gear (the storage format already keys by course).
5. Scene variations (trees, rock, snowfall) behind the same low/high tiers, measured on a phone.

## The first avalanche (plan only)

An optional expert challenge on one course, not live weather and not a simulation of real avalanche behaviour.

- **Opt-in.** A separate "Avalanche challenge" entry on the start screen with its own best time. The normal run of the course is unchanged.
- **Visible warning.** The course shows warning signs and a banner before the closure section, and the start screen explains the challenge before the run.
- **Scripted closure.** At a fixed distance a slide crosses a marked section of the piste. It is scripted, so it happens at the same point and time on every run (repeatable and testable). It never depends on live weather, forecasts or randomness.
- **Marked alternate line.** A line of marker poles and gates leads around the closed section. Taking it is the intended route. Entering the closed section ends the run as "Caught by the slide" with Retry focused.
- **Tests.** The closure triggers at its distance, the alternate line's gates are judged like any others, and entering the closed area ends the run. Both gears finish the alternate line without assists.
- **Out of scope.** Burial, rescue, injury, or any depiction of real avalanche incidents.

Tricks and further mountains stay out until the world tour is done.

## Known limitations (milestone 1)

- Tested in headless Chrome with software WebGL; not yet on real phones, Safari or Firefox.
- Touch steering is pointer-only; the pads are hidden from assistive technology because the keyboard covers the same controls.
- The figure and scene are low-poly placeholders; there are no sounds.
- One course. The course picker and per-course grades are next.
