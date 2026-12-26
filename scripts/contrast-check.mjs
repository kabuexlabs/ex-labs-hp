// 背景とほぼ同じ色で読めない文字（コントラスト比 2 未満）を、全ページのスマホ幅で探す（2026-12-26。冒頭のリンクが青地に青で消えていた不具合をきっかけに追加）。
// 使い方：npm run build → node scripts/serve-build.mjs（別の端末）→ node scripts/contrast-check.mjs [パスの正規表現]
// .sr-only（読み上げ用に隠した文字）と、写真の上の文字の一部は候補に出ても問題ない。目で確かめる。
import { createRequire } from 'node:module'; const { chromium } = await import('playwright').catch(() => createRequire('/opt/node-tools/')('playwright')); const B='http://127.0.0.1:4400';
const re=process.argv[2]; let urls=[...(await (await fetch(B+'/sitemap.xml')).text()).matchAll(/<loc>https:\/\/kabuexlabs\.com([^<]*)<\/loc>/g)].map(m=>m[1]||'/'); if(re)urls=urls.filter(u=>new RegExp(re).test(u));
const b=await chromium.launch(); const bad=[]; const q=[...urls];
await Promise.all(Array.from({length:8},async()=>{const p=await b.newPage({viewport:{width:390,height:850}});await p.route('**/*',r=>['image','media','font'].includes(r.request().resourceType())?r.abort():r.continue());let u;while((u=q.shift())){try{await p.goto(B+u,{waitUntil:'load'});await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important}'});const r=await p.evaluate(()=>{
 const P=s=>{const m=s.match(/[\d.]+/g);if(!m)return null;const v=m.map(Number);if(/^color\(/.test(s))return[v[0]*255,v[1]*255,v[2]*255,v[3]??1];return[v[0],v[1],v[2],v[3]??1]};
 const L=c=>{const f=c.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const out=[];const seen=new Set();
 const w=document.createTreeWalker(document.querySelector('main')??document.body,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){const t=n.textContent.trim();if(t.length<2)continue;const e=n.parentElement;if(!e||e.closest('script,style,noscript,svg,select,option,[aria-hidden=true]'))continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')continue;const g=document.createRange();g.selectNodeContents(n);const rc=g.getBoundingClientRect();if(rc.width<4||rc.height<4)continue;if(cs.webkitTextFillColor&&P(cs.webkitTextFillColor)?.[3]===0)continue;
  let bg=null,x=e,img=false;while(x){const s=getComputedStyle(x);if(s.backgroundImage!=='none'&&!/repeating|data:/.test(s.backgroundImage)){img=true;const m=P(s.backgroundColor);if(!m||m[3]<.9)break;}const c=P(s.backgroundColor);if(c&&c[3]>=.9){bg=c;break;}x=x.parentElement;}
  if(!bg){if(img)continue;bg=[255,255,255,1];}
  const fg=P(cs.color);if(!fg)continue;const a=fg[3];const m=[0,1,2].map(i=>fg[i]*a+bg[i]*(1-a));const l1=L(m),l2=L(bg);const k=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
  if(k<2){const key=e.tagName+'.'+(e.className||e.parentElement.className);const id=key+t.slice(0,18);if(seen.has(id))continue;seen.add(id);out.push([key.slice(0,46),t.slice(0,24),+k.toFixed(2)]);}}
 return out});if(r.length)bad.push([u,r]);}catch(e){bad.push([u,String(e).slice(0,80)])}}}));
await b.close(); console.log(urls.length,'pages;',bad.length,'with unreadable text'); const g={};for(const [u,r] of bad){if(typeof r==='string'){console.log(u,r);continue;}for(const x of r){(g[x[0]]??=[]).push(u+' 「'+x[1]+'」'+x[2]);}}
for(const [k,v] of Object.entries(g).sort((a,b)=>b[1].length-a[1].length))console.log(k,v.length,'\n   ',v.slice(0,4).join('\n    '));
