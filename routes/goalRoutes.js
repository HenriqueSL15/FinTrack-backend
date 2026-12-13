const express = require("express");
const router = express.Router();

const {
  goalValidator,
  validateRequest,
} = require("../middleware/validator.js");
const goalController = require("../controllers/goalController.js");
const { authenticateUser } = require("../middleware/auth.js");

router.use(authenticateUser);

// Rota: POST /goal/:userId
router.post(
  "/:userId",
  goalValidator.create,
  validateRequest,
  goalController.createGoal
);

// Rota: GET /goal/:userId
router.get(
  "/:userId",
  goalValidator.get,
  validateRequest,
  goalController.getGoals
);

// Rota: PUT /goal/:userId/:goalId
router.put(
  "/:userId/:goalId",
  goalValidator.update,
  validateRequest,
  goalController.updateGoal
);

// Rota: DELETE /goal/:userId/:goalId/:percentage
router.delete(
  "/:userId/:goalId/:percentage",
  goalValidator.delete,
  validateRequest,
  goalController.deleteGoal
);

module.exports = router;
