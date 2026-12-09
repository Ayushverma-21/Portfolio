export const profile = {
  "portrait": "/portrait.png",
  "resume": "",
  "github": [
    "https://github.com/Ayushverma-21",
    "https://github.com/ayushverma21-dev"
  ],
  "linkedin": "https://www.linkedin.com/in/ayush-verma-850919257/",
  "email": [
    "ayushverma.aitm@gmail.com",
    "vermaayush6387@gmail.com"
  ],
  "phone": "+91-7084470460",
  "name": "Ayush Verma",
  "title": "SOFTWARE ENGINEER",
  "introduction": "I turn ideas into reliable software and complex challenges into elegant solutions. With a passion for clean code, scalable systems, and thoughtful design, I build digital experiences that make a difference.",
  "availability": "Open to entry-level roles & internships",
  "roles": [
    "Java Backend Developer",
    "Java Full Stack Developer",
    "SDE Intern"
  ],
  "coreStack": [
    "Java",
    "Spring Boot",
    "REST APIs",
    "SQL",
    "React"
  ]
};

export const projects = [
  {
    "id": "trackmyfin",
    "title": "TrackMyFin",
    "category": "Full-Stack Finance",
    "description": "TrackMyFin is an AI-powered personal finance management application designed to help users track income, manage expenses, set monthly budgets, and visualize financial trends through interactive dashboards. Built using Spring Boot, React.js, TypeScript, and MySQL, it features secure JWT authentication, RESTful APIs, category-wise expense analysis, and PDF/Excel report exports. Integrated with Gemini AI, it provides intelligent budget recommendations, unusual transaction alerts, and OCR-based receipt scanning to support smarter financial decisions.",
    "stack": [
      "Spring Boot",
      "React",
      "TypeScript",
      "MySQL",
      "JWT"
    ],
    "features": [
      "JWT authentication",
      "Income & expense tracking",
      "Monthly budgets",
      "Dashboard reports"
    ],
    "screenshot": "/trackmyfin.png",
    "liveUrl": "",
    "sourceUrl": "",
    "contributions": [
      "Implemented JWT authentication and income and expense workflows.",
      "Built budget tracking and dashboard reports with React and TypeScript."
    ]
  },
  {
    "id": "journalapp",
    "title": "JournalApp",
    "category": "Backend & MongoDB",
    "description": "A Spring Boot journal application with MongoDB persistence, Redis, and Kafka, packaged with Docker and deployed to a local Kubernetes cluster.",
    "stack": [
      "Java",
      "Spring Boot",
      "MongoDB",
      "Redis",
      "Kafka",
      "Docker",
      "Kubernetes"
    ],
    "features": [
      "Journal entries",
      "MongoDB persistence",
      "Docker packaging",
      "Local Kubernetes deployment"
    ],
    "screenshot": "",
    "liveUrl": "",
    "sourceUrl": "",
    "contributions": [
      "Built the journal service with Spring Boot and MongoDB, integrating Redis and Kafka.",
      "Packaged the application with Docker and deployed it to a local Kubernetes cluster."
    ]
  },
  {
    "id": "student-api",
    "title": "Student API",
    "category": "Backend REST API",
    "description": "A Spring Boot REST API for student records, input validation, and relational database persistence.",
    "stack": [
      "Java",
      "Spring Boot",
      "PostgreSQL",
      "Docker"
    ],
    "features": [
      "CRUD endpoints",
      "Schema validation",
      "Dockerized setup"
    ],
    "screenshot": "",
    "liveUrl": "",
    "sourceUrl": ""
  },
  {
    "id": "techmart",
    "title": "TechMart",
    "category": "Full-Stack E-Commerce",
    "description": "A full-stack electronics e-commerce platform featuring role-based dashboards, secure authentication, product and order management, real-time GPS delivery tracking, and event-driven notifications. Built with React.js, Golang, PostgreSQL, Redis, Kafka, MongoDB, MinIO, and Docker.",
    "stack": [
      "React",
      "Golang",
      "PostgreSQL",
      "Redis",
      "Kafka",
      "MongoDB",
      "MinIO",
      "Docker"
    ],
    "features": [
      "Customer, admin & delivery portals",
      "Product browsing & cart",
      "Order tracking & status updates",
      "Catalog management",
      "Kafka order notifications",
      "Redis caching",
      "MinIO image storage"
    ],
    "screenshot": "/techmart.png",
    "liveUrl": "",
    "sourceUrl": "",
    "contributions": [
      "Built customer, admin, and delivery portals with order tracking and status updates.",
      "Integrated Kafka notifications, Redis caching, and MinIO product image storage.",
      "Added English and Hindi localization."
    ]
  }
];

export const featuredProjectIds = [
  "techmart",
  "trackmyfin",
  "journalapp"
];

export const education = {
  "degree": "B.Tech in Computer Science and Engineering",
  "institution": "Axis Institute of Technology and Management, Kanpur",
  "period": "2022–2026",
  "cgpa": "8.32",
  "training": "Java Full Stack Development",
  "provider": "JSpiders",
  "trainingPeriod": "March–September 2025",
  "trainingDescription": "Project-based training in Java full-stack development."
};

export const skillGroups = [
  {
    "title": "Backend",
    "items": [
      "Java",
      "Spring Boot",
      "REST APIs",
      "SQL",
      "Go",
      "Kafka"
    ]
  },
  {
    "title": "Frontend",
    "items": [
      "React",
      "TypeScript",
      "JavaScript",
      "Redux",
      "Bootstrap",
      "Tailwind CSS"
    ]
  },
  {
    "title": "Databases",
    "items": [
      "MySQL",
      "PostgreSQL",
      "MongoDB",
      "Redis"
    ]
  },
  {
    "title": "DevOps",
    "items": [
      "Docker",
      "Kubernetes",
      "Git",
      "Maven",
      "MinIO"
    ]
  }
];

export const technicalFocus = [
  {
    id: 'backend',
    area: 'Backend Development',
    summary: 'REST APIs, domain validation, and relational or document persistence.',
    technologies: ['Java', 'Spring Boot', 'REST APIs', 'MySQL', 'PostgreSQL', 'MongoDB'],
    projectId: 'student-api',
    projectTitle: 'Student API',
  },
  {
    id: 'fullstack',
    area: 'Full-Stack Development',
    summary: 'End-to-end web applications pairing Spring Boot services with React.',
    technologies: ['React', 'JavaScript', 'TypeScript', 'JWT', 'Tailwind CSS'],
    projectId: 'trackmyfin',
    projectTitle: 'TrackMyFin',
  },
  {
    id: 'deployment',
    area: 'Deployment',
    summary: 'Reproducible builds, containerization, and service orchestration.',
    technologies: ['Docker', 'Kubernetes', 'Git', 'Maven'],
    projectId: 'journalapp',
    projectTitle: 'JournalApp',
  },
];

export function safeUrl(value) {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (/^\/(?!\/)/.test(url) && !/[\\\s]/.test(url)) return url;
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '';
  } catch {
    return '';
  }
}
