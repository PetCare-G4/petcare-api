const pool = require("../config/database");
const fs = require("fs");
const path = require("path");

// CU-11: Registrar una mascota
const createPet = async (req, res) => {
  try {
    const owner_user_id = req.user.user_id;

    const { name, gender, species, breed, birthdate, profile_photo_path } =
      req.body;

    if (!name || !species || !birthdate) {
      return res.status(400).json({
        message: "El nombre, especie y fecha de nacimiento son obligatorios.",
      });
    }

    const query = `
      INSERT INTO pets (
        owner_user_id,
        name,
        gender,
        species,
        breed,
        birthdate,
        profile_photo_path
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const values = [
      owner_user_id,
      name,
      gender || null,
      species,
      breed || null,
      birthdate,
      profile_photo_path || null,
    ];

    const result = await pool.query(query, values);

    return res.status(201).json({
      message: "Mascota registrada correctamente.",
      pet: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar mascota:", error);

    return res.status(500).json({
      message: "Error interno al registrar la mascota.",
    });
  }
};

// CU-09: Consultar mascotas
const getPets = async (req, res) => {
  try {
    const owner_user_id = req.user.user_id;

    const result = await pool.query(
      `SELECT * FROM pets
       WHERE owner_user_id = $1
       ORDER BY id ASC;`,
      [owner_user_id],
    );

    return res.status(200).json({
      message: "Mascotas consultadas correctamente.",
      total: result.rowCount,
      pets: result.rows,
    });
  } catch (error) {
    console.error("Error al consultar mascotas:", error);
    return res.status(500).json({
      message: "Error interno al consultar las mascotas.",
    });
  }
};

// CU-10: Consultar detalles de una mascota
const getPetById = async (req, res) => {
  try {
    const { pet_id } = req.params;
    const owner_user_id = req.user.user_id;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    const result = await pool.query(
      `SELECT * FROM pets
       WHERE id = $1 AND owner_user_id = $2;`,
      [pet_id, owner_user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    return res.status(200).json({
      message: "Detalles de la mascota consultados correctamente.",
      pet: result.rows[0],
    });
  } catch (error) {
    console.error("Error al consultar la mascota:", error);
    return res.status(500).json({
      message: "Error interno al consultar la mascota.",
    });
  }
};

// CU-12: Editar información de una mascota
const updatePet = async (req, res) => {
  try {
    const { pet_id } = req.params;
    const owner_user_id = req.user.user_id;

    const { name, gender, species, breed, birthdate, profile_photo_path } =
      req.body;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    if (!name || !species || !birthdate) {
      return res.status(400).json({
        message:
          "El nombre, la especie y la fecha de nacimiento son obligatorios.",
      });
    }

    // Determinar si se recibió una instrucción para actualizar la fotografía
    const updatePhoto = Object.prototype.hasOwnProperty.call(
      req.body,
      "profile_photo_path",
    );

    const query = `
      UPDATE pets
      SET name = $1,
          gender = $2,
          species = $3,
          breed = $4,
          birthdate = $5,
          profile_photo_path = CASE
            WHEN $6 THEN $7
            ELSE profile_photo_path
          END,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $8 AND owner_user_id = $9
      RETURNING *;
    `;

    const values = [
      name,
      gender || null,
      species,
      breed || null,
      birthdate,
      updatePhoto,
      profile_photo_path || null,
      pet_id,
      owner_user_id,
    ];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota que deseas editar.",
      });
    }

    return res.status(200).json({
      message: "Mascota actualizada correctamente.",
      pet: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar la mascota:", error);

    return res.status(500).json({
      message: "Error interno al actualizar la mascota.",
    });
  }
};

// CU-13: Eliminar una mascota
const deletePet = async (req, res) => {
  try {
    const { pet_id } = req.params;
    const owner_user_id = req.user.user_id;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    const result = await pool.query(
      `DELETE FROM pets
       WHERE id = $1 AND owner_user_id = $2
       RETURNING *;`,
      [pet_id, owner_user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota que deseas eliminar.",
      });
    }

    // Eliminar la fotografía del volumen persistente
    const photoFilename = result.rows[0].profile_photo_path;

    if (photoFilename && path.basename(photoFilename) === photoFilename) {
      const photoPath = path.join("/app/profile_photos", photoFilename);

      if (fs.existsSync(photoPath)) {
        try {
          fs.unlinkSync(photoPath);
        } catch (fileError) {
          console.error(
            "No fue posible eliminar la fotografía de la mascota:",
            fileError,
          );
        }
      }
    }

    return res.status(200).json({
      message: "Mascota eliminada correctamente.",
      pet: result.rows[0],
    });
  } catch (error) {
    console.error("Error al eliminar la mascota:", error);

    return res.status(500).json({
      message: "Error interno al eliminar la mascota.",
    });
  }
};

// CU-05: Eliminar todas las mascotas del usuario
const deleteAllUserPets = async (req, res) => {
  try {
    const owner_user_id = req.user.user_id;

    const result = await pool.query(
      `DELETE FROM pets
       WHERE owner_user_id = $1
       RETURNING id, profile_photo_path;`,
      [owner_user_id],
    );

    // Eliminar las fotografías asociadas a las mascotas
    for (const pet of result.rows) {
      const photoFilename = pet.profile_photo_path;

      if (photoFilename && path.basename(photoFilename) === photoFilename) {
        const photoPath = path.join("/app/profile_photos", photoFilename);

        if (fs.existsSync(photoPath)) {
          try {
            fs.unlinkSync(photoPath);
          } catch (fileError) {
            console.error(
              "No fue posible eliminar la fotografía de la mascota:",
              fileError,
            );
          }
        }
      }
    }

    return res.status(200).json({
      message:
        "Mascotas y sus registros relacionados eliminados correctamente.",
      total: result.rowCount,
    });
  } catch (error) {
    console.error("Error al eliminar las mascotas del usuario:", error);

    return res.status(500).json({
      message: "Error interno al eliminar las mascotas del usuario.",
    });
  }
};

// CU-14 y CU-19: Consultar y filtrar historial de peso
const getWeightHistory = async (req, res) => {
  try {
    const { pet_id } = req.params;
    const owner_user_id = req.user.user_id;
    const { period } = req.query;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    const allowedPeriods = {
      week: "7 days",
      month: "30 days",
      year: "365 days",
    };

    if (period && !allowedPeriods[period]) {
      return res.status(400).json({
        message: "El filtro debe ser week, month o year.",
      });
    }

    const petResult = await pool.query(
      `SELECT id, name FROM pets
       WHERE id = $1 AND owner_user_id = $2;`,
      [pet_id, owner_user_id],
    );

    if (petResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    let query = `
      SELECT * FROM weight_records
      WHERE pet_id = $1
    `;

    const params = [pet_id];

    if (period) {
      query += `
        AND recorded_at >= CURRENT_DATE - INTERVAL '${allowedPeriods[period]}'
      `;
    }

    query += ` ORDER BY recorded_at DESC, id DESC;`;

    const result = await pool.query(query, params);

    return res.status(200).json({
      message: "Historial de peso consultado correctamente.",
      pet: petResult.rows[0],
      period: period || "all",
      total: result.rowCount,
      weight_records: result.rows,
    });
  } catch (error) {
    console.error("Error al consultar el historial de peso:", error);
    return res.status(500).json({
      message: "Error interno al consultar el historial de peso.",
    });
  }
};

// CU-15: Registrar peso de una mascota
const createWeightRecord = async (req, res) => {
  try {
    const { pet_id } = req.params;
    const { weight_kg, recorded_at, notes } = req.body;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    if (
      weight_kg === undefined ||
      weight_kg === null ||
      weight_kg === "" ||
      !Number.isFinite(Number(weight_kg)) ||
      Number(weight_kg) <= 0
    ) {
      return res.status(400).json({
        message: "El peso debe ser un número mayor que cero.",
      });
    }

    if (recorded_at && !/^\d{4}-\d{2}-\d{2}$/.test(recorded_at)) {
      return res.status(400).json({
        message: "La fecha debe tener el formato YYYY-MM-DD.",
      });
    }

    const petResult = await pool.query(
      `SELECT id, name FROM pets
       WHERE id = $1 AND owner_user_id = $2;`,
      [pet_id, req.user.user_id],
    );

    if (petResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    const query = `
      INSERT INTO weight_records (
        pet_id, weight_kg, recorded_at, notes
      )
      VALUES ($1, $2, COALESCE($3, CURRENT_DATE), $4)
      RETURNING *;
    `;

    const values = [
      pet_id,
      Number(weight_kg),
      recorded_at || null,
      notes || null,
    ];

    const result = await pool.query(query, values);

    return res.status(201).json({
      message: "Registro de peso creado correctamente.",
      pet: petResult.rows[0],
      weight_record: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar el peso:", error);
    return res.status(500).json({
      message: "Error interno al registrar el peso.",
    });
  }
};

// CU-16: Editar un registro de peso
const updateWeightRecord = async (req, res) => {
  try {
    const { weight_id } = req.params;
    const { weight_kg, recorded_at, notes } = req.body;

    if (!/^\d+$/.test(weight_id)) {
      return res.status(400).json({
        message: "El ID del registro de peso no es válido.",
      });
    }

    if (
      weight_kg === undefined ||
      weight_kg === null ||
      weight_kg === "" ||
      !Number.isFinite(Number(weight_kg)) ||
      Number(weight_kg) <= 0
    ) {
      return res.status(400).json({
        message: "El peso debe ser un número mayor que cero.",
      });
    }

    if (recorded_at !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(recorded_at)) {
      return res.status(400).json({
        message: "La fecha debe tener el formato YYYY-MM-DD.",
      });
    }

    const query = `
      UPDATE weight_records
      SET weight_kg = $1,
          recorded_at = COALESCE($2, recorded_at),
          notes = COALESCE($3, notes)
      WHERE id = $4
        AND EXISTS (
          SELECT 1 FROM pets p
          WHERE p.id = weight_records.pet_id
            AND p.owner_user_id = $5
        )
      RETURNING *;
    `;

    const values = [
      Number(weight_kg),
      recorded_at || null,
      notes === undefined ? null : notes,
      weight_id,
      req.user.user_id,
    ];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el registro de peso.",
      });
    }

    return res.status(200).json({
      message: "Registro de peso actualizado correctamente.",
      weight_record: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar el registro de peso:", error);
    return res.status(500).json({
      message: "Error interno al actualizar el registro de peso.",
    });
  }
};

// CU-17: Eliminar un registro de peso
const deleteWeightRecord = async (req, res) => {
  try {
    const { weight_id } = req.params;

    if (!/^\d+$/.test(weight_id)) {
      return res.status(400).json({
        message: "El ID del registro de peso no es válido.",
      });
    }

    const result = await pool.query(
      `DELETE FROM weight_records
       WHERE id = $1
         AND EXISTS (
           SELECT 1 FROM pets p
           WHERE p.id = weight_records.pet_id
             AND p.owner_user_id = $2
         )
       RETURNING *;`,
      [weight_id, req.user.user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el registro de peso que deseas eliminar.",
      });
    }

    return res.status(200).json({
      message: "Registro de peso eliminado correctamente.",
      weight_record: result.rows[0],
    });
  } catch (error) {
    console.error("Error al eliminar el registro de peso:", error);
    return res.status(500).json({
      message: "Error interno al eliminar el registro de peso.",
    });
  }
};

// CU-25: Consultar vacunas de una mascota
const getVaccines = async (req, res) => {
  try {
    const { pet_id } = req.params;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    const petResult = await pool.query(
      `SELECT id, name FROM pets

       WHERE id = $1 AND owner_user_id = $2;`,

      [pet_id, req.user.user_id],
    );

    if (petResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    const result = await pool.query(
      `SELECT * FROM vaccines

       WHERE pet_id = $1

       ORDER BY application_date DESC, id DESC;`,

      [pet_id],
    );

    return res.status(200).json({
      message: "Vacunas consultadas correctamente.",

      pet: petResult.rows[0],

      total: result.rowCount,

      vaccines: result.rows,
    });
  } catch (error) {
    console.error("Error al consultar las vacunas:", error);

    return res.status(500).json({
      message: "Error interno al consultar las vacunas.",
    });
  }
};

// CU-26: Registrar una vacuna para una mascota
const createVaccine = async (req, res) => {
  try {
    const { pet_id } = req.params;

    const {
      vaccine_name,

      application_date,

      next_due_date,

      veterinarian,

      notes,
    } = req.body;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    if (!vaccine_name || !vaccine_name.trim() || !application_date) {
      return res.status(400).json({
        message:
          "El nombre de la vacuna y la fecha de aplicación son obligatorios.",
      });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !datePattern.test(application_date) ||
      (next_due_date && !datePattern.test(next_due_date))
    ) {
      return res.status(400).json({
        message: "Las fechas deben tener el formato YYYY-MM-DD.",
      });
    }

    const petResult = await pool.query(
      `SELECT id, name FROM pets

       WHERE id = $1 AND owner_user_id = $2;`,

      [pet_id, req.user.user_id],
    );

    if (petResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    const result = await pool.query(
      `INSERT INTO vaccines (

        pet_id, vaccine_name, application_date, next_due_date,

        veterinarian, notes

      )

      VALUES ($1, $2, $3, $4, $5, $6)

      RETURNING *;`,

      [
        pet_id,

        vaccine_name.trim(),

        application_date,

        next_due_date || null,

        veterinarian || null,

        notes || null,
      ],
    );

    return res.status(201).json({
      message: "Vacuna registrada correctamente.",

      pet: petResult.rows[0],

      vaccine: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar la vacuna:", error);

    return res.status(500).json({
      message: "Error interno al registrar la vacuna.",
    });
  }
};

// CU-27: Editar una vacuna
const updateVaccine = async (req, res) => {
  try {
    const { vaccine_id } = req.params;

    const {
      vaccine_name,

      application_date,

      next_due_date,

      veterinarian,

      notes,
    } = req.body;

    if (!/^\d+$/.test(vaccine_id)) {
      return res.status(400).json({
        message: "El ID de la vacuna no es válido.",
      });
    }

    if (!vaccine_name || !vaccine_name.trim() || !application_date) {
      return res.status(400).json({
        message:
          "El nombre de la vacuna y la fecha de aplicación son obligatorios.",
      });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !datePattern.test(application_date) ||
      (next_due_date && !datePattern.test(next_due_date))
    ) {
      return res.status(400).json({
        message: "Las fechas deben tener el formato YYYY-MM-DD.",
      });
    }

    const result = await pool.query(
      `UPDATE vaccines

       SET vaccine_name = $1,

           application_date = $2,

           next_due_date = $3,

           veterinarian = $4,

           notes = $5

       WHERE id = $6

         AND EXISTS (

           SELECT 1 FROM pets p

           WHERE p.id = vaccines.pet_id

             AND p.owner_user_id = $7

         )

       RETURNING *;`,

      [
        vaccine_name.trim(),

        application_date,

        next_due_date || null,

        veterinarian || null,

        notes || null,

        vaccine_id,

        req.user.user_id,
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la vacuna que deseas editar.",
      });
    }

    return res.status(200).json({
      message: "Vacuna actualizada correctamente.",

      vaccine: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar la vacuna:", error);

    return res.status(500).json({
      message: "Error interno al actualizar la vacuna.",
    });
  }
};

// CU-28: Eliminar una vacuna

const deleteVaccine = async (req, res) => {
  try {
    const { vaccine_id } = req.params;

    if (!/^\d+$/.test(vaccine_id)) {
      return res.status(400).json({
        message: "El ID de la vacuna no es válido.",
      });
    }

    const result = await pool.query(
      `DELETE FROM vaccines

       WHERE id = $1

         AND EXISTS (

           SELECT 1 FROM pets p

           WHERE p.id = vaccines.pet_id

             AND p.owner_user_id = $2

         )

       RETURNING *;`,

      [vaccine_id, req.user.user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la vacuna que deseas eliminar.",
      });
    }

    return res.status(200).json({
      message: "Vacuna eliminada correctamente.",

      vaccine: result.rows[0],
    });
  } catch (error) {
    console.error("Error al eliminar la vacuna:", error);

    return res.status(500).json({
      message: "Error interno al eliminar la vacuna.",
    });
  }
};

// CU-29: Consultar medicamentos de una mascota
const getMedications = async (req, res) => {
  try {
    const { pet_id } = req.params;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    const petResult = await pool.query(
      `SELECT id, name FROM pets
       WHERE id = $1 AND owner_user_id = $2;`,
      [pet_id, req.user.user_id],
    );

    if (petResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    const result = await pool.query(
      `SELECT * FROM medications
       WHERE pet_id = $1
       ORDER BY start_date DESC, id DESC;`,
      [pet_id],
    );

    return res.status(200).json({
      message: "Medicamentos consultados correctamente.",
      pet: petResult.rows[0],
      total: result.rowCount,
      medications: result.rows,
    });
  } catch (error) {
    console.error("Error al consultar los medicamentos:", error);
    return res.status(500).json({
      message: "Error interno al consultar los medicamentos.",
    });
  }
};

// CU-30: Registrar un medicamento para una mascota
const createMedication = async (req, res) => {
  try {
    const { pet_id } = req.params;

    const {
      medication_name,
      dosage,
      frequency,
      start_date,
      end_date,
      veterinarian,
      notes,
    } = req.body;

    if (!/^\d+$/.test(pet_id)) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    if (
      !medication_name ||
      !medication_name.trim() ||
      !dosage ||
      !dosage.trim() ||
      !frequency ||
      !frequency.trim() ||
      !start_date
    ) {
      return res.status(400).json({
        message:
          "El nombre del medicamento, la dosis, la frecuencia y la fecha de inicio son obligatorios.",
      });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !datePattern.test(start_date) ||
      (end_date && !datePattern.test(end_date))
    ) {
      return res.status(400).json({
        message: "Las fechas deben tener el formato YYYY-MM-DD.",
      });
    }

    const petResult = await pool.query(
      `SELECT id, name FROM pets
       WHERE id = $1 AND owner_user_id = $2;`,
      [pet_id, req.user.user_id],
    );

    if (petResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    const result = await pool.query(
      `INSERT INTO medications (
        pet_id, medication_name, dosage, frequency,
        start_date, end_date, veterinarian, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *;`,
      [
        pet_id,
        medication_name.trim(),
        dosage.trim(),
        frequency.trim(),
        start_date,
        end_date || null,
        veterinarian || null,
        notes || null,
      ],
    );

    return res.status(201).json({
      message: "Medicamento registrado correctamente.",
      pet: petResult.rows[0],
      medication: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar el medicamento:", error);
    return res.status(500).json({
      message: "Error interno al registrar el medicamento.",
    });
  }
};

// CU-31: Editar un medicamento
const updateMedication = async (req, res) => {
  try {
    const { medication_id } = req.params;

    const {
      medication_name,
      dosage,
      frequency,
      start_date,
      end_date,
      veterinarian,
      notes,
    } = req.body;

    if (!/^\d+$/.test(medication_id)) {
      return res.status(400).json({
        message: "El ID del medicamento no es válido.",
      });
    }

    if (
      !medication_name ||
      !medication_name.trim() ||
      !dosage ||
      !dosage.trim() ||
      !frequency ||
      !frequency.trim() ||
      !start_date
    ) {
      return res.status(400).json({
        message:
          "El nombre del medicamento, la dosis, la frecuencia y la fecha de inicio son obligatorios.",
      });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !datePattern.test(start_date) ||
      (end_date && !datePattern.test(end_date))
    ) {
      return res.status(400).json({
        message: "Las fechas deben tener el formato YYYY-MM-DD.",
      });
    }

    const result = await pool.query(
      `UPDATE medications
       SET medication_name = $1,
           dosage = $2,
           frequency = $3,
           start_date = $4,
           end_date = $5,
           veterinarian = $6,
           notes = $7
       WHERE id = $8
         AND EXISTS (
           SELECT 1 FROM pets p
           WHERE p.id = medications.pet_id
             AND p.owner_user_id = $9
         )
       RETURNING *;`,
      [
        medication_name.trim(),
        dosage.trim(),
        frequency.trim(),
        start_date,
        end_date || null,
        veterinarian || null,
        notes || null,
        medication_id,
        req.user.user_id,
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el medicamento que deseas editar.",
      });
    }

    return res.status(200).json({
      message: "Medicamento actualizado correctamente.",
      medication: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar el medicamento:", error);
    return res.status(500).json({
      message: "Error interno al actualizar el medicamento.",
    });
  }
};

// CU-32: Eliminar un medicamento
const deleteMedication = async (req, res) => {
  try {
    const { medication_id } = req.params;

    if (!/^\d+$/.test(medication_id)) {
      return res.status(400).json({
        message: "El ID del medicamento no es válido.",
      });
    }

    const result = await pool.query(
      `DELETE FROM medications
       WHERE id = $1
         AND EXISTS (
           SELECT 1 FROM pets p
           WHERE p.id = medications.pet_id
             AND p.owner_user_id = $2
         )
       RETURNING *;`,
      [medication_id, req.user.user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el medicamento que deseas eliminar.",
      });
    }

    return res.status(200).json({
      message: "Medicamento eliminado correctamente.",
      medication: result.rows[0],
    });
  } catch (error) {
    console.error("Error al eliminar el medicamento:", error);
    return res.status(500).json({
      message: "Error interno al eliminar el medicamento.",
    });
  }
};

// CU-33: Consultar eventos de las mascotas
const getEvents = async (req, res) => {
  try {
    const { pet_id } = req.query;
    const owner_user_id = req.user.user_id;

    let query = `
      SELECT
        e.*,
        p.name AS pet_name,
        er.recurrence_type,
        er.interval_value,
        er.end_date,
        er.id AS recurrence_id
      FROM events e
      INNER JOIN pets p ON e.pet_id = p.id
      LEFT JOIN event_recurrences er ON e.id = er.event_id
      WHERE p.owner_user_id = $1
    `;

    const values = [owner_user_id];

    if (pet_id) {
      if (!/^\d+$/.test(pet_id)) {
        return res.status(400).json({
          message: "El ID de la mascota no es válido.",
        });
      }

      query += " AND e.pet_id = $2";
      values.push(pet_id);
    }

    query += " ORDER BY e.event_date ASC, e.event_time ASC, e.id ASC;";

    const result = await pool.query(query, values);

    return res.status(200).json({
      message: "Eventos consultados correctamente.",
      total: result.rowCount,
      events: result.rows,
    });
  } catch (error) {
    console.error("Error al consultar los eventos:", error);
    return res.status(500).json({
      message: "Error interno al consultar los eventos.",
    });
  }
};

// CU-34: Registrar un evento para una mascota
const createEvent = async (req, res) => {
  try {
    const { pet_id, title, description, event_type, event_date, event_time } =
      req.body;

    if (!pet_id || !/^\d+$/.test(String(pet_id))) {
      return res.status(400).json({
        message: "El ID de la mascota no es válido.",
      });
    }

    if (
      !title ||
      !title.trim() ||
      !event_type ||
      !event_type.trim() ||
      !event_date
    ) {
      return res.status(400).json({
        message: "El título, tipo y fecha del evento son obligatorios.",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(event_date)) {
      return res.status(400).json({
        message: "La fecha debe tener el formato YYYY-MM-DD.",
      });
    }

    const petResult = await pool.query(
      `SELECT id, name FROM pets
       WHERE id = $1 AND owner_user_id = $2;`,
      [pet_id, req.user.user_id],
    );

    if (petResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró la mascota.",
      });
    }

    const result = await pool.query(
      `INSERT INTO events (
        pet_id, title, description, event_type, event_date, event_time
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;`,
      [
        pet_id,
        title.trim(),
        description || null,
        event_type.trim(),
        event_date,
        event_time || null,
      ],
    );

    return res.status(201).json({
      message: "Evento registrado correctamente.",
      pet: petResult.rows[0],
      event: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar el evento:", error);
    return res.status(500).json({
      message: "Error interno al registrar el evento.",
    });
  }
};

// CU-35: Editar un evento
const updateEvent = async (req, res) => {
  try {
    const { event_id } = req.params;
    const { title, description, event_type, event_date, event_time } = req.body;

    if (!/^\d+$/.test(event_id)) {
      return res.status(400).json({
        message: "El ID del evento no es válido.",
      });
    }

    if (
      !title ||
      !title.trim() ||
      !event_type ||
      !event_type.trim() ||
      !event_date
    ) {
      return res.status(400).json({
        message: "El título, tipo y fecha del evento son obligatorios.",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(event_date)) {
      return res.status(400).json({
        message: "La fecha debe tener el formato YYYY-MM-DD.",
      });
    }

    const result = await pool.query(
      `UPDATE events
       SET title = $1,
           description = $2,
           event_type = $3,
           event_date = $4,
           event_time = $5,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
         AND EXISTS (
           SELECT 1 FROM pets p
           WHERE p.id = events.pet_id
             AND p.owner_user_id = $7
         )
       RETURNING *;`,
      [
        title.trim(),
        description || null,
        event_type.trim(),
        event_date,
        event_time || null,
        event_id,
        req.user.user_id,
      ],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el evento que deseas editar.",
      });
    }

    return res.status(200).json({
      message: "Evento actualizado correctamente.",
      event: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar el evento:", error);
    return res.status(500).json({
      message: "Error interno al actualizar el evento.",
    });
  }
};

// CU-36: Eliminar un evento
const deleteEvent = async (req, res) => {
  try {
    const { event_id } = req.params;

    if (!/^\d+$/.test(event_id)) {
      return res.status(400).json({
        message: "El ID del evento no es válido.",
      });
    }

    const result = await pool.query(
      `DELETE FROM events
       WHERE id = $1
         AND EXISTS (
           SELECT 1 FROM pets p
           WHERE p.id = events.pet_id
             AND p.owner_user_id = $2
         )
       RETURNING *;`,
      [event_id, req.user.user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el evento que deseas eliminar.",
      });
    }

    return res.status(200).json({
      message: "Evento eliminado correctamente.",
      event: result.rows[0],
    });
  } catch (error) {
    console.error("Error al eliminar el evento:", error);
    return res.status(500).json({
      message: "Error interno al eliminar el evento.",
    });
  }
};

// CU-37: Configurar recurrencia de un evento
const createEventRecurrence = async (req, res) => {
  try {
    const { event_id } = req.params;
    const { recurrence_type, interval_value, end_date } = req.body;

    if (!/^\d+$/.test(event_id)) {
      return res.status(400).json({
        message: "El ID del evento no es válido.",
      });
    }

    const allowedTypes = ["daily", "weekly", "monthly", "yearly"];

    if (!allowedTypes.includes(recurrence_type)) {
      return res.status(400).json({
        message: "El tipo de recurrencia no es válido.",
      });
    }

    const interval = Number(interval_value ?? 1);

    if (!Number.isInteger(interval) || interval <= 0) {
      return res.status(400).json({
        message: "El intervalo debe ser un número entero mayor que cero.",
      });
    }

    if (end_date && !/^\d{4}-\d{2}-\d{2}$/.test(end_date)) {
      return res.status(400).json({
        message: "La fecha de finalización debe tener el formato YYYY-MM-DD.",
      });
    }

    const eventResult = await pool.query(
      `SELECT e.id
       FROM events e
       INNER JOIN pets p ON e.pet_id = p.id
       WHERE e.id = $1 AND p.owner_user_id = $2;`,
      [event_id, req.user.user_id],
    );

    if (eventResult.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el evento.",
      });
    }

    const result = await pool.query(
      `INSERT INTO event_recurrences (
        event_id, recurrence_type, interval_value, end_date
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *;`,
      [event_id, recurrence_type, interval, end_date || null],
    );

    return res.status(201).json({
      message: "Recurrencia configurada correctamente.",
      recurrence: result.rows[0],
    });
  } catch (error) {
    console.error("Error al configurar la recurrencia:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Este evento ya tiene una recurrencia configurada.",
      });
    }

    return res.status(500).json({
      message: "Error interno al configurar la recurrencia.",
    });
  }
};

// CU-38: Modificar la recurrencia de un evento
const updateEventRecurrence = async (req, res) => {
  try {
    const { event_id } = req.params;
    const { recurrence_type, interval_value, end_date } = req.body;

    if (!/^\d+$/.test(event_id)) {
      return res.status(400).json({
        message: "El ID del evento no es válido.",
      });
    }

    const allowedTypes = ["daily", "weekly", "monthly", "yearly"];

    if (!allowedTypes.includes(recurrence_type)) {
      return res.status(400).json({
        message: "El tipo de recurrencia no es válido.",
      });
    }

    const interval = Number(interval_value ?? 1);

    if (!Number.isInteger(interval) || interval <= 0) {
      return res.status(400).json({
        message: "El intervalo debe ser un número entero mayor que cero.",
      });
    }

    if (end_date && !/^\d{4}-\d{2}-\d{2}$/.test(end_date)) {
      return res.status(400).json({
        message: "La fecha de finalización debe tener el formato YYYY-MM-DD.",
      });
    }

    const result = await pool.query(
      `UPDATE event_recurrences
       SET recurrence_type = $1,
           interval_value = $2,
           end_date = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE event_id = $4
         AND EXISTS (
           SELECT 1
           FROM events e
           INNER JOIN pets p ON e.pet_id = p.id
           WHERE e.id = event_recurrences.event_id
             AND p.owner_user_id = $5
         )
       RETURNING *;`,
      [recurrence_type, interval, end_date || null, event_id, req.user.user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "El evento no tiene una recurrencia configurada.",
      });
    }

    return res.status(200).json({
      message: "Recurrencia actualizada correctamente.",
      recurrence: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar la recurrencia:", error);
    return res.status(500).json({
      message: "Error interno al actualizar la recurrencia.",
    });
  }
};

// CU-39: Cancelar un evento
const cancelEvent = async (req, res) => {
  try {
    const { event_id } = req.params;

    if (!/^\d+$/.test(event_id)) {
      return res.status(400).json({
        message: "El ID del evento no es válido.",
      });
    }

    const result = await pool.query(
      `UPDATE events
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
         AND EXISTS (
           SELECT 1 FROM pets p
           WHERE p.id = events.pet_id
             AND p.owner_user_id = $2
         )
       RETURNING *;`,
      [event_id, req.user.user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el evento que deseas cancelar.",
      });
    }

    return res.status(200).json({
      message: "Evento cancelado correctamente.",
      event: result.rows[0],
    });
  } catch (error) {
    console.error("Error al cancelar el evento:", error);
    return res.status(500).json({
      message: "Error interno al cancelar el evento.",
    });
  }
};

// CU-40: Marcar un evento como completado
const completeEvent = async (req, res) => {
  try {
    const { event_id } = req.params;

    if (!/^\d+$/.test(event_id)) {
      return res.status(400).json({
        message: "El ID del evento no es válido.",
      });
    }

    const result = await pool.query(
      `UPDATE events
       SET status = 'completed',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
         AND EXISTS (
           SELECT 1 FROM pets p
           WHERE p.id = events.pet_id
             AND p.owner_user_id = $2
         )
       RETURNING *;`,
      [event_id, req.user.user_id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "No se encontró el evento que deseas completar.",
      });
    }

    return res.status(200).json({
      message: "Evento marcado como completado correctamente.",
      event: result.rows[0],
    });
  } catch (error) {
    console.error("Error al completar el evento:", error);
    return res.status(500).json({
      message: "Error interno al completar el evento.",
    });
  }
};

// Exportar las funciones del controlador
module.exports = {
  createPet,
  getPets,
  getPetById,
  updatePet,
  deletePet,
  getWeightHistory,
  createWeightRecord,
  updateWeightRecord,
  deleteWeightRecord,
  getVaccines,
  createVaccine,
  updateVaccine,
  deleteVaccine,
  getMedications,
  createMedication,
  updateMedication,
  deleteMedication,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  createEventRecurrence,
  updateEventRecurrence,
  cancelEvent,
  completeEvent,
  deleteAllUserPets,
};
