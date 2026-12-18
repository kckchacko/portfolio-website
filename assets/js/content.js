/*
 * Portfolio content: the single source of truth for BOTH views.
 *   index.html  -> crossbar (handheld-console style) menu
 *   simple.html -> plain, click-through portfolio
 *
 * Edit this file to update the site. Anything marked TODO is placeholder text.
 */
window.PORTFOLIO = {
  name: "Kevin Chacko",
  role: "Software Engineer", // TODO: your title, or the kind of role you're after
  location: "City, State", // TODO
  headshot: "assets/images/headshot.jpg",

  // Each string is a paragraph. The first one is also the intro line in the simple view.
  about: [
    "Hi, I'm Kevin. This is placeholder bio text: swap it for a sentence or two about who you are and what you like to build.", // TODO
    "A second paragraph can cover your background, what you're learning right now, or what you're looking for next." // TODO
  ],

  // `icon` is a name from ICONS in assets/js/shared.js.
  links: [
    { label: "GitHub", url: "https://github.com/kckchacko", handle: "github.com/kckchacko", icon: "branch" },
    { label: "LinkedIn", url: "https://www.linkedin.com/", handle: "linkedin.com/in/your-profile", icon: "idcard" }, // TODO
    { label: "Email", url: "mailto:hello@example.com", handle: "hello@example.com", icon: "mail" } // TODO
  ],

  resume: {
    // TODO: drop a PDF in the repo (e.g. assets/docs/resume.pdf) and put its path here.
    // A "Download Resume" item/button only appears once this is set.
    pdf: "",

    experience: [ // TODO: replace with your real experience
      {
        role: "Software Engineer",
        org: "Company Name",
        dates: "2024 – Present",
        location: "City, ST",
        bullets: [
          "Describe the impact you had, ideally with a number attached.",
          "Mention the stack, the scale or the team you worked with.",
          "Keep each bullet to a line or two."
        ]
      },
      {
        role: "Software Engineering Intern",
        org: "Another Company",
        dates: "Summer 2023",
        location: "Remote",
        bullets: [
          "Shipped a feature end to end: what it was and who used it.",
          "Something you automated, sped up or cleaned up."
        ]
      }
    ],

    education: [ // TODO
      {
        school: "University Name",
        degree: "B.S. in Computer Science",
        dates: "2020 – 2024",
        details: [
          "Relevant coursework: Data Structures, Algorithms, Operating Systems",
          "Clubs, honors or GPA, if you'd like to show them"
        ]
      }
    ],

    skills: [ // TODO: add the rest of your toolkit
      { group: "Languages", items: ["JavaScript", "HTML", "CSS"] },
      { group: "Tools", items: ["Git", "GitHub Pages", "Jekyll"] }
    ]
  },

  projects: [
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
    },
    { // TODO: replace the placeholder projects below
      title: "Project Two",
      year: "2025",
      icon: "code",
      summary: "One-line pitch: what it does and who it's for.",
      description: [
        "A short paragraph on the problem, your approach, and what you'd do differently next time."
      ],
      tech: ["Tech A", "Tech B"],
      links: [{ label: "GitHub", url: "https://github.com/kckchacko", icon: "branch" }]
    },
    {
      title: "Project Three",
      year: "2025",
      icon: "folder",
      summary: "Another project with a clear, specific one-liner.",
      description: ["What you built, the hardest part, and what you learned."],
      tech: ["Tech C"],
      links: []
    },
    {
      title: "Project Four",
      year: "2024",
      icon: "image",
      summary: "A smaller experiment, class project or hackathon entry.",
      description: ["Screenshots and demo links make these much more convincing."],
      tech: ["Tech D", "Tech E"],
      links: []
    }
  ]
};
