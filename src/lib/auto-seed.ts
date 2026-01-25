import { PrismaClient } from '@prisma/client';
import { testClients, sampleDocuments, sampleReports } from './seed-data';

let isSeeding = false;
let seedingPromise: Promise<void> | null = null;

/**
 * Auto-seeds the database if it's empty.
 * This is used in production/serverless environments where the database
 * might not be pre-seeded.
 */
export async function ensureSeeded(prisma: PrismaClient): Promise<void> {
  // If already seeding, wait for it to complete
  if (seedingPromise) {
    return seedingPromise;
  }

  // Check if database has any clients
  try {
    const clientCount = await prisma.client.count();
    console.log(`Database check: found ${clientCount} existing clients`);
    if (clientCount > 0) {
      // Database already has data
      return;
    }
  } catch (error: unknown) {
    // Table might not exist yet - need to run migrations
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Database check failed, may need migrations:', errorMessage);
    // Don't return - try to seed anyway in case the error is transient
    // The seeding will fail gracefully if tables don't exist
    if (errorMessage.includes('does not exist') || errorMessage.includes('relation')) {
      console.log('Tables may not exist yet - skipping auto-seed');
      return;
    }
  }

  // Start seeding
  if (isSeeding) {
    return;
  }

  isSeeding = true;
  console.log('Starting database auto-seed...');
  seedingPromise = seedDatabase(prisma);

  try {
    await seedingPromise;
    console.log('Database auto-seed completed successfully');
  } catch (error) {
    console.error('Database auto-seed failed:', error);
  } finally {
    isSeeding = false;
    seedingPromise = null;
  }
}

async function seedDatabase(prisma: PrismaClient): Promise<void> {
  console.log('Auto-seeding database with demo data...');

  try {
    for (const clientData of testClients) {
      // Create client
      const client = await prisma.client.create({
        data: {
          name: clientData.name,
          email: clientData.email,
          phone: clientData.phone,
          address: clientData.address,
          dateOfBirth: clientData.dateOfBirth,
          notes: clientData.notes,
          status: clientData.status,
          profile: clientData.profile,
        },
      });

      console.log(`Created client: ${client.name}`);

      // Create documents for this client
      const docs = sampleDocuments[clientData.name] || [];
      for (const doc of docs) {
        await prisma.document.create({
          data: {
            clientId: client.id,
            filename: doc.filename,
            fileType: 'txt',
            filePath: `uploads/${client.id}/${doc.filename}`,
            fileSize: Buffer.byteLength(doc.content),
            category: doc.category,
            description: `${doc.category === 'fact_find' ? 'Fact find document' : 'Meeting notes'} for ${client.name}`,
            isParsed: true,
            parsedData: JSON.stringify({
              documentType: doc.category,
              summary: `Sample ${doc.category} for ${client.name}`,
              rawExtractedText: doc.content,
            }),
          },
        });
      }

      // Create report if exists for this client
      const reportData = sampleReports[clientData.name];
      if (reportData) {
        const report = await prisma.report.create({
          data: {
            clientId: client.id,
            title: reportData.title,
            status: reportData.status,
            currentVersion: 1,
          },
        });

        await prisma.reportVersion.create({
          data: {
            reportId: report.id,
            version: 1,
            content: JSON.stringify(reportData.content),
            changes: 'Initial AI-generated report',
            createdBy: 'AI Generator',
          },
        });

        console.log(`Created report: ${reportData.title}`);
      }
    }

    console.log('Auto-seeding complete!');
  } catch (error) {
    console.error('Auto-seeding failed:', error);
    throw error;
  }
}
