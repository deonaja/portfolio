---
title: Difabel Jabar Connect
section: work
order: 1
tracks: [software, security]
summary: A live web app where alumni with disabilities from UPTD PPSGHD in West Java offer their services, from tailoring to massage, directly to customers.
role: Full-stack, security and DevOps contributor
team: Four people
period: Sep–Nov 2026
stack: [Express 5, Node.js 22, MySQL 8.4, Redis 7.4, Socket.IO, React 18, Docker, GitHub Actions]
links:
  - { label: Live app, href: 'https://djc-frontend.vercel.app' }
  - { label: Backend repo, href: 'https://github.com/difabel-jabar-connect/djc-backend' }
  - { label: Frontend repo, href: 'https://github.com/difabel-jabar-connect/djc-frontend' }
visual: { kind: image, src: /work/djc.jpg, alt: Difabel Jabar Connect home page }
boundary: The core Express and MySQL endpoints were led by Myouzy, the first UI and the Leaflet map were co-built by Farhan Haiko, and Saladin led the QA plans and deployment docs. The 78 test files in CI belong to the whole team.
diagram: djc
---

## What I built

**Security hardening, end to end.** Backend PR #41 and frontend PR #39. Logged-out tokens go on a Redis blacklist that expires with the token. Requests are rate limited in layers. Uploaded files are checked by their magic bytes instead of the MIME header a client can fake. The app re-checks the session with `/auth/me`, the admin routes are guarded, and the frontend ships a Content Security Policy.

**Dashboards and chat wired to the real API.** The customer, provider and admin dashboards, profile security, and a per-booking chat over Socket.IO, kept accessible with `eslint-plugin-jsx-a11y`. I also shipped the `GET /admin/categories` endpoint.

**A dev setup anyone can run.** Node 22 Dockerfiles, a shared `compose.dev.yaml` with file watching and auto-migration, an Nginx fallback for the single-page app, and GitHub Actions CI that runs the team’s 78 test files (32 backend, 46 frontend).

## Results

The app is live on Vercel. During black-box testing with Playwright I found and fixed nine visual and user-flow defects.

## What I would do next

Add an end-to-end test that walks the full booking and chat flow, so the security checks are exercised the way a real customer uses the app.
