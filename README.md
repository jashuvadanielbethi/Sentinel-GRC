# Sentinel GRC

**Vendor Risk Assessment & Risk Register** — a cloud-backed Governance, Risk and Compliance (GRC) application for third-party risk management, control assessments, evidence tracking and remediation reporting.

Built by **Bethi Jashuva Daniel** as a cybersecurity portfolio project.

## Application overview

![Deployed Sentinel GRC cloud workspace](evidence/screenshots/cloud-workspace-overview.jpg)

*Actual screenshot of the deployed application on 26 December 2026. The private cloud workspace is intentionally empty at first use.*

[Hosted application](https://vendor-risk-register-grc.genialbutton32.chatgpt.site/) (private, authenticated access).

## Features

| Module | What it does |
| --- | --- |
| Overview | Vendor and risk metrics, interactive 5×5 inherent risk matrix, risk distribution, follow-up queue |
| Vendors | Third-party inventory, contact, ownership, service scope, criticality, review dates and lifecycle |
| Assessments | 20 yes/no controls across access control, data protection, incident response and compliance; history and remediation gap registration |
| Risk Register | Inherent and estimated residual risk, treatment, owner, deadline, status and search/filtering |
| Evidence & Compliance | Evidence requests and verification-status metadata, framework/domain references and due dates |
| Reports | CSV export, genuine multi-sheet Excel workbook, printable executive report and JSON workspace backup/restore |
| Activity Log | Workspace activity history (not an immutable audit trail) |

## Risk scoring methodology

- **Vendor assessment:** 5 risk points for each No response, maximum 100. Low: 0–25; Medium: 26–50; High: 51–100. Responses are self-reported and require independent evidence validation.
- **Inherent risk:** Impact × likelihood, each on a scale of 1–5. Low: 1–5; Medium: 6–14; High: 15–25.
- **Residual risk:** Manually estimated post-treatment impact × likelihood. A lower residual score is an estimate, not evidence of control effectiveness.

## Architecture

```mermaid
flowchart LR
  A[React + Tailwind UI] --> B[Trusted authentication gateway]
  B --> C[Cloudflare Worker API]
  C --> D[(Cloudflare D1)]
  C --> E[CSV and Excel exports]
  A --> F[Backup and restore]
```

The Worker verifies signed-in identity, validates submitted records, scopes storage by the authenticated user and checks revision numbers to reject conflicting concurrent updates. D1 stores workspace records durably; browser storage is used only to detect previous records for optional migration.

## Portfolio evidence and example reports

The following files are generated using the application's existing export code and fictional sample records. They are **not real customer audits, certifications or incident evidence**.

| Deliverable | File |
| --- | --- |
| Complete workbook — five sheets | [sample-grc-workbook.xlsx](evidence/reports/sample-grc-workbook.xlsx) |
| Risk register — 8 risk records | [sample-risks.csv](evidence/reports/sample-risks.csv) |
| Vendor register — 2 vendors | [sample-vendors.csv](evidence/reports/sample-vendors.csv) |
| Evidence register — 4 records | [sample-evidence.csv](evidence/reports/sample-evidence.csv) |
| Assessment history — 2 snapshots | [sample-history.csv](evidence/reports/sample-history.csv) |
| Activity journal | [sample-activity.csv](evidence/reports/sample-activity.csv) |
| Importable sample workspace | [sample-workspace.json](evidence/reports/sample-workspace.json) |

To explore the fictional dataset in the application, use **Reports → Import backup** and select the sample JSON file **in an empty/test workspace**; import replaces current records, so export an existing workspace backup first. Then export from **Reports**.

## Technology stack

React, Tailwind CSS, JavaScript, Vite, Lucide icons, Cloudflare Workers, Cloudflare D1, Node.js test runner, Office Open XML (.xlsx).

## Build and test

Requires Node.js 20+ and npm.

```bash
git clone https://github.com/jashuvadanielbethi/Sentinel-GRC.git
cd Sentinel-GRC
npm ci
npm test
npm run build
```

The build bundles the Worker into `dist/server/index.js`. The deployed application uses ChatGPT Sites authentication and the D1 binding `DB`. Apply the SQL schema in `drizzle/0000_workspace.sql` through your hosting migration mechanism. The frontend-only Vite development server does not provide authenticated API access.

For another host, configure a **trusted identity gateway** before exposing the API. Never trust identity headers supplied directly by unauthenticated external clients. The public repository omits the live hosting project identifier and private workspace data.

## Repository structure

```
Sentinel-GRC/
├── src/                 # React UI, model, export implementation, tests
├── worker/              # Authenticated API and storage operations
├── drizzle/             # Database schema
├── scripts/             # Worker build packaging
├── evidence/
│   ├── screenshots/     # Genuine deployment screenshot
│   └── reports/         # Fictional sample exports and import fixture
└── README.md
```

## Verification and limitations

- Four model tests passed (scoring, duplicate prevention, backup validation and safe CSV generation).
- Local Worker API checks passed for authentication, user isolation, saving, revision conflicts and Excel export.
- The sample workbook was opened and its five worksheets reconciled to CSV row and column counts.
- Deployment succeeded, and a genuine deployed overview screenshot is included. Comprehensive live browser and independent security testing remain outstanding.
- This is a functional private application, not certified enterprise compliance software. Team RBAC, immutable audit trails, file uploads, disaster recovery, external security testing and enterprise monitoring are future improvements. Evidence records are metadata and links, not validation of actual ISO 27001 or SOC 2 compliance. Workspace payloads are limited to 500 KB.


## Deploy on Vercel (separate private workspace)

The default `npm run build` targets Cloudflare Workers. The repository's `vercel.json` instead selects `npm run build:vercel` and serves Vite's `dist/index.html`, with protected Vercel Functions under `api/`.

1. Import the GitHub repository into Vercel (framework: Vite; build command: `npm run build:vercel`; output directory: `dist`).
2. Create an Upstash Redis database using the Vercel Marketplace or Upstash console. Connect it to the Vercel project.
3. Under Project Settings → Environment Variables, set these server-only variables (Production and any intended Preview environments):
   - `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` — supplied by Upstash. The app also accepts Vercel's automatically populated `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `STORAGE_KV_REST_API_URL` and `STORAGE_KV_REST_API_TOKEN`). If the Marketplace integration populated these variables, do not duplicate or reveal the values. Use the read/write token, not the read-only token.
   - `GRC_OWNER_PASSWORD` — a strong unique password, minimum 16 characters.
   - `GRC_SESSION_SECRET` — independent random secret, minimum 32 characters. Generate with `openssl rand -hex 32`.
4. Redeploy, then sign in with your owner password. The newly deployed Vercel workspace is empty. To transfer data from the Cloudflare workspace, use a private JSON backup and restore only after signing in.

Do not commit or share these variables, and do not use `VITE_` prefixes for secrets. The owner password is NOT a public recruiter login. The Vercel adapter uses one private administrator workspace, a signed eight-hour HttpOnly cookie, origin checks, login attempt throttling and atomic Redis revisions. It is a separate database from the Cloudflare D1 deployment; it does not automatically sync with D1. Changing the session secret invalidates existing sessions. This adapter passed local tests using mocked Redis; live Vercel and Upstash testing requires the owner to configure the environment. Additional enterprise-grade access management and security review remain necessary.
