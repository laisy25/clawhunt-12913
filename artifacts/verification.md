# Verification record

- Order: ClawHunt #12913 / task item #03902
- Run date: 2026-12-26 (final tree; initial clean run 2026-12-24)
- Host: Windows, PowerShell 7 (`pwsh`)
- Node: v24.14.0 (browser/build runs) and v20.19.0 (lower-bound unit/build run)
- npm: 11.9.0
- Chrome: 159.0.8154.113 (headless via Playwright channel `chrome`)
- Reference implementation: `solution/` with `three@0.188.0`, `vite@8.4.5`, `@playwright/test@1.66.1`

## Clean-install sequence

The version tested here was installed after removing the existing `solution/node_modules` and `solution/dist`:

```powershell
cd solution
npm ci --no-audit --no-fund   # added 20 packages in 5s
npm test                      # exit 0 (11/11)
npm run build                 # exit 0
npm run test:e2e              # exit 0 (11/11)
```

Captured outputs (normalized to UTF-8; line endings LF; no ANSI formatting retained):

- `npm-ci.txt`
- `unit-tests.txt`
- `build.txt`
- `e2e-tests.txt`
- `node20-unit-tests.txt`
- `node20-build.txt`

## Final-tree and remote checks (2026-12-26)

- **Final working tree (Node 24.14.0 + Chrome 159):** `npm ci` 20 packages (5s); `npm test` 11/11; `npm run build` success (233ms); `npm run test:e2e` 11/11 (24.9s).
- **Lower supported Node branch, 20.19.0** (`engines.node` is `^20.19.0 || >=22.12.0`, matching Vite 8.4.5): `node --test tests/data.test.js` 11/11; Vite production build success. This directly exercises the test script now used by `package.json` and checks that the lower engine branch can build.
- **Published remote history:**
  - `6466288483c54c8c48044b0efed9b89abb95579d` was cloned from the public GitHub URL and re-ran the suite: `npm ci` 20 packages, 11/11 unit, build success, 11/11 E2E (26.7s).
  - `7f9564373134edfefa9c3470c04cae7b98eed9d6` was cloned and re-ran the same suite: 11/11 unit, build success, 11/11 E2E (24.8s), plus Node 20.19.0 unit/build. Raw logs are archived in `artifacts/remote-clone-7f9564/`.
  - `899b88c72bc11f4198729b4cb54b98288f804c2c` was cloned and re-ran the same suite: 11/11 unit, build success, 11/11 E2E (24.5s), plus Node 20.19.0 unit/build. Raw logs are archived in `artifacts/remote-clone-899b88c/`.
  - The final delivery HEAD after `899b88c` adds only documentation corrections and the archived `899b88c` logs; `solution/src/`, `solution/tests/`, `solution/e2e/`, the CSV and the reference image are unchanged. The final functional tree was tested as above. Time differences are independent runs with the same 11/11 test results, not different results.

## Results

| Check | Result |
| --- | --- |
| Data/unit tests (`npm test`, Node 24.14.0) | **11/11 passed** |
| Production build (`vite build`, Node 24.14.0) | **success**, JS 642.78 kB (160.85 kB gzip), CSS 18.11 kB |
| Browser E2E (`playwright test`, Chrome 159) | **11/11 passed** in 24.9s |
| Node 20.19.0 unit run (`node --test tests/data.test.js`) | **11/11 passed** |
| Node 20.19.0 production build | **success** |
| Page errors / external requests in default load | none (asserted in E2E test 1) |
| Dev server workflow | `vite --host 127.0.0.1 --port 4391` served the page; rendered title, default KPI 9,150.2, 96 table rows, 4 store labels, no console/page errors |
| 390 × 844 horizontal overflow | none (`scrollWidth <= innerWidth`, test 8) |
| WebGL canvas | present and context available |
| Reference frame | `reference-1440.png` (identical SHA to `inputs/reference/reference-frame.png`) |

### E2E case list

1. Latest day loads with WebGL, 4 store labels, exact default KPIs and 96 table rows; no page/console errors; no external requests; screenshot.
2. Day `2026-03-04` + focus N1 + load metric + threshold 118: total, peak, alert and row counts match.
3. Latest-day unit metric: peak `N1 03:00`, 105.35, 7 alerts; threshold 105 → 1.
4. Details open: 96 rows, one alert row with N1/14/160.2/超阈值.
5. Orbit drag changes CSS2D label position; reset returns within 0.2 px.
6. Hover N1 03-08 14:00 shows tooltip data; click focuses N1 and table becomes 24 rows.
7. Playback wraps from 03-08 to 03-02; pause stops it.
8. Narrow viewport keeps controls reachable, focus N2 keeps 24 rows.
9. Keyboard Tab order reaches all 19 tabbable controls; ArrowRight changes the threshold; Enter opens the details table.
10. Strict equality in the rendered table: 2026-03-03 S1 11:00 is 145.0 kWh; threshold 145 shows “正常”, threshold 140 shows “超阈值”.
11. WebGL is force-disabled via a canvas context override; the scene shows an initialization message, while KPI, 96-row table, metric tabs and threshold controls remain readable/usable.

## Key expected values verified

- Rows: 672 = 4 × 7 × 24; default view 96 bars.
- Default `2026-03-08 / all stores / energy / 160 kWh`:
  - total energy 9,150.2 kWh
  - total CO₂e 5,225.1 kg
  - peak N1 14:00, 160.2 kWh
  - 1 unit above threshold
- `2026-03-04 / all / energy / 160`: 10,180.6 kWh; 5,813.1 kg; peak 247.1; 10 alerts.
- `2026-03-04 / N1 / energy / 160`: 3,467.0 kWh; 1,979.8 kg; peak 247.1; 8 alerts; 24 rows.
- `2026-03-04 / N1 / load / 90`: 117.7 % peak; 1 alert; at 118 → 0 alerts.
- `2026-03-08 / all / unit / 100`: peak 105.35 kWh/t at N1 03:00; 7 alerts; at 105 → 1.
- Tooltip N1 03-08 14:00: energy 160.2, throughput 1.91, unit 83.78 (CSV value, not 160.2/1.91), load 76.3, above threshold.

## What was not verified

- Browsers other than Chrome 159; Firefox/Safari rendering may differ.
- Touch-device tooltip gestures; the table and buttons are the documented fallback.
- Pixel-level visual comparison against the reference image; the reference is a visual direction, not a pixel-diff target.
- An independent container/CI run. The current record was produced on the same host after deleting `node_modules`/`dist` and reinstalling; it is not a container-level clean-room check.
- Source-type acceptance: this package is AI-generated and is not a real-client commission or a human practitioner's project; buyer acceptance of that source is unconfirmed. See `SOURCE-DISCLOSURE.md`.
- The no-WebGL assertion intentionally allows the browser/Three.js console error produced by the forced failure; page continuation and 2D controls are what the test verifies.

Playwright emits environment warnings about `NO_COLOR`/`FORCE_COLOR`; these are warnings, not failures. All three commands exited 0.
