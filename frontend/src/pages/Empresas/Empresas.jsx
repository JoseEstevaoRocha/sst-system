import { useEffect, useState } from "react";
import { empresasAPI } from "../../utils/api";
import { Button, Card, Badge, Modal, Input, Select, SearchBar, EmptyState, Loading, Confirm } from "../../components/ui/UI";
import { Plus, Building2, Edit2, Trash2, Eye, Phone, Mail, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import styles from "./Empresas.module.css";

const EMPTY_FORM = { razao_social: "", nome_fantasia: "", cnpj: "", endereco: "", telefone: "", email: "", status: "Ativa" };

export default function Empresas() {
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [modal, setModal] = useState(null); // null | "form" | "view"
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    empresasAPI.listar({ search: search || undefined, status: statusFilter || undefined })
      .then((r) => setEmpresas(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, statusFilter]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal("form"); };
  const openEdit = (e) => { setEditing(e); setForm({ ...e, cnpj: e.cnpj || "", telefone: e.telefone || "", email: e.email || "", endereco: e.endereco || "", nome_fantasia: e.nome_fantasia || "" }); setModal("form"); };
  const openView = (e) => { setEditing(e); setModal("view"); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) {
        await empresasAPI.atualizar(editing.id, form);
        toast.success("Empresa atualizada!");
      } else {
        await empresasAPI.criar(form);
        toast.success("Empresa criada!");
      }
      setModal(null);
      load();
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await empresasAPI.excluir(confirm.id);
      toast.success("Empresa excluída!");
      setConfirm(null);
      load();
    } catch {}
    setDeleting(false);
  };

  const f = (k) => ({ value: form[k], onChange: (e) => setForm((p) => ({ ...p, [k]: e.target.value })) });

  return (
    <div className={styles.page}>
      {/* Filter Bar */}
      <div className={styles.filterBar}>
        <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar empresa..." />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 160 }}>
          <option value="">Todos os status</option>
          <option value="Ativa">Ativa</option>
          <option value="Inativa">Inativa</option>
        </Select>
        <Button icon={Plus} onClick={openCreate}>Nova Empresa</Button>
      </div>

      {loading ? <Loading /> : (
        <div className={styles.grid}>
          {empresas.length === 0 ? (
            <EmptyState icon={Building2} title="Nenhuma empresa encontrada" description="Crie a primeira empresa para começar." action={<Button icon={Plus} onClick={openCreate}>Nova Empresa</Button>} />
          ) : empresas.map((emp) => (
            <Card key={emp.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardId}>#{emp.id}</div>
                <Badge label={emp.status} />
              </div>
              <h3 className={styles.cardName}>{emp.nome_fantasia || emp.razao_social}</h3>
              {emp.nome_fantasia && <p className={styles.cardRazao}>{emp.razao_social}</p>}
              <p className={styles.cardCnpj}>CNPJ: {emp.cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")}</p>

              <div className={styles.cardStats}>
                <div className={styles.stat}><Users2 size={14} />{emp._count.colaboradores} colab.</div>
                <div className={styles.stat}><Layers2 size={14} />{emp._count.setores} setores</div>
              </div>

              <div className={styles.cardMeta}>
                {emp.telefone && <span><Phone size={11} /> {emp.telefone}</span>}
                {emp.email && <span><Mail size={11} /> {emp.email}</span>}
              </div>

              <div className={styles.cardActions}>
                <Button variant="ghost" size="sm" icon={Eye} onClick={() => openView(emp)}>Ver</Button>
                <Button variant="secondary" size="sm" icon={Edit2} onClick={() => openEdit(emp)}>Editar</Button>
                <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setConfirm(emp)} style={{ color: "var(--danger)" }}>Excluir</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal open={modal === "form"} onClose={() => setModal(null)} title={editing ? "Editar Empresa" : "Nova Empresa"} width={600}>
        <div className={styles.formGrid}>
          <Input label="Razão Social *" placeholder="Razão social da empresa" {...f("razao_social")} />
          <Input label="Nome Fantasia" placeholder="Nome fantasia (opcional)" {...f("nome_fantasia")} />
          <Input label="CNPJ *" placeholder="Apenas números (14 dígitos)" maxLength={14} {...f("cnpj")} />
          <Select label="Status" {...f("status")}>
            <option value="Ativa">Ativa</option>
            <option value="Inativa">Inativa</option>
          </Select>
          <Input label="Telefone" placeholder="(00) 00000-0000" {...f("telefone")} />
          <Input label="E-mail" type="email" placeholder="contato@empresa.com.br" {...f("email")} />
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Endereço" placeholder="Rua, número, bairro, cidade/UF" {...f("endereco")} icon={MapPin} />
          </div>
        </div>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? "Salvar alterações" : "Criar empresa"}</Button>
        </div>
      </Modal>

      {/* View Modal */}
      <Modal open={modal === "view"} onClose={() => setModal(null)} title="Detalhes da Empresa" width={520}>
        {editing && (
          <div className={styles.viewGrid}>
            <div className={styles.viewRow}><span>ID</span><strong>#{editing.id}</strong></div>
            <div className={styles.viewRow}><span>Razão Social</span><strong>{editing.razao_social}</strong></div>
            <div className={styles.viewRow}><span>Nome Fantasia</span><strong>{editing.nome_fantasia || "—"}</strong></div>
            <div className={styles.viewRow}><span>CNPJ</span><strong>{editing.cnpj}</strong></div>
            <div className={styles.viewRow}><span>Status</span><Badge label={editing.status} /></div>
            <div className={styles.viewRow}><span>Telefone</span><strong>{editing.telefone || "—"}</strong></div>
            <div className={styles.viewRow}><span>E-mail</span><strong>{editing.email || "—"}</strong></div>
            <div className={styles.viewRow}><span>Endereço</span><strong>{editing.endereco || "—"}</strong></div>
            <div className={styles.viewRow}><span>Colaboradores</span><strong>{editing._count?.colaboradores ?? "—"}</strong></div>
            <div className={styles.viewRow}><span>Setores</span><strong>{editing._count?.setores ?? "—"}</strong></div>
          </div>
        )}
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        title="Excluir empresa" message={`Tem certeza que deseja excluir "${confirm?.razao_social}"? Esta ação não pode ser desfeita.`}
        loading={deleting} />
    </div>
  );
}

// inline icons to avoid extra import
function Users2({ size }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }
function Layers2({ size }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>; }
