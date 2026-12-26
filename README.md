# Sentinel GRC — Vendor Risk Assessment & Risk Register
An operational, private GRC workspace. Register actual vendors, record assessment findings, evaluate risk and treatment, track evidence metadata, and export reports.

## Architecture
React and Tailwind frontend, Cloudflare Worker API, Cloudflare D1 durable workspace storage, platform-managed authentication. The API requires a signed-in identity, scopes reads and writes by that identity, validates submitted records, and uses optimistic revisions to reject concurrent conflicting writes. New workspaces start empty; old browser records can be reviewed and imported explicitly. Business records are no longer stored in localStorage.

## Reporting
Export saved records as CSV or genuine Excel .xlsx workbooks. The complete workbook includes five worksheets (risk register, vendor register, evidence register, assessment history and activity). The export dialog also offers CSV copying. JSON backup and restore remain available.

## Review before enterprise use
This is a functional private application, not certified compliance software. The current activity journal is editable through backup/restore and is not an immutable audit log. Evidence tracking stores metadata and links, not uploaded documents. Role-based team access, retention policies, external security testing, monitoring and disaster recovery procedures remain future work. Workspace payloads have a 500 KB limit. Validate scores and supporting evidence independently.

## Build and test

Requires Node.js 20+ and npm.

```bash
npm ci
npm test
npm run build
```

The build outputs the bundled Worker at `dist/server/index.js`. The hosted deployment requires a Cloudflare D1 binding called `DB`, the schema migration in `drizzle/0000_workspace.sql`, and a trusted platform-managed authentication gateway that supplies the authenticated user identity. The repository includes the binding declaration, but intentionally omits the live hosting project identifier and private workspace records. Do not expose this Worker directly behind an untrusted identity header without implementing and verifying authentication at the edge.

The original deployment uses private ChatGPT Sites access. The frontend-only Vite development server does not provide the database API or authenticate users.
