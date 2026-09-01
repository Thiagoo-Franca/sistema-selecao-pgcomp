import { eq } from "drizzle-orm"
import { testClient } from "hono/testing"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { app } from "../.."
import { Users } from "../../database/schema"
import { fakeDeps, getFakeDb } from "../../tests/utils"
import {
  TEST_ADMIN,
  TEST_STUDENT,
  TEST_TEACHER,
  createLoginHelper,
  createTestUserWithPasswordHash,
} from "@tcc/tests"

describe("Usuario Routes", async () => {
  const db = await getFakeDb()
  const client = testClient(app(fakeDeps(db)))

  let adminToken: string
  let testStudent: any

  beforeEach(async () => {
    const adminUser = await createTestUserWithPasswordHash(TEST_ADMIN)
    await db.insert(Users).values(adminUser)

    testStudent = await createTestUserWithPasswordHash(TEST_STUDENT)
    await db.insert(Users).values(testStudent)

    const loginResponse = await client.auth.login.$post({
      json: { email: TEST_ADMIN.email, password: TEST_ADMIN.password },
    })
    const loginData = await loginResponse.json()
    adminToken = loginData.token
  })

  afterEach(async () => {
    await db.delete(Users)
  })

  it("should update user role from STUDENT to TEACHER", async () => {
    const userBefore = await db.select().from(Users).where(eq(Users.email, TEST_STUDENT.email)).limit(1)
    expect(userBefore[0].role).toBe("STUDENT")

    const updateResponse = await client.usuario[":id"].$put(
      {
        param: { id: userBefore[0].id.toString() },
        json: {
          nome: testStudent.nome,
          school: testStudent.school,
          academicTitle: testStudent.academicTitle,
          role: "TEACHER" as const,
        },
      },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    )

    expect(updateResponse.status).toBe(200)
    const updatedData = await updateResponse.json()
    expect(updatedData.role).toBe("TEACHER")

    const userAfter = await db.select().from(Users).where(eq(Users.id, userBefore[0].id)).limit(1)
    expect(userAfter[0].role).toBe("TEACHER")
  })

  it("should deny TEACHER from updating user roles", async () => {
    const teacherUser = await createTestUserWithPasswordHash(TEST_TEACHER)
    await db.insert(Users).values(teacherUser)

    const teacherLogin = createLoginHelper(client)
    const teacherToken = await teacherLogin(TEST_TEACHER)

    const userBefore = await db.select().from(Users).where(eq(Users.email, TEST_STUDENT.email)).limit(1)
    const updateResponse = await client.usuario[":id"].$put(
      {
        param: { id: userBefore[0].id.toString() },
        json: {
          nome: testStudent.nome,
          school: testStudent.school,
          academicTitle: testStudent.academicTitle,
          role: "TEACHER" as const,
        },
      },
      { headers: { Authorization: `Bearer ${teacherToken}` } }
    )

    expect(updateResponse.status).toBe(403)
    const userAfter = await db.select().from(Users).where(eq(Users.id, userBefore[0].id)).limit(1)
    expect(userAfter[0].role).toBe("STUDENT")
  })
})

describe("Admin Delete User", async () => {
  const db = await getFakeDb()
  const client = testClient(app(fakeDeps(db)))

  beforeEach(async () => {
    const adminUser = await createTestUserWithPasswordHash(TEST_ADMIN)
    const teacherUser = await createTestUserWithPasswordHash(TEST_TEACHER)
    const studentUser = await createTestUserWithPasswordHash(TEST_STUDENT)
    await db.insert(Users).values([adminUser, teacherUser, studentUser])
  })

  afterEach(async () => {
    await db.delete(Users)
  })

  it("allows admin to delete a user without references", async () => {
    const loginUser = createLoginHelper(client)
    const adminToken = await loginUser(TEST_ADMIN)

    const [userToDelete] = await db.select().from(Users).where(eq(Users.email, TEST_STUDENT.email)).limit(1)
    const res = await client.usuario[":id"].$delete(
      { param: { id: userToDelete.id.toString() }, query: {} },
      { headers: { Authorization: `Bearer ${adminToken}` } }
    )

    expect(res.status).toBe(204)
    const userAfter = await db.select().from(Users).where(eq(Users.id, userToDelete.id)).limit(1)
    expect(userAfter).toHaveLength(0)
  })
})
