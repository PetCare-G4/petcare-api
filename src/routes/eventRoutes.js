const express = require("express");
const router = express.Router();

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
router.get("/", getEvents);

// Registrar evento
router.post("/", createEvent);

// Editar evento
router.put("/:event_id", updateEvent);

// Eliminar evento
router.delete("/:event_id", deleteEvent);

// Configurar recurrencia
router.post("/:event_id/recurrence", createEventRecurrence);

// Modificar recurrencia
router.put("/:event_id/recurrence", updateEventRecurrence);

// Cancelar evento
router.put("/:event_id/cancel", cancelEvent);

// Marcar evento como completado
router.put("/:event_id/complete", completeEvent);

module.exports = router;
