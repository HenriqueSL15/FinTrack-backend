const express = require("express");
const router = express.Router();

const {
  transactionValidator,
  validateRequest,
  installmentValidator,
} = require("../middleware/validator.js");
const transactionController = require("../controllers/transactionController.js");
const { authenticateUser } = require("../middleware/auth.js");

router.use(authenticateUser);

// Rota: POST /transaction/:userId/:categoryId
router.post(
  "/:userId/:categoryId",
  transactionValidator.create,
  validateRequest,
  transactionController.createTransaction
);

// Rota: POST /transaction/installment/:userId/:categoryId
router.post("/installment/:userId/:categoryId", installmentValidator.create, validateRequest, transactionController.createInstallment);

// Rota: DELETE /transaction/:userId/:transactionId
router.delete(
  "/:userId/:transactionId",
  transactionValidator.delete,
  validateRequest,
  transactionController.deleteOneTransaction
);

// Rota: GET /transaction/:userId
router.get(
  "/:userId",
  transactionValidator.get,
  validateRequest,
  transactionController.getTransactions
);

module.exports = router;
