# DeepBench v7.0.1149 | AGT-816 -- corrected market loader (2026-12-01). Supersedes agt-816-market-load.py. Reads public files only; no credentials, no network.
# usage: python -I agt-816-market-load-v2.py <Govt_Units xlsx> <dotgov csv> <finance data txt> <Fin_PID txt> <out.jsonl>
# Corrections: .gov sites matched only when unique in the state AND the city agrees; code 27 excluded (Census excludes it from its
# totals); imputation and education/intergovernmental spend kept; dependent school systems flagged; education service agencies added.
import sys, json, re, csv, collections, openpyxl
xlsx, govcsv, findat, finpid, out = sys.argv[1:6]
SPEND = set("EFIJLMQS")
tot, ops, imp, edu, ig, seen = (collections.Counter() for _ in range(6))
for l in open(findat, encoding="latin-1"):
    f, c, a, fl = l[:12], l[12:15], int(l[15:27]), l[31:32]
    seen[f] += 1
    if c[0] not in SPEND or c[1:] == "27": continue
    tot[f] += a
    if c[0] == "E": ops[f] += a
    if c in ("E12", "F12"): edu[f] += a
    if c[0] in "LMQS": ig[f] += a
    if fl == "I": imp[f] += abs(a)
has = set(tot)
pid = {}
for l in open(finpid, encoding="latin-1"):
    f = l[:12]
    pid[f] = dict(name=l[12:76].strip(), county=l[76:111].strip(), pop=l[116:125].strip(), py=l[125:127].strip(), enr=l[127:134].strip(), ey=l[134:136].strip())
byp = {(f[:2], f[6:]): f for f in pid}

def title(s):
    return re.sub(r"[A-Za-z]+('[A-Za-z]+)?", lambda m: m.group(0)[0].upper() + m.group(0)[1:].lower(), s) if s else None

def core(n):
    n = re.sub(r"[^A-Z0-9 ]", " ", n.upper().replace("&", "AND"))
    return " ".join(re.sub(r"\b(CITY|TOWN|TOWNSHIP|VILLAGE|BOROUGH|COUNTY|PARISH|OF|THE|CHARTER|MUNICIPALITY|CONSOLIDATED|GOVERNMENT|METRO)\b", " ", n).split())

def url(w):
    w = (w or "").strip()
    if not w or "@" in w or " " in w: return None
    if re.match(r"(?i)^https?://", w): return w if re.match(r"(?i)^https?://[a-z0-9-]+(\.[a-z0-9-]+)+", w) else None
    if re.match(r"(?i)^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?].*)?$", w) and "whitepages" not in w.lower(): return "http://" + w
    return None

gov = collections.defaultdict(list)
for r in csv.DictReader(open(govcsv, newline="", encoding="utf-8")):
    t = (r["Domain type"] or "").lower()
    cls = "county" if "county" in t else "city" if "city" in t else "school" if "school" in t else "special" if "special" in t else None
    if cls: gov[(r["State"], cls, core(r["Organization name"]))].append((r["Domain name"], (r["City"] or "").upper().strip()))

def spend(f):
    if not f: return dict(spend_status="not in finance list")
    if not seen[f]: return dict(spend_status="no finance data")
    if f not in has: return dict(spend_status="no spending items")
    p = min(round(100.0 * imp[f] / tot[f], 1), 100) if tot[f] > 0 else 0
    return dict(spend_status="all imputed" if p >= 99.9 else "part imputed" if p > 0 else "reported", spend_imputed_pct=p, spend_year=2022,
                spend_total_k=tot[f], spend_operating_k=ops[f], spend_education_k=edu[f], spend_intergov_k=ig[f],
                spend_source="Census 2022 Government Finance, individual unit file")

raw = []
for ws in openpyxl.load_workbook(xlsx, read_only=True).worksheets:
    it = ws.iter_rows(values_only=True)
    h = next(it)
    for v in it:
        r = dict(zip(h, v))
        if r.get("UNIT_NAME") and r.get("IS_ACTIVE") == "Y": raw.append((ws.title, r))
fips2 = {r["FIPS_STATE"]: r["STATE"] for s, r in raw if s == "General Purpose"}
cp = {(r["FIPS_STATE"], r["FIPS_COUNTY"]): r["POPULATION"] for s, r in raw if s == "General Purpose" and str(r["UNIT_TYPE"])[0] == "1"}

def cls_of(s, r):
    if s == "General Purpose": return "county" if str(r["UNIT_TYPE"])[0] == "1" else "city"
    return "special" if s == "Special District" else "school"

cnt = collections.Counter((fips2.get(r["FIPS_STATE"], r["STATE"]), cls_of(s, r), core(r["UNIT_NAME"])) for s, r in raw)
F = ["census_gid", "census_pid6", "census_fin_id", "name", "state", "unit_type", "unit_subtype", "is_dependent", "parent_type", "fips_state", "fips_county",
     "fips_place", "county", "city", "population", "population_year", "enrollment", "enrollment_year", "county_population", "population_basis",
     "spend_status", "spend_imputed_pct", "spend_year", "spend_total_k", "spend_operating_k", "spend_education_k", "spend_intergov_k",
     "spend_source", "website_url", "website_source"]
rows, used = [], set()

def add(**k):
    rows.append({f: k.get(f) for f in F} | {"is_dependent": bool(k.get("is_dependent"))})

for s, r in raw:
    st, fs, fc = fips2.get(r["FIPS_STATE"], r["STATE"]), r["FIPS_STATE"], r.get("FIPS_COUNTY")
    p6, dep = str(r["CENSUS_ID_PID6"]).zfill(6), s == "DEP School Dist"
    f = None if dep else byp.get((fs, p6))
    used.add(f)
    code = str(r.get("UNIT_TYPE") or "")[:1]
    ut = {"1": "county", "2": "municipality", "3": "township"}[code] if s == "General Purpose" else "special district" if s == "Special District" else "school district"
    k = (st, cls_of(s, r), core(r["UNIT_NAME"]))
    w = url(r.get("WEB_ADDRESS"))
    src = "census" if w else None
    if not w and len(gov[k]) == 1 and cnt[k] == 1 and (k[1] == "county" or gov[k][0][1] == str(r.get("CITY") or "").upper().strip()):
        w, src = "https://" + gov[k][0][0], "dotgov"
    pop, cpop = r.get("POPULATION"), cp.get((fs, fc))
    add(census_gid=r.get("CENSUS_ID_GIDID") or "pid" + str(r["CENSUS_ID_PID6"]), census_pid6=p6, census_fin_id=f, name=title(r["UNIT_NAME"]), state=st, unit_type=ut,
        unit_subtype="dependent school system" if dep else None, is_dependent=dep,
        parent_type={"0": "state", "1": "county", "2": "municipality", "3": "township"}.get(code) if dep else None,
        fips_state=fs, fips_county=fc, fips_place=r.get("FIPS_PLACE"), county=title(r.get("COUNTY_AREA_NAME")), city=title(r.get("CITY")),
        population=pop, population_year=r.get("POPULATION_YEAR"), enrollment=r.get("ENROLLMENT"), enrollment_year=r.get("ENROLLMENT_YEAR"),
        county_population=cpop, population_basis="own" if pop is not None else "county" if cpop else "none", website_url=w, website_source=src,
        **(dict(spend_status="in parent") if dep else spend(f)))
for f in sorted(pid):
    if f in used or f[2] not in "05" or f not in has: continue
    d, state, cpop = pid[f], f[2] == "0", cp.get((f[:2], f[3:6]))
    add(census_gid=("state:" if state else "fin:") + f, census_pid6=f[6:], census_fin_id=f, name=("State of " if state else "") + title(d["name"]), state=fips2[f[:2]],
        unit_type="state" if state else "school district", unit_subtype=None if state else "education service agency",
        fips_state=f[:2], fips_county=None if state else f[3:6], county=None if state else title(d["county"]) or None,
        population=int(d["pop"]) if state and d["pop"].isdigit() else None, population_year=2000 + int(d["py"]) if state and d["py"].isdigit() else None,
        enrollment=int(d["enr"]) if not state and d["enr"].isdigit() else None, enrollment_year=2000 + int(d["ey"]) if not state and d["ey"].isdigit() else None,
        county_population=None if state else cpop, population_basis="own" if state else "county" if cpop else "none", **spend(f))
with open(out, "w", encoding="utf-8") as o:
    for r in rows: o.write(json.dumps(r) + "\n")


def C(k): return dict(collections.Counter(r[k] for r in rows))


print(len(rows), C("unit_type"), C("unit_subtype"), C("spend_status"), C("website_source"), C("population_basis"), "dup", len(rows) - len({r["census_gid"] for r in rows}))
g = collections.Counter(r["website_url"] for r in rows if r["website_source"] == "dotgov")
print("dotgov sharing a url", sum(v for v in g.values() if v > 1))
print("local", sum(r["spend_total_k"] or 0 for r in rows if r["unit_type"] != "state"), "state", sum(r["spend_total_k"] or 0 for r in rows if r["unit_type"] == "state"))
print([r for r in rows if r["unit_subtype"] == "education service agency"][0])
mapped = {r["census_fin_id"] for r in rows}
print("spend by status", {s: sum(r["spend_total_k"] or 0 for r in rows if r["spend_status"] == s) for s in C("spend_status")}, "unused fin", collections.Counter(f[2] for f in has if f not in mapped))
