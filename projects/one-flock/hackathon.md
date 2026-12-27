# Hackathon log

- **Project:** One Flock
- **Event:** Build Break
- **What it does:** Observers compare three simultaneous lists of birds to find the smallest and largest number of distinct birds they may have seen.
- **Live app:** not deployed
- **Repo:** https://github.com/ayushozha/winter-labs-2026
- **Frontend:** not deployed
- **Convex deployment:** not deployed
- **Components:** none
- **Partner stack:** convex, mastra
- **Convex features:** schema, indexes, queries, mutations
- **Auth:** none
- **AI models:** none
- **Started:** 2026-12-27T18:28:51Z
- **Last updated:** 2026-12-27T18:49:03Z

## Partner evidence

- **Convex:** saves rooms, queries the latest revision and transacts each change to a sighting (`services/one-flock/convex/schema.js`, `services/one-flock/convex/rooms.js`, `services/one-flock/server.mjs`)
- **Mastra:** runs a two-step workflow for comparing simultaneous sightings and suggesting which group to check again (`services/one-flock/report.mjs`, `services/one-flock/server.mjs`)

## Log

### 2026-12-27 - working tree
Built three practice rounds and a shared count sheet. Implemented a Convex room service with expiring records and bounded count changes. Added a Mastra workflow with input validation, an overlap report and a recount suggestion. Tested the bounds, worksheet download and practice mode on two screen sizes. The start time is from the first service manifest in this working tree. The app itself runs without a model.

Tested concurrent updates to a shared room on a local self-hosted Convex instance. Two independent browser contexts observed updates, changed the same count sheet and confirmed persistence after reload. Checked a live Mastra comparison in both screen sizes. The 47-second narrated film uses the same counts and controls.
