/* edit projects and awards here. An item with "add" shows an empty space to fill */
const PROJECTS=[
 {
  "id": "smart-mirror",
  "name": "Smart Mirror",
  "line": "A mirror that recognizes who is using it and shows their day.",
  "what": "A mirror that recognizes who is using it, then shows their calendar, tasks, news and weather. It responds to voice, motion and room light.",
  "result": "First place in the physical prototype category at Expo Ingenierías 2025.",
  "mine": "Mainly the backend: Node.js, Express and MongoDB, including the schemas and a login with hashed passwords. I also worked on face recognition with OpenCV, the React interface and the link between software and hardware.",
  "tech": "React, Node.js, Express, MongoDB, OpenCV, Raspberry Pi",
  "how": [
   "A motion sensor notices someone in front of the mirror.",
   "The camera and OpenCV recognize the person.",
   "The backend loads that person’s preferences from MongoDB.",
   "The screen shows their calendar, tasks, news and weather."
  ],
  "main": {
   "src": "end.webp",
   "alt": "Illustration of the smart mirror switched on",
   "cap": ""
  },
  "code": "https://github.com/Guillermo-dlti/Smart-Mirror",
  "gallery": [
   {
    "add": "Photo of the real prototype",
    "cap": ""
   },
   {
    "add": "Video of the mirror in use",
    "cap": ""
   }
  ]
 },
 {
  "id": "research-assistant",
  "name": "Investment Research Assistant",
  "line": "Answers about five tech companies, grounded in their SEC filings.",
  "what": "Ask about NVIDIA, AMD, Microsoft, Apple or Alphabet and get an answer with citations from their annual SEC filings.",
  "result": "Exact searches across 493,000 words in under 5 ms.",
  "mine": "The C++ retrieval engine: custom indexes and string matching written from scratch, connected to Python with pybind11 and covered by 139 automated tests. I also collaborated on the pipeline that writes the answers.",
  "tech": "C++, Python, pybind11, Hugging Face",
  "how": [
   "Ten filings are split into 2,458 searchable passages.",
   "The C++ engine finds passages that match the question.",
   "The most useful ones are selected and near duplicates removed.",
   "A language model answers from them, with citations."
  ],
  "main": {
   "add": "Recording of a question being answered",
   "cap": ""
  },
  "code": "https://github.com/Guillermo-dlti/investment-research-assistant",
  "gallery": [
   {
    "src": "ira1.webp",
    "alt": "Line chart of matching time by text size: KMP is faster than Z-function at every size",
    "cap": "KMP and Z-function compared as the text grows"
   },
   {
    "src": "ira2.webp",
    "alt": "Dot plot of retrieval time for 24 questions, all under 5 milliseconds",
    "cap": "Retrieval time for 24 test questions"
   }
  ]
 },
 {
  "id": "routing",
  "name": "Geospatial Routing",
  "line": "The best way across Los Angeles, on its real road network.",
  "what": "A route planner and emergency finder on the real roads of Los Angeles: 14,443 intersections and 41,335 road segments.",
  "result": "Seven algorithms, 105 runs, and optimal routes confirmed on all 15 trips.",
  "mine": "Coordinated the team and implemented the seven search algorithms, then ran the experiments that compared them.",
  "tech": "Python, OSMnx, NetworkX",
  "how": [
   "Pick two points on the map.",
   "The nearest intersection to each is found.",
   "A search algorithm, such as A*, finds the route.",
   "In emergency mode, the map assigns the closest health center."
  ],
  "main": {
   "src": "map1.webp",
   "alt": "Route planner showing a route across Los Angeles found with A*",
   "cap": ""
  },
  "code": "https://github.com/Guillermo-dlti/geospatial-route-planning-optimization",
  "gallery": [
   {
    "src": "map2.webp",
    "alt": "Map with the area assigned to one hospital and the route to it",
    "cap": "Emergency mode: the nearest hospital and how to get there"
   },
   {
    "src": "map3.webp",
    "alt": "Los Angeles divided into regions, one for each health center",
    "cap": "Regions served by each health center"
   }
  ]
 },
 {
  "id": "voluntapp",
  "name": "VoluntApp",
  "line": "Volunteer records, attendance and hours for a food bank.",
  "what": "A mobile app for Banco de Alimentos de Guadalajara that keeps volunteer records, attendance and service hours in one place.",
  "result": "A working MVP, shaped by feedback from the food bank.",
  "mine": "Developed with a team. It covers sign-in, volunteer management, activity assignments and the REST API behind them.",
  "tech": "React Native, Node.js, MongoDB",
  "how": [
   "Staff sign in on their phone.",
   "They register volunteers and assign activities.",
   "Attendance is recorded for each activity.",
   "Service hours are tracked for each volunteer."
  ],
  "main": {
   "add": "VoluntApp screen recording",
   "cap": ""
  },
  "code": "https://github.com/Guillermo-dlti/voluntapp",
  "gallery": [
   {
    "add": "Volunteer list",
    "cap": ""
   },
   {
    "add": "Attendance screen",
    "cap": ""
   }
  ]
 },
 {
  "id": "stack",
  "name": "Stack",
  "line": "A finance tracker that files bank emails for me.",
  "what": "My own finance tracker. It reads the emails my bank sends for each purchase and turns them into organized transactions.",
  "result": "Built for daily use on my phone, with almost nothing to type.",
  "mine": "Everything: idea, interface, database, email import and deployment.",
  "tech": "React, Vite, Supabase, Google Apps Script",
  "how": [
   "The bank emails a notice for each purchase.",
   "A script reads the email and pulls out the details.",
   "The transaction is saved to my account.",
   "The app shows what is left for the month."
  ],
  "main": {
   "add": "Stack screen recording, with sample data",
   "cap": ""
  },
  "code": "https://github.com/Guillermo-dlti/finance-tracker",
  "gallery": [
   {
    "add": "Monthly budget",
    "cap": ""
   },
   {
    "add": "Transactions",
    "cap": ""
   }
  ]
 },
 {
  "id": "logistics",
  "name": "Intelligent Logistics System",
  "line": "A decision engine for deliveries that can explain itself.",
  "what": "A system that decides how to group and route orders, weighing vehicle limits, risk and economic value.",
  "result": "Built at HackMTY 2026. Gemini explains each decision but never makes it.",
  "mine": "Designed and built the deterministic decision engine in Python, and worked with historical demand models, OpenStreetMap and the Gemini API.",
  "tech": "Python, OpenStreetMap, Gemini API",
  "how": [
   "Orders come in with their location and limits.",
   "The engine discards routes that are not viable.",
   "It scores the rest by risk and value.",
   "Gemini puts the chosen decision into words."
  ],
  "main": {
   "add": "Demo of a delivery decision",
   "cap": ""
  },
  "code": "https://github.com/ZeusTucZ/CourierAI",
  "gallery": [
   {
    "add": "Route view",
    "cap": ""
   },
   {
    "add": "Explained decision",
    "cap": ""
   }
  ]
 },
 {
  "id": "ruta-consciente",
  "name": "Ruta Consciente",
  "line": "Rewards for choosing a greener way to travel.",
  "what": "A platform that encourages sustainable trips with financial rewards, made for Banorte’s Smart Cities challenge.",
  "result": "A working prototype in 36 hours at HackMTY 2025.",
  "mine": "Full-stack development: REST APIs, mobility data, sign-in and maps with TomTom.",
  "tech": "REST APIs, TomTom maps",
  "how": [
   "A person plans a trip.",
   "The app suggests greener ways to get there.",
   "Mobility data is processed for the trip.",
   "Greener choices earn rewards."
  ],
  "main": {
   "add": "Prototype demo",
   "cap": ""
  },
  "code": "",
  "gallery": [
   {
    "add": "Customer view",
    "cap": ""
   },
   {
    "add": "Administrator view",
    "cap": ""
   }
  ]
 }
];
const AWARDS=[
 {
  "name": "First place, Expo Ingenierías",
  "by": "Tecnológico de Monterrey, November 2025",
  "text": "For the Smart Mirror, in the physical prototype category.",
  "src": "expo.webp",
  "alt": "First place certificate from Expo Ingenierías"
 },
 {
  "name": "Academic excellence",
  "by": "Tecnológico de Monterrey, August to December 2025",
  "text": "Ranked first in the program by GPA in semesters one and three. Overall GPA: 98.52 out of 100.",
  "src": "gpa.webp",
  "big": "gpa_big.webp",
  "alt": "Guillermo on stage holding his academic excellence certificate"
 },
 {
  "name": "Academic Talent Scholarship",
  "by": "Tecnológico de Monterrey",
  "text": "Scholarship for academic merit."
 },
 {
  "name": "English, C1",
  "by": "Pearson English International Certificate",
  "text": "Also 130 on the Duolingo English Test."
 },
 {
  "name": "German, B1",
  "by": "ÖSD",
  "text": "Intermediate German."
 },
 {
  "name": "AWS Cloud Practitioner Essentials",
  "by": "Amazon Web Services",
  "text": "Completed course on cloud fundamentals."
 },
 {
  "name": "The Web Developer Bootcamp 2025",
  "by": "Udemy",
  "text": "Completed course on full-stack web development."
 }
];
const REPOS=[["finance-tracker", "Finance tracker", "TypeScript"], ["geospatial-route-planning-optimization", "Routing on the Los Angeles map", "Python"], ["investment-research-assistant", "Answers from SEC filings", "C++ and Python"], ["voluntapp", "Volunteer management", "TypeScript"], ["DataStructures_And_Algorithms", "Structures and algorithms from scratch", "C++"], ["Smart-Mirror", "A mirror that recognizes its user", "TypeScript and Python"]];
const COUNTS=[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 0, 1, 1, 0, 6, 1, 7, 1, 1, 3, 3, 10, 3, 0, 0, 2, 0, 0, 0, 0, 1, 2, 4, 5, 0, 0, 2, 2, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 4, 1, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 1, 0, 0, 2, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 1, 3, 0, 0, 1, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 2, 0, 0, 0, 0, 0, 0, 0, 0, 6, 21, 14, 25, 18, 6, 0, 0, 0, 33, 0, 0, 0, 0, 0];
const VIEW={"screen": [[0.2570764720439911, 0.904615581035614], [0.7429235577583313, 0.4187684655189514]], "days": [[0.1233, 0.4747], [0.1093, 0.4594], [0.0942, 0.443], [0.0778, 0.4253], [0.0656, 0.406], [0.0466, 0.3851], [0.0259, 0.3623], [0.1375, 0.4747], [0.124, 0.4594], [0.1095, 0.443], [0.0938, 0.4253], [0.0822, 0.406], [0.0639, 0.3851], [0.044, 0.3623], [0.1518, 0.4747], [0.1388, 0.4594], [0.1248, 0.443], [0.1097, 0.4253], [0.0988, 0.406], [0.0813, 0.3851], [0.0621, 0.3623], [0.166, 0.4747], [0.1535, 0.4594], [0.1401, 0.443], [0.1256, 0.4253], [0.1154, 0.406], [0.0986, 0.3851], [0.0802, 0.3623], [0.1802, 0.4747], [0.1683, 0.4594], [0.1554, 0.443], [0.1415, 0.4253], [0.132, 0.406], [0.1159, 0.3851], [0.0983, 0.3623], [0.1944, 0.4747], [0.183, 0.4594], [0.1707, 0.443], [0.1575, 0.4253], [0.1486, 0.406], [0.1333, 0.3851], [0.1165, 0.3623], [0.2086, 0.4747], [0.1978, 0.4594], [0.1861, 0.443], [0.1734, 0.4253], [0.1652, 0.406], [0.1506, 0.3851], [0.1346, 0.3623], [0.2228, 0.4747], [0.2125, 0.4594], [0.2014, 0.443], [0.1893, 0.4253], [0.1818, 0.406], [0.1679, 0.3851], [0.1527, 0.3623], [0.237, 0.4747], [0.2272, 0.4594], [0.2167, 0.443], [0.2053, 0.4253], [0.1984, 0.406], [0.1852, 0.3851], [0.1708, 0.3623], [0.2513, 0.4747], [0.242, 0.4594], [0.232, 0.443], [0.2212, 0.4253], [0.215, 0.406], [0.2026, 0.3851], [0.1889, 0.3623], [0.2655, 0.4747], [0.2567, 0.4594], [0.2473, 0.443], [0.2371, 0.4253], [0.2316, 0.406], [0.2199, 0.3851], [0.2071, 0.3623], [0.2797, 0.4747], [0.2715, 0.4594], [0.2626, 0.443], [0.2531, 0.4253], [0.2482, 0.406], [0.2372, 0.3851], [0.2252, 0.3623], [0.2939, 0.4747], [0.2862, 0.4594], [0.2779, 0.443], [0.269, 0.4253], [0.2648, 0.406], [0.2545, 0.3851], [0.2433, 0.3623], [0.3081, 0.4747], [0.301, 0.4594], [0.2933, 0.443], [0.2849, 0.4253], [0.2814, 0.406], [0.2719, 0.3851], [0.2614, 0.3623], [0.3223, 0.4747], [0.3157, 0.4594], [0.3086, 0.443], [0.3009, 0.4253], [0.298, 0.406], [0.2892, 0.3851], [0.2795, 0.3623], [0.3365, 0.4747], [0.3304, 0.4594], [0.3239, 0.443], [0.3168, 0.4253], [0.3146, 0.406], [0.3065, 0.3851], [0.2977, 0.3623], [0.3508, 0.4747], [0.3452, 0.4594], [0.3392, 0.443], [0.3327, 0.4253], [0.3312, 0.406], [0.3238, 0.3851], [0.3158, 0.3623], [0.365, 0.4747], [0.3599, 0.4594], [0.3545, 0.443], [0.3487, 0.4253], [0.3478, 0.406], [0.3412, 0.3851], [0.3339, 0.3623], [0.3792, 0.4747], [0.3747, 0.4594], [0.3698, 0.443], [0.3646, 0.4253], [0.3644, 0.406], [0.3585, 0.3851], [0.352, 0.3623], [0.3934, 0.4747], [0.3894, 0.4594], [0.3851, 0.443], [0.3805, 0.4253], [0.381, 0.406], [0.3758, 0.3851], [0.3701, 0.3623], [0.4076, 0.4747], [0.4042, 0.4594], [0.4005, 0.443], [0.3964, 0.4253], [0.3976, 0.406], [0.3932, 0.3851], [0.3883, 0.3623], [0.4218, 0.4747], [0.4189, 0.4594], [0.4158, 0.443], [0.4124, 0.4253], [0.4142, 0.406], [0.4105, 0.3851], [0.4064, 0.3623], [0.436, 0.4747], [0.4337, 0.4594], [0.4311, 0.443], [0.4283, 0.4253], [0.4308, 0.406], [0.4278, 0.3851], [0.4245, 0.3623], [0.4503, 0.4747], [0.4484, 0.4594], [0.4464, 0.443], [0.4442, 0.4253], [0.4474, 0.406], [0.4451, 0.3851], [0.4426, 0.3623], [0.4645, 0.4747], [0.4631, 0.4594], [0.4617, 0.443], [0.4602, 0.4253], [0.464, 0.406], [0.4625, 0.3851], [0.4607, 0.3623], [0.4787, 0.4747], [0.4779, 0.4594], [0.477, 0.443], [0.4761, 0.4253], [0.4806, 0.406], [0.4798, 0.3851], [0.4789, 0.3623], [0.4929, 0.4747], [0.4926, 0.4594], [0.4923, 0.443], [0.492, 0.4253], [0.4972, 0.406], [0.4971, 0.3851], [0.497, 0.3623], [0.5071, 0.4747], [0.5074, 0.4594], [0.5077, 0.443], [0.508, 0.4253], [0.5138, 0.406], [0.5144, 0.3851], [0.5151, 0.3623], [0.5213, 0.4747], [0.5221, 0.4594], [0.523, 0.443], [0.5239, 0.4253], [0.5304, 0.406], [0.5318, 0.3851], [0.5332, 0.3623], [0.5355, 0.4747], [0.5369, 0.4594], [0.5383, 0.443], [0.5398, 0.4253], [0.547, 0.406], [0.5491, 0.3851], [0.5513, 0.3623], [0.5497, 0.4747], [0.5516, 0.4594], [0.5536, 0.443], [0.5558, 0.4253], [0.5636, 0.406], [0.5664, 0.3851], [0.5695, 0.3623], [0.564, 0.4747], [0.5663, 0.4594], [0.5689, 0.443], [0.5717, 0.4253], [0.5802, 0.406], [0.5837, 0.3851], [0.5876, 0.3623], [0.5782, 0.4747], [0.5811, 0.4594], [0.5842, 0.443], [0.5876, 0.4253], [0.5968, 0.406], [0.6011, 0.3851], [0.6057, 0.3623], [0.5924, 0.4747], [0.5958, 0.4594], [0.5995, 0.443], [0.6036, 0.4253], [0.6134, 0.406], [0.6184, 0.3851], [0.6238, 0.3623], [0.6066, 0.4747], [0.6106, 0.4594], [0.6149, 0.443], [0.6195, 0.4253], [0.63, 0.406], [0.6357, 0.3851], [0.6419, 0.3623], [0.6208, 0.4747], [0.6253, 0.4594], [0.6302, 0.443], [0.6354, 0.4253], [0.6466, 0.406], [0.6531, 0.3851], [0.6601, 0.3623], [0.635, 0.4747], [0.6401, 0.4594], [0.6455, 0.443], [0.6513, 0.4253], [0.6632, 0.406], [0.6704, 0.3851], [0.6782, 0.3623], [0.6492, 0.4747], [0.6548, 0.4594], [0.6608, 0.443], [0.6673, 0.4253], [0.6798, 0.406], [0.6877, 0.3851], [0.6963, 0.3623], [0.6635, 0.4747], [0.6696, 0.4594], [0.6761, 0.443], [0.6832, 0.4253], [0.6964, 0.406], [0.705, 0.3851], [0.7144, 0.3623], [0.6777, 0.4747], [0.6843, 0.4594], [0.6914, 0.443], [0.6991, 0.4253], [0.713, 0.406], [0.7224, 0.3851], [0.7325, 0.3623], [0.6919, 0.4747], [0.699, 0.4594], [0.7067, 0.443], [0.7151, 0.4253], [0.7296, 0.406], [0.7397, 0.3851], [0.7507, 0.3623], [0.7061, 0.4747], [0.7138, 0.4594], [0.7221, 0.443], [0.731, 0.4253], [0.7462, 0.406], [0.757, 0.3851], [0.7688, 0.3623], [0.7203, 0.4747], [0.7285, 0.4594], [0.7374, 0.443], [0.7469, 0.4253], [0.7628, 0.406], [0.7743, 0.3851], [0.7869, 0.3623], [0.7345, 0.4747], [0.7433, 0.4594], [0.7527, 0.443], [0.7629, 0.4253], [0.7794, 0.406], [0.7917, 0.3851], [0.805, 0.3623], [0.7487, 0.4747], [0.758, 0.4594], [0.768, 0.443], [0.7788, 0.4253], [0.796, 0.406], [0.809, 0.3851], [0.8231, 0.3623], [0.763, 0.4747], [0.7728, 0.4594], [0.7833, 0.443], [0.7947, 0.4253], [0.8126, 0.406], [0.8263, 0.3851], [0.8413, 0.3623], [0.7772, 0.4747], [0.7875, 0.4594], [0.7986, 0.443], [0.8107, 0.4253], [0.8292, 0.406], [0.8436, 0.3851], [0.8594, 0.3623], [0.7914, 0.4747], [0.8022, 0.4594], [0.8139, 0.443], [0.8266, 0.4253], [0.8458, 0.406], [0.861, 0.3851], [0.8775, 0.3623], [0.8056, 0.4747], [0.817, 0.4594], [0.8293, 0.443], [0.8425, 0.4253], [0.8624, 0.406], [0.8783, 0.3851], [0.8956, 0.3623], [0.8198, 0.4747], [0.8317, 0.4594], [0.8446, 0.443], [0.8585, 0.4253], [0.879, 0.406], [0.8956, 0.3851], [0.9137, 0.3623], [0.834, 0.4747], [0.8465, 0.4594], [0.8599, 0.443], [0.8744, 0.4253], [0.8956, 0.406], [0.913, 0.3851], [0.9319, 0.3623], [0.8482, 0.4747], [0.8612, 0.4594], [0.8752, 0.443], [0.8903, 0.4253], [0.9122, 0.406], [0.9303, 0.3851], [0.95, 0.3623], [0.8625, 0.4747], [0.876, 0.4594], [0.8905, 0.443], [0.9062, 0.4253], [0.9288, 0.406], [0.9476, 0.3851], [0.9681, 0.3623]]};
