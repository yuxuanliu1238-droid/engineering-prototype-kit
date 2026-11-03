---
name: prototype-sop-orchestrator
description: Start or continue an engineering prototype task, identify its project context, and select the smallest authorized path for discovery, creation, edits, review, or handoff. Use when entering the prototype workshop or deciding how to proceed with a concrete prototype task; ordinary knowledge questions do not start the workflow.
---

## 丰知会话适配

本技能仅在当前会话启用原型工坊时加载。工具包根目录：`${CLAUDE_PLUGIN_ROOT}/../kit`。
创建业务项目时从工具包根运行生成器；业务项目中的校验、状态与文档以当前已选业务项目为准。
不要把生成产物写入安装包，不在用户全局技能目录或 CLAUDE.md 中复制本工作流。
引用其他专项技能时使用 `prototype-studio:<技能名>`；先检查已安装工具与项目 package.json，勿把资源存在当作依赖已安装。
执行生成、安装依赖、构建或预览前，从工具包根运行 `node scripts/runtime-check.mjs`；Node 与 pnpm 任一未就绪时，引导用户使用客户端“原型运行环境 → 安装指引”，不要自动安装或改写全局环境。


# 工程化原型导航员

## 当前任务入口

先判断本轮请求，再读取与它有关的项目材料。启用工作坊只表示能力可用，不表示同意创建项目、实施需求或交付。

- 普通知识问答或单点建议：直接回答；不读取项目状态、不调用专项、不创建文件。即使工作坊已启用，也不强行进入流程。
- 无项目，只有想法或资料：使用 `prototype-studio:business-discovery` 在会话中整理事实、假设和缺口；不要求配置文件、任务编号或运行环境，不自动创建工程。
- 明确新建 Demo：先核对目标和输入充分度；范围与模式已确认且获得创建授权后，才使用 Kit 生成器创建独立业务项目。部分充分时先在会话中确认必要蓝图，创建后再保存到项目。
- 已选业务项目：读取适用 AGENTS、project.config.json 和 project-status.json；复用未变化的规则。Kit 安装目录仅提供工具，不作为业务项目。
- 用户指定已有原型：优先使用明确指定的路径或宿主已绑定项目。目标不一致或存在多个候选时，只确认本次项目归属；只在已选或用户指定目录内定位，不扫描其他业务项目。
- 已有代码但没有 Kit 配置：按既有项目处理，先做本次任务范围内的只读了解；不当成空目录初始化，也不因有代码自动确认治理模式。需要接入 Kit 时单独说明接入范围并取得授权。
- 已绑定项目缺失、配置损坏或目录不可访问：说明具体阻塞，不回退为新建、不使用安装包状态替代；可继续不依赖该目录的讨论。

已有明确 CR、TASK 或快速评审场景时，使用该项目 package.json 中真实存在的 `task:context`；核对来源摘要后，只读取当前任务和直接依赖的原文片段。不默认读取整份台账、README、START-HERE 或生成文档。

没有任务编号时先定位当前 activeChangeRequest 或用户指定场景；多个候选才询问。不为普通问答或无项目探索制造编号；命令不可用时按当前范围直接读取事实源并说明限制。上下文包不提升授权，过期时重新提取。

## 最小任务路径

本次任务类型与项目治理模式分开：梳理材料、新建 Demo、局部修改、业务变更、评审或交接都不是新的 `currentMode`。已有项目沿用已确认模式，已确认材料按变化范围复核。

涉及创建业务项目、安装项目依赖、构建或预览原型时，先从 Kit 根目录运行 `node scripts/runtime-check.mjs`；JSON 结果中的 `node.ready` 和 `pnpm.ready` 都为 `true` 才继续执行对应动作。任一项为 `false` 时，向用户说明缺失或版本不符、给出客户端“原型运行环境 → 安装指引”的路径，并只继续不依赖运行环境的整理、文档、契约和只读检查。不要自动安装 Node、pnpm 或修改用户全局环境。

按 `references/task-paths.md` 选择一条满足目标的最短路径，只加载实际需要的专项。各路径明确必要输入、按需活动和停止点；涉及业务结果的变化不能因文字少或页面少被当作局部修改。

同一目标、范围和验收内，已有明确授权且就绪条件仍成立时，连续完成必要读取、修改和检查，不因切换 Skill 重复请求授权。授权变化、范围扩大、业务歧义或证据失效时只核对受影响条件；不将旧授权扩展到新任务。正式 CR 仍需有效授权记录、风险确认和七项就绪检查；锁定、暂停、等待人工状态不自动解除。

## 判断项目类型与模式

先判断当前目录属于 Kit 工具仓库还是独立业务实例，再根据用户明确提供的场景推荐：

- `rapid-validation`：客户现场、售前、概念 Demo 或新方向探索；
- `continuous-iteration`：评审后继续建设、持续加功能或旧项目改造；
- 信息不足：只做业务探索。

AI 只推荐，产品经理确认。已有内容时先审计，不覆盖、不重新初始化；存在代码不构成自动进入持续迭代的理由。

已建立的快速模式项目还必须先读取 `project-status.json.validationProfile`：确认主要评审目标和输入充分度。“不充分”时只做探索；“部分充分”时先确认 Demo 蓝图；材料充分且场景简单时可随 Demo 一起确认，不额外增加等待门禁。

## 路由

- 业务资料、会议纪要、访谈准备：使用 `prototype-studio:business-discovery`。
- 评审反馈、正式决策、状态机：使用 `prototype-studio:decision-and-domain`。
- 页面契约和页面说明：使用 `prototype-studio:page-contract-and-spec`。
- 需求说明书、PRD 或接口说明书编写：使用 `prototype-studio:page-contract-and-spec` 的业务文档分支；不因此启用产研交接或强制创建正式契约。
- 一致性和需求质量检查：使用 `prototype-studio:requirement-quality-review`。
- CR 登记、影响分析、验证和交付：使用 `prototype-studio:change-and-delivery-governance`。
- “复盘最近修改”、复盘指定 CR 或时间范围：使用 `prototype-studio:prototype-change-retrospective`；只读取用户指定范围和直接关联差异。
- “检查这个页面是否可以评审”、选择必要验证场景或判断证据是否充分：使用 `prototype-studio:scenario-evidence-capture`；实际采集和索引仍交给确定性脚本。
- “生成研发任务清单”、整理研发评审差异、检查材料入口或“为 TASK-xxx 生成提示词”：使用 `prototype-studio:development-handoff`；生成提示词只读取当前任务材料，不构成实施授权。

“给我评审”先由 `prototype-studio:change-and-delivery-governance` 核对授权范围和当前检查点；需要选择场景时再转 `prototype-studio:scenario-evidence-capture`，需要一致性结论时再转 `prototype-studio:requirement-quality-review`。

## 职责边界

- 本 Skill 只判断阶段、在执行记录中区分 `PLAN、EXECUTE、REVIEW、DELIVER` 并路由，不替代专项 Skill 写事实、决策、契约、审查结论或交付授权。
- 场景截图、证据索引、PRD 摘要、契约校验和 ZIP 打包由确定性脚本执行；本 Skill 只把请求路由到相应治理阶段。
- 评审前的风险场景选择和证据充分性判断使用 `prototype-studio:scenario-evidence-capture`；实际截图、索引和构建仍由确定性脚本处理，并由 `prototype-studio:change-and-delivery-governance` 控制授权与登记。
- 修改复盘使用 `prototype-studio:prototype-change-retrospective` 形成只读分类结论，再由 `prototype-studio:change-and-delivery-governance` 控制是否登记或启动修正。
- 研发任务清单和单任务提示词使用 `prototype-studio:development-handoff`；收到明确任务实施授权后仍返回 `prototype-studio:change-and-delivery-governance` 核对七项就绪检查。
- 结构化边界以 `skills/skill-boundaries.json` 为准，校验脚本负责防止职责漂移和重复入口。
- 业务文档结构与字段校验使用 `documents:validate`，模板准备使用 `project:material`；在线读取使用当前可用的文档工具，缺少访问能力时说明未核对，不猜测修订。

## 执行规则

1. 项目模式和本轮动作在需要判断权限时核对；默认用用户能理解的目标和动作说明，不逐轮展示控制字段。
2. 持续迭代 CR 默认只向产品经理展示阶段、结论、原因、责任人和下一动作；完整控制字段按需展开。
3. `PLAN` 只分析、提问和拆分；持续迭代 CR 的 `EXECUTE` 必须是 `execution-allowed + execution-ready`。快速验证按已确认范围和实施授权推进，不为套用 CR 字段创建正式台账。
4. 每次只推进一个已授权、可独立验收的活动或主阶段。
5. 遇到会改变产品结果的歧义，写入 `waiting-human` 介入单，不自行选择。
6. 实施活动完成后记录类型化产物并进入待评审；产品经理确认后才能完成需求。
7. 不因检查通过而自动启动下一阶段。
8. 不自动创建正式后端、数据库、鉴权或生产配置。
9. 不自动切换工作模式、冻结版本或把 CR 更新为已完成、已同步。
10. 不因评审确认自动进入交付，也不因旧验证记录存在而宣称当前证据新鲜。
11. 快速 Demo 以“核心流程 + 必要配置 + 代表性异常 + 可见反馈 + 可恢复数据”为完成结构，仅实现当前评审目标触达的部分。
12. 多场景或复杂评审可启用独立 `/review`，业务系统使用 `/app`；从评审场景进入后，评审上下文和返回入口必须在业务菜单间持续存在。
13. B 端默认采用核心业务列表首页、图标与层级菜单、面包屑、独立可关闭页签、搜索条件、工具栏、表格及分页；不默认生成卡片仪表盘或页面教学说明。实现页面前读取 `prototype-studio:page-contract-and-spec` 的 [Demo UI 基线](../page-contract-and-spec/references/demo-ui-standard.md)，只采用 UI 基线，不因此创建正式契约或补写业务规则。
14. 反馈先分类为呈现调整、业务结论、Kit 通用改进或项目专属，说明影响范围后实施；AI 检查通过不替代产品经理复核。

## 新人交互

用户不熟悉终端时：

- Codex 自行执行安全的检查和预览。
- 确需用户操作时一次只给一个步骤。
- 说明目的、预期结果和成功判断。
- 出错时一次只给一个排查步骤。

## 输出

默认用简短自然语言说明“本次目标、当前结果、下一步”；项目不明确或切换时才强调项目归属。不要机械展示空字段、九个 Skill 名称或整套治理清单。普通问答直接给答案。

- 正常推进：一句说明本轮动作；完成时给结果或产物入口、必要检查结论。
- 需要用户决定：只提出当前阻断的一个问题，并说明影响和回答后如何继续；其他不阻断事项先继续。
- 有修改时：简要说明改了什么、验证结果、实质风险或未验证项、是否待评审。实现完成与产品验收通过分开表述。
- 详细事实源、范围授权、控制字段、验收映射和完整检查记录保存在现有台账或报告中，回复提供必要链接；用户要求审计时再展开。无项目探索无需为输出格式另建台账。
- 不得用“简洁”省略失败、阻塞、未实现能力或必要人工确认。没有新的确认事项时，不为了展示下一步而要求用户重复授权。

## 完成标准

- 没有把假设当成事实。
- 没有越过人工门禁。
- 没有修改无关文件。
- 当前阶段有可核对证据。
- 完成产物已标明支撑的验收事实。
- 下一步明确但未被自动启动。

## 最小业务版本检查

新建业务 Demo 或补齐最小版本时，读取 `references/business-completeness.md`，先识别对象与页面覆盖、必要工作台和执行任务的关联，再实施当前范围。列表、必要新增 / 编辑 / 详情入口、真正生效的策略及结果回写不能被单条预置流程替代。局部修改不重跑全量检查；缺口不自动扩大授权。
