const prisma = require("../prisma/client");

async function findAll({ empresa_id, setor_id, funcao_id, status, search } = {}) {
  const where = {};
  if (empresa_id) where.empresa_id = empresa_id;
  if (setor_id) where.setor_id = setor_id;
  if (funcao_id) where.funcao_id = funcao_id;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { nome: { contains: search, mode: "insensitive" } },
      { cpf: { contains: search } },
    ];
  }
  return prisma.colaborador.findMany({
    where,
    include: {
      empresa: { select: { id: true, razao_social: true, nome_fantasia: true } },
      setor: { select: { id: true, nome: true } },
      funcao: { select: { id: true, nome: true, periodicidade_aso_dias: true } },
    },
    orderBy: { nome: "asc" },
  });
}

async function findById(id) {
  return prisma.colaborador.findUnique({
    where: { id },
    include: {
      empresa: true,
      setor: true,
      funcao: true,
    },
  });
}

async function findByCpf(cpf) {
  return prisma.colaborador.findUnique({ where: { cpf } });
}

async function create(data) {
  return prisma.colaborador.create({
    data,
    include: { empresa: true, setor: true, funcao: true },
  });
}

async function update(id, data) {
  return prisma.colaborador.update({
    where: { id },
    data,
    include: { empresa: true, setor: true, funcao: true },
  });
}

async function remove(id) {
  return prisma.colaborador.delete({ where: { id } });
}

module.exports = { findAll, findById, findByCpf, create, update, remove };
