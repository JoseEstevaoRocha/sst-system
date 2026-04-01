const ExcelJS = require("exceljs");
const prisma = require("../prisma/client");

function normalizarCpf(cpf) {
  return String(cpf).replace(/\D/g, "").padStart(11, "0");
}

function normalizarCnpj(cnpj) {
  return String(cnpj).replace(/\D/g, "").padStart(14, "0");
}

function parseData(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  const d = new Date(valor);
  if (!isNaN(d)) return d;
  // Tenta formato dd/mm/yyyy
  const parts = String(valor).split("/");
  if (parts.length === 3) {
    return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
  }
  return null;
}

async function importarColaboradores(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const sheet = workbook.worksheets[0];

  const resultados = { sucesso: 0, erros: [], linhas: 0 };

  // Pular header (linha 1)
  const rows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // header
    rows.push({ rowNumber, values: row.values });
  });

  resultados.linhas = rows.length;

  for (const { rowNumber, values } of rows) {
    try {
      // Colunas esperadas: nome | cpf | cnpj_empresa | nome_setor | nome_funcao | data_nascimento | sexo | data_admissao | status | jovem_aprendiz
      const [, nome, cpf, cnpj_empresa, nome_setor, nome_funcao, data_nascimento, sexo, data_admissao, status, jovem_aprendiz] = values;

      if (!nome || !cpf || !cnpj_empresa || !nome_setor || !nome_funcao) {
        resultados.erros.push({ linha: rowNumber, erro: "Campos obrigatórios ausentes (nome, CPF, CNPJ, setor, função)" });
        continue;
      }

      const cnpjNorm = normalizarCnpj(cnpj_empresa);
      let empresa = await prisma.empresa.findUnique({ where: { cnpj: cnpjNorm } });
      if (!empresa) {
        resultados.erros.push({ linha: rowNumber, erro: `Empresa com CNPJ ${cnpjNorm} não encontrada` });
        continue;
      }

      // Criar setor se não existir
      let setor = await prisma.setor.findFirst({
        where: { empresa_id: empresa.id, nome: { equals: String(nome_setor).trim(), mode: "insensitive" } },
      });
      if (!setor) {
        setor = await prisma.setor.create({
          data: { empresa_id: empresa.id, nome: String(nome_setor).trim() },
        });
      }

      // Criar função se não existir
      let funcao = await prisma.funcao.findFirst({
        where: { setor_id: setor.id, nome: { equals: String(nome_funcao).trim(), mode: "insensitive" } },
      });
      if (!funcao) {
        funcao = await prisma.funcao.create({
          data: { setor_id: setor.id, nome: String(nome_funcao).trim() },
        });
      }

      const cpfNorm = normalizarCpf(cpf);
      const existente = await prisma.colaborador.findUnique({ where: { cpf: cpfNorm } });
      if (existente) {
        resultados.erros.push({ linha: rowNumber, erro: `CPF ${cpfNorm} já cadastrado` });
        continue;
      }

      const dataNasc = parseData(data_nascimento);
      const dataAdm = parseData(data_admissao);

      if (!dataNasc || !dataAdm) {
        resultados.erros.push({ linha: rowNumber, erro: "Datas inválidas (data_nascimento ou data_admissao)" });
        continue;
      }

      const statusFinal = ["Contratado", "Demitido", "INSS"].includes(status)
        ? status
        : "Contratado";

      await prisma.colaborador.create({
        data: {
          empresa_id: empresa.id,
          setor_id: setor.id,
          funcao_id: funcao.id,
          nome: String(nome).trim(),
          cpf: cpfNorm,
          data_nascimento: dataNasc,
          sexo: String(sexo || "M").trim().toUpperCase(),
          data_admissao: dataAdm,
          status: statusFinal,
          jovem_aprendiz: jovem_aprendiz === true || jovem_aprendiz === "Sim" || jovem_aprendiz === 1,
        },
      });

      resultados.sucesso++;
    } catch (err) {
      resultados.erros.push({ linha: rowNumber, erro: err.message });
    }
  }

  return resultados;
}

async function gerarModeloExcel() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Colaboradores");

  sheet.columns = [
    { header: "nome", key: "nome", width: 30 },
    { header: "cpf", key: "cpf", width: 15 },
    { header: "cnpj_empresa", key: "cnpj_empresa", width: 20 },
    { header: "nome_setor", key: "nome_setor", width: 20 },
    { header: "nome_funcao", key: "nome_funcao", width: 20 },
    { header: "data_nascimento", key: "data_nascimento", width: 18 },
    { header: "sexo", key: "sexo", width: 8 },
    { header: "data_admissao", key: "data_admissao", width: 18 },
    { header: "status", key: "status", width: 15 },
    { header: "jovem_aprendiz", key: "jovem_aprendiz", width: 16 },
  ];

  // Estilo do cabeçalho
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1a56db" },
  };

  // Linha de exemplo
  sheet.addRow({
    nome: "João da Silva",
    cpf: "12345678901",
    cnpj_empresa: "12345678000100",
    nome_setor: "Produção",
    nome_funcao: "Operador de Máquina",
    data_nascimento: "1990-05-15",
    sexo: "M",
    data_admissao: "2023-01-10",
    status: "Contratado",
    jovem_aprendiz: "Não",
  });

  return workbook;
}

module.exports = { importarColaboradores, gerarModeloExcel };
