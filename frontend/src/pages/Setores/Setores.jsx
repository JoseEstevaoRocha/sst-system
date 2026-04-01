import { useEffect, useState } from "react";
import { setoresAPI, empresasAPI } from "../../utils/api";
import { Button, Card, Badge, Modal, Input, Select, SearchBar, EmptyState, Loading, Confirm } from "../../components/ui/UI";
import { Plus, Layers, Edit2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import styles from "./Setores.module.css";

const EMPTY = { nome: "", descricao: "", empresa_id: "" };

export default function Setores() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [empresas, setEmpresas] = useState([]);
  const [empresaFilter, setEmpresaFilter] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { empresasAPI.listar().then((r) => setEmpresas(r.data)); }, []);

  const load = () => {
    setLoading(true);
    setoresAPI.listar(empresaFilter ? { empresa_id: empresaFilter } : {})
      .then((r) => setRows(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [empresaFilter]);

  const filtered = rows.filter((r) => r.nome.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal("form"); };
  const openEdit = (s) => { setEditing(s); setForm({ nome: s.nome, descricao: s.descricao || "", empresa_id: String(s.empresa_id) }); setModal("form"); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, empresa_id: Number(form.empresa_id) };
      if (editing) { await setoresAPI.atualizar(editing.id, payload); toast.success("Setor atualizado!"); }
      else { await setoresAPI.criar(payload); toast.success("Setor criado!"); }
      setModal(null); load();
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await setoresAPI.excluir(confirm.id); toast.success("Setor excluído!"); setConfirm(null); load(); }
    catch {} finally { setDeleting(false); }
  };

  const f = (k) => ({ value: form[k], onChange: (e) => setForm((p) => ({ ...p, [k]: e.target.value })) });

  return (
    <div className={styles.page}>
      <div className={styles.filterBar}>
        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar setor..." />
        <Select value={empresaFilter} onChange={(e) => setEmpresaFilter(e.target.value)} style={{ width: 220 }}>
          <option value="">Todas as empresas</option>
          {empresas.map((e) => <option key={e.id} value={e.id}>{e.nome_fantasia || e.razao_social}</option>)}
        </Select>
        <Button icon={Plus} onClick={openCreate}>Novo Setor</Button>
      </div>

      {loading ? <Loading /> : (
        <div className={styles.grid}>
          {filtered.length === 0 ? (
            <EmptyState icon={Layers} title="Nenhum setor encontrado" description="Crie o primeiro setor para começar." action={<Button icon={Plus} onClick={openCreate}>Novo Setor</Button>} />
          ) : filtered.map((s) => (
            <Card key={s.id} className={styles.card}>
              <div className={styles.cardTop}>
                <span className={styles.idBadge}>#{s.id}</span>
                <div className={styles.rowActions}>
                  <button className={styles.actionBtn} onClick={() => openEdit(s)}><Edit2 size={14} /></button>
                  <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => setConfirm(s)}><Trash2 size={14} /></button>
                </div>
              </div>
              <h3 className={styles.cardName}>{s.nome}</h3>
              <p className={styles.cardCompany}>{s.empresa.nome_fantasia || s.empresa.razao_social}</p>
              {s.descricao && <p className={styles.cardDesc}>{s.descricao}</p>}
              <div className={styles.cardStats}>
                <span>{s._count.colaboradores} colaboradores</span>
                <span>{s._count.funcoes} funções</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modal === "form"} onClose={() => setModal(null)} title={editing ? "Editar Setor" : "Novo Setor"} width={480}>
        <div className={styles.formFields}>
          <Select label="Empresa *" {...f("empresa_id")}>
            <option value="">Selecione a empresa</option>
            {empresas.map((e) => <option key={e.id} value={e.id}>{e.nome_fantasia || e.razao_social}</option>)}
          </Select>
          <Input label="Nome do Setor *" placeholder="Ex: Produção, Manutenção..." {...f("nome")} />
          <Input label="Descrição" placeholder="Descrição opcional do setor" {...f("descricao")} />
        </div>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? "Salvar" : "Criar setor"}</Button>
        </div>
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        title="Excluir setor" message={`Excluir o setor "${confirm?.nome}"?`} loading={deleting} />
    </div>
  );
}
