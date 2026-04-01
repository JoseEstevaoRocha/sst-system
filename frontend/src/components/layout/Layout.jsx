import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import styles from "./Layout.module.css";

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`${styles.layout} ${collapsed ? styles.collapsed : ""}`}>
      <Sidebar collapsed={collapsed} onCollapse={() => setCollapsed((c) => !c)} />
      <div className={styles.main}>
        <Topbar
          sidebarCollapsed={collapsed}
          onMenuToggle={() => setCollapsed((c) => !c)}
        />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
