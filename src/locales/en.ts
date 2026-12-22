export default {
  app: {
    name: 'ProcessQueue Scheduler',
    shortName: 'ProcessQueue',
    tagline: 'See Every Process. Understand Every Decision.',
    versionLabel: 'Version',
    aboutDescription:
      'An interactive CPU scheduling playground for exploring how operating systems choose the next process.',
  },
  common: {
    settings: 'Settings',
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
    optional: 'Optional',
    processCount: '{count} processes',
  },
  header: {
    settingsLabel: 'Open settings',
  },
  sidebar: {
    configurationTitle: 'Configuration',
    configurationDescription: 'Choose an algorithm and prepare the process set.',
    algorithmLabel: 'Scheduling algorithm',
    algorithmPlaceholder: 'Select an algorithm',
    algorithmSearchPlaceholder: 'Search algorithms...',
    algorithmEmpty: 'No algorithm found.',
    inputModeLabel: 'Process input',
    inputModeDescription: 'Switch between a fast setup and a manual process table.',
    quickInput: 'Quick Input',
    interactiveInput: 'Interactive Input',
    parametersTitle: 'Algorithm parameters',
    parametersDescription: 'Only parameters relevant to the selected algorithm are shown.',
    parametersEmpty: 'This algorithm has no additional parameters.',
  },
  quickInput: {
    title: 'Quick setup',
    description: 'Pick how many processes should run, then fine-tune them if needed.',
    countLabel: 'Number of processes',
    decrease: 'Remove one process',
    increase: 'Add one process',
    rangeHint: 'Allowed range: {min}–{max} processes.',
    limitHint: 'Process limit reached for this input mode.',
    summary: 'Processes get sequential IDs with random arrival times, burst times, and priorities.',
    randomize: 'Randomize again',
  },
  interactiveInput: {
    title: 'Process table',
    description: 'Edit arrival time, burst time, and priority for each process.',
    process: 'Process',
    arrival: 'AT',
    burst: 'BT',
    priority: 'Priority',
    addProcess: 'Add process',
    removeProcess: 'Remove {label}',
    limitReached: 'Maximum of {max} processes reached.',
    minimumReached: 'At least {min} processes are required.',
    invalidBurst: 'Burst time must be greater than 0.',
    importProcesses: 'Import',
    importFromFile: 'From file (.csv)',
    importFromText: 'Paste text',
    importDialogTitle: 'Import processes from CSV',
    importDialogDescription:
      'Paste CSV in the exact template format for the selected algorithm. Any malformed row rejects the whole import and your current data stays unchanged.',
    importPlaceholder: 'arrival,burst,priority\n0,5,2\n1,3,1',
    importTipsTitle: 'Tip: prepare CSV with an AI assistant',
    importTipsBody:
      'Have a document or table in another format? Ask an AI agent to convert it. Copy this prompt, attach or paste your document, and paste the result here:',
    importPromptWithPriority:
      'Convert the data I provide into a CSV table for a CPU scheduling simulator.\nThe selected scheduling algorithm is {algorithm}.\nUse exactly these columns: arrival,burst,priority\n- arrival: arrival time in ms (integer >= 0)\n- burst: burst time in ms (integer > 0)\n- priority: integer, lower means higher priority\nExample output:\n{example}\nOutput only the CSV text. No explanations, no code fences.',
    importPromptWithoutPriority:
      'Convert the data I provide into a CSV table for a CPU scheduling simulator.\nThe selected scheduling algorithm is {algorithm}.\nUse exactly these columns: arrival,burst\n- arrival: arrival time in ms (integer >= 0)\n- burst: burst time in ms (integer > 0)\nDo not include a priority column; this algorithm does not use priorities.\nExample output:\n{example}\nOutput only the CSV text. No explanations, no code fences.',
    importSectionTemplate: 'Template',
    importSectionImport: 'Import',
    downloadTemplate: 'Download CSV template',
    importWarningTruncated:
      'More than {max} data rows detected. Only the first {max} rows were imported.',
    importErrorEmpty: 'No data found. Paste CSV text or choose a file first.',
    importErrorMissingHeader: 'Missing header row. Expected columns: {expected}.',
    importErrorWrongColumns: 'Unexpected columns ({found}). Expected columns: {expected}.',
    importErrorInvalidRow:
      'Invalid data at line {line}. Values must be integers with arrival >= 0 and burst > 0.',
    importErrorTooFewRows: 'Only {count} data rows found. At least {min} processes are required.',
    importErrorKept: 'Your current process data was not changed.',
    copyPrompt: 'Copy prompt',
    copied: 'Copied',
    importAction: 'Import',
    importEmpty: 'No valid rows found. Check the format and try again.',
    invalidArrival: 'Arrival time cannot be negative.',
    invalidPriority: 'Priority must be a whole number.',
  },
  parameters: {
    timeQuantum: 'Time Quantum',
    timeQuantumHint: 'Each process runs for at most this many time units per turn.',
    quantumRange: 'Valid range: 1–10.',
    priorityScale: 'Priority scale',
    priorityScaleDescription:
      'Lower numbers represent higher priority. Every process row exposes a priority column.',
  },
  playground: {
    title: 'Simulation Playground',
    description: 'Timeline preview and playback controls.',
    chartTitle: 'Gantt Chart',
    chartPlaceholder: 'Gantt chart rendering arrives in the next stage.',
    chartReady: 'Playground Ready',
    chartErrorState: 'Playground Error, Check your input',
    arrival: 'arrival',
    scenario: {
      arrival: '{label} arrives at {time}ms.',
      arrivalQueued: '{label} arrives at {time}ms and waits in the queue.',
      dispatch: '{label} starts at {time}ms after the previous process completes.',
      dispatchShortest: '{label} runs next at {time}ms as the shortest waiting job.',
      dispatchPriority: '{label} (priority {priority}) runs next at {time}ms.',
      dispatchHighestRatio: '{label} runs next at {time}ms with the highest response ratio.',
      dispatchResumed: '{label} resumes at {time}ms with {remaining}ms remaining.',
      dispatchPriorityResumed: '{label} (priority {priority}) resumes at {time}ms.',
      preempted: '{label} is preempted at {time}ms with {remaining}ms remaining.',
      dispatchRoundRobin: '{label} runs next at {time}ms in FIFO order.',
      quantumExpired:
        'Quantum expires at {time}ms; {label} rejoins the back of the queue with {remaining}ms remaining.',
      burst: '{label} runs for {duration}ms from {time}ms.',
      idle: 'CPU is idle from {time}ms for {duration}ms.',
      completed: 'Simulation completed at {time}ms.',
    },

    hide: 'Hide playground',
    show: 'Show playground',
    emptyTitle: 'No simulation prepared',
    emptyDescription: 'Configure at least {min} processes to prepare a simulation.',
    currentTime: 'Current time',

    idle: 'Idle',
    none: '—',
    queueEmpty: 'Empty',
    states: {
      initial: 'Initial',
      ready: 'Ready',
      running: 'Running',
      paused: 'Paused',
      completed: 'Completed',
    },
  },
  controls: {
    play: 'Play',
    pause: 'Stop',
    reset: 'Reset',
    previous: 'Previous step',
    next: 'Next step',
    speed: 'Playback speed',
    speedLabel: '{value}x',
  },
  educational: {
    sectionTitle: 'Learn the algorithm',
    scenarioTitle: 'Scenario',
    scenarioListTitle: 'Scenario steps',
    scenarioListDescription: 'Jump to any step of the current simulation.',
    scenarioJump: 'Jump to step {step}',
    scenarioCurrent: 'Current step',
    scenarioStepOf: 'Step {current} of {total}',
    scenarioOpenList: 'Open scenario list',
    explanationTitle: 'How it works',
    prosTitle: 'Advantages',
    consTitle: 'Disadvantages',
    resultsTitle: 'Calculation results',
    resultsDescription:
      'Calculated from your current processes. Hover or focus a value to see its formula.',
    resultsPlaceholderNote: 'Values are calculated from the current process input.',
    average: 'Average',
    table: {
      process: 'Process',
      arrival: 'AT',
      burst: 'BT',
      completion: 'CT',
      turnaround: 'TAT',
      waiting: 'WT',
      response: 'RT',
    },
    formulasTitle: 'Formulas',
    formulasDescription: 'The metrics above follow these standard definitions.',
    formulas: {
      turnaround: 'Turnaround Time',
      turnaroundDescription: 'Total time from arrival until the process completes.',
      waiting: 'Waiting Time',
      waitingDescription: 'Time spent waiting in the ready queue.',
      response: 'Response Time',
      responseDescription:
        'Delay between arrival and the first CPU allocation. ST is the time the process first starts running.',
      averageTurnaround: 'Average Turnaround Time',
      averageTurnaroundDescription: 'Mean turnaround time across all processes.',
      averageWaiting: 'Average Waiting Time',
      averageWaitingDescription: 'Mean waiting time across all processes.',
      averageResponse: 'Average Response Time',
      averageResponseDescription: 'Mean response time across all processes.',
    },
    empty: 'No process data to display yet.',
  },
  decision: {
    title: 'Why this process?',
    empty: 'Start the simulation to see the reason behind each scheduling decision.',
    atTime: 'Decision at {time}ms',
    candidates: 'Processes compared',
    chosen: 'Chosen',
    columns: {
      process: 'Process',
      arrivalTime: 'Arrival',
      burstTime: 'Burst',
      remainingTime: 'Remaining',
      priority: 'Priority',
      responseRatio: 'Response ratio',
      queuePosition: 'Queue position',
    },
    only: '{label} gets the CPU because it is the only ready process.',
    lead: {
      dispatch: '{label} gets the CPU',
      keeps: '{label} keeps the CPU',
      preempts: '{label} takes the CPU from {running}',
    },
    because: {
      arrivalTime: 'because it arrived first, at {value}ms.',
      burstTime: 'because its burst time of {value}ms is the shortest.',
      remainingTime: 'because its remaining burst of {value}ms is the shortest.',
      priority: 'because priority {value} is the highest (a smaller number wins).',
      responseRatio: 'because its response ratio of {value} is the largest.',
      queuePosition: 'because it is at the front of the ready queue: {queue}.',
    },
    tie: 'It ties with {others}, so arrival order decides, then input order.',
    keepsTie: 'It ties with {others}, and a tie never interrupts the running process.',
  },
  prediction: {
    toggle: 'Prediction Mode',
    questionDispatch: 'At {time}ms the CPU needs its next process. Which one runs?',
    questionArrival:
      '{running} is running when {arrivals} arrives at {time}ms. Which process holds the CPU next?',
    details: {
      arrivalTime: 'AT {value}',
      burstTime: 'BT {value}',
      remainingTime: '{value}ms left',
      priority: 'priority {value}',
    },
    skip: 'Skip',
    continue: 'Continue',
    correct: 'Correct!',
    incorrect: 'Not quite. You chose {label}.',
    summary: 'You predicted {correct} of {total} decisions correctly.',
    noQuestions:
      'This process set never gives the scheduler a real choice. Try processes that overlap more.',
    skipped: 'Unanswered: {count}.',
    review: 'Review your mistakes:',
    reviewAt: 'Review the decision at {time}ms',
    restart: 'Try again',
    hiddenTitle: 'Results are hidden for now',
    hidden:
      'Prediction Mode shows the calculations and comparison once the simulation is complete, so they do not give the answers away.',
  },
  goals: {
    title: 'Learning goals',
    intro: 'After exploring this algorithm, you should be able to:',
  },
  comparison: {
    title: 'Compare algorithms',
    description: 'Every algorithm run on your current processes.',
    show: 'Show comparison',
    hide: 'Hide comparison',
    algorithm: 'Algorithm',
    metrics: {
      turnaroundTime: 'Avg TAT',
      waitingTime: 'Avg WT',
      responseTime: 'Avg RT',
      contextSwitches: 'Context switches',
    },
    best: 'lowest',
    current: 'Current',
    open: 'Simulate {name}',
    legend: 'marks the lowest value in each column. Round Robin uses a time quantum of {quantum}.',
    priorities: 'Priority algorithms use: {list}.',
  },
  cases: {
    title: 'Case studies',
    description: 'Load a prepared process set and see what it demonstrates.',
    observe: 'What to observe',
    reflect: 'Think about it',
    confirmTitle: 'Replace your processes?',
    confirmDescription:
      'Loading this case replaces the processes you entered. This cannot be undone.',
    confirmAction: 'Load case',
    items: {
      rrSimultaneous: {
        title: 'RR: arriving together',
        observe:
          'With a quantum of 3, no process keeps the CPU. An unfinished process returns to the back of the queue.',
        reflect: 'P2 has the shortest burst. Why does it still wait 12ms?',
      },
      rrStaggered: {
        title: 'RR: arriving over time',
        observe:
          'At 2ms, P3 arrives exactly when P1 uses up its quantum. P3 joins the queue before P1.',
        reflect: 'How would the order change if P1 rejoined the queue first?',
      },
      rrExercise: {
        title: 'RR: practice',
        observe: 'Prediction Mode is on. Work out each turn yourself before you answer.',
        reflect:
          'Calculate CT, TAT, WT, and RT on paper, then compare them with the results table.',
      },
      rrSmallQuantum: {
        title: 'Quantum too small or too large',
        observe:
          'A quantum of 1 makes the CPU switch process almost every millisecond. Now set it to 10: the order matches FCFS.',
        reflect: 'If every context switch cost 1ms, which quantum would you choose?',
      },
      convoy: {
        title: 'Convoy effect',
        observe:
          'P1 needs 24ms, so two short processes wait behind it. The average waiting time is 17ms.',
        reflect: 'Switch to SJF. Why does the average drop to 3ms when the total work is the same?',
      },
      sjfPreemption: {
        title: 'Interrupting for a short job',
        observe: 'P2 arrives at 1ms needing 4ms, while P1 still needs 7ms. P2 takes over the CPU.',
        reflect: 'P4 arrives at 3ms with a 5ms burst. Why does it not interrupt P2?',
      },
      starvation: {
        title: 'Risk of starvation',
        observe:
          'P1 arrives first but has the lowest priority. Every new arrival pushes it back, so it finishes last.',
        reflect:
          'What would happen to P1 if important processes never stopped arriving? How would aging help?',
      },
      hrnBalance: {
        title: 'HRN: a middle ground',
        observe:
          'At 6ms, P2 (burst 8) has waited longer than the shorter P3 (burst 4). HRN chooses P2.',
        reflect: 'Switch to SJF. Which process goes first now, and is that fairer?',
      },
    },
  },
  settings: {
    title: 'Settings',
    description: 'Application preferences and information.',
    languageTitle: 'Language',
    languageDescription: 'Choose the interface language.',
    english: 'English',
    indonesian: 'Bahasa Indonesia',
    dataTitle: 'Application data',
    dataDescription: 'Reset the algorithm, processes, and simulation to their defaults.',
    resetAction: 'Reset application data',
    resetTitle: 'Reset application data?',
    resetDescription:
      'The selected algorithm, input mode, processes, and simulation controls return to their defaults. This cannot be undone.',
    resetConfirm: 'Reset data',
    aboutTitle: 'About',
    aboutDescription:
      'ProcessQueue Scheduler is an educational CPU scheduling playground. Watch each algorithm decide, step by step, and check the calculations behind it.',
    version: 'Version {version}',
  },
  algorithms: {
    groups: {
      basic: 'Basic',
      shortest: 'Shortest Job First',
      priority: 'Priority',
      fairness: 'Fairness',
    },
    content: {
      fcfs: {
        goals: [
          'Determine the execution order from arrival times',
          'Calculate CT, TAT, WT, and RT from the Gantt chart',
          'Explain how one long process causes the convoy effect',
        ],
        scenario:
          'Processes reach the CPU in arrival order, and the scheduler simply serves them one after another.',
        explanation:
          'First Come First Serve executes processes strictly by arrival order. Once a process receives the CPU it runs to completion, so the scheduler never preempts. If the CPU is idle while the next process has not arrived yet, the CPU waits.',
        advantages: [
          'Simple to implement and easy to reason about',
          'No starvation — every process eventually runs',
          'Low scheduling overhead',
        ],
        disadvantages: [
          'Long jobs delay every process behind them (convoy effect)',
          'Poor average waiting time when burst times vary',
          'Not suitable for interactive workloads',
        ],
      },
      'sjf-nonpreemptive': {
        goals: [
          'Choose the next process by comparing burst times',
          'Explain why serving short jobs first lowers average waiting time',
          'Identify when a long process risks starvation',
        ],
        scenario: 'Short jobs are served first, even when a longer job arrived earlier.',
        explanation:
          'Non-preemptive SJF selects the process with the shortest burst time among those already waiting and runs it until completion. When all processes are available at the same time, it produces the minimum possible average waiting time.',
        advantages: [
          'Minimum average waiting time among non-preemptive algorithms',
          'Short jobs finish quickly',
          'Straightforward rule: shortest burst first',
        ],
        disadvantages: [
          'Burst time must be known or estimated in advance',
          'Long jobs may starve',
          'Ignores arrival order',
        ],
      },
      'sjf-preemptive': {
        goals: [
          'Decide whether an arrival interrupts the running process',
          'Track remaining burst time after each interruption',
          'Compare the result with non-preemptive SJF',
        ],
        scenario: 'The scheduler re-evaluates the ready queue whenever a new process arrives.',
        explanation:
          'Also known as Shortest Remaining Time First, the scheduler compares the remaining burst time of the running process with the burst time of each arriving process. If the newcomer needs less time, the running process is preempted and returned to the ready queue.',
        advantages: [
          'Lower average waiting time than non-preemptive SJF',
          'Responds quickly to short arriving jobs',
          'Good for batch workloads with known burst times',
        ],
        disadvantages: [
          'Frequent context switches add overhead',
          'Long processes can starve',
          'Requires accurate burst-time estimates',
        ],
      },
      'priority-nonpreemptive': {
        goals: [
          'Choose the next process by priority value',
          'Explain why a running process is never interrupted',
          'Identify which processes are at risk of starvation',
        ],
        scenario:
          'Each process carries a priority value, and the scheduler serves the highest-priority available process.',
        explanation:
          'Non-preemptive priority scheduling picks the ready process with the best priority and lets it run to completion. The meaning of best depends on convention: in this application a smaller number means a higher priority.',
        advantages: [
          'Important work can be served first',
          'Simple selection rule',
          'Supports systems with explicit importance levels',
        ],
        disadvantages: [
          'Low-priority processes may starve',
          'Priority assignment can be subjective',
          'A long high-priority job blocks everyone else',
        ],
      },
      'priority-preemptive': {
        goals: [
          'Decide when a new arrival takes over the CPU',
          'Explain how starvation happens to low-priority processes',
          'Describe how aging prevents starvation',
        ],
        scenario: 'Arriving processes can immediately interrupt a lower-priority job.',
        explanation:
          'Preemptive priority scheduling compares the priority of every arriving process with the running one. When the newcomer has a higher priority, the CPU moves to it immediately. Aging is often added to prevent starvation.',
        advantages: [
          'Critical processes get the CPU as soon as they arrive',
          'Well suited to real-time or urgent workloads',
          'Priorities stay meaningful during execution',
        ],
        disadvantages: [
          'Frequent preemption increases overhead',
          'Starvation risk without aging',
          'Priority inversion can occur with shared resources',
        ],
      },
      'round-robin': {
        goals: [
          'Explain the Round Robin principle and why it is preemptive',
          'Describe the ready queue, time quantum, and process switching',
          'Build a Gantt chart and calculate CT, TAT, WT, and RT',
          'Assess how quantum size affects response and overhead',
        ],
        scenario: 'Every process receives the CPU for at most one time quantum per turn.',
        explanation:
          'Round Robin keeps a circular ready queue. The scheduler dispatches the process at the front, runs it for the time quantum, then moves it to the back if it still needs more time. A process arriving exactly when the quantum expires joins the queue before the process that was just preempted. Choosing the quantum trades responsiveness against context-switch overhead.',
        advantages: [
          'Fair CPU share for every process',
          'Excellent response time for interactive workloads',
          'No starvation',
        ],
        disadvantages: [
          'A small quantum causes many context switches',
          'A large quantum behaves like FCFS',
          'Average waiting time is higher than SJF',
        ],
      },
      hrn: {
        goals: [
          'Calculate the response ratio at each decision',
          'Explain why the ratio grows while a process waits',
          'Compare HRN with FCFS and SJF',
        ],
        scenario:
          'Response ratio balances waiting time against burst time so short and old processes both get attention.',
        explanation:
          'Highest Response Ratio Next computes the response ratio (waiting time plus burst time, divided by burst time) for every ready process and selects the largest value. The ratio grows while a process waits, which prevents starvation, while short jobs still score highly.',
        advantages: [
          'Prevents starvation through aging',
          'Favours short jobs without ignoring long waiters',
          'Good compromise between SJF and FCFS',
        ],
        disadvantages: [
          'Requires a ratio computation at every dispatch',
          'Still needs burst-time estimates',
          'Normally non-preemptive',
        ],
      },
    },
  },
}
