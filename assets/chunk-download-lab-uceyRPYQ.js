const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/chunk-jszip.min-DUqYiB4d.js","assets/chunk-rolldown-runtime-Dd_uD5pT.js"])))=>i.map(i=>d[i]);
import{i as e}from"./chunk-rolldown-runtime-Dd_uD5pT.js";import{a as t,i as n,t as r}from"./chunk-groups-BUqcvIki.js";var i=`/offline/`;async function a(e){let t=await fetch(e,{cache:`no-cache`});if(!t.ok)throw Error(`Не вдалося завантажити ${e} (${t.status})`);return t}function o(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(r.result),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}function s(e){return e.replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e])}function c(e){return`physlab-${e.slug}`}async function l(l,u=`auto`,d,f=0,p={}){d?.(`Готуємо файли…`);let[{default:m},h]=await Promise.all([t(()=>import(`./chunk-jszip.min-DUqYiB4d.js`).then(t=>e(t.default)),__vite__mapDeps([0,1])),a(`${i}manifest.json`).then(e=>e.json())]),g=h.labs[l.slug];if(!g)throw Error(`Цієї роботи немає в офлайн-збірці. Оновіть сайт.`);let _=c(l),v=new m,y=v.folder(_),b=``;for(let e of h.common){if(e.endsWith(`.css`)){b=await(await a(i+e)).text();continue}y.file(e,await(await a(i+e)).blob())}let x={},S=0;for(let e of g.images){d?.(`Картинки ${++S}/${g.images.length}…`);let t=await(await a(i+e)).blob();x[e.split(`/`).pop()]=await o(t)}y.file(`assets/images.js`,`window.__PHYSLAB_ASSETS__ = ${JSON.stringify(x)};\nwindow.__physlabAsset = function (f) { var n = f.split("/").pop(); return window.__PHYSLAB_ASSETS__[n] || "assets/" + n; };\n`);let C=`${r(l)} (${n(l)})`,w=JSON.stringify({slug:l.slug,graph:u,oop:f,...p.track===!0?{track:1}:{},...p.voice===!1?{voice:0}:{}});y.file(`index.html`,`<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${s(C)} — PhysLabs</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@500;600;700&family=Manrope:wght@400;500;600;700&display=swap" />
<style>${b.replace(/<\/style/gi,`<\\/style`)}</style>
<script>window.__PHYSLAB_OFFLINE__ = ${w};<\/script>
</head>
<body>
<div id="root"></div>
<noscript>Для роботи сторінки потрібно увімкнути JavaScript.</noscript>
<script src="assets/images.js"><\/script>
<script src="assets/app.js"><\/script>
</body>
</html>
`),y.file(`ЯК ВІДКРИТИ.txt`,[`PhysLabs — ${C}`,``,`1. Розпакуйте архів (правою кнопкою → «Видобути все» / «Розпакувати»).`,`2. Відкрийте файл index.html у браузері (Chrome, Edge, Firefox, Safari).`,`3. Заповніть роботу й натисніть «Скачати PDF». Готовий PDF надішліть учителю.`,``,`Сама сторінка працює без інтернету. Інтернет потрібен лише для відео,`,`онлайн-симуляцій (PhET тощо) та гарних шрифтів.`,`Не переносьте index.html окремо від папки assets.`,u===`auto`?``:`\nРежим графіка: ${u===`manual`?`учень будує графік на сторінці`:`фото графіка з аркуша`}.`].join(`\r
`)),d?.(`Пакуємо архів…`);let T=await v.generateAsync({type:`blob`,compression:`DEFLATE`}),E=URL.createObjectURL(T),D=document.createElement(`a`);D.href=E,D.download=`${_}${u===`auto`?``:`-${u}`}${f?`-oop${f}`:``}.zip`,document.body.appendChild(D),D.click(),D.remove(),window.setTimeout(()=>URL.revokeObjectURL(E),1e4)}export{l as downloadLabArchive};