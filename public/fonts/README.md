# Portfolio fonts

- Inter Variable: self-hosted unmodified WOFF2, weights 100-900. Official source: https://rsms.me/inter/font-files/InterVariable.woff2 . SIL OFL 1.1 license: `Inter-OFL.txt`. A free alternative to the reference's Suisse Intl, not the same font.
- Geist Sans 1.3.1: retained for recovery, no longer loaded by the active stylesheet. License: `Geist-LICENSE.txt`.
- Noto Sans SC: official Google Fonts text-subset API, weights 400 / 500 / 600, TrueType. License: `NotoSansSC-OFL.txt`.

All active font files are self-hosted. No synthetic weights. Chinese subsets include the 578 unique Chinese characters and punctuation present in the shared UI, project copy and gallery labels. After changing Chinese text, run `node scripts/prepare-portfolio-fonts.mjs` to regenerate the subsets. Original full downloaded fonts are archived in `vendor/font-sources`, not served in the normal page.
