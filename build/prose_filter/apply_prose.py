"""Score sentences with the prose test. Reads 'uid<TAB>text' lines (PostgreSQL COPY text format) on stdin,
writes 'uid<TAB>p' on stdout. Pure Python; weights from prose_model.json. Usage: apply_prose.py prose_model.json"""
import sys, re, json, math
m = json.load(open(sys.argv[1])); NAMES = m["features"]; W = m["coef"]; B = m["intercept"]
FUNC = set("the of and to in a is was that for it as with be by on not which this are at from have had has were but or an been their they its his he we i you there will would may can could should who whom when where what than so if into these those such any all no more most also upon our your her him them us".split())
VERB = set("is was are were be been has have had will would may can could should shall must do does did being".split())
R_TOK = re.compile(r"\S+"); R_WORD = re.compile(r"[A-Za-z]+"); R_RUN = re.compile(r"(?:[-.•¦_]\s*){3,}"); R_ENT = re.compile(r"&#?\w+;")
R_NUM = re.compile(r"[\d.,£$%/-]+"); R_LOW = re.compile(r"(?:\b[a-z]+\b[ ,;]*)+"); R_WS = re.compile(r"\s+"); R_ESC = re.compile(r"\\([ntrbfv\\])")
def feats(t):
    toks = R_TOK.findall(t); words = R_WORD.findall(t); lw = [w.lower() for w in words]; n = max(1, len(toks)); nw = max(1, len(words)); L = max(1, len(t))
    return {"func_share": sum(w in FUNC for w in lw) / nw, "verb_any": float(any(w in VERB for w in lw)),
        "digit_share": sum(c.isdigit() for c in t) / L, "nonletter_share": sum(not (c.isalpha() or c == " ") for c in t) / L,
        "cap_share": sum(w[0].isupper() for w in words) / nw, "allcaps_share": sum(w.isupper() and len(w) > 1 for w in words) / nw,
        "dash_dot_runs": len(R_RUN.findall(t)) / n * 10, "entity_codes": len(R_ENT.findall(t)) / n * 10,
        "num_tokens_share": sum(bool(R_NUM.fullmatch(x)) for x in toks) / n, "short_tok_share": sum(len(x) <= 2 for x in toks) / n,
        "avg_word_len": sum(map(len, words)) / nw, "longest_lower_run": max([len(x) for x in R_LOW.findall(t)] + [0]) / L,
        "ends_stop": float(t.rstrip().endswith((".", "?", "!", '"', "'"))), "n_tokens": min(n, 150) / 150, "length": min(len(t), 3000) / 3000}
def prob(t):
    f = feats(t); z = B + sum(w * f[k] for w, k in zip(W, NAMES))
    return 1 / (1 + math.exp(-z)) if z > -30 else 0.0
if __name__ == "__main__":
    out = sys.stdout
    for line in sys.stdin:
        uid, _, text = line.rstrip("\n").partition("\t")
        text = R_WS.sub(" ", R_ESC.sub(lambda mm: "\\" if mm.group(1) == "\\" else " ", text))[:2500]
        if text.strip(): out.write(f"{uid}\t{prob(text):.4f}\n")
        else: out.write(f"{uid}\t0\n")
