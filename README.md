# Quant Research Journal — Systematic Trading Research & Validation

[![Live Site](https://img.shields.io/badge/Live%20Site-GitHub%20Pages-0369A1)](https://manuel-amado.github.io/QuantResearchJournal/)
[![Validation](https://img.shields.io/badge/Backtest-Real%20Ticks-047857)](https://manuel-amado.github.io/QuantResearchJournal/metodo/)
[![License](https://img.shields.io/badge/License-CC%20BY--NC--ND%204.0-475569)](LICENSE)

An open research journal documenting systematic multi-asset strategy validation, friction and slippage stress tests, portfolio risk simulation, and methodological essays.

> **Scope & Limitations (Read First)**
> All figures published here come from **historical backtesting with broker real-tick data** across multi-year windows. **This site does not publish an audited live trading track record**, does not guarantee future performance, and does not constitute financial advice or an investment offer.

---

## Live Portal

- **Journal (ES):** https://manuel-amado.github.io/QuantResearchJournal/
- **Journal (EN):** https://manuel-amado.github.io/QuantResearchJournal/en/
- **Portfolio & Historical Curves:** [Cartera](https://manuel-amado.github.io/QuantResearchJournal/cartera/) · [Portfolio](https://manuel-amado.github.io/QuantResearchJournal/en/portfolio/)
- **Stress Tests & Monte Carlo:** [Estrés y MC](https://manuel-amado.github.io/QuantResearchJournal/fan-mc/) · [Stress & MC](https://manuel-amado.github.io/QuantResearchJournal/en/monte-carlo/)
- **Risk Scenarios:** [Riesgo](https://manuel-amado.github.io/QuantResearchJournal/riesgo/) · [Risk](https://manuel-amado.github.io/QuantResearchJournal/en/risk/)
- **Validation Method:** [Método](https://manuel-amado.github.io/QuantResearchJournal/metodo/) · [Method](https://manuel-amado.github.io/QuantResearchJournal/en/method/)

---

## Current Snapshot (`2026-12-25`)

| Dimension | Value | Notes |
| :--- | :--- | :--- |
| **Research Funnel** | `1,307` autopsies → `94` audited → `13` active | Prior discarded hypotheses before governance registry |
| **Own-Capital Profile (`100k` ref.)** | `11` engines · `N = 1,982` (`1,851` gated) · `237.69%` gated (`285.28%` gross; `26.75%` gated/yr) · `Max DD 10.83%` | Historical replay (~8.9 yrs), fixed risk, no compounding |
| **Evaluation Profile (`100k` ref.)** | `11` engines · `N = 1,555` (`1,369` gated) · `87.32%` gated (`109.26%` gross; `9.75%` gated/yr) · `Max DD 5.59%` | Historical replay (~8.9 yrs), fixed risk, no compounding |
| **Sample Mean Pairwise Correlation** | `r = -0.0065` (range `[-0.142, +0.036]`) | 11 engines / 55 pairs; **not** a claim of tail or drawdown independence |
| **Zero-IP Sanitization** | Passed (CI scans `site/`) | No broker names, tickers, entry/exit hours, or EA parameters |

### Explaining Count Differences (Transparency Note)
- **11 of 13 engines per 100k profile:** `own_capital_100k` excludes `CMD-02` and `EQ-02`; `evaluation_100k` excludes `EQ-03` and `EQ-04` (broker eligibility / product availability; `FX-03` is held at `$0` risk allocation in both profiles).
- **Profile `N` vs. `1R` table sum:** `engines_equal_risk_1r` aggregates canonical single-feed deals across all 13 engines (`N = 2,683` deduplicated). Each 100k profile replays only its native eligible engines (`N = 1,982` gross / `1,851` gated for own capital, `N = 1,555` gross / `1,369` gated for evaluation), which is why per-profile trade counts differ from the sum of the 1R table.
- **Core vs. Satellite / Track B status:** While core strategies are held to `t >= 3.00` and `DSR > 0.50`, several published low-correlation satellites / Track B engines sit below those individual hurdles (including `7` with `N < 100`: `CMD-01`, `CMD-02`, `EQ-05`, `FX-02`, `FX-03`, `FX-04`, `FX-05`). `PBO (CSCV)` and `Beta-Drift` are not yet uniformly exported across all engines (`NOT_MEASURED` on most rows).

---

## Known Methodological Caveats

1. **Backtest ≠ Live Execution:** Historical real-tick simulation models spread, commission, and swap assumptions, but cannot fully replicate live queue position, liquidity voids, or psychological/operational risk.
2. **Staggered Strategy Inception:** Not all engines have trades starting on the same date (2018–2021). Global trade-order Monte Carlo permutations smooth out early-period lower engine counts and are therefore labeled with an explicit methodological caveat on the Stress & MC page.
3. **Average vs. Tail Correlation:** Low average daily Pearson correlation (`r = -0.0065`) does not guarantee independence during high-volatility regimes or joint drawdowns. Conditional drawdown correlation is tracked as a future transparency addition.
4. **Public Metrics Anonymization:** Strategy IDs are anonymized (`EQ-01`, `FX-01`, `CMD-01`, etc.) and broker names are generalized to *Evaluation / Funded Account* and *Own Capital*.

---

## Repository Structure

- `site/` — Prebuilt static HTML/CSS/JS/SVG site published to GitHub Pages (100% self-hosted fonts, zero external CDN dependencies).
- `.github/scripts/zero_ip_gate.py` — Automated CI check blocking credentials, internal paths, broker names, EA filenames, and portfolio-linked tickers.
- `.github/workflows/deploy-pages.yml` — Runs the Zero-IP gate (scanning `site/`) and deploys `site/` to GitHub Pages on every push to `main`.
- Legacy MkDocs `docs/` and `mkdocs.yml` were removed from `main` to avoid conflicting historical metrics and stale broker references (full history remains in Git).
