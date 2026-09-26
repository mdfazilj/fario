const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Fairo database...');

  // 1. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {
      siteName: 'Fairo',
    },
    create: {
      id: 'default',
      siteName: 'Fairo',
      tagline: 'Notes on making things, and the things I make.',
      description: 'A personal website with two rooms: The Journal (blog) and The Shelf (product catalogue).',
      timezone: 'UTC',
    },
  });

  // Clean existing tables in order of foreign key dependencies
  await prisma.waitlistEntry.deleteMany({});
  await prisma.productFeature.deleteMany({});
  await prisma.productMedia.deleteMany({});
  await prisma.productChangelog.deleteMany({});
  await prisma.productTag.deleteMany({});
  await prisma.postTag.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.postRevision.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.tag.deleteMany({});
  await prisma.productType.deleteMany({});
  await prisma.navigationItem.deleteMany({});
  await prisma.subscriber.deleteMany({});
  await prisma.contactMessage.deleteMany({});
  await prisma.activityLog.deleteMany({});

  // 2. Navigation Items
  await prisma.navigationItem.createMany({
    data: [
      { title: 'Updates', url: '/updates', sortOrder: 1, isActive: true },
      { title: 'Stuff', url: '/stuff', sortOrder: 2, isActive: true },
      { title: 'About', url: '/about', sortOrder: 3, isActive: true },
      { title: 'Contact', url: '/contact', sortOrder: 4, isActive: true },
    ],
  });

  // 3. Admin User
  const passwordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@fairo.example' },
    update: { passwordHash },
    create: {
      name: 'Admin',
      email: 'admin@fairo.example',
      passwordHash,
      role: 'admin',
      status: 'active',
    },
  });

  // 4. Product Types with Colors
  const productTypesData = [
    { name: 'eBook', slug: 'ebook', colorHex: '#0F7C8A', sortOrder: 1 },
    { name: 'Template', slug: 'template', colorHex: '#F6B82E', sortOrder: 2 },
    { name: 'Course', slug: 'course', colorHex: '#EE6C57', sortOrder: 3 },
    { name: 'Dataset', slug: 'dataset', colorHex: '#6F63E0', sortOrder: 4 },
    { name: 'Software', slug: 'software', colorHex: '#3FA36B', sortOrder: 5 },
    { name: 'Prompt pack', slug: 'prompt-pack', colorHex: '#3B9AE1', sortOrder: 6 },
    { name: 'Design asset', slug: 'design-asset', colorHex: '#D94F86', sortOrder: 7 },
    { name: 'Other', slug: 'other', colorHex: '#8A93A6', sortOrder: 8 },
  ];

  const productTypes = {};
  for (const pt of productTypesData) {
    const created = await prisma.productType.create({ data: pt });
    productTypes[pt.slug] = created;
  }

  // 5. Categories
  const catNotes = await prisma.category.create({
    data: { name: 'Notes', slug: 'notes', description: 'Reflections on writing and building', type: 'post' },
  });
  const catSystems = await prisma.category.create({
    data: { name: 'Systems', slug: 'systems', description: 'Workflows and tools', type: 'post' },
  });
  const catDesign = await prisma.category.create({
    data: { name: 'Design', slug: 'design', description: 'Interface and visual principles', type: 'post' },
  });

  // 6. Tags
  const tagWriting = await prisma.tag.create({ data: { name: 'Writing', slug: 'writing' } });
  const tagProductivity = await prisma.tag.create({ data: { name: 'Productivity', slug: 'productivity' } });
  const tagWeb = await prisma.tag.create({ data: { name: 'Web', slug: 'web' } });

  // 7. Posts
  const post1 = await prisma.post.create({
    data: {
      title: 'How I plan a week of writing',
      slug: 'how-i-plan-a-week-of-writing',
      excerpt: 'Every Friday I open a blank page and write down what I am curious about. Not what I should write. What I would read on a slow Sunday.',
      contentHtml: `<p>Every Friday I open a blank page and write down what I am curious about. Not what I should write. What I would read on a slow Sunday, if someone else wrote it.</p>
<p>Small, repeatable rituals beat big, heroic sessions. <span class="sidenote-anchor" data-note="A 20-minute daily desk session yields 3,000 polished words every single month without burnout.">Margin note: Ritual vs Intensity</span></p>
<h2>1. The Friday Curiosity Audit</h2>
<p>I start by collecting three fragments from my browser bookmarks and notebook margins. If a single idea survives 48 hours of quiet reflection, it earns a slot on next week's editorial desk.</p>
<div class="callout-block"><p><strong>Key takeaway:</strong> Never write from an empty desk. Always keep a bucket of half-formed ideas ready to simmer.</p></div>
<h2>2. Designing for Long Reading</h2>
<p>Longer essays require breathing space. We use generous white space, comfortable 19px serif body text, and margin notes for secondary thoughts that would otherwise break reader flow.</p>`,
      status: 'published',
      authorId: admin.id,
      categoryId: catNotes.id,
      readingMinutes: 6,
      views: 1420,
      publishedAt: new Date('2026-09-12T10:00:00Z'),
    },
  });

  const post2 = await prisma.post.create({
    data: {
      title: 'What a slow website taught me',
      slug: 'what-a-slow-website-taught-me',
      excerpt: 'Why stripping away heavy JavaScript frameworks restored the delight of publishing online and boosted reader retention.',
      contentHtml: `<p>A website should feel like daylight on paper—fresh, fast, and quiet. When page loads lag behind human thought, readers abandon the conversation.</p>
<p>By enforcing 90+ Lighthouse mobile budgets and lean server rendering, Fairo achieves near-instant transitions.</p>`,
      status: 'published',
      authorId: admin.id,
      categoryId: catSystems.id,
      readingMinutes: 8,
      views: 2890,
      publishedAt: new Date('2026-09-05T14:30:00Z'),
    },
  });

  const post3 = await prisma.post.create({
    data: {
      title: 'A field guide to sidenotes',
      slug: 'a-field-guide-to-sidenotes',
      excerpt: 'How margin notes preserve typographic elegance on large screens while gracefully collapsing inline on mobile devices.',
      contentHtml: `<p>Footnotes force the eye to jump to the page bottom. Sidenotes keep contextual commentary right beside the paragraph it illuminates.</p>`,
      status: 'draft',
      authorId: admin.id,
      categoryId: catDesign.id,
      readingMinutes: 4,
      views: 120,
    },
  });

  // 8. Products
  const prod1 = await prisma.product.create({
    data: {
      title: 'The Weekly Planner',
      slug: 'the-weekly-planner',
      shortDescription: 'A calm system for busy writers to organise essays and projects without overwhelm.',
      descriptionJson: JSON.stringify({
        overview: 'The Weekly Planner is an opinionated framework designed for writers, creators, and independent makers.',
        whatsInside: 'Includes 5 customizable template layouts, weekly goal trackers, and an essay pipeline board.',
        requirements: 'PDF reader or Notion account required.',
      }),
      productTypeId: productTypes['ebook'].id,
      categoryId: catSystems.id,
      status: 'published',
      priceLabel: 'Price shown at launch',
      priceAmountMinor: 1900,
      currency: 'USD',
      version: '1.2',
      fileSize: '24 MB',
      requirements: 'PDF / Notion',
      publishedAt: new Date(),
      features: {
        create: [
          { featureText: '5 Minimalist Weekly Spread Layouts', sortOrder: 1 },
          { featureText: 'Essay Pipeline & Idea Kanban', sortOrder: 2 },
          { featureText: 'Daily Habit & Energy Tracker', sortOrder: 3 },
          { featureText: 'Print-Ready Vector PDF Formats', sortOrder: 4 },
        ],
      },
      changelog: {
        create: [
          { version: '1.2', notes: 'Added dark mode print templates and improved index structure.' },
          { version: '1.0', notes: 'Initial public launch release.' },
        ],
      },
    },
  });

  const prod2 = await prisma.product.create({
    data: {
      title: 'Notion Studio Kit',
      slug: 'notion-studio-kit',
      shortDescription: 'Complete operating system for content, digital products, and subscriber lists.',
      productTypeId: productTypes['template'].id,
      categoryId: catSystems.id,
      status: 'published',
      priceLabel: 'Price shown at launch',
      version: '2.0',
      fileSize: '1.5 MB',
      requirements: 'Notion Free or Pro account',
      publishedAt: new Date(),
      features: {
        create: [
          { featureText: 'Content Calendar with Automated Statuses', sortOrder: 1 },
          { featureText: 'Product Vault & Launch Checklist', sortOrder: 2 },
          { featureText: 'Subscriber CRM & Newsletter Log', sortOrder: 3 },
        ],
      },
    },
  });

  const prod3 = await prisma.product.create({
    data: {
      title: 'Writing Sprint',
      slug: 'writing-sprint',
      shortDescription: 'A 7-day guided sprint to finish and polish your flagship essay.',
      productTypeId: productTypes['course'].id,
      categoryId: catNotes.id,
      status: 'published',
      priceLabel: 'Price shown at launch',
      version: '1.0',
      fileSize: '1.2 GB',
      requirements: 'Web browser and audio player',
      publishedAt: new Date(),
      features: {
        create: [
          { featureText: '7 Concise Video Lessons (10 mins each)', sortOrder: 1 },
          { featureText: 'Interactive Workbook & Prompts', sortOrder: 2 },
        ],
      },
    },
  });

  const prod4 = await prisma.product.create({
    data: {
      title: 'Prompt Pack Vol. 1',
      slug: 'prompt-pack-vol-1',
      shortDescription: '50 curated prompts for deep writing, clarity, and creative breakthroughs.',
      productTypeId: productTypes['prompt-pack'].id,
      categoryId: catNotes.id,
      status: 'published',
      priceLabel: 'Price shown at launch',
      version: '1.0',
      fileSize: '8 MB',
      requirements: 'PDF Reader',
      publishedAt: new Date(),
      features: {
        create: [
          { featureText: '50 Thought-Provoking Prompts', sortOrder: 1 },
          { featureText: 'Markdown & Plain Text Export', sortOrder: 2 },
        ],
      },
    },
  });

  // 9. Sample Waitlist Entries
  await prisma.waitlistEntry.createMany({
    data: [
      { productId: prod1.id, email: 'reader1@example.com' },
      { productId: prod1.id, email: 'maker2@example.com' },
      { productId: prod2.id, email: 'creator3@example.com' },
    ],
  });

  // 10. Sample Subscribers
  await prisma.subscriber.createMany({
    data: [
      { email: 'alex@example.com', status: 'confirmed', source: 'homepage' },
      { email: 'sam@example.com', status: 'confirmed', source: 'journal_footer' },
    ],
  });

  // 11. Sample Activity Log
  await prisma.activityLog.createMany({
    data: [
      { action: 'Published post', entityType: 'Post', entityId: post1.id, meta: JSON.stringify({ title: post1.title }) },
      { action: 'Created product waitlist', entityType: 'Product', entityId: prod1.id, meta: JSON.stringify({ title: prod1.title }) },
      { action: 'User login', entityType: 'User', entityId: admin.id, meta: JSON.stringify({ email: admin.email }) },
    ],
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
