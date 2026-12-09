"""Bounded Commons metadata pilot; no image downloads or production mutation."""
import argparse, html, json, pathlib, re, time, urllib.parse, urllib.request
from player_evidence import photo, qid, trusted_url
API="https://commons.wikimedia.org/w/api.php"
AGENT="FootballDynasty27Bot/0.1 (https://github.com/kingdantes/football-dynasty-27; portrait license pilot)"
def file_title(url):
    if not trusted_url(url,"upload.wikimedia.org","/wikipedia/commons/"): return ""
    parts=urllib.parse.unquote(urllib.parse.urlsplit(url).path).split("/")
    if len(parts)==8 and parts[3]=="thumb" and re.fullmatch(r"[0-9a-f]",parts[4]) and re.fullmatch(r"[0-9a-f]{2}",parts[5]): name=parts[6]
    elif len(parts)==6 and re.fullmatch(r"[0-9a-f]",parts[3]) and re.fullmatch(r"[0-9a-f]{2}",parts[4]): name=parts[5]
    else: return ""
    if not name or any(x in name for x in "|#?\\") or not re.search(r"\.(jpg|jpeg|png|webp)$",name,re.I): return ""
    return "File:"+name.replace("_"," ")
def clean(value):
    return html.unescape(re.sub(r"<[^>]*>","",str(value or ""))).strip()
def verified_photo(title,record):
    if record.get("title")!=title or record.get("missing") or not record.get("imageinfo"): return None
    info=record["imageinfo"][0]; meta=info.get("extmetadata") or {}
    if not isinstance(meta,dict): return None
    get=lambda k:clean((meta.get(k) or {}).get("value"))
    if get("NonFree").lower() in ("true","1","yes"): return None
    if file_title(info.get("url",""))!=title: return None
    return photo(dict(photo_url=info.get("thumburl") or info.get("url"),photo_page=info.get("descriptionurl"),photo_license=get("LicenseShortName"),photo_author=get("Artist")))
def query(titles):
    params=dict(action="query",format="json",formatversion=2,titles="|".join(titles),prop="imageinfo",iiprop="url|extmetadata",iiurlwidth=300,iiextmetadatafilter="LicenseShortName|Artist|NonFree",iiextmetadatalanguage="en",maxlag=5)
    req=urllib.request.Request(API+"?"+urllib.parse.urlencode(params),headers={"User-Agent":AGENT})
    with urllib.request.urlopen(req,timeout=30) as response: data=json.load(response)
    if "error" in data: raise RuntimeError(str(data["error"]))
    return data.get("query",{}).get("pages",[])
def run(rows,limit):
    chosen={}; identities=set()
    for r in sorted(rows,key=lambda r:(r.get("country")!="Türkiye",r.get("qid",""))):
        k=qid(r.get("qid")); title=file_title(r.get("url",""))
        if not k or k in identities or not title: continue
        if len(identities)>=limit: break
        identities.add(k);chosen.setdefault(title,[]).append(k)
    titles=list(chosen); result={}; errors=[]
    for i in range(0,len(titles),20):
        batch=titles[i:i+20]
        try:
            for page in query(batch):
                title=page.get("title"); p=verified_photo(title,page) if title in batch else None
                if p:
                    for k in chosen[title]: result[k]=p
        except Exception as exc:
            errors.append(str(exc));break
        time.sleep(1)
    return dict(requested=len(identities),accepted=len(result),errors=errors,photos=result)
if __name__=="__main__":
    ap=argparse.ArgumentParser();ap.add_argument("input");ap.add_argument("--limit",type=int,default=120);ap.add_argument("--output",default="portrait-pilot.json");args=ap.parse_args()
    data=run(json.loads(pathlib.Path(args.input).read_text()),max(1,min(120,args.limit)))
    pathlib.Path(args.output).write_text(json.dumps(data,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in data.items() if k!="photos"},ensure_ascii=False))
