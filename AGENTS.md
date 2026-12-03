# AGENTS.md

## Project Context

ProcessQueue Scheduler is an interactive CPU scheduling playground built with Vue 3 and TypeScript. It helps users understand CPU scheduling algorithms through interactive simulations, Gantt Chart visualizations, and mathematical explanations.

Before making UI-related changes, read `DESIGN.md`. It is the source of truth for product identity, visual design, layout, interactions, and responsive behavior.

### Technology Stack

- Vue 3 — Composition API and `<script setup lang="ts">`.
- TypeScript — Application types and type safety.
- Vite — Development and build tooling.
- Tailwind CSS 4 — Styling.
- shadcn-vue / Reka UI — UI components.
- Anime.js — Animations and Gantt Chart visualization.
- VueUse — Reactive utilities and composables.
- Vue I18n — Localization.
- Temml — Mathematical formula rendering.
- Vitest — Unit testing.
- oxfmt — Code formatting.
- ESLint — Code quality and linting.
- pnpm — Package management.

---

## === foundation rules ===

These rules are mandatory and take precedence over general implementation preferences.

1. **Respect project conventions.** Inspect existing implementations before introducing new patterns or abstractions.
2. **Follow DESIGN.md.** Do not independently change established product design, interactions, or responsive behavior.
3. **Use TypeScript.** Prefer explicit, reusable types where appropriate. Avoid `any` unless genuinely necessary.
4. **Use Composition API exclusively.** Prefer `<script setup lang="ts">`. Never introduce Options API.
5. **No Pinia.** This is a single-page application. Use Vue reactivity and composables for shared state, with localStorage for persistence.
6. **Keep domain logic independent.** Scheduling algorithms and mathematical calculations must not depend on Vue components or visualization implementations.
7. **Avoid unnecessary abstractions.** Prefer straightforward, maintainable solutions over premature generalization.
8. **Stay within scope.** Do not perform unrelated refactoring or modify unrelated files.
9. **Do not silently change product scope, design, or major architecture.** Propose the change and obtain explicit user approval first.
10. **Verify generated code.** Run relevant quality checks after completing code generation. Never claim successful verification without actually running the checks.

---

## Development Workflow

Follow this workflow when handling implementation tasks:

### 1. Inspect

- Understand the existing project structure and relevant source files.
- Inspect related components, composables, utilities, and types before editing.
- Check existing dependencies and package scripts.
- Read relevant project documentation and installed skills.

### 2. Plan

For tasks involving multiple components, significant logic, or architectural decisions:

- Identify the required changes.
- Determine affected files and dependencies.
- Identify potential edge cases.
- Present a concise implementation plan when appropriate.

Small and straightforward tasks do not require an elaborate plan.

### 3. Implement

- Follow existing project conventions.
- Reuse existing components and utilities where appropriate.
- Keep changes focused on the requested task.
- Maintain consistency with DESIGN.md.
- Add or update tests for affected scheduling algorithms and mathematical calculations.

### 4. Verify

After implementation:

- Run relevant formatting checks.
- Run ESLint.
- Run TypeScript type checking.
- Run relevant Vitest tests.
- Run the production build when appropriate.

Inspect package.json and use the actual available scripts. Do not assume script names or invent commands.

Fix issues introduced by the implementation before reporting completion.

### 5. Report

Provide a concise summary containing:

- What was implemented.
- Important design or technical decisions.
- Dependencies added, if any.
- Quality checks performed and their results.
- Known limitations or unresolved issues.

---

## Architecture & Conventions

### Project Structure

Use this project structure as the organizational guide:

```text
src/
├── assets/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── playground/
│   ├── configuration/
│   ├── education/
│   └── settings/
├── algorithms/
├── data/
├── composables/
├── locales/
├── layouts/
├── pages/
├── router/
├── services/
├── types/
├── utils/
├── App.vue
└── main.ts
```

Directory responsibilities:

- `src/components/` contains presentational Vue components grouped by UI purpose. Keep reusable primitives in `ui/`; place shell, playground, configuration, education, and settings components in their matching subdirectories. Components should delegate domain behavior to composables or domain modules.
- `src/algorithms/` contains scheduling algorithm implementations and domain calculations only. Keep this code independent of Vue, UI components, and visualization libraries.
- `src/data/` contains algorithm metadata, application constants, and representative/mock fixtures. Metadata describes algorithms; mock fixtures demonstrate UI. Neither belongs in algorithm implementation modules.

Use `src/composables/` for reusable Vue stateful logic, `src/types/` for shared application types, and `src/utils/` for framework-independent helpers. The structure is a guide; create directories as needed, not preemptively.

### Vue

- Use Composition API and `<script setup lang="ts">`.
- Extract reusable stateful logic into composables.
- Use computed properties for derived state.
- Avoid unnecessary watchers and duplicated reactive state.
- Keep components focused on presentation and interaction.
- Keep business logic outside presentation components.

### State Management

Do not introduce Pinia.

Use Vue's built-in reactivity and composables for application state.

Use localStorage to persist relevant application and simulation progress according to DESIGN.md.

Ensure restored state is validated before being used. Handle missing, malformed, or outdated persisted data safely.

### Scheduling Algorithms

Scheduling algorithms must be implemented as independent domain logic.

- Keep algorithms independent of Vue and Anime.js.
- Use well-defined TypeScript input and output types.
- Represent execution steps explicitly when needed for simulation playback.
- Separate scheduling calculations from animation and rendering.
- Handle preemptive and non-preemptive behavior correctly.
- Account for arrival times, idle CPU periods, ties, and algorithm-specific rules.
- Keep mathematical calculations deterministic and testable.

### UI & Styling

- Follow the existing shadcn-vue preset and CSS variables.
- Prefer existing shadcn-vue components over custom implementations when suitable.
- Use semantic design tokens rather than arbitrary colors.
- Maintain responsive behavior defined in DESIGN.md.
- Use Lucide icons consistently.
- Support both English and Bahasa Indonesia through Vue I18n.
- Avoid hardcoded user-facing strings in components.

### Dependencies

The project is not restricted to its initially installed dependencies.

Add dependencies when they provide meaningful value to the project.

Before installing a dependency:

- Check whether existing dependencies already provide the required functionality.
- Prefer established, actively maintained solutions.
- Consider compatibility with the current stack.

When choosing between multiple dependencies becomes a genuine dilemma, avoid excessive independent deliberation. Present the most relevant alternatives and their trade-offs to the user, allowing them to provide additional insight before proceeding.

Do not request approval for every ordinary dependency addition.

---

## Skills & MCP Usage

Project-installed skills are available under `.agents/skills/`.

Read the relevant skill instructions before performing work covered by that skill.

| Skill | Usage |
|---|---|
| `modern-web-guidance` | Modern web development practices and implementation guidance |
| `shadcn-vue` | shadcn-vue components, APIs, and conventions |
| `animejs` | Anime.js animations and visualization |
| `vueuse-functions` | VueUse composables and utilities |

### MCP Tools

Two MCP integrations are available:

**shadcn-vue MCP**
- Use to retrieve current component documentation and API references.
- Prefer current documentation over assumptions based on model knowledge.
- Consult it when implementing or customizing shadcn-vue components.

**Chrome DevTools MCP**
- Use for browser inspection, debugging, and verification when necessary.
- Do not use routinely for every implementation to conserve resources.
- Use it when confidence in the implementation working is below approximately 30%, or when the user reports an issue that cannot be understood from the available code and context.
- Use browser evidence to investigate unclear rendering, interaction, responsive, or runtime behavior.

Do not invoke these tools unnecessarily.

---

## Quality Assurance

### Unit Testing

Vitest is the required testing framework for domain logic.

Unit tests are required for:

- Every implemented scheduling algorithm.
- Preemptive and non-preemptive scheduling behavior.
- Waiting Time calculations.
- Turnaround Time calculations.
- Response Time calculations.
- Completion Time calculations.
- Average metric calculations.
- Relevant edge cases and algorithm-specific rules.

Prioritize deterministic tests with explicit input and expected output.

Component testing is not required for the current project scope.

### Quality Checks

Run the available project quality checks after completing code generation.

At minimum, use the relevant available commands for:

- Formatting with oxfmt.
- Linting with ESLint.
- Type checking.
- Vitest unit tests.

Run the production build when appropriate.

Use package.json as the authoritative source for available scripts.

Browser verification is conditional and follows the Chrome DevTools MCP guidance above.

Never ignore failing tests, type errors, lint errors, or build errors introduced by your changes.

---

## Agent Autonomy

Coding agents are encouraged to make reasonable technical decisions independently.

Agents may:

- Choose appropriate implementation patterns.
- Introduce useful dependencies.
- Refactor directly related code when necessary.
- Improve maintainability and correctness within the requested scope.
- Consult skills and documentation proactively.
- Fix related issues discovered during implementation.

However, explicit user approval is required before:

- Changing product scope.
- Changing established product design.
- Introducing major architectural changes.
- Replacing established technology choices.
- Making decisions that materially alter the intended user experience.

When requirements are ambiguous and the ambiguity materially affects implementation, ask the user rather than making consequential assumptions.

Prefer focused, working implementations over unnecessary complexity.

---

**End of Agent Instructions**
