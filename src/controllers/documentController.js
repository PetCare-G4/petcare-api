const pool = require("../config/database");
const fs = require("fs/promises");

// CU-20: Consultar documentos de una mascota
const getDocuments = async (req, res) => {
  try {
    const { pet_id } = req.params;
    const user_id = req.user.user_id;

    const petResult = await pool.query(
      `SELECT id FROM pets
       WHERE id = $1 AND owner_user_id = $2`,
      [pet_id, user_id],
    );

    if (petResult.rows.length === 0) {
      return res.status(404).json({
        message: "Mascota no encontrada.",
      });
    }

    const result = await pool.query(
      `SELECT id, pet_id, document_name, description,
              original_filename, mime_type, file_size,
              created_at, updated_at
       FROM documents
       WHERE pet_id = $1
       ORDER BY created_at DESC`,
      [pet_id],
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error al consultar documentos:", error);

    return res.status(500).json({
      message: "Error al consultar los documentos.",
    });
  }
};

// CU-21: Subir un documento
const uploadDocument = async (req, res) => {
  let uploadedFilePath = null;

  try {
    uploadedFilePath = req.file?.path || null;
    const { pet_id } = req.params;
    const { document_name, description } = req.body;
    const user_id = req.user.user_id;

    if (!document_name || !document_name.trim()) {
      if (uploadedFilePath) {
        await fs.unlink(uploadedFilePath).catch(() => {});
      }
      return res.status(400).json({
        message: "El nombre del documento es obligatorio.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Debes seleccionar un archivo.",
      });
    }

    const petResult = await pool.query(
      `SELECT id FROM pets
       WHERE id = $1 AND owner_user_id = $2`,
      [pet_id, user_id],
    );

    if (petResult.rows.length === 0) {
      await fs.unlink(uploadedFilePath).catch(() => {});

      return res.status(404).json({
        message: "Mascota no encontrada.",
      });
    }

    const result = await pool.query(
      `INSERT INTO documents (
        pet_id,
        document_name,
        description,
        original_filename,
        stored_filename,
        file_path,
        mime_type,
        file_size
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, pet_id, document_name, description,
                original_filename, mime_type, file_size, created_at`,
      [
        pet_id,
        document_name.trim(),
        description || null,
        req.file.originalname,
        req.file.filename,
        req.file.path,
        req.file.mimetype,
        req.file.size,
      ],
    );

    return res.status(201).json({
      message: "Documento registrado correctamente.",
      document: result.rows[0],
    });
  } catch (error) {
    if (uploadedFilePath) {
      await fs.unlink(uploadedFilePath).catch(() => {});
    }

    console.error("Error al subir documento:", error);

    return res.status(500).json({
      message: "Error al registrar el documento.",
    });
  }
};

// CU-22: Descargar un documento
const downloadDocument = async (req, res) => {
  try {
    const { document_id } = req.params;
    const user_id = req.user.user_id;

    const result = await pool.query(
      `SELECT d.file_path, d.original_filename
       FROM documents d
       INNER JOIN pets p ON d.pet_id = p.id
       WHERE d.id = $1 AND p.owner_user_id = $2`,
      [document_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Documento no encontrado.",
      });
    }

    const document = result.rows[0];

    await fs.access(document.file_path);

    return res.download(document.file_path, document.original_filename);
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        message: "El archivo solicitado no existe.",
      });
    }

    console.error("Error al descargar documento:", error);

    return res.status(500).json({
      message: "Error al descargar el documento.",
    });
  }
};

// CU-23: Editar información de un documento
const updateDocument = async (req, res) => {
  try {
    const { document_id } = req.params;
    const { document_name, description } = req.body;
    const user_id = req.user.user_id;

    if (!document_name || !document_name.trim()) {
      return res.status(400).json({
        message: "El nombre del documento es obligatorio.",
      });
    }

    const result = await pool.query(
      `UPDATE documents d
       SET document_name = $1,
           description = $2,
           updated_at = CURRENT_TIMESTAMP
       FROM pets p
       WHERE d.pet_id = p.id
         AND d.id = $3
         AND p.owner_user_id = $4
       RETURNING d.id, d.pet_id, d.document_name,
                 d.description, d.updated_at`,
      [document_name.trim(), description || null, document_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Documento no encontrado.",
      });
    }

    return res.status(200).json({
      message: "Documento actualizado correctamente.",
      document: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar documento:", error);

    return res.status(500).json({
      message: "Error al actualizar el documento.",
    });
  }
};

// CU-24: Eliminar un documento
const deleteDocument = async (req, res) => {
  try {
    const { document_id } = req.params;
    const user_id = req.user.user_id;

    const result = await pool.query(
      `DELETE FROM documents d
       USING pets p
       WHERE d.pet_id = p.id
         AND d.id = $1
         AND p.owner_user_id = $2
       RETURNING d.id, d.file_path`,
      [document_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Documento no encontrado.",
      });
    }

    const filePath = result.rows[0].file_path;

    await fs.unlink(filePath).catch((error) => {
      if (error.code !== "ENOENT") {
        console.error("No se pudo eliminar el archivo físico:", error);
      }
    });

    return res.status(200).json({
      message: "Documento eliminado correctamente.",
    });
  } catch (error) {
    console.error("Error al eliminar documento:", error);

    return res.status(500).json({
      message: "Error al eliminar el documento.",
    });
  }
};

module.exports = {
  getDocuments,
  uploadDocument,
  downloadDocument,
  updateDocument,
  deleteDocument,
};
