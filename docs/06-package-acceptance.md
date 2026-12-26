# 对客户 5 条验收标准的逐项回应

本页面是交付包的采购自检。**当前状态：题包已完成、通过本地复验，并发布到 <https://github.com/laisy25/clawhunt-12913>（main）。** 任何未做的内容在下面单独标注。

| 客户验收标准 | 交付包中的对应物 | 证据与复验方式 | 状态 |
| --- | --- | --- | --- |
| 1. 一道完整的「数据可视化 3D / Visual Coding 3D / 中等」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。 | 本仓库根目录；四部分路径见 `README.md` 和 `docs/00-task-card.md`。 | 根目录有 `docs/01-original-request.md`、`inputs/`、`solution/`、`docs/04-rubric.md`；仅一题。 | 完成 |
| 2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。 | `solution/`：Vite + Three.js 网页、构建说明、源码与测试。 | 删除 `node_modules`/`dist` 后 `npm ci` 成功；`npm test` 11/11；`npm run build` 成功；`npm run test:e2e` 11/11（Chrome 159，含阈值等值、无 WebGL 回退）；已发布仓库并做远端 clone 复验。详见 `artifacts/verification.md` 与交付说明。 | 完成 |
| 3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。 | `docs/04-rubric.md` 的 A1–A4。 | 25 项：视觉 5、功能 8、定量 8、运行/合规 4；每项有检查步骤和观测结果，全为是才通过。 | 完成 |
| 4. 附素材来源与授权说明（覆盖训练并允许改写）。 | `CREDITS.md`、`LICENSE`、`LICENSE-CONTENT`、`LICENSES/`、`THIRD_PARTY_NOTICES.md`、`docs/05-provenance-and-license.md`。 | 代码 MIT；文档/数据/图 CC BY 4.0；明确允许 AI 训练、评测、修改；生成器种子、CSV 和图哈希可核。 | 完成 |
| 5. 属指定场景与题型，不与其他单重复。 | 虚构北屿港冷链能耗场景、672 行小时级数据、4×24 三维柱 + 阈值面 + 四维状态联动、独立参考图。 | 这是数据可视化 3D / Visual Coding 3D 中等难度的单题单件；本题为原创构建，未复用其他订单的题面、数据、图或代码。平台查重以提交时为准。 | 符合；平台查重为准 |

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

## 来源类型与买方确认状态

- 客户来源句允许“真实委托脱敏”或“设计师、前端工程师等从业者按真实项目制作”。本件是 **AI 编程代理按通用行业实践制作的虚构题**，没有真实客户委托、真实项目文件或真人从业者署名；**不属于上述两种来源的字面情形**。
- 已向平台说明该差异；**买方尚未确认接受，中标/平台流程不构成买方确认或豁免**。详见根目录 [`SOURCE-DISCLOSURE.md`](../SOURCE-DISCLOSURE.md)。
- 如果验收方要求来源必须属于那两种情形，请按“不符合该来源条件”处理并退回/拒收。这不影响其余功能、数据合成、代码许可与测试证据的核对。

## 当前明确未做/边界

- 没有后端、数据库、登录、导出或实时更新；它们在原始需求中明确不做。
- 未在其他浏览器/设备上做完整端到端复测；通过的是 Chrome 159。WebGL 依赖与窄屏布局已在 Chrome 验证。
- 独立容器/CI 未跑；本地复验是在同主机删除 `node_modules`/`dist` 后重新 `npm ci`，另完成远端 clone 的同等复验。
- 无真人设计师/工程师署名或专业审阅记录；这是来源披露内容，不通过美化表述掩盖。

## 交付范围排除项

- 不提供真实港区数据或任何替代真实业务数据。
- 不包含商业字体、图片、图标库或购买素材。
- 不包含移动原生应用、服务器部署、监控告警接入、权限系统。
- 不包含超出 rubric 的功能扩展（如导出 PNG/CSV、甘特/地图联动、更多指标、多租户）。
