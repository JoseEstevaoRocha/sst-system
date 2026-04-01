const empresaRepo = require("../repositories/empresa.repository");
const { createError } = require("../middlewares/errorHandler");

async function listarEmpresas(filters) {
  return empresaRepo.findAll(filters);
}

async function buscarEmpresa(id) {
  const empresa = await empresaRepo.findById(id);
  if (!empresa) throw createError("Empresa não encontrada.", 404);
  return empresa;
}

async function criarEmpresa(data) {
  const existente = await empresaRepo.findByCnpj(data.cnpj);
  if (existente) throw createError("Já existe uma empresa com esse CNPJ.", 409);
  return empresaRepo.create(data);
}

async function atualizarEmpresa(id, data) {
  await buscarEmpresa(id);
  if (data.cnpj) {
    const existente = await empresaRepo.findByCnpj(data.cnpj);
    if (existente && existente.id !== id) {
      throw createError("Já existe outra empresa com esse CNPJ.", 409);
    }
  }
  return empresaRepo.update(id, data);
}

async function excluirEmpresa(id) {
  await buscarEmpresa(id);
  return empresaRepo.remove(id);
}

module.exports = { listarEmpresas, buscarEmpresa, criarEmpresa, atualizarEmpresa, excluirEmpresa };
