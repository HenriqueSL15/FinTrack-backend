const request = require("supertest");
const app = require("../../index");
const agent = request.agent(app);

// Transaction integration tests
describe("Transaction integration tests", () => {
  it("should create a new transaction", async () => {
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

    // Criação da transação
    const transactionRes = await agent
      .post(
        `/transaction/${loginRes.body.userWithoutPassword.id}/${categoryRes.body.category.id}`
      )
      .send({
        description: "Viagem",
        amount: 1000,
        type: "expense",
        date: "2025-01-01",
      });

    expect(transactionRes.statusCode).toBe(201);
    expect(transactionRes.body.transaction).toBeDefined();
    expect(transactionRes.body.transaction.amount).toBe(1000);
  });

  it("should not create a transaction with invalid data", async () => {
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

    // Criação da transação com valor inválido
    const transactionRes = await agent
      .post(
        `/transaction/${loginRes.body.userWithoutPassword.id}/${categoryRes.body.category.id}`
      )
      .send({
        description: "Viagem",
        amount: "fasdfasdf",
        type: "expense",
        date: "2025-01-01",
      });

    expect(transactionRes.statusCode).toBe(400);
  });

  it("should list all transactions", async () => {
    // Criação do usuário
    await agent
      .post("/users/register")
      .send({ name: "Test", email: "test@ex.com", password: "123456" });

    // Login na conta recém criada
    const loginRes = await agent
      .post("/users/login")
      .send({ email: "test@ex.com", password: "123456" });

    // Listagem das transações
    const transactionRes = await agent.get(
      `/transaction/${loginRes.body.userWithoutPassword.id}`
    );

    expect(transactionRes.statusCode).toBe(200);
    expect(Array.isArray(transactionRes.body.transactions)).toBe(true);
  });

  it("should delete a transaction", async () => {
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

    // Criação da transação
    const transactionRes = await agent
      .post(
        `/transaction/${loginRes.body.userWithoutPassword.id}/${categoryRes.body.category.id}`
      )
      .send({
        description: "Viagem",
        amount: 1000,
        type: "expense",
        date: "2025-01-01",
      });

    // Deleção da transação
    const deleteRes = await agent.delete(
      `/transaction/${loginRes.body.userWithoutPassword.id}/${transactionRes.body.transaction.id}`
    );

    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body.message).toBe("Transação deletada com sucesso!");
  });
});
