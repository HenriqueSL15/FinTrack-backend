# FinTrack - Backend (API)

API RESTful do **FinTrack**, responsável pela autenticação de usuários, gerenciamento de categorias, transações (incluindo parcelamentos/empréstimos), orçamentos mensais e objetivos financeiros.

## 🔗 Links
- **Aplicação ao vivo:** [fintrackbr.netlify.app](https://fintrackbr.netlify.app)
- **Repositório do Frontend:** [FinTrack Frontend](https://github.com/HenriqueSL15/FinTrack-Site-de-analise-financeira)

## 🚀 Tecnologias Utilizadas
- **Node.js** e **Express 5**
- **Prisma ORM** com **PostgreSQL**
- **JWT** e **Cookie-parser** (autenticação via cookies `httpOnly` com `accessToken` e `refreshToken`)
- **Bcryptjs** (criptografia de senhas)
- **Express Validator** (validação de requisições)
- **CORS** e **Dotenv**
- **Jest** e **Supertest** (testes unitários e de integração)
- **GitHub Actions** (CI para execução automática de migrations e testes)

## 🗂️ Estrutura do Banco de Dados (Prisma)
- **User:** dados do usuário, tema (`light`, `dark`, `system`) e moeda (`BRL`, `USD`, `EUR`).
- **Category:** categorias personalizadas de `income`, `expense` e `goal`.
- **Transaction:** movimentações financeiras vinculadas a usuário, categoria, objetivo ou plano de parcelamento.
- **InstallmentPlan:** planos de parcelamento/empréstimo (suporte a divisão linear sem juros e cálculo pela Tabela Price com taxa mensal).
- **Budget:** limites mensais de gastos por categoria.
- **Goal:** metas financeiras com controle de saldo, progresso e status (`active`, `completed`, `expired`).

## 📌 Principais Endpoints

> Rotas marcadas com 🔒 exigem autenticação via cookie `accessToken`.

### Usuários (`/users`)
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/users/register` | Cadastra um novo usuário |
| `POST` | `/users/login` | Autentica e define os cookies de sessão |
| `POST` | `/users/logout` | Encerra a sessão e limpa os cookies |
| `POST` | `/users/refresh-token` | Renova os tokens de acesso |
| `GET` | `/users/me` 🔒 | Retorna os dados do usuário autenticado |
| `GET` | `/users/:userId` 🔒 | Retorna um usuário específico |
| `PUT` | `/users/:userId` 🔒 | Atualiza preferências (`theme` e `currency`) |

### Categorias (`/category`) 🔒
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/category` | Cria uma nova categoria |
| `GET` | `/category/:userId` | Lista todas as categorias do usuário |
| `DELETE` | `/category/:userId/:categoryId` | Deleta uma categoria |

### Transações e Parcelamentos (`/transaction`) 🔒
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/transaction/:userId/:categoryId` | Cria uma transação simples |
| `POST` | `/transaction/installment/:userId/:categoryId` | Cria um plano de parcelamento/empréstimo e suas parcelas |
| `GET` | `/transaction/:userId` | Lista todas as transações do usuário |
| `DELETE` | `/transaction/:userId/:transactionId` | Deleta uma transação |

### Orçamentos (`/budget`) 🔒
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/budget/:userId/:categoryId` | Cria um orçamento mensal para uma categoria |
| `GET` | `/budget/:userId` | Lista todos os orçamentos do usuário |
| `DELETE` | `/budget/:userId/:budgetId` | Deleta um orçamento |

### Objetivos (`/goal`) 🔒
| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/goal/:userId` | Cria um novo objetivo financeiro |
| `GET` | `/goal/:userId` | Lista todos os objetivos do usuário |
| `PUT` | `/goal/:userId/:goalId` | Atualiza dados, status ou valor reservado (com validação de saldo) |
| `DELETE` | `/goal/:userId/:goalId/:percentage` | Deleta um objetivo (estornando o valor caso não concluído) |

## ⚙️ Como Rodar Localmente

1. **Clone o repositório e instale as dependências:**
   ```bash
   git clone [https://github.com/HenriqueSL15/FinTrack-backend.git](https://github.com/HenriqueSL15/FinTrack-backend.git)
   cd FinTrack-backend
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   Crie um banco PostgreSQL local (ou em nuvem) e adicione um arquivo `.env` na raiz do projeto com:
   ```env
   DATABASE_URL="postgresql://usuario:senha@localhost:5432/fintrack"
   JWT_SECRET="sua_chave_jwt"
   REFRESH_SECRET="sua_chave_refresh"
   PORT=3000
   ```

3. **Crie as tabelas no banco (migrations do Prisma):**
   ```bash
   npx prisma migrate deploy
   ```

4. **Inicie o servidor em modo de desenvolvimento:**
   ```bash
   npm run dev
   ```
## 🧪 Testes

Os testes unitários e de integração utilizam **Jest** e **Supertest**. Para rodar localmente, crie um arquivo `.env.test` apontando para um banco de testes separado (os testes limpam o banco a cada execução) e execute:

```bash
npm test
```

O repositório também conta com workflows no **GitHub Actions** que executam as migrations e toda a suíte de testes automaticamente a cada push na branch `main`.
