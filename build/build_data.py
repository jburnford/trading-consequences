"""Turn the TSV exports from the Trading Consequences database into the static data files
the rebuilt Location Cloud reads. Usage: python3 build_data.py <export_dir> <site_dir>"""
import csv, json, os, sys, collections

X, SITE = sys.argv[1], sys.argv[2]
csv.field_size_limit(10**9)
DATA = os.path.join(SITE, "data")
os.makedirs(os.path.join(DATA, "byCommodity_countryInfo"), exist_ok=True)
os.makedirs(os.path.join(DATA, "sentences"), exist_ok=True)


def tsv(name):
    with open(os.path.join(X, name), encoding="utf-8", newline="") as f:
        for line in f:
            yield line.rstrip("\n").split("\t")


continent = {}
with open(os.path.join(DATA, "continentData.csv"), "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["country", "countryName", "continent"])
    for iso, name, cont in tsv("country_continent.tsv"):
        continent[iso] = cont
        w.writerow([iso, name, cont])

loc = {}
for r in tsv("locations.tsv"):
    lid, text, lat, lon, cc, ftype = (r + ["", ""])[:6]
    loc[lid] = (text, cc, continent.get(cc, ""), lat, lon, ftype)

with open(os.path.join(DATA, "allCommodityLocationCounts_byYear.csv"), "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["year", "collection", "table", "count"])
    for yr, coll, tab, n in tsv("totals_by_year_coll_table.tsv"):
        if yr:
            w.writerow([yr, coll, tab, n])

with open(os.path.join(DATA, "collections.csv"), "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    w.writerow(["id", "collection", "documents"])
    for r in tsv("collections.tsv"):
        w.writerow(r[:3])

names = {}
with open(os.path.join(DATA, "commodities.csv"), "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f)
    # match / concepts / sector come from the first-pass crosswalk to the Global Ghost Acres vocabulary
    xw = {}
    if os.path.exists(os.path.join(X, "commodity_crosswalk.tsv")):
        for r in list(tsv("commodity_crosswalk.tsv"))[1:]:
            xw[r[0]] = (r[3], r[5], r[6], r[8])
    w.writerow(["id", "commodity", "url", "count", "match", "concepts", "labels", "sector"])
    for cid, text, url, t in tsv("commodities.tsv"):
        names[cid] = text
        w.writerow([cid, text, url, t] + list(xw.get(cid, ("", "", "", ""))))

HEAD = ["loID", "location", "country", "continent", "lat", "lon", "feature", "year", "collection", "table", "count"]
# table = 1 when the sentence is table-like: at least 25% of its characters are not letters or
# spaces, or it names 20 or more distinct places (fixes.relation_sentence_class.table_like)
cur, out, fh, nfiles, nrows = None, None, None, 0, 0
for cid, lid, yr, coll, tab, n in tsv("rows_coll_table.tsv"):
    if cid != cur:
        if fh:
            fh.close()
        fh = open(os.path.join(DATA, "byCommodity_countryInfo", cid + ".csv"), "w", encoding="utf-8", newline="")
        out = csv.writer(fh)
        out.writerow(HEAD)
        cur = cid
        nfiles += 1
    l = loc.get(lid)
    if not l:
        continue
    out.writerow([lid, l[0], l[1], l[2], l[3], l[4], l[5], yr, coll, tab, n])
    nrows += 1
if fh:
    fh.close()
print("commodity files", nfiles, "rows", nrows)

# Example sentences: up to two per commodity, place and decade, preferring the candidates
# that read most like prose (highest share of letters and spaces).
sent_path = os.path.join(X, "sentences.tsv")
if os.path.exists(sent_path):
    docs = {}
    for r in tsv("documents.tsv"):
        docs[r[0]] = (r[1], r[2] if len(r) > 2 else "", r[3] if len(r) > 3 else "")
    by = collections.defaultdict(lambda: collections.defaultdict(list))
    for r in tsv("sentences.tsv"):
        if len(r) < 6:
            continue
        cid, lid, decade, yr, did, text = r[:6]
        text = text.strip()
        if not (30 <= len(text) <= 600):
            continue
        letters = sum(ch.isalpha() or ch == " " for ch in text) / len(text)
        by[cid][(lid, decade)].append((letters, yr, did, text))
    ns = 0
    for cid, d in by.items():
        o = {}
        for (lid, decade), cands in d.items():
            seen, keep = set(), []
            for letters, yr, did, text in sorted(cands, reverse=True):
                if text in seen:
                    continue
                seen.add(text)
                title, url, coll = docs.get(did, ("", "", ""))
                keep.append({"y": int(yr), "t": text, "doc": title[:160], "url": url, "c": coll})
                if len(keep) == 2:
                    break
            o.setdefault(lid, {})[decade] = keep
            ns += len(keep)
        with open(os.path.join(DATA, "sentences", cid + ".json"), "w", encoding="utf-8") as f:
            json.dump(o, f, ensure_ascii=False, separators=(",", ":"))
    print("sentence files", len(by), "sentences", ns)
