const setorRepo = require("../repositories/setor.repository");
const empresaRepo = require("../repositories/empresa.repository");
const { createError } = require("../middlewares/errorHandler");

async function listarSetores(filters) {
  return setorRepo.findAll(filters);
}

async function buscarSetor(id) {
  const setor = await setorRepo.findById(id);
  if (!setor) throw createError("Setor não encontrado.", 404);
  return setor;
}

async function criarSetor(data) {
  const empresa = await empresaRepo.findById(data.empresa_id);
  if (!empresa) throw createError("Empresa não encontrada.", 404);
  return setorRepo.create(data);
}

async function atualizarSetor(id, data) {
  await buscarSetor(id);
  if (data.empresa_id) {
    const empresa = await empresaRepo.findById(data.empresa_id);
    if (!empresa) throw createError("Empresa não encontrada.", 404);
  }
  return setorRepo.update(id, data);
}

async function excluirSetor(id) {
  await buscarSetor(id);
  return setorRepo.remove(id);
}

module.exports = { listarSetores, buscarSetor, criarSetor, atualizarSetor, excluirSetor };
