import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const school = await prisma.school.create({
    data: { name: "Greenwood International School (Demo)" },
  });

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const [admin, accountant, frontDesk] = await Promise.all([
    prisma.user.create({
      data: {
        schoolId: school.id,
        email: "admin@demo.school",
        passwordHash,
        role: "SUPER_ADMIN",
        name: "Demo Admin",
      },
    }),
    prisma.user.create({
      data: {
        schoolId: school.id,
        email: "accountant@demo.school",
        passwordHash,
        role: "HEAD_ACCOUNTANT",
        name: "Priya Nair",
      },
    }),
    prisma.user.create({
      data: {
        schoolId: school.id,
        email: "frontdesk@demo.school",
        passwordHash,
        role: "FRONT_DESK",
        name: "Ramesh Kumar",
      },
    }),
  ]);

  const tuition = await prisma.feeComponent.create({
    data: { schoolId: school.id, name: "Tuition Fee", type: "TUITION", isRecurring: true },
  });
  const transport = await prisma.feeComponent.create({
    data: { schoolId: school.id, name: "Transport Fee", type: "TRANSPORT", isRecurring: true },
  });

  const structure = await prisma.feeStructure.create({
    data: {
      schoolId: school.id,
      name: "Grade 6 — Term 2",
      grade: "6",
      academicYear: "2026-27",
      items: {
        create: [
          { feeComponentId: tuition.id, amount: 15000 },
          { feeComponentId: transport.id, amount: 3500 },
        ],
      },
    },
  });

  const studentNames = [
    "Ananya Sharma",
    "Rohan Verma",
    "Diya Patel",
    "Arjun Singh",
    "Kavya Reddy",
  ];

  for (const [i, name] of studentNames.entries()) {
    const student = await prisma.student.create({
      data: {
        schoolId: school.id,
        admissionNo: `GW2026-${100 + i}`,
        name,
        grade: "6",
        section: "A",
      },
    });

    await prisma.studentFeeAssignment.create({
      data: { studentId: student.id, feeStructureId: structure.id },
    });

    await prisma.wallet.create({
      data: { schoolId: school.id, studentId: student.id, balance: 0 },
    });
  }

  console.log("✅ Seeded demo school:", school.name);
  console.log("   Login as:");
  console.log(`     ${admin.email} / demo1234 (super admin)`);
  console.log(`     ${accountant.email} / demo1234 (head accountant / checker)`);
  console.log(`     ${frontDesk.email} / demo1234 (front desk / maker)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
