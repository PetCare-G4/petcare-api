const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");

const documentUpload = require("../middlewares/documentUploadMiddleware");

const {
  getDocuments,
  uploadDocument,
  downloadDocument,
  updateDocument,
  deleteDocument,
} = require("../controllers/documentController");

// CU-20: Consultar documentos de una mascota
router.get("/pets/:pet_id/documents", authenticateToken, getDocuments);

// CU-21: Registrar o subir un documento
router.post(
  "/pets/:pet_id/documents",
  authenticateToken,
  documentUpload.single("document"),
  uploadDocument,
);

// CU-22: Descargar un documento
router.get(
  "/documents/:document_id/download",
  authenticateToken,
  downloadDocument,
);

// CU-23: Editar información de un documento
router.put("/documents/:document_id", authenticateToken, updateDocument);

// CU-24: Eliminar un documento
router.delete("/documents/:document_id", authenticateToken, deleteDocument);

module.exports = router;
