# Verification record — v2

- Order: ClawHunt #12913 / task item #03902
- Revision: v2 (2026-12-26), adds the real-project business basis and peak-period analysis
- Host: Windows, PowerShell 7
- Node: v24.14.0 (browser/build runs) and v20.19.0 (lower-bound unit/build run)
- npm: 11.9.0
- Chrome: 159.0.8154.113 (headless via Playwright channel `chrome`)
- Reference implementation: `solution/` with `three@0.188.0`, `vite@8.4.5`, `@playwright/test@1.66.1`
- Package version: 1.1.0

## Clean-install sequence

The clean run removed `solution/node_modules` and `solution/dist`, then:

```powershell
cd solution
npm ci --no-audit --no-fund   # added 20 packages
npm test                      # exit 0 (14/14)
npm run build                 # exit 0
npm run test:e2e              # exit 0 (12/12)
```

Captured outputs:

- `npm-ci.txt`
- `unit-tests.txt` — Node 24.14.0, **14/14**
- `build.txt` — 323 ms, JS 645.87 kB (161.96 kB gzip), CSS 22.09 kB
- `e2e-tests.txt` — Chrome 159, **12/12** in 30.8 s
- `node20-unit-tests.txt` — Node 20.19.0, **14/14**
- `node20-build.txt` — Node 20.19.0, build success in 278 ms

## Results

| Check | Result |
| --- | --- |
| Data/unit tests (`npm test`, Node 24.14.0) | **14/14 passed** |
| Production build (`vite build`, Node 24.14.0) | **success** |
| Browser E2E (`npm run test:e2e`, Chrome 159) | **12/12 passed** in 30.8 s |
| Node 20.19.0 unit run (`node --test tests/data.test.js`) | **14/14 passed** |
| Node 20.19.0 production build | **success** |
| Page errors / external requests in default load | none (asserted in E2E test 1) |
| Default 3D scene | WebGL canvas, 4 store labels, 96 bars, period rail |
| 390 × 844 horizontal overflow | none, including with the peak dialog open (E2E test 9) |
| v2 peak dialog | 4 store rows at all-store scope; 1 row for N1; totals/notes verified (E2E test 5) |
| Reference images | `reference-1440.png`, `reference-analysis-1440.png`, `reference-weekday-1440.png`; hashes below |

### E2E case list

1. Latest-day default: exact KPIs, 96 rows, WebGL, 4 store labels, no page/console errors, no external requests, default screenshot.
2. Day/metric/focus/threshold combination: `2026-03-04` + N1 + load + threshold 118.
3. Latest-day unit metric: peak `N1 03:00`, 105.35, 7 alerts; threshold 105 gives 1.
4. Details: 96 rows, alert row with N1/14/160.2/超阈值; header includes rate period.
5. v2 peak dialog: all-store 4 rows, weekly totals, on-peak share, illustrative cost, demand-charge and no-pre-cooling notes; close; weekday period label; focus N1 yields 1 row and N1 totals.
6. Orbit drag changes CSS2D positions; reset returns within 0.2 px.
7. Hover N1 03-08 14:00: tooltip includes values, rate period and illustrative cost; click focuses N1 and table becomes 24 rows.
8. Playback wraps 03-08 → 03-02; pause holds.
9. Narrow viewport: no overflow; N2 focus gives 24 rows; peak dialog opens/reads/closes without overflow.
10. Keyboard: all 20 tabbable controls; ArrowRight changes threshold; Enter opens details.
11. Threshold equality: 2026-03-03 S1 11:00 is 145.0 kWh; threshold 145 shows “正常”, 140 shows “超阈值”; the hour is mid-peak.
12. WebGL is force-disabled; the scene shows its fallback prompt while KPI, 96-row table, metric tabs and threshold controls remain usable.

## Key expected values verified

- Rows: 672 = 4 × 7 × 24; default view 96 bars.
- Default `2026-03-08 / all stores / energy / 160 kWh`: total **9,150.2**; CO₂e **5,225.1**; peak **N1 14:00, 160.2**; above threshold **1**.
- `2026-03-04 / all / energy / 160`: **10,180.6**; **5,813.1**; peak **N1 14:00 247.1**; **10**.
- `2026-03-04 / N1 / energy / 160`: **3,467.0**; **1,979.8**; peak **247.1**; **8**; 24 rows.
- All-store seven-day peaks: off **34,108.3**, mid **19,044.5**, on **14,524.9** kWh; on-peak share **21.5%**; illustrative TOU cost **$7,817.81**.
- Focus N1 seven-day peaks: on **4,939.7** kWh; share **21.7%**; illustrative cost **$2,637.96**.
- Default Sunday is all off-peak: on-peak 0 for the selected day; the seven-day peak dialog still includes weekday peaks.
- Rate-period boundaries tested at 08, 12, 18, 23; Saturday/Sunday all off.

## Source/publication notes

- v2's business basis is the public Lineage Logistics 2019 Better Buildings Summit presentation, *Thermal Flywheeling* (Alex Woolf, PhD), 29 pages. It was read from the Internet Archive copy on 2026-12-26; original URL, page references and SHA-256 are in `docs/07-real-source-basis.md`.
- The source copy was not committed and was removed before the final revision commit. No source images, Logo, code, data or verbatim prose are included.
- The rate periods, demand-charge examples, and thermal-flywheeling/pre-cooling problem are cited as factual context only; the task's data, UI, rates, and code remain original/synthetic.
- v2 adds an explicit boundary: no demand-charge calculation (the data has kWh, not kW demand), no pre-cooling/control/optimization simulation, and no savings claim.
- Prior v1 remote-clone logs were removed from this tree to avoid mixing old 11/11 counts with the new 14/12 tests; the old commits remain in Git history.
- The final delivery commit is verified from the public remote; the delivery note records the remote URL, branch, SHA and the final clean-clone result. Commands above are the exact checks for that same tree.
- Not verified: browsers other than Chrome 159, independent container/CI, screen-reader software. Chrome narrow-screen and forced-no-WebGL paths are covered.

## Reference hashes

- `inputs/reference/reference-frame.png` — `368550D782D78A0828FC3BEF091C1E98D70F116C68B29315BAED123A5D535884`
- `inputs/reference/reference-analysis.png` — `9A030888E907FCC1F530B86FAF61B10DA8030DC6851DF2CA2243DBCCA05D7CA8`
- `inputs/reference/reference-weekday.png` — `0F6812D3E693A123CD6E0D24C448951F64A987B0933B4967305266C8134D11B5`
- `inputs/data/cold_chain_energy.csv` — `F7BAB1C759FF045FAC33C2D689384509441F74C227DC68CEFA90442EF1FD8806` (unchanged from v1)
