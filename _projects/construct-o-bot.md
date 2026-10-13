---
title: Construct o Bot
summary: Two-wheeled robot with line following, wall following, path planning, and pick-and-place, including a power circuit fabricated on PCB.
order: 3
tech: [embedded-c, atmega2560, v-rep]
links:
  demo: https://www.youtube.com/watch?v=82tKKhvgv_E
questions:
  - q: "Tell me about this project."
    a: |
      A two-wheeled robot programmed in Embedded C on an ATmega2560. It follows lines and
      walls, plans its path through an arena, and picks and places objects. We simulated it
      in V-REP first, and fabricated its power circuit on a PCB.

      TODO: what the robot had to build or deliver, and whether it was a competition.
  - q: "Why simulate in V-REP before running on hardware?"
    a: |
      Simulation lets you test path planning and control logic quickly and safely
      before flashing the ATmega2560, so time on real hardware goes to tuning
      rather than debugging logic.
  - q: "How does line following work?"
    a: |
      Reflectance (IR) sensors under the robot read dark vs. light. The robot computes how far
      it has drifted from the line and corrects the left and right motor speeds to steer back.
      A simple version uses if/else rules; a smoother one uses a PID controller on the error.

      TODO: how many sensors you had, and whether you used PID.
  - q: "How did the robot plan its path?"
    a: |
      Typically the arena is modelled as a graph (intersections are nodes, line segments are
      edges) and a shortest-path search such as BFS or Dijkstra picks the route; the robot
      counts intersections to know where it is.

      TODO: which algorithm you used, and how the robot tracked its position.
  - q: "Why did the robot need its own power circuit on a PCB?"
    a: |
      TODO: what the circuit did (e.g. voltage regulation for the motors and the controller)
      and what you learned fabricating it.
---

## Overview

A two-wheeled robot programmed in **Embedded C** on an **ATmega2560** microcontroller, able to
**follow lines**, **follow walls**, **plan a path**, and **pick and place** objects.
Its power circuit was fabricated on a **PCB**.

TODO: the task the robot had to complete, and who it was for (competition, course?).

## How it works

- **Simulation first:** logic was developed and tested in **V-REP** before running on hardware.
- **Line following** with reflectance sensors, **wall following** with distance sensors.
- **Path planning** to choose a route through the arena.
- **Pick-and-place** to move objects to their target spots.

TODO: which sensors, the motor driver, and how pick-and-place was done (gripper? servo?).

## Key decisions & trade-offs

TODO

## Challenges

TODO: e.g. the gap between simulation and the real robot.
