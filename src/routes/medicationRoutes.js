const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");

const {
  getMedications,
  createMedication,
} = require("../controllers/petController");

// CU-29: Consultar medicamentos de una mascota
router.get("/:pet_id/medications", authenticateToken, getMedications);

// CU-30: Registrar un medicamento para una mascota
router.post("/:pet_id/medications", authenticateToken, createMedication);

module.exports = router;
