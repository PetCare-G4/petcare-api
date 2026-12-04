const pool = require("../config/database");

// Función auxiliar para calcular el estado del inventario
const getInventoryStatus = (quantity, minimum_quantity) => {
  if (quantity === 0) {
    return "out_of_stock";
  }

  if (quantity <= minimum_quantity) {
    return "low";
  }

  return "available";
};

// CU-41: Consultar artículos
const getArticles = async (req, res) => {
  try {
    const { pet_id } = req.query;
    const user_id = req.user.user_id;

    if (!pet_id) {
      return res.status(400).json({
        message: "Debes indicar la mascota.",
      });
    }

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
      `SELECT id, pet_id, name, description, category,
              quantity, minimum_quantity, status,
              created_at, updated_at
       FROM articles
       WHERE pet_id = $1
       ORDER BY name ASC`,
      [pet_id],
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error al consultar artículos:", error);

    return res.status(500).json({
      message: "Error al consultar los artículos.",
    });
  }
};

// CU-42: Registrar artículo
const createArticle = async (req, res) => {
  try {
    const {
      pet_id,
      name,
      description,
      category,
      quantity = 0,
      minimum_quantity = 1,
    } = req.body;

    const user_id = req.user.user_id;

    if (!pet_id || !name || !name.trim()) {
      return res.status(400).json({
        message: "La mascota y el nombre del artículo son obligatorios.",
      });
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      !Number.isInteger(Number(minimum_quantity)) ||
      Number(quantity) < 0 ||
      Number(minimum_quantity) < 0
    ) {
      return res.status(400).json({
        message:
          "Las cantidades deben ser números enteros mayores o iguales a cero.",
      });
    }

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

    const articleQuantity = Number(quantity);
    const articleMinimum = Number(minimum_quantity);

    const status = getInventoryStatus(articleQuantity, articleMinimum);

    const result = await pool.query(
      `INSERT INTO articles (
        pet_id,
        name,
        description,
        category,
        quantity,
        minimum_quantity,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        pet_id,
        name.trim(),
        description || null,
        category || null,
        articleQuantity,
        articleMinimum,
        status,
      ],
    );

    return res.status(201).json({
      message: "Artículo registrado correctamente.",
      article: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar artículo:", error);

    return res.status(500).json({
      message: "Error al registrar el artículo.",
    });
  }
};

// CU-43: Editar artículo
const updateArticle = async (req, res) => {
  try {
    const { article_id } = req.params;

    const { name, description, category, quantity, minimum_quantity } =
      req.body;

    const user_id = req.user.user_id;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "El nombre del artículo es obligatorio.",
      });
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      !Number.isInteger(Number(minimum_quantity)) ||
      Number(quantity) < 0 ||
      Number(minimum_quantity) < 0
    ) {
      return res.status(400).json({
        message:
          "Las cantidades deben ser números enteros mayores o iguales a cero.",
      });
    }

    const articleQuantity = Number(quantity);
    const articleMinimum = Number(minimum_quantity);

    const status = getInventoryStatus(articleQuantity, articleMinimum);

    const result = await pool.query(
      `UPDATE articles a
       SET name = $1,
           description = $2,
           category = $3,
           quantity = $4,
           minimum_quantity = $5,
           status = $6,
           updated_at = CURRENT_TIMESTAMP
       FROM pets p
       WHERE a.pet_id = p.id
         AND a.id = $7
         AND p.owner_user_id = $8
       RETURNING a.*`,
      [
        name.trim(),
        description || null,
        category || null,
        articleQuantity,
        articleMinimum,
        status,
        article_id,
        user_id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Artículo no encontrado.",
      });
    }

    return res.status(200).json({
      message: "Artículo actualizado correctamente.",
      article: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar artículo:", error);

    return res.status(500).json({
      message: "Error al actualizar el artículo.",
    });
  }
};

// CU-44: Eliminar artículo
const deleteArticle = async (req, res) => {
  try {
    const { article_id } = req.params;
    const user_id = req.user.user_id;

    const result = await pool.query(
      `DELETE FROM articles a
       USING pets p
       WHERE a.pet_id = p.id
         AND a.id = $1
         AND p.owner_user_id = $2
       RETURNING a.id`,
      [article_id, user_id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Artículo no encontrado.",
      });
    }

    return res.status(200).json({
      message: "Artículo eliminado correctamente.",
    });
  } catch (error) {
    console.error("Error al eliminar artículo:", error);

    return res.status(500).json({
      message: "Error al eliminar el artículo.",
    });
  }
};

// CU-45: Consultar estado del inventario
const getInventory = async (req, res) => {
  try {
    const { pet_id } = req.query;
    const user_id = req.user.user_id;

    if (!pet_id) {
      return res.status(400).json({
        message: "Debes indicar la mascota.",
      });
    }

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
      `SELECT id, pet_id, name, category,
              quantity, minimum_quantity, status,
              updated_at
       FROM articles
       WHERE pet_id = $1
       ORDER BY name ASC`,
      [pet_id],
    );

    return res.status(200).json({
      total_articles: result.rows.length,
      available: result.rows.filter((article) => article.status === "available")
        .length,
      low: result.rows.filter((article) => article.status === "low").length,
      out_of_stock: result.rows.filter(
        (article) => article.status === "out_of_stock",
      ).length,
      articles: result.rows,
    });
  } catch (error) {
    console.error("Error al consultar inventario:", error);

    return res.status(500).json({
      message: "Error al consultar el inventario.",
    });
  }
};

// CU-46: Filtrar artículos por estado
const filterArticlesByStatus = async (req, res) => {
  try {
    const { pet_id, status } = req.query;
    const user_id = req.user.user_id;

    const allowedStatuses = ["available", "low", "out_of_stock"];

    if (!pet_id) {
      return res.status(400).json({
        message: "Debes indicar la mascota.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Estado no válido. Utiliza available, low u out_of_stock.",
      });
    }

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
      `SELECT id, pet_id, name, description, category,
              quantity, minimum_quantity, status,
              created_at, updated_at
       FROM articles
       WHERE pet_id = $1 AND status = $2
       ORDER BY name ASC`,
      [pet_id, status],
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error al filtrar artículos:", error);

    return res.status(500).json({
      message: "Error al filtrar los artículos.",
    });
  }
};

module.exports = {
  getArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getInventory,
  filterArticlesByStatus,
};
