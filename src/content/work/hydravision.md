---
title: HydraVision
section: work
order: 4
tracks: [software]
summary: A skin hydration classifier that works with a laptop webcam or an external USB dermatoscope.
role: Frontend developer and Docker setup
team: Three people
period: Nov 2026
stack: [Vue 3.5, TypeScript 5.7, Vite 6, Vue Router 4, Axios, Docker Compose]
links:
  - { label: Repo, href: 'https://github.com/deonaja/HydraVision' }
visual: { kind: image, src: /work/hydravision.jpg, alt: HydraVision classification screen }
boundary: Arya Wijaya built the Laravel 13 backend and Daffa Fairuz built the MobileNetV4 model service in FastAPI. My part was the whole frontend and the Docker setup that ties the pieces together.
diagram: hydravision
---

## What I built

**The typed frontend.** Every user and admin screen, requirements FR-01 to FR-26, in Vue 3 with strict TypeScript checks. The camera view switches live between the laptop webcam and a USB dermatoscope through the MediaDevices API. Users can review their scan history and see care suggestions for their result.

**Auth and the dev stack.** I fixed the integration between Laravel Sanctum bearer tokens and the Vite `/api` proxy, and wrote the `docker-compose.yml` that runs the frontend, backend, MySQL 8.0 and the model service together.

## What I would do next

Add loading and error states for a slow or missing camera, and a short calibration step so photos from different cameras are comparable.
