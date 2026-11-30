const express = require("express");
const router = express.Router();

const {
  getMedications,
  createMedication,
} = require("../controllers/petController");

// CU-29: Consultar medicamentos de una mascota
router.get("/:pet_id/medications", getMedications);

// CU-30: Registrar un medicamento para una mascota
router.post("/:pet_id/medications", createMedication);

module.exports = router;
