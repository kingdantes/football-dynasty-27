'use strict';
// Lossless save codec. Keeps historical player fields and unknown future keys intact.
function fdEncodeSave(raw){
 const s=JSON.parse(raw);if(!Array.isArray(s.players))return raw;
 const keys=[...new Set(s.players.flatMap(p=>Object.keys(p)))],attrKeys=[...new Set(s.players.flatMap(p=>Object.keys(p.attrs||{})))],attrSet=new Set(attrKeys);
 const rows=s.players.map(p=>keys.map(k=>{
  if(!Object.hasOwn(p,k))return null;
  if(k==='attrs'&&p.attrs&&Object.keys(p.attrs).every(x=>attrSet.has(x)))return {a:attrKeys.map(x=>Object.hasOwn(p.attrs,x)?p.attrs[x]:null)};
  return [p[k]];
 }));
 const {players,...rest}=s;
 return JSON.stringify({fdCodec:1,keys,attrKeys,rows,rest});
}
function fdDecodeSave(raw){
 const s=JSON.parse(raw);if(s.fdCodec!==1)return raw;
 if(!Array.isArray(s.keys)||!Array.isArray(s.rows)||!Array.isArray(s.attrKeys)||!s.rest)throw Error('Sıkıştırılmış kariyer biçimi geçersiz');
 const players=s.rows.map(r=>{if(!Array.isArray(r)||r.length!==s.keys.length)throw Error('Oyuncu kayıt satırı geçersiz');let p={};for(let i=0;i<r.length;i++){const v=r[i],k=s.keys[i];if(v===null)continue;if(k==='attrs'&&v.a){p[k]=Object.fromEntries(s.attrKeys.flatMap((a,j)=>v.a[j]===null?[]:[[a,v.a[j]]]));}else if(Array.isArray(v)&&v.length===1)Object.defineProperty(p,k,{value:v[0],writable:true,enumerable:true,configurable:true});else throw Error('Oyuncu alanı geçersiz')}return p});
 return JSON.stringify({...s.rest,players});
}
