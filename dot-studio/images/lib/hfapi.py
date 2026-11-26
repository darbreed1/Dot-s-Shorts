"""Higgsfield REST API client for the user's API account (open.higgsfield.ai).

The key is read from Documents/higgs.txtapi (one line "id:secret") or the HF_KEY env var. Never print it.

  python images/lib/hfapi.py upload FILE.png                 -> prints a public URL
  python images/lib/hfapi.py run MODEL JOB.json OUT.png      -> submit body from JOB.json, wait, download first result
  python images/lib/hfapi.py estimate MODEL JOB.json         -> free price check
Uploaded URLs are cached in images/lib/.upload_cache.json (they are temporary on Higgsfield's side: re-upload if old).
"""
import json, os, sys, time, urllib.request, urllib.error, mimetypes

API = "https://api.higgsfield.ai"
HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, ".upload_cache.json")


def _key():
    k = os.environ.get("HF_KEY")
    if not k:
        p = os.path.join(os.path.expanduser("~"), "Documents", "higgs.txtapi")
        k = open(p, encoding="utf-8").read().strip()
    return k


def _req(method, url, body=None, headers=None, auth=True, raw=None):
    h = dict(headers or {})
    if auth:
        h["Authorization"] = "Key " + _key()
    data = raw
    if body is not None:
        data = json.dumps(body).encode()
        h["Content-Type"] = "application/json"
    r = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=120) as f:
            t = f.read()
            return f.status, (json.loads(t) if t and t[:1] in b"{[" else t)
    except urllib.error.HTTPError as e:
        t = e.read()
        try:
            return e.code, json.loads(t)
        except Exception:
            return e.code, t[:500]


def upload(path):
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    st = os.stat(path)
    ck = f"{os.path.abspath(path)}|{st.st_size}|{int(st.st_mtime)}"
    if ck in cache and time.time() - cache[ck]["t"] < 5 * 86400:
        return cache[ck]["url"]
    ct = mimetypes.guess_type(path)[0] or "image/png"
    code, r = _req("POST", API + "/files/generate-upload-url", {"content_type": ct})
    if code >= 300:
        raise SystemExit(f"upload-url failed {code}: {r}")
    code2, _ = _req("PUT", r["upload_url"], headers=r.get("upload_headers") or {"Content-Type": ct}, auth=False,
                    raw=open(path, "rb").read())
    if code2 >= 300:
        raise SystemExit(f"PUT failed {code2}")
    cache[ck] = {"url": r["public_url"], "t": time.time()}
    json.dump(cache, open(CACHE, "w"), indent=1)
    return r["public_url"]


def submit(model, body):
    code, r = _req("POST", f"{API}/{model}", body)
    if code >= 300:
        raise SystemExit(f"submit {model} failed {code}: {r}")
    return r


def wait(sub, timeout=1800):
    url = sub["status_url"]
    t0, d = time.time(), 2
    while time.time() - t0 < timeout:
        code, r = _req("GET", url)
        if code < 300 and r.get("status") in ("completed", "failed", "nsfw", "canceled"):
            return r
        time.sleep(d)
        d = min(10, d * 1.5)
    raise SystemExit("timeout waiting for " + sub.get("request_id", "?"))


def result_url(r):
    for k in ("images", "audios"):
        if r.get(k):
            return r[k][0]["url"]
    for k in ("image", "audio", "video"):
        if isinstance(r.get(k), dict):
            return r[k]["url"]
    raise SystemExit("no result url in " + json.dumps(r)[:400])


def run(model, body, out):
    sub = submit(model, body)
    r = wait(sub)
    if r["status"] != "completed":
        raise SystemExit(f"{model} -> {r['status']}: {r.get('error')}")
    u = result_url(r)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    urllib.request.urlretrieve(u, out)
    return {"request_id": sub.get("request_id"), "url": u, "model": model}


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "upload":
        print(upload(sys.argv[2]))
    elif cmd == "estimate":
        print(_req("POST", f"{API}/estimate/{sys.argv[2]}", json.load(open(sys.argv[3])))[1])
    elif cmd == "run":
        print(json.dumps(run(sys.argv[2], json.load(open(sys.argv[3])), sys.argv[4])))
