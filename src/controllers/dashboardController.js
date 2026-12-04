const pool = require("../config/database");

// CU-06: Consultar panel principal
const getDashboard = async (req, res) => {
  try {
    const owner_user_id = req.user.user_id;

    // Consultar cantidad de mascotas
    const petsResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM pets
       WHERE owner_user_id = $1;`,
      [owner_user_id],
    );

    // Consultar cantidad de registros de peso
    const weightsResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM weight_records w
       INNER JOIN pets p ON w.pet_id = p.id
       WHERE p.owner_user_id = $1;`,
      [owner_user_id],
    );

    // Consultar cantidad de eventos
    const eventsResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM events e
       INNER JOIN pets p ON e.pet_id = p.id
       WHERE p.owner_user_id = $1;`,
      [owner_user_id],
    );

    const articlesResult = await pool.query(
      `SELECT COUNT(*) AS total
       FROM articles a
        INNER JOIN pets p ON a.pet_id = p.id
        WHERE p.owner_user_id = $1;`,
      [owner_user_id],
    );

    return res.status(200).json({
      message: "Panel principal consultado correctamente.",
      dashboard: {
        total_pets: Number(petsResult.rows[0].total),
        total_weight_records: Number(weightsResult.rows[0].total),
        total_events: Number(eventsResult.rows[0].total),
        total_articles: Number(articlesResult.rows[0].total),
      },
    });
  } catch (error) {
    console.error("Error al consultar el panel principal:", error);

    return res.status(500).json({
      message: "Error interno al consultar el panel principal.",
    });
  }
};

module.exports = {
  getDashboard,
};
