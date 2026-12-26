# 来源、授权与合规说明

本说明对应客户验收第 4 条：“附素材来源与授权说明（覆盖训练并允许改写）”。完整许可正文见仓库根目录的 `LICENSE`、`LICENSE-CONTENT`、`LICENSES/`，署名见 `CREDITS.md`。

**实际制作方式与来源（重要，v2）**：本题包由 AI 编程代理制作；题面中的委托方/承制方是虚构角色，需求记录是 AI 编写的，不是真实客户资料脱敏，也没有真人设计师/工程师署名。v1 初版没有外部项目依据；**v2 的峰段分析基于公开的 Lineage Logistics 2019 Better Buildings “Thermal Flywheeling” 展示材料中的真实业务事实**（见 `docs/07-real-source-basis.md`）。本项目与该机构没有委托、合作或背书关系。没有真人从业者署名这一点仍然如实披露，买方接受与否以买方验收为准。详见根目录 `SOURCE-DISCLOSURE.md`。

## 素材登记表

| 资产 | 位置 | 来源 | 具体生成/获取方式 | 许可 | SHA-256（如适用） |
| --- | --- | --- | --- | --- | --- |
| 合成数据 | `inputs/data/cold_chain_energy.csv` | 本项目原创 | `inputs/tools/generate-data.mjs`，Mulberry32 固定种子 12913；4 库 × 7 天 × 24 小时 | CC BY 4.0 | `F7BAB1C759FF045FAC33C2D689384509441F74C227DC68CEFA90442EF1FD8806` |
| 数据生成器 | `inputs/tools/generate-data.mjs` | 本项目原创（AI 生成） | AI 代理编写 Node 脚本，含显式 4 个注入事件 | MIT | 见 `CREDITS.md` |
| 视觉参考帧 | `inputs/reference/reference-frame.png`、`reference-analysis.png`、`reference-weekday.png` | 本项目原创（AI 生成） | 由 `solution/` 在同一数据上实际渲染，Chrome + Playwright 1440×900 截图 | CC BY 4.0 | `368550D782D78A0828FC3BEF091C1E98D70F116C68B29315BAED123A5D535884`；`9A030888E907FCC1F530B86FAF61B10DA8030DC6851DF2CA2243DBCCA05D7CA8`；`0F6812D3E693A123CD6E0D24C448951F64A987B0933B4967305266C8134D11B5` |
| 真实项目业务依据 | 不在包内分发 | Lineage Logistics, *Thermal Flywheeling*（Alex Woolf，2019 Better Buildings Summit；U.S. DOE Better Buildings Solution Center 存档） | 只引用时段结构、需量费/能量费率区别、预冷移峰问题等事实；读取记录见 `docs/07-real-source-basis.md`；不复制图片/Logo/代码/原文 | 仅事实引用/出处署名；源演示材料版权归原权利人 | 源 PDF 副本 `B3F6ACA016FA7CD069DFC7DF88B69F3022C182A427670B684C6C909E4367CB87`（不随包分发） |
| 设计 token | `inputs/design-tokens.json` | 本项目原创（AI 生成） | 从参考实现取值整理，AI 代理编写；v2 增加时段颜色与示意费率 | CC BY 4.0 | — |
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
- “北屿港”、四座冷库名称、运营部和事件描述均为虚构。参考图中没有真实生产数据；峰段分析对话框只包含对公开来源机构的文字引用，没有其 Logo、截图或可识别视觉资产。
- 数据可完整重跑；运行生成器会重新写出同一 CSV（生成的数值顺序固定）。
- v2 时段/费率计算只对现有合成数据做算术；没有增加真实生产数据或测量值。示意电价是自定义假设，不是源材料实际费率。

## 授权如何覆盖训练与改写

- **CC BY 4.0** 允许复制、分发、改编、商业使用以及为任何目的再利用；本项目明确声明允许用于 AI 模型训练、评测和生成改写版本，条件是保留署名、许可链接、修改指示和必要的版权声明。完整法律文本在 `LICENSES/CC-BY-4.0.txt`。
- **MIT** 允许使用、复制、修改、合并、发布、再许可和/或销售代码副本，条件是保留版权与许可声明。它覆盖参考实现代码、数据生成器和测试。
- 上述两种许可均允许对原始内容进行修改并形成新作品；本项目不附加“禁止训练”“禁止商业使用”或其他限制。

## 引用与署名

建议引用：

> ClawHunt order #12913 task package (2026). 北屿港冷库群三维能耗沙盘 [Dataset/task package]. CC BY 4.0; code under MIT. Includes synthetic data generated with seed 12913.

v2 的业务依据另引用：

> Lineage Logistics (Alex Woolf, PhD). *Thermal Flywheeling*. 2019 Better Buildings Summit, U.S. DOE Better Buildings Solution Center. 29 slides. Archived copy read 2026-12-26.

如果只使用数据或图片，署名 `ClawHunt order #12913 task package, 2026, CC BY 4.0`；如果修改后分发，请注明“modified from ...”。源演示文稿不随本包再分发，其权利归原权利人；对源材料的引用不构成对 Lineage/DOE 的隶属或背书。

## 未使用的内容

未使用真实生产数据、真实客户资料、有效凭证、个人隐私信息、付费素材、真实人物肖像或第三方 Logo/截图。未引入外部 CDN 资源或远程字体。真实项目名称作为公开出处引用出现，不表示隶属或背书。源演示材料未随包分发，其权利归原权利人；本包只重述有限事实并标注出处。

## 已知第三方依赖

三个非系统依赖及版本、用途、许可证、随包方式完整列在 `THIRD_PARTY_NOTICES.md`。测试用的 Playwright 不进入运行时 bundle；若删除开发依赖，页面本身只需要 three.js；Vite 为构建/开发工具。
