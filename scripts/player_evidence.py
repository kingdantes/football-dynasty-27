"""Dated player profile evidence, with explicit Wikimedia attribution gates."""
import re
from urllib.parse import urlsplit

def text(value):
    return str(value or "").strip()

def qid(value):
    value=text(value)
    return value if re.fullmatch(r"Q[1-9][0-9]*",value) else ""

def trusted_url(value, host, prefix):
    value=text(value)
    try:
        u=urlsplit(value)
        return value if u.scheme=="https" and u.netloc==host and u.path.startswith(prefix) and not u.query and not u.fragment else ""
    except ValueError:
        return ""

def photo_status(profile):
    if not text(profile.get("photo_url")): return "missing_url"
    if not text(profile.get("photo_license")): return "missing_license"
    if not re.fullmatch(r"CC (?:BY|BY-SA) (?:2\.0|2\.5|3\.0|4\.0)|CC0 1\.0|Public domain",text(profile.get("photo_license")),re.I): return "unsupported_license"
    if not text(profile.get("photo_author")): return "missing_author"
    if not trusted_url(profile.get("photo_url"),"upload.wikimedia.org","/wikipedia/commons/"): return "unsupported_image_url"
    if not trusted_url(profile.get("photo_page"),"commons.wikimedia.org","/wiki/File:"): return "unsupported_file_page"
    return "accepted"

def photo(profile):
    license=text(profile.get("photo_license"))
    if not re.fullmatch(r"CC (?:BY|BY-SA) (?:2\.0|2\.5|3\.0|4\.0)|CC0 1\.0|Public domain",license,re.I):
        return None
    author=text(profile.get("photo_author"))
    image=trusted_url(profile.get("photo_url"),"upload.wikimedia.org","/wikipedia/commons/")
    page=trusted_url(profile.get("photo_page"),"commons.wikimedia.org","/wiki/File:")
    if not (author and image and page): return None
    return dict(url=image,page=page,license=license,author=author,caption=text(profile.get("photo_caption")))

def count(value):
    return value if isinstance(value,int) and not isinstance(value,bool) and 0<=value<=10000 else None

def history(rows,national=False):
    result={}
    for r in rows:
        identity=qid(r.get("player_qid"))
        seq=r.get("seq")
        name=text(r.get("team_name" if national else "club_name"))
        if not identity or not isinstance(seq,int) or seq<1 or not name: continue
        row=dict(name=name,years=text(r.get("years_raw")),apps=count(r.get("caps" if national else "apps")),goals=count(r.get("goals")))
        if not national: row["loan"]=r.get("loan") is True
        result.setdefault(identity,{}).setdefault(seq,[]).append(row)
    # Do not select between conflicting records of the same identity and sequence.
    return {k:[v[0] for _,v in sorted(spells.items()) if all(x==v[0] for x in v)][:40] for k,spells in result.items()}

def profile_evidence(profile,club_history,national_history):
    return dict(fullName=text(profile.get("full_name")),photo=photo(profile),clubs=club_history,national=national_history)
