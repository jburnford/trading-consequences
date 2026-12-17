"""First-pass crosswalk from Trading Consequences commodity names to the Global Ghost Acres
commodity vocabulary (commodity_gazetteer.tsv). A finding aid for review, not a curated table.

Usage: python3 build_commodity_crosswalk.py <export_dir> <commodity_gazetteer.tsv>

match = exact : the name (parenthetical qualifier removed, singular or plural) is a printed form
                in the gazetteer.
match = head  : the name is the leading word or words of one or more gazetteer forms
                ("Tin" -> "Tin Unwrought", "Tin Ore"). Not tried for names that carry a
                qualifier such as "Sole (Fish)", where the head word alone would mislead.
"""
import csv, re, sys, os, collections

X, GAZ = sys.argv[1], sys.argv[2]
forms = collections.defaultdict(list)
for r in csv.DictReader(open(GAZ, encoding="utf-8"), delimiter="\t"):
    forms[r["surface_norm"]].append(r)
heads = collections.defaultdict(list)
for norm, rs in forms.items():
    words = re.split(r"[ ,]+", norm)
    for k in (1, 2):
        if len(words) > k:
            heads[" ".join(words[:k])].extend(rs)


def plain(s):
    return re.sub(r"\s*\(.*\)\s*$", "", s).strip().lower()


def variants(p):
    v = [p]
    if p.endswith("ies"):
        v.append(p[:-3] + "y")
    if p.endswith("es"):
        v.append(p[:-2])
    if p.endswith("s"):
        v.append(p[:-1])
    return v + [p + "s", p + "es"]


def sector_label(s):
    return s.replace("htc:sec_", "").replace("_", " ")


out = open(os.path.join(X, "commodity_crosswalk.tsv"), "w", encoding="utf-8", newline="")
w = csv.writer(out, delimiter="\t")
w.writerow(["tc_id", "tc_name", "relations_1800_1920", "match", "n_concepts", "concept_ids", "labels", "groups", "sector"])
stats = collections.Counter(); rel = collections.Counter()
for cid, name, url, t in csv.reader(open(os.path.join(X, "commodities.tsv"), encoding="utf-8"), delimiter="\t"):
    p, qualified = plain(name), "(" in name
    hit, kind = None, ""
    for v in variants(p):
        if v in forms:
            hit, kind = forms[v], "exact"
            break
    if not hit and not qualified and len(p) >= 3:
        for v in variants(p)[:1] + [x for x in variants(p)[1:] if len(x) >= 3]:
            if v in heads:
                hit, kind = heads[v], "head"
                break
    stats[kind or "none"] += 1; rel[kind or "none"] += int(t)
    if not hit:
        w.writerow([cid, name, t, "", 0, "", "", "", ""])
        continue
    concepts = collections.OrderedDict()
    for r in hit:
        concepts.setdefault(r["concept_id"], r)
    sectors = collections.Counter(r["macro_sector"] for r in concepts.values())
    groups = collections.Counter(r["commodity_group"] for r in concepts.values())
    w.writerow([cid, name, t, kind, len(concepts), "; ".join(list(concepts)[:12]),
                "; ".join(r["pref_label"] for r in list(concepts.values())[:5]),
                "; ".join(g for g, _ in groups.most_common(3)), sector_label(sectors.most_common(1)[0][0])])
out.close()
print(dict(stats)); print({k: f"{v:,}" for k, v in rel.items()})
