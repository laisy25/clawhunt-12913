# 输入素材索引

本题不需要向外部索取任何素材。所有输入均在仓库内，来源、生成方式和授权可追溯。

```
inputs/
├── brief.md                         # 给解题者的最终任务简报
├── design-tokens.json               # 颜色/字号/布局 token
├── data/
│   ├── cold_chain_energy.csv        # 672 行合成数据
│   └── README.md                    # 字段、口径、注入事件、默认结果
├── reference/
│   ├── reference-frame.png          # 1440×900 默认视觉参考
│   ├── reference-analysis.png       # 1440×900 峰段分析对话框参考
│   ├── reference-weekday.png        # 1440×900 工作日时段轨道参考
│   └── README.md                    # 参考图说明与不要求项
└── tools/
    └── generate-data.mjs            # 固定种子生成器
```

## 数据

- 672 行，4 座冷库 × 7 天 × 24 小时。
- 详细字段见 [`data/README.md`](../inputs/data/README.md)。
- SHA-256：`F7BAB1C759FF045FAC33C2D689384509441F74C227DC68CEFA90442EF1FD8806`。
- 由 `generate-data.mjs` 生成，随机种子 `12913`，可完全重跑。
- 数据全部为合成；不含真实港区、企业、个人或凭证。
- 首个默认视图：`2026-03-08`、全部冷库、用电量、阈值 160 kWh。期望值见数据 README。
- v2 派生口径：工作日谷/平/峰与周末全谷、自定义示意电价、全周峰段汇总；CSV 不新增列。详见数据 README 和 `docs/07-real-source-basis.md`。

## 视觉参考

- [`reference-frame.png`](../inputs/reference/reference-frame.png)、[`reference-analysis.png`](../inputs/reference/reference-analysis.png)、[`reference-weekday.png`](../inputs/reference/reference-weekday.png) 是参考实现直接渲染的 1440×900 截图，不是外部设计素材。
- 图内所有界面、字体回退、图形均为代码生成；没有引用第三方图片、Logo、代码或付费字体文件。峰段分析对话框包含对真实项目名称的引用文字，不含其 Logo 或截图。
- 参考图的重点和“不要求项”见 [`reference/README.md`](../inputs/reference/README.md)。
- 参考图 SHA-256：
  - `reference-frame.png`：`368550D782D78A0828FC3BEF091C1E98D70F116C68B29315BAED123A5D535884`
  - `reference-analysis.png`：`9A030888E907FCC1F530B86FAF61B10DA8030DC6851DF2CA2243DBCCA05D7CA8`
  - `reference-weekday.png`：`0F6812D3E693A123CD6E0D24C448951F64A987B0933B4967305266C8134D11B5`
- 真实项目来源（公开 Lineage Logistics 2019 Better Buildings 展示）只用于业务事实与引用；演示材料本身不随包分发。见 [`07-real-source-basis.md`](07-real-source-basis.md)。

## 设计 token

`design-tokens.json` 给出：

- 画布/面板/边线颜色；
- 4 个冷库系列色；
- 告警与阈值语义色；
- v2 时段颜色（谷/平/峰）和自定义示意电价，以及周末全谷约定；
- 字体栈（仅系统字体，不加载外部字体）；
- 1440×900 目标视口下的布局尺寸；
- 回放 1500ms 与 reduced-motion 约定。

token 是参考实现的取值；参考图是视觉方向，不强制使用同一套 Web 技术、组件或像素间距。

## 口径与边界

- 指标列以 CSV 为准，尤其 `unit_energy_kwh_per_t` 不可用已舍入的 `energy_kwh / throughput_t` 重算后替代。
- 阈值只按 `value > threshold` 判定；等于阈值不告警。
- 固定量程：`250 kWh / 135 kWh/t / 120 %`，分别对应三个指标。
- `ambient_c` 是输入中的合成环境温度，可用于解释或扩展；本题不要求把它画进 3D。
- 4 个注入的尖峰事件只用于让数据有可讨论的异常，维护标签不进入界面；界面状态由用户阈值决定。
- v2 时段：工作日谷 23–08、平 08–12 / 18–23、峰 12–18；周末全谷；自定义示意电价为谷 $0.060、平 $0.120、峰 $0.240/kWh。需量费（$/MW）不计算；不模拟预冷、控制、优化或节能。源材料事实与页码见 `docs/07-real-source-basis.md`。

## 需要外部提供的条件

没有。本题不需要账号、接口、真实数据、外部图片、字体、支付、资质或客户授权材料。唯一运行条件仍是 Node.js 与支持 WebGL 的桌面浏览器；`npm ci` 会安装 Playwright 包，但不会自动下载浏览器。本机验证使用已安装的 Chrome，E2E 也可在 `npx playwright install chromium` 后以 `PW_CHANNEL=chromium` 运行。v2 的真实项目依据是公开引用的事实，不是运行期外部依赖。
