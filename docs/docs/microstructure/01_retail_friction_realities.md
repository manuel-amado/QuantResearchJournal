# Microstructural Frictions: Execution Reality vs. Synthetic Simulation

## 1. The Path Dependency Fallacy

Backtests calculated solely on bar closing prices generate substantial positive biases. In real market execution:
- Liquidity voids occur inside high-momentum bars.
- Stop losses are executed at the next available bid/ask price, introducing slippage.
- Spreads expand dramatically during rollover periods (23:45–01:15 Server Time).

---

## 2. Financing Costs & Swap Drag

In multi-day positioning, interbank financing rates (swaps) often equal or exceed nominal algorithmic alpha:
- Strategies that appear highly profitable under zero-swap assumptions frequently become unprofitable once cumulative financing drag is incorporated.
- Robust research requires evaluating performance across zero-swap baseline stress tests and worst-case fee structures.
