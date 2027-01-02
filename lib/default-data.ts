import type { PortfolioData } from "./types";

export const defaultPortfolioData: PortfolioData = {
  settings: {
    brandName: "NEXUS.SPACE",
    heroBadgeText: "SOFTWARE ENGINEER",
    telemetryCode: "NX-01",
    seoTitle: "Bhaskar Bisht — Creative Full-Stack Engineer | NEXUS.SPACE",
    seoDescription:
      "Interactive cosmic portfolio showcasing full-stack engineering, creative web experiences, global client work, and live orbital telemetry.",
    visitorCount: 2974,
    spaceFx: {
      milkyWayEnabled: true,
      milkyWaySpeed: 1.0,
      starfallEnabled: true,
      blackHoleCount: 3,
      blackHoleGravity: 1.25,
      auroraEnabled: true,
      auroraIntensity: 1.2,
      liveWeatherEnabled: true,
      hudGridEnabled: true,
      graffitiEasterEggsEnabled: true,
    },
  },
  profile: {
    fullName: "Bhaskar Bisht",
    displayLine1: "BHASKAR",
    displayLine2: "BISHT",
    role: "creative full-stack engineer",
    subRole: "interactive web & system architect.",
    shortBio:
      "I engineer high-craft web applications, immersive 3D interfaces, and resilient full-stack platforms for ambitious teams across the globe.",
    longBio:
      "From interactive WebGL experiences to scalable distributed backends, I love building digital products that feel alive. I blend aerospace-grade engineering precision with expressive visual storytelling—turning complex workflows into effortless, memorable experiences for clients worldwide.",
    location: "New Delhi, India",
    email: "hello@nexus-space.dev",
    avatarUrl:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=600&q=80",
    resumeUrl: "#",
    yearsExperience: "4+",
    projectsDelivered: "28+",
    countriesServed: "9",
    available: true,
    availabilityText: "Open to global freelance & full-time roles",
    mascotName: "MINICOM-9",
    mascotMessages: [
      "Hey traveler! Click anywhere in space to launch a shooting star.",
      "Psst... click near a spinning Black Hole to watch gravity bend your star!",
      "Scroll to the 3D Earth below — those clouds, snow & auroras are live!",
      "Every single word, project & setting here is editable in /admin.",
    ],
    socials: {
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      twitter: "https://x.com",
      dribbble: "https://dribbble.com",
      instagram: "https://instagram.com",
    },
    capabilities: [
      {
        id: "cap-1",
        title: "Full-Stack Product Engineering",
        description:
          "End-to-end Next.js, TypeScript, and cloud-native web applications architected for speed, security, and maintainability.",
        icon: "Layers",
        accentColor: "#ff4d5a",
      },
      {
        id: "cap-2",
        title: "Interactive 3D & Creative UI",
        description:
          "Custom WebGL / Three.js scenes, real-time shaders, physics-driven micro-interactions, and editorial motion design.",
        icon: "Sparkles",
        accentColor: "#00e5ff",
      },
      {
        id: "cap-3",
        title: "Real-Time Data & Telemetry",
        description:
          "Live API pipelines, WebSockets, geospatial visualizations, and mission-critical dashboards with sub-second updates.",
        icon: "Orbit",
        accentColor: "#00f5a0",
      },
      {
        id: "cap-4",
        title: "Design Systems & Admin CMS",
        description:
          "100% dynamic content architectures, component libraries, and intuitive admin workspaces tailored to client workflows.",
        icon: "Cpu",
        accentColor: "#ff9ef5",
      },
    ],
  },
  projects: [
    {
      id: "proj-1",
      slug: "aether-orbital-telemetry",
      title: "Aether Orbital Telemetry",
      tagline: "Real-time satellite debris tracking & climate visualization suite",
      summary:
        "A WebGL-powered mission control platform tracking low-earth orbit satellites, live atmospheric weather overlays, and collision alerts.",
      overview:
        "Built for an aerospace analytics startup in London, Aether Orbital Telemetry transforms millions of raw TLE coordinate points and meteorological feeds into an intuitive 3D globe interface used by operations engineers daily.",
      challenge:
        "Rendering 12,000+ live orbital paths alongside real-time weather layers at 60 FPS in standard browsers without draining client GPU memory.",
      solution:
        "Engineered instanced Three.js geometry buffers, custom GLSL atmospheric/aurora shaders, and an edge-cached telemetry proxy that streams delta updates every 15 seconds.",
      outcome:
        "Reduced analyst anomaly-detection time by 47% and achieved a consistent 60 FPS across desktop and tablet devices.",
      category: "3D & Aerospace",
      role: "Lead Full-Stack & WebGL Engineer",
      status: "Live",
      startDate: "2025-02",
      endDate: "2025-09",
      clientName: "Aether Aerospace Labs",
      clientCity: "London",
      clientCountry: "United Kingdom",
      clientLat: 51.5074,
      clientLng: -0.1278,
      clientIndustry: "Aerospace & Climate Tech",
      coverImage:
        "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80",
      images: [
        {
          url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80",
          caption: "Global orbital telemetry deck with real-time satellite vectors",
        },
        {
          url: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1400&q=80",
          caption: "Atmospheric cloud density and polar aurora monitoring view",
        },
        {
          url: "https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?auto=format&fit=crop&w=1400&q=80",
          caption: "Deep-space alert feed and trajectory simulation inspector",
        },
      ],
      techStack: ["Next.js", "TypeScript", "Three.js", "GLSL", "Tailwind CSS", "WebSockets"],
      liveUrl: "https://example.com/aether",
      repoUrl: "https://github.com/example/aether",
      featured: true,
      order: 1,
    },
    {
      id: "proj-2",
      slug: "nordic-pulse-grid",
      title: "Nordic Pulse Energy Grid",
      tagline: "Renewable wind & hydro grid forecasting dashboard for Scandinavia",
      summary:
        "High-density operational dashboard monitoring Arctic wind farms, snow-load forecasts, and real-time grid balancing across Norway and Iceland.",
      overview:
        "Nordic Pulse Energy needed a unified command interface combining live meteorological snow/wind telemetry with automated turbine scheduling across 40+ remote sites.",
      challenge:
        "Legacy SCADA tools were slow, desktop-only, and couldn't correlate sudden Arctic snowfall with immediate megawatt output drops.",
      solution:
        "Designed a dark-mode telemetry UI with live weather-fused forecasting charts, interactive region maps, and role-based incident management.",
      outcome:
        "Deployed to 180+ grid operators, cutting weather-related dispatch delays by 33% during peak winter storms.",
      category: "SaaS & Data",
      role: "Senior Frontend Architect",
      status: "Completed",
      startDate: "2024-06",
      endDate: "2025-01",
      clientName: "Nordic Pulse AS",
      clientCity: "Oslo",
      clientCountry: "Norway",
      clientLat: 59.9139,
      clientLng: 10.7522,
      clientIndustry: "Clean Energy & Infrastructure",
      coverImage:
        "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1400&q=80",
      images: [
        {
          url: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1400&q=80",
          caption: "Arctic telemetry station monitor under Aurora Borealis conditions",
        },
        {
          url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
          caption: "Real-time megawatt output and snow-load prediction graphs",
        },
      ],
      techStack: ["React", "Next.js", "TypeScript", "PostgreSQL", "Recharts", "Redis"],
      liveUrl: "https://example.com/nordic-pulse",
      repoUrl: "https://github.com/example/nordic-pulse",
      featured: true,
      order: 2,
    },
    {
      id: "proj-3",
      slug: "kuro-creative-studio-cms",
      title: "Kuro Creative Commerce",
      tagline: "Headless editorial storefront & bespoke visual CMS for Tokyo studio",
      summary:
        "An ultra-fast, motion-rich digital flagship and custom headless admin studio for an independent Tokyo streetwear & industrial design collective.",
      overview:
        "Kuro Studio wanted a digital flagship that broke away from cookie-cutter e-commerce templates—combining brutalist editorial typography with instant page transitions and complete content autonomy.",
      challenge:
        "Balancing heavy high-resolution lookbook imagery and smooth kinetic animations while maintaining 98+ Lighthouse mobile performance.",
      solution:
        "Built on Next.js App Router with streaming SSR, optimized image pipelines, and a custom drag-and-drop visual block editor inside their private admin panel.",
      outcome:
        "Increased mobile conversion rate by 2.4x within 60 days of launch and featured in top design showcases.",
      category: "Creative Web",
      role: "Full-Stack Creative Developer",
      status: "Live",
      startDate: "2024-01",
      endDate: "2024-05",
      clientName: "Kuro Design Collective",
      clientCity: "Tokyo",
      clientCountry: "Japan",
      clientLat: 35.6762,
      clientLng: 139.6503,
      clientIndustry: "Fashion & Industrial Design",
      coverImage:
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80",
      images: [
        {
          url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80",
          caption: "Interactive lookbook experience with retro-futuristic HUD framing",
        },
        {
          url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80",
          caption: "Custom headless CMS layout composer for seasonal drops",
        },
      ],
      techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Prisma", "Cloudflare R2"],
      liveUrl: "https://example.com/kuro",
      repoUrl: "https://github.com/example/kuro",
      featured: true,
      order: 3,
    },
    {
      id: "proj-4",
      slug: "velox-ai-workflow-engine",
      title: "Velox AI Workflow Studio",
      tagline: "Visual multi-agent orchestration canvas for enterprise engineering teams",
      summary:
        "Node-based browser studio allowing product teams to wire, test, and observe autonomous AI pipelines with real-time execution traces.",
      overview:
        "Partnered with a San Francisco AI infrastructure startup to build their flagship visual workflow builder, trace debugger, and team governance portal.",
      challenge:
        "Complex directed graphs with 100+ nodes caused severe DOM lag and made live streaming token outputs difficult to inspect.",
      solution:
        "Implemented virtualized canvas rendering, optimistic state updates, and a split-pane live telemetry drawer for inspecting every node's latency and payloads.",
      outcome:
        "Adopted by 45+ enterprise engineering teams and helped the client close their Series A round.",
      category: "AI & DevTools",
      role: "Founding Frontend Engineer (Contract)",
      status: "Ongoing",
      startDate: "2025-10",
      endDate: "Present",
      clientName: "Velox Systems Inc.",
      clientCity: "San Francisco",
      clientCountry: "United States",
      clientLat: 37.7749,
      clientLng: -122.4194,
      clientIndustry: "AI Infrastructure",
      coverImage:
        "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1400&q=80",
      images: [
        {
          url: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1400&q=80",
          caption: "Visual multi-agent node graph with live streaming traces",
        },
        {
          url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80",
          caption: "Execution telemetry inspector and latency flamegraph",
        },
      ],
      techStack: ["Next.js 16", "React 19", "TypeScript", "Node.js", "GraphQL", "Docker"],
      liveUrl: "https://example.com/velox",
      repoUrl: "https://github.com/example/velox",
      featured: true,
      order: 4,
    },
  ],
  experiences: [
    {
      id: "exp-1",
      company: "OrbitCraft Digital",
      role: "Senior Full-Stack & Creative Engineer",
      employmentType: "Full-Time",
      location: "Remote (London / India)",
      startDate: "2024-04",
      endDate: "Present",
      current: true,
      summary:
        "Leading architecture and interactive frontend engineering for international SaaS, climate-tech, and WebGL flagship products.",
      highlights: [
        "Architected a reusable Next.js + Three.js interactive platform framework used across 8 client launches.",
        "Improved Core Web Vitals (LCP < 1.1s, INP < 80ms) across high-traffic customer portals.",
        "Mentored 4 engineers on TypeScript design systems, shader optimization, and CI/CD automation.",
      ],
      techStack: ["Next.js", "React", "TypeScript", "Three.js", "PostgreSQL", "AWS"],
      logoInitials: "OC",
      accentColor: "#ff4d5a",
      order: 1,
    },
    {
      id: "exp-2",
      company: "Hyperion Cloud Labs",
      role: "Full-Stack Developer",
      employmentType: "Full-Time",
      location: "Bengaluru, India",
      startDate: "2022-07",
      endDate: "2024-03",
      current: false,
      summary:
        "Built real-time analytics dashboards, multi-tenant admin panels, and REST/GraphQL microservices for B2B cloud products.",
      highlights: [
        "Designed and shipped a dynamic role-based Admin CMS reducing client content publishing time by 60%.",
        "Built live WebSocket notification and telemetry pipelines handling 50k+ concurrent events.",
        "Collaborated closely with product designers to ship an accessible dark-mode UI component library.",
      ],
      techStack: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "Redis"],
      logoInitials: "HC",
      accentColor: "#00e5ff",
      order: 2,
    },
    {
      id: "exp-3",
      company: "Independent Studio",
      role: "Freelance Web Developer & UI Engineer",
      employmentType: "Freelance",
      location: "Global (Remote)",
      startDate: "2021-01",
      endDate: "2022-06",
      current: false,
      summary:
        "Partnered with startups and creative studios across Europe, Japan, and North America to deliver custom portfolios, web apps, and interactive launches.",
      highlights: [
        "Delivered 14+ production websites and custom dashboards with 100% client satisfaction.",
        "Specialized in motion-rich landing pages, custom CMS integrations, and responsive engineering.",
      ],
      techStack: ["React", "Next.js", "Tailwind CSS", "GSAP", "Node.js"],
      logoInitials: "IS",
      accentColor: "#00f5a0",
      order: 3,
    },
  ],
  education: [
    {
      id: "edu-1",
      slug: "btech-computer-science-engineering",
      degree: "Bachelor of Technology (B.Tech)",
      fieldOfStudy: "Computer Science & Engineering",
      institution: "National Institute of Technology",
      location: "Uttarakhand, India",
      startDate: "2018-08",
      endDate: "2022-05",
      grade: "8.9 / 10 CGPA (First Class with Distinction)",
      summary:
        "Focused on distributed systems, computer graphics, web engineering, and human-computer interaction.",
      overview:
        "Completed a comprehensive four-year undergraduate engineering program with deep emphasis on algorithms, operating systems, interactive computer graphics, and scalable full-stack software architecture.",
      coursework: [
        "Data Structures & Algorithms",
        "Computer Graphics & Shaders",
        "Distributed Systems",
        "Database Management Systems",
        "Operating Systems",
        "Computer Networks",
        "Human-Computer Interaction",
        "Cloud Computing",
      ],
      academicProjects: [
        {
          title: "Real-Time Orbital Debris Visualizer",
          description:
            "Final year capstone project simulating satellite trajectories and gravitational capture mechanics in WebGL.",
        },
        {
          title: "Distributed Collaborative Code Editor",
          description:
            "CRDT-based multiplayer browser IDE supporting real-time cursor presence and conflict-free syncing.",
        },
      ],
      achievements: [
        "1st Place — National Inter-College Full-Stack Hackathon (2021)",
        "Lead Organizer — Campus Web & Creative Coding Society (350+ members)",
        "Dean's Merit List for 6 consecutive semesters",
      ],
      certificates: [
        {
          title: "B.Tech Degree Honors — Computer Science",
          issuer: "National Institute of Technology",
          date: "2022-05",
          url: "#",
        },
        {
          title: "Best Capstone Innovation Award",
          issuer: "Department of CSE",
          date: "2022-04",
          url: "#",
        },
      ],
      images: [
        {
          url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
          caption: "Graduation convocation and engineering showcase",
        },
        {
          url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80",
          caption: "Capstone project demonstration lab",
        },
      ],
      order: 1,
    },
    {
      id: "edu-2",
      slug: "advanced-webgl-creative-computing",
      degree: "Professional Specialization",
      fieldOfStudy: "Interactive 3D Graphics, GLSL Shaders & System Design",
      institution: "Three.js Journey & Cloud Architecture Fellowship",
      location: "Online / Global Cohort",
      startDate: "2023-02",
      endDate: "2023-11",
      grade: "Top 5% Cohort Distinction",
      summary:
        "Intensive hands-on specialization in real-time WebGL shaders, physics simulations, and high-availability cloud architectures.",
      overview:
        "Mastered production Three.js rendering pipelines, custom GLSL vertex/fragment shaders (auroras, volumetric atmospheres, particle physics), and modern serverless edge architectures.",
      coursework: [
        "GLSL Fragment & Vertex Shaders",
        "Physically Based Rendering (PBR)",
        "GPU Particle Physics & Post-Processing",
        "Edge Caching & High-Throughput APIs",
      ],
      academicProjects: [
        {
          title: "Procedural Black Hole & Gravitational Lensing Shader",
          description:
            "Custom ray-marched accretion disk and interactive particle capture demo running at 60 FPS.",
        },
      ],
      achievements: [
        "Featured Showcase Project in Global Cohort Demo Day",
        "Published open-source shader utilities with 400+ stars",
      ],
      certificates: [
        {
          title: "Certified Creative WebGL Developer",
          issuer: "Three.js Journey",
          date: "2023-11",
          url: "#",
        },
      ],
      images: [
        {
          url: "https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?auto=format&fit=crop&w=1200&q=80",
          caption: "Shader laboratory and real-time GPU profiling",
        },
      ],
      order: 2,
    },
  ],
  skills: [
    {
      id: "skill-cat-1",
      name: "Frontend & Creative Web",
      accentColor: "#ff4d5a",
      order: 1,
      skills: [
        { name: "Next.js 16 / React 19", level: 96 },
        { name: "TypeScript", level: 95 },
        { name: "Tailwind CSS v4", level: 96 },
        { name: "Three.js / WebGL / GLSL", level: 88 },
        { name: "Canvas 2D & Physics FX", level: 92 },
      ],
    },
    {
      id: "skill-cat-2",
      name: "Backend & Data Systems",
      accentColor: "#00e5ff",
      order: 2,
      skills: [
        { name: "Node.js / REST & GraphQL", level: 92 },
        { name: "PostgreSQL / Prisma", level: 89 },
        { name: "Redis & Real-Time Streams", level: 85 },
        { name: "MongoDB", level: 86 },
        { name: "Auth & Security", level: 88 },
      ],
    },
    {
      id: "skill-cat-3",
      name: "Cloud, DevOps & Craft",
      accentColor: "#00f5a0",
      order: 3,
      skills: [
        { name: "Docker & CI/CD", level: 84 },
        { name: "AWS / Vercel / Edge", level: 88 },
        { name: "UI/UX & Design Systems", level: 91 },
        { name: "Performance Optimization", level: 93 },
        { name: "Git & Architecture", level: 94 },
      ],
    },
  ],
  messages: [
    {
      id: "msg-1",
      name: "Elena Vance",
      email: "elena@aether-labs.co.uk",
      subject: "Phase 2 Orbital Dashboard Collaboration",
      message:
        "Hey Bhaskar! Loved the real-time weather globe prototype. Would love to discuss kicking off Phase 2 for our European satellite telemetry suite next month.",
      createdAt: "2026-12-25T10:15:00.000Z",
      read: false,
    },
    {
      id: "msg-2",
      name: "Kenji Sato",
      email: "kenji@kuro-collective.jp",
      subject: "Quick hello from Tokyo",
      message:
        "Just wanted to say the new CMS has saved our editorial team hours every week. Reaching out soon for our Autumn interactive campaign!",
      createdAt: "2026-12-22T14:40:00.000Z",
      read: true,
    },
  ],
  media: [
    {
      id: "med-1",
      name: "Aether Orbital Hero",
      url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80",
      type: "image",
      createdAt: "2026-12-20T09:00:00.000Z",
    },
    {
      id: "med-2",
      name: "Arctic Aurora Station",
      url: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1400&q=80",
      type: "image",
      createdAt: "2026-12-21T11:30:00.000Z",
    },
    {
      id: "med-3",
      name: "Kuro Creative Lookbook",
      url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80",
      type: "image",
      createdAt: "2026-12-23T16:10:00.000Z",
    },
  ],
};
