import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Profile from '../models/Profile.js';

async function deduplicateSkills() {
  const duplicates = await Skill.aggregate([
    { $sort: { order: 1, _id: 1 } },
    {
      $group: {
        _id: { category: '$category', name: '$name' },
        ids: { $push: '$_id' },
        count: { $sum: 1 },
      },
    },
    { $match: { count: { $gt: 1 } } },
  ]);
  if (duplicates.length === 0) return;
  const toDelete = duplicates.flatMap((d) => d.ids.slice(1));
  if (toDelete.length > 0) {
    const res = await Skill.deleteMany({ _id: { $in: toDelete } });
    console.log(`Removed ${res.deletedCount} duplicate skill(s).`);
  }
}

export async function seedIfEmpty() {
  const profile = await Profile.getSingleton();

  // Backfill `images` array on existing Project documents in MongoDB Atlas
  const migratedProjects = await Project.updateMany(
    { images: { $exists: false } },
    { $set: { images: [] } }
  );
  if (migratedProjects.modifiedCount > 0) {
    console.log(`Migrated ${migratedProjects.modifiedCount} project(s) with images array.`);
  }

  if ((await Project.countDocuments()) === 0) {
    const defaultProject = {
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
    };
    await Project.updateOne(
      { title: defaultProject.title },
      { $setOnInsert: defaultProject },
      { upsert: true }
    );
  }

  await deduplicateSkills();
  await Skill.syncIndexes();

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
    await Skill.bulkWrite(
      docs.map((doc) => ({
        updateOne: {
          filter: { category: doc.category, name: doc.name },
          update: { $setOnInsert: doc },
          upsert: true,
        },
      })),
      { ordered: false }
    );
  }

  console.log(`Seeded. Profile for: ${profile.name}`);
}
