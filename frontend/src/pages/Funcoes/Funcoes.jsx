import { useEffect, useState } from "react";
import { funcoesAPI, setoresAPI, empresasAPI } from "../../utils/api";
import { Button, Card, Modal, Input, Select, SearchBar, EmptyState, Loading, Confirm } from "../../components/ui/UI";
import { Plus, Briefcase, Edit2, Trash2, Clock } from "lucide-react";
import toast from "react-hot-toast";
import styles from "./Funcoes.module.css";

const EMPTY = { nome: "", descricao: "", setor_id: "", periodicidade_aso_dias: "" };

export default function Funcoes() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [empresas, setEmpresas] = useState([]);
  const [setores, setSetores] = useState([]);
  const [formSetores, setFormSetores] = useState([]);
  const [empresaFilter, setEmpresaFilter] = useState("");
  const [setorFilter, setSetorFilter] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formEmpresa, setFormEmpresa] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { empresasAPI.listar().then((r) => setEmpresas(r.data)); }, []);
  useEffect(() => {
    if (empresaFilter) setoresAPI.listar({ empresa_id: empresaFilter }).then((r) => setSetores(r.data));
    else { setSetores([]); setSetorFilter(""); }
  }, [empresaFilter]);

  useEffect(() => {
    if (formEmpresa) setoresAPI.listar({ empresa_id: formEmpresa }).then((r) => setFormSetores(r.data));
    else setFormSetores([]);
  }, [formEmpresa]);

  const load = () => {
    setLoading(true);
    const params = {};
    if (setorFilter) params.setor_id = setorFilter;
    else if (empresaFilter) params.empresa_id = empresaFilter;
    funcoesAPI.listar(params).then((r) => setRows(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, [setorFilter, empresaFilter]);

  const filtered = rows.filter((r) => r.nome.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditing(null); setForm(EMPTY); setFormEmpresa(""); setFormSetores([]); setModal("form"); };
  const openEdit = (fn) => {
    setEditing(fn);
    setFormEmpresa(String(fn.setor.empresa_id));
    setoresAPI.listar({ empresa_id: fn.setor.empresa_id }).then((r) => setFormSetores(r.data));
    setForm({ nome: fn.nome, descricao: fn.descricao || "", setor_id: String(fn.setor_id), periodicidade_aso_dias: fn.periodicidade_aso_dias || "" });
    setModal("form");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, setor_id: Number(form.setor_id), periodicidade_aso_dias: form.periodicidade_aso_dias ? Number(form.periodicidade_aso_dias) : undefined };
      if (editing) { await funcoesAPI.atualizar(editing.id, payload); toast.success("Função atualizada!"); }
      else { await funcoesAPI.criar(payload); toast.success("Função criada!"); }
      setModal(null); load();
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await funcoesAPI.excluir(confirm.id); toast.success("Função excluída!"); setConfirm(null); load(); }
    catch {} finally { setDeleting(false); }
  };

  const f = (k) => ({ value: form[k], onChange: (e) => setForm((p) => ({ ...p, [k]: e.target.value })) });

  const asoLabel = (dias) => {
    if (!dias) return null;
    if (dias === 180) return "Semestral";
    if (dias === 365) return "Anual";
    if (dias === 730) return "Bienal";
    return `${dias} dias`;
  };

  return (
    <div className={styles.page}>
      <div className={styles.filterBar}>
        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar função..." />
        <Select value={empresaFilter} onChange={(e) => setEmpresaFilter(e.target.value)} style={{ width: 200 }}>
          <option value="">Todas as empresas</option>
          {empresas.map((e) => <option key={e.id} value={e.id}>{e.nome_fantasia || e.razao_social}</option>)}
        </Select>
        <Select value={setorFilter} onChange={(e) => setSetorFilter(e.target.value)} style={{ width: 180 }} disabled={!empresaFilter}>
          <option value="">Todos os setores</option>
          {setores.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
        </Select>
        <Button icon={Plus} onClick={openCreate}>Nova Função</Button>
      </div>

      {loading ? <Loading /> : (
        <div className={styles.grid}>
          {filtered.length === 0 ? (
            <EmptyState icon={Briefcase} title="Nenhuma função encontrada" description="Crie a primeira função." action={<Button icon={Plus} onClick={openCreate}>Nova Função</Button>} />
          ) : filtered.map((fn) => (
            <Card key={fn.id} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={styles.idBadge}>#{fn.id}</span>
                <div className={styles.rowActions}>
                  <button className={styles.actionBtn} onClick={() => openEdit(fn)}><Edit2 size={14} /></button>
                  <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => setConfirm(fn)}><Trash2 size={14} /></button>
                </div>
              </div>
              <h3 className={styles.cardName}>{fn.nome}</h3>
              <p className={styles.cardSetor}>{fn.setor.nome}</p>
              <p className={styles.cardEmpresa}>{fn.setor.empresa.razao_social}</p>
              {fn.descricao && <p className={styles.cardDesc}>{fn.descricao}</p>}
              <div className={styles.cardStats}>
                <span>{fn._count.colaboradores} colaboradores</span>
                {fn.periodicidade_aso_dias && (
                  <span className={styles.asoPeriod}><Clock size={11} /> ASO {asoLabel(fn.periodicidade_aso_dias)}</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modal === "form"} onClose={() => setModal(null)} title={editing ? "Editar Função" : "Nova Função"} width={480}>
        <div className={styles.formFields}>
          <Select label="Empresa *" value={formEmpresa} onChange={(e) => { setFormEmpresa(e.target.value); setForm((p) => ({ ...p, setor_id: "" })); }}>
            <option value="">Selecione a empresa</option>
            {empresas.map((e) => <option key={e.id} value={e.id}>{e.nome_fantasia || e.razao_social}</option>)}
          </Select>
          <Select label="Setor *" {...f("setor_id")} disabled={!formEmpresa}>
            <option value="">Selecione o setor</option>
            {formSetores.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </Select>
          <Input label="Nome da Função *" placeholder="Ex: Operador de Máquina" {...f("nome")} />
          <Input label="Descrição" placeholder="Descrição opcional" {...f("descricao")} />
          <Input label="Periodicidade do ASO (dias)" type="number" placeholder="Ex: 365 (anual), 180 (semestral)" {...f("periodicidade_aso_dias")} />
        </div>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? "Salvar" : "Criar função"}</Button>
        </div>
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        title="Excluir função" message={`Excluir a função "${confirm?.nome}"?`} loading={deleting} />
    </div>
  );
}
