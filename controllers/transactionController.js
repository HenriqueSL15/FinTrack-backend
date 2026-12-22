const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Cria nova transação
exports.createTransaction = async (req, res) => {
  const { description, amount, type, date, goalId } = req.body;
  const { categoryId } = req.params;
  const userId = req.user.id;

  // Verifica se algum campo está vazio
  const isEmpty = !description || !amount || !type;

  // Se estiver vazio, retorna erro
  if (isEmpty) {
    return res.status(400).json({ message: "Preencha todos os campos" });
  }

  const possibleTypes = ["income", "expense", "goal"];

  // Verifica se o type é válido
  if (!possibleTypes.includes(type.toLowerCase())) {
    return res.status(400).json({ message: "Tipo inválido" });
  }

  if (type.toLowerCase() === "goal" && !goalId) {
    return res.status(400).json({
      message: "ID do objetivo é obrigatório para transações do tipo 'goal'",
    });
  }

  try {
    // Verifica se o usuário existe
    if (
      !(await prisma.user.findUnique({
        where: {
          id: Number(userId),
        },
      }))
    ) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    // Verifica se a categoria existe
    if (
      !(await prisma.category.findUnique({
        where: {
          id: Number(categoryId),
        },
      }))
    ) {
      return res.status(404).json({ message: "Categoria não encontrada" });
    }

    // Cria a transação
    const transaction = await prisma.transaction.create({
      data: {
        description,
        amount,
        type: type.toLowerCase(),
        userId: Number(userId),
        categoryId: Number(categoryId),
        date: new Date(date),
      },
    });

    res
      .status(201)
      .json({ message: "Transação criada com sucesso!", transaction });
  } catch (err) {
    console.error("Erro ao criar transação:", err);
    return res.status(500).json({
      message: "Erro ao criar transação",
      error: err.message,
    });
  }
};

// Cria tarnsações de parcelamento
exports.createInstallment = async(req,res) => {
  const {description, amount, type, installments, date, installmentRate = 0} = req.body;
  const {categoryId} = req.params;
  const userId = req.user.id;

  // Verifica se algum campo está vazio
  const isEmpty = !description || !amount || !type;

  // Se estiver vazio, retorna erro
  if (isEmpty) {
    return res.status(400).json({ message: "Preencha todos os campos" });
  }

  const possibleTypes = ["income", "expense"];

  // Verifica se o type é válido
  if (!possibleTypes.includes(type.toLowerCase())) {
    return res.status(400).json({ message: "Tipo inválido" });
  }

  try {
    // Verifica se o usuário existe
    if (
      !(await prisma.user.findUnique({
        where: {
          id: Number(userId),
        },
      }))
    ) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }

    // Verifica se a categoria existe
    if (
      !(await prisma.category.findUnique({
        where: {
          id: Number(categoryId),
        },
      }))
    ) {
      return res.status(404).json({ message: "Categoria não encontrada" });
    }
    const originalDate = new Date(date)

    // Plano de parcelamento
    const plan = await prisma.installmentPlan.create({
      data:{
        description,
        principalAmount: Number(amount),
        interestRate: Number(installmentRate),
        installmentCount: Number(installments),
        startDate: originalDate,
        userId: Number(userId),
        categoryId: Number(categoryId),
      }
    })

    const transactions = []

    for(let i = 0;i < installments; i++) {
      const newDate = new Date(originalDate)
      newDate.setMonth(newDate.getMonth() + i)

      const n = Number(installments);
      const r = Number(installmentRate);

      let installmentAmount = 0;
      if(installmentRate) installmentAmount = amount * ((r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
      else installmentAmount = (amount / Number(installments));

      // Cria a transação
      const transaction = await prisma.transaction.create({
        data: {
          description: `${description} (${i + 1}/${installments})`,
          amount: installmentAmount,
          type: type.toLowerCase(),
          userId: Number(userId),
          categoryId: Number(categoryId),
          date: newDate,
          installmentPlanId: plan.id,
          installmentPlanNumber: i + 1
        },
      });

      transactions.push(transaction)
    }

    res
      .status(201)
      .json({ message: "Empréstimo/Parcelamento criado com sucesso!", plan, transactions });
  } catch (err) {
    console.error("Erro ao criar transação:", err);
    return res.status(500).json({
      message: "Erro ao criar transação",
      error: err.message,
    });
  }
}

// Delete uma transação
exports.deleteOneTransaction = async (req, res) => {
  const { transactionId } = req.params;
  const userId = req.user.id;

  // Verifica se o usuáio existe
  const user = await prisma.user.findUnique({
    where: {
      id: Number(userId),
    },
  });

  // Retona um erro caso o usuário não exista
  if (!user) {
    return res.status(404).json({ message: "Usuário não encontrado" });
  }

  const transaction = await prisma.transaction.findFirst({
    where: {
      userId: Number(userId),
      id: Number(transactionId),
    },
  });

  // Retorna um erro caso a transação não exista
  if (!transaction) {
    return res.status(404).json({ message: "Transação não encontrada" });
  }

  // Deleta a transação
  await prisma.transaction.delete({
    where: {
      id: Number(transactionId),
      userId: Number(userId),
    },
  });

  return res
    .status(200)
    .json({ message: "Transação deletada com sucesso!", transaction });
};

// Retorna todas as transações de um usuário
exports.getTransactions = async (req, res) => {
  const userId = req.user.id;

  // Verifica se o usuário existe
  if (
    !(await prisma.user.findUnique({
      where: {
        id: Number(userId),
      },
    }))
  ) {
    return res.status(404).json({ message: "Usuário não encontrado" });
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: Number(userId),
    },
    include: {
      category: true,
      goal: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return res.status(200).json({ transactions });
};
