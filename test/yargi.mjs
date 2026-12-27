// SPDX-FileCopyrightText: 2026 Yunus Yıldırım <https://yunusyildirim.net>
// SPDX-License-Identifier: AGPL-3.0-only
// Önce: python -I -X utf8 2-hesapla.py olcum     Sonra bu klasörün üstünden: node --max-old-space-size=6000 test/yargi.mjs
// kavram ölçütlerini tam özet + başlık + anahtar sözcük üstünde uygular → veri/olcum-yargi.json
import fs from 'node:fs';import{Worker,isMainThread,parentPort,workerData as W}from'node:worker_threads';import{pathToFileURL as u}from'node:url';
const kok=process.cwd();const{SORGULAR}=await import(u(kok+'/test/sorgular.mjs'));const{katla}=await import(u(kok+'/web/arama.js'));
const duz=s=>' '+(katla(s).match(/[a-z0-9]+/g)||[]).join(' ')+' ';
if(isMainThread){const D=JSON.parse(fs.readFileSync('veri/olcum-metin.json'));const n=8,b=Math.ceil(D.length/n),R=SORGULAR.map(()=>({}));
 await Promise.all(Array.from({length:n},(_,k)=>new Promise((ok,no)=>{const w=new Worker(process.argv[1],{workerData:{d:D.slice(k*b,k*b+b),o:k*b}});w.on('message',m=>{m.forEach((l,q)=>l.forEach(([i,g])=>R[q][i]=g));ok()});w.on('error',no)})));
 const c={};SORGULAR.forEach((s,q)=>c[s[0]]=R[q]);fs.writeFileSync('veri/olcum-yargi.json',JSON.stringify(c));SORGULAR.forEach((s,q)=>{const v=Object.values(R[q]);console.log(String(v.filter(x=>x==2).length).padStart(5),String(v.length).padStart(6),s[0])})}
else{const K=SORGULAR.map(s=>s[2].map(k=>new RegExp(' (?:'+k.split('|').map(x=>{const son=x.endsWith('$');x=x.replace('$','').trim().replace(/-/g,' ');return x.split(' ').join('[a-z0-9]* ')+(son?' ':'')}).join('|')+')')));const r=SORGULAR.map(()=>[]);
 W.d.forEach(([b,o,a],i)=>{const t=duz(b+' . '+a.join(' . ')),h=t+duz(o);K.forEach((k,q)=>{if(k.every(x=>x.test(h)))r[q].push([W.o+i,k.every(x=>x.test(t))?2:1])})});parentPort.postMessage(r)}
