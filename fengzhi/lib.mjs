import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const FENGZHI = path.join(ROOT, "fengzhi");

// 分发版 kit/ 只携带生成器必需的 fflate 及其许可，前端依赖由业务项目自行安装。
const SHIPPED_DEPENDENCIES = ["node_modules/fflate"];
const SHIPPED_DEPENDENCY_FILE = /\.(?:m?js|cjs)$|(?:^|\/)LICENSE$|package\.json$/;
const SKIPPED_TOP_LEVEL = new Set(["fengzhi", "dist"]);
const SKIPPED_DIRECTORIES = new Set(["node_modules", "dist", ".git", ".pnpm"]);

export async function readJson(absolutePath) {
  return JSON.parse(await fs.readFile(absolutePath, "utf8"));
}

export async function readConfig() {
  return readJson(path.join(FENGZHI, "config.json"));
}

async function walk(startAbsolute, { keepDirectory, keepFile } = {}) {
  const output = [];
  async function visit(absolute) {
    const entries = await fs.readdir(absolute, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name));
    for (const entry of entries) {
      const child = path.join(absolute, entry.name);
      const relative = path.relative(ROOT, child).split(path.sep).join("/");
      if (entry.name === ".DS_Store" || entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (keepDirectory && !keepDirectory(relative, entry)) continue;
        await visit(child);
      } else if (entry.isFile()) {
        if (keepFile && !keepFile(relative, entry)) continue;
        output.push(relative);
      }
    }
  }
  await visit(startAbsolute);
  return output.sort();
}

export async function listKitFiles() {
  const files = await walk(ROOT, {
    keepDirectory: (relative, entry) => {
      const top = relative.split("/")[0];
      if (top === ".git" || top === "inbox") return false;
      if (!relative.includes("/") && SKIPPED_TOP_LEVEL.has(top)) return false;
      return !SKIPPED_DIRECTORIES.has(entry.name);
    },
  });
  const shipped = [];
  for (const dependency of SHIPPED_DEPENDENCIES) {
    shipped.push(...(await walkResolvedDependency(dependency)));
  }
  return [...files, "inbox/README.md", ...shipped].sort();
}

// pnpm 把依赖链接到 .pnpm 虚拟存储；分发版只解引用运行必需的 JS 与许可文件。
async function walkResolvedDependency(dependency) {
  const real = await fs.realpath(path.join(ROOT, dependency));
  const output = [];
  async function visit(absolute) {
    for (const entry of (await fs.readdir(absolute, { withFileTypes: true })).sort((left, right) =>
      left.name.localeCompare(right.name),
    )) {
      const child = path.join(absolute, entry.name);
      const relative = `${dependency}/${path.relative(real, child).split(path.sep).join("/")}`;
      if (entry.isDirectory()) await visit(child);
      else if (entry.isFile() && SHIPPED_DEPENDENCY_FILE.test(relative)) output.push(relative);
    }
  }
  await visit(real);
  return output;
}

export function listSkillsFiles() {
  return walk(path.join(ROOT, "skills"));
}

export async function listPluginFiles() {
  const pluginRoot = path.join(FENGZHI, "plugin");
  try {
    await fs.access(pluginRoot);
  } catch {
    return [];
  }
  return (await walk(pluginRoot)).map((file) => file.slice("fengzhi/".length));
}

export async function loadAdaptationBlock() {
  const text = await fs.readFile(path.join(FENGZHI, "adaptation.md"), "utf8");
  return `\n${text.trimEnd()}\n\n`;
}

function applyNamespace(text, skillNames) {
  return skillNames.reduce(
    (output, name) => output.split(`$${name}`).join(`prototype-studio:${name}`),
    text,
  );
}

export function renderSkillText(text, skillNames, adaptationBlock) {
  const namespaced = applyNamespace(text, skillNames);
  const frontmatter = namespaced.match(/^---\n[\s\S]*?\n---\n/);
  if (!frontmatter) throw new Error("SKILL.md 缺少 frontmatter");
  const end = frontmatter[0].length;
  return namespaced.slice(0, end) + adaptationBlock + namespaced.slice(end);
}

export async function buildPlugin({ write = false } = {}) {
  const config = await readConfig();
  const adaptationBlock = await loadAdaptationBlock();
  const files = new Map();
  for (const relative of await listSkillsFiles()) {
    const text = await fs.readFile(path.join(ROOT, relative), "utf8");
    const content =
      path.basename(relative) === "SKILL.md"
        ? renderSkillText(text, config.skills, adaptationBlock)
        : applyNamespace(text, config.skills);
    files.set(`plugin/${relative}`, content);
  }
  files.set(
    "plugin/.claude-plugin/plugin.json",
    `${JSON.stringify({ name: config.id, version: config.version, description: config.description }, null, 2)}\n`,
  );

  const leaked = [...files].filter(([, content]) =>
    config.skills.some((name) => content.includes(`$${name}`)),
  );
  if (leaked.length) {
    throw new Error(`命名空间替换不完整：${leaked.map(([file]) => file).join("、")}`);
  }

  if (write) await writePlugin(files);
  return files;
}

// plugin/ 完全由 skills/ 派生，每次重建以避免残留旧文件。
async function writePlugin(files) {
  const pluginRoot = path.join(FENGZHI, "plugin");
  await fs.rm(pluginRoot, { recursive: true, force: true });
  for (const [relative, content] of files) {
    const clean = relative.slice("plugin/".length);
    const target = path.join(pluginRoot, clean);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, content, "utf8");
  }
}

export function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

export function renderPackageReadme(config, { upstreamVersion, upstreamCommit }) {
  return [
    "# 原型工坊资源包",
    "",
    `上游：engineering-prototype-kit ${upstreamVersion} (${upstreamCommit.slice(0, 7)})`,
    "来源：https://github.com/yuxuanliu1238-droid/engineering-prototype-kit",
    `丰知适配版本：${config.version}`,
    "",
    "kit/ 保留上游完整资源；plugin/ 提供会话级命名空间技能。LICENSE 为上游 MIT 许可。",
    "plugin/ 与本清单由 fengzhi/build.mjs 从 skills/ 生成，请勿手工编辑。",
    "运行要求：Node >=20，pnpm@10.12.4。包内仅包含生成器所需的纯 JS fflate@0.8.2 及其许可。",
    "前端 React/Vite 依赖不在资源包中，业务项目须独立安装。",
    "首次运行依赖安装仍需访问配置的 npm 仓库；本包不声称离线可运行。",
    "使用企业 npm 镜像时只在该业务项目 .npmrc 中配置 registry，保留锁文件；不改用户全局 npm 配置。",
    "按项目 packageManager 固定版本安装依赖。GitHub 仅为源码来源，客户端资源安装从公司 OSS 获取。",
    "业务项目必须生成在用户选定的独立目录，安装目录不得用于业务编辑。",
    "",
  ].join("\n");
}

export async function buildManifest(files, { upstreamCommit }) {
  const config = await readConfig();
  const packageJson = await readJson(path.join(ROOT, "package.json"));
  const readme = renderPackageReadme(config, {
    upstreamVersion: packageJson.version,
    upstreamCommit,
  });
  const entries = {};
  for (const relative of await listKitFiles()) {
    entries[`kit/${relative}`] = sha256(await fs.readFile(path.join(ROOT, relative)));
  }
  for (const [relative, content] of files) entries[relative] = sha256(Buffer.from(content, "utf8"));
  entries["README.md"] = sha256(Buffer.from(readme, "utf8"));
  entries.LICENSE = sha256(await fs.readFile(path.join(ROOT, "LICENSE")));

  return {
    manifest: {
      schemaVersion: 1,
      id: config.id,
      version: config.version,
      upstreamVersion: packageJson.version,
      upstreamCommit,
      packageManager: config.packageManager,
      skills: config.skills,
      files: Object.fromEntries(
        Object.entries(entries).sort(([left], [right]) => left.localeCompare(right)),
      ),
    },
    readme,
  };
}
