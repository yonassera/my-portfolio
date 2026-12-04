import mongoose from "mongoose";

const DEFAULTS = {
  brandName: "yonas.sera",
  name: "Yonas Sera",
  monogram: "YS",
  title: "Full-Stack Developer · Software Engineering Student",
  heroGreeting: "// hello world, I'm",
  heroIntro:
    "I design and build practical web applications end to end, from clean interfaces to reliable APIs and databases.",
  availability: "Open to internships & junior full-stack roles",
  location: "Bahir Dar, Ethiopia",
  photoUrl: "",
  cvUrl: "",
  githubUsername: "",
  socials: {
    github: "",
    linkedin: "",
    telegram: "",
    email: "",
  },
  projectsEyebrow: "projects",
  projectsTitle: "Things I've built",
  projectsDescription:
    "A selection of full-stack work — each one taught me something I use daily. Managed live from my admin dashboard.",
  skillsEyebrow: "skills",
  skillsTitle: "My toolbox",
  skillsDescription:
    "Technologies I reach for — organized by where they live in the stack. No inflated percentages, just honest working knowledge.",
  contactEyebrow: "contact",
  contactTitle: "Let's build something together",
  contactDescription:
    "My inbox is always open — internships, junior roles, collaborations, or just a good conversation about software.",
  footerMessage: "Thanks for visiting — let’s build something together.",
};

const profileSchema = new mongoose.Schema(
  {
    brandName: { type: String, default: DEFAULTS.brandName },
    name: { type: String, required: true },
    monogram: { type: String, default: DEFAULTS.monogram },
    title: { type: String, required: true },
    heroGreeting: { type: String, default: DEFAULTS.heroGreeting },
    heroIntro: { type: String, default: "" },
    availability: { type: String, default: DEFAULTS.availability },
    location: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    cvUrl: { type: String, default: "" },
    githubUsername: { type: String, default: "" },
    socials: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      telegram: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    projectsEyebrow: { type: String, default: DEFAULTS.projectsEyebrow },
    projectsTitle: { type: String, default: DEFAULTS.projectsTitle },
    projectsDescription: { type: String, default: DEFAULTS.projectsDescription },
    skillsEyebrow: { type: String, default: DEFAULTS.skillsEyebrow },
    skillsTitle: { type: String, default: DEFAULTS.skillsTitle },
    skillsDescription: { type: String, default: DEFAULTS.skillsDescription },
    contactEyebrow: { type: String, default: DEFAULTS.contactEyebrow },
    contactTitle: { type: String, default: DEFAULTS.contactTitle },
    contactDescription: { type: String, default: DEFAULTS.contactDescription },
    footerMessage: { type: String, default: DEFAULTS.footerMessage },
  },
  { timestamps: true },
);

const LEGACY_FIELDS = [
  "interests",
  "about",
  "headline",
  "university",
  "degree",
  "graduation",
  "focus",
  "goal",
  "approach",
  "footerTagline",
];

profileSchema.static("getSingleton", async function () {
  let doc = await this.findOne();
  if (!doc) {
    doc = await this.create(DEFAULTS);
    return doc;
  }

  await this.collection.updateOne(
    { _id: doc._id },
    { $unset: Object.fromEntries(LEGACY_FIELDS.map((f) => [f, ""])) },
  );

  let changed = false;
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (key === "socials") continue;
    const current = doc.get(key);
    if (current === undefined || current === null) {
      doc.set(key, value);
      changed = true;
    }
  }
  if (changed) await doc.save();
  return doc;
});

const Profile = mongoose.model("Profile", profileSchema);
export default Profile;
