const setorService = require("../services/setor.service");

async function listar(req, res, next) {
  try {
    const { empresa_id } = req.query;
    const filters = {};
    if (empresa_id) filters.empresa_id = parseInt(empresa_id);
    const data = await setorService.listarSetores(filters);
    res.json(data);
  } catch (err) { next(err); }
}

async function buscar(req, res, next) {
  try {
    const data = await setorService.buscarSetor(parseInt(req.params.id));
    res.json(data);
  } catch (err) { next(err); }
}

async function criar(req, res, next) {
  try {
    const data = await setorService.criarSetor(req.body);
    res.status(201).json(data);
  } catch (err) { next(err); }
}

async function atualizar(req, res, next) {
  try {
    const data = await setorService.atualizarSetor(parseInt(req.params.id), req.body);
    res.json(data);
  } catch (err) { next(err); }
}

async function excluir(req, res, next) {
  try {
    await setorService.excluirSetor(parseInt(req.params.id));
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { listar, buscar, criar, atualizar, excluir };
