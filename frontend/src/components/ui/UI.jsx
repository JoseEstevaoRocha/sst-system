import styles from "./UI.module.css";

/* ── BUTTON ─────────────────────────────────────────────────────────────── */
export function Button({ children, variant = "primary", size = "md", loading, icon: Icon, ...props }) {
  return (
    <button
      className={`${styles.btn} ${styles[`btn_${variant}`]} ${styles[`btn_${size}`]}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <span className={styles.spinner} /> : Icon && <Icon size={16} />}
      {children}
    </button>
  );
}

/* ── INPUT ──────────────────────────────────────────────────────────────── */
export function Input({ label, error, icon: Icon, ...props }) {
  return (
    <div className={styles.fieldWrap}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.inputWrap}>
        {Icon && <Icon size={16} className={styles.inputIcon} />}
        <input className={`${styles.input} ${Icon ? styles.inputWithIcon : ""} ${error ? styles.inputError : ""}`} {...props} />
      </div>
      {error && <span className={styles.errorMsg}>{error}</span>}
    </div>
  );
}

/* ── SELECT ─────────────────────────────────────────────────────────────── */
export function Select({ label, error, children, ...props }) {
  return (
    <div className={styles.fieldWrap}>
      {label && <label className={styles.label}>{label}</label>}
      <select className={`${styles.select} ${error ? styles.inputError : ""}`} {...props}>
        {children}
      </select>
      {error && <span className={styles.errorMsg}>{error}</span>}
    </div>
  );
}

/* ── BADGE ──────────────────────────────────────────────────────────────── */
const BADGE_COLORS = {
  Contratado: "success", Ativa: "success",
  Demitido: "danger", Inativa: "danger",
  INSS: "warning",
  Vencido: "danger", Urgente: "warning", Próximo: "info",
  M: "info", F: "purple",
};

export function Badge({ label, color }) {
  const c = color || BADGE_COLORS[label] || "default";
  return <span className={`${styles.badge} ${styles[`badge_${c}`]}`}>{label}</span>;
}

/* ── CARD ───────────────────────────────────────────────────────────────── */
export function Card({ children, className = "", ...props }) {
  return <div className={`${styles.card} ${className}`} {...props}>{children}</div>;
}

/* ── STAT CARD ──────────────────────────────────────────────────────────── */
export function StatCard({ label, value, icon: Icon, color = "accent", delta }) {
  return (
    <div className={`${styles.statCard} ${styles[`statCard_${color}`]}`}>
      <div className={styles.statHeader}>
        <span className={styles.statLabel}>{label}</span>
        {Icon && <div className={styles.statIcon}><Icon size={20} /></div>}
      </div>
      <div className={styles.statValue}>{value ?? "—"}</div>
      {delta !== undefined && (
        <div className={styles.statDelta}>{delta}</div>
      )}
    </div>
  );
}

/* ── MODAL ──────────────────────────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, width = 540 }) {
  if (!open) return null;
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} style={{ maxWidth: width }} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>{title}</h3>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>
        <div className={styles.modalBody}>{children}</div>
      </div>
    </div>
  );
}

/* ── SEARCH BAR ─────────────────────────────────────────────────────────── */
export function SearchBar({ value, onChange, placeholder = "Buscar..." }) {
  return (
    <div className={styles.searchBar}>
      <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
      </svg>
      <input
        className={styles.searchInput}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  );
}

/* ── EMPTY STATE ────────────────────────────────────────────────────────── */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className={styles.emptyState}>
      {Icon && <div className={styles.emptyIcon}><Icon size={40} /></div>}
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description && <p className={styles.emptyDesc}>{description}</p>}
      {action && <div className={styles.emptyAction}>{action}</div>}
    </div>
  );
}

/* ── LOADING ────────────────────────────────────────────────────────────── */
export function Loading({ text = "Carregando..." }) {
  return (
    <div className={styles.loadingWrap}>
      <div className={styles.loadingSpinner} />
      <span className={styles.loadingText}>{text}</span>
    </div>
  );
}

/* ── CONFIRM DIALOG ─────────────────────────────────────────────────────── */
export function Confirm({ open, onClose, onConfirm, title, message, loading }) {
  if (!open) return null;
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>{title}</h3>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>
        <div className={styles.modalBody}>
          <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>{message}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Button variant="ghost" onClick={onClose}>Cancelar</Button>
            <Button variant="danger" onClick={onConfirm} loading={loading}>Excluir</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
