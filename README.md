# 北屿港冷库群 · 三维能耗沙盘

**Visual Coding 3D 场景｜数据可视化 3D｜中等难度｜一题一件**

Repository: <https://github.com/laisy25/clawhunt-12913> (branch `main`)

> **来源与制作方式披露：** 本题包由 AI 编程代理制作，不是真实委托脱敏，也没有真人设计师/工程师署名。v2 的峰段分析基于真实公开项目 **Lineage Logistics 2019 Better Buildings “Thermal Flywheeling”** 的业务事实；v1 初版没有这一项目依据，未倒称 v1 源自它。详见 [`SOURCE-DISCLOSURE.md`](SOURCE-DISCLOSURE.md) 与 [`docs/07-real-source-basis.md`](docs/07-real-source-basis.md)。本件与 Lineage Logistics / DOE 无隶属或背书关系；买方尚未确认接受该来源安排。

一个完整的数据采集题包：虚构的北屿港冷链园区运营部提交需求，给定 672 行合成数据、视觉参考和一个可运行的 Three.js 参考成品，以及 30 项可判定的视觉/功能/定量 rubric。v2 新增了基于真实业务约束的**峰段电量与分时成本观察**：工作日峰/平/谷时段、周末全谷、7 天各库对比、三维时段轨道，以及明确不把小时 kWh 当瞬时功率的需量费边界。场景、数据、图片和代码均可追溯；没有真实生产数据或凭证。

![参考成品](artifacts/reference-1440.png)

![峰段分析参考](artifacts/reference-analysis-1440.png)

![工作日时段轨道参考](artifacts/reference-weekday-1440.png)

> 图 1：默认状态（2026-03-08、全部冷库、用电量、阈值 160 kWh）。图 2：点击“查看分时对比”后的 v2 全周峰段分析对话框（仅显示合成数据和自定义示意费率）。图 3：切到工作日 2026-03-04 后的三维时段轨道。原始输入参考帧在 `inputs/reference/reference-frame.png`、`reference-analysis.png`、`reference-weekday.png`。

## 四部分在哪里

| 题目部分 | 入口 |
| --- | --- |
| 1. 原始需求（含三轮演进 + v2 峰段分析修订） | [`docs/01-original-request.md`](docs/01-original-request.md) |
| 2. 输入素材（数据/参考图/设计 token/简报） | [`inputs/`](inputs/)，从 [`inputs/brief.md`](inputs/brief.md) 开始 |
| 3. 参考成品（可运行代码 + 构建说明） | [`solution/`](solution/)，速查 [`solution/README.md`](solution/README.md) |
| 4. 验收 rubric（视觉/功能/定量/运行） | [`docs/04-rubric.md`](docs/04-rubric.md) |

辅助文件：

- [`docs/00-task-card.md`](docs/00-task-card.md)：任务卡、难度来源、范围。
- [`docs/02-inputs.md`](docs/02-inputs.md)：输入索引与口径。
- [`docs/03-reference-solution.md`](docs/03-reference-solution.md)：实现说明、关键决策、测试覆盖。
- [`docs/05-provenance-and-license.md`](docs/05-provenance-and-license.md) + [`CREDITS.md`](CREDITS.md)：来源、授权与训练许可。
- [`docs/06-package-acceptance.md`](docs/06-package-acceptance.md)：逐条回应客户 5 条验收标准。
- [`docs/07-real-source-basis.md`](docs/07-real-source-basis.md)：v2 使用的真实项目来源、事实页码、自定义假设和未使用内容。
- [`SOURCE-DISCLOSURE.md`](SOURCE-DISCLOSURE.md)：实际制作方式、真实项目依据、AI/无真人署名及客户来源句适用性。
- [`artifacts/`](artifacts/)：测试原始输出、截图和验证记录。
- [`LICENSE`](LICENSE)、[`LICENSE-CONTENT`](LICENSE-CONTENT)、[`LICENSES/`](LICENSES/)、[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。

## 一眼看懂参考成品

- **3D**：4 座冷库 × 24 小时 = 96 根柱；4 行默认可见；拖动旋转、滚轮缩放、重置视角；三维地台前沿有谷/平/峰时段轨道；真实 WebGL，不是贴图。
- **控制**：3 个指标；阈值滑杆（80–250 kWh / 60–135 kWh/t / 50–120 %）；7 个日期；约 1.5 秒逐日回放；聚焦冷库；可展开 96 行明细。
- **峰段分析（v2）**：工作日上午/平/峰和周末全谷的时段规则；“峰段暴露（全周）”入口打开可复盘的 7 天各库对比对话框—谷/平/峰 kWh、峰段占比、峰段电量合计、自定义示意分时电费；工具提示与明细表显示每行费率时段。
- **边界**：自定义示意电价为谷 $0.060 / 平 $0.120 / 峰 $0.240 kWh；需量费为源材料 $/MW 示例，但数据只有小时 kWh 所以不计算；不模拟预冷/控制/优化，不推算节能。
- **联动**：日期、指标、阈值、聚焦共用同一状态；KPI、柱高/颜色、阈值面、表格和悬停浮层同步。峰段分析按当前范围全周汇总，不随所选指标变化。
- **口径**：指标列直接读 CSV；阈值严格 `>`；每指标固定量程；峰值并列按数据行序；峰段只做小时电量算术，不把 kWh 当瞬时功率。
- **可访问性**：真实按钮/滑杆/`<details>`/原生 `<dialog>`；表格和峰段对话框提供 3D 数据的文本替代；告警状态有文字。
- **运行**：Vite + Three.js；Node `^20.19.0 || >=22.12.0`（与 Vite 8.4.5 一致）；构建后运行不访问 CDN/远程资源/API。

## 快速验证

```powershell
cd solution
npm ci
npm run dev      # http://127.0.0.1:5173
npm test         # 14 项
npm run build
npm run test:e2e # 12 项，自动 build/preview + Chrome
```

已在本机完成“删除 `node_modules`/`dist` → `npm ci` → 单测 → 构建 → 浏览器测试”的干净复验：

- **14/14** 数据/口径单元测试通过（含时段分类、全周峰段汇总、示例电费与周末归零）。
- **12/12** Chrome 端到端测试通过（默认值、四维联动、轨道与重置、悬停/点击、回放、窄屏、键盘、阈值等值、无 WebGL、峰段分析对话框）。
- 在支持的 **Node 20.19.0** 分支上：单元测试 **14/14**、Vite 生产构建成功；E2E 在 Node 24.14.0 + Chrome 159 通过 **12/12**。
- 构建成功；页面默认加载未出现 pageerror（断言）且没有外部请求（断言）。
- 公开仓库的最终提交已重新 clone 并复跑（结果见交付说明与 `artifacts/verification.md`）。
- 详细环境、命令、期望值及未覆盖项：见 [`artifacts/verification.md`](artifacts/verification.md)。

## 关键数字

- 输入：672 行 = 4 座库 × 7 天 × 24 小时。
- 默认视图：96 根柱、96 行明细。
- `2026-03-08 / 全部冷库 / 用电量 / 160 kWh`：用电 **9,150.2**、碳排 **5,225.1**、峰值 **N1 · 14:00（160.2）**、超阈值 **1**。
- `2026-03-04 / 全部 / 用电量 / 160`：用电 10,180.6、碳排 5,813.1、峰值 N1 14:00（247.1）、超阈值 10。
- 全周时段（4 库、7 天，按工作日时段规则/周末全谷）：谷 **34,108.3**、平 **19,044.5**、峰 **14,524.9** kWh；峰段占比 **21.5%**；按自定义示意单价的示意电费 **$7,817.81**。聚焦 N1：峰段 **4,939.7 kWh**、峰段占比 **21.7%**、示意电费 **$2,637.96**。
- 默认 `2026-03-08` 是周日，因此该日全谷；全周对比见“查看分时对比”对话框。
- 四个注入事件与生成种子 `12913` 可在 [`inputs/data/README.md`](inputs/data/README.md) 和生成器中核对。

## 场景、来源与授权

- **AI 制作/虚构**：题包由 AI 编程代理生成；北屿港、四座冷库、运营部与事件标签均为虚构；数据由 [`inputs/tools/generate-data.mjs`](inputs/tools/generate-data.mjs) 生成，不是真实生产导出。详见 [`SOURCE-DISCLOSURE.md`](SOURCE-DISCLOSURE.md)。
- **v2 真实项目依据**：峰段分析的业务约束来自公开的 Lineage Logistics 2019 Better Buildings “Thermal Flywheeling” 展示材料（时段结构、需量费/能量费率区分、预冷移峰问题）；只引用事实，不复制图片/代码/文案/生产数据，也不声称 Lineage/DOE 委托或背书。见 [`docs/07-real-source-basis.md`](docs/07-real-source-basis.md)。
- **来源句适用性**：v2 现在有一个可核验的真实项目业务依据，但仍不是真实客户委托；实际制作人是 AI 编程代理，没有真人从业者署名/专业审阅。该“AI 按真实项目制作但无真人署名”的适用性由订单流程单独披露处理；买方尚未确认接受，不宣称获得豁免。v1 初版无此依据，未倒称 v1 源自该项目。
- **原创**：题面、数据 schema、Three.js 界面、参考图与 rubric 为本题包原创；未复用其他订单的题面/数据/图/代码。
- **输入**：无需客户另行提供账号、接口、图片或真实数据；v2 只新增事实引用和既有时段数据计算。
- **授权**：代码 MIT；文档/数据/参考图 CC BY 4.0；明确允许 AI 训练、评测与改写。依赖许可见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。许可由订单提交账号以其可处置的权利为限作出；源演示材料未随包分发。
- **不包含**：真实生产数据、有效凭证、个人隐私、付费素材、无授权的第三方图片/代码/文案。

## 任务包自检

- 客户 5 条验收标准逐项回应：[`docs/06-package-acceptance.md`](docs/06-package-acceptance.md)。
- 任务包闸门 T1–T8：[`docs/04-rubric.md`](docs/04-rubric.md)。
- 当前状态：题包内容完成并通过上述复验，已发布到上述 GitHub 仓库；最终提交号与远端校验记录见本次交付说明。
