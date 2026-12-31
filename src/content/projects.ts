import ira1 from '../assets/projects/ira1.webp'
import ira2 from '../assets/projects/ira2.webp'
import map1 from '../assets/projects/map1.webp'
import map2 from '../assets/projects/map2.webp'
import map3 from '../assets/projects/map3.webp'
import type { Project } from './types'

// Adding a project means adding one entry here. A media item of kind 'material' names a file in
// src/assets/material: it shows up once the file is added, and until then nothing marks its place.
export const projects: Project[] = [
  {
    id: 'smart-mirror',
    name: 'Smart Mirror',
    line: 'A mirror that recognizes who is using it and shows their day.',
    what: 'A mirror that recognizes who is using it, then shows their calendar, tasks, news and weather. It responds to voice, motion and room light.',
    result: 'First place in the physical prototype category at Expo Ingenierías 2025.',
    mine: 'Mainly the backend: Node.js, Express and MongoDB, including the schemas and a login with hashed passwords. I also worked on face recognition with OpenCV, the React interface and the link between software and hardware.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'OpenCV', 'Raspberry Pi'],
    how: [
      'A motion sensor notices someone, and the light turns on as bright as the room needs.',
      'The person asks to sign in by voice, and the camera recognizes their face.',
      'The backend loads their events, tasks and city from MongoDB.',
      'The screen shows their calendar, tasks, news and weather.',
    ],
    main: {
      kind: 'image',
      src: '/scenes/end.webp',
      alt: 'Illustration of the smart mirror switched on',
      width: 1920,
      height: 1080,
    },
    code: 'https://github.com/Guillermo-dlti/Smart-Mirror',
    gallery: [
      {
        kind: 'material',
        file: 'smart-mirror/prototype',
        alt: 'The Smart Mirror prototype on a table: a lit screen, a microphone, a speaker and a keyboard',
        caption: 'The real prototype at Expo Ingenierías',
      },
      {
        kind: 'material',
        file: 'smart-mirror/team',
        alt: 'The team on stage holding the first place certificate',
        caption: 'The team with the first place certificate',
      },
    ],
  },
  {
    id: 'research-assistant',
    name: 'Investment Research Assistant',
    line: 'Answers about five tech companies, grounded in their SEC filings.',
    what: 'Ask about NVIDIA, AMD, Microsoft, Apple or Alphabet and get an answer with citations from their annual SEC filings.',
    result: 'Exact searches across 493,000 words in under 5 ms.',
    mine: 'The C++ retrieval engine: custom indexes and string matching written from scratch, connected to Python with pybind11 and covered by 139 automated tests. I also collaborated on the pipeline that writes the answers.',
    tech: ['C++', 'Python', 'pybind11', 'Hugging Face'],
    how: [
      'Ten filings are split into 2,458 searchable passages.',
      'The C++ engine finds passages that match the question.',
      'The most useful ones are selected and near duplicates removed.',
      'A language model answers from them, with citations.',
    ],
    main: {
      kind: 'material',
      file: 'research-assistant/main',
      alt: 'The assistant answering a question about NVIDIA revenue in fiscal 2025, with a citation',
    },
    code: 'https://github.com/Guillermo-dlti/investment-research-assistant',
    gallery: [
      {
        kind: 'material',
        file: 'research-assistant/sources',
        alt: 'The four passages from the NVIDIA filing given to the model, each with its score and a link to SEC.gov',
        caption: 'The passages behind an answer, linked to the filing',
      },
      {
        kind: 'material',
        file: 'research-assistant/typo',
        alt: 'The question "nvidea gaming revenue" answered from the NVIDIA filing',
        caption: 'A misspelled name still finds the right company',
      },
      {
        kind: 'image',
        src: ira1,
        alt: 'Line chart of matching time by text size: KMP is faster than Z-function at every size',
        width: 1280,
        height: 800,
        caption: 'KMP and Z-function compared as the text grows',
      },
      {
        kind: 'image',
        src: ira2,
        alt: 'Dot plot of retrieval time for 24 questions, all under 5 milliseconds',
        width: 1280,
        height: 1420,
        caption: 'Retrieval time for 24 test questions',
      },
    ],
  },
  {
    id: 'routing',
    name: 'Geospatial Routing',
    line: 'The best way across Los Angeles, on its real road network.',
    what: 'A route planner and emergency finder on the real roads of Los Angeles: 14,443 intersections and 41,335 road segments.',
    result: 'Seven algorithms, 105 runs, and optimal routes confirmed on all 15 trips.',
    mine: 'Coordinated the team and implemented the seven search algorithms, then ran the experiments that compared them.',
    tech: ['Python', 'OSMnx', 'NetworkX'],
    how: [
      'Pick two points on the map.',
      'The nearest intersection to each is found.',
      'A search algorithm, such as A*, finds the route.',
      'In emergency mode, the map assigns the closest health center.',
    ],
    main: {
      kind: 'image',
      src: map1,
      alt: 'Route planner showing a route across Los Angeles found with A*',
      width: 1500,
      height: 1065,
    },
    code: 'https://github.com/Guillermo-dlti/geospatial-route-planning-optimization',
    gallery: [
      {
        kind: 'image',
        src: map2,
        alt: 'Map with the area assigned to one hospital and the route to it',
        width: 1500,
        height: 1065,
        caption: 'Emergency mode: the nearest hospital and how to get there',
      },
      {
        kind: 'image',
        src: map3,
        alt: 'Los Angeles divided into regions, one for each health center',
        width: 1500,
        height: 1053,
        caption: 'Regions served by each health center',
      },
    ],
  },
  {
    id: 'voluntapp',
    name: 'VoluntApp',
    line: 'Volunteer records, attendance and hours for a food bank.',
    what: 'A mobile app for Banco de Alimentos de Guadalajara that keeps volunteer records, attendance and service hours in one place.',
    result: 'A working MVP, shaped by feedback from the food bank.',
    mine: 'Developed with a team. It covers sign-in, volunteer management, activity assignments and the REST API behind them.',
    tech: ['React Native', 'Node.js', 'MongoDB'],
    how: [
      'Staff sign in on their phone.',
      'They register volunteers and assign activities.',
      'Attendance is recorded for each activity.',
      'Service hours are tracked for each volunteer.',
    ],
    main: {
      kind: 'material',
      file: 'voluntapp/main',
      alt: 'VoluntApp on three phones: activities, dashboard and attendance',
    },
    code: 'https://github.com/Guillermo-dlti/voluntapp',
    gallery: [
      {
        kind: 'material',
        file: 'voluntapp/volunteers',
        alt: 'Volunteer list and monthly report in VoluntApp',
        caption: 'Volunteers and the hours they gave this month, with made-up people',
      },
      {
        kind: 'material',
        file: 'voluntapp/attendance',
        alt: 'Attendance for an activity in VoluntApp: each person is present, late or absent',
        caption: 'Taking attendance for an activity',
      },
    ],
  },
  {
    id: 'stack',
    name: 'Stack',
    line: 'A finance tracker that files bank emails for me.',
    what: 'My own finance tracker. It reads the emails my bank sends for each purchase and turns them into organized transactions.',
    result: 'Built for daily use on my phone, with almost nothing to type.',
    mine: 'Everything: idea, interface, database, email import and deployment.',
    tech: ['React', 'Vite', 'Supabase', 'Google Apps Script'],
    how: [
      'The bank emails a notice for each purchase.',
      'Every ten minutes, a Google Apps Script sends new notices to a Supabase function.',
      'The function pulls out the details and saves the transaction, skipping repeats.',
      'The app shows what is left for the month.',
    ],
    main: { kind: 'material', file: 'stack/main', alt: 'Stack on three phones: transactions, home and budget' },
    code: 'https://github.com/Guillermo-dlti/finance-tracker',
    gallery: [
      {
        kind: 'material',
        file: 'stack/budget',
        alt: 'Monthly budget and spending by category in Stack',
        caption: 'The budget for the month and the last six months, with made-up amounts',
      },
      {
        kind: 'material',
        file: 'stack/transactions',
        alt: 'Home screen and list of transactions in Stack',
        caption: 'What is left for the month, and every transaction by day',
      },
    ],
  },
  {
    id: 'logistics',
    name: 'Intelligent Logistics System',
    line: 'A decision engine for deliveries that can explain itself.',
    what: 'A system that decides which delivery offers to take or skip, weighing vehicle limits, risk and economic value.',
    result: 'Built at HackMTY 2026. A deterministic engine makes each decision, and Gemini helps explain it.',
    mine: 'Designed and built the deterministic decision engine in Python, and worked with historical demand models, OpenStreetMap and the Gemini API.',
    tech: ['Python', 'OpenStreetMap', 'Gemini API'],
    how: [
      'A delivery offer comes in with its zones, distances, load and pay.',
      'Safety limits written in code, such as vehicle capacity, breaks and heat, can skip it on the spot.',
      'Otherwise the engine estimates pay per hour, counting where the trip ends, and accepts above the courier’s minimum.',
      'Gemini puts the decision into words afterward, outside the 50 ms decision path.',
    ],
    main: {
      kind: 'material',
      file: 'logistics/main',
      alt: 'Simulator comparing a simple courier with the decision engine on a map of Monterrey',
    },
    code: 'https://github.com/ZeusTucZ/CourierAI',
    gallery: [
      {
        kind: 'material',
        file: 'logistics/routes',
        alt: 'Route through Monterrey with two pickups and a delivery',
        caption: 'The route for the orders it accepted. Map data © OpenStreetMap contributors',
      },
      {
        kind: 'material',
        file: 'logistics/decision',
        alt: 'An order the baseline skips and the engine accepts, with the reason in words',
        caption: 'Same order, different decision, and why',
      },
    ],
  },
  {
    id: 'ruta-consciente',
    name: 'Ruta Consciente',
    line: 'Rewards for choosing a greener way to travel.',
    what: 'A platform that encourages sustainable trips with financial rewards, made for Banorte’s Smart Cities challenge.',
    result: 'A working prototype in 36 hours at HackMTY 2025.',
    mine: 'Full-stack development: REST APIs, mobility data, sign-in and maps with TomTom.',
    tech: ['Flask', 'REST APIs', 'TomTom maps'],
    how: [
      'A person plans a trip.',
      'The app suggests greener ways to get there.',
      'Mobility data is processed for the trip.',
      'Greener choices earn rewards.',
    ],
    main: {
      kind: 'material',
      file: 'ruta-consciente/main',
      alt: 'Recommended routes in the Ruta Consciente prototype',
    },
    gallery: [
      {
        kind: 'material',
        file: 'ruta-consciente/customer',
        alt: 'Points and rewards in Ruta Consciente',
        caption: 'Points from greener trips, and what they are worth',
      },
      {
        kind: 'material',
        file: 'ruta-consciente/admin',
        alt: 'Administrator dashboard of Ruta Consciente',
        caption: 'Administrator dashboard, with sample figures',
      },
    ],
  },
]

export const findProject = (id: string | null | undefined) => projects.find((p) => p.id === id)
