"""
Zero-IP Security Gate for CI/CD (GitHub Actions).
Fails the build if any proprietary parameter, credential, exact session hour,
or internal MQL5/strategy identifier is detected in public documentation or telemetry JSON.
"""
import os
import re
import sys
from pathlib import Path

FORBIDDEN_PATTERNS = [
    (re.compile(r'(api[_-]?key|secret|passw(or)?d|token)\s*[:=]\s*[\'"]?[A-Za-z0-9_\-]{8,}', re.I), "Potential credential/token"),
    (re.compile(r'login\s*[:=]\s*\d{5,}', re.I), "Trading account login"),
    (re.compile(r'MagicNumber\s*[:=]\s*\d+', re.I), "Production MagicNumber"),
    (re.compile(r'(InpStopLoss|InpTakeProfit|InpTrailingStop)\s*[:=]\s*\d+', re.I), "SL/TP parameter"),
    (re.compile(r'(TakeProfit|StopLoss)\s*=\s*\d+(\.\d+)?\s*\*\s*ATR', re.I), "Exact ATR multiple"),
    (re.compile(r'(entry_hour|exit_hour|start_hour|end_hour)\s*[:=]\s*\d+', re.I), "Numeric entry/exit hour"),
    (re.compile(r'([0-2][0-9]:[0-5][0-9])\s*(MT5|EET|UTC|GMT|EST)', re.I), "Exact session execution window"),
    (re.compile(r'Strategy_[A-Za-z0-9_]+_Lab\.(mq5|ex5)', re.I), "Internal EA filename"),
    (re.compile(r'\bM\d{1,2}[a-z]?_[A-Za-z0-9_]+\b'), "Internal engine identifier"),
    (re.compile(r'[A-Za-z]:\\Users\\[^\s"\'<>]+', re.I), "Local filesystem path"),
]

def main() -> int:
    root = Path(__file__).resolve().parents[2]
    violations = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in {'.git', 'site', '.github'}]
        for fname in filenames:
            if not fname.endswith(('.md', '.html', '.yml', '.yaml', '.txt', '.json', '.js', '.css')):
                continue
            fpath = Path(dirpath) / fname
            try:
                text = fpath.read_text(encoding='utf-8')
            except Exception:
                continue
            for idx, line in enumerate(text.splitlines(), 1):
                for pat, desc in FORBIDDEN_PATTERNS:
                    m = pat.search(line)
                    if m:
                        violations.append((str(fpath.relative_to(root)), idx, desc, m.group(0)))

    if violations:
        print(f"[ZERO-IP GATE FAILED] {len(violations)} violation(s) detected:")
        for p, ln, desc, snippet in violations:
            print(f"  - {p}:{ln} -> {desc} [{snippet}]")
        return 1

    print("[ZERO-IP GATE PASSED] 0 intellectual property leaks detected.")
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
