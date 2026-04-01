const { ZodError } = require("zod");

function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] ERROR:`, err.message);

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Dados inválidos",
      details: err.errors.map((e) => ({
        campo: e.path.join("."),
        mensagem: e.message,
      })),
    });
  }

  if (err.code === "P2002") {
    const field = err.meta?.target?.[0] || "campo";
    return res.status(409).json({
      error: `Já existe um registro com esse ${field}.`,
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({ error: "Registro não encontrado." });
  }

  const status = err.status || 500;
  const message = err.message || "Erro interno do servidor";

  res.status(status).json({ error: message });
}

function createError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = { errorHandler, createError };
