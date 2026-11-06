---
name: page-contract-and-spec
description: Write business requirement and interface review documents, or create source-traceable page contracts and generated page guides. Use for PRDs, interface specifications, testable page behavior, and document synchronization without inventing APIs or treating screenshots as requirements.
---

## 丰知会话适配

本技能仅在当前会话启用原型工坊时加载。工具包根目录：`${CLAUDE_PLUGIN_ROOT}/../kit`。
创建业务项目时从工具包根运行生成器；业务项目中的校验、状态与文档以当前已选业务项目为准。
不要把生成产物写入安装包，不在用户全局技能目录或 CLAUDE.md 中复制本工作流。
引用其他专项技能时使用 `prototype-studio:<技能名>`；先检查已安装工具与项目 package.json，勿把资源存在当作依赖已安装。
执行生成、安装依赖、构建或预览前，从工具包根运行 `node scripts/runtime-check.mjs`；Node 与 pnpm 任一未就绪时，引导用户使用客户端“原型运行环境 → 安装指引”，不要自动安装或改写全局环境。


# 页面契约与说明

## 按需事实源顺序

1. `AGENTS.md` 和 `project.config.json`。
2. 当前明确采用的需求、接口文档修订及有效正向、负向决策；互相冲突时报告待统一。
3. 状态机。
4. 目标页面现有契约。
5. 当前原型。
6. 当前页面说明。
7. 关联 CR。

字段说明、页面合并/删除和 ID 退役清单见 `references/contract-spec-format.md`。

## 业务需求与接口正文

用户要求编写或整理业务文档时，读取 `references/business-documents.md`。正文按用户已采用格式组织；两份按需模板分别服务业务需求说明书、接口说明书。

在线文档为正文事实源时，Git 只保留模板、修订引用及必要快照；本地文档须标明草稿、格式参考或镜像，不独立维护第二份正式正文。确认记录与三方差异放关联评审记录。

两种模式都可在用户授权范围内准备文档，不因写文档自动创建 CR、领域模型、正式页面契约或启用产研交接。业务正文与 CR 台账生成视图、契约生成页面说明用途不同。

## Demo UI 输出

创建或调整业务界面时先读取 `references/demo-ui-standard.md`，采用用户明确的项目规范及端类型。B 端默认列表入口，支持层级图标菜单和独立页签；核对六类常规操作的适用性。页面说明保存在文档或评审入口，不作为列表底部的教学区块。快速验证采用 UI 基线不构成启用正式页面契约。

## 页面契约

快速验证不创建正式页面契约。持续迭代中，轻量需求只做目标页面检查；标准需求建立页面、动作、状态和可观察验收事实；高风险需求再增加实际触发的权限、异常、外部系统和恢复要求。

V0.3 业务实例的条件性事实源固定为 `prototype/src/contracts/contracts.json`。每个页面必须记录 `sourceCrId`，且页面 ID 必须出现在来源 CR 的触达页面中；来源 CR 未进入实施阶段时不得创建正式契约。高风险按触发因素填写 `riskControls.permissions、dataScope、specialistConfirmations`，以及必要的 `integrations` 和 `exceptions`。

每个正式页面包含：

- 稳定 Page ID、端、角色、目标和实现状态；
- 预览入口；
- 页面区块和数据字段；
- 动作、状态、规则、外部集成、异常；
- Given/When/Then 验收事实。

动作必须包含前置条件、校验、成功、失败、下一页面、数据影响和实现状态。状态必须包含进入条件、可见变化、允许动作和恢复方式。

## 页面说明

页面说明是契约和原型的确定性生成视图，不直接维护第二份事实。生成内容区分：

- 当前原型已实现；
- 部分实现；
- 计划中；
- 待确认。

移动端按用户旅程组织；后台按页面结构、字段、状态、功能、权限、异常和接口建议组织。

## 防错

- mock、隐藏字段、旧截图不构成需求。
- 负向决策命中的字段不得写回正文或待确认问题。
- 未确认接口只写占位，不得写真实 URL 或错误码。
- 原型和契约不一致时报告同步未完成。
- ID 进入正式契约后不随意修改。
- 页面合并、删除或替换时先完成 ID 退役清单；退役 ID 不复用，历史材料保留追溯但不得继续出现在当前入口、契约或生成内容中。

## 验证

在 Kit 中修改后运行 `pnpm contracts:validate`；业务实例在契约存在时运行 `pnpm page-guides:generate` 和 `pnpm check`。未触发页面契约时，不得因契约目录不存在报错。如果原型行为变化，同时运行与风险等级匹配的页面和链接检查。

关联 CR 时，按实际产物登记 `contract、prototype、page-guide、requirement-document、interface-document`，用 `supports` 关联验收 ID，并用 `sourceRefs` 指向采用的决策、状态机、原型或治理依据。

契约校验、链接检查和证据索引属于确定性脚本职责。本 Skill 负责选择与解释验证范围，不用自然语言代替脚本结果。截图、截图索引和正式格式文档只在用户明确要求时生成；后续需要自动化时新增脚本，不新增同名治理 Skill。

## 完成标准

- 页面、动作和状态 ID 唯一。
- 契约与原型一致。
- 验收事实可观察。
- 页面说明没有覆盖高优先级事实。
- 未实现能力没有伪装为已实现。
- 合并或删除页面的旧 Page、Action、State 引用已清理或明确保留为历史追溯。

## 业务页面覆盖

构建或补齐业务 Demo 时，对照 [最小业务闭环](../prototype-sop-orchestrator/references/business-completeness.md) 核对每个范围内对象的列表、产生方式、编辑与详情、状态限制和关联页面。不能用工作台替代列表，也不能仅因有按钮就判定操作已实现。新增 / 编辑 / 详情不必分设菜单，系统生成对象不强制手动新建。策略界面必须与实际执行结果关联。

## 字段与配置一致性

涉及基础资料同步、可维护数据字典或配置联动时，读取 `references/field-and-dictionary-consistency.md`，按其中字段对照模板核对页面、配置和接口；验收实际使用位置，不将项目专属字段推广为默认业务需求。
