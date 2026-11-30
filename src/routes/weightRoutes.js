const express = require("express");
const router = express.Router();

const {
  updateWeightRecord,
  deleteWeightRecord,
} = require("../controllers/petController");

// CU-16: Editar un registro de peso
router.put("/:weight_id", updateWeightRecord);

// CU-17: Eliminar un registro de peso
router.delete("/:weight_id", deleteWeightRecord);

module.exports = router;
