// Emulates the per-page tests of the W3C Internationalization Checker (validator.w3.org/i18n-checker)
// over the static build: charset in the first 1024 bytes, no BOM, well-formed html lang and lang
// attributes, hreflang self-reference, x-default, reciprocity and target-language agreement, canonical.
// HTTP headers (Content-Type charset, Content-Language) are host-dependent: run the real checker after deploy.
// Usage: node scripts/w3c-i18n-check.mjs dist   (exits 1 on any issue)
import fs from 'fs'; import path from 'path';
const root = process.argv[2]; const SITE='https://coty.design';
const files=[]; (function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f); if(fs.statSync(p).isDirectory()) walk(p); else if(f.endsWith('.html')) files.push(p);}})(root);
const bcp=/^[a-z]{2,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|\d{3}))?$/;
const issues=[]; const alt={}; const pageLang={};
for(const f of files){
  const rel='/'+path.relative(root,f).replace(/index\.html$/,'').replace(/\/$/,''); const url=SITE+(rel==='/'?'/':rel);
  const buf=fs.readFileSync(f); const html=buf.toString('utf8');
  const add=m=>issues.push(`${rel||'/'}: ${m}`);
  if(buf[0]===0xEF&&buf[1]===0xBB) add('BOM present');
  const head1k=buf.subarray(0,1024).toString('latin1');
  if(!/<meta\s+charset=["']?utf-8["']?\s*\/?>/i.test(head1k)) add('meta charset utf-8 not in first 1024 bytes');
  if((html.match(/<meta[^>]+charset/gi)||[]).length>1) add('multiple charset declarations');
  if(/http-equiv=["']?content-language/i.test(html)) add('Content-Language meta (checker warns)');
  const hl=html.match(/<html[^>]*\slang="([^"]*)"/); if(!hl) {add('no html lang'); continue;}
  pageLang[url]=hl[1]; if(!bcp.test(hl[1])) add(`html lang not well-formed: ${hl[1]}`);
  const xl=html.match(/<html[^>]*xml:lang="([^"]*)"/); if(xl&&xl[1]!==hl[1]) add('xml:lang mismatch');
  for(const m of html.matchAll(/\slang="([^"]*)"/g)) if(!bcp.test(m[1])) add(`bad lang attr ${m[1]}`);
  if(/\sdir="(?!ltr|rtl|auto)/.test(html)) add('bad dir');
  const links=[...html.matchAll(/<link[^>]*rel="alternate"[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"|<link[^>]*hreflang="([^"]+)"[^>]*rel="alternate"[^>]*href="([^"]+)"/g)].map(m=>[m[1]||m[3],m[2]||m[4]]);
  const is404=/404/.test(rel);
  if(!is404){
    if(!links.length) add('no hreflang alternates');
    else {
      alt[url]=links;
      const self=links.find(([l,h])=>h===url); if(!self) add('no self-referencing hreflang'); else if(self[0]!==hl[1]&&self[0]!=='x-default') add(`self hreflang ${self[0]} ≠ html lang ${hl[1]}`);
      if(!links.some(([l])=>l==='x-default')) add('no x-default');
      for(const [l] of links) if(l!=='x-default'&&!bcp.test(l)) add(`bad hreflang ${l}`);
      const seen=new Set(); for(const [l] of links){ if(seen.has(l)) add(`duplicate hreflang ${l}`); seen.add(l);}
    }
    const can=html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/); if(!can) add('no canonical'); else if(can[1]!==url) add(`canonical ${can[1]} ≠ ${url}`);
  }
}
// reciprocity + target lang agreement
for(const [u,links] of Object.entries(alt)) for(const [l,h] of links){
  if(l==='x-default') continue;
  if(!(h in pageLang)) { issues.push(`${u}: hreflang ${l} → ${h} not in build`); continue; }
  if(pageLang[h]!==l) issues.push(`${u}: hreflang ${l} → page has lang ${pageLang[h]}`);
  if(alt[h] && !alt[h].some(([,b])=>b===u)) issues.push(`${u}: ${h} does not link back`);
}
console.log(`${files.length} pages checked; ${issues.length} issues`); for(const i of issues.slice(0,60)) console.log(' -',i);
if(issues.length) process.exit(1);
