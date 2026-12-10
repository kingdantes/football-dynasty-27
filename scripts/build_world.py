"""Build a dated, attributed world snapshot; never invent real player identities."""
import collections as C, datetime as D, json, pathlib, re, sys, urllib.parse
import duckdb
from player_evidence import qid, history, profile_evidence, photo_status
root=pathlib.Path(sys.argv[1])
db=duckdb.connect()
def read(table, seasonal=False):
    pattern="2026-27.*.parquet" if seasonal else table+".*.parquet"
    paths=[p for p in root.rglob(pattern) if p.parent.name==table]
    if len(paths)!=1: raise RuntimeError(f"{table}: {len(paths)} files")
    cur=db.execute("SELECT * FROM read_parquet(?)",[str(paths[0])])
    cols=[c[0] for c in cur.description]
    return [dict(zip(cols,row)) for row in cur.fetchall()]
def s(x): return str(x or "").strip()
def url(x):
    x=s(x)
    return x if x.startswith("https://") else ""
def wiki(title,lang="en"):
    lang=lang if re.fullmatch("[a-z-]{2,12}",lang or "") else "en"
    return "https://"+lang+".wikipedia.org/wiki/"+urllib.parse.quote(s(title).replace(" ","_"))
# Explicit federation codes, not inferred citizenship.
countries=dict(x.split(":",1) for x in """AGO:Angola|ALB:Arnavutluk|AND:Andorra|ARE:Birleşik Arap Emirlikleri|ARG:Arjantin|ARM:Ermenistan|AUS:Avustralya|AUT:Avusturya|AZE:Azerbaycan|BEL:Belçika|BGR:Bulgaristan|BIH:Bosna-Hersek|BLR:Belarus|BOL:Bolivya|BRA:Brezilya|CHE:İsviçre|CHL:Şili|CHN:Çin|CMR:Kamerun|COL:Kolombiya|CYP:Kıbrıs|CZE:Çekya|DEU:Almanya|DNK:Danimarka|DZA:Cezayir|ECU:Ekvador|EGY:Mısır|ENG:İngiltere|ESP:İspanya|EST:Estonya|FIN:Finlandiya|FRA:Fransa|GEO:Gürcistan|GIB:Cebelitarık|GIN:Gine|GRC:Yunanistan|HRV:Hırvatistan|HUN:Macaristan|IRL:İrlanda|IRN:İran|IRQ:Irak|ISR:İsrail|ITA:İtalya|JPN:Japonya|KAZ:Kazakistan|KOR:Güney Kore|LTU:Litvanya|LUX:Lüksemburg|LVA:Letonya|MAR:Fas|MDA:Moldova|MEX:Meksika|MKD:Kuzey Makedonya|MLT:Malta|MRT:Moritanya|MYS:Malezya|NIR:Kuzey İrlanda|NLD:Hollanda|NOR:Norveç|PER:Peru|POL:Polonya|PRT:Portekiz|PRY:Paraguay|QAT:Katar|ROU:Romanya|RUS:Rusya|SAU:Suudi Arabistan|SCO:İskoçya|SDN:Sudan|SRB:Sırbistan|SVK:Slovakya|SVN:Slovenya|SWE:İsveç|THA:Tayland|TUN:Libya değil Tunus|TUR:Türkiye|TZA:Tanzanya|UKR:Ukrayna|URY:Uruguay|USA:ABD|UZB:Özbekistan|VEN:Venezuela|VNM:Vietnam|WAL:Galler|XKS:Kosova|ZAF:Güney Afrika""".replace("Libya değil Tunus","Tunus").split("|"))
clubs={s(r['wikipedia_title']):r for r in read('club')}
comps={s(r['code']):r for r in read('competition')}
profiles={s(r['player_qid']):r for r in read('player_profile') if r.get('player_qid')}
births={s(r['player_qid']):r for r in read('birth') if r.get('player_qid')}
club_history=history(read('career'))
national_history=history(read('national'),national=True)
today=D.date(2026,12,10)
coaches=C.defaultdict(set)
for r in read('coach'):
    if r.get('start_date') and r['start_date']<=today and (not r.get('end_date') or r['end_date']>=today) and r.get('coach_name'):
        coaches[s(r['club'])].add(s(r['coach_name']))
sq=C.defaultdict(dict); locations=C.defaultdict(set)
for r in read('squad',True):
    if not r.get('player') or r.get('stint') in ('left_mid','loan_out'): continue
    title=s(r['club']); q=s(r.get('player_qid')); key=q or 'name:'+title+':'+s(r['player'])
    locations[key].add(title)
    sq[title][key]=r
# Only completed 2025/26 league records with an exact player ID and club identity.
# Missing/ambiguous statistics stay missing; no zero imputation or all-competition totals.
evidence=C.defaultdict(set)
stat_paths=[p for p in root.rglob('stat_club.*.parquet') if p.parent.name=='stat_club']
if len(stat_paths)==1:
    cols={c[0] for c in db.execute("SELECT * FROM read_parquet(?) LIMIT 0",[str(stat_paths[0])]).description}
    required={'player_qid','club_link','club_qid','season','competition_group','apps','goals'}
    if required <= cols:
        assists='assists' if 'assists' in cols else 'NULL'
        query=f"SELECT player_qid,club_link,club_qid,season,apps,goals,{assists} FROM read_parquet(?) WHERE lower(competition_group)='league' AND apps BETWEEN 1 AND 60 AND season LIKE '2025%'"
        for q,link,cqid,season,apps,goals,assists in db.execute(query,[str(stat_paths[0])]).fetchall():
            if not re.fullmatch(r'2025\s*[-–—/]\s*(26|2026)',s(season)) or not re.fullmatch(r'Q\d+',s(q)): continue
            if goals is not None and not 0<=goals<=apps*3: goals=None
            if assists is not None and not 0<=assists<=apps*3: assists=None
            row=(apps,goals,assists)
            if cqid: evidence[(q,'qid:'+s(cqid))].add(row)
            if link: evidence[(q,'link:'+s(link))].add(row)
def prior_league_record(q,title):
    if not q: return None
    cqid=s(clubs.get(title,{}).get('wikidata_qid'))
    rows=set(evidence.get((q,'link:'+title),set()))
    if cqid: rows.update(evidence.get((q,'qid:'+cqid),set()))
    if len(rows)!=1: return None
    apps,goals,assists=next(iter(rows))
    return dict(apps=apps,goals=goals,assists=assists)

# OpenFootballBase 1.44+ publishes a career-and-performance card and a modelled
# euro value. Neither is an FM attribute set: preserve the source figures and
# their provenance so the game can use them as bounded inputs, not ground truth.
def optional_table(table):
    # The archive manifest names the canonical dataset file. Some mirrors or
    # extracted bundles retain stale hashed copies beside it; globbing those
    # copies would multiply rows and make otherwise valid player IDs ambiguous.
    manifest_path=root/"manifest.json"
    manifest=json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.is_file() else {}
    rel=(manifest.get("tables",{}).get(table,{}) or {}).get("path")
    canonical=root/rel if rel else None
    paths=[canonical] if canonical and canonical.is_file() else sorted(
        p for p in root.rglob(table+".*.parquet") if p.parent.name==table
    )
    if not paths:return []
    cur=db.execute("SELECT * FROM read_parquet(?)",[[str(p) for p in paths]])
    cols=[c[0] for c in cur.description]
    return [dict(zip(cols,row)) for row in cur.fetchall()]

def keyed_unique(rows):
    grouped=C.defaultdict(list)
    for row in rows:
        q=s(row.get('player_qid'))
        if re.fullmatch(r'Q\d+',q):grouped[q].append(row)
    return {q:items[0] for q,items in grouped.items() if len(items)==1}

source_ratings=keyed_unique(optional_table('player_rating'))
value_rows=C.defaultdict(list)
for row in optional_table('player_value'):
    q=s(row.get('player_qid'));season=s(row.get('season'))
    if re.fullmatch(r'Q\d+',q) and re.match(r'^\d{4}',season):
        value_rows[q].append(row)
def recent_value(q):
    rows=value_rows.get(q,[])
    if not rows:return None
    # Prefer the current European season (e.g. 2026–27) over a calendar-year
    # league when both exist, then use the latest season available.
    row=max(rows,key=lambda r:(int(re.match(r'^\d{4}',s(r.get('season'))).group()),bool(re.search(r'[-–—/]',s(r.get('season')))),s(r.get('season'))))
    try:value=float(row.get('value_eur'))
    except (TypeError,ValueError):return None
    return dict(eur=value,index=row.get('value_index'),season=s(row.get('season')))

def player(key,r):
    q=s(r.get('player_qid')); p=profiles.get(q,{}); b=births.get(q,{})
    raw=s(r.get('position'))
    rating=source_ratings.get(q,{})
    return dict(key=key,name=s(r['player']),nationality=s(r.get('nationality')),position=raw,birth=s(b.get('birth_date')) if b.get('precision')==11 else '',height=p.get('height_cm'),birthplace=s(p.get('birth_place')),shirt=s(r.get('shirt_number')),priorLeague=prior_league_record(q,s(r['club'])),profile=profile_evidence(p,club_history.get(q,[]),national_history.get(q,[])) if qid(q) else None,sourceRating=rating.get('rating'),sourceRatingTier=rating.get('tier'),sourceRatingPosition=rating.get('position'),sourceRatingEvidence={k:rating.get(k) for k in ('apps','goals','assists','caps','titles','stats_pts','caps_pts','titles_pts','awards_pts')} if rating else None,sourceValue=recent_value(q),source=wiki(r.get('source_title') or r['club'],s(r.get('source_lang')) or 'en'))
def gk(p):
    return bool(re.search(r'(^GK$|^G$|goalkeeper|kaleci|gardien|torwart|portero|portiere|guarda-redes)',p['position'],re.I))
members=C.defaultdict(set)
for r in read('club_season',True):
    code=s(r.get('competition'))
    if comps.get(code,{}).get('level') in (1,2,3,4): members[code].add(s(r['club']))
expected={'TUR-SL':18,'ENG-PL':20,'ENG-CH':24,'ESP-LL':20,'ESP-SD':22,'DEU-BL':18,'DEU-B2':18,'FRA-L1':18,'FRA-L2':18,'ITA-SA':20,'ITA-SB':20,'PRT-PL':18,'NLD-ED':18}
# Where source coverage is adequate, use a provisional double-round-robin model.
# Source presence is not proof of complete or current league membership.
leagues=[]; chosen_tiers=set(); chosen_clubs=set()
for code,titles in sorted(members.items(),key=lambda x:(x[0] not in expected,-len(x[1]),x[0])):
    c=comps[code]; cc=s(c.get('country_code')); level=int(c['level']); items=[]
    for title in sorted(titles):
        m=clubs.get(title,{})
        players=[player(k,r) for k,r in sorted(sq[title].items()) if len(locations[k])==1]
        candidate=sorted(coaches[title])
        logo=url(m.get('logo_commons_url') or m.get('logo_url'))
        items.append(dict(key=title,name=s(m.get('name_local') or m.get('name_en') or title),officialName=title,stadium=s(m.get('stadium')),city=s(m.get('city')),logo=logo,logoLicense=s(m.get('logo_license')),coach=candidate[0] if len(candidate)==1 else '',coachCandidates=candidate,source=wiki(title),players=players,sourceCount=len(sq[title]),ambiguousCount=len(sq[title])-len(players)))
    reasons=[]
    if not cc: reasons.append('Federasyon kodu eksik')
    if not 8<=len(items)<=24: reasons.append('Lig üye sayısı yetersiz veya takvim sınırı dışında')
    if code in expected and len(items)!=expected[code]: reasons.append('Beklenen lig üye sayısı uyuşmuyor')
    if any(len(x['players'])<14 or not any(gk(p) for p in x['players']) for x in items): reasons.append('Kadro veya kaleci kaydı yetersiz')
    if (cc,level) in chosen_tiers or titles & chosen_clubs: reasons.append('Lig veya kulüp üyeliği çakışıyor')
    playable=not reasons
    if playable:
        chosen_tiers.add((cc,level)); chosen_clubs.update(titles)
    leagues.append(dict(code=code,country=countries.get(cc,cc or 'Bilinmiyor'),countryCode=cc,tier=level,name=s(c.get('name_en') or code),playable=playable,reasons=reasons,clubs=items,expected=expected.get(code)))
leagues.sort(key=lambda x:(x['country']!='Türkiye',x['country'],x['tier'],x['code']))
active=[x for x in leagues if x['playable']]
assert len(active)>=5, f'Insufficient playable leagues: {len(active)}'
active_players=sum(len(c['players']) for l in active for c in l['clubs'])
assert active_players>=2000
assert len({p['key'] for l in active for c in l['clubs'] for p in c['players']})==active_players
data=dict(schema=2,season='2026/27',asOf='2026-12-09',generatedAt=str(today),source='OpenFootballBase Data 1.45.3 / Wikipedia / Wikidata / OpenFootball',sourceURL='https://github.com/florentfougeres/OpenFootballBase-Data',license='Wikipedia-derived data CC BY-SA 4.0 (attribution and share-alike); Wikidata CC0; OpenFootball public domain. Club image rights vary by source; no image files redistributed.',leagues=leagues)
out=pathlib.Path('public/world-data.js')
out.write_text('window.FD_WORLD='+json.dumps(data,ensure_ascii=False,default=str,separators=(',',':')).replace('</','<\\/')+';\n',encoding='utf8')
report=dict(countries=len({x['countryCode'] for x in leagues}),leagues=len(leagues),playableLeagues=len(active),playableCountries=len({x['countryCode'] for x in active}),clubs=sum(len(x['clubs']) for x in leagues),playableClubs=sum(len(x['clubs']) for x in active),playablePlayers=active_players,playersWithPriorLeague=sum(bool(p['priorLeague']) for l in active for c in l['clubs'] for p in c['players']),priorLeagueCoverageByLeague={l['code']:sum(bool(p['priorLeague']) for c in l['clubs'] for p in c['players']) for l in active},excluded=[dict(code=x['code'],reasons=x['reasons']) for x in leagues if not x['playable']],ambiguousIdentities=sum(len(v)>1 for v in locations.values()))
pathlib.Path('world-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
# Metadata-only candidates, never bundled in the published world payload.
candidates=[]
for l in active:
    for c in l['clubs']:
        for p in c['players']:
            raw=profiles.get(p['key'],{})
            if photo_status(raw)=='missing_license' and qid(p['key']):
                candidates.append(dict(qid=p['key'],name=p['name'],country=l['country'],url=s(raw.get('photo_url'))))
pathlib.Path('photo-candidates.json').write_text(json.dumps(candidates,ensure_ascii=False),encoding='utf8')
report['photoCoverageReasons']=dict(C.Counter(photo_status(profiles.get(p['key'],{})) if qid(p['key']) else 'missing_identity' for l in active for c in l['clubs'] for p in c['players']))
report['photoLicenseLabels']=dict(C.Counter(s(profiles.get(p['key'],{}).get('photo_license')) for l in active for c in l['clubs'] for p in c['players'] if profiles.get(p['key'],{}).get('photo_license')).most_common(12))
report['playersWithLicensedPhoto']=sum(bool((p.get('profile') or {}).get('photo')) for l in active for c in l['clubs'] for p in c['players'])
report['playersWithClubHistory']=sum(bool((p.get('profile') or {}).get('clubs')) for l in active for c in l['clubs'] for p in c['players'])
report['playersWithNationalHistory']=sum(bool((p.get('profile') or {}).get('national')) for l in active for c in l['clubs'] for p in c['players'])
pathlib.Path('world-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False,indent=2))
