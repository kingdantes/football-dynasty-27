"""Build a dated, attributed world snapshot; never invent real player identities."""
import collections as C, datetime as D, json, pathlib, re, sys, urllib.parse
import duckdb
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
today=D.date(2026,12,8)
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
def player(key,r):
    q=s(r.get('player_qid')); p=profiles.get(q,{}); b=births.get(q,{})
    raw=s(r.get('position'))
    return dict(key=key,name=s(r['player']),nationality=s(r.get('nationality')),position=raw,birth=s(b.get('birth_date')) if b.get('precision')==11 else '',height=p.get('height_cm'),birthplace=s(p.get('birth_place')),shirt=s(r.get('shirt_number')),source=wiki(r.get('source_title') or r['club'],s(r.get('source_lang')) or 'en'))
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
data=dict(schema=1,season='2026/27',asOf=str(today),source='OpenFootballBase Data 1.40.0 / Wikipedia / Wikidata',sourceURL='https://github.com/florentfougeres/OpenFootballBase-Data',license='Wikipedia CC BY-SA 4.0; Wikidata CC0. Logo rights vary by source; no image files redistributed.',leagues=leagues)
out=pathlib.Path('public/world-data.js')
out.write_text('window.FD_WORLD='+json.dumps(data,ensure_ascii=False,default=str,separators=(',',':')).replace('</','<\\/')+';\n',encoding='utf8')
report=dict(countries=len({x['countryCode'] for x in leagues}),leagues=len(leagues),playableLeagues=len(active),playableCountries=len({x['countryCode'] for x in active}),clubs=sum(len(x['clubs']) for x in leagues),playableClubs=sum(len(x['clubs']) for x in active),playablePlayers=active_players,excluded=[dict(code=x['code'],reasons=x['reasons']) for x in leagues if not x['playable']],ambiguousIdentities=sum(len(v)>1 for v in locations.values()))
pathlib.Path('world-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False,indent=2))
