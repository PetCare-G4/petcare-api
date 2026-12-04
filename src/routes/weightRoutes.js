const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");

const {
  updateWeightRecord,
  deleteWeightRecord,
} = require("../controllers/petController");

// CU-16: Editar un registro de peso
router.put("/:weight_id", authenticateToken, updateWeightRecord);

// CU-17: Eliminar un registro de peso
router.delete("/:weight_id", authenticateToken, deleteWeightRecord);

module.exports = router;
