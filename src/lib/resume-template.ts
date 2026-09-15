// Seed LaTeX for a new resume. Inlined rather than read from Resume/ because
// that directory is gitignored — a fresh clone would otherwise have no template.
export const DEFAULT_RESUME_LATEX = String.raw`\documentclass[10pt,a4paper]{article}

\usepackage[top=0.45in,bottom=0.45in,left=0.55in,right=0.55in]{geometry}
\usepackage{fontspec}
\usepackage{xcolor}
\usepackage{enumitem}
\usepackage{titlesec}
\usepackage{parskip}
\usepackage[hidelinks,colorlinks=true,linkcolor=linkblue,urlcolor=linkblue]{hyperref}

% ATS-CRITICAL: NoCommon disables fi/fl ligatures so text extracts as real
% letters. With ligatures on, "workflow" extracts as "workfow" and every
% keyword-matching ATS silently misses it.
\defaultfontfeatures{Ligatures=NoCommon}
\setmainfont{lmsans10-regular.otf}[
  BoldFont=lmsans10-bold.otf,
  ItalicFont=lmsans10-oblique.otf,
  BoldItalicFont=lmsans10-boldoblique.otf,
]

\definecolor{ink}{HTML}{1A1A1A}
\definecolor{grey}{HTML}{4A4A4A}
\definecolor{rulecol}{HTML}{999999}
\definecolor{linkblue}{HTML}{2563EB}

\color{ink}
\pagestyle{empty}
\setlength{\parindent}{0pt}
\setlength{\parskip}{0pt}
\linespread{1.04}
\sloppy

\titleformat{\section}
  {\bfseries\fontsize{8.5}{10}\selectfont\color{ink}}
  {}{0em}{\MakeUppercase}
  [\vspace{1.5pt}{\color{rulecol}\hrule height 0.4pt}]
\titlespacing{\section}{0pt}{7pt}{3.5pt}

\setlist[itemize]{leftmargin=11pt,itemsep=1.2pt,topsep=2pt,parsep=0pt,label=\textbullet,
  before=\fontsize{9}{11.2}\selectfont}

% Company/Project on the left, dates flush right.
\newcommand{\entry}[3]{%
  \noindent{\fontsize{9.5}{11}\selectfont\bfseries #1}{\fontsize{9.5}{11}\selectfont #2}%
  \hfill{\fontsize{9}{11}\selectfont\color{grey} #3}\par}
\newcommand{\role}[1]{{\fontsize{9}{11}\selectfont\color{grey} #1}\par\vspace{1pt}}
\newcommand{\body}[1]{{\fontsize{9}{11.2}\selectfont #1}\par}

\begin{document}

\begin{center}
{\fontsize{19}{22}\selectfont\bfseries Lokesh Kumar R}\\[3pt]
{\fontsize{9.5}{11}\selectfont\bfseries Associate Software Engineer}\\[3pt]
{\fontsize{9}{11}\selectfont
\href{mailto:lokeshravi2003@gmail.com}{lokeshravi2003@gmail.com}
\ \textbullet\ \href{tel:+918072852971}{8072852971}
\ \textbullet\ Bangalore}
\end{center}
\vspace{4pt}

\body{\textbf{Java Developer with 1+ year of experience} in \textbf{Java, Spring Boot, and REST API development}. Skilled in building backend services, integrating systems with \textbf{Git/GitHub workflows}, and enhancing enterprise applications. Experienced in \textbf{workflow migration, debugging, and feature development} in large-scale environments. Familiar with \textbf{API integrations, automation processes, and modern development tools} with exposure to \textbf{AI-assisted development practices}.}

\section{Experience}

\entry{Thomson Reuters}{, Bengaluru}{Sep 2024 - Oct 2025}
\role{Associate Software Engineer}
\begin{itemize}
\item Troubleshot and resolved critical production workflow failures by analyzing application logs, tracing execution flows, identifying root causes, and implementing fixes to restore failed processes and ensure system stability.
\item Modernized architecture by migrating from Spring 3 to Spring 6, increasing code maintainability.
\item Migrated the front-end of an application from JSP to Angular, enhancing user experience.
\item Improved legacy application functionality by implementing user-requested enhancements and performance updates.
\item Increased development efficiency and reduced debugging time by leveraging AI-assisted development tools such as GitHub Copilot, ChatGPT, and Claude for code generation, troubleshooting, and solution design, and conducted a \textbf{proof-of-concept (POC) to integrate AI capabilities into an existing enterprise application}.
\end{itemize}

\entry{Thomson Reuters}{, Bengaluru}{Mar 2024 - Sep 2024}
\role{Technology Intern}
\begin{itemize}
\item Resolved 20+ production bugs and implemented incremental enhancements in enterprise Java applications.
\item Contributed to migration projects (Spring 3 to Spring 6, JSP to Angular), improving modernization speed.
\end{itemize}

\section{Projects}

\entry{Pet Medical Insurance Underwriter}{}{Aug 2026 - Present}
\body{Architected an \textbf{AI-agentic medical underwriting platform} that converts unstructured medical PDFs into structured medical knowledge using OCR/document intelligence, entity extraction, medical timelines, and evidence provenance. Designed a \textbf{multi-agent orchestration workflow} involving Medical, Policy, Evidence, Risk, Conflict, and Assessment agents, with RAG-based retrieval and deterministic underwriting rules. Built a production-style \textbf{React + TypeScript enterprise dashboard} with case management, agent execution monitoring, AI assistant, charts, evidence exploration, and underwriting review workflows.}
\vspace{2.5pt}

\entry{Enterprise Banking Platform}{}{Jun 2026 - Jul 2026}
\body{Designed and developed a full-stack enterprise banking platform using Java, Spring Boot, React, and PostgreSQL, implementing secure authentication and role-based access control. Implemented core banking modules (onboarding, fund transfers, account management) via robust RESTful APIs. Integrated JWT authentication, Redis caching, Docker, and comprehensive audit logging to ensure scalability and system reliability.}
\vspace{2.5pt}

\entry{Edufeat}{, \href{https://edufeat.com}{edufeat.com}}{Feb 2023 - Apr 2023}
\body{Developed front-end features including an image carousel, improving UI performance and user experience. Built responsive UI with React and Firebase integration.}

\section{Skills}
\body{\textbf{Programming Languages:} Java, Python\\
\textbf{Web Development:} HTML, CSS, React js, Angular Js, Spring Boot, FastAPI\\
\textbf{Databases:} MySQL, PostgreSQL, MongoDB, Firebase\\
\textbf{Frameworks/Tools:} Spring MVC, Hibernate, Git, GitHub\\
\textbf{UI Libraries:} MantineUI, MaterialUI, TailwindCSS\\
\textbf{AI / GenAI:} LLMs, RAG Pipelines, Prompt Engineering, Ollama}

\section{Education}
\entry{Amrita Vishwa Vidyapeetham}{}{Jul 2020 - Apr 2024}
\body{Bachelor of Technology in Computer Science and Engineering}

\section{Certificates}
\entry{Develop Generative AI Applications: Get Started}{, IBM}{Aug 2026}
\entry{Build RAG Applications: Get Started}{, IBM}{Aug 2026}
\entry{Vector Databases for RAG: An Introduction}{, IBM}{Aug 2026}
\entry{Google Cloud Essentials}{, Google}{Apr 2023}

\end{document}
`
