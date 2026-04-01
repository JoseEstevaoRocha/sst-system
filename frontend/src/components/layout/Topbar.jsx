import { useLocation } from "react-router-dom";
import { Sun, Moon, Bell, Search, Menu } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import styles from "./Topbar.module.css";

const PAGE_TITLES = {
  "/dashboard":     { title: "Dashboard",        sub: "Visão geral do sistema" },
  "/empresas":      { title: "Empresas",          sub: "Gerencie as empresas cadastradas" },
  "/colaboradores": { title: "Colaboradores",     sub: "Gerencie os colaboradores" },
  "/setores":       { title: "Setores",           sub: "Setores por empresa" },
  "/funcoes":       { title: "Funções",           sub: "Funções por setor" },
  "/importacao":    { title: "Importação Excel",  sub: "Importe colaboradores em lote" },
};

export default function Topbar({ sidebarCollapsed, onMenuToggle, filterSlot }) {
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const page = PAGE_TITLES[location.pathname] || { title: "SST Manager", sub: "" };

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button className={styles.menuBtn} onClick={onMenuToggle} title="Menu">
          <Menu size={20} />
        </button>
        <div className={styles.pageInfo}>
          <h1 className={styles.title}>{page.title}</h1>
          <span className={styles.sub}>{page.sub}</span>
        </div>
      </div>

      <div className={styles.right}>
        {filterSlot && <div className={styles.filterArea}>{filterSlot}</div>}

        <button className={styles.iconBtn} onClick={toggle} title={theme === "light" ? "Modo escuro" : "Modo claro"}>
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <button className={styles.iconBtn} title="Notificações">
          <Bell size={18} />
          <span className={styles.badge}>3</span>
        </button>

        <div className={styles.avatar} title="Usuário">
          <span>AD</span>
        </div>
      </div>
    </header>
  );
}
