# 北屿港冷库群 · 三维能耗沙盘

**Visual Coding 3D 场景｜数据可视化 3D｜中等难度｜一题一件**

Repository: <https://github.com/laisy25/clawhunt-12913> (branch `main`)

> **来源与制作方式披露：** 本题包由 AI 编程代理制作，不是真实委托脱敏，也没有真人设计师/工程师署名或真实项目依据。详见 [`SOURCE-DISCLOSURE.md`](SOURCE-DISCLOSURE.md)。如验收要求来源必须为“真实委托脱敏”或“真人从业者按真实项目制作”，本件不满足该条，请按贵方流程处理。

一个完整的数据采集题包：虚构的北屿港冷链园区运营部提交需求，给定 672 行合成数据、视觉参考和一个可运行的 Three.js 参考成品，以及 25 项可判定的视觉/功能/定量 rubric。场景、数据、图片和代码均可追溯；没有真实生产数据或凭证。

![参考成品](artifacts/reference-1440.png)

> 上图是参考实现默认状态（2026-03-08、全部冷库、用电量、阈值 160 kWh）。原始输入参考帧在 `inputs/reference/reference-frame.png`。

## 四部分在哪里

| 题目部分 | 入口 |
| --- | --- |
| 1. 原始需求（含三轮演进） | [`docs/01-original-request.md`](docs/01-original-request.md) |
| 2. 输入素材（数据/参考图/设计 token/简报） | [`inputs/`](inputs/)，从 [`inputs/brief.md`](inputs/brief.md) 开始 |
| 3. 参考成品（可运行代码 + 构建说明） | [`solution/`](solution/)，速查 [`solution/README.md`](solution/README.md) |
| 4. 验收 rubric（视觉/功能/定量/运行） | [`docs/04-rubric.md`](docs/04-rubric.md) |

辅助文件：

- [`docs/00-task-card.md`](docs/00-task-card.md)：任务卡、难度来源、范围。
- [`docs/02-inputs.md`](docs/02-inputs.md)：输入索引与口径。
- [`docs/03-reference-solution.md`](docs/03-reference-solution.md)：实现说明、关键决策、测试覆盖。
- [`docs/05-provenance-and-license.md`](docs/05-provenance-and-license.md) + [`CREDITS.md`](CREDITS.md)：来源、授权与训练许可。
- [`docs/06-package-acceptance.md`](docs/06-package-acceptance.md)：逐条回应客户 5 条验收标准。
- [`SOURCE-DISCLOSURE.md`](SOURCE-DISCLOSURE.md)：实际制作方式、AI 来源、无真人署名及客户来源句适用性。
- [`artifacts/`](artifacts/)：测试原始输出、截图和验证记录。
- [`LICENSE`](LICENSE)、[`LICENSE-CONTENT`](LICENSE-CONTENT)、[`LICENSES/`](LICENSES/)、[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。

## 一眼看懂参考成品

- **3D**：4 座冷库 × 24 小时 = 96 根柱；4 行默认可见；拖动旋转、滚轮缩放、重置视角；真实 WebGL，不是贴图。
- **控制**：3 个指标；阈值滑杆（80–250 kWh / 60–135 kWh/t / 50–120 %）；7 个日期；约 1.5 秒逐日回放；聚焦冷库；可展开 96 行明细。
- **联动**：日期、指标、阈值、聚焦共用同一状态；KPI、柱高/颜色、阈值面、表格和悬停浮层同步。
- **口径**：指标列直接读 CSV；阈值严格 `>`；每指标固定量程；峰值并列按数据行序。
- **可访问性**：真实按钮/滑杆/`<details>`；表格提供 3D 数据的文本替代；告警状态有文字。
- **运行**：Vite + Three.js；Node `^20.19.0 || >=22.12.0`（与 Vite 8.4.5 一致）；构建后运行不访问 CDN/远程资源/API。

## 快速验证

```powershell
cd solution
npm ci
npm run dev      # http://127.0.0.1:5173
npm test         # 11 项
npm run build
npm run test:e2e # 11 项，自动 build/preview + Chrome
```

已在本机完成“删除 `node_modules`/`dist` → `npm ci` → 单测 → 构建 → 浏览器测试”的干净复验：

- **11/11** 数据/口径单元测试通过。
- **11/11** Chrome 端到端测试通过（默认值、四维联动、轨道与重置、悬停/点击、回放、窄屏、键盘、阈值等值、无 WebGL）。
- 在支持的 **Node 20.19.0** 分支上：单元测试 11/11、Vite 生产构建成功；E2E 在 Node 24.14.0 + Chrome 159 通过。
- 构建成功；页面默认加载未出现 pageerror（断言）且没有外部请求（断言）。
- 公开仓库的最终提交已重新 clone 并复跑（结果见交付说明与 `artifacts/verification.md`）。
- 详细环境、命令、期望值及未覆盖项：见 [`artifacts/verification.md`](artifacts/verification.md)。

## 关键数字

- 输入：672 行 = 4 座库 × 7 天 × 24 小时。
- 默认视图：96 根柱、96 行明细。
- `2026-03-08 / 全部冷库 / 用电量 / 160 kWh`：用电 **9,150.2**、碳排 **5,225.1**、峰值 **N1 · 14:00（160.2）**、超阈值 **1**。
- `2026-03-04 / 全部 / 用电量 / 160`：用电 10,180.6、碳排 5,813.1、峰值 N1 14:00（247.1）、超阈值 10。
- 四个注入事件与生成种子 `12913` 可在 [`inputs/data/README.md`](inputs/data/README.md) 和生成器中核对。

## 场景、来源与授权

- **AI 制作/虚构**：题包由 AI 编程代理生成；北屿港、四座冷库、运营部与事件标签均为虚构；数据由 [`inputs/tools/generate-data.mjs`](inputs/tools/generate-data.mjs) 生成，不是真实生产导出。详见 [`SOURCE-DISCLOSURE.md`](SOURCE-DISCLOSURE.md)。
- **来源句适用性**：本件不是真实委托脱敏，也没有真人从业者署名或真实项目文件；不宣称满足该来源句的字面条件。
- **原创**：题面、数据 schema、Three.js 界面、参考图与 rubric 为本题包原创；未复用其他订单的题面/数据/图/代码。
- **输入**：无需客户另行提供账号、接口、图片或真实数据。
- **授权**：代码 MIT；文档/数据/参考图 CC BY 4.0；明确允许 AI 训练、评测与改写。依赖许可见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。许可由订单提交账号以其可处置的权利为限作出。
- **不包含**：真实生产数据、有效凭证、个人隐私、付费素材、无授权的第三方内容。

## 任务包自检

- 客户 5 条验收标准逐项回应：[`docs/06-package-acceptance.md`](docs/06-package-acceptance.md)。
- 任务包闸门 T1–T7：[`docs/04-rubric.md`](docs/04-rubric.md)。
- 当前状态：题包内容完成并通过上述复验，已发布到上述 GitHub 仓库；最终提交号与远端校验记录见本次交付说明。
