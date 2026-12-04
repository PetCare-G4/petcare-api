const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");

const {
  updateMedication,
  deleteMedication,
} = require("../controllers/petController");

// CU-31: Editar un medicamento
router.put("/:medication_id", authenticateToken, updateMedication);

// CU-32: Eliminar un medicamento
router.delete("/:medication_id", authenticateToken, deleteMedication);

module.exports = router;
