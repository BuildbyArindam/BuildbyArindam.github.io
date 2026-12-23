/* projects.js: all project text. app.js builds the tiles, the case studies and the 30-second view from this list.
   The order of the list is the order of the tiles.
   id: the case-study address (#id). Lower case and hyphens; never the same as a section id on the page.
   name, line, tone, featured: the tile. title, problem, did, architecture, result, limits, improve, links: the case study.
   architecture: stages in order, optional "across" groups, and a plain-words summary for screen readers.
   Text in square brackets starting TODO is shown highlighted. */

const PROJECTS = [
  {
    id: "tessera",
    name: "Tessera",
    line: "A treasury agent that must stay inside its policy, tested with 156 red-team attacks.",
    featured: true,
    tone: "accent",
    title: "Tessera: policy-bounded treasury agent",
    problem:
      "An LLM that can move money needs hard limits. I built a treasury agent that has to stay inside its policy, and I tested it by attacking it.",
    did:
      "I built it alone, with a Python and FastAPI backend, a LightGBM forecasting model and a Next.js front end. Payments run against a mock of the Airwallex API, not real accounts. I wrote 1,228 unit tests and [TODO: 219 or 220] integration tests, then ran 156 red-team attacks against it.",
    architecture: {
      summary:
        "A Next.js front end talks to a FastAPI backend. The backend uses a LightGBM forecasting model and keeps the agent inside its policy. Payments go to a mock of the Airwallex API. The project has unit tests, integration tests and 156 red-team attacks.",
      stages: [
        { name: "Front end", items: ["Next.js"] },
        { name: "Backend", items: ["Python", "FastAPI"] },
        { name: "Forecast and policy", items: ["LightGBM forecasting model", "Policy limits"] },
        { name: "Payments", items: ["Mock of the Airwallex API"] }
      ],
      across: [
        { name: "Tests", items: ["1,228 unit tests", "[TODO: 219 or 220] integration tests", "156 red-team attacks"] }
      ],
      note: "[TODO: check the order of the arrows, and where the LLM sits, against the repo]"
    },
    result:
      "0 violations were executed in 156 red-team attacks. The first full run let 7 attacks through. I fixed them, and the result is from after the fixes. [TODO: confirm] The forecast error (WAPE) is 25.7–36.7% below a seasonal-naive baseline, on synthetic data.",
    limits: "Payments go to a mock of Airwallex, and the forecasts use synthetic data.",
    improve:
      "[TODO: confirm, and rewrite in your words] The two limits above come first: run the forecasts on real data instead of synthetic data, and test payments against more than a mock of Airwallex.",
    stack: ["Python", "FastAPI", "LightGBM", "Next.js", "Airwallex API"],
    links: [
      { label: "Code on GitHub", href: "https://github.com/BuildbyArindam/Tessera", repo: true },
      { label: "Live demo", href: "https://tessera-pi-snowy.vercel.app/" }
    ]
  },
  {
    id: "supply-chain",
    name: "Supply Chain Anomaly Detection System",
    line: "Flags warehouse temperature faults, route deviations and stock loss in simulated data, and is built to explain each alert to an analyst.",
    featured: true,
    tone: "deep",
    title: "Supply Chain Anomaly Detection System",
    problem:
      "Warehouse temperature faults, vehicle route deviations and unexplained stock loss all need to be caught, and the alert has to be explained to an analyst.",
    did:
      "I built it alone. It uses Kafka for streaming data, a stacked ensemble of PyTorch, LightGBM and scikit-learn models, a FastAPI service, a Dash dashboard, Prometheus and Grafana for monitoring, and Docker. It has 1,369 tests at 95% coverage.",
    architecture: {
      summary:
        "Simulated data streams through Kafka into a stacked ensemble of PyTorch, LightGBM and scikit-learn models. A FastAPI service serves the results to a Dash dashboard for the analyst. Prometheus and Grafana monitor the system. Docker is also part of the stack.",
      stages: [
        { name: "Data", items: ["Warehouse temperature", "Vehicle routes", "Stock"] },
        { name: "Streaming", items: ["Kafka"] },
        { name: "Models", items: ["PyTorch", "LightGBM", "scikit-learn", "Stacked ensemble"] },
        { name: "Service", items: ["FastAPI"] },
        { name: "Analyst", items: ["Dash dashboard"] }
      ],
      across: [
        { name: "Monitoring", items: ["Prometheus", "Grafana"] },
        { name: "Also in the stack", items: ["Docker"] }
      ],
      note: "[TODO: check the order of the arrows, and what Docker does here, against the repo]"
    },
    result:
      "The ensemble reached an F1 of 0.644 (precision 0.930, recall 0.492). The best single model reached 0.576. I also showed that a common benchmark scoring method gives random guessing an F1 of 0.78.",
    limits:
      "The data is simulated. The model is cautious: its alerts are usually right, but it misses about half of the real anomalies.",
    improve:
      "[TODO: confirm, and rewrite in your words] Recall is 0.492, so catching more of the real anomalies comes first. After that, test it on data that is not simulated.",
    stack: ["Python", "Kafka", "PyTorch", "LightGBM", "scikit-learn", "FastAPI", "Dash", "Prometheus", "Grafana", "Docker"],
    links: [
      { label: "Code on GitHub", href: "https://github.com/BuildbyArindam/Supply_Chain_Anomaly_Detection_System", repo: true },
      { label: "Documentation", href: "https://buildbyarindam.github.io/Supply_Chain_Anomaly_Detection_System/" }
    ]
  },
  {
    id: "manovia",
    name: "Manovia",
    line: "A privacy-first wellbeing app that flags crisis messages and encrypts journals.",
    tone: "mid",
    title: "Manovia: privacy-first wellbeing app",
    problem: "A wellbeing chatbot has to handle crisis messages safely and keep journals private.",
    did:
      "I built it alone, with a Python and FastAPI backend, a React and TypeScript front end, PostgreSQL and MLflow. Journals are encrypted, and the app works in English, Hindi and Bengali.",
    architecture: {
      summary:
        "A React and TypeScript front end talks to a FastAPI backend, which flags crisis messages and keeps journals encrypted. PostgreSQL is the database. MLflow is part of the project, and the app works in English, Hindi and Bengali.",
      stages: [
        { name: "Front end", items: ["React", "TypeScript"] },
        { name: "Backend", items: ["Python", "FastAPI"] },
        { name: "Safety and privacy", items: ["Crisis message flagging", "Encrypted journals"] },
        { name: "Storage", items: ["PostgreSQL"] }
      ],
      across: [
        { name: "Also in the stack", items: ["MLflow"] },
        { name: "Languages", items: ["English", "Hindi", "Bengali"] }
      ],
      note: "[TODO: check the order of the arrows, where the journals are stored, and what MLflow tracks, against the repo]"
    },
    result:
      "Crisis recall went from 0.333 to 1.000, at a precision of 0.543, on a 116-case synthetic dev set. Test coverage is 94.3%.",
    limits:
      "The 116 cases are synthetic, and a precision of 0.543 means a bit under half of the flagged messages were not crises.",
    improve:
      "[TODO: confirm, and rewrite in your words] Precision is 0.543, so I would cut the false alarms without losing the recall of 1.000, and test on more than 116 synthetic cases.",
    stack: ["Python", "FastAPI", "React", "TypeScript", "PostgreSQL", "MLflow"],
    links: [
      { label: "Code on GitHub", href: "https://github.com/BuildbyArindam/Manovia", repo: true },
      { label: "Demo", href: null, todo: "[TODO: none given]" }
    ]
  },
  {
    id: "idea-validator",
    name: "AI Startup Idea Validator",
    line: "Turns a one-sentence startup idea into a scored report with a 10-agent pipeline.",
    tone: "pale",
    title: "AI Startup Idea Validator",
    problem: "Turn a one-sentence startup idea into a scored report.",
    did:
      "I designed and built it alone. A pipeline of 10 agents runs behind a FastAPI backend, with a Next.js 14 and TypeScript front end, packaged with Docker. An evaluation harness runs in GitHub Actions and gates changes.",
    architecture: {
      summary:
        "A Next.js 14 front end sends a one-sentence idea to a FastAPI backend. A pipeline of 10 agents turns it into a scored report. An evaluation harness in GitHub Actions gates changes, and Docker packages the app.",
      stages: [
        { name: "Front end", items: ["Next.js 14", "TypeScript"] },
        { name: "Backend", items: ["FastAPI"] },
        { name: "Pipeline", items: ["10 agents"] },
        { name: "Output", items: ["Scored report"] }
      ],
      across: [
        { name: "Evaluation", items: ["Eval harness in GitHub Actions gates changes"] },
        { name: "Packaging", items: ["Docker"] }
      ],
      note: "[TODO: check the order of the arrows against the repo. The repo could not be opened]"
    },
    result:
      "Prompt-injection success fell from 100% to 0% on the set I tuned against, and by 67% on a holdout set.",
    limits: "The 0% is on the tuned set. The 67% on the holdout set is the fairer number.",
    improve:
      "[TODO: confirm, and rewrite in your words] The holdout result is the number to improve: the attacks that still get through there come first.",
    stack: ["FastAPI", "Next.js 14", "TypeScript", "Docker", "GitHub Actions"],
    links: [
      { label: "Code on GitHub", href: null, repo: true, todo: "[TODO: repo could not be opened; make it public or fix the link]" },
      { label: "Live demo", href: "https://ai-startup-idea-validator-azure.vercel.app/" }
    ]
  },
  {
    id: "issue-tracker",
    name: "Issue Tracker",
    line: "A REST API to create, filter, update and delete issues by project, built for the freeCodeCamp QA course.",
    tone: "mid",
    title: "Issue Tracker: REST API for project issues",
    problem: "Keep track of the issues in a project: create them, filter them, update them and delete them.",
    did:
      "I built a Node.js and Express REST API that stores issues in MongoDB through Mongoose. Each project has its own issues. The API checks required fields and the issue _id, and returns a clear error message when something is missing. I wrote functional tests with Mocha and Chai.",
    architecture: {
      summary:
        "A request reaches the Express REST API on Node.js. The API checks the fields and the issue _id, then Mongoose reads or writes the issues for that project in MongoDB. Mocha and Chai functional tests call the API.",
      stages: [
        { name: "Request", items: ["Create, filter, update or delete an issue"] },
        { name: "REST API", items: ["Node.js", "Express", "Field and _id checks"] },
        { name: "Data layer", items: ["Mongoose"] },
        { name: "Database", items: ["MongoDB", "Issues kept per project"] }
      ],
      across: [{ name: "Tests", items: ["Mocha", "Chai", "Functional tests"] }],
      note: "[TODO: check the order of the arrows against the repo]"
    },
    result:
      "[TODO: no measured result is in the repo. Say what you can show, for example that the functional tests pass, and against which database.]",
    limits:
      "This is a course project from the freeCodeCamp Quality Assurance track. It has no live demo, and its README is still the course boilerplate. [TODO: add how to run it.]",
    improve:
      "[TODO: confirm, and rewrite in your words] On Day 8 I found that mongoose is imported in routes/api.js but is not listed in package.json, so a fresh install fails. The fix is to add it. A real README and the database variable in sample.env come next.",
    stack: ["Node.js", "Express", "MongoDB", "Mongoose", "Mocha", "Chai"],
    links: [{ label: "Code on GitHub", href: "https://github.com/BuildbyArindam/issue-tracker", repo: true }]
  }
];
