const request = require("supertest");
const app = require("../../index");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();
const jwt = require("jsonwebtoken");

let userId, categoryId, budgetId, authToken, invalidToken;

// Budget Endpoints
describe("Budget endpoints", () => {
  beforeEach(async () => {
    await prisma.budget.deleteMany();
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();

    
    const user = await prisma.user.create({
      data: {
        name: "Budget",
        email: "budget@ex.com",
        passwordHash: await bcrypt.hash("123456", 10),
      },
    });
    userId = user.id;
    const category = await prisma.category.create({
      data: { name: "Alimentação", type: "expense", userId },
    });
    categoryId = category.id;
    authToken = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" });
    invalidToken = jwt.sign({ id: 99999, email: "invalido@ex.com" }, process.env.JWT_SECRET, { expiresIn: "15m" });
  });

  afterEach(async () => {
    await prisma.budget.deleteMany();
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();
  });

  describe("POST /budget/:userId/:categoryId", () => {
    it("SUCESSO - cria orçamento", async () => {
      const res = await request(app)
        .post(`/budget/${userId}/${categoryId}`).set("Cookie", `accessToken=${authToken}`)
        .send({ monthYear: "2024-06-01T00:00:00.000Z", limitAmount: 1000 });
      expect(res.statusCode).toBe(201);
      expect(res.body.budget).toBeDefined();
      budgetId = res.body.budget.id;
    });

    it("FALHA - campos vazios", async () => {
      const res1 = await request(app)
        .post(`/budget/${userId}/${categoryId}`).set("Cookie", `accessToken=${authToken}`)
        .send({ monthYear: "", limitAmount: 1000 });

      const res2 = await request(app)
        .post(`/budget/${userId}/${categoryId}`).set("Cookie", `accessToken=${authToken}`)
        .send({ monthYear: "2024-06-01T00:00:00.000Z", limitAmount: "" });

      expect(res1.statusCode).toBe(400);
      expect(res2.statusCode).toBe(400);
    });

    it("FALHA - usuário inválido", async () => {
      const res = await request(app)
        .post(`/budget/99999/${categoryId}`).set("Cookie", `accessToken=${invalidToken}`)
        .send({ monthYear: "2024-06-01T00:00:00.000Z", limitAmount: 1000 });

      expect(res.statusCode).toBe(404);
    });

    it("FALHA - categoria inválida", async () => {
      const res = await request(app)
        .post(`/budget/${userId}/99999`).set("Cookie", `accessToken=${authToken}`)
        .send({ monthYear: "2024-06-01T00:00:00.000Z", limitAmount: 1000 });

      expect(res.statusCode).toBe(404);
    });
  });

  describe("GET /budget/:userId", () => {
    it("SUCESSO - lista orçamentos", async () => {
      await prisma.budget.create({
        data: {
          monthYear: new Date("2024-06-01T00:00:00.000Z"),
          limitAmount: 1000,
          userId,
          categoryId,
        },
      });
      const res = await request(app).get(`/budget/${userId}`).set("Cookie", `accessToken=${authToken}`);
      expect(res.statusCode).toBe(200);
    });

    it("FALHA - usuário inválido", async () => {
      const res = await request(app).get(`/budget/99999`).set("Cookie", `accessToken=${invalidToken}`);
      expect(res.statusCode).toBe(404);
    });

    it("FALHA - usuário não existe", async () => {
      const res = await request(app).get(`/budget/0`).set("Cookie", `accessToken=${invalidToken}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("DELETE /budget/:userId/:budgetId", () => {
    it("SUCESSO - deleta orçamento", async () => {
      // Create a budget to delete
      const budget = await prisma.budget.create({
        data: {
          monthYear: new Date("2024-06-01T00:00:00.000Z"),
          limitAmount: 500,
          userId,
          categoryId,
        },
      });
      budgetId = budget.id;

      const res = await request(app).delete(`/budget/${userId}/${budgetId}`).set("Cookie", `accessToken=${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Orçamento deletado com sucesso!");
    });

    it("FALHA - usuário inválido", async () => {
      const res = await request(app).delete(`/budget/99999/${budgetId}`).set("Cookie", `accessToken=${invalidToken}`);
      expect(res.statusCode).toBe(404);
    });

    it("FALHA - orçamento inválido", async () => {
      const res = await request(app).delete(`/budget/${userId}/99999`).set("Cookie", `accessToken=${authToken}`);
      expect(res.statusCode).toBe(404);
    });
  });
});
