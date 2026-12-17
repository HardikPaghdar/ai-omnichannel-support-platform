# AI Omnichannel Support Platform

![Dashboard preview rendered from the application seed data](docs/dashboard.png)

> **Interactive, offline-first portfolio demo** — One inbox for customer requests across channels. All people, flights, rooms, conversations and actions are synthetic. This is a simulation, not a connected production service.

## Business problem

Messages are simulated; this demo never contacts a real customer. This reference application shows a realistic operator workflow with explicit states, errors, auditable changes and a browser-based dashboard.

## Demonstrated features

- Shared inbox across four channels
- Automated intent and urgency triage
- Channel-aware reply drafting
- Ownership assignment and audit

## Run locally (Node.js 20+)

```bash
git clone https://github.com/HardikPaghdar/ai-omnichannel-support-platform.git
cd ai-omnichannel-support-platform
npm start
```

Open **http://localhost:3000**. No API keys, databases, npm install, or paid accounts are needed. Set `PORT=3001` to change the port.

## Try the interactive scenario

1. Open the **Workspace** and select the first seeded record.
2. Perform these actions, in order: **AI triage → Assign owner → Draft reply → Close thread** (some actions represent alternative paths).
3. Notice the state, suggestion, evidence, or audit message change.
4. Open **Audit trail** to inspect an action-by-action history.
5. Click **Reset demo** to restore deterministic seed data.
6. Attempt an invalid action to see a human-readable validation error.

## Architecture and workflow

![Architecture and workflow](docs/architecture.svg)

- `src/app.js`: zero-dependency Node HTTP API, state storage, input validation, static dashboard assets, action audit.
- `src/config.js`: independent business workflows, safe state transitions and sample records.
- `public/`: responsive HTML/CSS/JavaScript dashboard, no framework build required.
- `tests/`: live HTTP integration checks for workflow states, reset and errors.
- `.github/workflows/ci.yml`: test pipeline on every push and PR.

### API

| Method | Route | Behavior |
|---|---|---|
| GET | `/api/health` | Health and simulation flag |
| GET | `/api/state` | Current records, config, audit and counts |
| POST | `/api/action` | `{{"id":"{item['records'][0]['id']}","action":"{item['actions'][0][0]}"}}` |
| POST | `/api/reset` | Reset to original synthetic dataset |

Try: `curl -s http://localhost:3000/api/health`

## Test

```bash
npm test
```

Tests run against a real ephemeral local HTTP server, so no live integrations are required. Check the GitHub Actions workflow for the latest CI result.

[LinkedIn-ready personal post graphic (1080 × 1350)](docs/linkedin_1080x1350.png)

## Screenshot policy

`docs/dashboard.png` is a **clearly labeled dashboard preview** rendered from the same synthetic seed data and UI layout. This environment restricted Chromium navigation, so it is **not** represented as a direct browser screenshot. Launch the application to inspect the actual interactive interface.

## Safety and limitations

- **No production integrations.** Inbound channels, ML inference, telephony, travel bookings, payment handling and customer messages are simulated.
- **No persistent storage.** Changes live in memory and are cleared on restart or reset.
- **No authentication or multi-tenant access control.** Do not expose this demo to untrusted networks.
- **No real financial transactions, tickets, or hotel bookings.** Human approval is represented as an explicit demo step.
- **Not an SLA, model accuracy, or conversion-rate claim.** Results are deterministic examples.

## Production next steps

Add authenticated user roles, durable database storage, integration adapters, consent-aware data handling, robust observability, deployment hardening and end-to-end evaluations before use with live customers.

## Portfolio and contact

Built as an independent engineering reference for [Hardik Paghdar](https://github.com/HardikPaghdar). [Portfolio](https://github.com/HardikPaghdar/hardik-ai-portfolio) · [Optimity Logics](https://optimitylogics.com/)

MIT License.
