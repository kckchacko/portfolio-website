/*
 * Portfolio content: the single source of truth for BOTH views.
 *   index.html  -> crossbar (handheld-console style) menu
 *   simple/     -> plain, click-through portfolio
 *
 * Edit this file to update the site.
 */
window.PORTFOLIO = {
  name: "Kevin Chacko",
  role: "Software Engineer",
  location: "San Jose, CA",
  headshot: "assets/images/headshot.jpg",

  // Each string is a paragraph. The first one is also the intro line in the simple view.
  about: [
    "Hi, I'm Kevin, a software engineer who builds data pipelines and ML data systems in Python.",
    "I'm a Data Curation Engineer at Apple (via Ryzen Solutions), where I build ETL pipelines, data-quality checks and curation workflows that improve ML training data. I studied Computer Science & Game Design at UC Santa Cruz, and I'm now working on an MS in Computer Science at Georgia Tech."
  ],

  // `icon` is a name from ICONS in assets/js/shared.js.
  links: [
    { label: "GitHub", url: "https://github.com/kckchacko", handle: "github.com/kckchacko", icon: "branch" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/kevinchacko17/", handle: "linkedin.com/in/kevinchacko17", icon: "idcard" },
    { label: "Email", url: "mailto:kckchacko@gmail.com", handle: "kckchacko@gmail.com", icon: "mail" }
  ],

  resume: {
    // Path to a PDF in the repo (e.g. assets/docs/resume.pdf).
    // A "Download Resume" item/button only appears once this is set.
    pdf: "",

    // One entry per employer, with each role you held there under `positions`, newest first.
    // (A single-role entry can also be written flat: { role, org, dates, location, bullets }.)
    experience: [
      {
        org: "Apple Inc. (via Ryzen Solutions)",
        location: "Cupertino, CA",
        positions: [
          {
            role: "Data Curation Engineer",
            dates: "Aug 2025 – Present",
            bullets: [
              "Built and maintained scalable ETL pipelines and data-quality metrics in Python, Airflow, and Pandas.",
              "Validated daily high-frequency sensor ingests via Python scripts, flagging data anomalies.",
              "Integrated automated model-evaluation checks and test coverage into CI/CD pipelines using Git and Docker.",
              "Ran manual and automated curation workflows in Python and SQL to improve ML training data."
            ]
          },
          {
            role: "Data Curation Engineer",
            dates: "Feb 2023 – Aug 2024",
            bullets: [
              "Automated data ingestion, processing, and annotation with data scientists and lab staff.",
              "Ran comparative analysis of ML feature performance on curated datasets to improve model quality.",
              "Developed manual test plans to gather data and validate quality of released products."
            ]
          }
        ]
      },
      {
        org: "Westside Analytics",
        location: "Santa Monica, CA",
        positions: [
          {
            role: "Data Analyst Intern",
            dates: "Sep 2021 – May 2022",
            bullets: [
              "Built data scrapers to aggregate corporate social-media data with Beautiful Soup.",
              "Built Django dashboards with a senior analyst to visualize and analyze data.",
              "Optimized data cleaning and processing through Python scripting."
            ]
          }
        ]
      }
    ],

    education: [
      {
        school: "Georgia Institute of Technology",
        degree: "MS, Computer Science",
        dates: "Jan 2025 – June 2027 (Expected)",
        location: "Remote",
        details: []
      },
      {
        school: "University of California, Santa Cruz",
        degree: "BS, Computer Science & Game Design",
        dates: "Sep 2018 – June 2022",
        location: "Santa Cruz, CA",
        details: []
      }
    ],

    skills: [
      { group: "Programming & Scripting", items: ["Python", "Java", "C++", "SQL (MySQL, PostgreSQL)", "Bash"] },
      { group: "Data Engineering", items: ["Apache Airflow", "Hadoop", "MapReduce", "PySpark", "Jupyter Notebooks"] },
      { group: "Infrastructure & Deployment", items: ["Docker", "Kubernetes", "AWS (S3, EC2, Lambda)", "CI/CD", "Unix/Linux", "Git"] },
      { group: "Data Visualization & Analysis", items: ["Plotly", "Matplotlib", "Tableau", "Pandas", "NumPy", "Time Series Analysis", "Exploratory Data Analysis"] }
    ]
  },

  projects: [
    {
      title: "OCR Model Evaluation ETL",
      year: "2025",
      icon: "image",
      summary: "A modular test harness that benchmarks 5 optical character recognition models on a standardized dataset.",
      description: [
        "A Python ETL pipeline handles image processing, inference and result analysis, then compares the models on character- and word-level accuracy.",
        "It's deployed on AWS (S3, EC2) and also runs locally in Docker on a Linux server."
      ],
      tech: ["Python", "Docker", "AWS S3", "AWS EC2", "Linux"],
      links: []
    },
    {
      title: "Soccer Shot xG Modeling",
      year: "2025",
      icon: "chart",
      summary: "Player analysis and shot prediction with a two-stage Bayesian hurdle model.",
      description: [
        "A scalable Python pipeline ingests, cleans and structures event-level match data.",
        "Engineered features (distance, angle, game state, player role) feed a two-stage Bayesian hurdle model in PyMC that separates player effects from context effects to model shooting tendencies."
      ],
      tech: ["Python", "PyMC", "Bayesian modeling"],
      links: []
    },
    {
      title: "Crossbar Portfolio",
      year: "2026",
      icon: "gamepad",
      summary: "This website: a handheld-console style menu, with a simple view for quick reading.",
      description: [
        "Categories scroll horizontally and each one holds a looping vertical list of items. It works with the keyboard, mouse wheel, clicks and touch swipes.",
        "Both views render from one content file, so the crossbar and the simple page never drift apart."
      ],
      tech: ["HTML", "CSS", "JavaScript", "Canvas", "Web Audio"],
      links: [{ label: "Source code", url: "https://github.com/kckchacko/portfolio-website", icon: "branch" }]
    }
  ]
};
