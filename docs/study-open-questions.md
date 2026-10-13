# Study hub: open questions

Answers needed to finish the study pages. Answer in any order: reply with the ID and your
answer (e.g. `VB-3: 8kHz PCM from Exotel, 16kHz to Gemini`), rough notes are fine.
"Skip" or "don't know" is a fine answer too; that item gets left out of the page.
Answered items are moved to the bottom.

The site is public, so leave out client names, internal endpoints, keys, and anything confidential.

## QWR AI Voice Bot (`_projects/qwr-voice-bot.md`)

- **VB-1** How did the bot know about QWR: everything in the system prompt, or documents / RAG?
- **VB-2** How did you measure ~350–500ms time to first audio (logs, timestamps, test calls)?
- **VB-3** Audio formats: what Exotel sends (format, sample rate), what you sent to Gemini, what Gemini sent back.
- **VB-4** What did you use to convert audio (`audioop`, numpy, scipy, …)? Chunk size or send interval?
- **VB-5** Barge-in: did you handle the caller interrupting? If so, how (Gemini's voice detection, clearing Exotel's buffer)?
- **VB-6** Were caller identity extraction (function calling) and the Telegram post-call summary part of the assignment, or extras?
- **VB-7** Why Django Channels for this?
- **VB-8** What would you change to take it from POC to production?
- **VB-9** Your portfolio and resume call it "production". Reword them to match the POC framing? (yes / no)

## Vargi-Bot (`_projects/vargi-bot.md`)

- **VG-1** What exactly was the competition task, and which part of it did you own on the 4-person team?
- **VG-2** How did the team do (rank, stage reached)?
- **VG-3** How did OpenCV tell a package's priority (color, QR code, …)?
- **VG-4** How did orders arrive, and what made a package "high priority"?
- **VG-5** Which ROS pieces did you use: topics, services, actions? MoveIt?
- **VG-6** How were the MQTT topics structured?
- **VG-7** Why MQTT + Google Apps Script instead of a custom backend (was it required by the task)?
- **VG-8** Hardest problem you hit, and how you solved it.

## Construct o Bot (`_projects/construct-o-bot.md`)

- **CB-1** What was the task, and who was it for (e-Yantra? a course?) Team or solo, and your part?
- **CB-2** Which sensors (how many line sensors, what for wall following), and which motor driver?
- **CB-3** Did line following use PID or simple rules?
- **CB-4** Path planning: which algorithm, and how did the robot know where it was?
- **CB-5** How did pick-and-place work (gripper, servo)?
- **CB-6** What did the PCB power circuit do?
- **CB-7** Biggest gap between V-REP and the real robot, and how you dealt with it.

## QWR role (`_experience/qwr.md`)

- **QR-1** Your title, rough team size, who you report to (by role, not name).
- **QR-2** What QWR's product is, in one or two public-safe lines.
- **QR-3** The two or three main things you've built or owned since joining.
- **QR-4** Your actual day-to-day tech stack.

## Answered

(none yet)
