import { promises as fs } from "node:fs";
import path from "node:path";
import { zipSync } from "fflate";
import { FENGZHI, readConfig, readJson, ROOT, sha256 } from "./lib.mjs";

// 组装可分发给丰知客户端安装的资源包，结构与已安装版本一致：
// kit/ + plugin/ + manifest.json + README.md + LICENSE
const config = await readConfig();
const archiveName = `${config.id}-${config.version}.zip`;
const outputDirectory = path.join(ROOT, "dist", "fengzhi");
const archivePath = path.join(outputDirectory, archiveName);
const manifestPath = path.join(FENGZHI, "manifest.json");
const manifest = await readJson(manifestPath);

if (manifest.version !== config.version) {
  throw new Error("manifest.json 版本与 config.json 不一致，请先运行 fengzhi:build");
}

const entries = {};
for (const [relative, expected] of Object.entries(manifest.files)) {
  if (relative === "README.md" || relative === "LICENSE") continue;
  const source = relative.startsWith("plugin/") ? path.join(FENGZHI, relative) : path.join(ROOT, relative.slice("kit/".length));
  const content = await fs.readFile(source);
  if (sha256(content) !== expected) throw new Error(`内容与清单不一致：${relative}`);
  entries[relative] = content;
}

// README 由生成器固定渲染，需从清单反查是否与本文件一致。
const { renderPackageReadme } = await import("./lib.mjs");
const readme = renderPackageReadme(config, {
  upstreamVersion: manifest.upstreamVersion,
  upstreamCommit: manifest.upstreamCommit,
});
if (sha256(Buffer.from(readme, "utf8")) !== manifest.files["README.md"]) {
  throw new Error("README.md 内容与清单不一致，请运行 fengzhi:build");
}
entries["README.md"] = Buffer.from(readme, "utf8");
entries["LICENSE"] = await fs.readFile(path.join(ROOT, "LICENSE"));
entries["manifest.json"] = await fs.readFile(manifestPath);

// 清单自身不在 files 索引内，包内条目数为清单条目 + 1。
if (Object.keys(entries).length !== Object.keys(manifest.files).length + 1) {
  throw new Error("资源包条目数与清单不一致");
}
for (const required of ["kit/AGENTS.md", "plugin/.claude-plugin/plugin.json", "kit/scripts/create-project.mjs"]) {
  if (!entries[required]) throw new Error(`资源包缺少必需文件：${required}`);
}

// 安装态目录不得进入分发包，项目生成的 dist 也不随包分发。
const leaked = Object.keys(entries).filter(
  (file) => /(^|\/)\.git(\/|$)/.test(file) || /(^|\/)node_modules\/(?!fflate)/.test(file) || /\/dist\//.test(file),
);
if (leaked.length) throw new Error(`分发包含不可发布路径：${leaked.join("、")}`);

const archive = zipSync(entries, { level: 6 });
await fs.mkdir(outputDirectory, { recursive: true });
await fs.writeFile(archivePath, archive);
const digest = sha256(archive);
await fs.writeFile(`${archivePath}.sha256`, `${digest}  ${archiveName}\n`, "utf8");

console.log(`已生成 ${path.relative(ROOT, archivePath)}（${Object.keys(entries).length} 个文件）`);
console.log(`SHA-256 ${digest}`);
