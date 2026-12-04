const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");
const { getDashboard } = require("../controllers/dashboardController");

// CU-06: Consultar panel principal
router.get("/", authenticateToken, getDashboard);

module.exports = router;
