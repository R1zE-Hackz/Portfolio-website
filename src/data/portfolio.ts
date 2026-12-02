export type MockupKind = 'projgeo-vision' | 'amr-logistics' | 'esp32-dj' | 'eyantra-ros';
export type ProjectCategory = 'Vision & AI' | 'Robotics & PLC' | 'Embedded';

export interface ProjectMedia {
  type: 'image' | 'video';
  src: string;
  alt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  role: string;
  category: ProjectCategory;
  summary: string;
  description: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  architecture?: string[];
  challenge?: string;
  solution?: string;
  tech: string[];
  liveUrl?: string;
  githubUrl?: string;
  media?: ProjectMedia;
  gallery?: ProjectMedia[];
  mockup: MockupKind;
  featuredSpan?: 'wide' | 'standard';
}

export interface AdditionalBuild {
  id: string;
  title: string;
  category: string;
  summary: string;
  description?: string;
  highlights?: string[];
  metrics?: { label: string; value: string }[];
  media?: ProjectMedia;
  gallery?: ProjectMedia[];
  tech: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  period: string;
  credential: string;
  image?: string;
  imageAlt?: string;
}

export interface CommunityItem {
  id: string;
  org: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  image?: string;
  imageAlt?: string;
}

export interface SkillGroup {
  category: string;
  description: string;
  items: { name: string; note: string }[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  tags: string[];
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
  icon: 'github' | 'linkedin' | 'twitter';
}

export const PORTFOLIO_DATA = {
  profile: {
    name: 'arnav vadhera',
    monogram: 'av',
    role: 'Robotics & Automation Engineer',
    subtitle: 'Embedded Systems, Computer Vision & Industrial Automation',
    location: 'New Delhi / Pune, India',
    availability: 'Open to Robotics, Automation & Embedded roles',
    bio: 'B.Tech Robotics & Automation engineer building computer vision pipelines, autonomous multi-robot fleets, PLC supervisory logic, and real-time embedded hardware.',
    email: 'vadhera.arnav@gmail.com',
    phone: '+91 9250008074',
    resumeUrl: '/resume.pdf',
  },
  nav: [
    { label: 'Work', href: '#work' },
    { label: 'About', href: '#about' },
    { label: 'Experience', href: '#experience' },
    { label: 'Contact', href: '#contact' },
  ],
  projects: [
    {
      id: 'geometric-consistency-ai',
      title: 'Geometric Consistency Analysis (projgeo)',
      year: '2026',
      role: 'Computer Vision & Research',
      category: 'Vision & AI',
      summary:
        'Single-image pinhole projective geometry pipeline detecting synthetic AI imagery via vanishing-point, focal, and shadow consistency.',
      description:
        'Built the modular Python package projgeo (backed by 25 automated tests) to verify whether an image obeys single-camera pinhole geometry. Combines OpenCV LSD line detection, sequential RANSAC vanishing-point estimation with weighted angular least-squares refinement, Atlanta focal consistency, an evidence-only applicability rule, and a linear-programming shadow-consistency solver.',
      highlights: [
        'Benchmarked SD 1.5, SDXL, Google Gemini, and ChatGPT against York Urban & Wikimedia Commons photographs, reaching up to 0.916 AUC (0.835 overall) from geometric residuals alone.',
        'Deployed an interactive Streamlit inspection app backed by a Platt-calibrated Random Forest over 10 geometric residuals (0.80 cross-validated AUC across 625 admitted images).',
        'Verified core projective geometry estimators and applicability constraints with 25 automated unit tests.',
      ],
      metrics: [
        { label: 'Peak AUC', value: '0.916' },
        { label: 'CV AUC (625 img)', value: '0.80' },
        { label: 'Test Suite', value: '25 tests' },
      ],
      // TODO: customize architecture & case study details
      architecture: [
        'OpenCV LSD line segment extraction -> angular histogram filtering',
        'Sequential RANSAC vanishing-point solver with weighted least-squares refinement',
        'Atlanta focal-length consistency + linear-programming shadow verification',
        'Platt-calibrated Random Forest classifier served via Streamlit',
      ],
      challenge:
        'Unconstrained real-world photos frequently lack clean Manhattan-world orthogonal edges, causing naive vanishing-point estimators to hallucinate false geometric failures.',
      solution:
        'Introduced an evidence-only applicability rule that gates images lacking sufficient line-support evidence before scoring, stabilizing cross-validated AUC at 0.80 across 625 admitted images.',
      tech: ['Python', 'OpenCV', 'Streamlit', 'RANSAC', 'Linear Programming'],
      mockup: 'projgeo-vision',
      featuredSpan: 'wide',
    },
    {
      id: 'hospital-logistics-amr',
      title: 'Autonomous Hospital Logistics Simulation',
      year: '2026',
      role: 'Systems & Fleet Architect',
      category: 'Robotics & PLC',
      summary:
        '6-AMR hospital delivery fleet combining Webots Pure Pursuit navigation with PLC supervisory control and Modbus TCP communication.',
      description:
        'Architected an end-to-end 6-Autonomous Mobile Robot (AMR) hospital delivery simulation linking physics-based robot navigation in Webots with industrial PLC supervisory logic, HMI telemetry dashboards, and Modbus TCP fleet communication.',
      highlights: [
        'Implemented Pure Pursuit trajectory tracking and Time-of-Flight (ToF) obstacle avoidance across 6 concurrent hospital delivery robots in Webots.',
        'Engineered deterministic PLC supervisory workflows in Siemens TIA Portal and Mitsubishi GX Works3.',
        'Integrated HMI telemetry monitoring and Modbus TCP communication between the simulated fleet and PLC controllers.',
      ],
      metrics: [
        { label: 'Fleet Size', value: '6 AMRs' },
        { label: 'Protocol', value: 'Modbus TCP' },
        { label: 'Control', value: 'TIA / GX3' },
      ],
      // TODO: customize architecture & case study details
      architecture: [
        'Webots 6-AMR physics world with Pure Pursuit path tracking & ToF obstacle avoidance',
        'Modbus TCP register bridge syncing robot telemetry and mission states',
        'Siemens TIA Portal & Mitsubishi GX Works3 PLC supervisory state machine',
        'HMI operator dashboard for fleet dispatch and fault diagnostics',
      ],
      challenge:
        'Simultaneous corridor crossings among 6 delivery AMRs triggered deadlocks when robots relied solely on local Time-of-Flight obstacle avoidance.',
      solution:
        'Centralized intersection reservation registers inside the PLC supervisory layer over Modbus TCP, allowing deterministic priority handshakes without stalling Pure Pursuit tracking.',
      tech: ['Webots', 'TIA Portal', 'GX Works3', 'Modbus TCP', 'Pure Pursuit'],
      media: {
        type: 'video',
        src: '/media/webots-automation-demo.mp4',
        alt: 'Webots 6-AMR hospital logistics simulation demo',
      },
      mockup: 'amr-logistics',
      featuredSpan: 'standard',
    },
    {
      id: 'embedded-dj-console',
      title: 'Standalone Embedded DAW',
      year: '2025',
      role: 'Embedded & DSP Engineer',
      category: 'Embedded',
      summary:
        'Autonomous ESP32-S3 hardware DAW & DJ deck with 24-bit I2S DAC audio, SH1106 OLED VU meter, and real-time DSP effects.',
      description:
        'Engineered a standalone portable embedded DAW and DJ console powered by an ESP32-S3 microcontroller. Combines low-latency 24-bit I2S audio synthesis, a rotational vinyl-scrubbing jog wheel, a responsive SH1106 OLED interface with live VU metering, and custom real-time audio DSP chains.',
      highlights: [
        'Interfaced a 24-bit I2S DAC for clean audio output alongside a rotational jog wheel encoder for tactile vinyl scrubbing.',
        'Built an SH1106 OLED display driver rendering live VU meters, active deck telemetry, and effect parameters.',
        'Implemented real-time Embedded C++ DSP effects: Slowed + Reverb, Beat Repeat, LPF/HPF filters, Sub-Bass boost, and Tape Stop.',
      ],
      metrics: [
        { label: 'MCU', value: 'ESP32-S3' },
        { label: 'Audio DAC', value: '24-bit I2S' },
        { label: 'DSP FX', value: '6 Modes' },
      ],
      // TODO: customize architecture & case study details
      architecture: [
        'ESP32-S3 dual-core firmware separating DMA I2S audio synthesis from UI polling',
        '24-bit I2S DAC output stage with real-time fixed-point DSP chain',
        'Rotary encoder interrupt handler for tactile vinyl-scrubbing jog control',
        'I2C SH1106 OLED renderer displaying live VU meters and active FX parameters',
      ],
      challenge:
        'Updating the SH1106 OLED over I2C on the same core as audio buffer filling caused audible clicks during rapid jog-wheel scrubbing.',
      solution:
        'Pinned the I2S DMA audio and DSP pipeline to Core 1 while isolating OLED frame flushes and encoder debouncing on Core 0 via lock-free ring buffers.',
      tech: ['ESP32-S3', 'Embedded C++', 'I2S DAC', 'DSP', 'SH1106 OLED'],
      media: {
        type: 'video',
        src: '/media/daw-demo.mp4',
        alt: 'Standalone Embedded DAW hardware demonstration video',
      },
      gallery: [
        { type: 'video', src: '/media/daw-demo.mp4', alt: 'Standalone Embedded DAW demo video' },
        { type: 'image', src: '/media/daw-hardware-1.jpeg', alt: 'Standalone Embedded DAW hardware build view 1' },
        { type: 'image', src: '/media/daw-hardware-2.jpeg', alt: 'Standalone Embedded DAW hardware build view 2' },
      ],
      mockup: 'esp32-dj',
      featuredSpan: 'standard',
    },
    {
      id: 'eyantra-robotics',
      title: 'e-Yantra Robotics & Autonomous Builds',
      year: '2026–27',
      role: 'Robotics & Control Engineer',
      category: 'Robotics & PLC',
      summary:
        'ROS/Gazebo/MuJoCo autonomous workflows with vision-based station detection, omniwheel kinematics, and waypoint tracking.',
      description:
        'Simulated and deployed autonomous robotic workflows for the e-Yantra Robotics Competition (2026–27) using ROS, Gazebo, and MuJoCo, alongside hands-on hardware builds including an ultrasonic vacuum cleaner robot (HAOS, L293D differential drive), a quadcopter CAD platform, and an ESP32 automated spraying system.',
      highlights: [
        'Developed computer vision-based station detection paired with omniwheel inverse kinematics and autonomous waypoint tracking controllers.',
        'Validated multi-environment robot dynamics across ROS, Gazebo, and MuJoCo simulation pipelines.',
        'Extended hardware engineering across Arduino/ESP32 field prototypes and UiPath + Python fleet automation workflows.',
      ],
      metrics: [
        { label: 'Middleware', value: 'ROS' },
        { label: 'Simulators', value: 'Gazebo / MuJoCo' },
        { label: 'Drive', value: 'Omniwheel IK' },
      ],
      // TODO: customize architecture & case study details
      architecture: [
        'ROS topic graph bridging camera perception nodes to velocity controllers',
        'OpenCV station-detection pipeline for autonomous docking alignment',
        'Omniwheel inverse kinematics solver computing per-wheel angular velocities',
        'Closed-loop waypoint tracking validated in Gazebo and MuJoCo',
      ],
      challenge:
        'Wheel slip during sharp heading corrections caused odometry drift between simulated Gazebo runs and physical omniwheel kinematics.',
      solution:
        'Coupled vision-based station markers with closed-loop waypoint error correction inside the inverse kinematics controller to re-anchor pose at every station.',
      tech: ['ROS', 'Gazebo', 'MuJoCo', 'Computer Vision', 'Arduino / ESP32'],
      mockup: 'eyantra-ros',
      featuredSpan: 'wide',
    },
  ] satisfies ProjectItem[],
  additionalBuilds: [
    {
      id: 'fleet-rpa',
      title: 'Automated Fleet Management System',
      category: 'RPA & Analytics',
      summary:
        'Automated multi-fuel fleet tracking, scheduled maintenance reminders, and financial reporting workflows.',
      description:
        'End-to-end fleet operations automation combining UiPath RPA bots, Python data analytics, and structured Excel reporting to track multi-fuel consumption, schedule preventive maintenance, and generate financial summaries.',
      highlights: [
        'Automated multi-fuel consumption logging and anomaly flagging across fleet records.',
        'Configured scheduled maintenance reminder pipelines and automated financial reporting.',
        'Integrated UiPath RPA workflows with Python analytics scripts and Excel dashboards.',
      ],
      metrics: [
        { label: 'Automation', value: 'UiPath RPA' },
        { label: 'Analytics', value: 'Python' },
        { label: 'Reporting', value: 'Excel' },
      ],
      media: {
        type: 'video',
        src: '/media/smart-fleet-sal-demo.mp4',
        alt: 'Automated Fleet Management System demonstration video',
      },
      tech: ['UiPath RPA', 'Python', 'Excel'],
    },
    {
      id: 'ultrasonic-vacuum',
      title: 'Autonomous Ultrasonic Vacuum Robot',
      category: 'Hardware Build',
      summary:
        'Differential-drive autonomous floor cleaner using ultrasonic obstacle sensing and L293D motor control.',
      description:
        'Designed and fabricated an autonomous ultrasonic floor-cleaning robot integrating Home Assistant OS (HAOS) telemetry, ultrasonic distance sensing for real-time obstacle avoidance, and an L293D H-bridge differential drive chassis.',
      highlights: [
        'Assembled a compact differential-drive hardware chassis driven by an L293D motor driver.',
        'Integrated ultrasonic rangefinding for autonomous wall-following and collision avoidance.',
        'Connected status and telemetry to Home Assistant OS (HAOS) for remote monitoring.',
      ],
      metrics: [
        { label: 'Drive', value: 'L293D Diff' },
        { label: 'Sensing', value: 'Ultrasonic' },
        { label: 'Platform', value: 'HAOS' },
      ],
      media: {
        type: 'image',
        src: '/media/vacuum-robot-1.jpeg',
        alt: 'Autonomous ultrasonic vacuum robot hardware build',
      },
      gallery: [
        { type: 'image', src: '/media/vacuum-robot-1.jpeg', alt: 'Autonomous ultrasonic vacuum robot front view' },
        { type: 'image', src: '/media/vacuum-robot-2.jpeg', alt: 'Autonomous ultrasonic vacuum robot chassis view' },
      ],
      tech: ['Arduino', 'HAOS', 'L293D'],
    },
    {
      id: 'quadcopter-cad',
      title: 'Quadcopter CAD Platform',
      category: 'Mechanical CAD',
      summary:
        'Structural airframe CAD assembly and propulsion layout documented with full engineering technical report.',
      description:
        'Complete mechanical CAD design of a custom quadcopter airframe, including main structural chassis, protective propeller guards, and rotor blade geometry, documented with an engineering technical report.',
      highlights: [
        'Modeled lightweight structural frame geometry optimized for component mounting and rigidity.',
        'Designed dedicated propeller guard rings and custom rotor profiles for safe indoor testing.',
        'Produced full assembly renders and engineering documentation covering tolerances and assembly.',
      ],
      metrics: [
        { label: 'Views', value: '4 Renders' },
        { label: 'Focus', value: 'Airframe CAD' },
        { label: 'Deliverable', value: 'Tech Report' },
      ],
      media: {
        type: 'image',
        src: '/media/quadcopter-render.png',
        alt: 'Quadcopter full CAD assembly render',
      },
      gallery: [
        { type: 'image', src: '/media/quadcopter-render.png', alt: 'Full quadcopter CAD assembly render' },
        { type: 'image', src: '/media/quadcopter-frame.png', alt: 'Quadcopter structural frame CAD' },
        { type: 'image', src: '/media/quadcopter-guard.png', alt: 'Propeller guard CAD component' },
        { type: 'image', src: '/media/quadcopter-propeller.png', alt: 'Rotor propeller CAD model' },
      ],
      tech: ['3D CAD', 'Aeromechanics'],
    },
    {
      id: 'esp32-sprayer',
      title: 'Automated Insecticide Spraying System',
      category: 'Hackathon Prototype',
      summary:
        'ESP32-controlled automated agricultural spraying unit engineered during a collegiate hardware hackathon.',
      description:
        'Engineered an ESP32-based automated agricultural insecticide spraying prototype during a college hackathon, combining microcontroller actuation control with targeted spray delivery.',
      highlights: [
        'Implemented ESP32 microcontroller logic for automated pump and nozzle actuation.',
        'Designed a portable agricultural spraying prototype built for rapid hackathon demonstration.',
        'Integrated wireless status control and modular hardware wiring for field servicing.',
      ],
      metrics: [
        { label: 'Controller', value: 'ESP32' },
        { label: 'Control', value: 'Automated' },
        { label: 'Event', value: 'Hackathon' },
      ],
      media: {
        type: 'image',
        src: '/media/insecticide-sprayer.png',
        alt: 'ESP32 automated insecticide spraying system prototype',
      },
      tech: ['ESP32', 'Embedded C++', 'Actuation'],
    },
  ] satisfies AdditionalBuild[],
  certifications: [
    {
      id: 'nptel-ev',
      title: 'Electric Vehicle: Its Components, Charging Infrastructure and Grid Integration Solution',
      issuer: 'NPTEL Online Certification · IIT Roorkee',
      period: 'Jul – Oct 2026',
      credential: 'Elite Certification — Consolidated Score: 80% (12-week course, 4 credits)',
      image: '/media/nptel-certificate.png',
      imageAlt: 'NPTEL Elite Certification from IIT Roorkee',
    },
  ] satisfies CertificationItem[],
  community: [
    {
      id: 'varsity-club',
      org: 'Varsity Club',
      role: 'Active Member',
      period: 'Aug 2024 – Present',
      location: 'SIT Pune',
      summary: 'Active student member at Symbiosis Institute of Technology (SIT), Pune.',
    },
    {
      id: 'animal-angels',
      org: 'Animal Angels Foundation',
      role: 'Service Learning · Active Volunteer & Data Support Officer',
      period: 'Service Learning',
      location: 'Pune, India',
      summary:
        'Partnered through Service Learning to support operational workflows via structured community engagement and data acquisition programs.',
      image: '/media/animal-angels-certificate.jpeg',
      imageAlt: 'Animal Angels Foundation Service Learning certificate',
    },
  ] as CommunityItem[],
  about: {
    heading: 'Bridging physical mechanisms, control logic, and applied AI.',
    paragraphs: [
      'I am pursuing a B.Tech in Robotics and Automation at Symbiosis Institute of Technology (SIT), Pune (CGPA 8.2), with a Minor Specialization in Automobile Engineering with Hybrid and Autonomous Technology.',
      'My work spans the full hardware-software stack: from designing high-precision robot grippers and Z-axis CAD assemblies for ABU Robocon, to programming Siemens/Mitsubishi PLCs, simulating Modbus TCP AMR fleets, and building computer vision diagnostics in Python and OpenCV.',
      'Outside the robotics lab, I hold an IIT Roorkee NPTEL Elite Certification (80%) in Electric Vehicles & Grid Integration, participate in the SIT Varsity Club, and volunteer as a Data Support Officer with the Animal Angels Foundation.',
    ],
    stats: [
      { label: 'SIT CGPA', value: '8.2' },
      { label: 'NPTEL EV Score', value: '80%' },
      { label: 'Domains', value: 'ROS · PLC · CV' },
    ],
  },
  skills: [
    {
      category: 'Programming, AI & Vision',
      description: 'Applied computer vision, mathematical modeling, and scripting',
      items: [
        { name: 'Python & OpenCV', note: 'Vision & projgeo pipelines' },
        { name: 'MATLAB & Simulink', note: 'Control & system modeling' },
        { name: 'Deep Learning & CV', note: 'Object recognition & eval' },
        { name: 'C / C++', note: 'Embedded & real-time logic' },
        { name: 'JavaScript, HTML/CSS', note: 'Web interfaces & tooling' },
        { name: 'Data Analysis', note: 'Benchmarking & calibration' },
      ],
    },
    {
      category: 'Robotics & Automation',
      description: 'Simulation, industrial PLCs, and autonomous fleet control',
      items: [
        { name: 'ROS, Gazebo & MuJoCo', note: 'Kinematics & simulation' },
        { name: 'Webots & Modbus TCP', note: '6-AMR fleet communication' },
        { name: 'TIA Portal & GX Works3', note: 'PLC Ladder Logic & HMI' },
        { name: 'RT ToolBox3', note: 'Industrial robot operations' },
        { name: 'Control Systems', note: 'Pure Pursuit & tracking' },
        { name: 'Hydraulics & Pneumatics', note: 'Actuation & fluid logic' },
      ],
    },
    {
      category: 'Embedded & Hardware',
      description: 'Microcontrollers, audio DSP, and sensor interfacing',
      items: [
        { name: 'ESP32 / ESP32-S3', note: 'I2S DAC, DSP & wireless' },
        { name: 'Arduino & Raspberry Pi', note: 'Rapid robotics prototyping' },
        { name: '8051 Microcontroller', note: 'Low-level architecture' },
        { name: 'Sensors & Motor Drivers', note: 'ToF, L293D & DAQ' },
      ],
    },
    {
      category: 'Design & Platforms',
      description: 'Mechanical CAD, fabrication, and enterprise automation',
      items: [
        { name: '3D CAD & Robot Design', note: 'Grippers, Z-axis & frames' },
        { name: '3D Printing (FDM/SLA/DLP)', note: 'Functional prototyping' },
        { name: 'MS Power Platform', note: 'Power Apps, Automate & BI' },
        { name: 'UiPath, React & Streamlit', note: 'RPA & interactive apps' },
      ],
    },
  ] satisfies SkillGroup[],
  experience: [
    {
      id: 'exp-maruti',
      period: 'Jun 2026',
      role: 'Digital Operations Intern',
      company: 'Maruti Suzuki India Limited',
      location: 'Gurugram, Haryana, India',
      summary:
        'Engineered an automated Access Revoke System Flow in Microsoft Power Automate to streamline digital operations. Developed a custom Power Apps solution for the Citizen Development Program featuring role-based access control, dynamic forms, multi-stage approval flows, and linked data tables for digital manufacturing automation.',
      tags: ['Power Automate', 'Power Apps', 'RBAC', 'Manufacturing Automation'],
    },
    {
      id: 'exp-robocon',
      period: '2024 — Present',
      role: 'Co-Head of Design — ABU Robocon Team',
      company: 'Symbiosis Institute of Technology (SIT)',
      location: 'Pune, India',
      summary:
        'Spearheading mechanical design architecture, modeling, and testing of high-precision robot grippers, Z-axis mechanisms, and structural CAD assemblies in close coordination with electronic fabrication and core automation teams.',
      tags: ['Robot Design', '3D CAD', 'Grippers & Z-Axis', '3D Printing'],
    },
    {
      id: 'exp-sit-edu',
      period: '2024 — Ongoing',
      role: 'B.Tech in Robotics & Automation (CGPA: 8.2)',
      company: 'Symbiosis Institute of Technology (SIT)',
      location: 'Pune, India',
      summary:
        'Minor Specialization in Automobile Engineering with Hybrid and Autonomous Technology. Earned IIT Roorkee NPTEL Elite Certification (80% score) in Electric Vehicles & Grid Integration; active in Varsity Club and Animal Angels Foundation Service Learning.',
      tags: ['Robotics & Automation', 'Hybrid & Autonomous Tech', 'NPTEL Elite 80%'],
    },
    {
      id: 'exp-macrothink',
      period: 'Nov 2020 — Nov 2021',
      role: 'Technical Founder & Project Lead',
      company: 'Macrothink',
      location: 'Remote',
      summary:
        'Co-founded a creative services team managing digital asset production, video post-production, graphic layouts, technology integration, client communications, and monetization roadmaps.',
      tags: ['Project Leadership', 'Tech Integration', 'Creative Production'],
    },
    {
      id: 'exp-sfds',
      period: '2013 — 2024',
      role: 'Secondary School Examination (PCM Profile · 79.4%)',
      company: 'St. Francis De Sales School',
      location: 'New Delhi, India',
      summary:
        'Completed foundational Physics, Chemistry, and Mathematics track with a 79.4% aggregate before entering undergraduate Robotics & Automation engineering.',
      tags: ['PCM', 'Mathematics', 'Physics'],
    },
  ] satisfies ExperienceItem[],
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/R1zE-Hackz',
      handle: 'R1zE-Hackz',
      icon: 'github',
    },
    {
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/arnav-vadhera/',
      handle: 'LinkedIn',
      icon: 'linkedin',
    },
  ] satisfies SocialLink[],
};
