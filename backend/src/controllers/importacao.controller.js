const importacaoService = require("../services/importacao.service");
const fs = require("fs");

async function importar(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Arquivo Excel não enviado." });
    }
    const resultado = await importacaoService.importarColaboradores(req.file.path);
    // Remove o arquivo temporário
    fs.unlink(req.file.path, () => {});
    res.json({
      mensagem: `Importação concluída. ${resultado.sucesso} registros importados.`,
      ...resultado,
    });
  } catch (err) {
    if (req.file) fs.unlink(req.file.path, () => {});
    next(err);
  }
}

async function baixarModelo(req, res, next) {
  try {
    const workbook = await importacaoService.gerarModeloExcel();
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=modelo_importacao_sst.xlsx");
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) { next(err); }
}

module.exports = { importar, baixarModelo };
