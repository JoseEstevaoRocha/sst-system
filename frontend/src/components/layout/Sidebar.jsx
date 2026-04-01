import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Building2, Users, Layers, Briefcase,
  FileSpreadsheet, ShieldCheck, ChevronRight
} from "lucide-react";
import styles from "./Sidebar.module.css";

const NAV = [
  { to: "/dashboard",     icon: LayoutDashboard,  label: "Dashboard" },
  { to: "/empresas",      icon: Building2,        label: "Empresas" },
  { to: "/colaboradores", icon: Users,             label: "Colaboradores" },
  { to: "/setores",       icon: Layers,            label: "Setores" },
  { to: "/funcoes",       icon: Briefcase,         label: "Funções" },
  { to: "/importacao",    icon: FileSpreadsheet,   label: "Importação Excel" },
];

export default function Sidebar({ collapsed, onCollapse }) {
  const location = useLocation();

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""}`}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <ShieldCheck size={22} />
        </div>
        {!collapsed && (
          <div className={styles.logoText}>
            <span className={styles.logoTitle}>SST Manager</span>
            <span className={styles.logoSub}>Segurança do Trabalho</span>
          </div>
        )}
      </div>

      <nav className={styles.nav}>
        <span className={styles.navLabel}>{!collapsed && "MENU"}</span>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ""}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={20} className={styles.linkIcon} />
            {!collapsed && <span className={styles.linkLabel}>{label}</span>}
            {!collapsed && <ChevronRight size={14} className={styles.linkArrow} />}
          </NavLink>
        ))}
      </nav>

      <button className={styles.collapseBtn} onClick={onCollapse} title={collapsed ? "Expandir" : "Recolher"}>
        <ChevronRight size={16} style={{ transform: collapsed ? "rotate(0deg)" : "rotate(180deg)", transition: "transform 0.3s" }} />
        {!collapsed && <span>Recolher</span>}
      </button>
    </aside>
  );
}
