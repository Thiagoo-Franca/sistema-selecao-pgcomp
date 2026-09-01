import { Users } from "../database/schema"

export const seedTestData = async (db: any) => {
  console.log("🌱 Seeding test data...")

  const adminPasswordHash = "$2b$10$Tc0O8gfKK5QQNCEOaZzQ2uFaekULT0N3mWxaZ/aVp0q29zNBYN79S"
  const usersData = [
    {
      id: 1,
      passwordHash: adminPasswordHash,
      email: "admin@test.com",
      nome: "Admin Test",
      school: "UFBA",
      academicTitle: "Doutor",
      matricula: "ADM123",
      createdAt: new Date(),
      updatedAt: new Date(),
      role: "ADMIN",
    },
    {
      id: 2,
      passwordHash: adminPasswordHash,
      email: "teacher@test.com",
      nome: "Professor Test",
      school: "UFBA",
      academicTitle: "Doutor",
      matricula: "PROF123",
      createdAt: new Date(),
      updatedAt: new Date(),
      role: "TEACHER",
    },
    {
      id: 3,
      passwordHash: adminPasswordHash,
      email: "student@test.com",
      nome: "Aluno Test",
      school: "UFBA",
      academicTitle: "Bacharel",
      matricula: "STU123",
      createdAt: new Date(),
      updatedAt: new Date(),
      role: "STUDENT",
    },
  ] as const

  await db.insert(Users).values(usersData).onConflictDoNothing()
  console.log("✅ Users seeded")
}
