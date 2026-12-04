const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");

const {
  updateVaccine,
  deleteVaccine,
} = require("../controllers/petController");

// CU-27: Editar vacuna
router.put("/:vaccine_id", authenticateToken, updateVaccine);

// CU-28: Eliminar vacuna
router.delete("/:vaccine_id", authenticateToken, deleteVaccine);

module.exports = router;
