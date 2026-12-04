const express = require("express");
const cors = require("cors");
require("dotenv").config();

const petRoutes = require("./routes/petRoutes");
const weightRoutes = require("./routes/weightRoutes");
const vaccineRoutes = require("./routes/vaccineRoutes");
const medicationRoutes = require("./routes/medicationRoutes");
const medicationItemRoutes = require("./routes/medicationItemRoutes");
const eventRoutes = require("./routes/eventRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const documentRoutes = require("./routes/documentRoutes");
const articleRoutes = require("./routes/articleRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "PetCare API funcionando correctamente" });
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", service: "PetCare API" });
});

app.use("/api/pets", petRoutes);

app.use("/api/weights", weightRoutes);

// Rutas de vacunas
app.use("/api/vaccines", vaccineRoutes);

// Rutas de medicamentos
app.use("/api/pets", medicationRoutes);
app.use("/api/medications", medicationItemRoutes);

// Rutas de eventos
app.use("/api/events", eventRoutes);

// Rutas de panel principal
app.use("/api/dashboard", dashboardRoutes);

// Rutas de documentos
app.use("/api", documentRoutes);

// Rutas de artículos
app.use("/api", articleRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`PetCare API ejecutándose en el puerto ${PORT}`);
});
