const express = require("express");
const router = express.Router();

const {
  updateVaccine,
  deleteVaccine,
} = require("../controllers/petController");

// CU-27: Editar vacuna
router.put("/:vaccine_id", updateVaccine);

// CU-28: Eliminar vacuna
router.delete("/:vaccine_id", deleteVaccine);

module.exports = router;
