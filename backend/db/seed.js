const bcryptjs = require('bcryptjs');
const User = require('../models/User.js');

async function seedDatabase() {
  try {
    const existingCount = await User.count();

    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} user(s). Skipping seed.`);
      return;
    }

    const saltRounds = 10;

    const demoUsers = [
      {
        email: 'admin@core.ai',
        username: 'Admin User',
        passwordHash: bcryptjs.hashSync('Admin123!', saltRounds),
        role: 'Admin',
      },
      {
        email: 'qual@core.ai',
        username: 'Qual Manager',
        passwordHash: bcryptjs.hashSync('Qual123!', saltRounds),
        role: 'Qualifications',
      },
      {
        email: 'reviewer@core.ai',
        username: 'Reviewer',
        passwordHash: bcryptjs.hashSync('Review123!', saltRounds),
        role: 'Reviewer',
      },
      {
        email: 'viewer@core.ai',
        username: 'Viewer',
        passwordHash: bcryptjs.hashSync('View123!', saltRounds),
        role: 'Viewer',
      },
    ];

    const createdUsers = await User.bulkCreate(demoUsers);
    console.log(`Seeded ${createdUsers.length} demo user(s) successfully.`);

    for (const user of createdUsers) {
      console.log(`  - ${user.email} (${user.role})`);
    }
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

module.exports = { seedDatabase };
