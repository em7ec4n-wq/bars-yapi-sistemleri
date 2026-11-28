import os
import subprocess
import time
import json
import urllib.request
import urllib.error
import sys

PROJECT = "bars-yapi-sistemleri"
DIR = "/Users/emre/.gemini/antigravity/scratch/bars-yapi-sistemleri"
ACCOUNT_ID = "422ee96d18f54ebcd1b12a961c4ea0a5"
TOKEN = "cfoat_NmBheYBSZhMtQVE-CTYKAlAQFVezaaif18mHa30zOGc.yYaBKfaMCVRhNeHDazYIl0WXu8VjGMVj1lA_IArPJNA"
CUSTOM_DOMAIN = f"{PROJECT}.onizlememerkezi.com"

env = os.environ.copy()
env["CLOUDFLARE_ACCOUNT_ID"] = ACCOUNT_ID
env.pop("CLOUDFLARE_API_TOKEN", None)
env["npm_config_cache"] = "/tmp/npm-cache"

print(f"[*] Starting Cloudflare Pages deployment for {PROJECT}...")
max_retries = 15
deployed = False

for i in range(1, max_retries + 1):
    print(f"[*] Deploy attempt {i}/{max_retries}...")
    cmd = [
        "npx", "--yes", "wrangler", "pages", "deploy", DIR,
        f"--project-name={PROJECT}",
        "--branch=main",
        "--commit-dirty=true"
    ]
    res = subprocess.run(cmd, env=env, capture_output=True, text=True)
    if res.returncode == 0:
        print("[SUCCESS] Pages deploy successful!")
        print(res.stdout)
        deployed = True
        break
    else:
        err = res.stderr + "\n" + res.stdout
        print(f"  Attempt {i} result:\n" + err[-400:])
        if "10429" in err or "Rate limited" in err or "429" in err:
            wait_time = 25
            print(f"  [WAIT] Rate limited by Cloudflare API (code 10429). Waiting {wait_time}s before next attempt...")
            time.sleep(wait_time)
        else:
            time.sleep(10)

if not deployed:
    print("[FAIL] Exceeded maximum retries for deployment.")
    sys.exit(1)
else:
    # Attach Custom Domain
    print("[*] Attaching custom domain to Pages project...")
    url = f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/pages/projects/{PROJECT}/domains"
    headers = {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }
    data = json.dumps({"name": CUSTOM_DOMAIN}).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")

    try:
        with urllib.request.urlopen(req) as resp:
            result = json.loads(resp.read().decode("utf-8"))
            print("[OK] Custom domain attached successfully:", result.get("success", False))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        print(f"[INFO] Domain attach response: {body}")
    except Exception as e:
        print(f"[INFO] Domain attach error: {e}")

    print("\n" + "=" * 50)
    print(f"LIVE URLS FOR {PROJECT.upper()}:")
    print(f"1. https://{PROJECT}.pages.dev")
    print(f"2. https://{CUSTOM_DOMAIN}")
    print("=" * 50)
