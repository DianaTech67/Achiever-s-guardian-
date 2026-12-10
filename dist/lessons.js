'use strict';
const SOURCES={
  "math": "https://ncdc.go.ug/wp-content/uploads/2024/02/Mathematics_Syllabus_compressed.pdf",
  "physics": "https://ncdc.go.ug/directorates/",
  "chemistry": "https://ncdc.go.ug/wp-content/uploads/2024/03/CHEMISTRY-SYLLABUS_corrected_web-file.pdf",
  "biology": "https://ncdc.go.ug/wp-content/uploads/2024/02/Biology_Syllabus_compressed.pdf",
  "english": "https://www.ncdc.go.ug/wp-content/uploads/2024/02/ENGLISH_SYLLABUS_compressed.pdf",
  "geography": "https://ncdc.go.ug/wp-content/uploads/2024/02/Georgraphy-Syllabus.pdf",
  "history": "https://ncdc.go.ug/directorates/"
};
const SUBJECTS=[
  {
    "id": "math",
    "name": "Mathematics",
    "icon": "x²",
    "ink": "#7754b0",
    "wash": "#eee6fb",
    "desc": "Make the steps make sense."
  },
  {
    "id": "physics",
    "name": "Physics",
    "icon": "Ω",
    "ink": "#5d65a1",
    "wash": "#e9eafd",
    "desc": "See the science in action."
  },
  {
    "id": "chemistry",
    "name": "Chemistry",
    "icon": "⚗",
    "ink": "#a65080",
    "wash": "#fbe6f1",
    "desc": "Small particles. Big ideas."
  },
  {
    "id": "biology",
    "name": "Biology",
    "icon": "❧",
    "ink": "#4f7767",
    "wash": "#e6f2eb",
    "desc": "Understand the living world."
  },
  {
    "id": "english",
    "name": "English Language",
    "icon": "Aa",
    "ink": "#926174",
    "wash": "#f8e8ef",
    "desc": "Read closely. Write clearly."
  },
  {
    "id": "geography",
    "name": "Geography",
    "icon": "◎",
    "ink": "#5e7889",
    "wash": "#e7eff6",
    "desc": "Make sense of your world."
  },
  {
    "id": "history",
    "name": "History & Political Education",
    "icon": "⌛",
    "ink": "#786293",
    "wash": "#efe8f5",
    "desc": "Ask questions about the past."
  }
];
const LESSONS=[
  {
    "id": "linear",
    "subject": "math",
    "title": "Linear equations, one step at a time",
    "time": 8,
    "tags": "algebra solve unknown balance equations mathematics maths",
    "outcome": "Form and solve a simple linear equation, then check the solution.",
    "intro": "An equation says that two expressions have equal value. Solving it means finding the value of the unknown that keeps both sides equal.",
    "notes": [
      [
        "Keep the balance",
        "You may add, subtract, multiply or divide both sides by the same non-zero number. Think of a balanced weighing scale: changing only one side upsets the balance."
      ],
      [
        "Work backwards",
        "Undo addition or subtraction, then multiplication or division. For 3x + 5 = 20, subtract 5 from both sides before dividing by 3."
      ],
      [
        "Check, every time",
        "Put your answer into the original equation. The two sides should give the same number."
      ]
    ],
    "formula": "3x + 5 = 20",
    "pitfall": "In 3x + 5, the 3 multiplies x only. Do not divide just one term by 3 while leaving the rest unchanged.",
    "sourceLabel": "NCDC Mathematics syllabus · Patterns and algebra",
    "alignment": "Lower-secondary foundation revision. Full S4 topic coverage is still being developed."
  },
  {
    "id": "quadratic",
    "subject": "math",
    "title": "Quadratics: solve by factorising",
    "time": 10,
    "tags": "quadratic factorise factorize algebra roots equations maths",
    "outcome": "Solve a factorisable quadratic equation and verify both roots.",
    "intro": "A quadratic equation has a squared unknown as its highest power. A useful form is ax² + bx + c = 0, where a is not zero.",
    "notes": [
      [
        "Get zero on one side",
        "The zero-product rule works when the product equals zero. Rearrange the equation before using it."
      ],
      [
        "Find two factors",
        "For x² + bx + c, look for two numbers whose sum is b and whose product is c. This shortcut assumes the coefficient of x² is 1."
      ],
      [
        "Use the zero-product rule",
        "If (x + p)(x + q) = 0, at least one factor must be zero. Solve x + p = 0 and x + q = 0."
      ]
    ],
    "formula": "x² − 5x + 6 = 0",
    "pitfall": "Do not stop after finding one root. Also, some quadratics cannot be factorised using integers; they need another method.",
    "sourceLabel": "NCDC Mathematics syllabus · Quadratic equations",
    "alignment": "Lower-secondary quadratic-equation revision."
  },
  {
    "id": "ohms",
    "subject": "physics",
    "title": "Current, voltage & Ohm’s law",
    "time": 9,
    "tags": "ohm ohms law electricity circuits resistor resistance voltage current ammeter voltmeter practical physics",
    "outcome": "Use V = IR and explain how to investigate a resistor using an ammeter and voltmeter.",
    "intro": "Current is the rate of flow of electric charge. Potential difference, often called voltage, is energy transferred per unit charge. Resistance describes how strongly a component opposes current.",
    "notes": [
      [
        "Three quantities",
        "Current I is measured in amperes (A). Potential difference V is measured in volts (V). Resistance R is measured in ohms (Ω)."
      ],
      [
        "A condition matters",
        "For an ohmic conductor at constant temperature, current is directly proportional to potential difference. The ratio V/I stays constant."
      ],
      [
        "Connect meters correctly",
        "Put an ammeter in series with the resistor. Connect a voltmeter in parallel across the resistor. Open the switch between readings to reduce heating."
      ]
    ],
    "formula": "V = IR     I = V ÷ R     R = V ÷ I",
    "pitfall": "Ohm’s law does not describe every component under all conditions. Heating a wire can change its resistance.",
    "sourceLabel": "NCDC lower-secondary subject directory; supplementary NCDC AEP Physics · Current electricity",
    "extraSource": "https://ncdc.go.ug/wp-content/uploads/2024/04/NCDC_AEP_PHYSICS_LSC_level-1and-2.pdf_Web-file-Final-08.03.2024.pdf",
    "alignment": "Topic and practical method cross-checked with the NCDC AEP resource. Mainstream syllabus mapping and teacher review remain pending."
  },
  {
    "id": "separation",
    "subject": "chemistry",
    "title": "Choose the right separation method",
    "time": 8,
    "tags": "separation mixtures filter filtration evaporate evaporation distillation salt sand chemistry practical",
    "outcome": "Choose a separation method using the properties of the substances in a mixture.",
    "intro": "A mixture contains substances that are not chemically combined. Differences in properties, such as solubility and boiling point, help us separate them.",
    "notes": [
      [
        "Filtration",
        "Use filtration to separate an insoluble solid from a liquid. The solid left on the paper is the residue; the liquid that passes through is the filtrate. Dissolved salt passes through with the water."
      ],
      [
        "Evaporation and crystallisation",
        "Evaporation removes solvent and can leave a dissolved solid. To obtain crystals, partly evaporate a suitable solution and allow it to cool so crystals form."
      ],
      [
        "Simple distillation",
        "Heat a solution so the solvent evaporates, then cool the vapour to collect the liquid. It can recover water from salt solution. Filtration alone cannot do this."
      ]
    ],
    "formula": "Choose a method by the property that differs.",
    "pitfall": "Clear water is not necessarily safe to drink. Filtration does not remove all dissolved substances or microorganisms.",
    "sourceLabel": "NCDC Chemistry syllabus · Experimental chemistry",
    "alignment": "Lower-secondary experimental chemistry foundation revision. Heating and chemical handling require teacher supervision."
  },
  {
    "id": "osmosis",
    "subject": "biology",
    "title": "Diffusion & osmosis, made clear",
    "time": 8,
    "tags": "diffusion osmosis water membrane cells concentration biology potato transport",
    "outcome": "Distinguish diffusion from osmosis and predict the movement of water across a partially permeable membrane.",
    "intro": "Substances move into and out of cells. Two important processes are diffusion and osmosis. Neither requires the cell to supply metabolic energy directly.",
    "notes": [
      [
        "Diffusion",
        "Diffusion is the net movement of particles from higher to lower concentration due to random particle movement. For example, oxygen can diffuse into a cell when its concentration is lower inside."
      ],
      [
        "Osmosis",
        "Osmosis is the net movement of water through a partially permeable membrane from higher water potential to lower water potential. In simple solutions at the same pressure, this is from a more dilute solution to a more concentrated solution."
      ],
      [
        "Think about the membrane",
        "Osmosis requires a partially permeable membrane. Diffusion can occur without one. Water molecules move both ways, but net movement depends on the water-potential difference."
      ]
    ],
    "formula": "Osmosis: water + partially permeable membrane",
    "pitfall": "In osmosis it is water that moves through the membrane. Do not describe sugar moving as osmosis.",
    "sourceLabel": "NCDC Biology syllabus · Transport in plants and animals",
    "alignment": "Lower-secondary transport foundation revision. A Biology teacher’s review is pending; the specialist guide referenced by the project is missing."
  },
  {
    "id": "paragraph",
    "subject": "english",
    "title": "Build a paragraph that makes a point",
    "time": 7,
    "tags": "english writing paragraph evidence explain essay argument language",
    "outcome": "Write a focused paragraph using a point, relevant support and an explanation.",
    "intro": "A useful paragraph develops one main idea. A reader should understand what you think, what supports it and why it matters.",
    "notes": [
      [
        "Make a clear point",
        "Use a topic sentence that answers the task. Keep it specific enough to explain within one paragraph."
      ],
      [
        "Support the point",
        "Add an example, a detail from the passage, or other relevant evidence. When writing about a passage, use what is actually there."
      ],
      [
        "Explain the connection",
        "Explain how your evidence supports your point. End by linking back to the task when this helps. This is a writing aid, not a compulsory examination formula."
      ]
    ],
    "formula": "Point + support + explanation",
    "pitfall": "A long paragraph with many unrelated ideas is harder to follow. Start a new paragraph when your main idea changes.",
    "sourceLabel": "NCDC English Language syllabus · Writing skills",
    "alignment": "General lower-secondary writing support; no claim of an official UNEB marking template."
  },
  {
    "id": "mapscale",
    "subject": "geography",
    "title": "Map scale without the confusion",
    "time": 8,
    "tags": "geography map scale distance representative fraction kilometres centimeters centimetres conversion",
    "outcome": "Use a representative fraction to calculate a straight-line ground distance.",
    "intro": "A map shows a reduced view of an area. A scale tells you how a distance on the map relates to the corresponding distance on the ground.",
    "notes": [
      [
        "Read the ratio",
        "A scale of 1:50,000 means one unit on the map represents 50,000 of the same units on the ground. So 1 cm represents 50,000 cm."
      ],
      [
        "Convert units carefully",
        "There are 100 cm in a metre and 1,000 m in a kilometre. Therefore, 100,000 cm = 1 km. At 1:50,000, 1 cm represents 0.5 km."
      ],
      [
        "Choose a measurement",
        "A ruler measures a straight-line map distance. A winding route needs its path measured in sections or with a suitable flexible method."
      ]
    ],
    "formula": "Ground distance = map distance × scale denominator",
    "pitfall": "Always use the same units on both sides of a representative fraction before converting. A resized map can invalidate a printed numerical scale.",
    "sourceLabel": "NCDC Geography syllabus · Maps and their uses",
    "alignment": "Foundation map skill supporting later survey-map revision."
  },
  {
    "id": "sources",
    "subject": "history",
    "title": "Read historical evidence thoughtfully",
    "time": 7,
    "tags": "history political education sources evidence primary secondary bias reliability research",
    "outcome": "Ask useful questions about the origin, purpose and limitations of a historical source.",
    "intro": "Historians use evidence to investigate the past. A source can be useful without giving a complete or entirely accurate picture.",
    "notes": [
      [
        "Ask where it came from",
        "Who produced it, when and where? What could that person know? A diary written during an event differs from a textbook written much later."
      ],
      [
        "Ask why it was made",
        "Consider its audience and purpose. A public speech may aim to persuade. A private letter may contain personal opinions and selective memories."
      ],
      [
        "Compare the evidence",
        "Check a claim against other relevant sources. Agreement helps, but sources may repeat each other. Differences can reveal viewpoints or missing information."
      ]
    ],
    "formula": "Origin · purpose · content · limitations · comparison",
    "pitfall": "A primary source is not automatically reliable, and a secondary source is not automatically unreliable. Judge each source against the question.",
    "sourceLabel": "NCDC lower-secondary subject directory · History and Political Education",
    "alignment": "General historical-enquiry starter. Exact mainstream syllabus outcome mapping requires a History teacher’s review."
  }
];
const ELECTIVES=[
  "General Science",
  "Physical Education",
  "Christian Religious Education (CRE)",
  "Islamic Religious Education (IRE)",
  "Entrepreneurship",
  "Agriculture",
  "ICT",
  "Literature in English",
  "Art and Design",
  "Performing Arts",
  "Technology and Design",
  "Nutrition and Food Technology",
  "Kiswahili",
  "Arabic",
  "Chinese",
  "French",
  "German",
  "Latin",
  "Ateso",
  "Dhopadhola",
  "Leb Acoli",
  "Leblango",
  "Luganda",
  "Lugbarati",
  "Lumasaaba",
  "Lusoga",
  "Runyoro-Rutooro",
  "Runyankore-Rukiga"
];