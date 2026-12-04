const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");

const {
  getArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getInventory,
  filterArticlesByStatus,
} = require("../controllers/articleController");

// CU-41: Consultar artículos
router.get("/articles", authenticateToken, getArticles);

// CU-42: Registrar artículo
router.post("/articles", authenticateToken, createArticle);

// CU-43: Editar artículo
router.put("/articles/:article_id", authenticateToken, updateArticle);

// CU-44: Eliminar artículo
router.delete("/articles/:article_id", authenticateToken, deleteArticle);

// CU-45 y CU-46: Consultar y filtrar inventario
router.get("/articles/inventory", authenticateToken, (req, res) => {
  if (req.query.status) {
    return filterArticlesByStatus(req, res);
  }

  return getInventory(req, res);
});

module.exports = router;
