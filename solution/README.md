# 参考成品｜北屿港冷链能耗沙盘

可运行的三维数据可视化参考实现。Vite + 原生 JavaScript + Three.js；没有后端、没有运行时外部请求。v2 增加基于公开真实项目业务约束的观察性峰段电量/分时成本分析；源项目事实与边界见 [`../docs/07-real-source-basis.md`](../docs/07-real-source-basis.md)，制作方式/非隶属说明见 [`../SOURCE-DISCLOSURE.md`](../SOURCE-DISCLOSURE.md)。

## 运行

环境：Node.js **`^20.19.0 || >=22.12.0`**（与 Vite 8.4.5 的引擎约束一致；建议 22.12 LTS 或 24 LTS）、支持 WebGL 2 的桌面浏览器。本机实测 Node v24.14.0 + Chrome 159；Node 20.19.0 已通过单元测试与 Vite 生产构建（E2E 在 Node 24.14.0 上验证）。

```powershell
cd solution
npm ci
npm run dev          # 默认 http://127.0.0.1:5173
```

生产构建：

```powershell
npm run build
npm run preview      # 默认 http://127.0.0.1:4173
```

`npm ci` 需要网络下载 npm 包；构建完成后，网页运行本身不访问 CDN、远程字体、图标服务或 API。输入数据通过 Vite 的 `?raw` 导入，因此运行和构建都要求保留仓库中的 `../inputs/data/cold_chain_energy.csv`，或按同样列名替换它后重新构建。

## 验证

```powershell
npm test             # 14 项 Node 内置测试：数据完整性、口径、汇总、阈值、时段、峰段、格式
npm run test:e2e     # 12 项 Playwright 浏览器测试（自动构建并启动 preview）
```

`npm run test:e2e` 默认使用本机 Chrome（`channel: chrome`）。没有 Chrome 时：

```powershell
npx playwright install chromium
$env:PW_CHANNEL = "chromium"     # PowerShell；bash 用 PW_CHANNEL=chromium
npm run test:e2e
```

默认端到端端口是 `4319`，可用 `E2E_PORT` 覆盖。测试截图和报告写入被 `.gitignore` 忽略的 `../artifacts/playwright-results/` 与 `../artifacts/playwright-report/`，不会覆盖受版本控制的 `artifacts/e2e-initial.png`。

## 操作

- 拖动旋转、滚轮缩放、右上角“重置视角”。
- 点击柱体或右侧“聚焦冷库”切换聚焦；再点一次/“全部”取消。
- 悬停柱体显示详情；键盘可通过按钮、滑杆、`details` 开关操作，3D 信息可在数据明细中读取。
- 日期按钮、指标按钮、阈值滑杆、逐日回放均可独立操作。
- 右侧“查看分时对比”打开 v2 全周峰段分析（谷/平/峰 kWh、占比、示意电费）；Esc/关闭按钮关闭；需量费与预冷边界在对话框内。三维地台前沿的时段轨道随所选日期的星期/周末切换。
- 默认状态：`2026-03-08`、全部冷库、用电量、阈值 `160 kWh`。默认日是周日，所以当前日全谷；全周峰段仍在对话框中。

## 实现结构

```
solution/
├── index.html            语义骨架、控件、KPI、峰段 dialog
├── src/
│   ├── main.js           状态、DOM 渲染、回放、悬停浮层、峰段分析
│   ├── data.js           纯函数：CSV 校验、汇总、阈值、时段、电费、格式化
│   ├── scene.js          Three.js 场景、柱体、阈值面、时段轨道、射线拾取
│   └── styles.css        1440×900 设计、峰段 dialog 及窄屏回退
├── tests/data.test.js    数据与口径单元测试
├── e2e/app.spec.js       浏览器端到端测试
├── playwright.config.js  自动 build + preview + Chrome
└── vite.config.js        本地输入数据读取权限与构建配置
```

### 关键设计

1. **固定量程**：`METRICS[*].domainMax` 分别为 250 / 135 / 120；柱高与阈值面都用 `value / domainMax` 映射，切换日期不重标。
2. **单源状态**：`state = { date, metric, threshold, focus, playing }`；每次改状态重新计算当前视图，再同时刷新 3D、KPI、控件和表格，避免局部状态漂移。
3. **行序为可读性服务**：按全周平均用电量从高到低，把高行放后排、低行放前排。N2 行（较低）不会被 S1 行完全遮挡；行序在整个回放和筛选过程中保持固定，不随日期/指标改变。
4. **严格阈值**：`summarize()` 中 `value > threshold`；等于阈值不告警。阈值面高度与柱子使用同一映射。
5. **三维不是装饰**：96 根柱是 Three.js `Mesh`，由 CSV 值设置高度、颜色和 tooltip；射线拾取用于悬停与点击聚焦，`OrbitControls` 提供旋转/缩放和重置。
6. **可检查**：数据模块不依赖 DOM，可直接用 Node 测试；关键数值有精确断言，浏览器测试检查真实页面状态、磁盘输入和 WebGL 画布。
7. **v2 时段/峰段**：`ratePeriodFor()` 按工作日 23–08 谷、08–12/18–23 平、12–18 峰及周末全谷分类；`summarizePeriods()` 以小时电量做算术，`summarizePeriodsByStore()` 提供各库周汇总；不使用小时 kWh 计算需量费。
8. **成本边界可读**：对话框明示自定义示意电价、需量费用例及“不计算需量费/不模拟预冷”的限制；源图/代码/文案不随包分发。

## 已知边界

- 需要 WebGL；不支持 WebGL 时显示可操作的 2D 控制与数据明细，并提示 3D 未能初始化。
- 悬停依赖桌面指针；触摸设备可用按钮、聚焦与明细表获取同一数据。
- 三维柱图在部分视角仍会有前后遮挡，这是透视 3D 的固有代价；默认行序、重置视角和表格提供了补救路径。
- 这是数据可视化参考成品，不是实时监控系统；没有后端、权限、导出或数据更新接口。
- v2 峰段分析不计算需量费（数据无 kW 需量），不模拟预冷/库温/控制/优化，不推算节能；自定义示意电价不是源材料实际费率，也不是账单。
- 数据为合成；不包含任何真实生产数据、个人信息或凭证。v2 的真实项目依据仅为公开事实引用，不表示 Lineage/DOE 的委托或背书。
