import { useEffect, useRef, useState } from "react";
import { reviewConfig, NAVIGATION } from "./config.js";
import { EvaluationBar } from "./review.jsx";
import { Records, Rules, Exceptions } from "./pages.jsx";
import { NavIcon } from "./components.jsx";
function flatten(nodes, parents = []) {
  return nodes.flatMap((node) => node.children ? flatten(node.children, [...parents, node.label]) : [{ ...node, parents }]);
}
const leaves = flatten(NAVIGATION);
function Menu({ nodes, page, open }) {
  return nodes.map((node) => node.children ? (
    <details key={node.id} open className="menu-group">
      <summary><NavIcon type={node.icon} /><span>{node.label}</span><span className="chevron">⌄</span></summary>
      <div className="menu-children"><Menu nodes={node.children} page={page} open={open} /></div>
    </details>
  ) : <button key={node.id} className={page === node.id ? "active" : ""} aria-current={page === node.id ? "page" : undefined} onClick={() => open(node.id)}><NavIcon type={node.icon} />{node.label}</button>);
}
export function BusinessShell({ location, navigate, back, reset }) {
  const page = leaves.some((item) => item.id === location.page) ? location.page : "records";
  const [tabs, setTabs] = useState([page]);
  const strip = useRef(null);
  const scenario = reviewConfig.scenarios.find((item) => item.id === location.scenario);
  const active = leaves.find((item) => item.id === page);
  useEffect(() => { setTabs((old) => old.includes(page) ? old : [...old, page]); }, [page]);
  useEffect(() => { strip.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [page, tabs]);
  const open = (id) => navigate(`/app/${id}${scenario ? `?scenario=${encodeURIComponent(scenario.id)}` : ""}`);
  const close = (id) => {
    const remaining = tabs.filter((tab) => tab !== id);
    setTabs(remaining.length ? remaining : ["records"]);
    if (id === page) open(remaining[Math.max(0, tabs.indexOf(id) - 1)] || "records");
  };
  const shown = tabs.includes(page) ? tabs : [...tabs, page];
  return <div className="app-shell">
    <aside><div className="brand"><NavIcon type="records" /><strong>{{PROJECT_NAME}}</strong></div>
      <nav aria-label="业务菜单"><Menu nodes={NAVIGATION} page={page} open={open} /></nav>
    </aside>
    <div className="business-content">
      <header className="business-header"><nav aria-label="面包屑">{[...active.parents, active.label].join(" / ")}</nav><small>演示数据</small></header>
      <div className="page-tabs"><button aria-label="页签向左滚动" onClick={() => strip.current.scrollBy({ left: -240 })}>‹</button>
        <nav ref={strip} aria-label="已打开页面">{shown.map((id) => <span key={id} className={id === page ? "selected" : ""}><button aria-current={id === page ? "page" : undefined} onClick={() => open(id)}>{leaves.find((item) => item.id === id)?.label}</button><button aria-label={`关闭${leaves.find((item) => item.id === id)?.label}`} onClick={() => close(id)}>×</button></span>)}</nav>
        <button aria-label="页签向右滚动" onClick={() => strip.current.scrollBy({ left: 240 })}>›</button>
      </div>
      <EvaluationBar scenario={scenario} back={back} reset={reset} />
      <main>{shown.map((id) => <div key={id} hidden={id !== page}>{id === "records" ? <Records /> : id === "rules" ? <Rules /> : <Exceptions />}</div>)}</main>
    </div>
  </div>;
}
