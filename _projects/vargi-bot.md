---
title: Vargi-Bot
summary: 3D warehouse simulation for the e-Yantra Robotics Competition where a robotic arm sorts packages by medical priority.
order: 2
tech: [ros, python, opencv, mqtt, javascript, gazebo, google-apps-script]
links:
  demo: https://www.youtube.com/watch?v=Eq9xviyJ1mA
questions:
  - q: "Tell me about this project."
    a: |
      A 3D warehouse simulation built in Gazebo for the e-Yantra Robotics Competition (EYRC),
      as part of a 4-member team. A robotic arm uses OpenCV to identify packages, sorts them
      by medical priority with ROS Manipulation, and every order and shipment is synced over
      MQTT to Google Sheets, email notifications, and a live dashboard.

      TODO: your part of the work, and how the team did in the competition.
  - q: "Why use MQTT to sync orders to the dashboard?"
    a: |
      MQTT is a lightweight publish/subscribe protocol: the robot publishes order and
      dispatch events once, and any subscriber (here, Google Apps Script feeding the live
      dashboard) receives them without the robot knowing who is listening.

      TODO: add how the topics were structured.
  - q: "What's the difference between a ROS topic, a service, and an action?"
    a: |
      - **Topic:** continuous publish/subscribe stream, many-to-many, no reply (e.g. camera frames).
      - **Service:** a blocking request/response call (e.g. "is this slot free?").
      - **Action:** a long-running goal with feedback and the option to cancel (e.g. "move the arm here").

      TODO: which of these Vargi-Bot used, and where.
  - q: "How did the arm identify a package's priority?"
    a: |
      With OpenCV, from the camera feed in the simulation.

      TODO: what it detected (color? QR code?) and how that mapped to priority.
  - q: "How does ROS Manipulation (MoveIt) plan a pick-and-place?"
    a: |
      MoveIt takes a target pose, uses the robot's model to solve inverse kinematics for the
      joint angles, and plans a collision-free trajectory through the planning scene, which the
      controller then executes. Pick-and-place chains these: approach, grasp, lift, move, place.

      TODO: anything you tuned or saved (e.g. pre-planned trajectories) to save time.
---

## Overview

A 3D dynamic warehouse simulation built on **Gazebo** for the **e-Yantra Robotics Competition
(EYRC)**, as part of a 4-member team. Packages arrive in the warehouse, a robotic arm sorts
them by **medical priority**, and order and shipping data is tracked live outside the simulation.

TODO: the exact task the competition set, and your role on the team.

## How it works

1. **Perception:** OpenCV processes the simulated camera feed to identify each package and its priority.
2. **Manipulation:** ROS Manipulation plans and runs the arm's pick-and-place, sorting
   packages by priority.
3. **Sync:** order and dispatch events are published over **MQTT**; **Google Apps Script**
   writes them to Google Sheets and sends email push notifications.
4. **Dashboard:** a live web dashboard (JavaScript, HTML/CSS) updates via AJAX from that data.

TODO: what made a package "high priority", and how orders arrived.

## Key decisions & trade-offs

TODO: e.g. why MQTT plus Apps Script instead of a custom backend.

## Challenges

TODO: e.g. detection accuracy, arm timing, keeping the dashboard in sync.
