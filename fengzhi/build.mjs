import { execFileSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  buildManifest,
  buildPlugin,
  FENGZHI,
  listPluginFiles,
  readJson,
  ROOT,
} from "./lib.mjs";

const checkOnly = process.argv.includes("--check");

function gitHead() {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return null;
  }
}

const files = await buildPlugin({ write: !checkOnly });
const { manifest } = await buildManifest(files, { upstreamCommit: gitHead() ?? "unknown" });
const manifestPath = path.join(FENGZHI, "manifest.json");

if (checkOnly) {
  let current = null;
  try {
    current = await readJson(manifestPath);
  } catch {
    console.error("manifest.json 不存在，请先运行 fengzhi:build");
    process.exitCode = 1;
  }
  if (current && JSON.stringify(current) !== JSON.stringify(manifest)) {
    const changed = Object.keys({ ...current.files, ...manifest.files })
      .filter((file) => current.files[file] !== manifest.files[file])
      .sort();
    console.error(`生成物与工作区不一致：${path.relative(ROOT, manifestPath)}`);
    console.error(changed.length ? changed.join("\n") : "元数据已变化（版本或上游提交）");
    process.exitCode = 1;
  }
  const onDisk = await listPluginFiles();
  if (JSON.stringify(onDisk) !== JSON.stringify([...files.keys()].sort())) {
    console.error("plugin/ 文件清单与生成结果不一致，请运行 fengzhi:build");
    process.exitCode = 1;
  }
  if (!process.exitCode) console.log(`fengzhi 生成物已是最新：${files.size} 个插件文件`);
} else {
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`已生成 ${path.relative(ROOT, manifestPath)}：${Object.keys(manifest.files).length} 个文件`);
  console.log(`已生成 plugin/：${files.size} 个文件`);
}

export { manifest };
