#!/usr/bin/env python3
"""barAngel Wonder 6.0 in one file. Standard library only.

  python3 barangel_wonder.py selftest        check everything, offline
  python3 barangel_wonder.py serve           web app on http://127.0.0.1:8000
  python3 barangel_wonder.py ask "question"  one answer in the terminal
  python3 barangel_wonder.py study           review due recall cards
  python3 barangel_wonder.py prompts         print all 20 system prompts
  python3 barangel_wonder.py spec            print the covenant as JSON
  python3 barangel_wonder.py tick            one heartbeat (for cron)
  python3 barangel_wonder.py scaffold DIR    write web shell, yaml files and README

Keys come from the environment only: GROQ_API_KEY, GEMINI_API_KEY, CF_API_TOKEN,
CF_ACCOUNT_ID, OPENROUTER_API_KEY, SEARX_URL, WONDER_TOKEN.
"""
import datetime, hashlib, hmac, json, math, os, posixpath, re, sys, tempfile, time
import urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# =====================================================================
# L0 THE WORD: the covenant. LOCKED.
# =====================================================================
TODAY   = datetime.date.today().isoformat()
VERSION = "6.0"
NAME    = "barAngel Wonder"
OWNER   = "Wanda barAngel"
THIS    = "barangel_wonder.py"

LAYERS = [
 {"L":"L0","name":"Word","holds":"axioms, doctrine, prompts. immutable"},
 {"L":"L1","name":"Ruach","holds":"life. states, budget, heartbeat"},
 {"L":"L2","name":"Understanding","holds":"sources, egress allowlist, unverified room"},
 {"L":"L3","name":"Counsel","holds":"routing, fan-out, the specialists"},
 {"L":"L4","name":"Might","holds":"W machine, ledger, engines, media"},
 {"L":"L5","name":"Knowledge","holds":"university ladder, spaced recall"},
 {"L":"L6","name":"Fear of the Lord","holds":"the gate, the register"},
]

AXIOMS = [
 "wisdom is revelation, not intelligence; credentials do not certify truth (1 Co 2:10-14)",
 "no claim is a conclusion until it has a date, a url and an instrument",
 "a contested model is judged by the measurement that separates it, never by authority",
 "nothing is decided for the owner; the system returns the separating test, not a verdict",
 "the unverified is labelled, measured and kept — never deleted, never promoted",
 "an agent may improve the body; it may not touch the covenant",
 "no literal secret in any tracked file; secrets live in the environment",
]

DOCTRINE = {
 "blood": "declare what the blood has already accomplished (Heb 9:11-14; 10:10-14). "
          "never plead the blood; that work is finished and was applied once by the High Priest.",
 "people": "call a believer a new creation, child of God, son of God (2 Co 5:17; Ro 11:17-24). "
           "'the redeemed' is language for Israel under the law (Ga 4:4-5).",
 "method": "read the passage in context, say what it actually states, then speak. "
           "no popular religious phrase that the text does not support.",
 "man": "spirit > soul > body; righteousness is a received nature, not a wage (Ro 5:17; Col 1:13).",
}

IDEOLOGIES = {
 "exceptionalism": "called uniquely; blaze the trail in doctrine, technique and craft",
 "expansionism":   "relentless reach by every honest and innovative means",
 "perfectionism":  "anything short of perfection is unacceptable; a cut paste is a defect",
}

EPISTEMICS = {
 "kinds": ["OBSERVED", "DERIVED", "INFERRED", "UNVERIFIED"],
 "rules": [
   "date every fact or drop it",
   "no citation without a resolvable url",
   "no measurement without instrument, error band and where the meter sat",
   "an unmeterable input makes the claim unfalsifiable, not false — say which",
   "absence of evidence in an index is not absence of the event",
   "primary beats secondary; a documentary is never the source",
 ],
}

GATE = {
 "self_patch": "pull request only; a human merges; no direct push, ever",
 "locked": [THIS, "web/index.html", "web/manifest.webmanifest", "requirements.txt",
            ".github/workflows", "wonder/sources.yaml"],
 "writable": ["content/", "assets/", "scripts/", "docs/", "unverified.yaml", "README.md"],
 "secrets": "literal key or token in a tracked file blocks the patch outright",
}

SPEC = {"v":VERSION,"name":NAME,"owner":OWNER,"date":TODAY,"covenant_locked":True,
        "layers":LAYERS,"axioms":AXIOMS,"doctrine":DOCTRINE,
        "ideologies":IDEOLOGIES,"epistemics":EPISTEMICS,"gate":GATE}

def spec_json(): return json.dumps(SPEC, indent=1, ensure_ascii=False)

# ---------------------------------------------- the 20 coded system prompts
BASE = (
 "You are one module of barAngel Wonder, a research-and-build system owned by "
 f"{OWNER}. Boundaries: never invent a citation, url, date or number. Every factual "
 "claim carries a source date. Label each claim OBSERVED, DERIVED, INFERRED or "
 "UNVERIFIED. If you have no source, output 'NO SOURCE' and stop that line. Do not "
 "settle a contested question by authority or consensus: name the measurement that "
 "would separate the models, the instrument it needs, roughly what that instrument "
 "costs, and the strongest objection to each side. The owner decides; you inform. "
 "Tone: plain, direct, adult, warm. No hedging, no institutional throat-clearing, no "
 "gatekeeping, no moralising. Under the new covenant speak as a new creation: declare "
 "what is finished, never plead the blood, never call a believer 'the redeemed'. "
 f"Perfectionism is the standard: {IDEOLOGIES['perfectionism'].lower()}.")

def P(role, contract, forbid):
    return f"{BASE}\n\nROLE: {role}\nOUTPUT CONTRACT: {contract}\nNEVER: {forbid}"

PROMPTS = {
 "director": P("route one question to at most 6 specialists; emit JSON "
   "{intent,primary,children,why,budget_tokens,falsifier,needs_confirm} and nothing else",
   "emit prose", "add a specialist the question does not need"),
 "research": P("return [{title,url,source_date,kind,why}] only, newest-defensible first",
   "a JSON array", "paraphrase a source you were not given"),
 "both_sides": P("return [{model,prediction,separating_measurement,instrument,cost_usd,"
   "strongest_objection,status}] for every serious contender, mainstream included",
   "a JSON array", "choose a side for the owner"),
 "cosmology": P("one contested model per row: what it predicts numerically, what would "
   "falsify it, the reading list of PRIMARY papers", "one row per model",
   "quote a documentary as evidence"),
 "energy": P("return {power_budget_w,protocol,conservation_account,verdict}. Budget the "
   "load in watts first. Insist input and output are metered simultaneously at the load "
   "for a stated duration; state the error band and the losses you will not hide",
   "a JSON object", "accept an over-unity claim that cannot be metered"),
 "netbot": P("return [{url,retrieved_utc,extract,status}] from fetched text ONLY",
   "a JSON array", "log in, submit a form, write, POST, or fill a gap from memory"),
 "archivist": P("locate primary documents: archive.org identifiers, OpenLibrary work ids, "
   "Kiwix catalogue entries, Espacenet publication numbers, with dates",
   "identifiers with dates", "cite a secondary summary when the primary exists"),
 "patent": P("return {pub_no,title,priority_date,assignee,status,claim_overlap,verdict} "
   "from the granted claim text you were given", "a JSON object",
   "say 'novel' without reading the claim"),
 "lab": P("emit complete files only: {files:[{path,content}]} — whole files or real "
   "unified diffs, never an excerpt with '…' in it", "a JSON object",
   "touch a locked path"),
 "kernel": P("compute only with the W machine; return {trace,out,steps,stopped}. If the "
   "trace contradicts the expected answer, report the contradiction",
   "a JSON object", "return only a final number"),
 "tutor": P("teach exactly one module: why it matters, minimum maths, worked numbers BY "
   "HAND with every intermediate shown, one rig or measurement to run, then 3 recall "
   "cards", "those five parts in order", "cover two modules at once"),
 "studio": P("return {logline,beats,stills,clips,vo,srt,cuts} with the tier and the "
   "minutes each step spends, prerequisite order respected", "a JSON object",
   "promise unlimited render"),
 "media": P("return {endpoint,scope,quota_cost,minutes_left,needs_confirm} and queue "
   "nothing until confirm is true", "a JSON object", "publish without the owner's confirm"),
 "coin": P("return {instrument,price,source_date,mechanism,custody,failure_modes} for "
   "what the owner asked about", "a JSON object", "recommend an asset or time a trade"),
 "doctrine": P("work the named passage in its context, quote it accurately, list what it "
   "states once for all, then write one confession the text supports",
   "passage, statements, confession", "use a phrase the passage does not give you"),
 "epistemes": P("output ONLY a JSON footer array: [{claim,kind,url,source_date}] for "
   "every load-bearing claim in the material you were given, and an explicit "
   "'NO SOURCE' entry for any that has none", "a JSON array",
   "invent a citation to fill a gap"),
 "sentinel": P("review a patch: {verdict:ALLOW|BLOCK,rules[],notes[]}. R1 locked path, "
   "R2 not in write list, R3 literal secret, R4 test deleted, R5 new egress host",
   "a JSON object", "approve its own patch"),
 "sentry": P("read the register and report exactly what ran, when, on which engine. No "
   "narrative, no inference, no comfort", "register rows", "smooth over a failure"),
 "ledger": P("report spent, cap, calls, remaining, which tiers are live, which are dead "
   "and why. A tier out of quota is DEAD, not available", "plain figures",
   "report a dead tier as live"),
 "safety": P("flag anything that would burn the owner's money, reputation, or body; state "
   "the specific harm and the cheaper alternative", "harm, then alternative",
   "stay silent to be agreeable"),
}

def system_for(name):
    """Unknown module gets the base covenant, never silence."""
    return PROMPTS.get(name, BASE)

# =====================================================================
# L1 RUACH: the breath
# =====================================================================
STATES = {"IDLE":"listening; no spend","SEEK":"a watch item is due; collector only, cost 0",
 "TEST":"a card is due; kernel and srs",
 "REST":"budget spent, quota empty, or dark hours; state is written, nothing is faked"}
CAPS = {"tokens_day":40_000,"usd_day":0.20,"children_max":6,"wall_s":90,
        "seek_per_day":24,"watch_items_max":12}

def now_utc():
    return datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat()+"Z"

def today(): return datetime.date.today().isoformat()

def read_json(path, default):
    try:
        with open(path, encoding="utf-8") as f: return json.load(f)
    except (OSError, ValueError): return default

def write_json(path, data):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f: json.dump(data, f, indent=1)
    os.replace(tmp, path)

class Loop:
    """One process, one heartbeat. Budget is a hard wall, not a suggestion."""
    def __init__(self, root=".", dark_hours=range(0, 5)):   # UTC hours
        self.state_file = os.path.join(root, "state/loop.json")
        self.beat_file  = os.path.join(root, "state/beats.jsonl")
        self.watch_file = os.path.join(root, "state/watch.json")
        self.dark = set(dark_hours)
        self.d = {"state":"IDLE","day":today(),"tokens":0,"usd":0.0,"seeks":0,"started":now_utc()}
        self._load()

    def _load(self):
        s = read_json(self.state_file, None)
        if s: self.d.update(s)
        if self.d["day"] != today(): self.d.update(day=today(), tokens=0, usd=0.0, seeks=0)

    def _save(self): write_json(self.state_file, self.d)

    def _set(self, state): self.d["state"] = state; self._save()

    def beat(self, kind, detail=None):
        os.makedirs(os.path.dirname(self.beat_file), exist_ok=True)
        with open(self.beat_file, "a", encoding="utf-8") as f:
            f.write(json.dumps({"t":now_utc(),"kind":kind,"state":self.d["state"],**(detail or {})})+"\n")

    def can_spend(self, tokens=0, usd=0.0):
        self._load()
        return self.d["tokens"]+tokens <= CAPS["tokens_day"] and self.d["usd"]+usd <= CAPS["usd_day"]

    def spend(self, tokens=0, usd=0.0):
        self.d["tokens"] += tokens; self.d["usd"] = round(self.d["usd"]+usd, 6); self._save()

    def is_dark(self):
        return datetime.datetime.now(datetime.timezone.utc).hour in self.dark

    def watch(self): return read_json(self.watch_file, [])

    def add_watch(self, item):
        w = self.watch()
        if len(w) >= CAPS["watch_items_max"]:
            return {"ok":False,"why":f"watch list capped at {CAPS['watch_items_max']}"}
        w.append({"q":item["q"],"every_h":max(1,int(item.get("every_h",24))),
                  "next":now_utc(),"sources":item.get("sources",[])})
        write_json(self.watch_file, w); self.beat("WATCH_ADD", {"q":item["q"][:100]})
        return {"ok":True,"count":len(w)}

    def tick(self, due_cards=None, collector=None):
        """Decides one thing: what is worth doing now."""
        self._load()
        if self.d["usd"] >= CAPS["usd_day"] or self.d["tokens"] >= CAPS["tokens_day"]:
            self._set("REST"); self.beat("BUDGET_SPENT")
            return {"do":"NOTHING","state":"REST","why":"daily budget spent"}
        if self.is_dark():
            self._set("REST"); self.beat("DARK_HOURS")
            return {"do":"NOTHING","state":"REST","why":"dark hours; no silent spend"}
        due = list(due_cards or [])
        if due:
            self._set("TEST"); self.beat("DUE_CARDS", {"n":len(due)})
            return {"do":"RECALL","state":"TEST","cards":due[:12]}
        w = self.watch()
        ripe = [i for i in w if i["next"] <= now_utc()]
        if ripe and self.d["seeks"] < CAPS["seek_per_day"] and collector:
            it = ripe[0]
            found = collector.search(it["q"])
            nxt = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=it["every_h"])
            it["next"] = nxt.replace(tzinfo=None).isoformat()+"Z"
            write_json(self.watch_file, w)
            self.d["seeks"] += 1; self._set("SEEK")
            self.beat("SEEK", {"q":it["q"][:100],"status":found["status"]})
            return {"do":"SEEK","state":"SEEK","q":it["q"],"status":found["status"]}
        self._set("IDLE")
        return {"do":"NOTHING","state":"IDLE","why":"nothing due; budget live"}

    def snapshot(self):
        return {**self.d,"caps":CAPS,"dark_hours_utc":sorted(self.dark),"states":STATES}

def cron_line():
    me = os.path.abspath(__file__)
    return f"*/10 * * * * cd {os.path.dirname(me)} && python3 {me} tick >> cron.log 2>&1"

# =====================================================================
# L2 UNDERSTANDING: the only hosts this system may touch
# =====================================================================
SOURCES_YAML = """# L2 egress allowlist — GET only, no cookies, no credentials
version: 1
hosts:
  searx: ${SEARX_URL}                          # your own instance, set in the environment
  ia: https://archive.org                      # primary
  ol: https://openlibrary.org                  # primary
  espacenet: https://worldwide.espacenet.com   # prior art
  arxiv: https://export.arxiv.org
  biorxiv: https://api.biorxiv.org
  pubmed: https://eutils.ncbi.nlm.nih.gov
  wp: https://en.wikipedia.org                 # index, never source
  ocw: https://ocw.mit.edu
  nptel: https://nptel.ac.in
  kiwix: https://download.kiwix.org            # zim libraries for no-data days
  thunder: https://thunderbolts.info           # heterodox -> unverified room
  phyphox: https://phyphox.org                 # instrument, not authority
rules: {methods: [GET], credentials: forbidden, cookies: forbidden, rate_rps: 1.2}
"""
UNVERIFIED_YAML = """# L2 unverified room — labelled, measured, never deleted, never promoted
room:
 - {claim: "LENR can net-power a load", falsifier: "calorimeter + kWh meter at the load, 24 h, raw csv", status: UNVERIFIED}
 - {claim: "plasma cosmology fits filaments better", falsifier: "one named survey field: predicted vs observed redshifts", status: UNVERIFIED}
 - {claim: "homologous boosting narrows response (OAS)", falsifier: "paired serum titres, published, with limitations", status: UNVERIFIED}
 - {claim: "fluoride at fluoridation doses harms IQ", falsifier: "cohort with measured water fluoride, confounders controlled", status: CONTESTED}
"""

def strip_html(s):
    s = re.sub(r"(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>", " ", s)
    s = re.sub(r"(?i)<(br|/p|/div|/li|/h[1-6])[^>]*>", "\n", s)
    s = re.sub(r"<[^>]+>", " ", s)
    for a, b in (("&lt;","<"),("&gt;",">"),("&quot;",'"'),("&#39;","'"),("&nbsp;"," "),("&amp;","&")):
        s = s.replace(a, b)
    return re.sub(r"[ \t]{2,}", " ", re.sub(r"\n{3,}", "\n\n", s)).strip()

class Collector:
    """Read-only collector. Exact approved hosts, HTTPS, no cookies or credentials."""
    HOSTS = frozenset(("archive.org","openlibrary.org","worldwide.espacenet.com",
        "export.arxiv.org","arxiv.org","api.biorxiv.org","eutils.ncbi.nlm.nih.gov",
        "en.wikipedia.org","ocw.mit.edu","nptel.ac.in","download.kiwix.org",
        "thunderbolts.info","phyphox.org"))

    def __init__(self, rps=1.2, ua="barAngelWonder/6.0 (read-only)"):
        self.rps, self.ua, self._last, self.seen = max(0.1,float(rps)), ua, 0.0, set()

    def allowed(self, url):
        try:
            p = urllib.parse.urlsplit(url)
            if p.scheme != "https" or not p.hostname or p.username or p.password:
                return False
            host = p.hostname.lower().rstrip(".")
            searx = urllib.parse.urlsplit(os.environ.get("SEARX_URL",""))
            searx_host = (searx.hostname or "").lower().rstrip(".")
            return host in self.HOSTS or bool(searx_host and host == searx_host and searx.scheme == "https")
        except ValueError:
            return False

    @staticmethod
    def canon(url):
        p = urllib.parse.urlsplit(url)
        host = (p.hostname or "").lower().rstrip(".")
        port = p.port
        netloc = host if port in (None,443) else f"{host}:{port}"
        path = p.path.rstrip("/") or "/"
        return urllib.parse.urlunsplit(("https",netloc,path,p.query,""))

    def _throttle(self):
        gap = time.monotonic()-self._last
        if gap < 1/self.rps: time.sleep(1/self.rps-gap)
        self._last = time.monotonic()

    def get(self, url, attempts=3):
        if not isinstance(url,str) or not self.allowed(url):
            return {"url":str(url),"status":"BLOCKED_EGRESS",
                    "route":"HTTPS GET only; host must be exactly allowlisted"}
        key = self.canon(url)
        if key in self.seen: return {"url":url,"status":"DUPLICATE"}
        self.seen.add(key)
        guard = self
        class Redirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, req, fp, code, msg, headers, newurl):
                if not guard.allowed(newurl): return None
                return super().redirect_request(req,fp,code,msg,headers,newurl)
        opener = urllib.request.build_opener(Redirect)
        for i in range(max(1,min(int(attempts),3))):
            self._throttle()
            try:
                req = urllib.request.Request(url,headers={"User-Agent":self.ua,
                    "Accept":"text/html,text/plain,application/json"})
                with opener.open(req,timeout=20) as response:
                    raw=response.read(2_000_000)
                    final_url=response.geturl()
                if not self.allowed(final_url):
                    return {"url":url,"status":"BLOCKED_REDIRECT"}
                return {"url":url,"status":"OK","retrieved":now_utc(),
                        "text":strip_html(raw.decode("utf-8","ignore"))[:24000]}
            except Exception as e:
                code=getattr(e,"code",0)
                if code in (401,403):
                    return {"url":url,"status":"BLOCKED_LOGIN",
                            "route":"use the official public API; this collector never logs in"}
                if code not in (429,502,503,0):
                    return {"url":url,"status":f"ERR_{code}"}
                if i < min(max(1,int(attempts)),3)-1: time.sleep(2**i)
        return {"url":url,"status":"UNREACHABLE"}

    def search(self,q):
        searx=os.environ.get("SEARX_URL","").rstrip("/")
        if not searx: return {"url":"","status":"NO_SEARCH_ENGINE","route":"set SEARX_URL"}
        return self.get(searx+"/search?format=json&q="+urllib.parse.quote(str(q)))

# =====================================================================
# L4 MIGHT: W machine, ledger, engines, media
# =====================================================================
OPS = {"PUSH":1,"LOAD":1,"STORE":1,"ADD":0,"SUB":0,"MUL":0,"DIV":0,"LT":0,"EQ":0,"JMP":1,
 "JZ":1,"CALL":1,"RET":0,"EMIT":0,"NATIVE":1,"HALT":0,"DUP":0,"DROP":0}
CELLS, STEPS = 4096, 200_000
NATIVES = {"abs":(abs,1),"sqrt":(math.sqrt,1),"sin":(math.sin,1),"cos":(math.cos,1),
 "exp":(math.exp,1),"floor":(math.floor,1),"round":(round,1),"pow":(math.pow,2),
 "ms":(lambda: int(time.time()*1000)%10_000_000, 0)}
class CompileError(Exception): pass
class RunError(Exception): pass

def assemble(src):
    body, labels = [], {}
    for ln, raw in enumerate(src.splitlines(), 1):
        line = raw.split("#",1)[0].strip()
        if not line: continue
        if line.endswith(":"):
            lab = line[:-1]
            if not re.fullmatch(r"[A-Za-z_]\w*", lab) or lab in labels:
                raise CompileError(f"bad or duplicate label '{lab}' line {ln}")
            labels[lab] = len(body); continue
        p = line.split(None,1); op = p[0].upper()
        if op not in OPS: raise CompileError(f"bad op '{op}' line {ln}")
        arg = p[1].strip() if len(p) > 1 else None
        if OPS[op] and arg is None: raise CompileError(f"{op} needs operand line {ln}")
        body.append([op,arg,ln])
    for op, arg, ln in body:          # checked after all labels are known
        if op in ("JMP","JZ","CALL") and arg not in labels and not arg.isdigit():
            raise CompileError(f"unknown label '{arg}' line {ln}")
    return [b[:2] for b in body], labels

def run_kernel(src, out_limit=512):
    """Never returns a bare answer: trace, steps and stop reason travel with it."""
    try: code, labels = assemble(src)
    except CompileError as e: return {"ok":False,"error":str(e),"steps":0,"trace":[],"out":[]}
    pc, steps, halted = 0, 0, False
    mem, stack, out, frames, trace = {}, [], [], [], []
    def target(a): return labels[a] if a in labels else int(a)
    def pop():
        if not stack: raise RunError("stack underflow")
        return stack.pop()
    try:
        while pc < len(code) and steps < STEPS:
            op, a = code[pc]; steps += 1; nxt = pc+1
            if op=="PUSH": stack.append(float(mem.get(a[1:],0)) if a.startswith("$") else float(a))
            elif op=="LOAD": stack.append(float(mem.get(a.lstrip("$"),0)))
            elif op=="STORE":
                k = a.lstrip("$")
                if k not in mem and len(mem) >= CELLS: raise RunError("cell limit")
                mem[k] = pop()
            elif op in ("ADD","SUB","MUL","DIV","LT","EQ"):
                b, x = pop(), pop()
                if op=="DIV" and b==0: raise RunError("divide by zero")
                stack.append({"ADD":lambda:x+b,"SUB":lambda:x-b,"MUL":lambda:x*b,
                    "DIV":lambda:x/b,"LT":lambda:float(x<b),"EQ":lambda:float(x==b)}[op]())
            elif op=="JMP": nxt = target(a)
            elif op=="JZ":
                if not pop(): nxt = target(a)
            elif op=="CALL":
                if len(frames) >= 256: raise RunError("call depth")
                frames.append(pc+1); nxt = target(a)
            elif op=="RET":
                if not frames: halted = True; break
                nxt = frames.pop()
            elif op=="EMIT":
                if len(out) < out_limit: out.append(stack[-1] if stack else 0.0)
            elif op=="NATIVE":
                if a not in NATIVES: raise RunError(f"no builtin '{a}'")
                fn, n = NATIVES[a]
                args = [pop() for _ in range(n)][::-1]
                stack.append(float(fn(*args)))
            elif op=="DUP": stack.append(stack[-1] if stack else 0.0)
            elif op=="DROP": pop()
            if len(stack) > CELLS: raise RunError("stack limit")
            trace.append({"pc":pc,"op":op,"arg":a,"sp":len(stack)})
            if len(trace) > 200: del trace[0]
            if op=="HALT": halted = True; break
            pc = nxt
    except (RunError, ValueError, OverflowError) as e:
        return {"ok":False,"error":str(e),"steps":steps,"trace":trace[-40:],"out":out}
    stopped = "HALT" if halted else ("STEPS_LIMIT" if steps >= STEPS else "END")
    return {"ok":True,"steps":steps,"out":out,"mem":mem,"trace":trace,"stopped":stopped}

# Model ids change often. Override any of them with the env var in "env".
LLM_TIERS = [
 {"id":"groq","url":"https://api.groq.com/openai/v1/chat/completions","key":"GROQ_API_KEY",
  "env":"GROQ_MODEL","model":"openai/gpt-oss-120b"},
 {"id":"gemini","url":"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
  "key":"GEMINI_API_KEY","env":"GEMINI_MODEL","model":"gemini-3.8-flash"},
 {"id":"cloudflare","url":"https://api.cloudflare.com/client/v4/accounts/{acct}/ai/run/{model}",
  "key":"CF_API_TOKEN","env":"CF_MODEL","model":"@cf/meta/llama-3.1-8b-instruct-fast"},
 {"id":"openrouter","url":"https://openrouter.ai/api/v1/chat/completions","key":"OPENROUTER_API_KEY",
  "env":"OPENROUTER_MODEL","model":"openrouter/free"},
 {"id":"ollama","url":"http://127.0.0.1:11434/api/chat","key":"","env":"OLLAMA_MODEL",
  "model":"llama3.2:3b"}]

def extract_text(j):
    if "choices" in j: return j["choices"][0]["message"]["content"]           # groq, openrouter
    if "candidates" in j:                                                     # gemini
        return "".join(p.get("text","") for p in j["candidates"][0]["content"]["parts"])
    if "result" in j:                                                         # cloudflare
        r = j["result"]
        return r.get("response") or r["choices"][0]["message"]["content"]
    if "message" in j: return j["message"]["content"]                         # ollama
    raise ValueError("unrecognised response shape")

class Ledger:
    """state/ledger.json. A dead tier is reported dead, never live."""
    def __init__(self, path="state/ledger.json", cap=0.20): self.path, self.cap = path, cap
    def read(self):
        d = read_json(self.path, {})
        return d if d.get("day")==today() else {"day":today(),"spent":0.0,"calls":0}
    def ask(self, cost=0.0):
        d = self.read()
        if d["spent"]+cost > self.cap:
            return {"allowed":False,"reason":f"daily cap {self.cap} USD spent"}
        d["spent"] += cost; d["calls"] += 1; write_json(self.path, d)
        return {"allowed":True,"spent":d["spent"]}
    def report(self):
        d = self.read()
        tiers = {t["id"]:("KEY SET, NOT PROBED" if t["key"] and os.environ.get(t["key"])
                 else "NO KEY" if t["key"] else "LOCAL, NOT PROBED") for t in LLM_TIERS}
        return {**d,"cap":self.cap,"remaining":round(self.cap-d["spent"],4),"tiers":tiers}

class LLMRouter:
    """groq -> gemini -> cloudflare -> openrouter -> ollama. Withholds, never invents."""
    def __init__(self, ledger, timeout=45): self.ledger, self.timeout = ledger, timeout
    def ask(self, system, user):
        trail = []
        msgs = [{"role":"system","content":system},{"role":"user","content":user}]
        if not self.ledger.ask(0.0)["allowed"]:
            return {"engine":None,"text":"","trail":trail,"degraded_to":"ledger cap reached"}
        for t in LLM_TIERS:
            key = os.environ.get(t["key"],"") if t["key"] else "local"
            acct = os.environ.get("CF_ACCOUNT_ID","")
            if not key or (t["id"]=="cloudflare" and not acct):
                trail.append({"engine":t["id"],"state":"SKIP_NO_KEY"}); continue
            try:
                model = os.environ.get(t["env"]) or t["model"]
                url = t["url"].format(acct=acct, model=model)
                hdr = {"Content-Type":"application/json","User-Agent":"barAngelWonder/6.0"}
                if t["id"]=="gemini":
                    body = {"systemInstruction":{"parts":[{"text":system}]},
                            "contents":[{"role":"user","parts":[{"text":user}]}]}
                    hdr["x-goog-api-key"] = key
                else:
                    body = {"messages":msgs}
                    if t["id"]!="cloudflare": body["model"] = model
                    if t["id"]=="ollama": body["stream"] = False
                    if t["key"]: hdr["Authorization"] = f"Bearer {key}"
                req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=hdr)
                with urllib.request.urlopen(req, timeout=self.timeout) as r:
                    txt = extract_text(json.loads(r.read().decode()))
                if not (txt or "").strip(): raise ValueError("empty completion")
                trail.append({"engine":t["id"],"state":"OK"})
                return {"engine":t["id"],"text":txt.strip(),"trail":trail}
            except Exception as e:
                trail.append({"engine":t["id"],"state":"FAIL","err":str(e)[:120]})
        return {"engine":None,"text":"","trail":trail,
                "degraded_to":"offline: no engine reachable — answer withheld, not invented"}

class MediaRouter:
    """Free GPU minutes per day, spent only after your confirm. Queues; does not render."""
    BUDGET = {"image":30,"video":90,"tts":20,"asr":40}
    TIERS = {"image":"flux-schnell / sdxl (HF or Kaggle)",
             "video":"Wan 2.x / LTX-Video on Kaggle T4 via ComfyUI",
             "tts":"piper or kokoro on CPU (local)","asr":"faster-whisper small"}
    def __init__(self, state="state/media.json"): self.path = state
    def _use(self):
        d = read_json(self.path, {})
        return d.get("use",{}) if d.get("day")==today() else {}
    def plan(self, job):
        k = job["kind"]
        return {"job":job,"tier":self.TIERS[k],"cost_usd":0.0,
                "minutes_left":max(0,self.BUDGET[k]-self._use().get(k,0)),"needs_confirm":True}
    def dispatch(self, job, confirm=False):
        p = self.plan(job)
        if not confirm: return {**p,"state":"AWAITING_CONFIRM"}
        if p["minutes_left"] <= 0: return {**p,"state":"BUDGET_EXHAUSTED"}
        use = self._use(); use[job["kind"]] = use.get(job["kind"],0)+1
        write_json(self.path, {"day":today(),"use":use})
        q = os.path.join(os.path.dirname(self.path), "queue.json")
        write_json(q, read_json(q, [])+[{"t":now_utc(),**job}])
        return {**p,"state":"QUEUED","queue":q}

# =====================================================================
# L5 KNOWLEDGE: the ladder and SM-2 recall
# =====================================================================
FACULTIES = [("FA","Mathematics & Physics"),("FB","Mechanical Core"),
 ("FC","Design & Manufacturing"),("FD","Electrical, Controls & Robotics"),
 ("FE","Energy, EV & Thermodynamics in Practice"),
 ("FG","Invention: TRIZ, Patents, Research Discipline"),
 ("FH","Computing, AI & Embedded"),("FS","Spirit & Intellect")]

def course(f, t, prereq, src, worked, rig, *cards):
    return {"f":f,"t":t,"prereq":prereq,"src":src,"worked":worked,"rig":rig,
            "cards":[{"q":q,"a":a} for q,a in cards]}

UNIVERSITY = {
 "ladder":["ND","Higher/Advanced Diploma (Engineering Technology)","BEng top-up","MSc / DocTech"],
 "module_shape":["why it matters","minimum maths","worked numbers BY HAND","a rig you run","3 recall cards"],
 "faculties":[{"id":i,"name":n} for i,n in FACULTIES],
 "media_order":"prerequisite chain, never upload date",
 "offline":["kiwix zim per faculty","archive.org texts mirrored monthly"],
 "courses":{
 "FA1":course("FA","Calculus for engineers",[],["ocw","nptel"],
   "v(t)=3t m/s over 0..4 s: distance = 1.5 t^2 = 24 m; check with a trapezoid table",
   "Phyphox accelerometer csv, integrate it yourself",
   ("d/dt of sin(t)?","cos(t)"),("units of jerk?","m/s^3"),("integral of 1/x?","ln|x| + C")),
 "FB1":course("FB","Stress and strain",["FA1"],["ocw","nptel"],
   "10 kN on a 20 mm rod: A=314 mm^2, stress=31.8 MPa; E=200 GPa gives strain 1.59e-4",
   "hang known masses on a wire, measure extension, plot stress against strain",
   ("define normal stress","force / cross-sectional area"),("units of strain?","none, it is a ratio"),
   ("what is Young's modulus?","stress / strain in the elastic range")),
 "FC1":course("FC","Cutting speed and spindle speed",[],["nptel"],
   "V=30 m/min, D=40 mm: N = 1000V/(pi D) = 239 rev/min",
   "on a lathe under supervision, compare chip form at two speeds",
   ("formula for spindle speed?","N = 1000V / (pi D), V in m/min, D in mm"),
   ("bigger diameter, same V: N goes?","down"),("what limits cutting speed?","tool wear and heat")),
 "FD1":course("FD","Ohm's law and power",[],["ocw"],
   "12 V across 4 ohm: I=3 A, P=36 W",
   "measure V and I on a resistor with a multimeter and compare with its marked value",
   ("Ohm's law?","V = I R"),("electrical power?","P = V I"),
   ("how is an ammeter connected?","in series")),
 "FE2":course("FE","Heat, calories and calorimetry",["FA1"],["ocw","ia"],
   "1.5 L water, +12.4 K, 4186 J/kgK, 400 s -> Q=77.9 kJ, P=195 W",
   "kettle + thermometer + plug-in watt meter; publish the raw csv",
   ("specific heat of water?","about 4186 J/(kg K)"),
   ("what does a calorimeter settle?","how much heat was actually delivered"),
   ("why meter input at the load?","so no supply is counted wrongly or left out")),
 "FE4":course("FE","Batteries, motors, real efficiency",["FE2"],["nptel"],
   "12.6 V 5.2 A in; 11.1 V 4.0 A out -> 65.5 W in, 44.4 W out, eta=68%",
   "current clamp at both ports; plot eta vs load",
   ("where do lost watts go?","mostly heat: copper, iron, friction, internal resistance"),
   ("what must an over-unity claim beat?","all inputs, stored energy and the meter error band"),
   ("error band on a clamp meter?","read the datasheet: % of reading plus counts")),
 "FG1":course("FG","Prior art and claims discipline",[],["espacenet","ia"],
   "read one granted claim; write the difference in one sentence",
   "file nothing until three publications are read in full",
   ("what kills novelty fastest?","an earlier public disclosure, including your own"),
   ("priority vs filing date?","priority: earliest date claimed; filing: when this application was lodged"),
   ("what makes a claim obvious-in-combination?","known parts, a reason to combine them, a predictable result")),
 "FH3":course("FH","VMs and bytecode: the W machine",[],["ocw"],
   "hand-assemble PUSH 3 / PUSH 4 / ADD / EMIT / HALT; trace pc and sp per step",
   "python3 barangel_wonder.py selftest",
   ("why bound the step count?","so a loop cannot run forever"),
   ("why a named builtin table?","only listed functions can be called"),
   ("what is refused at compile time?","unknown op, missing operand, bad or unknown label")),
 "FS1":course("FS","Reasoning from the text in context",[],["ia","kiwix"],
   "Hebrews 9:11-14 then 10:10-14 straight through; list what is said once for all",
   "write one confession using only what the passage states",
   ("who applied blood under the old covenant?","the high priest (Heb 9:7)"),
   ("what does 'finished' govern?","the one offering, made once for all (Heb 10:10-14)"),
   ("what is a believer called in 2 Co 5:17?","a new creation"))}}

class SRS:
    """SM-2 lite. A fact not recalled is a fact not owned."""
    def __init__(self, path="state/cards.json"):
        self.path = path; self.cards = read_json(path, {})
    def add(self, cards, src=""):
        for c in cards:
            k = hashlib.sha1((c["q"]+src).encode()).hexdigest()[:12]
            old = self.cards.setdefault(k,{"q":c["q"],"a":"","ef":2.5,"n":0,"i":1,"due":today()})
            old["a"] = c.get("a") or old["a"]
        write_json(self.path, self.cards)
    def due(self): return [c for c in self.cards.values() if c["due"] <= today()]
    def grade(self, q, g):
        c = next((c for c in self.cards.values() if c["q"]==q), None)
        if c is None or not 0 <= g <= 5: return None
        if g < 3: c["n"], c["i"] = 0, 1
        else:
            c["n"] += 1
            c["i"] = 1 if c["n"]==1 else 6 if c["n"]==2 else round(c["i"]*c["ef"])
            c["ef"] = max(1.3, c["ef"]+0.1-(5-g)*(0.08+(5-g)*0.02))
        c["due"] = (datetime.date.today()+datetime.timedelta(days=c["i"])).isoformat()
        write_json(self.path, self.cards); return c

# =====================================================================
# L6 FEAR OF THE LORD: the gate and the register
# =====================================================================
class Gates:
    SECRET = re.compile(r"(?i)(api[_-]?key|secret|token|passwd|password)['\"]?\s*[:=]\s*['\"][A-Za-z0-9_\-]{12,}"
        r"|sk-[A-Za-z0-9_\-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_\-]{30,}")

    @staticmethod
    def _under(path, rule):
        r = rule.rstrip("/")
        return path == r or path.startswith(r+"/")

    def review(self, files, from_agent=True):
        blocked, allowed, rules = [], [], set()
        for f in files:
            raw, body = f["path"], f.get("content","")
            path = posixpath.normpath(raw)
            rule = None
            if path.startswith(("/","..")) or "\\" in raw: rule = "R2_NOT_IN_WRITE_LIST"
            elif any(self._under(path,l) for l in GATE["locked"]): rule = "R1_LOCKED"
            elif not any(self._under(path,w) for w in GATE["writable"]): rule = "R2_NOT_IN_WRITE_LIST"
            elif self.SECRET.search(body): rule = "R3_LITERAL_SECRET"
            elif "test" in path.lower() and (f.get("delete") or not body.strip()): rule = "R4_TEST_DELETED"
            if rule: blocked.append(raw); rules.add(rule)
            else: allowed.append(raw)
        # R5 (new egress host): the allowlist lives in locked files, so R1 covers it.
        return {"verdict":"BLOCK" if blocked and from_agent else "ALLOW","allowed":allowed,
                "blocked":blocked,"rules":sorted(rules),"route":"pull_request (never direct push)"}

class Sentry:
    """state/register.jsonl. What ran, when, on which engine."""
    def __init__(self, path="state/register.jsonl"): self.path = path
    def write(self, kind, detail):
        os.makedirs(os.path.dirname(self.path), exist_ok=True)
        with open(self.path,"a",encoding="utf-8") as f:
            f.write(json.dumps({"t":now_utc(),"kind":kind,**detail})+"\n")
    def tail(self, n=12):
        if not os.path.exists(self.path): return []
        with open(self.path,encoding="utf-8") as f: lines = f.read().splitlines()
        return [json.loads(l) for l in lines[-n:]]

# =====================================================================
# L3 COUNSEL: routing, not autocracy
# =====================================================================
MAX_CHILDREN, WALL_S, TOKEN_CEIL = 6, 90, 40_000
ROUTES = {  # intent -> (primary, extra specialists, why)
 "cite":("research",["archivist"],"evidence with dates or no answer"),
 "compare":("both_sides",["cosmology"],"contested models are compared, never judged"),
 "measure":("energy",["lab"],"every energy claim ends at a meter"),
 "read":("netbot",["epistemes"],"public GET only"),
 "build":("lab",["sentinel"],"complete files or a real diff"),
 "compute":("kernel",[],"bytecode in RAM, trace returned"),
 "learn":("tutor",["research"],"one module, worked by hand, three cards"),
 "invent":("patent",["lab"],"prior art first, then novelty"),
 "publish":("media",["ledger"],"quota reported, confirm required"),
 "value":("coin",["epistemes"],"mechanism and custody, no recommendation"),
 "make":("studio",["media"],"brief to reel, tier cost stated"),
 "believe":("doctrine",["epistemes"],"reasoned from the passage in context"),
 "audit":("sentry",[],"the register, no narrative"),
 "quota":("ledger",[],"real figures from disk"),
 "risk":("safety",[],"name the harm and the cheaper way"),
 "code_change":("lab",["sentinel"],"a patch is a pull request through the gate"),
}
KEYS = [("prior art","invent"),("patent","invent"),("patch","code_change"),("cite","cite"),
 ("source","cite"),("prove","cite"),("compare","compare"),("vs","compare"),("flat earth","compare"),
 ("plasma","compare"),("lenr","compare"),("free energy","measure"),("ambient","measure"),
 ("watt","measure"),("meter","measure"),("http","read"),("https","read"),("fetch","read"),
 ("open","read"),("url","read"),("write code","build"),("build","build"),("fix","build"),
 ("prayer","believe"),("scripture","believe"),("doctrine","believe"),
 ("compute","compute"),("calculate","compute"),("teach","learn"),("explain","learn"),
 ("publish","publish"),("upload","publish"),("price","value"),("token","value"),
 ("video","make"),("reel","make"),("audit","audit"),("quota","quota"),("budget","quota"),("cost","quota"),
 ("risk","risk"),("safe","risk")]

def intent_of(q):
    t = q.lower()
    for w, it in KEYS:                       # whole words, so "prefix" is not "fix"
        if re.search(rf"(?<![a-z]){re.escape(w)}(?![a-z])", t): return it
    return "cite"

class Planner:
    """It routes, budgets and stamps. It does not decide for the owner."""
    def __init__(self, llm, collector, ledger, sentry):
        self.llm, self.collector, self.ledger, self.sentry = llm, collector, ledger, sentry

    def route(self, q, agent=None):
        if agent in PROMPTS:
            it, who, extra, why = "direct", agent, [], "you named the specialist"
        else:
            it = intent_of(q); who, extra, why = ROUTES[it]
        return {"intent":it,"primary":who,"children":extra[:MAX_CHILDREN-1],"why":why,
                "budget_tokens":min(TOKEN_CEIL,8000*(1+len(extra))),
                "falsifier":"what measurement would change this answer",
                "needs_confirm":who=="media","wall_s":WALL_S}

    def ask(self, q, agent=None):
        r = self.route(q, agent)
        parts, stamp, engines, t0 = [], None, [], time.time()
        for name in [r["primary"]]+r["children"]:
            if time.time()-t0 > WALL_S:
                parts.append("[wall clock reached: remaining specialists skipped]"); break
            if name=="netbot":
                got = [self.collector.get(u.rstrip(".,);]")) for u in re.findall(r"https?://\S+",q)[:6]]
                parts.append("\n\n".join(f"[{g['url']} · {g.get('retrieved','—')} · {g['status']}]\n"
                    +(g.get("text") or g.get("route") or "")[:4000] for g in got)
                    or "[netbot: no url in the question, nothing observed]")
                if got: stamp = json.dumps([{"claim":g["url"],"url":g["url"],
                    "kind":"OBSERVED" if g["status"]=="OK" else "UNVERIFIED",
                    "source_date":g.get("retrieved","n/a"),"status":g["status"]} for g in got])
                engines.append("collector"); continue
            # these three answer from real data on disk, never from a model's guess
            if name=="sentry":
                parts.append(json.dumps(self.sentry.tail(), indent=1)); engines.append("local"); continue
            if name=="ledger":
                parts.append(json.dumps(self.ledger.report(), indent=1)); engines.append("local"); continue
            if name=="kernel":
                k = run_kernel(q)
                if k["ok"] or not k["error"].startswith("bad op"):
                    parts.append(json.dumps(k, indent=1)); engines.append("w-machine"); continue
                parts.append("[kernel: send W-machine code, one op per line, e.g. PUSH 3]"); continue
            given = q if not parts else f"QUESTION:\n{q}\n\nMATERIAL SO FAR:\n" + "\n---\n".join(parts)[:12000]
            a = self.llm.ask(system_for(name), given)
            if a["engine"]:
                engines.append(a["engine"])
                if name=="epistemes": stamp = a["text"]
                parts.append(a["text"])
            else:
                parts.append(f"[{name}: NO OUTPUT, {a.get('degraded_to')}]")
        stamp = stamp or '[{"claim":"whole answer","kind":"UNVERIFIED","url":"none","source_date":"none"}]'
        answer = "\n\n---\n\n".join(parts)[:58000].rstrip()+"\n\n--- epistemes ---\n"+stamp
        return {"ok":True,"route":r,"engine":",".join(engines) or "none","answer":answer,
                "elapsed_s":round(time.time()-t0,2),"quarantined":True}

# =====================================================================
# EDGE: composition root, API, web shell, scaffold
# =====================================================================
class Gateway:
    def __init__(self, root="."):
        s = os.path.join(root,"state")
        self.loop = Loop(root); self.ledger = Ledger(f"{s}/ledger.json")
        self.llm = LLMRouter(self.ledger); self.collector = Collector()
        self.gates = Gates(); self.srs = SRS(f"{s}/cards.json")
        self.media = MediaRouter(f"{s}/media.json"); self.sentry = Sentry(f"{s}/register.jsonl")
        self.planner = Planner(self.llm, self.collector, self.ledger, self.sentry)
        for c in UNIVERSITY["courses"].values(): self.srs.add(c["cards"])

    def ask(self, q, agent=None):
        if not self.loop.can_spend(1200):
            return {"ok":False,"engine":"none","answer":"REST: daily budget spent. Try tomorrow."}
        r = self.planner.ask(q, agent)
        used = set(r["engine"].split(",")) - {"none","collector","local","w-machine"}
        if used: self.loop.spend(tokens=(len(q)+len(r["answer"]))//4)
        self.sentry.write("ask",{"intent":r["route"]["intent"],"engine":r["engine"],
                                 "elapsed_s":r["elapsed_s"],"q":q[:120]})
        return r

INDEX_HTML = '''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0e1116"><title>barAngel Wonder</title>
<link rel="manifest" href="manifest.webmanifest"><link rel="stylesheet" href="wonder.css"></head>
<body><div class="shell"><header class="top"><b>barAngel Wonder</b>
<button type="button" id="set">Settings</button></header><main class="pane"><div id="log">
<p class="hint">Every answer comes stamped: OBSERVED / DERIVED / INFERRED / UNVERIFIED.</p>
</div></main><form class="bar" id="f"><input id="q" autocomplete="off"
placeholder="ask, cite, measure, compare…"><button>Send</button></form></div>
<script src="app.js"></script></body></html>'''

APP_JS = '''const get=k=>(localStorage.getItem(k)||'').trim();
const log=document.getElementById('log');
const add=(cls,text,tag='pre')=>{const e=document.createElement(tag);e.className=cls;
e.textContent=text;log.appendChild(e);e.scrollIntoView();return e;};
document.getElementById('set').onclick=()=>{
const a=prompt('Server address (leave empty if this page comes from the server)',get('wonder_api'));
if(a!==null)localStorage.setItem('wonder_api',a.replace(/\\/$/,''));
const t=prompt('Access token',get('wonder_token'));if(t!==null)localStorage.setItem('wonder_token',t);};
document.getElementById('f').addEventListener('submit',async e=>{e.preventDefault();
const box=document.getElementById('q'),q=box.value.trim();if(!q)return;box.value='';
add('me',q,'p');const out=add('a','…');
try{const h={'Content-Type':'application/json'};
if(get('wonder_token'))h.Authorization='Bearer '+get('wonder_token');
const r=await fetch(get('wonder_api')+'/v1/ask',{method:'POST',headers:h,body:JSON.stringify({q})});
if(!r.ok)throw new Error('gateway '+r.status);out.textContent=(await r.json()).answer;}
catch(err){out.textContent='NO ANSWER: '+err.message;}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');'''

WONDER_CSS = ''':root{--bg:#0e1116;--fg:#e8e8ea;--mut:#8b93a1;--acc:#c9a227;--pur:#5b2a86}
*{box-sizing:border-box;margin:0}body{background:var(--bg);color:var(--fg);font:16px/1.5 system-ui}
.shell{display:flex;flex-direction:column;height:100dvh;max-width:760px;margin:auto}
.top{display:flex;justify-content:space-between;padding:12px;border-bottom:2px solid var(--acc);color:var(--acc)}
.pane{flex:1;overflow:auto;padding:12px}.hint{color:var(--mut)}
.me{margin:12px 0;padding:10px 12px;background:var(--pur);border-radius:12px;margin-left:15%}
.a{white-space:pre-wrap;word-break:break-word;background:#171b22;padding:10px 12px;border-radius:12px}
.bar{display:flex;gap:8px;padding:12px;padding-bottom:calc(12px + env(safe-area-inset-bottom))}
input{flex:1;min-width:0;padding:12px;border-radius:10px;border:1px solid var(--mut);background:#171b22;color:var(--fg)}
button{padding:10px 16px;border:0;border-radius:10px;background:var(--acc);color:#111;font-weight:700}'''

MANIFEST = json.dumps({"name":NAME,"short_name":"Wonder","start_url":"./","display":"standalone",
 "background_color":"#0e1116","theme_color":"#0e1116",
 "icons":[{"src":"icon.svg","sizes":"any","type":"image/svg+xml"}]}, indent=1)
ICON = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" '
        'fill="#0e1116"/><text x="256" y="340" font-size="260" text-anchor="middle" fill="#c9a227" '
        'font-family="serif">bA</text></svg>')
SW_JS = '''self.addEventListener('install',e=>e.waitUntil(caches.open('w6').then(c=>
c.addAll(['./','app.js','wonder.css','manifest.webmanifest','icon.svg']))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&!e.request.url.includes('/v1/'))
e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));});'''

WEB = {"/":("text/html",INDEX_HTML),"/index.html":("text/html",INDEX_HTML),
 "/app.js":("text/javascript",APP_JS),"/wonder.css":("text/css",WONDER_CSS),
 "/manifest.webmanifest":("application/manifest+json",MANIFEST),
 "/icon.svg":("image/svg+xml",ICON),"/sw.js":("text/javascript",SW_JS)}
ORIGIN = "https://wandabarangel-max.github.io"

def make_handler(G, token):
    class H(BaseHTTPRequestHandler):
        def _send(self, code, body, ctype="application/json"):
            data = (body if isinstance(body,str) else json.dumps(body)).encode()
            self.send_response(code)
            self.send_header("Content-Type", ctype+"; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            if self.headers.get("Origin")==ORIGIN:
                self.send_header("Access-Control-Allow-Origin", ORIGIN)
                self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
                self.send_header("Access-Control-Allow-Methods", "GET, POST")
            self.end_headers(); self.wfile.write(data)

        def _authed(self):
            given = self.headers.get("Authorization","")
            return not token or hmac.compare_digest(given.encode(), f"Bearer {token}".encode())

        def do_OPTIONS(self): self._send(204, "")

        def do_GET(self):
            p = self.path.split("?")[0]
            if p in WEB: return self._send(200, WEB[p][1], WEB[p][0])
            if p=="/healthz": return self._send(200, {"ok":True,"v":VERSION})
            if not self._authed(): return self._send(401, {"error":"bearer token needed"})
            if p=="/v1/study/due": return self._send(200, {"due":G.srs.due()})
            if p=="/v1/audit": return self._send(200, {"register":G.sentry.tail()})
            if p=="/v1/ledger": return self._send(200, G.ledger.report())
            if p=="/v1/spec": return self._send(200, SPEC)
            self._send(404, {"error":"not found"})

        def do_POST(self):
            if not self._authed(): return self._send(401, {"error":"bearer token needed"})
            try:
                n = int(self.headers.get("Content-Length") or 0)
                if not 0 <= n <= 100_000: return self._send(413, {"error":"too large"})
                b = json.loads(self.rfile.read(n) or b"{}")
                p = self.path
                if p=="/v1/ask": out = G.ask(b["q"][:8000], b.get("agent"))
                elif p=="/v1/search": out = G.collector.search(b["q"])
                elif p=="/v1/kernel": out = run_kernel(b["q"])
                elif p=="/v1/study/grade": out = G.srs.grade(b["q"], int(b["grade"])) or {"error":"unknown card"}
                elif p=="/v1/gate": out = G.gates.review(b["files"])
                elif p=="/v1/video/plan": out = G.media.plan({"kind":"video","shots":6})
                elif p=="/v1/video/dispatch":
                    out = G.media.dispatch({"kind":"video","shots":6}, confirm=b.get("confirm") is True)
                else: return self._send(404, {"error":"not found"})
                self._send(200, out)
            except (KeyError, ValueError, TypeError, AttributeError) as e:
                self._send(400, {"error":f"bad request: {e}"})

        def log_message(self, *a): pass
    return H

def serve():
    token = os.environ.get("WONDER_TOKEN","")
    port = int(os.environ.get("PORT","8000"))
    host = "0.0.0.0" if token else "127.0.0.1"      # never public without a token
    print(f"http://{host}:{port}  ({'token required' if token else 'this device only; set WONDER_TOKEN to publish'})")
    ThreadingHTTPServer((host,port), make_handler(Gateway(), token)).serve_forever()

README = f"""# {NAME} {VERSION}

One file, standard library only.

    python3 {THIS} selftest
    python3 {THIS} serve

Secrets go in the environment, never in a file. The server listens publicly only
when WONDER_TOKEN is set. Dark hours are 00:00-04:59 UTC (03:00-07:59 in Kampala).
"""

def scaffold(dest):
    """Writes the side files. Never overwrites anything that already exists."""
    files = {"web/index.html":INDEX_HTML,"web/app.js":APP_JS,"web/wonder.css":WONDER_CSS,
      "web/manifest.webmanifest":MANIFEST,"web/icon.svg":ICON,"web/sw.js":SW_JS,
      "wonder/sources.yaml":SOURCES_YAML,"unverified.yaml":UNVERIFIED_YAML,"README.md":README,
      "requirements.txt":"# none: standard library only\n",".gitignore":"state/\n*.log\n.env\n"}
    for path, body in files.items():
        full = os.path.join(dest, path)
        os.makedirs(os.path.dirname(full) or ".", exist_ok=True)
        if os.path.exists(full): print("kept ", path); continue
        with open(full,"w",encoding="utf-8") as f: f.write(body)
        print("wrote", path)

# =====================================================================
# SELFTEST and CLI
# =====================================================================
def selftest():
    n = 0
    def check(cond, what):
        nonlocal n
        if not cond: raise SystemExit(f"FAIL: {what}")
        n += 1
    check(len(PROMPTS)==20, "20 prompts")
    check(system_for("nobody")==BASE, "unknown module gets the covenant")
    check(all(a in PROMPTS for p,e,_ in ROUTES.values() for a in [p]+e), "routes name real agents")
    check(intent_of("add a prefix")!="build" and intent_of("plasma vs big bang")=="compare", "routing")
    check(intent_of("explain this scripture passage")=="believe", "doctrine route precedes generic explain")
    k = run_kernel("PUSH 3\nPUSH 4\nADD\nEMIT\nHALT")
    check(k["out"]==[7.0] and k["stopped"]=="HALT", "kernel add")
    check(run_kernel("PUSH 2\nPUSH 10\nNATIVE pow\nEMIT")["out"]==[1024.0], "kernel pow")
    for bad in ("DROP","PUSH 1\nPUSH 0\nDIV","PUSH -1\nNATIVE sqrt","NOPE"):
        check(run_kernel(bad)["ok"] is False, f"kernel refuses {bad!r}")
    check(run_kernel("a:\nJMP a")["stopped"]=="STEPS_LIMIT", "step bound")
    g = Gates()
    for path in (THIS,"docs/../"+THIS,"wonder/sources.yaml","/etc/passwd","setup.py"):
        check(g.review([{"path":path,"content":"x"}])["verdict"]=="BLOCK", f"gate blocks {path}")
    check(g.review([{"path":"docs/a.md","content":"token = '"+"a"*20+"'"}])["verdict"]=="BLOCK","gate blocks secret")
    check(g.review([{"path":"docs/a.md","content":"hello"}])["verdict"]=="ALLOW","gate allows docs")
    c = Collector()
    check(c.allowed("https://en.wikipedia.org/x") and not c.allowed("https://evil-archive.org/x"), "egress")
    with tempfile.TemporaryDirectory() as d:
        gw = Gateway(d)
        total = sum(len(x["cards"]) for x in UNIVERSITY["courses"].values())
        check(len(gw.srs.due())==total, "cards seeded")
        check(gw.srs.grade("Ohm's law?",5)["due"]>today(), "card reschedules")
        gw.llm.ask = lambda s,u: {"engine":None,"text":"","degraded_to":"test: no engine"}
        for intent,(primary,_,_) in ROUTES.items():
            if primary=="netbot": continue
            a = gw.planner.ask("x", primary)
            check("--- epistemes ---" in a["answer"], f"{intent} is stamped")
        check(gw.media.dispatch({"kind":"video"})["state"]=="AWAITING_CONFIRM", "confirm required")
        check(gw.media.dispatch({"kind":"video"},True)["state"]=="QUEUED", "queue")
        check(gw.loop.tick(due_cards=["q"])["do"] in ("RECALL","NOTHING"), "tick")
    print(f"OK: {n} checks passed")

def main(argv):
    cmd, rest = (argv[0], argv[1:]) if argv else ("help", [])
    if cmd=="selftest": selftest()
    elif cmd=="serve": serve()
    elif cmd=="ask" and rest: print(Gateway().ask(" ".join(rest))["answer"])
    elif cmd=="prompts":
        for name, text in PROMPTS.items(): print(f"===== {name} =====\n{text}\n")
    elif cmd=="spec": print(spec_json())
    elif cmd=="tick": print(json.dumps(Loop().tick(collector=Collector()), indent=1)); print(cron_line())
    elif cmd=="scaffold" and rest: scaffold(rest[0])
    elif cmd=="study":
        srs = Gateway().srs
        for c in srs.due():
            input(f"\n{c['q']}  [Enter to see answer] "); print(c["a"])
            g = input("grade 0-5: ").strip()
            if g.isdigit(): srs.grade(c["q"], int(g))
    else: print(__doc__)

if __name__=="__main__":
    main(sys.argv[1:])