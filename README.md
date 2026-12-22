<div align="center">

<img src="public/favicon.svg" alt="ProcessQueue Scheduler" width="96" />

# ProcessQueue Scheduler

See Every Process. Understand Every Decision.

<a href="https://github.com/Realitaa/processqueue-scheduler/actions/workflows/deploy.yml">
  <img
    src="https://github.com/Realitaa/processqueue-scheduler/actions/workflows/deploy.yml/badge.svg"
    alt="Deploy to GitHub Pages Status"
  />
</a>
<a href="https://vuejs.org/">
  <img src="https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white" alt="Vue 3" />
</a>
<a href="https://www.typescriptlang.org/">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
</a>
<a href="https://vite.dev/">
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite" />
</a>
<a href="LICENSE">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT" />
</a>

</div>

ProcessQueue Scheduler is an interactive CPU scheduling playground. Configure a
small set of processes, pick a scheduling algorithm, and watch the CPU timeline
and Ready Queue animate step by step — with a narrated explanation for every
decision the scheduler makes.

**Live app:** [processqueue.realitaa.dev](https://processqueue.realitaa.dev)

## Features

- **7 scheduling algorithms** — FCFS, SJF (non-preemptive and preemptive/SRTF),
  Priority (non-preemptive and preemptive), Round Robin, and HRN.
- **Animated Gantt chart** — CPU timeline plus Ready Queue lanes; every process
  keeps the same color across the timeline, queue, and scenario narration.
- **Full playback control** — Play/Pause, step forward/backward, seek to any
  step from the scenario list, reset, and 1x/2x/5x speed.
- **Step-by-step scenario narration** — arrivals, queueing, dispatch, preemption,
  quantum expiry, idle periods, and completion described as they happen.
- **Calculation results** — completion, turnaround, waiting, and response times
  per process plus averages. Hovering a metric cell shows its formula,
  substitution, and result, and outlines the cells used in the calculation.
- **Prediction Mode** — playback pauses before each real scheduling choice; pick
  the next process, get feedback with the reason, and review your mistakes.
- **"Why this process?"** — every decision explained with the values compared.
- **Case studies** — one-click process sets for the convoy effect, starvation,
  quantum size, and more, each with something to observe and think about.
- **Algorithm comparison** — averages and context switches of all seven
  algorithms on the same input.
- **Learning goals** — what to take away from each algorithm.
- **Saved progress** — algorithm, processes, quantum, step position, speed, and
  language survive a reload (localStorage). Prediction answers are not kept, so a
  reload with Prediction Mode on starts that run over. "Reset application data"
  clears everything.
- **Two input modes** — Quick (random processes from a count) and Interactive (editable
  arrival/burst/priority table, 3–10 processes).
- **CSV import** — upload a `.csv` file or paste CSV text. Download an
  algorithm-matched template, or copy the built-in prompt that asks an AI
  assistant to convert your own document/table into the right format.
- **Round Robin time quantum** — adjustable parameter (1–10) with live effect on
  rotations, waiting/response times, and context-switch count.
- **English / Bahasa Indonesia** interface toggle, reduced-motion support.

## Algorithms

| Algorithm | Preemptive | Parameter | Selection rule |
| --- | --- | --- | --- |
| FCFS | No | — | Earliest arrival first |
| SJF (Non-preemptive) | No | — | Shortest burst among arrived processes |
| SJF (Preemptive / SRTF) | Yes | — | Shortest remaining time; preempts only on strictly shorter remaining |
| Priority (Non-preemptive) | No | Priority per process | Highest priority (smaller number = higher priority) among arrived |
| Priority (Preemptive) | Yes | Priority per process | Same; a strictly higher-priority arrival preempts |
| Round Robin | Yes (quantum) | Time quantum | FIFO rotation, at most one quantum per turn |
| HRN | No | — | Highest response ratio `(waiting + burst) / burst`, recomputed at each dispatch |

In Round Robin, a process arriving exactly when a quantum expires queues before
the process that was just preempted.

Tie-breaking is FCFS arrival order, then input order; equal selection values
never preempt the running process. Note: Priority (preemptive) can starve
low-priority processes under a steady stream of higher-priority arrivals — no
aging is implemented.

## Usage

### Choosing an algorithm and processes

- **Quick Input** — set the process count (3–10); random arrival/burst
  values are generated for you.
- **Interactive Input** — edit arrival time (AT), burst time (BT), and priority
  (priority column appears only for Priority algorithms) per process. Add/remove
  rows with the buttons under the table.

### Importing processes from CSV

From the **Import** dropdown under the process table:

- **Template → Download CSV template** — header-only file matching the selected
  algorithm: `arrival,burst` or `arrival,burst,priority`.
- **Import → From file (.csv)** — upload a file in exactly that format.
- **Import → Paste text** — paste CSV into the dialog. The dialog also contains
  a copy-ready prompt (adapted to the selected algorithm, with example output)
  you can give to any AI assistant together with your own document/table.

Import rules are strict: the header must match the template exactly, values
must be integers with `arrival >= 0` and `burst > 0`. A malformed import is
rejected as a whole (your current data is unchanged) with an error alert
explaining the problem. More than 10 data rows imports the first 10 and shows
a warning. At least 3 processes are required.

### Playback

- **Play/Pause** runs the whole simulation; **Previous/Next** step through it;
  **Reset** returns to step 0.
- The **scenario list button** (next to the scenario text) opens every step;
  jump directly to any step with its arrow button.
- Speed toggle (1x/2x/5x) controls animation pace. The current CPU time counts
  up with each step.

## Quick Start

Prerequisites: Node `^22.18.0 || >=24.12.0 || >=26.13.0` and
[pnpm](https://pnpm.io/) 12.26 (pinned via `packageManager` in `package.json`;
Corepack will pick it up automatically).

```sh
pnpm install
pnpm dev        # http://localhost:5173
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start Vite dev server with hot reload |
| `pnpm build` | Type-check + production build to `dist/` |
| `pnpm preview` | Preview the production build locally |
| `pnpm run type-check` | `vue-tsc` type checking |
| `pnpm run lint` | oxlint + ESLint (auto-fix) |
| `pnpm run format` | Format `src/` with oxfmt |
| `pnpm run test:unit` | Vitest unit tests (add `-- --run` for a one-shot CI run) |

## Architecture

The pipeline is strictly layered so scheduling logic never depends on rendering:

```text
input (config composable)
  → src/algorithms/        pure schedulers → timeline, metrics, slices
  → src/lib/*-chart-steps  chart-step builders (algorithm-agnostic engine actions)
  → src/composables/       playback manager (forward/reverse/seek via snapshots)
  → src/components/        Gantt chart, queue lanes, scenario, results UI
```

- `src/algorithms/` — framework-free TypeScript. Non-preemptive algorithms share
  one engine; preemptive (SRTF, Priority) share another; Round Robin has its own
  FIFO engine. All produce the same result shape (timeline, per-process
  CT/TAT/WT/RT + averages, execution slices).
- `src/lib/` — chart-step builders translate a schedule into engine actions
  (drop/expand/promote segments, `queue:set-slots` for explicit Ready Queue
  lane ordering). The Gantt engine itself knows nothing about algorithms.
- Playback is snapshot-based: every step records prior chart state, so Previous,
  Seek, and Reset reconstruct exact states. `projectSimulation()` mirrors engine
  execution for tests and layout width calculation.
- No Pinia — shared state lives in composables with localStorage persistence.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`: type-check → Vitest →
production build → GitHub Pages deploy. The build base path is injected via
`VITE_BASE` (set from the repository name in the workflow), so the app works
both at a domain root and under a project subpath. Live at
[processqueue.realitaa.dev](https://processqueue.realitaa.dev).

## Testing

Vitest covers scheduling calculations (all 7 algorithms, ties, idle gaps,
preemption boundaries), chart-step generation and projection consistency, queue
lane ordering, and playback reversal/seeking through the algorithm manager.

## Tech Stack

Vue 3 · TypeScript · Vite · Tailwind CSS 4 · shadcn-vue / Reka UI · Anime.js ·
VueUse · Vue I18n · Temml (math rendering) · PapaParse (CSV) · Vitest · oxlint ·
ESLint · oxfmt · pnpm

## License

MIT — see [LICENSE](LICENSE).
