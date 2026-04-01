const colaboradorRepo = require("../repositories/colaborador.repository");
const empresaRepo = require("../repositories/empresa.repository");
const setorRepo = require("../repositories/setor.repository");
const funcaoRepo = require("../repositories/funcao.repository");
const { createError } = require("../middlewares/errorHandler");

async function _validarRelacoes({ empresa_id, setor_id, funcao_id }) {
  const empresa = await empresaRepo.findById(empresa_id);
  if (!empresa) throw createError("Empresa não encontrada.", 404);

  const setor = await setorRepo.findById(setor_id);
  if (!setor) throw createError("Setor não encontrado.", 404);
  if (setor.empresa_id !== empresa_id)
    throw createError("O setor informado não pertence à empresa.", 400);

  const funcao = await funcaoRepo.findById(funcao_id);
  if (!funcao) throw createError("Função não encontrada.", 404);
  if (funcao.setor_id !== setor_id)
    throw createError("A função informada não pertence ao setor.", 400);
}

async function listarColaboradores(filters) {
  // Convert string IDs from query params to numbers
  if (filters.empresa_id) filters.empresa_id = parseInt(filters.empresa_id);
  if (filters.setor_id) filters.setor_id = parseInt(filters.setor_id);
  if (filters.funcao_id) filters.funcao_id = parseInt(filters.funcao_id);
  return colaboradorRepo.findAll(filters);
}

async function buscarColaborador(id) {
  const colaborador = await colaboradorRepo.findById(id);
  if (!colaborador) throw createError("Colaborador não encontrado.", 404);
  return colaborador;
}

async function criarColaborador(data) {
  await _validarRelacoes(data);

  const existente = await colaboradorRepo.findByCpf(data.cpf);
  if (existente) throw createError("Já existe um colaborador com esse CPF.", 409);

  const payload = {
    ...data,
    data_nascimento: new Date(data.data_nascimento),
    data_admissao: new Date(data.data_admissao),
    data_ultimo_aso: data.data_ultimo_aso ? new Date(data.data_ultimo_aso) : null,
  };

  return colaboradorRepo.create(payload);
}

async function atualizarColaborador(id, data) {
  const colaborador = await buscarColaborador(id);

  const empresa_id = data.empresa_id || colaborador.empresa_id;
  const setor_id = data.setor_id || colaborador.setor_id;
  const funcao_id = data.funcao_id || colaborador.funcao_id;

  if (data.empresa_id || data.setor_id || data.funcao_id) {
    await _validarRelacoes({ empresa_id, setor_id, funcao_id });
  }

  if (data.cpf && data.cpf !== colaborador.cpf) {
    const existente = await colaboradorRepo.findByCpf(data.cpf);
    if (existente) throw createError("Já existe um colaborador com esse CPF.", 409);
  }

  const payload = { ...data };
  if (data.data_nascimento) payload.data_nascimento = new Date(data.data_nascimento);
  if (data.data_admissao) payload.data_admissao = new Date(data.data_admissao);
  if (data.data_ultimo_aso) payload.data_ultimo_aso = new Date(data.data_ultimo_aso);

  return colaboradorRepo.update(id, payload);
}

async function excluirColaborador(id) {
  await buscarColaborador(id);
  return colaboradorRepo.remove(id);
}

module.exports = {
  listarColaboradores,
  buscarColaborador,
  criarColaborador,
  atualizarColaborador,
  excluirColaborador,
};
