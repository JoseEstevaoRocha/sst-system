const prisma = require("../prisma/client");

async function findAll({ empresa_id } = {}) {
  const where = {};
  if (empresa_id) where.empresa_id = empresa_id;
  return prisma.setor.findMany({
    where,
    include: {
      empresa: { select: { id: true, razao_social: true, nome_fantasia: true } },
      _count: { select: { colaboradores: true, funcoes: true } },
    },
    orderBy: { nome: "asc" },
  });
}

async function findById(id) {
  return prisma.setor.findUnique({
    where: { id },
    include: {
      empresa: true,
      funcoes: true,
      _count: { select: { colaboradores: true } },
    },
  });
}

async function create(data) {
  return prisma.setor.create({ data });
}

async function update(id, data) {
  return prisma.setor.update({ where: { id }, data });
}

async function remove(id) {
  return prisma.setor.delete({ where: { id } });
}

module.exports = { findAll, findById, create, update, remove };
