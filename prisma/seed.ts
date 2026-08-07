import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash("Admin123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@cardiora.com" },
    update: {},
    create: { name: "Cardiora Admin", email: "admin@cardiora.com", passwordHash: adminHash, role: "ADMIN" },
  });

  const orgHash = await bcrypt.hash("Organizer123!", 10);
  const organizer = await prisma.user.upsert({
    where: { email: "pat@cardiora.com" },
    update: {},
    create: {
      name: "Pat Rivera",
      email: "pat@cardiora.com",
      passwordHash: orgHash,
      role: "ORGANIZER",
      organizerStatus: "APPROVED",
      organizerPitch: "Running the campus hardware hackathon series.",
    },
  });

  const attendeeHash = await bcrypt.hash("Attendee123!", 10);
  await prisma.user.upsert({
    where: { email: "sam@cardiora.com" },
    update: {},
    create: { name: "Sam Lee", email: "sam@cardiora.com", passwordHash: attendeeHash, role: "ATTENDEE" },
  });

  const existing = await prisma.event.findFirst({ where: { title: "Berea College Hardware Engineering Hackathon 2027" } });
  if (!existing) {
    await prisma.event.create({
      data: {
        organizerId: organizer.id,
        title: "Berea College Hardware Engineering Hackathon 2027",
        description: "Build, innovate, compete. A day of electronics, robotics, embedded systems, and hardware design challenges.",
        venue: "Berea College Science Building, Berea, KY",
        startsAt: new Date("2027-04-12T09:00:00"),
        priceCents: 0,
        capacity: 120,
      },
    });
  }

  console.log("Seeded:");
  console.log("  Admin     -> admin@cardiora.com / Admin123!");
  console.log("  Organizer -> pat@cardiora.com / Organizer123!");
  console.log("  Attendee  -> sam@cardiora.com / Attendee123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
