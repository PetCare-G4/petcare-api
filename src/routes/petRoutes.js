const express = require("express");
const router = express.Router();

const {
  createPet,
  getPets,
  getPetById,
  updatePet,
  deletePet,
  getWeightHistory,
  createWeightRecord,
  getVaccines,
  createVaccine,
} = require("../controllers/petController");

// CU-09: Consultar mascotas
router.get("/", getPets);

// CU-14: Consultar historial de peso
router.get("/:pet_id/weights", getWeightHistory);

// CU-15: Registrar peso de una mascota
router.post("/:pet_id/weights", createWeightRecord);

// CU-25: Consultar vacunas de una mascota
router.get("/:pet_id/vaccines", getVaccines);

// CU-26: Registrar una vacuna
router.post("/:pet_id/vaccines", createVaccine);

// CU-10: Consultar detalles de una mascota
router.get("/:pet_id", getPetById);

// CU-11: Registrar una mascota
router.post("/", createPet);

// CU-12: Editar una mascota
router.put("/:pet_id", updatePet);

// CU-13: Eliminar una mascota
router.delete("/:pet_id", deletePet);

module.exports = router;
