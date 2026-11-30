const express = require("express");
const router = express.Router();

const {
  updateMedication,
  deleteMedication,
} = require("../controllers/petController");

// CU-31: Editar un medicamento
router.put("/:medication_id", updateMedication);

// CU-32: Eliminar un medicamento
router.delete("/:medication_id", deleteMedication);

module.exports = router;
