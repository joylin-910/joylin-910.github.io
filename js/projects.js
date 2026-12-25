// All project data lives here. Edit text in this file to update the Home and Work pages.
// featured: shows on Home "Featured Projects".  more: shows on Home "More Projects".
// url: link to a case study page (leave out if there is no page yet).
// color: the folder: blue, yellow, mint or pink.
// pop: the real things that pop out of the folder, back to front (leave out for two plain sheets).
//   src: picture with a see-through background.  at: [left %, top %, width %, turn in degrees] inside the space above the folder.
//   fold: a flat picture of a trifold, which unfolds (shape = width / height).  spread: the same for two open pages.  envelope: three layers of an envelope, the cards slide out.
const PROJECTS = [
  {
    title: "Caves BRAVO English Expo",
    color: "pink",
    meta: "Learning experience · Project management · 2024",
    workMeta: "Featured · 2024",
    desc: "A nationwide English showcase for children, and how I would redesign it.",
    short: "A nationwide English showcase for children, and how I would redesign it.",
    tags: ["#LearningDesign", "#UX/WebDesign", "#ProjectManagement", "#Marketing"],
    url: "projects/bravo.html",
    pop: [
      { src: "images/bravo/pop-laptop.webp", at: [11, 0, 66, -2] },
      { envelope: "images/bravo/pop-envelope", at: [52, 32, 30, 6] }
    ],
    featured: true
  },
  {
    title: "Redesigning a Campus Museum Self-Guide",
    color: "yellow",
    meta: "Learning design research · Fall 2026",
    workMeta: "Featured · Fall 2026",
    desc: "A framework based on learning theories that helps visitors without an art background look at art on their own.",
    short: "A framework based on learning theories that helps visitors without an art background look at art on their own.",
    tags: ["#LearningDesign", "#Research"],
    url: "projects/umma.html",
    pop: [
      { src: "images/umma/pop-poster.webp", at: [14, 5, 66, -2] },
      { fold: "images/umma/pop-trifold.webp", shape: 1200 / 927, at: [45, 41, 37, 5] }
    ],
    featured: true
  },
  {
    title: "FLUENC",
    color: "mint",
    meta: "Product marketing · 2025",
    workMeta: "Featured · 2025",
    desc: "Connecting real classroom needs to a clear message for an AI speaking practice platform for young learners.",
    short: "Connecting real classroom needs to a clear message for an AI speaking practice platform for young learners.",
    tags: ["#Marketing", "#UX/WebDesign", "#MultimediaDesign", "#ProjectManagement"],
    url: "projects/fluenc.html",
    pop: [
      { fold: "images/fluenc/pop-brochure.webp", shape: 1350 / 635, at: [7, 22, 73, -3] },
      { src: "images/fluenc/pop-brochure-closed.webp", at: [42, 27, 25, 5] },
      { src: "images/fluenc/pop-phone.webp", at: [64, 55, 14, 10] }
    ],
    featured: true
  },
  {
    title: "2025 Caves Roadshow",
    color: "blue",
    meta: "Web design · Information architecture · 2025",
    workMeta: "Featured · 2025",
    desc: "A responsive website for an annual professional development event for English teachers.",
    short: "A responsive website for an annual professional development event for English teachers.",
    tags: ["#UX/WebDesign", "#MultimediaDesign"],
    url: "projects/roadshow.html",
    pop: [
      { src: "images/roadshow/pop-laptop.webp", at: [19, 0, 66, -2] },
      { src: "images/roadshow/pop-phone.webp", at: [62, 43, 16, 7] }
    ],
    featured: true
  },
  // These four, and Video Editing and Photography & Layout further down, share one page; the part after # is the heading the folder opens at.
  {
    title: "Lunching M&Ms",
    color: "pink",
    short: "A brunch-themed workshop for university English teachers.",
    tags: ["#ProjectManagement", "#Marketing"],
    url: "projects/campaigns.html#lunching",
    pop: [{ src: "images/campaigns/pop-lunching-front.webp", at: [20, 2, 60, -3] }],
    more: true
  },
  {
    title: "Salon français en ligne",
    color: "yellow",
    short: "An online seminar where French teachers shared creative ways to teach.",
    tags: ["#ProjectManagement", "#Marketing"],
    url: "projects/campaigns.html#salon",
    pop: [{ src: "images/campaigns/pop-salon.webp", at: [20, 3, 60, 2] }],
    more: true
  },
  {
    title: "All I Want for Christmas Is Books",
    color: "pink",
    short: "A Christmas book fair, online and in stores, with the strongest sales in four years.",
    tags: ["#Marketing", "#ProjectManagement"],
    url: "projects/campaigns.html#christmas",
    pop: [{ src: "images/campaigns/pop-christmas.webp", at: [20, 2, 60, -3] }]
  },
  {
    title: "DK 50th Anniversary Book Fair",
    color: "mint",
    short: "A book fair for a UK publisher's anniversary.",
    tags: ["#MultimediaDesign", "#ProjectManagement"],
    url: "projects/campaigns.html#dk",
    pop: [{ src: "images/campaigns/pop-dk.webp", at: [20, 3, 60, 3] }]
  },
  {
    title: "Volunteer Work",
    color: "blue",
    workMeta: "Volunteer · 2021–2023",
    meta: "Teaching · Volunteer",
    desc: "Teaching children in rural Taiwan, online Mandarin lessons, and an environmental mural project.",
    short: "Teaching children in rural Taiwan, online Mandarin lessons, and an environmental mural project.",
    tags: ["#LearningDesign", "#MultimediaDesign"],
    url: "projects/volunteer.html",
    pop: [
      { src: "images/volunteer/pop-craft.webp", at: [47, 5, 41, 5] },
      { src: "images/volunteer/pop-mural.webp", at: [11, 0, 41, -4] }
    ],
    more: true
  },
  {
    title: "Video Editing",
    color: "yellow",
    short: "A collection of short videos.",
    tags: ["#MultimediaDesign"],
    url: "projects/campaigns.html#video",
    pop: [
      { src: "images/roadshow/pop-video-b.webp", at: [48, 9, 27, 5], lean: 10 },
      { src: "images/fluenc/pop-video.webp", at: [24, 15, 27, -3], lean: -8 }
    ],
    more: true
  },
  {
    title: "Photography & Layout",
    color: "blue",
    short: "A collection of my other visual work.",
    tags: ["#MultimediaDesign"],
    url: "projects/campaigns.html#photography",
    pop: [
      { spread: "images/photography/pop-spread.webp", shape: 1200 / 851, at: [7, 10, 64, -4] },
      { src: "images/photography/pop-photo.webp", at: [51, 46, 42, 6] }
    ],
    more: true
  },
  {
    title: "Navigating Your Own Art Adventure",
    color: "yellow",
    workMeta: "Course project · In progress",
    meta: "Learning design · In progress",
    desc: "A map-based, gamified app concept that helps young adults new to art explore museums and public art nearby.",
    short: "A map-based, gamified app concept for young adults new to art.",
    tags: ["#LearningDesign", "#UX/WebDesign"]
  }
];

// Filter chips on the Work page, in this order.
const TAGS = ["#LearningDesign", "#UX/WebDesign", "#MultimediaDesign", "#Research", "#Marketing", "#ProjectManagement"];
