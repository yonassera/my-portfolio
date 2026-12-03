// Matches server MongoDB models exactly

export interface Profile {
  _id: string;
  brandName: string;
  name: string;
  monogram: string;
  title: string;
  heroGreeting: string;
  heroIntro: string;
  availability: string;
  location: string;
  photoUrl: string;
  cvUrl: string;
  githubUsername: string;
  socials: {
    github: string;
    linkedin: string;
    telegram: string;
    email: string;
  };
  projectsEyebrow: string;
  projectsTitle: string;
  projectsDescription: string;
  skillsEyebrow: string;
  skillsTitle: string;
  skillsDescription: string;
  contactEyebrow: string;
  contactTitle: string;
  contactDescription: string;
  footerMessage: string;
  footerTagline: string;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: "Completed" | "In Progress" | "Planned";
  coverImageUrl: string;
  technologies: string[];
  githubUrl: string;
  demoUrl: string;
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  _id: string;
  category: string;
  name: string;
  order: number;
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface DashboardOverview {
  projects: number;
  skills: number;
  messages: number;
  unreadMessages: number;
}
