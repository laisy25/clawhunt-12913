# 来源与制作方式披露

本文件是对任务包来源、制作方式的明确披露，应优先于任何可能被读作“真实客户委托”或“真人从业者署名”的表述。

## 1. 实际制作方式（v2）

- 本任务包由 **AI 编程代理**（DeepSeek Harness / DeepSeek-Lead，模型 `deepseek-v4.1-flash-agent`）在 ClawHunt 订单 #12913 中制作。题面、需求文本、数据生成器与合成数据、参考实现、测试、文档、rubric、参考图和本次（v2）峰段分析都由该代理生成或改写。
- **没有真人设计师、前端工程师或其他从业者被署名为作者或专业审阅者**。发布仓库的 Git 提交使用订单账号已配置的 Git 身份，仅用于版本托管与发布；该提交身份不是“真人设计者/工程师”署名，也不代表真人专业审阅。
- 题目中的“北屿港冷链园区运营部”和“视觉编程承制方”是**题目内的虚构角色**；题面里的多轮沟通是构造的虚构记录，不是真实客户邮件或聊天。数据 100% 合成（固定种子 12913）；没有真实生产数据、真实客户资产、个人信息、有效凭证或付费素材。

## 2. 真实项目依据（v2 修订新增）

从 2026-12-26 的本版开始，任务具有一个可追溯的真实项目来源：**Lineage Logistics 的公开案例 “Thermal Flywheeling”**（Alex Woolf, PhD；2019 Better Buildings Summit；U.S. DOE Better Buildings Solution Center 存档）。

- 原始链接：<https://betterbuildingssolutioncenter.energy.gov/sites/default/files/attachments/Lineage%20Logistics%20Presentation%20-%202019%20BB%20Summit.pdf>
- 本机读取副本（Internet Archive 快照；29 页）SHA-256：`B3F6ACA016FA7CD069DFC7DF88B69F3022C182A427670B684C6C909E4367CB87`
- 引用的业务事实、页码、假设和边界完整记录在 [`docs/07-real-source-basis.md`](docs/07-real-source-basis.md)。
- **只使用事实/业务约束**：工作日的时间段结构与周末全谷规则、峰段/非峰段成本差异、需量费（$/MW）与能量费率（$/kWh）的不同、预冷移峰的业务问题。**没有使用**该材料的图片、Logo、页面截图、代码、数据或成段文案；没有跟随其金融/节省结果。源演示材料本身不随本包分发。
- **没有隶属或背书**：本项目不是 Lineage Logistics、U.S. Department of Energy 或 Better Buildings 的委托、合作、授权或背书项目；不暗示上述机构审阅或认可本任务。

## 3. 版本历史（不追溯改写）

- **v1（2026-12-24）**：完全由 AI 按通用前端数据看板实践生成的虚构题，没有任何外部真实项目依据。v1 的旧披露曾如实写明这一点；当时的版本确实不符合“真实项目”要件。
- **v2（2026-12-26）**：在订单控制方提供并指示核读 Lineage Logistics 2019 Better Buildings 展示材料后，基于其公开业务事实修订需求、交互、测试、参考图和 rubric。**不得把 v1 倒称为源自该项目**；v2 是现在这一版。

## 4. 对客户来源句的适用性

客户原文允许：(1) 真实委托脱敏；或 (2) 设计师、前端工程师等从业者按真实项目制作。本版的实际情况是：

- **不是 (1)**：没有真实客户、真实委托或生产数据。
- **v2 已建立可核验的真实项目业务依据**（见第 2 节），不是 v1 时的那种“无任何真实项目依据”。但它不是该项目的委托产品，实际制作人是 AI 编程代理，**没有真人从业者署名或真人专业审阅**。
- 因此剩余的核心适用性问题是“**AI 按真实项目制作但无真人署名**”，而不是“缺少真实项目依据”。该适用性争议按订单流程单列并由中控承担风险；本文件**不声称买方已确认接受，也不声称获得豁免**。
- 如买方要求来源必须是真实委托脱敏、或由具名真人从业者基于其本人真实项目制作，本件仍不满足该更严格情形，可按买方流程退回/拒收。
- 除来源类型外，功能、合成数据、原创代码、许可与测试证据按仓库和交付说明提供。

## 5. 授权范围

- 代码以 MIT 许可提供；文档、合成数据、参考图和设计 token 以 CC BY 4.0 许可提供；许可文本和第三方声明随包保留。
- 许可由本订单的提交账号以其可处置的权利为限作出；本文件不主张 AI 具有独立法律人格或人格署名，也不对 AI 生成内容在特定司法辖区的可版权性作法律结论。
- 明确允许 AI 模型训练、评测、改写与再分发，条件是保留相应署名/许可和修改说明；不附加“禁止训练”或“禁止商业使用”的限制。
- 第三方依赖 three.js（MIT）、Vite（MIT）、Playwright（Apache-2.0）的许可证随包提供；没有外部字体、付费素材或未授权的第三方内容。源演示材料未随包分发，其权利归原权利人。

## 6. 未确认或未验证的条件

- 未验证 Chrome 159 以外的浏览器；没有独立容器/CI 的复跑记录（本地为删除依赖后干净安装）。
- 未提供真人设计者/工程师的专业审阅记录或署名。
- 买方尚未确认接受上述来源安排；中标或平台流程不构成买方确认或豁免。
- 真实客户、真实场站或真实生产数据均不存在；题目中的机构、事件名称和数值都是虚构/合成的。真实项目的库温、功率、控制和节省结果没有被当作本任务的事实。

_If your acceptance requires a literal desensitized real commission, or a named human practitioner authoring from their own real project, this package is still not that. v2 now has a traceable real-project business basis, but it remains an AI-produced derivative without a human author signature or an affiliation with the source project._
