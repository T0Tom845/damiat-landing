import { Prisma, PrismaClient } from '@prisma/client';
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auth } from '../src/auth.js';
import { buildPartnerLogoFilename, getPartnersUploadDir } from '../src/lib/partner-logo.js';
import { AGRO_HOLDING_SLUG, agroHoldingCaseContent } from './seed-data/agro-holding-case.js';
import { YUG_FRUIT_SLUG, yugFruitCaseContent } from './seed-data/yug-fruit-case.js';
import {
  AGROTECH_SLUG,
  GOLDEN_POTATO_SLUG,
  WEBINAR_INDEX_SLUG,
  agrotechEventContent,
  goldenPotatoEventContent,
  webinarIndexEventContent,
} from './seed-data/events.js';
import { partnerSeeds } from './seed-data/partners.js';
import {
  readSeedAdminPassword,
  SEED_ADMIN_EMAIL,
  updateCredentialPassword,
} from './seed-admin-password.js';

const prisma = new PrismaClient();
const seedDir = path.dirname(fileURLToPath(import.meta.url));
const repoPartnersDir = path.resolve(seedDir, '../../../Partners');

if (process.env.NODE_ENV === 'production' && process.env.DAMIAT_ALLOW_SEED !== '1') {
  console.error(
    'Refusing to seed production database. Set DAMIAT_ALLOW_SEED=1 only for intentional first-time setup.',
  );
  process.exit(1);
}

const adminPassword = readSeedAdminPassword();

const SEED_USERS = [
  {
    email: SEED_ADMIN_EMAIL,
    password: adminPassword,
    name: 'Администратор',
    role: 'admin',
    organization: 'DAMIAT',
  },
  {
    email: 'user@damiat.ru',
    password: 'user1234',
    name: 'Оператор склада',
    role: 'user',
    organization: 'ООО «Агро холдинг»',
  },
] as const;

async function seedPartners() {
  await mkdir(getPartnersUploadDir(), { recursive: true });

  let sortOrder = 0;
  for (const seed of partnerSeeds) {
    const existing = await prisma.partner.findFirst({ where: { name: seed.name } });
    if (existing) {
      console.info(`Partner already exists: ${seed.name}`);
      continue;
    }

    const record = await prisma.partner.create({
      data: {
        name: seed.name,
        sortOrder,
      },
    });
    sortOrder += 1;

    const logoFilename = buildPartnerLogoFilename(record.id, seed.ext);
    const sourcePath = path.join(repoPartnersDir, seed.file);
    await copyFile(sourcePath, path.join(getPartnersUploadDir(), logoFilename));
    await prisma.partner.update({
      where: { id: record.id },
      data: { logoFilename },
    });

    console.info(`Seeded partner: ${seed.name}`);
  }
}

async function main() {
  for (const seedUser of SEED_USERS) {
    const existing = await prisma.user.findUnique({ where: { email: seedUser.email } });

    if (!existing) {
      await auth.api.signUpEmail({
        body: {
          email: seedUser.email,
          password: seedUser.password,
          name: seedUser.name,
        },
      });
    } else if (seedUser.email === SEED_ADMIN_EMAIL) {
      await updateCredentialPassword(prisma, existing.id, seedUser.password);
    }

    await prisma.user.update({
      where: { email: seedUser.email },
      data: {
        role: seedUser.role,
        organization: seedUser.organization,
        name: seedUser.name,
        emailVerified: true,
        passwordStatus: 'active',
      },
    });

    console.info(`Seeded user: ${seedUser.email} (${seedUser.role})`);
  }

  console.info(`Admin login: ${SEED_ADMIN_EMAIL} (password from DAMIAT_SEED_ADMIN_PASSWORD)`);

  await prisma.caseStudy.upsert({
    where: { slug: AGRO_HOLDING_SLUG },
    create: {
      slug: AGRO_HOLDING_SLUG,
      title: 'ООО «Агро холдинг»',
      status: 'published',
      seoTitle: 'Кейс: ООО «Агро холдинг» — DAMIAT',
      content: agroHoldingCaseContent as unknown as Prisma.InputJsonValue,
    },
    update: {
      title: 'ООО «Агро холдинг»',
      status: 'published',
      seoTitle: 'Кейс: ООО «Агро холдинг» — DAMIAT',
      content: agroHoldingCaseContent as unknown as Prisma.InputJsonValue,
    },
  });

  console.info(`Seeded case study: ${AGRO_HOLDING_SLUG}`);

  await prisma.caseStudy.upsert({
    where: { slug: YUG_FRUIT_SLUG },
    create: {
      slug: YUG_FRUIT_SLUG,
      title: 'АО «ЮгФрут»',
      status: 'published',
      seoTitle: 'Кейс: АО «ЮгФрут» — хранение яблок с DAMIAT',
      content: yugFruitCaseContent as unknown as Prisma.InputJsonValue,
    },
    update: {
      title: 'АО «ЮгФрут»',
      status: 'published',
      seoTitle: 'Кейс: АО «ЮгФрут» — хранение яблок с DAMIAT',
      content: yugFruitCaseContent as unknown as Prisma.InputJsonValue,
    },
  });

  console.info(`Seeded case study: ${YUG_FRUIT_SLUG}`);

  const eventSeeds = [
    {
      slug: AGROTECH_SLUG,
      title: 'AgroTech — стенд DAMIAT',
      seoTitle: 'AgroTech — стенд DAMIAT, демонстрация КГС',
      content: agrotechEventContent,
    },
    {
      slug: GOLDEN_POTATO_SLUG,
      title: 'Golden Potato',
      seoTitle: 'Golden Potato: практики хранения и снижение потерь',
      content: goldenPotatoEventContent,
    },
    {
      slug: WEBINAR_INDEX_SLUG,
      title: 'Вебинар DAMIAT',
      seoTitle: 'Вебинар: управляйте экономикой хранения под ваш объём',
      content: webinarIndexEventContent,
    },
  ] as const;

  for (const eventSeed of eventSeeds) {
    await prisma.eventItem.upsert({
      where: { slug: eventSeed.slug },
      create: {
        slug: eventSeed.slug,
        title: eventSeed.title,
        status: 'published',
        seoTitle: eventSeed.seoTitle,
        content: eventSeed.content as unknown as Prisma.InputJsonValue,
      },
      update: {
        title: eventSeed.title,
        status: 'published',
        seoTitle: eventSeed.seoTitle,
        content: eventSeed.content as unknown as Prisma.InputJsonValue,
      },
    });

    console.info(`Seeded event: ${eventSeed.slug}`);
  }

  await seedPartners();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
