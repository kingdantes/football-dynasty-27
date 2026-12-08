'use strict';
// Lossless save codec. Keeps historical player fields and unknown future keys intact.
function fdEncodeSave(raw){
 const s=JSON.parse(raw);if(!Array.isArray(s.players))return raw;
 const keySet=new Set(),attrSet=new Set();for(const p of s.players){for(const k of Object.keys(p))keySet.add(k);for(const k of Object.keys(p.attrs||{}))attrSet.add(k)}const keys=[...keySet],attrKeys=[...attrSet];
 const rows=s.players.map(p=>keys.map(k=>{
  if(!Object.hasOwn(p,k))return null;
  if(k==='attrs'&&p.attrs&&typeof p.attrs==='object'&&!Array.isArray(p.attrs)&&Object.values(p.attrs).every(x=>x!==null))return {a:attrKeys.map(x=>Object.hasOwn(p.attrs,x)?p.attrs[x]:null)};
  return [p[k]];
 }));
 const {players,...rest}=s;
 return JSON.stringify({fdCodec:1,keys,attrKeys,rows,rest});
}
function fdDecodeSave(raw){
 const s=JSON.parse(raw);if(!s||typeof s!=='object'||Array.isArray(s))throw Error('Kariyer kayıt nesnesi geçersiz');if(!Object.hasOwn(s,'fdCodec'))return raw;if(s.fdCodec!==1)throw Error('Desteklenmeyen kariyer kayıt kodlaması');
 if(!Array.isArray(s.keys)||!Array.isArray(s.rows)||!Array.isArray(s.attrKeys)||!s.rest||typeof s.rest!=='object'||Array.isArray(s.rest)||Object.hasOwn(s.rest,'players'))throw Error('Sıkıştırılmış kariyer biçimi geçersiz');
 if(s.keys.some(k=>typeof k!=='string')||s.attrKeys.some(k=>typeof k!=='string')||new Set(s.keys).size!==s.keys.length||new Set(s.attrKeys).size!==s.attrKeys.length)throw Error('Sıkıştırılmış kayıt alanları geçersiz');
 const players=s.rows.map(r=>{if(!Array.isArray(r)||r.length!==s.keys.length)throw Error('Oyuncu kayıt satırı geçersiz');let p={};for(let i=0;i<r.length;i++){const v=r[i],k=s.keys[i];if(v===null)continue;if(k==='attrs'&&v&&Array.isArray(v.a)&&v.a.length===s.attrKeys.length){p[k]=Object.fromEntries(s.attrKeys.flatMap((a,j)=>v.a[j]===null?[]:[[a,v.a[j]]]));}else if(Array.isArray(v)&&v.length===1)Object.defineProperty(p,k,{value:v[0],writable:true,enumerable:true,configurable:true});else throw Error('Oyuncu alanı geçersiz')}return p});
 return JSON.stringify({...s.rest,players});
}

// Validate references before activating an imported or cloud career.
// Old career versions may lack newer profile fields; those are migrated separately.
function fdSaveIntegrity(x){
 if(!x||!Number.isInteger(x.year)||x.year<1900||!Number.isInteger(x.week)||x.week<1||x.week>52)return 'Sezon veya hafta geçersiz.';
 if(!Array.isArray(x.clubs)||!Array.isArray(x.players)||!x.manager)return 'Kariyer verileri eksik.';
 const clubs=new Set(),players=new Set();
 for(const c of x.clubs){if(!c||!Number.isSafeInteger(c.id)||c.id<=0||clubs.has(c.id)||typeof c.name!=='string'||!c.name.trim()||typeof c.country!=='string'||!Number.isInteger(c.tier)||c.tier<1)return 'Kulüp kimliği, adı veya lig kademesi geçersiz.';clubs.add(c.id);
  if(!c.stats||!['p','w','d','l','gf','ga','pts'].every(k=>Number.isFinite(c.stats[k]))||!['cash','revenue','budget','debt','rep','quality'].every(k=>Number.isFinite(c[k]))||!c.ledger||typeof c.ledger!=='object')return 'Kulüp istatistikleri veya mali kayıtları eksik.';
 }
 if(x.manager.club!==0&&!clubs.has(x.manager.club))return 'Menajerin kulübü bulunamadı.';
 if(typeof x.manager.name!=='string'||!['age','cash','savings','salary','reputation'].every(k=>Number.isFinite(x.manager[k])))return 'Menajer bilgileri geçersiz.';
 let max=0;for(const p of x.players){if(!p||!Number.isSafeInteger(p.id)||p.id<=0||players.has(p.id)||p.club!==0&&!clubs.has(p.club)||typeof p.name!=='string'||!['GK','LB','CB','RB','DM','LM','CM','RM','AM','LW','ST','RW'].includes(p.pos))return 'Oyuncu kimliği, mevkisi veya kulüp bağlantısı geçersiz.';players.add(p.id);max=Math.max(max,p.id);
  if(!['age','ability','potential','fitness','morale','form','wage','value','contract','apps','goals','starts','injury'].every(k=>Number.isFinite(p[k]))||p.age<14||p.age>100||p.ability<0||p.ability>100||p.potential<0||p.potential>100||p.fitness<0||p.fitness>100||p.contract<0||p.injury<0)return 'Oyuncu özelliklerinde geçersiz değer bulundu.';
  if(x.worldVersion===5&&(!p.attrs||typeof p.attrs!=='object'||!p.careerTotals||!Array.isArray(p.careerLog)||!Number.isFinite(p.careerTotals.apps)||!Number.isFinite(p.careerTotals.goals)))return 'Oyuncu profil veya kariyer geçmişi eksik.';
 }
 if(x.worldVersion===5&&(!Number.isSafeInteger(x.nextId)||x.nextId<=max))return 'Yeni oyuncu kimlik sayacı geçersiz.';
 if(x.worldVersion===5&&(!Array.isArray(x.leagueConfig)||!x.leagueConfig.length))return 'Lig yapılandırması eksik.';
 return '';
}
const fdSaveBaseValid=valid;
valid=function(x){return !!fdSaveBaseValid(x)&&!fdSaveIntegrity(x)};
window.gameCloud.valid=valid;
