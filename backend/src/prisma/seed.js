const prisma = require("./client");

async function main() {
  console.log("🌱 Iniciando seed...");

  // Empresa 1
  const empresa1 = await prisma.empresa.upsert({
    where: { cnpj: "12345678000100" },
    update: {},
    create: {
      razao_social: "Indústria Metalúrgica São Paulo Ltda",
      nome_fantasia: "MetalSP",
      cnpj: "12345678000100",
      endereco: "Rua das Indústrias, 1000 - São Paulo/SP",
      telefone: "11999990000",
      email: "rh@metalsp.com.br",
      status: "Ativa",
    },
  });

  // Empresa 2
  const empresa2 = await prisma.empresa.upsert({
    where: { cnpj: "98765432000155" },
    update: {},
    create: {
      razao_social: "Construtora Horizonte S.A.",
      nome_fantasia: "Horizonte Construções",
      cnpj: "98765432000155",
      endereco: "Av. Brasil, 500 - Rio de Janeiro/RJ",
      telefone: "21988880000",
      email: "rh@horizonte.com.br",
      status: "Ativa",
    },
  });

  // Setores Empresa 1
  const setorProducao = await prisma.setor.create({
    data: { empresa_id: empresa1.id, nome: "Produção", descricao: "Linha de produção industrial" },
  });
  const setorManutencao = await prisma.setor.create({
    data: { empresa_id: empresa1.id, nome: "Manutenção", descricao: "Manutenção de equipamentos" },
  });
  const setorAdmin = await prisma.setor.create({
    data: { empresa_id: empresa1.id, nome: "Administrativo", descricao: "Gestão e administração" },
  });

  // Setores Empresa 2
  const setorObra = await prisma.setor.create({
    data: { empresa_id: empresa2.id, nome: "Obra", descricao: "Execução de obras" },
  });
  const setorSeguranca = await prisma.setor.create({
    data: { empresa_id: empresa2.id, nome: "Segurança do Trabalho", descricao: "SESMT" },
  });

  // Funções
  const funcaoOperador = await prisma.funcao.create({
    data: { setor_id: setorProducao.id, nome: "Operador de Máquina", periodicidade_aso_dias: 365 },
  });
  const funcaoSoldador = await prisma.funcao.create({
    data: { setor_id: setorProducao.id, nome: "Soldador", periodicidade_aso_dias: 180 },
  });
  const funcaoMecânico = await prisma.funcao.create({
    data: { setor_id: setorManutencao.id, nome: "Mecânico Industrial", periodicidade_aso_dias: 365 },
  });
  const funcaoAuxAdmin = await prisma.funcao.create({
    data: { setor_id: setorAdmin.id, nome: "Auxiliar Administrativo", periodicidade_aso_dias: 730 },
  });
  const funcaoMestreObra = await prisma.funcao.create({
    data: { setor_id: setorObra.id, nome: "Mestre de Obras", periodicidade_aso_dias: 365 },
  });
  const funcaoTecSeg = await prisma.funcao.create({
    data: { setor_id: setorSeguranca.id, nome: "Técnico de Segurança", periodicidade_aso_dias: 730 },
  });

  // Colaboradores
  const colaboradores = [
    {
      empresa_id: empresa1.id, setor_id: setorProducao.id, funcao_id: funcaoOperador.id,
      nome: "Carlos Eduardo Silva", cpf: "12345678901",
      data_nascimento: new Date("1985-03-15"), sexo: "M",
      data_admissao: new Date("2018-06-01"), status: "Contratado", jovem_aprendiz: false,
      data_ultimo_aso: new Date("2024-06-01"),
    },
    {
      empresa_id: empresa1.id, setor_id: setorProducao.id, funcao_id: funcaoSoldador.id,
      nome: "Marcos Antonio Ferreira", cpf: "23456789012",
      data_nascimento: new Date("1990-07-22"), sexo: "M",
      data_admissao: new Date("2020-01-15"), status: "Contratado", jovem_aprendiz: false,
      data_ultimo_aso: new Date("2023-12-10"),
    },
    {
      empresa_id: empresa1.id, setor_id: setorManutencao.id, funcao_id: funcaoMecânico.id,
      nome: "Roberto Lima Santos", cpf: "34567890123",
      data_nascimento: new Date("1978-11-08"), sexo: "M",
      data_admissao: new Date("2015-03-20"), status: "Contratado", jovem_aprendiz: false,
      data_ultimo_aso: new Date("2024-03-20"),
    },
    {
      empresa_id: empresa1.id, setor_id: setorAdmin.id, funcao_id: funcaoAuxAdmin.id,
      nome: "Ana Paula Costa", cpf: "45678901234",
      data_nascimento: new Date("1995-05-30"), sexo: "F",
      data_admissao: new Date("2022-08-01"), status: "Contratado", jovem_aprendiz: false,
    },
    {
      empresa_id: empresa2.id, setor_id: setorObra.id, funcao_id: funcaoMestreObra.id,
      nome: "José Carlos Oliveira", cpf: "56789012345",
      data_nascimento: new Date("1975-12-01"), sexo: "M",
      data_admissao: new Date("2019-04-10"), status: "Contratado", jovem_aprendiz: false,
      data_ultimo_aso: new Date("2024-04-10"),
    },
    {
      empresa_id: empresa2.id, setor_id: setorSeguranca.id, funcao_id: funcaoTecSeg.id,
      nome: "Fernanda Rodrigues", cpf: "67890123456",
      data_nascimento: new Date("1988-09-14"), sexo: "F",
      data_admissao: new Date("2021-02-01"), status: "Contratado", jovem_aprendiz: false,
    },
  ];

  for (const colab of colaboradores) {
    await prisma.colaborador.upsert({
      where: { cpf: colab.cpf },
      update: {},
      create: colab,
    });
  }

  console.log("✅ Seed concluído com sucesso!");
  console.log(`   - ${(await prisma.empresa.count())} empresas`);
  console.log(`   - ${(await prisma.setor.count())} setores`);
  console.log(`   - ${(await prisma.funcao.count())} funções`);
  console.log(`   - ${(await prisma.colaborador.count())} colaboradores`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
