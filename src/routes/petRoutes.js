const express = require("express");
const router = express.Router();
const authenticateToken = require("../middlewares/authMiddleware");

const {
  createPet,
  getPets,
  getPetById,
  updatePet,
  deletePet,
  deleteAllUserPets,
  getWeightHistory,
  createWeightRecord,
  getVaccines,
  createVaccine,
} = require("../controllers/petController");

// CU-09: Consultar mascotas
router.get("/", authenticateToken, getPets);

// CU-14: Consultar historial de peso
router.get("/:pet_id/weights", authenticateToken, getWeightHistory);

// CU-15: Registrar peso de una mascota
router.post("/:pet_id/weights", authenticateToken, createWeightRecord);

// CU-25: Consultar vacunas de una mascota
router.get("/:pet_id/vaccines", authenticateToken, getVaccines);

// CU-26: Registrar una vacuna
router.post("/:pet_id/vaccines", authenticateToken, createVaccine);

// CU-10: Consultar detalles de una mascota
router.get("/:pet_id", authenticateToken, getPetById);

// CU-11: Registrar una mascota
router.post("/", authenticateToken, createPet);

// CU-12: Editar una mascota
router.put("/:pet_id", authenticateToken, updatePet);

// CU-13: Eliminar una mascota
router.delete("/:pet_id", authenticateToken, deletePet);

// CU-05: Eliminar todas las mascotas de un usuario
router.delete("/account/all", authenticateToken, deleteAllUserPets);

module.exports = router;
