const funcaoService = require("../services/funcao.service");

async function listar(req, res, next) {
  try {
    const { setor_id, empresa_id } = req.query;
    const filters = {};
    if (setor_id) filters.setor_id = parseInt(setor_id);
    if (empresa_id) filters.empresa_id = parseInt(empresa_id);
    const data = await funcaoService.listarFuncoes(filters);
    res.json(data);
  } catch (err) { next(err); }
}

async function buscar(req, res, next) {
  try {
    const data = await funcaoService.buscarFuncao(parseInt(req.params.id));
    res.json(data);
  } catch (err) { next(err); }
}

async function criar(req, res, next) {
  try {
    const data = await funcaoService.criarFuncao(req.body);
    res.status(201).json(data);
  } catch (err) { next(err); }
}

async function atualizar(req, res, next) {
  try {
    const data = await funcaoService.atualizarFuncao(parseInt(req.params.id), req.body);
    res.json(data);
  } catch (err) { next(err); }
}

async function excluir(req, res, next) {
  try {
    await funcaoService.excluirFuncao(parseInt(req.params.id));
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { listar, buscar, criar, atualizar, excluir };
