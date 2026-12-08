import type { Programme, Stat } from "./types";

const unknown = (id: string, label: string, percent = false): Stat => ({
  id,
  value: null,
  placeholder: percent ? "[00]%" : "[00]",
  label,
  ...(percent ? { suffix: "%" } : {}),
});

export const programmes: Programme[] = [
  {
    slug: "education-project",
    number: "01",
    title: "Education Project",
    summary: "Helping children and young people get to school, stay in school and do well there.",
    intro: [
      "Education opens doors that poverty, distance and circumstance try to close. Through the Education Project we help children and young people get to school, stay in school and do well there.",
      "Many families we walk with face hard choices between school costs and daily needs. When a child drops out, the effects can last a lifetime. We believe every child carries God-given potential, and that learning is one of the most practical ways to honour it.",
      "We work hand in hand with parents and schools, so support reaches the child directly and families stay at the centre.",
    ],
    activities: [
      "School materials and uniforms",
      "Help with school fees where resources allow",
      "Homework clubs and tutoring",
      "Reading and mentoring sessions",
      "Encouragement for parents",
      "Follow-up visits",
    ],
    stats: [
      unknown("students", "students supported"),
      unknown("schools", "schools"),
      unknown("tutors", "volunteer tutors"),
    ],
    photo: "girl-at-desk",
    partners: [],
    draft: true,
    published: true,
  },
  {
    slug: "teach-them-initiative",
    number: "02",
    title: "Teach Them Initiative",
    summary: "Forming the next generation in the Word of God, good values and life skills.",
    intro: [
      "Teach Them is our commitment to the next generation. It forms children and young people in the Word of God, good values and practical life skills, so they grow up rooted in faith, confident in who they are and ready to serve.",
      "It also keeps language and heritage alive, so a child growing up in Queensland can still pray in the language of their grandparents.",
    ],
    activities: [
      "Bible lessons and Sunday school",
      "Kinyarwanda language and heritage",
      "Life skills and leadership",
      "Mentoring and service projects",
    ],
    stats: [unknown("children", "children enrolled"), unknown("teachers", "volunteer teachers")],
    photo: "classroom-teal",
    partners: [],
    draft: true,
    published: true,
  },
  {
    slug: "teen-mothers-back-to-school",
    number: "03",
    title: "Teen Mothers Back to School",
    summary: "Walking with young mothers back to class, and staying with them until they finish.",
    intro: [
      "Teenage pregnancy can interrupt a young girl's education and limit her future. Many teen mothers leave school because of stigma, financial difficulties, childcare responsibilities, family pressure and lack of support.",
      "Our goal is to enable teen mothers to return to school, remain in education, and develop the knowledge, skills and confidence to build a better future for themselves and their children.",
    ],
    activities: [
      "School fees, uniforms and materials",
      "Counselling and mentorship",
      "Access to childcare",
      "Life skills and vocational guidance",
    ],
    stats: [
      unknown("returned", "returned to school"),
      unknown("attendance", "attendance", true),
      unknown("sessions", "mentoring sessions"),
    ],
    photo: "girl-writing-behind",
    partners: [],
    draft: false,
    published: true,
  },
  {
    slug: "youth-career-vocational-training-school",
    number: "04",
    title: "Youth Career Vocational Training School",
    summary: "Hands-on skills that lead to real work, steady income and self-respect.",
    intro: [
      "Not every young person's path runs through university, and every path deserves dignity. The Youth Career Vocational Training School gives young people hands-on skills that lead to real work, steady income and self-respect.",
      "Training is paired with mentoring and faith, because a trade builds a living, and character builds a life. Many of our students come to us after school has not worked out, or after hard seasons. Here they find patient teachers, a community that believes in them, and a clear next step.",
    ],
    activities: [
      "Tailoring and carpentry",
      "Digital skills",
      "Mentoring and life skills",
      "Help finding work",
    ],
    stats: [
      unknown("graduates", "graduates"),
      unknown("work", "in work or self-employed", true),
      unknown("trades", "trades taught"),
    ],
    photo: "workshop-carpenter",
    partners: [],
    draft: true,
    published: true,
  },
];

export const closingQuote =
  "Becoming a mother at a young age should not end a girl's opportunity to learn and build a better future.";
