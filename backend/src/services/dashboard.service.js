const prisma = require("../prisma/client");

async function getDashboardStats(empresa_id) {
  const where = empresa_id ? { empresa_id: parseInt(empresa_id) } : {};

  const [
    totalColaboradores,
    colaboradoresPorStatus,
    colaboradoresPorSetor,
    colaboradoresPorSexo,
    totalEmpresas,
    totalSetores,
    totalFuncoes,
    proximosAsos,
    colaboradoresRecentes,
  ] = await Promise.all([
    prisma.colaborador.count({ where }),

    prisma.colaborador.groupBy({
      by: ["status"],
      where,
      _count: { status: true },
    }),

    prisma.colaborador.groupBy({
      by: ["setor_id"],
      where,
      _count: { setor_id: true },
    }),

    prisma.colaborador.groupBy({
      by: ["sexo"],
      where,
      _count: { sexo: true },
    }),

    prisma.empresa.count(),

    prisma.setor.count(empresa_id ? { where: { empresa_id: parseInt(empresa_id) } } : {}),

    prisma.funcao.count(
      empresa_id
        ? { where: { setor: { empresa_id: parseInt(empresa_id) } } }
        : {}
    ),

    // Próximos ASOs (vencendo em 60 dias)
    prisma.colaborador.findMany({
      where: {
        ...where,
        status: "Contratado",
        funcao: { periodicidade_aso_dias: { not: null } },
        data_ultimo_aso: { not: null },
      },
      include: {
        funcao: { select: { nome: true, periodicidade_aso_dias: true } },
        setor: { select: { nome: true } },
        empresa: { select: { nome_fantasia: true, razao_social: true } },
      },
      orderBy: { data_ultimo_aso: "asc" },
      take: 20,
    }),

    // Colaboradores adicionados recentemente
    prisma.colaborador.findMany({
      where,
      include: {
        empresa: { select: { nome_fantasia: true, razao_social: true } },
        setor: { select: { nome: true } },
        funcao: { select: { nome: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  // Calcular idadade média
  const colaboradoresComNascimento = await prisma.colaborador.findMany({
    where,
    select: { data_nascimento: true },
  });

  const idadeMedia =
    colaboradoresComNascimento.length > 0
      ? Math.round(
          colaboradoresComNascimento.reduce((acc, c) => {
            const idade =
              (new Date() - new Date(c.data_nascimento)) / (1000 * 60 * 60 * 24 * 365.25);
            return acc + idade;
          }, 0) / colaboradoresComNascimento.length
        )
      : 0;

  // Montar setores com nomes
  const setorIds = colaboradoresPorSetor.map((s) => s.setor_id);
  const setoresInfo = await prisma.setor.findMany({
    where: { id: { in: setorIds } },
    select: { id: true, nome: true },
  });

  const setoresMap = Object.fromEntries(setoresInfo.map((s) => [s.id, s.nome]));

  // Calcular próximos ASOs
  const asosPendentes = proximosAsos
    .map((c) => {
      if (!c.data_ultimo_aso || !c.funcao.periodicidade_aso_dias) return null;
      const vencimento = new Date(c.data_ultimo_aso);
      vencimento.setDate(vencimento.getDate() + c.funcao.periodicidade_aso_dias);
      const diasRestantes = Math.round((vencimento - new Date()) / (1000 * 60 * 60 * 24));
      return {
        id: c.id,
        nome: c.nome,
        empresa: c.empresa.nome_fantasia || c.empresa.razao_social,
        setor: c.setor.nome,
        funcao: c.funcao.nome,
        vencimento: vencimento.toISOString().split("T")[0],
        diasRestantes,
        status: diasRestantes < 0 ? "Vencido" : diasRestantes <= 30 ? "Urgente" : "Próximo",
      };
    })
    .filter(Boolean)
    .filter((a) => a.diasRestantes <= 60)
    .sort((a, b) => a.diasRestantes - b.diasRestantes);

  return {
    resumo: {
      totalColaboradores,
      totalEmpresas,
      totalSetores,
      totalFuncoes,
      idadeMedia,
    },
    colaboradoresPorStatus: colaboradoresPorStatus.map((s) => ({
      status: s.status,
      total: s._count.status,
    })),
    colaboradoresPorSetor: colaboradoresPorSetor.map((s) => ({
      setor: setoresMap[s.setor_id] || "Desconhecido",
      total: s._count.setor_id,
    })),
    colaboradoresPorSexo: colaboradoresPorSexo.map((s) => ({
      sexo: s.sexo === "M" ? "Masculino" : "Feminino",
      total: s._count.sexo,
    })),
    proximosAsos: asosPendentes,
    colaboradoresRecentes,
  };
}

module.exports = { getDashboardStats };
