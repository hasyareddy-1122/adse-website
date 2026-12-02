import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database…');

  // ---- Super admin (developers) ----
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@adse.local' },
    update: {},
    create: {
      email: 'superadmin@adse.local',
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
      passwordHash: await bcrypt.hash('SuperAdmin@123', 12),
    },
  });

  // ---- HOD (admin) ----
  await prisma.user.upsert({
    where: { email: 'hod@christ.example.com' },
    update: {},
    create: {
      email: 'hod@christ.example.com',
      name: 'Dr. Department HOD',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash('Hod@12345', 12),
    },
  });

  // ---- Clean up any legacy demo accounts & sample classes/subjects ----
  await prisma.subject.deleteMany({
    where: { code: { in: ['ADS201', 'AIML301', 'DSA202'] } },
  });
  await prisma.classSection.deleteMany({
    where: { name: { in: ['III Semester - Section A', 'V Semester - Section A'] } },
  });
  await prisma.user.deleteMany({
    where: { email: { in: ['faculty@christ.example.com', 'student@christ.example.com'] } },
  });

// ---- Faculty directory from public/faculty.json ----
  const facultyJsonPath = path.join(__dirname, '..', 'public', 'faculty.json');
  let facultyData = [];
  if (fs.existsSync(facultyJsonPath)) {
    facultyData = JSON.parse(fs.readFileSync(facultyJsonPath, 'utf-8'));
    await prisma.facultyProfile.deleteMany();
    for (const f of facultyData) {
      const portfolio = {
        journals: f.journals || [],
        periodicals: f.periodicals || [],
        books: f.books || [],
        conferences: f.conferences || [],
        talks: f.talks || [],
        guiding: f.guiding || [],
        patents: f.patents || [],
        projects: f.projects || [],
        fdp: f.fdp || [],
        awards: f.awards || [],
        consultancy: f.consultancy || [],
        copyrights: f.copyrights || [],
      };
      await prisma.facultyProfile.create({
        data: {
          id: f.id,
          name: f.name,
          department: f.department,
          specialization: f.specialization,
          designation: f.designation || null,
          qualification: f.qualification || null,
          image: f.image || null,
          portfolio,
        },
      });
    }
    console.log(`  ✓ replaced faculty directory with ${facultyData.length} profiles`);
  }

  // ---- Starter site content (editable by super admin) ----
  const content = {
    'home.hero.title': 'Empowering Learning through AIML and Data Science',
    'home.hero.subtitle':
      'Our AIML and Data Science departments offer cutting-edge programs designed to equip students with the skills needed to the future.',
    'announcements': [
      { date: '2026-08-01', text: 'Odd semester classes begin.' },
      { date: '2026-08-20', text: 'Industrial visit registrations open.' },
    ],
    'contact.email': 'hod.ads@christ.example.com',
    'contact.phone': '+91-00000-00000',
  };
  for (const [key, value] of Object.entries(content)) {
    await prisma.siteContent.upsert({
      where: { key },
      update: {},
      create: { key, value: JSON.stringify(value), updatedById: superAdmin.id },
    });
  }

  console.log('\nSeed complete. Active admin accounts:');
  console.log('  SUPER_ADMIN  superadmin@adse.local    / SuperAdmin@123');
  console.log('  ADMIN (HOD)  hod@christ.example.com     / Hod@12345');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());