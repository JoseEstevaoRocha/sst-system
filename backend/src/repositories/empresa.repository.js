const prisma = require("../prisma/client");

async function findAll({ status, search } = {}) {
  const where = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { razao_social: { contains: search, mode: "insensitive" } },
      { nome_fantasia: { contains: search, mode: "insensitive" } },
      { cnpj: { contains: search } },
    ];
  }
  return prisma.empresa.findMany({
    where,
    include: {
      _count: { select: { colaboradores: true, setores: true } },
    },
    orderBy: { razao_social: "asc" },
  });
}

async function findById(id) {
  return prisma.empresa.findUnique({
    where: { id },
    include: {
      setores: {
        include: {
          funcoes: true,
          _count: { select: { colaboradores: true } },
        },
      },
      _count: { select: { colaboradores: true } },
    },
  });
}

async function findByCnpj(cnpj) {
  return prisma.empresa.findUnique({ where: { cnpj } });
}

async function create(data) {
  return prisma.empresa.create({ data });
}

async function update(id, data) {
  return prisma.empresa.update({ where: { id }, data });
}

async function remove(id) {
  return prisma.empresa.delete({ where: { id } });
}

module.exports = { findAll, findById, findByCnpj, create, update, remove };
