# 对客户 5 条验收标准的逐项回应

本页面是交付包的采购自检。**当前状态：题包已完成、通过本地复验，并发布到 <https://github.com/laisy25/clawhunt-12913>（main）。** 任何未做的内容在下面单独标注。

| 客户验收标准 | 交付包中的对应物 | 证据与复验方式 | 状态 |
| --- | --- | --- | --- |
| 1. 一道完整的「数据可视化 3D / Visual Coding 3D / 中等」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。 | 本仓库根目录；四部分路径见 `README.md` 和 `docs/00-task-card.md`。 | 根目录有 `docs/01-original-request.md`、`inputs/`、`solution/`、`docs/04-rubric.md`；仅一题。 | 完成 |
| 2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。 | `solution/`：Vite + Three.js 网页、构建说明、源码与测试。 | `npm test` 14/14；`npm run build` 成功；`npm run test:e2e` 12/12（Chrome 159，含阈值等值、无 WebGL 回退、v2 峰段对话框）；已发布仓库并做远端 clone 复验。详见 `artifacts/verification.md` 与交付说明。 | 完成 |
| 3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。 | `docs/04-rubric.md` 的 A1–A5。 | 原 25 项（视觉 5、功能 8、定量 8、运行/合规 4）完整保留，新增 A5 峰段分析 5 项，共 **30 项**；每项有检查步骤和观测结果，全为是才通过。 | 完成 |
| 4. 附素材来源与授权说明（覆盖训练并允许改写）。 | `CREDITS.md`、`LICENSE`、`LICENSE-CONTENT`、`LICENSES/`、`THIRD_PARTY_NOTICES.md`、`docs/05-provenance-and-license.md`。 | 代码 MIT；文档/数据/图 CC BY 4.0；明确允许 AI 训练、评测、修改；生成器种子、CSV 和图哈希可核。 | 完成 |
| 5. 属指定场景与题型，不与其他单重复。 | 虚构北屿港冷链能耗场景、672 行小时级数据、4×24 三维柱 + 阈值面 + 四维状态联动、v2 峰段暴露/分时成本分析、独立参考图。 | 这是数据可视化 3D / Visual Coding 3D 中等难度的单题单件；本题为原创构建，未复用其他订单的题面、数据、图或代码。v2 使用公开真实项目的业务事实为业务依据，不复制其作品。平台查重以提交时为准。 | 符合；平台查重为准 |

## 逐条需求的覆盖位置

| 原始需求 | 参考实现/证据 |
| --- | --- |
| 4 库 × 24 小时三维柱、旋转/缩放/重置 | `solution/src/scene.js`；E2E 5（轨道与重置） |
| 4 行默认可见、行序稳定 | 全周平均用电排序；`solution/src/main.js`；参考图 |
| 3 个指标、切换重置阈值 | `solution/src/data.js` 的 `METRICS`；E2E 2/3 |
| 阈值面 + 严格 `>` + 告警色 | `scene.js` 的 `heightFor`/阈值面；`data.js` 的 `summarize`；单测 |
| 7 天按钮 + 1.5s 回放 + 暂停/循环 | `main.js` 的 `setPlaying`；E2E 7 |
| 聚焦库、KPI/表只算聚焦库、其他库变暗 | `main.js` 的 `focusRows`；`scene.js` 的 `isDimmed`；E2E 2/6 |
| 4 个 KPI、CO₂ 直接求和、峰值并列规则 | `data.js` 的 `summarize`；单测 |
| 可展开明细、超阈值标记、键盘可达 | `index.html` 的 `<details>`；`main.js` 的 `renderTable`；E2E 4/8 |
| 悬停字段与点击聚焦 | `main.js` 的 `handleSceneHover`；`scene.js` 的 Raycaster；E2E 6 |
| 固定量程、不重标 | `data.js` 的 `domainMax`；单测“最高值 < 量程”；参考图量程文本 |
| v2 工作日谷/平/峰、周末全谷时段 | `data.js` 的 `ratePeriodFor`、`summarizePeriods`；单测；3D 时段轨道；`scene.js` |
| v2 全周各库谷/平/峰、峰段占比、示意电费 | `summarizePeriodsByStore`；`main.js` 的 `renderPeakAnalysis`；峰段对话框；E2E 5 |
| v2 需量费不计算、kWh 当瞬时功率禁止、预冷不模拟 | 对话框 `.peak-notes`/引用；`docs/07-real-source-basis.md`；代码不含预冷/优化/需量费计算 |
| 本地构建、无 CDN/外部运行时 | `vite.config.js`；E2E 1 的外部请求断言；构建产物内嵌数据 |
| 合成数据、无真实敏感性 | `inputs/tools/generate-data.mjs`；`inputs/data/README.md`；`CREDITS.md` |

## 可复验命令（最短路径）

```powershell
cd solution
npm ci
npm test
npm run build
npm run test:e2e
```

默认 E2E 端口 `4319`；如被占用，设置 `E2E_PORT`。最后一次运行见 `artifacts/verification.md`。

## 来源类型与买方确认状态（v2 更新）

- v1 初版曾是 AI 按通用行业实践制作的虚构题，没有真实项目依据；v2 已在订单来源核查要求下补入一个可追溯的真实项目业务依据：**Lineage Logistics 在 2019 Better Buildings Summit 的 “Thermal Flywheeling” 公开展示材料**。v2 使用其时段结构、需量费/能量费率区别和预冷移峰问题；只引用事实，不复制图片/Logo/代码/文案/生产数据，也不表示 Lineage/DOE 的委托或背书。详见 [`docs/07-real-source-basis.md`](07-real-source-basis.md)。
- v2 **不是真实客户委托**，实际制作人仍是 **AI 编程代理**，没有真人设计师/工程师署名或真人专业审阅。客户来源句的“按真实项目制作”现在有公开项目依据，但“无真人署名/非真实委托”的适用性争议仍需买方判断。
- **买方尚未确认接受，中标/平台流程不构成买方确认或豁免**；本包不声称已获得接受。若验收方要求真实客户委托或具名真人从业者基于其本人真实项目制作，本件仍不满足该更严格情形，请按买方流程退回/拒收。
- 该来源依据不延伸为对 Lineage Logistics、U.S. DOE 或 Better Buildings 的任何隶属、合作、委托或背书。

## 当前明确未做/边界

- 没有后端、数据库、登录、导出或实时更新；它们在原始需求中明确不做。
- v2 不计算需量费（数据缺 kW 需量）、不模拟预冷/库温/控制/优化、不推算节能或节省金额；它只做小时电量的观察性分时汇总。
- 未在其他浏览器/设备上做完整端到端复测；通过的是 Chrome 159。WebGL 依赖与窄屏布局已在 Chrome 验证。
- 独立容器/CI 未跑；本地复验是在同主机删除 `node_modules`/`dist` 后重新 `npm ci`，另完成远端 clone 的同等复验。
- 无真人设计师/工程师署名或专业审阅记录；这是来源披露内容，不通过美化表述掩盖。

## 交付范围排除项

- 不提供真实港区数据或任何替代真实业务数据。
- 不包含商业字体、图片、图标库或购买素材。
- 不包含移动原生应用、服务器部署、监控告警接入、权限系统。
- 不包含超出 rubric 的功能扩展（如导出 PNG/CSV、甘特/地图联动、更多指标、多租户）。
