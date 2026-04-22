import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.appointment.deleteMany();
  await prisma.user.deleteMany();
  await prisma.doctor.deleteMany();

  // Create dummy doctors
  const doctors = await prisma.doctor.createMany({
    data: [
      {
        name: "Dr. Sarah Johnson",
        email: "sarah.johnson@dentwiser.com",
        phone: "+1-555-0101",
        speciality: "General Dentistry",
        bio: "Experienced general dentist with over 10 years of practice",
        imageUrl:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
        gender: "FEMALE",
        isActive: true,
      },
      {
        name: "Dr. Michael Chen",
        email: "michael.chen@dentwiser.com",
        phone: "+1-555-0102",
        speciality: "Orthodontics",
        bio: "Specialist in teeth alignment and braces",
        imageUrl:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
        gender: "MALE",
        isActive: true,
      },
      {
        name: "Dr. Emily Rodriguez",
        email: "emily.rodriguez@dentwiser.com",
        phone: "+1-555-0103",
        speciality: "Cosmetic Dentistry",
        bio: "Expert in dental aesthetics and smile makeovers",
        imageUrl:
          "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
        gender: "FEMALE",
        isActive: true,
      },
      {
        name: "Dr. James Thompson",
        email: "james.thompson@dentwiser.com",
        phone: "+1-555-0104",
        speciality: "Periodontics",
        bio: "Specialist in gum disease and dental implants",
        imageUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
        gender: "MALE",
        isActive: true,
      },
      {
        name: "Dr. Lisa Wang",
        email: "lisa.wang@dentwiser.com",
        phone: "+1-555-0105",
        speciality: "Pediatric Dentistry",
        bio: "Friendly dentist specializing in children's dental care",
        imageUrl:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
        gender: "FEMALE",
        isActive: true,
      },
    ],
  });

  console.log(`Created ${doctors.count} doctors`);

  // Create dummy users
  const users = await prisma.user.createMany({
    data: [
      {
        clerkId: "user_dummy_001",
        email: "john.doe@example.com",
        firstName: "John",
        lastName: "Doe",
        phone: "+1-555-1001",
      },
      {
        clerkId: "user_dummy_002",
        email: "jane.smith@example.com",
        firstName: "Jane",
        lastName: "Smith",
        phone: "+1-555-1002",
      },
      {
        clerkId: "user_dummy_003",
        email: "robert.wilson@example.com",
        firstName: "Robert",
        lastName: "Wilson",
        phone: "+1-555-1003",
      },
      {
        clerkId: "user_dummy_004",
        email: "maria.garcia@example.com",
        firstName: "Maria",
        lastName: "Garcia",
        phone: "+1-555-1004",
      },
    ],
  });

  console.log(`Created ${users.count} users`);

  // Get all doctors and users for creating appointments
  const allDoctors = await prisma.doctor.findMany();
  const allUsers = await prisma.user.findMany();

  // Create dummy appointments
  const appointments = await prisma.appointment.createMany({
    data: [
      {
        date: new Date(Date.now() + 86400000 * 2), // 2 days from now
        time: "09:00",
        duration: 30,
        status: "CONFIRMED",
        reason: "Regular teeth cleaning",
        notes: "Patient has sensitive teeth",
        userId: allUsers[0].id,
        doctorId: allDoctors[0].id,
      },
      {
        date: new Date(Date.now() + 86400000 * 3),
        time: "14:00",
        duration: 45,
        status: "CONFIRMED",
        reason: "Dental checkup",
        notes: "First visit",
        userId: allUsers[1].id,
        doctorId: allDoctors[1].id,
      },
      {
        date: new Date(Date.now() + 86400000 * 5),
        time: "10:30",
        duration: 60,
        status: "CONFIRMED",
        reason: "Braces consultation",
        userId: allUsers[2].id,
        doctorId: allDoctors[2].id,
      },
      {
        date: new Date(Date.now() + 86400000 * 7),
        time: "15:00",
        duration: 30,
        status: "COMPLETED",
        reason: "Emergency visit",
        notes: "Cavity treatment completed",
        userId: allUsers[3].id,
        doctorId: allDoctors[3].id,
      },
      {
        date: new Date(Date.now() + 86400000),
        time: "11:00",
        duration: 30,
        status: "CONFIRMED",
        reason: "Teeth whitening",
        userId: allUsers[0].id,
        doctorId: allDoctors[2].id,
      },
    ],
  });

  console.log(`Created ${appointments.count} appointments`);
  console.log("✅ Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
