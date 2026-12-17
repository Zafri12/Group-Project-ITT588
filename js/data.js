// data.js: shared data for all pages (replaces the JSON files so the site works from file://)
// Load this file BEFORE each page's own script.

const SERVICES = [
  {
    "id": "SV_001",
    "title": "Academic Consultation",
    "description": "Meet an academic advisor to discuss your study plan, results or programme concerns.",
    "category": "CAT_AC",
    "officeId": "NORTH_OFFICE",
    "checklist": [
      "Bring your student ID",
      "Write down the questions you want to ask",
      "Bring your latest result slip if you have one"
    ],
    "imagePath": "assets/img/sv_001.png"
  },
  {
    "id": "SV_002",
    "title": "Course Registration Enquiry",
    "description": "Get help with adding, dropping or checking your course registration for the semester.",
    "category": "CAT_AC",
    "officeId": "NORTH_OFFICE",
    "checklist": [
      "Bring your student ID",
      "Note the course codes you want to change",
      "Have your timetable ready"
    ],
    "imagePath": "assets/img/sv_002.png"
  },
  {
    "id": "SV_003",
    "title": "Computer and Wi-Fi Support",
    "description": "Get help with laptop, software or campus Wi-Fi connection problems.",
    "category": "CAT_IT",
    "officeId": "SOUTH_OFFICE",
    "checklist": [
      "Bring your student ID",
      "Bring the laptop or device with the problem",
      "Describe the issue and when it started"
    ],
    "imagePath": "assets/img/sv_003.png"
  },
  {
    "id": "SV_004",
    "title": "Student Account Support",
    "description": "Get help with your student portal login, password reset or account access.",
    "category": "CAT_IT",
    "officeId": "NORTH_OFFICE",
    "checklist": [
      "Bring your student ID",
      "Note which system you cannot access",
      "Write down any error message you see"
    ],
    "imagePath": "assets/img/sv_004.png"
  },
  {
    "id": "SV_005",
    "title": "Student ID Card Services",
    "description": "Apply for, replace or update your student ID card.",
    "category": "CAT_SS",
    "officeId": "SOUTH_OFFICE",
    "checklist": [
      "Bring your old card if you still have it",
      "Bring a document that shows your name and matric number",
      "Prepare to have your photo taken"
    ],
    "imagePath": "assets/img/sv_005.png"
  },
  {
    "id": "SV_006",
    "title": "Student Confirmation Letter",
    "description": "Request an official letter confirming that you are currently a student.",
    "category": "CAT_SS",
    "officeId": "SOUTH_OFFICE",
    "checklist": [
      "Bring your student ID",
      "Know the purpose of the letter",
      "Note who the letter should be addressed to"
    ],
    "imagePath": "assets/img/sv_006.png"
  }
];

const SLOTS = [
  {
    "id": "T001",
    "serviceId": "SV_001",
    "date": "2026-12-07",
    "startTime": "09:00",
    "endTime": "09:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T002",
    "serviceId": "SV_001",
    "date": "2026-12-07",
    "startTime": "09:20",
    "endTime": "09:40",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T003",
    "serviceId": "SV_001",
    "date": "2026-12-07",
    "startTime": "09:40",
    "endTime": "10:00",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T004",
    "serviceId": "SV_001",
    "date": "2026-12-07",
    "startTime": "10:00",
    "endTime": "10:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T005",
    "serviceId": "SV_002",
    "date": "2026-12-07",
    "startTime": "09:00",
    "endTime": "09:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T006",
    "serviceId": "SV_002",
    "date": "2026-12-07",
    "startTime": "09:20",
    "endTime": "09:40",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T007",
    "serviceId": "SV_002",
    "date": "2026-12-07",
    "startTime": "09:40",
    "endTime": "10:00",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T008",
    "serviceId": "SV_002",
    "date": "2026-12-07",
    "startTime": "10:00",
    "endTime": "10:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T009",
    "serviceId": "SV_003",
    "date": "2026-12-07",
    "startTime": "09:00",
    "endTime": "09:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T010",
    "serviceId": "SV_003",
    "date": "2026-12-07",
    "startTime": "09:20",
    "endTime": "09:40",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T011",
    "serviceId": "SV_003",
    "date": "2026-12-07",
    "startTime": "09:40",
    "endTime": "10:00",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T012",
    "serviceId": "SV_003",
    "date": "2026-12-07",
    "startTime": "10:00",
    "endTime": "10:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T013",
    "serviceId": "SV_004",
    "date": "2026-12-07",
    "startTime": "09:00",
    "endTime": "09:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T014",
    "serviceId": "SV_004",
    "date": "2026-12-07",
    "startTime": "09:20",
    "endTime": "09:40",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T015",
    "serviceId": "SV_004",
    "date": "2026-12-07",
    "startTime": "09:40",
    "endTime": "10:00",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T016",
    "serviceId": "SV_004",
    "date": "2026-12-07",
    "startTime": "10:00",
    "endTime": "10:20",
    "capacity": 1,
    "otherReserved": 1
  },
  {
    "id": "T017",
    "serviceId": "SV_005",
    "date": "2026-12-07",
    "startTime": "09:00",
    "endTime": "09:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T018",
    "serviceId": "SV_005",
    "date": "2026-12-07",
    "startTime": "09:20",
    "endTime": "09:40",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T019",
    "serviceId": "SV_005",
    "date": "2026-12-07",
    "startTime": "09:40",
    "endTime": "10:00",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T020",
    "serviceId": "SV_005",
    "date": "2026-12-07",
    "startTime": "10:00",
    "endTime": "10:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T021",
    "serviceId": "SV_006",
    "date": "2026-12-07",
    "startTime": "09:00",
    "endTime": "09:20",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T022",
    "serviceId": "SV_006",
    "date": "2026-12-07",
    "startTime": "09:20",
    "endTime": "09:40",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T023",
    "serviceId": "SV_006",
    "date": "2026-12-07",
    "startTime": "09:40",
    "endTime": "10:00",
    "capacity": 1,
    "otherReserved": 0
  },
  {
    "id": "T024",
    "serviceId": "SV_006",
    "date": "2026-12-07",
    "startTime": "10:00",
    "endTime": "10:20",
    "capacity": 1,
    "otherReserved": 0
  }
];

const OFFICES = [
  {
    "id": "NORTH_OFFICE",
    "name": "North Office",
    "prefix": "N"
  },
  {
    "id": "SOUTH_OFFICE",
    "name": "South Office",
    "prefix": "S"
  }
];

const CATEGORIES = [
  {
    "id": "CAT_AC",
    "name": "Academic"
  },
  {
    "id": "CAT_IT",
    "name": "IT Support"
  },
  {
    "id": "CAT_SS",
    "name": "Student Services"
  }
];