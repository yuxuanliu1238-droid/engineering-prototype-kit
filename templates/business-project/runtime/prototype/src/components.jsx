import { SOURCE_LABELS } from "./config.js";
export function Badge({ children, tone = "plain" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
export function SourceBadge({ source }) {
  return <span className={`source ${source}`}>{SOURCE_LABELS[source] || source}</span>;
}
export function Header({ title }) {
  return <header className="page-header"><h1>{title}</h1></header>;
}
// Review context belongs to ReviewCenter / EvaluationBar; never repeat a tutorial banner in business pages.
export function DemoNotice() { return null; }
export function NavIcon({ type }) {
  const paths = {
    records: "M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5",
    alert: "M12 3 2 21h20L12 3z M12 9v5 M12 17v1",
    settings: "M4 7h16 M4 17h16 M8 4v6 M16 14v6",
  };
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={paths[type] || paths.records} /></svg>;
}
export function PanelTitle({ title, action, onClick }) {
  return (
    <div className="panel-title">
      <h2>{title}</h2>
      {action && <button onClick={onClick}>{action}</button>}
    </div>
  );
}
export function Info({ label, value }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
