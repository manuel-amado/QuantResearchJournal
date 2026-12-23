"""
Zero-IP Security Gate for CI/CD (GitHub Actions).
Scans the deployed static site/ directory (and repository root files) and fails
if any proprietary parameter, credential, exact session hour, broker name,
internal strategy identifier, or portfolio-linked ticker leaks into public output.
"""
import os
import re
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
    (re.compile(r'\bM\d{1,2}[a-z]?_[A-Za-z0-9_]+\b'), "Internal legacy engine identifier"),
    (re.compile(r'\bd1_(roc|ib|rising|inside|rsi|cci)[a-z0-9_]*', re.I), "Internal D1 satellite identifier"),
    (re.compile(r'\bF\d{2}_[A-Z0-9_]+'), "Internal F-series engine identifier"),
    (re.compile(r'\bOSC_\d{2}_[A-Z0-9_]+'), "Internal OSC-series engine identifier"),
    (re.compile(r'[A-Za-z]:\\Users\\[^\s"\'<>]+', re.I), "Local filesystem path"),
]

BROKER_NAMES = re.compile(r'\b(FTMO|Axi)\b', re.I)
PORTFOLIO_ONLY_TICKERS = re.compile(
    r'\b(XAUUSD|USDJPY|US500|USTECH|US100|BTCUSD|ETHUSD|AUDJPY|UKOIL|EURUSD|GBPUSD)\b',
    re.I,
)
SCRIPT_STYLE_RE = re.compile(r'<(script|style)[^>]*>.*?</\1>', re.I | re.S)
TAG_RE = re.compile(r'<[^>]+>')


def main() -> int:
    root = Path(__file__).resolve().parents[2]
    violations = []
    files_scanned = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in {'.git', '.github'}]
        for fname in filenames:
            if not fname.endswith(('.md', '.html', '.yml', '.yaml', '.txt', '.json', '.js', '.css')):
                continue
            fpath = Path(dirpath) / fname
            rel = str(fpath.relative_to(root)).replace('\\', '/')
            is_site = rel.startswith('site/')
            try:
                text = fpath.read_text(encoding='utf-8')
            except Exception:
                continue
            files_scanned += 1
            for idx, line in enumerate(text.splitlines(), 1):
                for pat, desc in FORBIDDEN_PATTERNS:
                    m = pat.search(line)
                    if m:
                        violations.append((rel, idx, desc, m.group(0)))
                if is_site and rel.endswith('.json'):
                    m_t = PORTFOLIO_ONLY_TICKERS.search(line)
                    if m_t:
                        violations.append((rel, idx, "Ticker exposed inside site JSON", m_t.group(0)))
            if is_site and rel.endswith('.html'):
                visible = TAG_RE.sub(' ', SCRIPT_STYLE_RE.sub(' ', text))
                m_b = BROKER_NAMES.search(visible)
                if m_b:
                    violations.append((rel, 0, "Broker name visible in HTML", m_b.group(0)))
            if is_site and rel.endswith('.json'):
                m_b = BROKER_NAMES.search(text)
                if m_b:
                    violations.append((rel, 0, "Broker name exposed in site JSON", m_b.group(0)))

    if violations:
        print(f"[ZERO-IP GATE FAILED] {len(violations)} violation(s) across {files_scanned} files:")
        for p, ln, desc, snippet in violations:
            print(f"  - {p}:{ln} -> {desc} [{snippet}]")
        return 1

    print(f"[ZERO-IP GATE PASSED] 0 intellectual property leaks detected across {files_scanned} files (including site/).")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
