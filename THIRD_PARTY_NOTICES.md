# Third-party notices

This task package contains original work plus open-source development dependencies. No third-party images, fonts, datasets, or paid assets are included. The reference frame is generated from the original code in `solution/`.

| Component | Version | Used for | License | Bundled / runtime? |
| --- | --- | --- | --- | --- |
| three.js | 0.188.0 | 3D rendering in the reference implementation | MIT | Yes, in the built JS bundle |
| Vite | 8.4.5 | dev server and production build | MIT | Build-time only |
| @playwright/test / Playwright | 1.66.1 | browser E2E tests and reference-frame capture | Apache-2.0 | Test-time only |
| Node.js | ^20.19.0 \|\| >=22.12.0 (tested 20.19.0 and 24.14.0) | JS runtime for build/test | MIT-style Node.js license | Environment prerequisite, not bundled |

Transitive dependencies are resolved by `solution/package-lock.json` and retain their own licenses. This package does not redistribute `node_modules/`.

License texts retained in this package:

- `LICENSES/three-LICENSE.txt` — three.js MIT notice.
- `LICENSES/vite-LICENSE.md` — Vite license and bundled notices.
- `LICENSES/playwright-LICENSE.txt` — Apache License 2.0 for Playwright.
- `LICENSES/CC-BY-4.0.txt` — Creative Commons Attribution 4.0 legal code.

No external font files are shipped; the UI uses system font stacks. Icons and the favicon are CSS/inline SVG original to this package. The synthetic dataset was produced by `inputs/tools/generate-data.mjs`; it is not sourced from any real port, operator, or third party.

If you redistribute the built bundle, retain the three.js copyright and permission notice. If you modify the original content under CC BY 4.0, indicate the modification and retain attribution.

## External factual reference (not redistributed)

v2 cites business facts from Lineage Logistics (Alex Woolf, PhD), *Thermal Flywheeling*, 2019 Better Buildings Summit, U.S. DOE Better Buildings Solution Center. The presentation file is **not included** in this package and no images, logos, code, data, or verbatim prose from it are redistributed; only limited factual constraints are paraphrased with citation. See `docs/07-real-source-basis.md` for the URL, page references and reading-copy SHA-256. This citation does not imply affiliation with or endorsement by Lineage Logistics or the U.S. Department of Energy.
