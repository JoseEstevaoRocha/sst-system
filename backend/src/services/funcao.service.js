const funcaoRepo = require("../repositories/funcao.repository");
const setorRepo = require("../repositories/setor.repository");
const { createError } = require("../middlewares/errorHandler");

async function listarFuncoes(filters) {
  return funcaoRepo.findAll(filters);
}

async function buscarFuncao(id) {
  const funcao = await funcaoRepo.findById(id);
  if (!funcao) throw createError("Função não encontrada.", 404);
  return funcao;
}

async function criarFuncao(data) {
  const setor = await setorRepo.findById(data.setor_id);
  if (!setor) throw createError("Setor não encontrado.", 404);
  return funcaoRepo.create(data);
}

async function atualizarFuncao(id, data) {
  await buscarFuncao(id);
  if (data.setor_id) {
    const setor = await setorRepo.findById(data.setor_id);
    if (!setor) throw createError("Setor não encontrado.", 404);
  }
  return funcaoRepo.update(id, data);
}

async function excluirFuncao(id) {
  await buscarFuncao(id);
  return funcaoRepo.remove(id);
}

module.exports = { listarFuncoes, buscarFuncao, criarFuncao, atualizarFuncao, excluirFuncao };
