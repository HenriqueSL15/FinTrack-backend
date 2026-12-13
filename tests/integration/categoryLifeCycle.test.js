const request = require("supertest");
const app = require("../../index");
const agent = request.agent(app);

// Category integration tests
describe("Category integration tests", () => {
  it("should create a new category", async () => {
    // Criação do usuário
    await agent
      .post("/users/register")
      .send({ name: "Test", email: "test@ex.com", password: "123456" });

    // Login na conta recém criada
    const loginRes = await agent
      .post("/users/login")
      .send({ email: "test@ex.com", password: "123456" });

    // Criação da categoria
    const categoryRes = await agent.post("/category").send({
      name: "Viagem",
      type: "expense",
      userId: loginRes.body.userWithoutPassword.id,
    });

    expect(categoryRes.statusCode).toBe(201);
    expect(categoryRes.body.category).toBeDefined();
    expect(categoryRes.body.category.name).toBe("Viagem");
  });

  it("should list all categories", async () => {
    // Criação do usuário
    await agent
      .post("/users/register")
      .send({ name: "Test", email: "test@ex.com", password: "123456" });

    // Login na conta recém criada
    const loginRes = await agent
      .post("/users/login")
      .send({ email: "test@ex.com", password: "123456" });

    // Listagem das categorias
    const categoryRes = await agent.get(
      `/category/${loginRes.body.userWithoutPassword.id}`
    );

    expect(categoryRes.statusCode).toBe(200);
    expect(Array.isArray(categoryRes.body.categories)).toBe(true);
  });

  it("should delete a category", async () => {
    // Criação do usuário
    await agent
      .post("/users/register")
      .send({ name: "Test", email: "test@ex.com", password: "123456" });

    // Login na conta recém criada
    const loginRes = await agent
      .post("/users/login")
      .send({ email: "test@ex.com", password: "123456" });

    // Criação da categoria
    const categoryRes = await agent.post("/category").send({
      name: "Viagem",
      type: "expense",
      userId: loginRes.body.userWithoutPassword.id,
    });

    // Atualização da categoria
    const deleteRes = await agent.delete(
      `/category/${loginRes.body.userWithoutPassword.id}/${categoryRes.body.category.id}`
    );

    expect(deleteRes.statusCode).toBe(200);
  });

  it("should delete a category", async () => {
    // Criação do usuário
    await agent
      .post("/users/register")
      .send({ name: "Test", email: "test@ex.com", password: "123456" });

    // Login na conta recém criada
    const loginRes = await agent
      .post("/users/login")
      .send({ email: "test@ex.com", password: "123456" });

    // Criação da categoria
    const categoryRes = await agent.post("/category").send({
      name: "Viagem",
      type: "expense",
      userId: loginRes.body.userWithoutPassword.id,
    });

    // Deleção da categoria
    const deleteRes = await agent.delete(
      `/category/${loginRes.body.userWithoutPassword.id}/${categoryRes.body.category.id}`
    );

    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body.message).toBe("Categoria deletada com sucesso!");
  });
});
