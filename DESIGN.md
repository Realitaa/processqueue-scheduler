# ProcessQueue Scheduler — Design Specification

> **Tagline:** See Every Process. Understand Every Decision.

## 1. Product Overview

ProcessQueue Scheduler is an interactive CPU scheduling playground designed to help people understand how operating systems schedule processes through visual simulations and detailed explanations.

The application combines educational content with an interactive simulator. Users can select scheduling algorithms, configure processes, execute simulations step by step, and inspect the calculations behind scheduling decisions.

### 1.1 Product Goals

- Make CPU scheduling algorithms easier to understand through interactive visualization.
- Provide a unified simulator for multiple CPU scheduling algorithms.
- Allow users to experiment with different process configurations.
- Explain scheduling decisions and their mathematical calculations.
- Let learners practice scheduling decisions and receive immediate feedback.
- Present educational information without overwhelming users with unnecessary interface elements.

### 1.2 Target Audience

The application is intended for the general public, particularly:

- Students learning Operating Systems.
- Educators demonstrating CPU scheduling algorithms.
- Developers and enthusiasts interested in operating system concepts.

### 1.3 Product Characteristics

ProcessQueue Scheduler combines two primary characteristics:

1. **Educational Platform:** Provides explanations, algorithm characteristics, advantages, disadvantages, and calculation formulas.
2. **Interactive Simulator:** Allows users to configure processes, execute simulations, control execution, and inspect scheduling results.

The application opens directly into the simulator rather than presenting a separate landing page or dashboard.

---

## 2. Design Principles

### 2.1 Visualization First

The simulation visualization is the primary focus of the application. Users should be able to understand scheduling behavior through visual representations before examining detailed calculations.

### 2.2 Progressive Disclosure

Present essential information first. Additional explanations, formulas, and detailed metrics should be organized into clearly separated sections.

Avoid displaying every available metric or explanation simultaneously when doing so would make the interface overwhelming.

### 2.3 Interactive Learning

Users should be able to control simulation execution, inspect individual scheduling steps, and understand why the scheduler makes particular decisions.

Learning is active: users can predict the scheduler's next choice, compare it with the actual decision, and test ideas with prepared cases.

### 2.4 Consistency

Different algorithms should share a consistent simulator interface. Algorithm-specific configuration and explanations should adapt to the selected algorithm without changing the overall application structure.

### 2.5 Responsive by Design

The application must provide a comfortable experience on desktop, tablet, and mobile devices while adapting its navigation and content organization to available screen space.

---

## 3. Visual Identity

### 3.1 Brand

- **Product Name:** ProcessQueue Scheduler
- **Short Name:** ProcessQueue
- **Tagline:** See Every Process. Understand Every Decision.
- **Product Category:** CPU Scheduling Playground

The application identity should be represented through a simple CPU-related icon, the product name, and its tagline.

### 3.2 Visual Direction

The visual direction follows a modern, minimal developer playground aesthetic.

Characteristics:

- Clean and structured layouts.
- Neutral surfaces with subtle borders.
- Clear visual hierarchy.
- Restrained use of accent colors.
- Compact but readable information density.
- Consistent component styling.

The interface should feel like a modern developer tool while remaining approachable for educational purposes.

### 3.3 Theme

The application supports light mode only.

Dark mode is outside the current design scope.

### 3.4 Design System

Use the existing shadcn-vue design system and its installed preset as the primary visual foundation.

Preserve the existing CSS variables, semantic color tokens, component conventions, and styling decisions.

Avoid introducing an independent design system or unnecessary visual overrides.

### 3.5 Typography

Use the Outfit variable font provided by the project.

Typography should prioritize readability and clear hierarchy:

- Product name: prominent but compact.
- Page and section headings: clearly distinguishable.
- Body text: comfortable for educational explanations.
- Supporting information: smaller and visually secondary.
- Numerical values: aligned consistently where possible.

Use monospace typography only where it provides a meaningful distinction for technical or numerical information.

---

## 4. Application Layout

The application uses a split-layout structure on desktop and a single-column structure on mobile.

### 4.1 Desktop Layout

The desktop interface consists of two primary regions:

1. Main Content Area — approximately 70% of the available width.
2. Configuration Sidebar — approximately 30% of the available width.

The configuration sidebar is positioned on the right side of the application.

The main content and sidebar must have independent scrolling behavior.

#### Main Content Area

The main content area contains:

1. Simulation Playground.
2. Algorithm Explanation.
3. Algorithm Characteristics.
4. Calculation Results.
5. Mathematical Formulas.
6. Learning features: decision reasons, case studies, algorithm comparison, and learning goals (Sections 9.6 to 9.10).

The main content area is independently scrollable.

#### Configuration Sidebar

The sidebar contains:

1. Application identity.
2. Settings button.
3. Algorithm selector.
4. Input mode selector.
5. Process configuration.
6. Algorithm-specific parameters.

The sidebar should occupy the available viewport height and must not move when the main content area scrolls.

Its internal content must be wrapped in a ScrollArea so that the sidebar remains usable when its content exceeds the available height.

The sidebar header should remain visible while its configuration content scrolls.

### 4.2 Sidebar Dimensions

The desktop sidebar uses the following dimensions:

| Property | Value |
|---|---:|
| Default width | 30% |
| Minimum width | 280px |
| Maximum width | 520px |

The sidebar width must be adjustable using the Resizable component.

The main content area automatically occupies the remaining available width.

### 4.3 Mobile Layout

Mobile devices use a single-column layout without a persistent sidebar.

The content order is:

1. Sticky application header.
2. Sticky Simulation Playground.
3. Algorithm and process configuration.
4. Algorithm explanation.
5. Algorithm characteristics.
6. Calculation results and formulas.

The configuration content originally displayed in the desktop sidebar must move below the playground.

#### Mobile Header

The application header remains sticky at the top of the viewport.

It contains:

- Application icon.
- Application name.
- Tagline.
- Settings button.

The header should remain compact and must not consume excessive vertical space.

#### Mobile Playground

The Simulation Playground remains sticky immediately below the application header while the user scrolls through the page.

It includes a dedicated hide control.

When hidden:

- The playground moves upward with an animation.
- The playground is removed from the visible content area.
- A Floating Action Button (FAB) appears near the upper-right portion of the viewport.

When the FAB is activated:

- The playground returns with a downward animation.
- The playground resumes its sticky position below the application header.
- The FAB disappears.

The hide/show transitions should feel smooth and must not cause unexpected content jumps.

Use Anime.js for the intended motion behavior.

---

## 5. Resizable Layout

Resizable functionality is an important part of the desktop experience.

### 5.1 Horizontal Resizing

The boundary between the main content and the configuration sidebar must be resizable.

Users can adjust the sidebar width according to their screen size and preferences.

Respect the defined minimum and maximum sidebar dimensions.

### 5.2 Vertical Playground Resizing

The Simulation Playground occupies a resizable vertical region within the main content area.

| Property | Value |
|---|---:|
| Default height | 55% |
| Minimum height | 5% |
| Maximum height | 95% |

The playground height should be adjustable through a visible resize handle.

The remaining main content area must adapt to the playground's height.

The chart itself should use the available space without introducing unnecessary overflow.

Both resize handles use the primary theme color: a translucent primary line at rest, stronger on hover, and solid primary while dragging, with the grip pill following the same states. The sidebar left border uses a primary-tinted border.

---

## 6. Application Navigation and Configuration

### 6.1 Application Header

The application identity consists of:

- CPU-related application icon.
- ProcessQueue Scheduler name.
- Product tagline.
- Settings button.

On desktop, the settings button should be aligned to the right of the application identity using a space-between layout.

On mobile, the same identity is presented in a compact sticky header.

### 6.2 Algorithm Selector

Provide a combobox for selecting the CPU scheduling algorithm.

The selector should:

- Display the currently selected algorithm.
- Support all algorithms included in the current project scope.
- Clearly identify the selected option.
- Adapt algorithm-specific configuration when the selection changes.

The simulator remains universal. Selecting another algorithm should not require navigating to another page.

### 6.3 Input Mode Selector

Use tabs to switch between two input modes:

- Quick Input.
- Interactive Input.

The selected mode determines the process configuration interface.

### 6.4 Settings Dialog

Settings must be presented through a Dialog rather than a separate page.

Current settings include:

**Language**
- English.
- Bahasa Indonesia.

**Application Data**
- Reset application data.

**About**
- Application information.
- Application version.

Do not introduce additional settings unless required by future product decisions.

---

## 7. Process Configuration

Process configuration is displayed inside the desktop sidebar and below the playground on mobile.

Two input modes are available.

### 7.1 Quick Input

Quick Input is designed to minimize user interaction.

The user only needs to specify the number of processes.

Default supported range:

- Minimum: 3 processes.
- Maximum: 10 processes.

After the user provides the number of processes, the application automatically generates process data.

Generated data includes:

- Process ID.
- Arrival Time (AT).
- Burst Time (BT).
- Priority, when required by the selected algorithm.

Process IDs should follow a sequential naming convention:

P1, P2, P3, and so on.

Arrival Time and Burst Time are generated randomly using valid values. A "Randomize again" button replaces every process with new random data while keeping the count.

Burst Time must always be positive.

Algorithm-specific parameters that cannot be inferred from process generation should use sensible default values.

For example, Round Robin should initialize a valid Time Quantum.

Quick Input should provide the fastest possible path from algorithm selection to simulation.

### 7.2 Interactive Input

Interactive Input provides a table-based interface for configuring processes manually.

The table should contain:

| Column | Description |
|---|---|
| Process | Process identifier |
| AT | Arrival Time |
| BT | Burst Time |
| Priority | Conditional priority value |

Priority should only appear when required by the selected scheduling algorithm.

Other algorithm-specific parameters should be displayed separately where appropriate.

The table should support adding, editing, and removing processes.

Use clear input validation and prevent invalid process configurations from being submitted to the simulator.

### 7.3 Algorithm-Specific Parameters

The configuration interface must adapt to the selected algorithm.

Examples include:

- Priority Scheduling: Priority.
- Round Robin: Time Quantum.

Only relevant parameters should be displayed.

Avoid showing inactive or irrelevant configuration fields.

---

## 8. Simulation Playground

The Simulation Playground is the central visual component of ProcessQueue Scheduler.

It is positioned above the educational content in the main content area.

### 8.1 Visualization Area

The primary visualization is a Gantt Chart.

The chart is animated using Anime.js. Playback executes one scenario step at a time; each step finishes before the next begins.

#### Chart structure

The chart has two rows sharing one time axis:

| Row | Content |
|---|---|
| Queue lane (above) | Processes that arrive while CPU is busy or another process is already waiting. Each queued process appears at its arrival time with a width proportional to its burst time. Overlapping arrivals stack into additional lanes. |
| Main timeline (below) | Executed CPU segments in order, including `IDLE` segments for idle gaps. Boundary times are labeled below the segments. |

Arrival placement rule:

- A process arriving while the CPU is free (no process running and no process waiting, including arrival exactly at a completion time) appears directly on the main timeline.
- A process arriving while the CPU is busy appears in the queue lane.
- Playback events run in chronological order: idle, dispatch (promotion), arrival, then burst at equal timestamps.

Scenario sequence example (P1 AT=0 BT=3, P2 AT=0 BT=2, P3 AT=6 BT=3, P4 AT=8 BT=1):

1. P1 arrives on main.
2. P2 arrives in queue (CPU busy with P1 pending).
3. P1 bursts for 3ms.
4. P2 moves from queue to main after P1 completes.
5. P2 bursts for 2ms.
6. CPU idle for 1ms.
7. P3 arrives on main.
8. P3 bursts for 3ms.
9. P4 arrives in queue (P3 still running).
10. P4 moves from queue to main after P3 completes.
11. P4 bursts for 1ms.

Each step shows a localized scenario sentence in the Scenario card in the educational content area (arrival, queued arrival, dispatch, burst, idle, completed), replacing the generic algorithm scenario text while playback is in progress.

Both rows use the same compressed time axis: segment positions are proportional to time, with a minimum segment width so short bursts remain visible and clickable areas stay usable. When the timeline exceeds the container width, the chart scrolls horizontally inside its own region using the themed shadcn-vue `ScrollArea` horizontal scrollbar (no native browser scrollbar); when the timeline fits, no scrollbar is shown. The page itself must not overflow horizontally. On mobile viewports the whole chart is scaled down (minimum 45%) so segments remain readable without excessive scrolling. The chart has no border or header text, is centered vertically and horizontally in the playground area, and whenever a new process appears or starts bursting the chart glides so that the newest segment is centered horizontally. Centering is a continuous follow animation: it retargets from the current scroll position when layout changes mid-flight (for example queue-to-main promotion), so it never snaps or jumps. Manual scrolling (pointer, wheel, or scrollbar drag) immediately takes over from automatic centering. Motion respects `prefers-reduced-motion`: durations become zero and centering applies instantly.

#### Segment appearance

- Each process has a stable color from the fixed preset `PROCESS_COLORS`, indexed by process number (P1 → first color, wrapping after P10). Label text color is chosen per segment for contrast (dark on light colors, white on dark colors).
- `IDLE` segments use a neutral muted color.
- Segment labels show the process label; narrow segments rotate the label vertically instead of truncating.
- Tooltips on segments show process label and time interval, or arrival time for queued segments.

#### Playback behavior

- **Play** runs all remaining steps in order. **Stop/Pause** halts between steps and freezes running animations. **Previous/Next** moves one step, animating the chart between the two states. **Reset** returns to step 0 with an empty chart.
- Speeds are 1x, 2x, and 5x. Speed scales animation durations; it never skips steps.
- Step transitions animate segment entry, expansion, queue promotion, and axis shifts. Segments are never dimmed or ring-highlighted. Motion respects `prefers-reduced-motion`: durations become zero and state changes apply instantly.
- While a step animation is running, step controls are disabled except Pause/Stop and Reset.

#### Empty and error states

- **Ready (step 0):** the chart shows the application logo above the text "Playground Ready", horizontally and vertically centered, until the first step runs.
- **Invalid configuration:** no scenario is loaded; the chart shows the same centered logo state and calculation results are empty.
- **Load error:** if scenario execution fails, playback stops, Reset remains available, and the centered logo state switches to "Playground Error, Check your input" in the destructive color with alert semantics.

#### Reactive recomputation

The chart, simulation information, and calculation results are fully derived from the current inputs:

- Changing any process value (arrival, burst, priority), the process count, or the selected algorithm recomputes the schedule, resets playback to step 0, and clears the chart.
- Calculation results always reflect the full schedule for the current inputs, independent of the current playback step.
- Simulation information (current time, running process, ready queue, CPU state) reflects the current step.

### 8.2 Simulation Controls

Provide a compact control group containing:

| Control | Purpose |
|---|---|
| Play / Stop | Start or pause simulation execution |
| Reset | Return simulation to its initial state |
| Previous Step | Move to the previous simulation step |
| Next Step | Move to the next simulation step |
| Speed | Change simulation playback speed |

Supported playback speeds:

- 1x.
- 2x.
- 5x.

Controls must provide clear visual states for enabled, disabled, active, and inactive conditions.

For example, Previous Step should be disabled when there is no earlier step to display.

The controls should remain accessible without occupying excessive space.

### 8.3 Simulation Information

The footer shows only:

- Current Time (left). The time counts up/down to the current step time with a short animation in theme foreground color. On desktop it is shown larger, inline as "Current time 12 ms".
- Simulation transport controls (center).
- Playback speed (right, desktop; beside the time on mobile).

On mobile the time and speed row sits above the transport controls.

There is no CPU state, running process, or ready queue readout in the footer; those are read from the chart itself and the Scenario card.

The visualization area has a subtle primary-tinted background. Section header icons in the playground, educational content, sidebar, and settings use the primary theme color. Scrollbars (vertical and horizontal) use a translucent primary thumb. Educational cards other than the advantage/disadvantage cards use a primary-tinted ring border. Table frames, row lines, chart axis lines, resize handles, and shell dividers use primary-tinted borders instead of neutral gray. The configuration sidebar uses a subtle primary-tinted background and border, and its form controls (tabs, inputs, algorithm selector, add-process button) use primary-tinted borders and backgrounds instead of neutral gray.

On desktop the current time, controls, and CPU state share one row. On mobile the information row stays above the controls.

Information must be presented contextually.

Avoid displaying every piece of information in a large collection of cards.

Use compact indicators, grouped information, or expandable sections where appropriate.

The interface should prioritize the information needed to understand the current scheduling decision.

### 8.4 Simulation States

The playground must account for the following states:

**Initial**
- No simulation has been prepared.
- Display an appropriate empty state and guidance.

**Ready**
- Valid process data is available.
- Simulation can be started.

**Running**
- Simulation is executing.
- Playback controls reflect the active state.

**Paused**
- Simulation execution is temporarily stopped.
- Users can continue or navigate between steps.

**Completed**
- All simulation steps have been executed.
- Playback and navigation controls reflect completion.

State transitions should remain visually consistent.

---

## 9. Educational Content

Educational content appears below the Simulation Playground on desktop.

On mobile, it follows the process configuration section.

The content should be organized into distinct sections with clear headings.

### 9.1 Scenario Explanation

Each scheduling algorithm has its own scenario and explanatory context.

When an algorithm is selected, the application should present the corresponding scenario and explanation.

The scenario provides context for understanding how the selected scheduling algorithm behaves.

Scenario content should remain associated with its corresponding algorithm.

The scenario card shows, left to right: a scenario-list button, a process badge colored with the active process color (label taken from the current step message), the live scenario sentence in enlarged text for readability on desktop and mobile, and the current/total step counter at the far right. Clicking the list button opens a dialog listing every scenario beat of the current chart inside a themed ScrollArea; each row has a jump button that closes the dialog and seeks playback (chart, scenario text, and step counter) to that beat. Jump controls are disabled while an animation is in flight.

### 9.2 Algorithm Explanation

Provide a concise but meaningful explanation covering:

- Algorithm definition.
- Scheduling mechanism.
- How the algorithm selects the next process.
- Relevant execution behavior.
- Important characteristics.

The explanation should be understandable to users who are learning CPU scheduling for the first time.

### 9.3 Advantages and Disadvantages

Display advantages and disadvantages using separate visual cards.

**Advantages**
- Use a subtle green background.
- Present positive characteristics clearly.
- Avoid excessively saturated colors.

**Disadvantages**
- Use a subtle red background.
- Present limitations and trade-offs clearly.
- Avoid excessively saturated colors.

Both sections should have consistent structure and visual weight.

### 9.4 Calculation Results

Provide a table containing the calculated scheduling metrics.

The standard result columns are:

| Column | Meaning |
|---|---|
| Process | Process identifier |
| AT | Arrival Time |
| BT | Burst Time |
| CT | Completion Time |
| TAT | Turnaround Time |
| WT | Waiting Time |
| RT | Response Time |

The table should provide consistent numerical alignment and clear column labels.

Values are calculated from the current process input for the selected algorithm.

On narrow screens, the table must remain usable without forcing the entire application viewport to overflow horizontally.

A dedicated horizontal scrolling region may be used when necessary.

TAT, WT, and RT cells carry a top-side tooltip showing the metric name, its formula, the numeric substitution for that row, and the result. While such a cell is hovered or focused, the input cells used by that calculation are outlined with a primary-colored cell border (no background fill): TAT outlines CT and AT, WT outlines TAT and BT, RT outlines AT and takes the start time (ST) from the schedule, because ST has no column of its own. Average cells carry a bottom-side tooltip with the average formula, the summed substitution over all rows, and the result; hovering an average outlines every cell in its column.

### 9.5 Mathematical Formulas

Display the formulas used to calculate scheduling metrics.

The following formulas should be presented:

**Turnaround Time**

\[
TAT = CT - AT
\]

**Waiting Time**

\[
WT = TAT - BT
\]

**Response Time**

\[
RT = ST - AT
\]

ST is the time the process first receives the CPU. Never derive it as `CT - BT`; that only holds for processes that are never preempted.

**Average Turnaround Time**

\[
Average\ TAT = \frac{\sum TAT}{n}
\]

**Average Waiting Time**

\[
Average\ WT = \frac{\sum WT}{n}
\]

**Average Response Time**

\[
Average\ RT = \frac{\sum RT}{n}
\]

Use Temml for mathematical formula rendering.

Formulas should be accompanied by appropriate labels and concise explanations.

The calculation results and formulas should be visually associated without making the page excessively dense.

### 9.6 Decision Reasons

The "Why this process?" section explains the latest decision already visible in the chart: one sentence naming the deciding value, plus a table of every process compared. Decisions are recorded by the scheduling engines themselves, so an explanation can never disagree with the schedule. Round Robin explanations list the queue order.

### 9.7 Prediction Mode

A switch in the playground header, off by default. While it is on:

- Playback stops before every decision with at least two candidates and asks which process gets the CPU.
- Answers appear as buttons in process order, never in selection order, with the data needed to decide. Round Robin queue positions and HRN ratios are not shown, because working them out is the exercise.
- For preemptive algorithms, an arrival question is asked before the running slice is drawn, since the slice length would reveal the answer.
- Play and Next are disabled until the question is answered or skipped. Reset and Previous stay available.
- Feedback states whether the answer is correct and why, then playback continues.
- Calculation results, the comparison, and future scenario steps stay hidden until the simulation completes.
- Completion shows the number of correct predictions and links back to each mistake.

Answers last for the current algorithm and process set only. There are no grades, time limits, or accounts.

### 9.8 Learning Goals

Each algorithm lists what the learner should be able to do afterwards. Round Robin goals follow the course material.

### 9.9 Case Studies

Prepared process sets load an algorithm, processes, and quantum in one click, then show what to observe and a question to think about. They include the Round Robin examples and exercise from the course material. Loading a case asks for confirmation when it would replace processes entered through Interactive Input.

### 9.10 Algorithm Comparison

A collapsible section, closed by default, runs all algorithms on the current processes and lists average TAT, WT, RT, and context switches. The lowest value in each column is marked with an icon and text for assistive technology. Selecting an algorithm opens its simulation.

### 9.11 Content Scope Exclusions

The current application does not require:

- Graded quizzes, timed tests, or examinations. Prediction Mode is practice inside the simulation.
- A separate dashboard page. The comparison stays within the educational content.
- Several charts animated side by side.

---

## 10. Algorithm Support

The simulator must support the scheduling algorithms included in the Operating Systems course.

The initial scope includes:

- First Come First Serve (FCFS).
- Shortest Job First (SJF) — Non-preemptive.
- Shortest Job First (SJF) — Preemptive.
- Priority Scheduling — Non-preemptive.
- Priority Scheduling — Preemptive.
- Round Robin (RR).
- Highest Response Ratio Next (HRN).

Round Robin queue rule, following the course material: a process arriving exactly when a quantum expires joins the ready queue before the process that was just preempted.

The application architecture and interface should accommodate additional scheduling algorithms in the future without requiring a fundamentally different simulator layout.

Algorithm-specific information, parameters, and scenarios should adapt to the selected algorithm.

All algorithms follow the same architecture: a pure scheduling function produces timeline segments, metrics, and playback steps consumed by the same chart and results components.

---

## 11. Localization

The application supports two languages:

- English (`en`).
- Bahasa Indonesia (`id`).

Use Vue I18n for localization.

### 11.1 Default Language

The initial language should follow the browser's preferred language.

If the browser language is Indonesian, use Bahasa Indonesia.

For unsupported browser languages, fall back to English.

### 11.2 Language Switching

Users can change the language through the Settings Dialog.

All user-facing interface text should support localization, including:

- Navigation and labels.
- Input fields.
- Buttons and tooltips.
- Validation messages.
- Empty states.
- Simulation status.
- Educational content.
- Algorithm explanations.
- Table headings.

Algorithm names and universally recognized technical abbreviations may remain in their conventional forms.

Mathematical notation should remain consistent across languages.

---

## 12. Persistence and User Progress

The application uses browser localStorage to preserve user progress.

The application should restore the user's previous state when available.

Persisted information should include the relevant application and simulation state, such as:

- Selected scheduling algorithm.
- Selected input mode.
- Process configuration.
- Algorithm-specific parameters.
- Current simulation progress.
- Relevant user preferences.

When no saved state exists, initialize the application using its default values.

The persistence behavior should be transparent and unobtrusive.

Do not display notifications, labels, or indicators informing users that their progress is being saved to localStorage.

Reset application data must provide a way to return the application to its initial state.

---

## 13. Responsive Design

### 13.1 Desktop

- Use the two-region split layout.
- Keep the configuration sidebar fixed relative to the viewport.
- Allow independent scrolling for the main content and sidebar.
- Support horizontal sidebar resizing.
- Support vertical playground resizing.

### 13.2 Tablet

Adapt the split layout to the available viewport width.

Preserve usability of the main content and configuration controls.

When the available width becomes insufficient for the desktop layout, transition to the single-column layout.

### 13.3 Mobile

- Use a single-column layout.
- Remove the persistent right sidebar.
- Keep the application header sticky.
- Keep the playground sticky below the header.
- Move configuration controls below the playground.
- Support playground hide/show interaction.
- Provide a FAB for restoring the playground.
- Ensure tables and technical content remain usable on narrow screens.

Responsive transitions should prioritize content readability and interaction accessibility.

---

## 14. UI States and Feedback

All major application components should define their relevant UI states.

### 14.1 Application States

- Initial application state.
- Restored application state.
- Loading or initialization state.
- Empty state.
- Error state.

### 14.2 Input States

- Empty input.
- Valid input.
- Invalid input.
- Disabled input.
- Algorithm-dependent input.

Validation messages should be concise and understandable.

### 14.3 Simulation States

- Initial.
- Ready.
- Running.
- Paused.
- Completed.

### 14.4 Interactive Feedback

Provide appropriate feedback for:

- Button interactions.
- Algorithm selection.
- Input mode changes.
- Process additions and removals.
- Validation errors.
- Simulation execution.
- Playground visibility changes.

Avoid unnecessary notifications for routine interactions.

---

## 15. Motion and Animation

Use Anime.js for intentional application animations.

Motion should improve the understanding of interface transitions rather than serve as decoration.

Current animation requirements include:

- Mobile playground hide transition.
- Mobile playground show transition.
- Gantt Chart segment entry, expansion, queue promotion, and step transitions (Section 8.1).
- Relevant interface transitions where motion improves usability.

Animations should be smooth, controlled, and short enough to avoid interrupting user interaction.

Respect reduced-motion preferences where applicable.

---

## 16. Accessibility and Usability

The interface should follow accessible interaction principles.

Requirements:

- Maintain readable text contrast.
- Provide accessible labels for icon-only buttons.
- Support keyboard navigation.
- Ensure visible focus states.
- Use semantic interface elements.
- Provide clear disabled and active states.
- Do not communicate important information through color alone.
- Ensure responsive controls remain usable on touch devices.
- Provide appropriate alternative behavior when animations are reduced.

---

## 17. Out of Scope

The following features are not part of the current product scope:

- User accounts and authentication.
- Cloud-based synchronization.
- Backend-dependent persistence.
- Multi-user collaboration.
- Separate comparison dashboards.
- Graded quizzes and examinations.
- Dark mode.
- Separate landing page or dashboard.

Future scope may expand independently without changing the core product identity.

---

## 18. Technical Design Context

The existing project dependencies provide the foundation for the interface.

Relevant technologies include:

| Technology | Design Responsibility |
|---|---|
| Vue 3 | Reactive interface |
| shadcn-vue | UI component foundation |
| Tailwind CSS 4 | Styling system |
| Reka UI | Accessible component primitives |
| Anime.js | Motion and visualization animations |
| Vue I18n | Localization |
| Temml | Mathematical formula rendering |
| VueUse | Reactive utility functionality |
| Lucide | Interface iconography |
| Outfit Variable | Application typography |

Use existing project conventions and installed components as the primary implementation foundation.

Do not introduce unnecessary dependencies or duplicate functionality already available in the project.

---

## 19. Design Acceptance Criteria

The design is considered complete when the following conditions are satisfied:

### Application Structure
- [ ] The application opens directly into the simulator.
- [ ] The desktop interface has a resizable main area and right sidebar.
- [ ] The sidebar has independent scrolling.
- [ ] The main content has independent scrolling.
- [ ] The application header presents the product identity and settings access.

### Process Configuration
- [ ] Users can select a scheduling algorithm.
- [ ] Users can switch between Quick Input and Interactive Input.
- [ ] Quick Input generates valid randomized process data.
- [ ] Interactive Input supports manual process configuration.
- [ ] Algorithm-specific parameters appear only when relevant.

### Simulation
- [ ] The playground has adjustable dimensions on desktop.
- [ ] Simulation controls include Play/Stop, Reset, Previous Step, Next Step, and speed selection.
- [ ] Playback speeds include 1x, 2x, and 5x.
- [ ] Relevant simulation information is accessible.
- [ ] All simulation states have appropriate visual representations.
- [ ] Gantt Chart shows queued arrivals above the main timeline on a shared time axis, renders IDLE gaps, and animates step transitions.
- [ ] Changing process input or algorithm resets the chart and step to the start and recomputes calculation results.

### Educational Content
- [ ] Each algorithm has its own scenario and explanation.
- [ ] Advantages and disadvantages are displayed in separate cards.
- [ ] Calculation results include AT, BT, CT, TAT, WT, and RT.
- [ ] Mathematical formulas are rendered using Temml.
- [ ] Educational content remains readable and well-organized.
- [ ] Every scheduling decision can be explained with the values that were compared.
- [ ] Prediction Mode never reveals an answer before the learner responds.
- [ ] Case studies demonstrate the effect they describe.
- [ ] All algorithms can be compared on the same input.

### Responsive Behavior
- [ ] The mobile interface uses a single-column layout.
- [ ] The application header remains sticky.
- [ ] The playground remains sticky below the header.
- [ ] The playground can be hidden and restored through the FAB.
- [ ] Configuration content moves below the playground.
- [ ] Tables remain usable on narrow screens.

### Localization and Persistence
- [ ] English and Bahasa Indonesia are supported.
- [ ] Browser language detection works with English fallback.
- [ ] Users can change language through Settings.
- [ ] Application progress is restored from localStorage.
- [ ] Default state is initialized when no saved state exists.
- [ ] Users can reset application data.

---

**End of Design Specification**
