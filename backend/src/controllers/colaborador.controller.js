const colaboradorService = require("../services/colaborador.service");

async function listar(req, res, next) {
  try {
    const data = await colaboradorService.listarColaboradores(req.query);
    res.json(data);
  } catch (err) { next(err); }
}

async function buscar(req, res, next) {
  try {
    const data = await colaboradorService.buscarColaborador(parseInt(req.params.id));
    res.json(data);
  } catch (err) { next(err); }
}

async function criar(req, res, next) {
  try {
    const data = await colaboradorService.criarColaborador(req.body);
    res.status(201).json(data);
  } catch (err) { next(err); }
}

async function atualizar(req, res, next) {
  try {
    const data = await colaboradorService.atualizarColaborador(parseInt(req.params.id), req.body);
    res.json(data);
  } catch (err) { next(err); }
}

async function excluir(req, res, next) {
  try {
    await colaboradorService.excluirColaborador(parseInt(req.params.id));
    res.status(204).send();
  } catch (err) { next(err); }
}

module.exports = { listar, buscar, criar, atualizar, excluir };
