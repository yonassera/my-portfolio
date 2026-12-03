import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Profile from '../models/Profile.js';

export async function seedIfEmpty() {
  const profile = await Profile.getSingleton();

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      {
        title: 'Portfolio Website',
        description:
          'This very site: a full stack portfolio with a protected admin dashboard, dynamic content from MongoDB, and a contact form with spam protection.',
        category: 'Full Stack',
        status: 'Completed',
        technologies: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
        githubUrl: '',
        demoUrl: '',
        featured: true,
        order: 1,
      },
    ]);
  }

  if ((await Skill.countDocuments()) === 0) {
    const seed = [
      ['Frontend', ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS', 'Bootstrap']],
      ['Backend', ['Node.js', 'Express.js', 'REST APIs']],
      ['Databases', ['MySQL', 'MongoDB']],
      ['Programming Languages', ['JavaScript', 'TypeScript', 'Java', 'Dart']],
      ['Tools & Technologies', ['Git', 'GitHub', 'Docker', 'Linux', 'Postman', 'VS Code']],
    ];
    const docs = [];
    for (const [category, names] of seed) {
      names.forEach((name) => docs.push({ category, name, order: docs.length + 1 }));
    }
    await Skill.insertMany(docs);
  }

  console.log(`Seeded. Profile for: ${profile.name}`);
}
