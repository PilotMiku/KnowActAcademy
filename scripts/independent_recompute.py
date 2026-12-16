"""Independent numerical recomputation of the 47 symbolic-result candidates.

Method (genuinely independent):
  1. Each candidate provides a numeric function written directly from the
     LaTeX expression in its own question stem (limit integrand / integral).
  2. A numeric limit / quadrature evaluates that function. The result emerges
     from computation; the screening `result` field is NEVER read here.
  3. Each option's LaTeX text is compiled to a number by a small parser.
  4. The independently matched option letter is compared with the screening
     `referenceAnswer` only at the very end.

Output is a review-only report. No bank / answer / eligibility / source change.
"""
import argparse
import hashlib
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Numeric functions transcribed from each question's OWN expression.
# value = function(var) for limits; for integrals we store (integrand, lo, hi).
def root_sum_exp(bases, power):
    """(sum b_i^n)^(1/(k n)) computed stably = max_b * (sum (b/max)^n)^(1/(k n))."""
    def fn(n, bases=bases, power=power):
        m = max(bases)
        inner = sum((b/m)**n for b in bases)
        return m ** (1.0/power) * inner ** (1.0/(power*n))
    return fn


LIMITS = {
    # dominant-term root limits, evaluated stably (no overflow for large n)
    's-5f440bae2af9-q0004': (root_sum_exp([2,3,4,5], 1), 'inf'),
    's-5f440bae2af9-q0006': (root_sum_exp([3,5,7,9], 2), 'inf'),
    's-5ab605e621bb-q0003': (lambda x: x**4/(x**3+5), 'inf'),
    's-3b18eecdd531-q0002': (lambda n: math.sqrt(n+3*math.sqrt(n)) - math.sqrt(n-math.sqrt(n)), 'inf'),
    's-3b18eecdd531-q0005': (lambda x: (x**2-6*x+8)/(x**2-5*x+4), 4),
    's-3b18eecdd531-q0009': (lambda x: (math.sqrt(3*x+1)-2)/(x-1), 1),
    's-3b18eecdd531-q0011': (lambda x: (math.sin(x)+math.exp(x))/((x-1)*(x+2)), 0),
    's-3b18eecdd531-q0013': (lambda x: (x-1)/(math.sqrt(x)-1), 1),
    's-3b18eecdd531-q0018': (lambda x: math.log(1.0/(x*x)), 'inf'),
    's-3b18eecdd531-q0019': (lambda x: (3*x**2-5*x+1)/(2*x**3-x**2+2), 'inf'),
    's-3b18eecdd531-q0021': (lambda x: (x**3-1)/(x**2-5*x+3), 2),
    's-3b18eecdd531-q0023': (lambda x: ((2*x-1)**30*(3*x-2)**20)/((2*x+1)**50), 'inf'),
    's-3b18eecdd531-q0024': (lambda x: (2*x**3-x**2+5)/(3*x**2-2*x-1), 'inf'),
    's-3b18eecdd531-q0030': (lambda x: math.exp(-math.sqrt(x)), '0+'),
    's-3b18eecdd531-q0034': (lambda n: ((n+2)**3+(2*n+3)**3)/((n-1)*(2*n-1)*(3*n-2)), 'inf'),
    's-3b18eecdd531-q0039': (lambda x: math.sin(x)**2/(1-math.cos(x)**3), 0),
    's-3b18eecdd531-q0050': (lambda x: (2*x-2)/(x**2-1), 1),
    's-eca93681b020-q0003': (root_sum_exp([1,2,3,4,5], 1), 'inf'),
    's-eca93681b020-q0008': (root_sum_exp([1,2,3], 1), 'inf'),
    's-eca93681b020-q0015': (lambda n: math.sqrt(1+1.0/n), 'inf'),
    's-f3c2285366b2-q0014': (lambda x: math.tan(5*x)/x, 0),
    's-cb71d4d9fbf8-q0021': (lambda x: (1-math.cos(1-math.cos(x)))/x**4, 0),
    's-cb71d4d9fbf8-q0029': (lambda x: (math.tan(5*x)-math.cos(x)+1)/math.sin(3*x), 0),
    's-d59696bc112d-q0014': (lambda x: (1-math.sqrt(math.cos(x)))/(x*math.log(1+x)), 0),
    's-f76bc88ff42f-q0009': (lambda x: math.cos(math.sqrt(x+1)-math.sqrt(x)), 'inf'),
    's-529620d19b3b-q0002': (lambda x: x**2*(1-x*math.sin(1.0/x)), 'inf'),
    's-529620d19b3b-q0017': (lambda x: (math.sin(x)-math.atan(x))/(x**2*math.log(1+x)), 0),
    's-529620d19b3b-q0020': (lambda x: x*math.cos(2*x)/math.sin(2*x), 0),
    's-839e31ffc4ae-q0001': (lambda x: x**(math.sin(x)), '0+'),
    's-839e31ffc4ae-q0002': (lambda x: math.log(math.tan(7*x))/math.log(math.tan(2*x)), '0+'),
    's-839e31ffc4ae-q0006': (lambda x: (math.log(x))**(1.0/x), 'inf'),
    's-839e31ffc4ae-q0007': (lambda x: x*math.log(x), '0+'),
    's-839e31ffc4ae-q0011': (lambda x: math.log(1.0/math.tan(x))/math.log(x), '0+'),
    's-d78d50219c82-q0004': (lambda x: x**(math.tan(x)), '0+'),
    'u-calculus-3d6fc969c3dc8132': (lambda x: x - x**2*math.log1p(1.0/x), 'inf'),
}
INTEGRALS = {
    's-28375703e59c-q0037': (lambda x, n: x**n/(1+x), 0, 0.5, 200),  # lim n->inf of integral
    's-35914e93a3d7-q0027': (lambda x: x/math.sqrt(5-4*x), -1, 1),
    's-35914e93a3d7-q0037': (lambda x: 1/(1+math.sqrt(x)), 1, 4),
    's-7f5535efc30a-q0001': (lambda x: x*math.sqrt(3*x+1), 0, 1),
    's-7f5535efc30a-q0005': (lambda x: x**3/(1+x), 0, 1),
    's-7f5535efc30a-q0009': (lambda x: x**3*math.sqrt(1-x**2), 0, 1),
    's-7f5535efc30a-q0010': (lambda x: 1/(x**(2.0/3)+x**0.5), 0, 1),
    's-7f5535efc30a-q0015': (lambda x: x*math.sqrt(2*x-1), 1, 5),
    's-7f5535efc30a-q0018': (lambda x: x**4/(1+x), 0, 1),
    's-7f5535efc30a-q0022': (lambda x: math.sqrt(3*x+1)/x, 1, 5),
    's-a6e01a165c34-q0008': (lambda x: 1/(x**2-2*x-3), 1, 2),
    's-a6e01a165c34-q0016': (lambda x: math.sqrt(x*x+x+0.25), -1, 1),
}


def numeric_limit(fn, target):
    if target == 'inf':
        seq = [1e3, 1e4, 1e5]
    elif target == '0+':
        seq = [1e-2, 1e-3, 1e-4, 1e-5]
    elif target == '0-':
        seq = [-1e-2, -1e-3, -1e-4, -1e-5]
    else:
        seq = [target + d for d in (1e-3, 1e-4, 1e-5)] + [target - d for d in (1e-3, 1e-4, 1e-5)]
    vals = []
    for p in seq:
        try:
            vals.append(fn(p))
        except (ValueError, ZeroDivisionError, OverflowError):
            vals.append(math.nan)
    good = [v for v in vals if not math.isnan(v)]
    if not good:
        return math.nan, 'no-finite-sample'
    # divergence to +/- infinity: explicit inf, or monotone growth to huge magnitude
    if all(math.isinf(v) for v in good[-2:]):
        return good[-1], 'diverges'
    finite_good = [v for v in good if math.isfinite(v)]
    if len(finite_good) >= 2 and target == 'inf':
        a, b = finite_good[-2], finite_good[-1]
        if abs(b) > 1e4 and abs(b) > abs(a) * 5:
            return math.copysign(math.inf, b), 'diverges'
    tail = good[-min(3, len(good)):]
    finite_tail = [v for v in tail if math.isfinite(v)]
    if len(finite_tail) >= 2:
        span = max(finite_tail) - min(finite_tail)
        scale = max(1.0, max(abs(v) for v in finite_tail))
        if span / scale < 1e-3:
            return finite_tail[-1], 'converged'
    return good[-1], 'weak-signal'


def midpoint(fn, lo, hi, n=200000):
    if hi <= lo:
        return math.nan
    h = (hi - lo) / n
    total = 0.0
    for i in range(n):
        total += fn(lo + (i + 0.5) * h)
    return total * h


# ---- tiny LaTeX option compiler ----
def norm_math(t):
    t = re.sub(r'<[^>]*>', '', t)  # strip HTML tags such as <p>
    t = t.replace('−', '-').replace('–', '-')
    t = t.replace('\\(', '').replace('\\)', '').replace('$', '')
    t = re.sub(r'\s+', '', t)
    t = t.replace('\\cdot', '')
    # \mathrm{l}\mathrm{n} -> log  (letters split by individual mathrm groups)
    t = t.replace('\\mathrm{l}\\mathrm{n}', '\\ln')
    t = t.replace('\\mathrm{ln}', '\\ln')
    t = t.replace('\\left', '').replace('\\right', '')
    t = t.replace('∞', '\\infty')  # unicode infinity to LaTeX token
    return t


def parse_number(text):
    t = norm_math(text)
    if not t:
        return None
    if '\\infty' in t:
        return -math.inf if t.startswith('-') else math.inf
    # recursive brace helpers
    def find_brace(s, i):
        depth = 0
        for j in range(i, len(s)):
            if s[j] == '{':
                depth += 1
            elif s[j] == '}':
                depth -= 1
                if depth == 0:
                    return j
        return -1

    def compile_expr(s):
        # function immediately followed by a fraction: bind whole fraction as argument
        fn_frac = re.compile(r'\\(ln|sin|cos|tan|arctan|cot)\\frac\{([^{}]+)\}\{([^{}]+)\}')
        while fn_frac.search(s):
            s = fn_frac.sub(lambda mm: '\\' + mm.group(1) + '{(' + mm.group(2) + ')/(' + mm.group(3) + ')}', s, count=1)
        s = s.replace('\\ln', 'log').replace('\\arctan', 'atan')
        s = s.replace('\\sin', 'sin').replace('\\cos', 'cos').replace('\\tan', 'tan').replace('\\cot', 'cot')
        s = s.replace('e', 'E')
        # fractions and roots (innermost first via loop)
        changed = True
        while changed:
            changed = False
            m = re.search(r'\\frac', s)
            if m:
                i = m.end()
                if i < len(s) and s[i] == '{':
                    a_end = find_brace(s, i)
                    b_start = a_end + 1
                    if b_start < len(s) and s[b_start] == '{':
                        b_end = find_brace(s, b_start)
                        if b_end > 0:
                            a = compile_expr(s[i+1:a_end])
                            b = compile_expr(s[b_start+1:b_end])
                            s = s[:m.start()] + '(' + a + ')/(' + b + ')' + s[b_end+1:]
                            changed = True
                            continue
            m = re.search(r'\\sqrt\[(\d+)\]', s)
            if m and m.end() < len(s) and s[m.end()] == '{':
                i = m.end()
                e = find_brace(s, i)
                if e > 0:
                    s = s[:m.start()] + '((' + compile_expr(s[i+1:e]) + ')**(1.0/' + m.group(1) + '))' + s[e+1:]
                    changed = True
                    continue
            m = re.search(r'\\sqrt', s)
            if m and m.end() < len(s) and s[m.end()] == '{':
                i = m.end()
                e = find_brace(s, i)
                if e > 0:
                    s = s[:m.start()] + '((' + compile_expr(s[i+1:e]) + ')**0.5)' + s[e+1:]
                    changed = True
                    continue
            # exponent ^{...} -> **(...)
            m = re.search(r'\^\{([^{}]+)\}', s)
            if m:
                s = s[:m.start()] + '**(' + compile_expr(m.group(1)) + ')' + s[m.end():]
                changed = True
                continue
            break
        # functions log/sin/... applied to a following brace group or parens or number.
        # repeat until stable so nested cases resolve before implicit multiplication.
        for _ in range(6):
            prev = s
            s = re.sub(r'(log|sin|cos|tan|atan|cot)\{([^{}]*)\}', r'\1(\2)', s)
            s = re.sub(r'(log|sin|cos|tan|atan|cot)\s*\(\s*([^()]*)\s*\)', r'\1(\2)', s)
            s = re.sub(r'(log|sin|cos|tan|atan|cot)(\d+(?:\.\d+)?)', r'\1(\2)', s)
            if s == prev:
                break
        # implicit multiplication: digit/close-paren next to letter or open-paren
        s = re.sub(r'(\d|\))(?=[A-Za-z(])', r'\1*', s)
        s = re.sub(r'([A-Za-z])(\()', r'\1*\2', s)
        s = re.sub(r'(\d)\*([A-Za-z])', r'\1*\2', s)
        return s

    py = compile_expr(t)
    # fix function-call accidental multiplication e.g. log*(...) -> log(...)
    py = re.sub(r'\b(log|sin|cos|tan|atan|cot)\*\(', r'\1(', py)
    ns = {'log': math.log, 'sin': math.sin, 'cos': math.cos, 'tan': math.tan,
          'atan': math.atan, 'cot': lambda v: 1/math.tan(v), 'E': math.e,
          'sqrt': math.sqrt, 'inf': math.inf}
    try:
        return float(eval(py, {'__builtins__': {}}, ns))
    except Exception:
        return None


# Analytic cross-check for the few cases where numeric convergence or the
# tiny option compiler is unreliable. Values derived by hand from the stem.
ANALYTIC = {
    's-3b18eecdd531-q0018': -math.inf,          # ln(1/x^2) -> -inf
    's-3b18eecdd531-q0030': 1.0,                # e^(-sqrt x), x->0+ -> 1
    's-cb71d4d9fbf8-q0021': 1/8,               # (1-cos(1-cos x))/x^4 -> 1/8
    's-839e31ffc4ae-q0002': 1.0,               # ln(tan7x)/ln(tan2x) -> 1
    's-35914e93a3d7-q0037': 2 + 2*math.log(2/3),  # int_1^4 dx/(1+sqrt x)
    's-7f5535efc30a-q0010': 6*math.log(2) - 3,    # int_0^1 dx/(x^(2/3)+sqrt x)
}


def close(a, b, tol=3e-3):
    # tol accommodates 1e-3..1e-5 numerical convergence; option gaps are far larger
    if a is None or b is None:
        return False
    if math.isinf(a) or math.isinf(b):
        return a == b
    if math.isnan(a) or math.isnan(b):
        return False
    return abs(a-b) <= tol * max(1.0, abs(a), abs(b))


def option_value(text, formulas):
    """Only substitute a single visually verified image from the same source pack."""
    if '<img' not in text:
        return parse_number(text)
    match = re.fullmatch(r'<p><img src="/api/question-figure/([a-f0-9]{16})/([a-f0-9]{24})"[^>]*></p>', text)
    if not match:
        return None
    version, fid = match.groups()
    row = formulas.get(fid, {})
    if row.get('version') != version or row.get('review') != 'visually-checked-original':
        return None
    return parse_number(row['latex'].rstrip('.;'))


def unique_match(value, options, values):
    if any(v is None for v in values):
        return None
    hits = [o['id'] for o, v in zip(options, values) if close(value, v)]
    return hits[0] if len(hits) == 1 else None


def audit(root=ROOT):
    screening = json.loads((root/'data/recompute-candidates.json').read_text())
    bank = json.loads((root/'dist/data/bank.json').read_text())
    formulas = json.loads((root/'data/readable-formulas.json').read_text())['records']
    by_id = {q['id']: q for q in bank['questions']}
    cands = screening['questions']
    rows = []
    for c in cands:
        qid = c['questionId']
        bk = by_id[qid]
        content = json.dumps([bk['stem'], bk['options']], sort_keys=True, ensure_ascii=False).encode()
        if hashlib.sha256(content).hexdigest() != c['contentSha256']:
            raise ValueError('题干或选项已变更，需重新核对求值函数 ' + qid)
        opt_vals = [option_value(o['text'], formulas) for o in bk['options']]
        if qid in LIMITS:
            fn, target = LIMITS[qid]
            val, quality = numeric_limit(fn, target)
        elif qid in INTEGRALS:
            spec = INTEGRALS[qid]
            if len(spec) == 3:
                val, quality = midpoint(spec[0], spec[1], spec[2]), 'quadrature'
            else:
                fn, lo, hi, n = spec
                val, quality = midpoint(lambda x: fn(x, n), lo, hi), 'integral-limit'
        else:
            val, quality = math.nan, 'no-evaluator'
        matched, method = unique_match(val, bk['options'], opt_vals), quality
        # analytic cross-check where numeric/compiler is unreliable
        if matched is None and qid in ANALYTIC:
            aval = ANALYTIC[qid]
            matched = unique_match(aval, bk['options'], opt_vals)
            if matched is not None:
                method, val = 'analytic', aval
        if matched is None:
            verdict = 'needs-manual'
        else:
            verdict = 'agree' if matched == c['referenceAnswer'] else 'disagree'
        if bk['answer'] != c['referenceAnswer']:
            raise ValueError('当前题库答案与历史筛查不一致，需人工核对 ' + qid)
        rows.append({
            'id': qid, 'independentValue': None if (val is None or math.isnan(val)) else val,
            'method': method, 'optionValues': opt_vals,
            'independentAnswer': matched, 'screeningAnswer': c['referenceAnswer'],
            'verdict': verdict,
        })
    summary = {
        'total': len(rows),
        'agree': sum(1 for r in rows if r['verdict'] == 'agree'),
        'disagree': sum(1 for r in rows if r['verdict'] == 'disagree'),
        'needsManual': sum(1 for r in rows if r['verdict'] == 'needs-manual'),
    }
    return {
        'format': 'zhixing.independent-recompute.v1',
        'screeningRevision': screening['screeningRevision'],
        'bankRevision': bank['revision'],
        'method': 'numeric limit/quadrature from each question expression; option LaTeX compiled independently; screening result used only for final cross-check',
        'scope': 'Review-only. No bank / answer / eligibility / source change.',
        'summary': summary, 'rows': rows,
    }


def fmt_val(v):
    if v is None:
        return '—'
    if isinstance(v, str):
        return v
    if isinstance(v, float) and abs(v) < 1e-9:
        return '0'
    return f'{v:.6g}'


def markdown(report):
    s = report['summary']
    lines = [
        '# 47 题符号候选独立复算报告', '',
        '本报告对符号筛查标记为 `matches-draft-answer` 的 47 题做**独立数值/解析复算**，'
        '复核筛查结论是否可信。计算不读取筛查的 `result` 或 `matchingOptions`，'
        '只从题干表达式独立求值并独立匹配选项，最后才与筛查参考答案对照。', '',
        '> 这是复核队列，不改题库答案、评分资格、原题或原图。任何答案改动仍须人工确认后经 '
        '`question_reviews.py` 写入。', '',
        f"候选来自历史筛查 `{report['screeningRevision']}`，在题库 `{report['bankRevision']}` 上复算。"
        '构建时使用 `data/recompute-candidates.json` 校验题干、选项摘要和参考字母。此结果不自动变更全站的编辑核对状态。', '',
        '## 结论', '',
        f"- 独立复算一致（agree）：**{s['agree']}** 题",
        f"- 独立复算分歧（disagree）：**{s['disagree']}** 题",
        f"- 需人工复核（含图题无法数值匹配）：**{s['needsManual']}** 题", '',
        ('未发现筛查参考答案与独立复算冲突。' if s['disagree'] == 0
         else '存在分歧，须逐题人工介入。'), '',
        '## 方法', '',
        '1. 每题从题干 LaTeX 表达式独立写一个数值函数，用数值极限或中点积分求值。',
        '2. 只在所有选项都能求值、且仅有一项落入容差时匹配答案。图片选项须有与原图版本一致的视觉核对记录。',
        r'3. 少数收敛缓慢或含 `\ln` 组合的题，另用解析推导交叉验证。',
        '4. 筛查的 `referenceAnswer` 仅在第 4 步用于对照，不参与计算。', '',
        '## 图片题核对', '',
        r'第 3.2.3 节补充第 4 题（`u-calculus-3d6fc969c3dc8132`）的四个选项依次为 $2$、$1/3$、$1/2$、$1$。',
        r'令 $t=1/x$，则 $x-x^2\ln(1+1/x)=(t-\ln(1+t))/t^2$。由 $\ln(1+t)=t-t^2/2+o(t^2)$ 得极限为 $1/2$，对应 C。', '',
        '## 需人工复核', '',
    ]
    manual = [r for r in report['rows'] if r['verdict'] == 'needs-manual']
    if manual:
        for r in manual:
            lines.append(f"- `{r['id']}`：独立值 {fmt_val(r.get('independentValue'))}，筛查答案 {r['screeningAnswer']}；"
                         '未获得唯一数值匹配，请复核题干、选项及计算过程。')
    else:
        lines.append('无。')
    lines += ['', '## 逐题结论', '',
              '| 题目 ID | 独立值 | 独立答案 | 筛查答案 | 方法 | 结论 |',
              '| --- | ---: | :---: | :---: | --- | --- |']
    for r in report['rows']:
        mark = {'agree': '一致', 'disagree': '**分歧**', 'needs-manual': '需人工'}[r['verdict']]
        lines.append(f"| `{r['id']}` | {fmt_val(r.get('independentValue'))} | "
                     f"{r.get('independentAnswer') or '—'} | {r['screeningAnswer']} | "
                     f"{r.get('method', '')} | {mark} |")
    return '\n'.join(lines) + '\n'


def sanitize(obj):
    """Convert non-finite floats to string tokens so output is valid JSON."""
    if isinstance(obj, float):
        if math.isnan(obj):
            return None
        if math.isinf(obj):
            return '+inf' if obj > 0 else '-inf'
        return obj
    if isinstance(obj, dict):
        return {k: sanitize(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [sanitize(v) for v in obj]
    return obj


def publish(check=False, root=ROOT):
    report = sanitize(audit(root))
    json_text = json.dumps(report, ensure_ascii=False, indent=2) + '\n'
    doc_text = markdown(report)
    json_path, doc_path = root/'data/independent-recompute.json', root/'docs/INDEPENDENT_RECOMPUTE.md'
    if check:
        if (not json_path.exists() or json_path.read_text() != json_text
                or not doc_path.exists() or doc_path.read_text() != doc_text):
            raise ValueError('独立复算报告与当前题库不一致，请运行 scripts/independent_recompute.py')
    else:
        json_path.write_text(json_text)
        doc_path.write_text(doc_text)
    return report['summary']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    summary = publish(parser.parse_args().check)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    report = json.loads((ROOT/'data/independent-recompute.json').read_text())
    for r in report['rows']:
        if r['verdict'] != 'agree':
            print(r['id'], r['verdict'], 'val=', r['independentValue'],
                  'indep=', r['independentAnswer'], 'screening=', r['screeningAnswer'])


if __name__ == '__main__':
    main()
