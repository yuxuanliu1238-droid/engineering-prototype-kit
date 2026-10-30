# 丰知适配层

把上游 `skills/` 转成丰知客户端可安装的资源包。仓库里技能正文只有 `skills/` 一份，`fengzhi/plugin/` 与 `fengzhi/manifest.json` 全部由生成器产出，不手工编辑。

## 目录

| 文件 | 作用 |
|---|---|
| `config.json` | 资源包 id、版本、技能顺序、上游提交。改版本只改这里 |
| `adaptation.md` | 插入每个 `SKILL.md` frontmatter 之后的「丰知会话适配」段原文 |
| `lib.mjs` | 生成逻辑：命名空间替换、适配块注入、kit 文件清单、清单哈希 |
| `build.mjs` | 生成 `plugin/` 与 `manifest.json`；`--check` 只校验不写盘 |
| `package.mjs` | 组装 `dist/fengzhi/<id>-<version>.zip` 与 `.sha256` |
| `plugin/` | 生成物：`prototype-studio:*` 命名空间技能 |
| `manifest.json` | 生成物：全量文件 SHA-256 清单 |

## 命令

本机没有 node/pnpm，用丰知客户端的 Electron 运行时执行：

```bash
ELECTRON_RUN_AS_NODE=1 "/Applications/丰知Claude Code.app/Contents/MacOS/丰知Claude Code" fengzhi/build.mjs
ELECTRON_RUN_AS_NODE=1 "/Applications/丰知Claude Code.app/Contents/MacOS/丰知Claude Code" fengzhi/build.mjs --check
ELECTRON_RUN_AS_NODE=1 "/Applications/丰知Claude Code.app/Contents/MacOS/丰知Claude Code" fengzhi/package.mjs
```

有 node 的环境等价于 `pnpm fengzhi:build` / `fengzhi:check` / `fengzhi:package`。

## 生成规则

1. 每个技能文件复制到 `plugin/skills/`，全文把 `$<技能名>` 换成 `prototype-studio:<技能名>`；替换后若仍残留 `$<技能名>` 直接报错。
2. 只有 `SKILL.md` 额外在 frontmatter 之后插入 `adaptation.md` 的内容，其他参考文件只做命名空间替换。
3. `plugin/.claude-plugin/plugin.json` 取 `config.json` 的 id、version、description。
4. `manifest.json` 覆盖 `kit/`（仓库全量，排除 `fengzhi/`、`.git`、`dist`、`inbox` 正文，仅保留 `node_modules/fflate` 的 js + LICENSE + package.json）、`plugin/`、`README.md`、`LICENSE`。
5. 资源包 README 由 `lib.mjs` 的 `renderPackageReadme` 固定渲染，上游提交取 `git rev-parse HEAD`。

## 边界

- 生成器只读 `skills/`、`LICENSE` 与依赖；不改 `skills/`、`templates/`、`scripts/` 等上游文件。
- 升级版本时改 `config.json` 的 `version`，重建后 `manifest.json` 与 `plugin.json` 同步更新。
- 已安装的业务项目不受影响；新模板只影响之后新建的项目。
- `skills/` 有改动而未重新生成时，`fengzhi:check` 会失败并列出差异文件。
