# 真实项目依据与本次修订记录

## 1. 依据是什么

本次修订（v2）使用一份可公开核验的真实冷库能源项目展示材料作为**业务约束来源**：

- 作者/演讲者：Alex Woolf, PhD，Lineage Logistics（Principal Data Scientist）
- 标题：*Thermal Flywheeling*
- 场合/存档：2019 Better Buildings Summit；U.S. Department of Energy, Better Buildings Solution Center 存档
- 原始链接：<https://betterbuildingssolutioncenter.energy.gov/sites/default/files/attachments/Lineage%20Logistics%20Presentation%20-%202019%20BB%20Summit.pdf>
- 本机读取副本：2026-12-26 从 Internet Archive 快照读取（本机对该 DOE 主机的 TLS 握手失败，因此读的是存档副本；链接与题目给出的 DOE 原始 URL 一致）：
  <https://web.archive.org/web/2020id_/https://betterbuildingssolutioncenter.energy.gov/sites/default/files/attachments/Lineage%20Logistics%20Presentation%20-%202019%20BB%20Summit.pdf>
- 读取副本：29 页；SHA-256 `B3F6ACA016FA7CD069DFC7DF88B69F3022C182A427670B684C6C909E4367CB87`
- 副本 metadata：Author `wbishop`；Title `Best of the Betters - 2019 Better Project and Better Practice Presentations`；CreationDate `2019-10-08`。

**副本不随本任务包分发。** 项目中没有使用该演示文稿的图片、Logo、页面截图、代码或成段文案；只使用了下列可核实的业务事实，并在应用和文档中以自己的语言重新表达。

## 2. 实际读取到的业务事实

1. **真实项目主题**：Lineage Logistics 的“Thermal Flywheeling”案例（第 1 页、第 13 页）。第 13 页并列对比“Industry Standard”与“Flywheeling”：在标出的高峰小时，标准运行的功率基本不变；“Flywheeling”在高峰前降低温度，在高峰时段功率降低、温度上升，高峰后再恢复。
2. **两个实际仓库背景**：Macon, GA（第 10 页；129k sq ft、最高约 1MW、约 $450k 电费、实时电价、无需量费）与 Mira Loma, CA（第 19–20 页附近）。
3. **时段结构**（第 20 页 “Example Structure”）：工作日
   - 23:00–08:00：Off-Peak（图中最低能量成本）；
   - 08:00–12:00 与 18:00–23:00：Mid-Peak；
   - 12:00–18:00：On-Peak（图中最高能量成本）；
   - 周末及节假日：全天 Off-Peak。
4. **需量费示例**（第 20 页 “Example Demand Charges”）：Flat $18,550 / MW、On-Peak $18,920 / MW、Mid-Peak $3,630 / MW。
5. **受限条件**：材料展示的是库温、功率、预冷和控制/优化系统的结合（第 13、14、23、26 页）；本任务的输入 CSV 只有**小时电量 kWh**、吞吐量、单耗、负载率和合成环境温度，没有库温、15 分钟功率、设备状态或可执行控制信号。
6. **未使用的材料**：第 27 页金融结果/节省金额、任何现场照片/Logo、任何生产数据均未进入任务内容；本任务不引用、不推算其节省额。

## 3. 本任务如何“基于真实项目”而不是复制其作品

v2 只做了以下有据可查的延伸：

- **业务问题**：把“高峰前预冷、峰段少开冷机”的真实问题，转化为对现有合成小时电量的**观察性峰段暴露分析**：峰段/平段/谷段电量各多少、峰段占比多少、按明确自定义的分时电价看相对成本。
- **时段划分**：采用第 20 页 Example Structure 的小时边界；按数据中的 `day_index >= 6` 将周末全部归入谷段。该 7 天窗口没有节假日，故没有额外节假日规则。
- **需量费边界**：保留并显示第 20 页的示例需量费 $/MW 数字作为背景；但因为数据只有 kWh、没有 kW 需量，明确**不计算需量费**，不把小时电量当瞬时功率。
- **可视化**：96 根柱的三维场景增加一条时段轨道（谷/平/峰颜色），并增加“峰段暴露（全周）”入口和一台可复盘的时段对比对话框。数据仍只读、所有数值由 CSV 转算。
- **交互**：当前范围（全部/某库）下，7 天的谷/平/峰 kWh、峰段占比与示意分时电费均可复算；当前观测日决定三维轨道的星期/周末时段显示。
- **测试**：新增时段边界、峰段汇总、峰段占比、示意电费、周总量、周末归零等单元断言；浏览器测试打开对话框，核对各库与聚焦库的数值，并检查“需量费不计算/不模拟预冷”的边界说明。

**没有引入**：预冷温度控制、冷机启停、优化调度、需量费账单、节能/成本节省预测、真实生产数据、真实库温或任何受控控制接口。

## 4. 自定义假设（不属于源材料，全部可复算）

| 项目 | 本任务取值 | 说明 |
| --- | --- | --- |
| 价段边界 | 工作日谷 23–08；平 08–12、18–23；峰 12–18 | 来自第 20 页示例时段结构 |
| 周末/节假日 | 全谷 | 来自第 20 页；本窗口无节假日 |
| 谷/平/峰示意电价 | `$0.060 / $0.120 / $0.240 per kWh` | **本任务自定义的分析假设**，不是源材料实际费率、不是账单 |
| 峰段占比 | `峰段 kWh / 全部 kWh × 100%` | 以当前范围全周合成数据求和 |
| 示意分时电费 | `∑(各小时 kWh × 对应示意单价)` | 仅观测性算术；不包含需量费 |
| 需量费 | 不计算 | 源材料示例为 $/MW；数据无 kW 需量，禁止把小时 kWh 当瞬时功率 |
| 预冷/节能 | 不计算 | 数据无库温/控制状态；不做因果或节省推断 |

在上述约定下，**全周 4 库合计**：谷 `34,108.3 kWh`、平 `19,044.5 kWh`、峰 `14,524.9 kWh`，峰段占比 `21.5%`，示意分时电费 `$7,817.81`。聚焦 N1 时为谷 `11,406.2`、平 `6,400.5`、峰 `4,939.7`，峰段占比 `21.7%`，示意电费 `$2,637.96`。

## 5. 与“真实项目制作”条款的关系（不夸大）

- **现在存在**可追溯的真实项目依据：上述 DOE Better Buildings 存档的 Lineage Logistics 2019 展示材料；它不是本任务包自己生成的虚构材料。v2 的时段结构、需量费/能量费率区分和预冷移峰问题有明确页码依据。
- **仍然不是**：Lineage Logistics 或 DOE 的委托/合作/背书项目；不是他们的真实生产数据；不是他们的软件代码或其演示文稿的再分发。
- **仍然没有**：真人设计师/前端工程师作为本题包的作者或专业审阅者；实际制作人是 AI 编程代理。该“AI 制作、无真人署名”的适用性争议按订单流程披露；本文件不声称买方已经接受或获得豁免。
- **版本诚实性**：2026-12-24 的初版 v1 是本项目按通用前端实践生成的虚构题，**当时没有**使用上述项目；2026-12-26 的 v2 是在订单控制方提供该公开项目材料后做的有据修订。不得把 v1 倒称为源出 Lineage。

## 6. 引用

- Lineage Logistics (Alex Woolf, PhD). *Thermal Flywheeling*. 2019 Better Buildings Summit, U.S. DOE Better Buildings Solution Center. 29 slides. Archived copy read 2026-12-26; URL and SHA-256 above.
- The source is a public project presentation, not a dataset or software distribution. Only business facts and paraphrased context are used; no source images, logos, code, or verbatim prose are included.
