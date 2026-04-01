import { useState } from "react";
import { importacaoAPI } from "../../utils/api";
import { Button, Card } from "../../components/ui/UI";
import { Upload, Download, FileSpreadsheet, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import styles from "./Importacao.module.css";

export default function Importacao() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["xlsx", "xls"].includes(ext)) {
      toast.error("Apenas arquivos Excel (.xlsx ou .xls) são aceitos.");
      return;
    }
    setFile(f);
    setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("arquivo", file);
      const r = await importacaoAPI.importar(fd);
      setResult(r.data);
      toast.success(r.data.mensagem);
      setFile(null);
    } catch {
      // error handled by interceptor
    }
    setLoading(false);
  };

  const handleDownloadModelo = async () => {
    try {
      const r = await importacaoAPI.baixarModelo();
      const url = URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = "modelo_importacao_sst.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Modelo baixado!");
    } catch {}
  };

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        {/* Upload card */}
        <Card className={styles.uploadCard}>
          <div className={styles.cardTitle}>
            <FileSpreadsheet size={20} />
            Importar Colaboradores via Excel
          </div>
          <p className={styles.cardDesc}>
            Faça upload de uma planilha Excel com os dados dos colaboradores. O sistema irá criar setores e funções automaticamente caso não existam.
          </p>

          <div
            className={`${styles.dropzone} ${dragging ? styles.dragging : ""} ${file ? styles.hasFile : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById("fileInput").click()}
          >
            <input
              id="fileInput"
              type="file"
              accept=".xlsx,.xls"
              style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
            {file ? (
              <div className={styles.fileReady}>
                <CheckCircle size={32} className={styles.iconGreen} />
                <span className={styles.fileName}>{file.name}</span>
                <span className={styles.fileSize}>{(file.size / 1024).toFixed(1)} KB</span>
              </div>
            ) : (
              <div className={styles.dropContent}>
                <Upload size={36} className={styles.uploadIcon} />
                <span className={styles.dropTitle}>Arraste seu arquivo aqui</span>
                <span className={styles.dropSub}>ou clique para selecionar</span>
                <span className={styles.dropHint}>.xlsx ou .xls · máx 10 MB</span>
              </div>
            )}
          </div>

          <div className={styles.actions}>
            <Button
              variant="secondary"
              icon={Download}
              onClick={handleDownloadModelo}
            >
              Baixar modelo
            </Button>
            <Button
              icon={Upload}
              onClick={handleImport}
              loading={loading}
              disabled={!file}
            >
              Importar planilha
            </Button>
          </div>
        </Card>

        {/* Instructions card */}
        <Card className={styles.infoCard}>
          <div className={styles.cardTitle}>
            <AlertTriangle size={20} />
            Instruções de preenchimento
          </div>

          <div className={styles.columns}>
            {[
              { col: "nome", desc: "Nome completo do colaborador", req: true },
              { col: "cpf", desc: "CPF sem pontuação (11 dígitos)", req: true },
              { col: "cnpj_empresa", desc: "CNPJ da empresa (14 dígitos) — deve existir no sistema", req: true },
              { col: "nome_setor", desc: "Nome do setor — criado automaticamente se não existir", req: true },
              { col: "nome_funcao", desc: "Nome da função — criada automaticamente se não existir", req: true },
              { col: "data_nascimento", desc: "Formato: AAAA-MM-DD ou DD/MM/AAAA", req: true },
              { col: "sexo", desc: '"M" para masculino, "F" para feminino', req: true },
              { col: "data_admissao", desc: "Formato: AAAA-MM-DD ou DD/MM/AAAA", req: true },
              { col: "status", desc: '"Contratado", "Demitido" ou "INSS"', req: false },
              { col: "jovem_aprendiz", desc: '"Sim" ou "Não"', req: false },
            ].map(({ col, desc, req }) => (
              <div key={col} className={styles.colRow}>
                <div className={styles.colName}>
                  <code>{col}</code>
                  {req && <span className={styles.required}>*</span>}
                </div>
                <span className={styles.colDesc}>{desc}</span>
              </div>
            ))}
          </div>

          <div className={styles.infoNote}>
            <AlertTriangle size={14} />
            CPFs duplicados serão ignorados. A empresa deve existir previamente. Setores e funções são criados automaticamente.
          </div>
        </Card>
      </div>

      {/* Result */}
      {result && (
        <Card className={styles.resultCard}>
          <div className={styles.cardTitle}>Resultado da importação</div>
          <div className={styles.resultStats}>
            <div className={styles.resultStat}>
              <CheckCircle size={24} className={styles.iconGreen} />
              <span className={styles.resultNum}>{result.sucesso}</span>
              <span className={styles.resultLabel}>importados com sucesso</span>
            </div>
            <div className={styles.resultStat}>
              <XCircle size={24} className={styles.iconRed} />
              <span className={styles.resultNum}>{result.erros.length}</span>
              <span className={styles.resultLabel}>linhas com erro</span>
            </div>
            <div className={styles.resultStat}>
              <FileSpreadsheet size={24} style={{ color: "var(--text-muted)" }} />
              <span className={styles.resultNum}>{result.linhas}</span>
              <span className={styles.resultLabel}>linhas processadas</span>
            </div>
          </div>

          {result.erros.length > 0 && (
            <div className={styles.errorList}>
              <div className={styles.errorListTitle}>Linhas com erro:</div>
              {result.erros.map((e, i) => (
                <div key={i} className={styles.errorItem}>
                  <span className={styles.errorLine}>Linha {e.linha}</span>
                  <span className={styles.errorMsg}>{e.erro}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
