---
title: Vargi-Bot
summary: 3D warehouse simulation for the e-Yantra Robotics Competition where two UR5 arms scan a shelf of QR-coded packages and sort them into colour bins.
order: 2
tech: [ros, python, opencv, mqtt, javascript, gazebo, google-apps-script]
links:
  demo: https://www.youtube.com/watch?v=Eq9xviyJ1mA
questions:
  - q: "Tell me about this project."
    a: |
      A 3D warehouse simulation in Gazebo for the e-Yantra Robotics Competition (2020-21,
      Vargi Bots theme), built as a 4-member team. Packages sit on a shelf, each with a QR code
      that encodes its colour. One UR5 arm moves packages from the shelf to a conveyor, and a
      second UR5 picks them off the conveyor and drops each into the bin for its colour. Order
      and shipment data was synced over MQTT to Google Sheets, email notifications, and a live
      dashboard.

      I did almost all of the implementation myself, with one teammate helping. We worked
      remotely and coordinated over Google Meet, and everything ran on my laptop.

      TODO: how the team did in the competition.
  - q: "How did the system know each package's colour?"
    a: |
      A camera above the shelf publishes images. A ROS node crops the image to the shelf, splits
      it into a 4 by 3 grid, and decodes the QR code in each cell with `pyzbar`. The decoded text
      is the colour (red, yellow or green). The result is published as a ROS message holding the
      colours in grid order, and the sorting arm turns it into a lookup from package name to
      colour so it knows which bin each package goes to.
  - q: "How do the two arms work together?"
    a: |
      Arm 1 takes the shelf packages one by one and places them on the conveyor. Arm 2 waits
      for a package to reach its position under a logical camera on the conveyor, stops the belt,
      picks the package with the vacuum gripper, drops it into the bin for its colour, and
      restarts the belt. They only share the conveyor and the colour data, so each runs as its
      own ROS node.
  - q: "What's the difference between a ROS topic, a service, and an action?"
    a: |
      - **Topic:** continuous publish/subscribe stream, many-to-many, no reply (e.g. camera frames).
      - **Service:** a blocking request/response call (e.g. "is this slot free?").
      - **Action:** a long-running goal with feedback and the option to cancel (e.g. "move the arm here").

      In this project: the camera feed, the logical camera and the colour array were topics;
      switching the vacuum gripper and setting the conveyor speed were services; MoveIt's
      trajectory execution is an action, and the early IoT bridge task used one too.
  - q: "How does ROS Manipulation (MoveIt) plan a pick-and-place?"
    a: |
      MoveIt takes a target pose, uses the robot's model to solve inverse kinematics for the
      joint angles, and plans a collision-free trajectory through the planning scene, which the
      controller then executes. Pick-and-place chains these: approach, grasp, lift, move, place.
  - q: "Did you plan the arm motion live?"
    a: |
      No. I planned and recorded each move once (shelf slot to home, home to each colour bin)
      and saved the trajectories as YAML files. At run time the node just loads a file and
      executes it, retrying up to five times if execution fails. That is faster and more
      repeatable than planning every pick, and the cost is that it only works for the fixed
      shelf and bin layout.
  - q: "Why use MQTT to sync orders to the dashboard?"
    a: |
      MQTT is a lightweight publish/subscribe protocol: the robot publishes order and
      dispatch events once, and any subscriber (here, Google Apps Script feeding the live
      dashboard) receives them without the robot knowing who is listening.

      The problem statement required MQTT, so I used a free, open-source public broker and
      its web client to publish messages and test the flow.

      TODO: confirm the broker (HiveMQ?), plus the topic structure and how orders arrived.
  - q: "What would you improve in the code?"
    a: |
      The shelf cropping coordinates and the pick order are hard-coded, so a different layout
      means editing code. The colour node publishes in a tight loop and creates its publisher
      inside it, instead of publishing once or at a fixed rate. The conveyor handler assumes the
      package is always the second model the camera reports. And a saved trajectory can't react
      if a package is slightly off its spot.

      TODO: confirm these are the weak spots you'd actually point to.
---

## Overview

A 3D dynamic warehouse simulation built on **Gazebo** for the **e-Yantra Robotics Competition
(EYRC) 2020-21**, as part of a 4-member team. Packages are stored on a shelf with a QR code that
encodes their colour. Two **UR5** robotic arms move them to a conveyor and sort them into colour
bins, while order and shipping data is tracked live outside the simulation.

There is no priority ranking: the sort is by colour only.

I did almost all of the work, with one teammate helping. We worked remotely (the competition
ran during the pandemic), met on Google Meet, and everything ran on my laptop.

TODO: the competition result.

## How it works

1. **Perception:** OpenCV crops the shelf camera image and splits it into a 4 by 3 grid. `pyzbar`
   decodes the QR code in each cell, which gives the colour. The colours are published on a
   ROS topic.
2. **Arm 1:** replays saved MoveIt trajectories to take each package from the shelf to the
   conveyor, switching the vacuum gripper on and off.
3. **Arm 2:** a logical camera on the conveyor reports when a package arrives. The node stops the
   belt, picks the package, drops it into the bin for its colour, and restarts the belt.
4. **Sync:** order and dispatch events are published over **MQTT**; **Google Apps Script**
   writes them to Google Sheets and sends email push notifications.
5. **Dashboard:** a live web dashboard (JavaScript, HTML/CSS) updates via AJAX from that data.

## Key decisions & trade-offs

- **Saved trajectories instead of live planning:** faster and repeatable, but tied to a fixed
  layout.
- **One node per arm, sharing only the conveyor and a colour topic:** each arm can be tested
  and run on its own.
- **Colour in a QR code instead of colour detection from pixels:** decoding is exact, so no
  lighting or threshold tuning.

- **MQTT, Apps Script and a web dashboard instead of a custom backend:** MQTT was required by
  the problem statement. A public broker and Google Sheets meant no server to host or pay for.

TODO: confirm Apps Script was also part of the brief, or your own choice.

## Challenges

TODO: your own hardest problem, e.g. getting the arm timing and the conveyor stop to line up.
