const prisma = require("../prisma/client");

async function findAll({ setor_id, empresa_id } = {}) {
  const where = {};
  if (setor_id) where.setor_id = setor_id;
  if (empresa_id) where.setor = { empresa_id };
  return prisma.funcao.findMany({
    where,
    include: {
      setor: {
        include: { empresa: { select: { id: true, razao_social: true } } },
      },
      _count: { select: { colaboradores: true } },
    },
    orderBy: { nome: "asc" },
  });
}

async function findById(id) {
  return prisma.funcao.findUnique({
    where: { id },
    include: { setor: { include: { empresa: true } } },
  });
}

async function create(data) {
  return prisma.funcao.create({ data });
}

async function update(id, data) {
  return prisma.funcao.update({ where: { id }, data });
}

async function remove(id) {
  return prisma.funcao.delete({ where: { id } });
}

module.exports = { findAll, findById, create, update, remove };
