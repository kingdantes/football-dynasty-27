"""Explicit online rules rollout. Preserve every existing rule outside the two new namespaces."""
import copy, json, os, sys
from pathlib import Path

def merge_rules(current, patch, previous):
    if not isinstance(current, dict) or not isinstance(current.get("rules"), dict):
        raise ValueError("Invalid current rule document")
    root = current["rules"]
    if root.get(".read") is not False or root.get(".write") is not False:
        raise ValueError("Unexpected permissive root rules; stop")
    private = root.get("users", {}).get("$uid", {})
    for action in (".read", ".write"):
        if private.get(action) not in ("auth != null && auth.uid === $uid", "auth != null && auth.uid == $uid"):
            raise ValueError("Private user rules changed; stop")
    if set(patch) != {"fdSharedRooms", "fdRoomIndex"}:
        raise ValueError("Unexpected patch namespace")
    output = copy.deepcopy(current)
    for key, value in patch.items():
        if key not in root or root[key] not in (previous[key], value):
            raise ValueError("Unexpected live online rules; stop")
        output["rules"][key] = value
    return output

def main():
    from google.oauth2 import service_account
    from google.auth.transport.requests import AuthorizedSession
    info = json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])
    if info.get("project_id") != "football-dynasty-27" or info.get("client_email") != "fd27-github-hosting@football-dynasty-27.iam.gserviceaccount.com":
        raise ValueError("Unexpected project identity")
    creds = service_account.Credentials.from_service_account_info(info, scopes=["https://www.googleapis.com/auth/firebase.database", "https://www.googleapis.com/auth/userinfo.email"])
    url = "https://football-dynasty-27-default-rtdb.europe-west1.firebasedatabase.app/.settings/rules.json"
    patch = json.loads(Path("online/room-rules.json").read_text())
    previous = json.loads(Path('online/room-rules-v134-before.json').read_text())
    with AuthorizedSession(creds) as session:
        def read():
            r = session.get(url, timeout=25, allow_redirects=False)
            if r.status_code != 200:
                raise RuntimeError("Rules read HTTP " + str(r.status_code))
            return r.json()
        current = read()
        merged = merge_rules(current, patch, previous)
        if merged == current:
            print("Requested online rules already present; no change.")
            return
        Path("rules-backup").mkdir(exist_ok=True)
        Path("rules-backup/before.json").write_text(json.dumps(current, indent=2))
        if read() != current:
            raise RuntimeError("Rules changed during preparation; no update made")
        result = session.put(url, json=merged, timeout=30, allow_redirects=False)
        print("Rules write HTTP:", result.status_code)
        if result.status_code != 200:
            raise RuntimeError("Write not confirmed")
        observed = read()
        if observed != merged:
            raise RuntimeError("Published rule document differs; manual inspection required")
        assert all(observed["rules"][k] == v for k, v in current["rules"].items() if k not in patch)
        print("Online room rules published and verified. All unrelated rule namespaces preserved. No user data accessed or modified.")

if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print("Rollout stopped:", type(error).__name__, str(error) if isinstance(error,(ValueError,RuntimeError)) else "")
        sys.exit(1)
