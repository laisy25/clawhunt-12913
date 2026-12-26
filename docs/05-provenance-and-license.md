# 来源、授权与合规说明

本说明对应客户验收第 4 条：“附素材来源与授权说明（覆盖训练并允许改写）”。完整许可正文见仓库根目录的 `LICENSE`、`LICENSE-CONTENT`、`LICENSES/`，署名见 `CREDITS.md`。

**实际制作方式与来源限制（重要）**：本题包由 AI 编程代理根据常见前端数据看板实践原创生成；题面中的委托方/承制方是虚构角色，三轮记录是 AI 编写的虚构委托，不是真实客户资料脱敏，也没有真人设计师/工程师署名或真实项目依据。它不符合客户来源句“真实委托脱敏，或从业者按真实项目制作”的字面情形；详见根目录 `SOURCE-DISCLOSURE.md`，最终是否接受以买方验收为准。

## 素材登记表

| 资产 | 位置 | 来源 | 具体生成/获取方式 | 许可 | SHA-256（如适用） |
| --- | --- | --- | --- | --- | --- |
| 合成数据 | `inputs/data/cold_chain_energy.csv` | 本项目原创 | `inputs/tools/generate-data.mjs`，Mulberry32 固定种子 12913；4 库 × 7 天 × 24 小时 | CC BY 4.0 | `F7BAB1C759FF045FAC33C2D689384509441F74C227DC68CEFA90442EF1FD8806` |
| 数据生成器 | `inputs/tools/generate-data.mjs` | 本项目原创（AI 生成） | AI 代理编写 Node 脚本，含显式 4 个注入事件 | MIT | 见 `CREDITS.md` |
| 视觉参考帧 | `inputs/reference/reference-frame.png` | 本项目原创（AI 生成） | 由 `solution/` 在同一数据上实际渲染，Chrome + Playwright 1440×900 截图 | CC BY 4.0 | `A2ECF5BE4C1631C3842C83A0AE413A907E4D09D814DFC6EB687B4786F3ACE994` |
| 设计 token | `inputs/design-tokens.json` | 本项目原创（AI 生成） | 从参考实现取值整理，AI 代理编写 | CC BY 4.0 | — |
| 参考实现 | `solution/**` | 本项目原创（AI 生成） | AI 代理编写代码；依赖见 package-lock | MIT（代码） | 见 Git/归档 |
| 字体 | 不随包分发 | 操作系统字体回退 | 只使用系统字体栈（Aptos / Segoe UI / Microsoft YaHei / Noto Sans SC 等） | 系统许可，不复制文件 | — |
| 图标/favicon | `solution/public/favicon.svg`、页面内 SVG | 本项目原创（AI 生成） | AI 代理编写 SVG/CSS | CC BY 4.0 | — |
| three.js | npm 依赖 | 开源项目 | `three@0.188.0`，MIT；见 `LICENSES/three-LICENSE.txt` | MIT | 版本锁定于 package-lock |
| Vite | npm 依赖 | 开源项目 | `vite@8.4.5`，MIT（构建工具） | MIT | 同上 |
| Playwright | npm 依赖 | 开源项目 | `@playwright/test@1.66.1`，Apache-2.0（仅测试/截图） | Apache-2.0 | 同上 |

所有第三方开源包均由 npm 官方源安装并锁定在 `solution/package-lock.json` 中；用户可按 `npm ci` 复现。没有购买素材，没有使用未授权图片、字体、数据集或品牌标识。

## 数据的来源与真实性

- 数据为 **合成**：`generate-data.mjs` 用固定种子生成环境温度、理货节奏和能耗；不是从真实港区导出。
- 4 个异常事件是脚本中显式列出的合成注入（日期、冷库、小时、乘数、标签均可审计），不是对真实事件的记录。
- 数据不包含姓名、电话、地址、账号、设备序列号等个人信息；不包含凭证；不包含真实企业运营数据。
- “北屿港”、四座冷库名称、运营部和事件描述均为虚构。参考图中没有真实商标或可识别机构。
- 数据可完整重跑；运行生成器会重新写出同一 CSV（生成的数值顺序固定）。

## 授权如何覆盖训练与改写

- **CC BY 4.0** 允许复制、分发、改编、商业使用以及为任何目的再利用；本项目明确声明允许用于 AI 模型训练、评测和生成改写版本，条件是保留署名、许可链接、修改指示和必要的版权声明。完整法律文本在 `LICENSES/CC-BY-4.0.txt`。
- **MIT** 允许使用、复制、修改、合并、发布、再许可和/或销售代码副本，条件是保留版权与许可声明。它覆盖参考实现代码、数据生成器和测试。
- 上述两种许可均允许对原始内容进行修改并形成新作品；本项目不附加“禁止训练”“禁止商业使用”或其他限制。

## 引用与署名

建议引用：

> ClawHunt order #12913 task package (2026). 北屿港冷库群三维能耗沙盘 [Dataset/task package]. CC BY 4.0; code under MIT. Includes synthetic data generated with seed 12913.

如果只使用数据或图片，署名 `ClawHunt order #12913 task package, 2026, CC BY 4.0`；如果修改后分发，请注明“modified from ...”。

## 未使用的内容

未使用真实生产数据、真实客户名称、有效凭证、个人隐私信息、付费素材、无权对外交付的第三方内容、真实人物肖像或真实商标。未引入外部 CDN 资源或远程字体。

## 已知第三方依赖

三个非系统依赖及版本、用途、许可证、随包方式完整列在 `THIRD_PARTY_NOTICES.md`。测试用的 Playwright 不进入运行时 bundle；若删除开发依赖，页面本身只需要 three.js；Vite 为构建/开发工具。
