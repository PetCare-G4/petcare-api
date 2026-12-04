const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const uploadDirectory = "/app/uploads";

// Crear el directorio si todavía no existe
fs.mkdirSync(uploadDirectory, { recursive: true });

// Configuración del almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${crypto.randomUUID()}${extension}`;

    cb(null, uniqueName);
  },
});

// Extensiones permitidas
const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png", ".doc", ".docx"];

// Validar archivos
const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (allowedExtensions.includes(extension)) {
    return cb(null, true);
  }

  cb(
    new Error(
      "Formato no permitido. Solo se aceptan PDF, JPG, PNG, DOC y DOCX.",
    ),
  );
};

// Configuración de Multer
const uploadDocument = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

module.exports = uploadDocument;
