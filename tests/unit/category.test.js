const request = require("supertest");
const app = require("../../index");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();
const jwt = require("jsonwebtoken");

let userId, categoryId, authToken, invalidToken;

// Category Endpoints
describe("Category endpoints", () => {
  beforeEach(async () => {
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();

    const user = await prisma.user.create({
      data: {
        name: "Cat",
        email: "cat@ex.com",
        passwordHash: await bcrypt.hash("123456", 10),
      },
    });
    userId = user.id;
    authToken = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" });
    invalidToken = jwt.sign({ id: 99999, email: "invalido@ex.com" }, process.env.JWT_SECRET, { expiresIn: "15m" });
  });

  afterEach(async () => {
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();
  });

  describe("POST /category", () => {
    it("SUCESSO - cria categoria (201)", async () => {
      const res = await request(app)
        .post("/category").set("Cookie", `accessToken=${authToken}`)
        .send({ name: "Alimentação", type: "expense", userId });
      expect(res.statusCode).toBe(201);
      expect(res.body.category).toBeDefined();
      categoryId = res.body.category.id;
    });

    it("FALHA - tipo inválido(400)", async () => {
      const res = await request(app)
        .post("/category").set("Cookie", `accessToken=${authToken}`)
        .send({ name: "Viagem", type: "invalid_type", userId });
      expect(res.statusCode).toBe(400);
    });

    it("FALHA - campos vazios(400)", async () => {
      const res1 = await request(app)
        .post("/category").set("Cookie", `accessToken=${authToken}`)
        .send({ name: "Viagem", type: "income", userId: "" });

      const res2 = await request(app)
        .post("/category").set("Cookie", `accessToken=${authToken}`)
        .send({ name: "", type: "invalid_type", userId });

      const res3 = await request(app)
        .post("/category").set("Cookie", `accessToken=${authToken}`)
        .send({ name: "Viagem", type: "", userId });

      expect(res1.statusCode).toBe(400);
      expect(res2.statusCode).toBe(400);
      expect(res3.statusCode).toBe(400);
    });

    it("FALHA - categoria já existe(409)", async () => {
      await request(app)
        .post("/category").set("Cookie", `accessToken=${authToken}`)
        .send({ name: "Alimentação", type: "expense", userId });

      const res = await request(app)
        .post("/category").set("Cookie", `accessToken=${authToken}`)
        .send({ name: "Alimentação", type: "expense", userId });

      expect(res.statusCode).toBe(409);
    });

    it("FALHA - usuário não existe(404)", async () => {
      const res = await request(app).post("/category").set("Cookie", `accessToken=${invalidToken}`).send({
        name: "Alimentação",
        type: "expense",
        userId: 99999,
      });

      expect(res.statusCode).toBe(404);
    });
  });

  describe("GET /category/:userId", () => {
    it("SUCESSO - lista categorias (200)", async () => {
      await prisma.category.create({
        data: { name: "Alimentação", type: "expense", userId },
      });
      const res = await request(app).get(`/category/${userId}`).set("Cookie", `accessToken=${authToken}`);
      expect(res.statusCode).toBe(200);
    });

    it("FALHA - usuário não existe(404)", async () => {
      const res = await request(app).get(`/category/99999`).set("Cookie", `accessToken=${invalidToken}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("DELETE /category/:userId/:categoryId", () => {
    it("SUCESSO - deleta categoria", async () => {
      // Create a category to delete
      const category = await prisma.category.create({
        data: { name: "Viagem", type: "expense", userId },
      });
      categoryId = category.id;

      const res = await request(app).delete(
        `/category/${userId}/${categoryId}`
      ).set("Cookie", `accessToken=${authToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Categoria deletada com sucesso!");
    });

    it("FALHA - usuário inválido", async () => {
      const res = await request(app).delete(`/category/99999/${categoryId}`).set("Cookie", `accessToken=${invalidToken}`);
      expect(res.statusCode).toBe(404);
    });

    it("FALHA - categoria inválida", async () => {
      const res = await request(app).delete(`/category/${userId}/99999`).set("Cookie", `accessToken=${authToken}`);
      expect(res.statusCode).toBe(404);
    });
  });
});
