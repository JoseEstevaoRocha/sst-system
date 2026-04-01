import { useEffect, useState } from "react";
import { colaboradoresAPI, empresasAPI, setoresAPI, funcoesAPI } from "../../utils/api";
import { Button, Badge, Modal, Input, Select, SearchBar, EmptyState, Loading, Confirm } from "../../components/ui/UI";
import { Plus, Users, Edit2, Trash2, Eye } from "lucide-react";
import toast from "react-hot-toast";
import styles from "./Colaboradores.module.css";

const EMPTY = {
  nome: "", cpf: "", data_nascimento: "", sexo: "M",
  data_admissao: "", status: "Contratado", jovem_aprendiz: false,
  empresa_id: "", setor_id: "", funcao_id: "", data_ultimo_aso: "",
};

export default function Colaboradores() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [empresas, setEmpresas] = useState([]);
  const [setores, setSetores] = useState([]);
  const [funcoes, setFuncoes] = useState([]);
  const [filters, setFilters] = useState({ search: "", empresa_id: "", setor_id: "", status: "" });
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { empresasAPI.listar().then((r) => setEmpresas(r.data)); }, []);

  useEffect(() => {
    if (form.empresa_id) {
      setoresAPI.listar({ empresa_id: form.empresa_id }).then((r) => setSetores(r.data));
    } else { setSetores([]); }
    setForm((p) => ({ ...p, setor_id: "", funcao_id: "" }));
  }, [form.empresa_id]);

  useEffect(() => {
    if (form.setor_id) {
      funcoesAPI.listar({ setor_id: form.setor_id }).then((r) => setFuncoes(r.data));
    } else { setFuncoes([]); }
    setForm((p) => ({ ...p, funcao_id: "" }));
  }, [form.setor_id]);

  const load = () => {
    setLoading(true);
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.empresa_id) params.empresa_id = filters.empresa_id;
    if (filters.setor_id) params.setor_id = filters.setor_id;
    if (filters.status) params.status = filters.status;
    colaboradoresAPI.listar(params).then((r) => setRows(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filters]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setSetores([]); setFuncoes([]);
    setModal("form");
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      nome: c.nome, cpf: c.cpf,
      data_nascimento: c.data_nascimento?.split("T")[0] || "",
      sexo: c.sexo,
      data_admissao: c.data_admissao?.split("T")[0] || "",
      status: c.status, jovem_aprendiz: c.jovem_aprendiz,
      empresa_id: String(c.empresa_id),
      setor_id: String(c.setor_id),
      funcao_id: String(c.funcao_id),
      data_ultimo_aso: c.data_ultimo_aso?.split("T")[0] || "",
    });
    // Load dependent selects
    setoresAPI.listar({ empresa_id: c.empresa_id }).then((r) => setSetores(r.data));
    funcoesAPI.listar({ setor_id: c.setor_id }).then((r) => setFuncoes(r.data));
    setModal("form");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        empresa_id: Number(form.empresa_id),
        setor_id: Number(form.setor_id),
        funcao_id: Number(form.funcao_id),
        jovem_aprendiz: form.jovem_aprendiz === true || form.jovem_aprendiz === "true",
        data_ultimo_aso: form.data_ultimo_aso || undefined,
      };
      if (editing) {
        await colaboradoresAPI.atualizar(editing.id, payload);
        toast.success("Colaborador atualizado!");
      } else {
        await colaboradoresAPI.criar(payload);
        toast.success("Colaborador criado!");
      }
      setModal(null);
      load();
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await colaboradoresAPI.excluir(confirm.id);
      toast.success("Colaborador excluído!");
      setConfirm(null); load();
    } catch {}
    setDeleting(false);
  };

  const f = (k) => ({
    value: form[k],
    onChange: (e) => setForm((p) => ({ ...p, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value })),
  });

  const setFilter = (k) => (e) => setFilters((p) => ({ ...p, [k]: e.target.value }));

  const calcIdade = (nasc) => {
    if (!nasc) return "—";
    return Math.floor((new Date() - new Date(nasc)) / (365.25 * 24 * 60 * 60 * 1000)) + " anos";
  };

  return (
    <div className={styles.page}>
      <div className={styles.filterBar}>
        <SearchBar value={filters.search} onChange={setFilter("search")} placeholder="Buscar por nome ou CPF..." />
        <Select value={filters.empresa_id} onChange={setFilter("empresa_id")} style={{ width: 200 }}>
          <option value="">Todas as empresas</option>
          {empresas.map((e) => <option key={e.id} value={e.id}>{e.nome_fantasia || e.razao_social}</option>)}
        </Select>
        <Select value={filters.status} onChange={setFilter("status")} style={{ width: 160 }}>
          <option value="">Todos os status</option>
          <option value="Contratado">Contratado</option>
          <option value="Demitido">Demitido</option>
          <option value="INSS">INSS</option>
        </Select>
        <Button icon={Plus} onClick={openCreate}>Novo Colaborador</Button>
      </div>

      {loading ? <Loading /> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>CPF</th>
                <th>Empresa</th>
                <th>Setor / Função</th>
                <th>Sexo</th>
                <th>Idade</th>
                <th>Status</th>
                <th>Último ASO</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={10}><EmptyState icon={Users} title="Nenhum colaborador" description="Cadastre o primeiro colaborador." /></td></tr>
              ) : rows.map((c) => (
                <tr key={c.id}>
                  <td><span className={styles.idBadge}>#{c.id}</span></td>
                  <td>
                    <div className={styles.nameCell}>
                      <div className={styles.avatar}>{c.nome.split(" ").slice(0,2).map((n) => n[0]).join("")}</div>
                      <span>{c.nome}</span>
                    </div>
                  </td>
                  <td className={styles.mono}>{c.cpf}</td>
                  <td>{c.empresa.nome_fantasia || c.empresa.razao_social}</td>
                  <td>
                    <div className={styles.setorFuncao}>
                      <span>{c.setor.nome}</span>
                      <span className={styles.funcaoLabel}>{c.funcao.nome}</span>
                    </div>
                  </td>
                  <td><Badge label={c.sexo === "M" ? "M" : "F"} /></td>
                  <td>{calcIdade(c.data_nascimento)}</td>
                  <td><Badge label={c.status} /></td>
                  <td className={styles.mono}>{c.data_ultimo_aso ? c.data_ultimo_aso.split("T")[0] : "—"}</td>
                  <td>
                    <div className={styles.rowActions}>
                      <button className={styles.actionBtn} onClick={() => openEdit(c)} title="Editar"><Edit2 size={14} /></button>
                      <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => setConfirm(c)} title="Excluir"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal === "form"} onClose={() => setModal(null)} title={editing ? "Editar Colaborador" : "Novo Colaborador"} width={680}>
        <div className={styles.formGrid}>
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Nome Completo *" placeholder="Nome do colaborador" {...f("nome")} />
          </div>
          <Input label="CPF *" placeholder="Apenas números" maxLength={11} {...f("cpf")} />
          <Input label="Data de Nascimento *" type="date" {...f("data_nascimento")} />
          <Select label="Sexo *" {...f("sexo")}>
            <option value="M">Masculino</option>
            <option value="F">Feminino</option>
          </Select>
          <Input label="Data de Admissão *" type="date" {...f("data_admissao")} />
          <Select label="Empresa *" value={form.empresa_id} onChange={(e) => setForm((p) => ({ ...p, empresa_id: e.target.value, setor_id: "", funcao_id: "" }))}>
            <option value="">Selecione a empresa</option>
            {empresas.map((e) => <option key={e.id} value={e.id}>{e.nome_fantasia || e.razao_social}</option>)}
          </Select>
          <Select label="Setor *" value={form.setor_id} onChange={(e) => setForm((p) => ({ ...p, setor_id: e.target.value, funcao_id: "" }))} disabled={!form.empresa_id}>
            <option value="">Selecione o setor</option>
            {setores.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </Select>
          <Select label="Função *" {...f("funcao_id")} disabled={!form.setor_id}>
            <option value="">Selecione a função</option>
            {funcoes.map((fn) => <option key={fn.id} value={fn.id}>{fn.nome}</option>)}
          </Select>
          <Select label="Status" {...f("status")}>
            <option value="Contratado">Contratado</option>
            <option value="Demitido">Demitido</option>
            <option value="INSS">INSS</option>
          </Select>
          <Input label="Último ASO" type="date" {...f("data_ultimo_aso")} />
          <div className={styles.checkboxField}>
            <label>
              <input type="checkbox" checked={form.jovem_aprendiz} onChange={(e) => setForm((p) => ({ ...p, jovem_aprendiz: e.target.checked }))} />
              Jovem Aprendiz
            </label>
          </div>
        </div>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
          <Button onClick={handleSave} loading={saving}>{editing ? "Salvar alterações" : "Criar colaborador"}</Button>
        </div>
      </Modal>

      <Confirm open={!!confirm} onClose={() => setConfirm(null)} onConfirm={handleDelete}
        title="Excluir colaborador" message={`Excluir "${confirm?.nome}"? Esta ação não pode ser desfeita.`} loading={deleting} />
    </div>
  );
}
