import { useEffect, useState } from "react";
import { dashboardAPI, empresasAPI } from "../../utils/api";
import { StatCard, Card, Badge, Loading, Select } from "../../components/ui/UI";
import {
  Users, Building2, Layers, Briefcase, AlertTriangle, TrendingUp,
  CalendarClock, UserCheck
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import styles from "./Dashboard.module.css";

const COLORS = ["#2563eb", "#16a34a", "#d97706", "#dc2626", "#0891b2", "#7c3aed"];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [empresas, setEmpresas] = useState([]);
  const [empresaId, setEmpresaId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    empresasAPI.listar().then((r) => setEmpresas(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    dashboardAPI
      .stats(empresaId ? { empresa_id: empresaId } : {})
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [empresaId]);

  if (loading) return <Loading text="Carregando dashboard..." />;
  if (!data) return null;

  const { resumo, colaboradoresPorStatus, colaboradoresPorSetor, colaboradoresPorSexo, proximosAsos, colaboradoresRecentes } = data;

  return (
    <div className={styles.page}>
      {/* Filter bar */}
      <div className={styles.filterBar}>
        <Select
          value={empresaId}
          onChange={(e) => setEmpresaId(e.target.value)}
          style={{ width: 260 }}
        >
          <option value="">Todas as empresas</option>
          {empresas.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nome_fantasia || e.razao_social}
            </option>
          ))}
        </Select>
      </div>

      {/* Stat cards */}
      <div className={styles.statsGrid}>
        <StatCard label="Colaboradores" value={resumo.totalColaboradores} icon={Users} color="accent" delta="Total cadastrado" />
        <StatCard label="Empresas" value={resumo.totalEmpresas} icon={Building2} color="green" delta="Empresas ativas" />
        <StatCard label="Setores" value={resumo.totalSetores} icon={Layers} color="yellow" delta="Setores cadastrados" />
        <StatCard label="Idade Média" value={`${resumo.idadeMedia} anos`} icon={TrendingUp} color="cyan" delta="Dos colaboradores" />
      </div>

      {/* Charts row */}
      <div className={styles.chartsRow}>
        <Card className={styles.chartCard}>
          <h3 className={styles.cardTitle}>Colaboradores por Setor</h3>
          {colaboradoresPorSetor.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={colaboradoresPorSetor} margin={{ top: 8, right: 8, bottom: 8, left: -20 }}>
                <XAxis dataKey="setor" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 13 }}
                  cursor={{ fill: "var(--bg-hover)" }}
                />
                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                  {colaboradoresPorSetor.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.noData}>Sem dados</div>
          )}
        </Card>

        <Card className={styles.chartCard}>
          <h3 className={styles.cardTitle}>Distribuição por Sexo</h3>
          {colaboradoresPorSexo.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={colaboradoresPorSexo} dataKey="total" nameKey="sexo" cx="50%" cy="50%" outerRadius={80} label={({ sexo, percent }) => `${sexo} ${(percent * 100).toFixed(0)}%`}>
                  {colaboradoresPorSexo.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.noData}>Sem dados</div>
          )}
        </Card>

        <Card className={styles.chartCard}>
          <h3 className={styles.cardTitle}>Status dos Colaboradores</h3>
          {colaboradoresPorStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={colaboradoresPorStatus} dataKey="total" nameKey="status" cx="50%" cy="50%" outerRadius={80} label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`}>
                  {colaboradoresPorStatus.map((entry, i) => {
                    const color = entry.status === "Contratado" ? "#16a34a" : entry.status === "Demitido" ? "#dc2626" : "#d97706";
                    return <Cell key={i} fill={color} />;
                  })}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.noData}>Sem dados</div>
          )}
        </Card>
      </div>

      {/* Bottom row */}
      <div className={styles.bottomRow}>
        {/* ASOs */}
        <Card className={styles.asoCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}><CalendarClock size={18} /> Próximos ASOs</h3>
            <span className={styles.cardCount}>{proximosAsos.length} pendentes</span>
          </div>
          {proximosAsos.length > 0 ? (
            <div className={styles.asoList}>
              {proximosAsos.slice(0, 8).map((aso) => (
                <div key={aso.id} className={styles.asoItem}>
                  <div className={styles.asoInfo}>
                    <span className={styles.asoName}>{aso.nome}</span>
                    <span className={styles.asoMeta}>{aso.empresa} · {aso.funcao}</span>
                  </div>
                  <div className={styles.asoRight}>
                    <Badge label={aso.status} />
                    <span className={styles.asoDate}>
                      {aso.diasRestantes < 0
                        ? `${Math.abs(aso.diasRestantes)}d vencido`
                        : `${aso.diasRestantes}d restantes`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.noData}>Nenhum ASO pendente nos próximos 60 dias 🎉</div>
          )}
        </Card>

        {/* Recent */}
        <Card className={styles.recentCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}><UserCheck size={18} /> Recém Cadastrados</h3>
          </div>
          <div className={styles.recentList}>
            {colaboradoresRecentes.map((c) => (
              <div key={c.id} className={styles.recentItem}>
                <div className={styles.recentAvatar}>
                  {c.nome.split(" ").slice(0, 2).map((n) => n[0]).join("")}
                </div>
                <div className={styles.recentInfo}>
                  <span className={styles.recentName}>{c.nome}</span>
                  <span className={styles.recentMeta}>{c.funcao.nome} · {c.setor.nome}</span>
                </div>
                <Badge label={c.status} />
              </div>
            ))}
            {colaboradoresRecentes.length === 0 && (
              <div className={styles.noData}>Nenhum colaborador cadastrado ainda.</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
