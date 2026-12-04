const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");

const {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  createEventRecurrence,
  updateEventRecurrence,
  cancelEvent,
  completeEvent,
} = require("../controllers/petController");

// Consultar eventos
router.get("/", authenticateToken, getEvents);

// Registrar evento
router.post("/", authenticateToken, createEvent);

// Editar evento
router.put("/:event_id", authenticateToken, updateEvent);

// Eliminar evento
router.delete("/:event_id", authenticateToken, deleteEvent);

// Configurar recurrencia
router.post("/:event_id/recurrence", authenticateToken, createEventRecurrence);

// Modificar recurrencia
router.put("/:event_id/recurrence", authenticateToken, updateEventRecurrence);

// Cancelar evento
router.put("/:event_id/cancel", authenticateToken, cancelEvent);

// Marcar evento como completado
router.put("/:event_id/complete", authenticateToken, completeEvent);

module.exports = router;
