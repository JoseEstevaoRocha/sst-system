const express = require("express");
const cors = require("cors");
const { errorHandler } = require("./middlewares/errorHandler");

const empresaRoutes = require("./routes/empresa.routes");
const setorRoutes = require("./routes/setor.routes");
const funcaoRoutes = require("./routes/funcao.routes");
const colaboradorRoutes = require("./routes/colaborador.routes");
const importacaoRoutes = require("./routes/importacao.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/empresas", empresaRoutes);
app.use("/api/setores", setorRoutes);
app.use("/api/funcoes", funcaoRoutes);
app.use("/api/colaboradores", colaboradorRoutes);
app.use("/api/importacao", importacaoRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada" });
});

// Error handler
app.use(errorHandler);

module.exports = app;
