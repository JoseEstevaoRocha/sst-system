const empresaService = require("../services/empresa.service");

async function listar(req, res, next) {
  try {
    const { status, search } = req.query;
    const data = await empresaService.listarEmpresas({ status, search });
    res.json(data);
  } catch (err) { next(err); }
}

async function buscar(req, res, next) {
  try {
    const data = await empresaService.buscarEmpresa(parseInt(req.params.id));
    res.json(data);
  } catch (err) { next(err); }
}

async function criar(req, res, next) {
  try {
    const data = await empresaService.criarEmpresa(req.body);
    res.status(201).json(data);
  } catch (err) { next(err); }
}

async function atualizar(req, res, next) {
  try {
    const data = await empresaService.atualizarEmpresa(parseInt(req.params.id), req.body);
    res.json(data);
  } catch (err) { next(err); }
}

async function excluir(req, res, next) {
  try {
    await empresaService.excluirEmpresa(parseInt(req.params.id));
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { listar, buscar, criar, atualizar, excluir };
