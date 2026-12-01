# AGT-853 | Market site scan -- reads public agency pages with plain rules: no AI, no credentials, no sign-in, no forms, no bot-check workarounds.
# usage: python -I market-site-scan.py draw <market.jsonl> <sample.jsonl>   |   scan <sample.jsonl> <results.jsonl>
# Honors robots.txt, one request per host at a time with a pause, HTML only. "Not found" means not seen on the pages read.
import sys, json, re, time, hashlib, collections, socket, ipaddress, html, urllib.request, urllib.parse, urllib.error, urllib.robotparser
from concurrent.futures import ThreadPoolExecutor, as_completed

UA = "Mozilla/5.0 (compatible; PublicPageSurvey/1.0)"
MAX_PAGES, MAX_BYTES, PAUSE, TIMEOUT = 9, 2_000_000, 1.5, 20
# slug, name, category, relation, link domains (matched on the host and its subdomains)
VENDORS = [
 ("bonfire", "Bonfire (Euna)", "bidding", "adjacent", ["bonfirehub.com", "gobonfire.com"]),
 ("opengov-procurement", "OpenGov Procurement", "bidding", "adjacent", ["procurement.opengov.com", "procurenow.com", "secure.procurenow.com"]),
 ("ionwave", "Ion Wave (Euna)", "bidding", "adjacent", ["ionwave.net"]),
 ("planetbids", "PlanetBids", "bidding", "adjacent", ["planetbids.com"]),
 ("bidnet", "BidNet Direct", "bidding", "adjacent", ["bidnetdirect.com", "bidnet.com", "mitn.info", "empirestatebidsystem.com", "rockymountainbidsystem.com"]),
 ("demandstar", "DemandStar", "bidding", "adjacent", ["demandstar.com"]),
 ("public-purchase", "Public Purchase", "bidding", "adjacent", ["publicpurchase.com"]),
 ("periscope", "Periscope / BidSync", "bidding", "adjacent", ["bidsync.com", "periscopeholdings.com", "proactisplaza.com"]),
 ("vendor-registry", "Vendor Registry", "bidding", "adjacent", ["vendorregistry.com"]),
 ("questcdn", "QuestCDN", "bidding", "adjacent", ["questcdn.com"]),
 ("bidexpress", "Bid Express", "bidding", "adjacent", ["bidexpress.com"]),
 ("civcast", "CivCast", "bidding", "adjacent", ["civcastusa.com"]),
 ("procureware", "ProcureWare", "bidding", "adjacent", ["procureware.com"]),
 ("beacon", "Beacon", "bidding", "adjacent", ["beaconbid.com"]),
 ("pennbid", "PennBid", "bidding", "adjacent", ["pennbid.net", "pennbid.procureware.com"]),
 ("bidlocker", "Bid Locker", "bidding", "adjacent", ["bidlocker.us"]),
 ("bxwa", "Builders Exchange of Washington", "bidding", "adjacent", ["bxwa.com"]),
 ("biddingo", "Biddingo", "bidding", "adjacent", ["biddingo.com"]),
 ("mercell", "Negometrix / Mercell", "bidding", "adjacent", ["negometrix.com", "mercell.com"]),
 ("ivalua", "Ivalua", "procurement suite", "competitor", ["ivalua.com", "ivalua.app"]),
 ("oracle", "Oracle Cloud", "erp", "platform", ["oraclecloud.com"]),
 ("infor", "Infor", "erp", "platform", ["inforcloudsuite.com"]),
 ("cobblestone", "CobbleStone", "procurement suite", "adjacent", ["cobblestonesystems.com", "cobblestone.software"]),
 ("jaggaer", "JAGGAER", "procurement suite", "competitor", ["jaggaer.com", "sciquest.com"]),
 ("coupa", "Coupa", "procurement suite", "competitor", ["coupahost.com", "coupa.com"]),
 ("ariba", "SAP Ariba", "procurement suite", "competitor", ["ariba.com"]),
 ("workday", "Workday", "erp", "platform", ["myworkday.com", "workday.com", "myworkdaysite.com"]),
 ("tyler-erp", "Tyler (Munis / Enterprise ERP)", "erp", "platform", ["munisselfservice.com", "tylerhost.net", "tylerportico.com"]),
 ("cgi-advantage", "CGI Advantage", "erp", "platform", ["cgi.com"]),
 ("opengov-transparency", "OpenGov Transparency", "transparency", "competitor", ["controlpanel.opengov.com", "stories.opengov.com", "opengov.com"]),
 ("cleargov", "ClearGov", "transparency", "competitor", ["cleargov.com"]),
 ("socrata", "Socrata (Tyler)", "transparency", "competitor", ["socrata.com", "budget.socrata.com", "checkbook.socrata.com"]),
 ("questica", "Questica (Euna)", "transparency", "competitor", ["questica.com"]),
 ("munetrix", "Munetrix", "transparency", "competitor", ["munetrix.com"]),
 ("balancing-act", "Balancing Act", "transparency", "adjacent", ["abalancingact.com"]),
 ("arcgis-hub", "ArcGIS Hub", "open data", "platform", ["hub.arcgis.com", "opendata.arcgis.com"]),
 ("opendatasoft", "Opendatasoft", "open data", "platform", ["opendatasoft.com"]),
 ("envisio", "Envisio", "performance", "competitor", ["envisio.com"]),
 ("clearpoint", "ClearPoint Strategy", "performance", "competitor", ["clearpointstrategy.com"]),
 ("frontline", "Frontline / Forecast5", "performance", "adjacent", ["forecast5analytics.com"]),
 ("powerbi", "Microsoft Power BI", "dashboard", "platform", ["app.powerbi.com", "app.powerbigov.us"]),
 ("tableau", "Tableau", "dashboard", "platform", ["public.tableau.com", "online.tableau.com"]),
 ("govspend", "GovSpend", "spend analytics", "competitor", ["govspend.com", "smartprocure.us"]),
 ("sievo", "Sievo", "spend analytics", "competitor", ["sievo.com"]),
 ("spendhq", "SpendHQ", "spend analytics", "competitor", ["spendhq.com"]),
]
DOM = sorted(((d, s) for s, _, _, _, ds in VENDORS for d in ds), key=lambda x: -len(x[0]))
# page kinds: link text or path decides which pages to read
KIND = {
 "purchasing": r"purchas|procure|\bcontracts? (and|&) ",
 "bids": r"\bbids?\b|\brfps?\b|solicitation|request[s]? for proposal|business opportunit|vendor opportunit|current bid",
 "finance": r"transparen|checkbook|financial report|open ?book|accounts payable|vendor payment|check regist|expenditure|\bbudget|\bfinance\b",
 "opendata": r"open data|data portal|datasets",
 "performance": r"performance (measure|report|dashboard|management)|\bkpi|key performance|scorecard|\bdashboard",
 "strategic": r"strategic plan",
 "vendor": r"\bvendors?\b|suppliers?|doing business|do business",
}
K = {k: re.compile(v, re.I) for k, v in KIND.items()}
COOPS = {"Sourcewell": r"\bsourcewell\b", "OMNIA Partners": r"\bomnia partners\b|\bU\.?S\.? communities\b", "NASPO ValuePoint": r"\bnaspo\b", "TIPS": r"\btips-usa\b|\bTIPS (cooperative|purchasing|contract)", "BuyBoard": r"\bbuyboard\b",
 "HGACBuy": r"\bhgac(buy)?\b|\bH-GAC\b", "1GPA": r"\b1gpa\b", "Choice Partners": r"\bchoice partners\b", "Equalis": r"\bequalis\b", "NCPA": r"\bncpa\b", "E&I": r"\bE&I cooperative"}


def host(u): return (urllib.parse.urlsplit(u).hostname or "").lower()
def base(h): return ".".join(h.split(".")[-3:]) if re.search(r"\.(k12|cc|co|ci|state|lib)\.[a-z]{2}\.us$|\.[a-z]{2}\.us$", h) else ".".join(h.split(".")[-2:])
def vendor(u):
    h = host(u)
    for d, s in DOM:
        if h == d or h.endswith("." + d): return s
    return None


def public(h):
    try: infos = socket.getaddrinfo(h, None)
    except Exception: return False
    return bool(infos) and all(ipaddress.ip_address(i[4][0].split("%")[0]).is_global for i in infos)


class Redir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not re.match(r"https?://", newurl, re.I) or not public(host(newurl)): return None
        return super().redirect_request(req, fp, code, msg, headers, newurl)


OP = urllib.request.build_opener(Redir)


def get(u):
    if not re.match(r"https?://", u, re.I) or not public(host(u)): return None, "no dns", u
    try:
        req = urllib.request.Request(urllib.parse.quote(u, safe=":/?&=#%~+,;@!$'()*[]"), headers={"User-Agent": UA, "Accept": "text/html"})
        with OP.open(req, timeout=TIMEOUT) as r:
            ct = r.headers.get("Content-Type", "")
            if "html" not in ct.lower(): return None, "not html", r.geturl()
            m = re.search(r"charset=([\w-]+)", ct)
            b = r.read(MAX_BYTES)
            try: t = b.decode(m.group(1) if m else "utf-8", "replace")
            except LookupError: t = b.decode("utf-8", "replace")
            return t, "ok", r.geturl()
    except urllib.error.HTTPError as e: return None, f"http {e.code}", u
    except Exception as e: return None, ("timeout" if "timed out" in str(e).lower() else "tls" if "ssl" in str(e).lower() or "certif" in str(e).lower() else "error"), u


def text(t):
    t = re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>", " ", t)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t)))


def links(t, at):
    out = []
    for m in re.finditer(r"""(?is)<a\b[^>]*?href\s*=\s*["']([^"'#]+)[^>]*>(.*?)</a>""", t):
        try: out.append((urllib.parse.urljoin(at, html.unescape(m.group(1)).strip()), text(m.group(2)).strip()[:120], "link"))
        except ValueError: pass
    for m in re.finditer(r"""(?is)<(?:iframe|script|embed)\b[^>]*?src\s*=\s*["']([^"']+)""", t):
        try: out.append((urllib.parse.urljoin(at, html.unescape(m.group(1)).strip()), "", "embed"))
        except ValueError: pass
    return out


CHALLENGE = re.compile(r"just a moment\.\.\.|cf-chl|attention required! \| cloudflare|verify you are (a )?human|_incapsula_|access denied|domain (is )?for sale|this domain", re.I)
TITLE = re.compile(r"\b((chief procurement officer)|(director of (purchasing|procurement))|((purchasing|procurement) (director|manager|agent|administrator|coordinator|officer|supervisor))|(manager of (purchasing|procurement)))\b", re.I)
ANALYST = re.compile(r"\b(procurement|purchasing|spend|contract) (data )?analyst", re.I)


def scan(a):
    r = dict(census_gid=a["census_gid"], outcome="", final_url=None, pages=[], vendors={}, found={}, coops={}, blocked=[])
    u = a["website_url"]
    rp, robots_seen = {}, {}

    def allowed(x):
        h = host(x)
        if h not in rp:
            rb = urllib.robotparser.RobotFileParser()
            try:
                if not public(h): raise OSError
                with OP.open(urllib.request.Request(f"{urllib.parse.urlsplit(x).scheme}://{h}/robots.txt", headers={"User-Agent": UA}), timeout=12) as q:
                    rb.parse(q.read(300000).decode("utf-8", "replace").splitlines())
            except urllib.error.HTTPError as e:
                rb.disallow_all = e.code in (401, 403)
                if rb.disallow_all: r["robots_refused"] = e.code
                rb.allow_all = not rb.disallow_all
            except Exception: rb.allow_all = True
            rb.modified()
            rp[h] = rb
            time.sleep(0.5)
        return rp[h].can_fetch("PublicPageSurvey", x)

    if not public(host(u)):
        h = host(u); alt = h[4:] if h.startswith("www.") else "www." + h
        if not public(alt): r["outcome"] = "no dns"; return r
        u = re.sub(re.escape(h), alt, u, count=1, flags=re.I); r["www_fixed"] = u
    if not allowed(u): r["outcome"] = "robots"; return r
    t, st, at = get(u)
    if t is None and u.lower().startswith("http://") and st in ("error", "timeout"):
        time.sleep(PAUSE); t, st, at = get("https://" + u[7:])
    if t is None: r["outcome"] = st; return r
    tx = text(t)
    if (CHALLENGE.search(t[:4000]) and len(tx) < 2500): r["outcome"] = "challenge"; return r
    home = base(host(at)); r["final_url"] = at; r["home_text"] = tx[:300]; r["home_len"] = len(tx)
    r["redirected_off_site"] = base(host(u)) != home
    if vendor(at): r["outcome"] = "vendor page"; return r
    queue, seen, done = [], {at.rstrip("/").lower()}, set()

    def note(page_url, body, kind):
        tx = text(body)
        r["pages"].append(dict(url=page_url, kind=kind, len=len(tx)))
        for x, label, how in links(body, page_url):
            if not re.match(r"https?://", x, re.I): continue
            v = vendor(x)
            if v and v not in r["vendors"]: r["vendors"][v] = dict(url=x[:400], found_on=page_url, how=how, label=label)
            same = base(host(x)) == home
            for k, rx in K.items():
                if rx.search(label) or rx.search(urllib.parse.unquote(urllib.parse.urlsplit(x).path).replace("-", " ").replace("_", " ")):
                    strong = bool(rx.search(label))
                    f = r["found"].setdefault(k, [])
                    if len(f) < 6 and all(y["url"] != x for y in f): f.append(dict(url=x[:400], label=label, on=page_url))
                    key = x.split("#")[0].rstrip("/").lower()
                    if how == "link" and same and key not in seen and not re.search(r"\.(pdf|docx?|xlsx?|zip|jpe?g|png|ics)(\?|$)", x, re.I):
                        seen.add(key); queue.append((0 if strong else 1, {"purchasing": 0, "bids": 1, "finance": 2, "opendata": 3, "performance": 4, "strategic": 5, "vendor": 2}[k], x, k))
        low = tx
        for c, rx in COOPS.items():
            m = re.search(rx, low, re.I)
            if m and kind in ("purchasing", "bids", "vendor") and c not in r["coops"]: r["coops"][c] = page_url
        sig = r.setdefault("sig", {})
        def put(k, m):
            if m and k not in sig: sig[k] = dict(url=page_url, quote=low[max(0, m.start() - 50):m.end() + 70].strip())
        if kind in ("purchasing", "bids", "vendor"):
            put("nigp", re.search(r"\bNIGP\b", low))
            put("nigp_code", re.search(r"\bNIGP (commodity|code)|commodity code[s]? \(NIGP|NIGP[^.]{0,40}\bcodes?\b", low, re.I))
            put("lead_title", TITLE.search(low)); put("analyst", ANALYST.search(low))
            put("office", re.search(r"\b((purchasing|procurement)( services)? (division|department|office|bureau|section)|(division|department|office|bureau) of (purchasing|procurement)|centraliz\w+ (purchasing|procurement))\b", low, re.I))
        put("aep", re.search(r"achievement of excellence in procurement", low, re.I))
        put("accred", re.search(r"outstanding agency accreditation|\bQPPD\b|quality public procurement department", low, re.I))
        put("checkbook", re.search(r"\bcheckbook\b|check regist(er|ry)|vendor payments?|accounts payable (report|list)|open (book|checkbook)|warrant (list|register)", low, re.I))
        put("kpi", re.search(r"performance measures?|key performance indicator|performance dashboard|\bKPIs?\b|performance scorecard", low, re.I))
        put("strategic", re.search(r"strategic plan", low, re.I))
        put("ai_policy", re.search(r"(artificial intelligence|generative ai|\bAI\b)[^.]{0,30}polic(y|ies)", low))
        put("erp_rfp", re.search(r"(rfp|rfq|request for proposals?)[^.]{0,80}\b(ERP|enterprise resource planning|e-?procurement)\b", low, re.I))

    note(at, t, "home")
    root = "{0.scheme}://{0.netloc}".format(urllib.parse.urlsplit(at))
    for k, paths in (("bids", ["/bids.aspx", "/bids"]), ("purchasing", ["/purchasing", "/procurement"])):
        if k not in r["found"]: queue += [(2, 9, root + x, k) for x in paths if (root + x).lower() not in seen]
    while queue and len(r["pages"]) < MAX_PAGES:
        n = collections.Counter(p["kind"] for p in r["pages"])
        queue = [q for q in queue if n[q[3]] < 2]
        if not queue: break
        queue.sort(key=lambda q: (n[q[3]], q[0], q[1]))
        _, _, x, k = queue.pop(0)
        if not allowed(x): r["blocked"].append(x); continue
        time.sleep(PAUSE)
        b, st, fin = get(x)
        if b is None: r["blocked"].append(f"{st} {x}"[:200]); done.add(x);
        elif base(host(fin)) != home: r["blocked"].append("off site " + fin[:150])
        elif fin.rstrip("/").lower() == at.rstrip("/").lower() or re.search(r"page not found|404 error|page (you|cannot)[^.]{0,30}found", text(b)[:3000], re.I): r["blocked"].append("soft 404 " + x[:150])
        else: note(fin, b, k)
        if len(r["blocked"]) > 8: break
    for k in r["found"]: r["found"][k] = r["found"][k][:6]
    r["outcome"] = "read" if len(r["pages"]) > 1 else "home only"
    return r


def seg(r):
    s, t = r["spend_total_k"], r["unit_type"]
    if t in ("state", "special district") or s is None or s < 1000: return None
    return "A" if 10000 <= s <= 500000 else "B"


if sys.argv[1] == "draw":
    rows = [json.loads(x) for x in open(sys.argv[2], encoding="utf-8")]
    g = collections.defaultdict(list)
    for r in rows:
        s = seg(r)
        if s and r["website_url"]:
            band = "L" if r["spend_total_k"] > (50000 if s == "A" else 500000) else "S"
            g[(s, r["unit_type"], band)].append(r)
    for k in g: g[k].sort(key=lambda r: hashlib.md5(("pilot-1201" + r["census_gid"]).encode()).hexdigest())
    pick, i = [], 0
    while len(pick) < 200:
        for k in sorted(g):
            if i < len(g[k]) and len(pick) < 200: pick.append({**{f: g[k][i][f] for f in ("census_gid", "name", "state", "unit_type", "county", "website_url", "spend_total_k", "population")}, "segment": k[0], "band": k[2], "stratum_size": len(g[k])})
        i += 1
    open(sys.argv[3], "w", encoding="utf-8").write("".join(json.dumps(p) + "\n" for p in pick))
    print(len(pick), {str(k): len(v) for k, v in g.items()}, collections.Counter((p["segment"], p["unit_type"], p["band"]) for p in pick))
elif sys.argv[1] == "vendors":
    print(json.dumps([dict(slug=s, name=n, category=c, relation=r, domains=d) for s, n, c, r, d in VENDORS]))
else:
    A = [json.loads(x) for x in open(sys.argv[2], encoding="utf-8")]
    n = collections.Counter()
    with open(sys.argv[3], "w", encoding="utf-8") as o, ThreadPoolExecutor(12) as ex:
        fs = {ex.submit(scan, a): a for a in A}
        for f in as_completed(fs):
            try: r = f.result()
            except Exception as e: r = dict(census_gid=fs[f]["census_gid"], outcome="script error", error=repr(e)[:200])
            n[r["outcome"]] += 1; o.write(json.dumps(r) + "\n"); o.flush()
    print(dict(n))
