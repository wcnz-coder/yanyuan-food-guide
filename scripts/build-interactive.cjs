const fs = require('node:fs/promises');
const path = require('node:path');
const {build} = require('esbuild');
const root=path.resolve(__dirname,'..');
function scopeCartoonCss(css){
  function splitTop(str, sep){
    const parts=[]; let cur='', depth=0, quote='';
    for(let i=0;i<str.length;i++){
      const ch=str[i];
      if(quote){cur+=ch;if(ch===quote&&str[i-1]!=='\\')quote='';continue}
      if(ch==='"'||ch==="'"){quote=ch;cur+=ch;continue}
      if(ch==='('||ch==='[') depth++;
      else if(ch===')'||ch===']') depth=Math.max(0,depth-1);
      else if(ch===sep&&depth===0){parts.push(cur);cur='';continue}
      cur+=ch;
    }
    if(cur) parts.push(cur);
    return parts;
  }
  function scopeSelector(sel){
    const s=sel.trim();
    if(!s) return s;
    if(/^html\b/.test(s)) return s.replace(/^html\b/,'html[data-theme="cartoon"]');
    if(/^#static-menu\b/.test(s)) return s.replace(/^#static-menu\b/,'#static-menu[data-theme="cartoon"]');
    if(/^\.ys(?![-\w])/.test(s)) return s.replace(/^\.ys(?![-\w])/,'.ys[data-theme="cartoon"]');
    return '.ys[data-theme="cartoon"] '+s;
  }
  function walk(text){
    let out='', i=0, n=text.length;
    while(i<n){
      if(text[i]==='/'&&text[i+1]==='*'){
        const end=text.indexOf('*/',i+2);
        out+=end<0?text.slice(i):text.slice(i,end+2);
        i=end<0?n:end+2;
        continue;
      }
      if(/\s/.test(text[i])){out+=text[i++];continue}
      const start=i;
      let quote='', depth=0;
      while(i<n){
        const ch=text[i];
        if(quote){if(ch===quote&&text[i-1]!=='\\')quote='';i++;continue}
        if(ch==='"'||ch==="'"){quote=ch;i++;continue}
        if(ch==='('||ch==='['){depth++;i++;continue}
        if(ch===')'||ch===']'){depth=Math.max(0,depth-1);i++;continue}
        if(depth===0&&(ch==='{'||ch===';')) break;
        i++;
      }
      if(i>=n){out+=text.slice(start);break}
      const header=text.slice(start,i).trim();
      if(text[i]===';'){out+=text.slice(start,i+1);i++;continue}
      let brace=1, j=i+1; quote='';
      while(j<n&&brace>0){
        const ch=text[j];
        if(quote){if(ch===quote&&text[j-1]!=='\\')quote='';j++;continue}
        if(ch==='"'||ch==="'"){quote=ch;j++;continue}
        if(ch==='{' ) brace++;
        else if(ch==='}') brace--;
        j++;
      }
      const body=text.slice(i+1,j-1);
      if(/^@keyframes\b/i.test(header)) out+=header+'{'+body+'}';
      else if(/^@media\b|^@supports\b/i.test(header)) out+=header+'{'+walk(body)+'}';
      else out+=splitTop(header,',').map(scopeSelector).join(', ')+'{'+body+'}';
      i=j;
    }
    return out;
  }
  return walk(css);
}

(async()=>{
  const src=await fs.readFile(path.join(root,'src','yanyuan.canvas.tsx'),'utf8');
  const asset=async name=>'data:image/webp;base64,'+(await fs.readFile(path.join(root,'assets',name+'.webp'))).toString('base64');
  const rawCartoon=(await fs.readFile(path.join(root,'src','paper-theme.css'),'utf8'))
    .replace('../assets/hero.webp',await asset('hero'));
  const appleSkin=await fs.readFile(path.join(root,'src','apple-theme.css'),'utf8');
  const skin=scopeCartoonCss(rawCartoon)+'\n'+appleSkin;
  const bubble=(await fs.readFile(path.join(root,'assets','yanyuan-bubble.woff2'))).toString('base64');
  const notes=(await fs.readFile(path.join(root,'assets','yanyuan-notes.woff2'))).toString('base64');
  const reading=(await fs.readFile(path.join(root,'assets','yanyuan-reading.woff2'))).toString('base64');
  const license=async name=>(await fs.readFile(path.join(root,'assets',name),'utf8')).replace(/[ \t]+$/gm,'').replace(/-->/g,'--&gt;');
  const bubbleLicense=await license('OFL-YanyuanBubble.txt');
  const notesLicense=await license('OFL-YanyuanNotes.txt');
  const readingLicense=await license('OFL-YanyuanReading.txt');
  const face=(name,encoded)=>'@font-face{font-family:"'+name+'";src:url(data:font/woff2;base64,'+encoded+') format("woff2");font-style:normal;font-weight:400;font-display:swap}';
  const typeStyle=face('Yanyuan Bubble',bubble)+'\n'+face('Yanyuan Notes',notes)+'\n'+face('Yanyuan Reading',reading);
  const favicon='data:image/png;base64,'+(await fs.readFile(path.join(root,'assets','favicon.png'))).toString('base64');
  const avatar=src.includes('__YANYUAN_AUTHOR_AVATAR__')?'data:image/jpeg;base64,'+(await fs.readFile(path.join(root,'assets','author-avatar.jpg'))).toString('base64'):'';
  const result=await build({
    absWorkingDir:root, stdin:{contents:"import React from 'react';import {createRoot} from 'react-dom/client';import App from './src/yanyuan.canvas.tsx';createRoot(document.querySelector('#root')).render(React.createElement(App));",resolveDir:root,loader:'jsx'},
    bundle:true, minify:true, write:false, jsx:'automatic',legalComments:'inline',target:'es2020',
    define:{'process.env.NODE_ENV':'"production"'},
    plugins:[{name:'standalone',setup(b){
      b.onLoad({filter:/yanyuan\.canvas\.tsx$/},()=>({contents:src
        .replace('__YANYUAN_AUTHOR_AVATAR__',avatar),loader:'tsx'}));
      b.onResolve({filter:/^cursor\/canvas$/},()=>({path:'canvas',namespace:'standalone'}));
      b.onLoad({filter:/.*/,namespace:'standalone'},()=>({resolveDir:root,loader:'js',contents:`
        import {useEffect,useState} from 'react';
        export {useMemo,useState} from 'react';
        export function useCanvasState(key,fallback){const [value,setValue]=useState(()=>{try{const x=JSON.parse(localStorage.getItem(key));return Array.isArray(x)?x.filter(n=>Number.isSafeInteger(n)&&n>=0):fallback}catch{return fallback}});useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}},[key,value]);return [value,setValue]}
      `}));
    }}]
  });
  const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
  const html='<!doctype html><html lang="zh-CN" data-theme="apple"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>燕园美食红黑榜｜个人试吃手记</title><link rel="icon" type="image/png" sizes="64x64" href="'+favicon+'"><!-- Yanyuan Bubble: subset of LongZhuTi.\n'+bubbleLicense+'\nYanyuan Notes: subset of Xiaolai.\n'+notesLicense+'\nYanyuan Reading: subset of LXGW WenKai Lite.\n'+readingLicense+'\n--><style>html,body,#root{margin:0;min-height:100%;background:#f5f5f7}html[data-theme="cartoon"],html[data-theme="cartoon"] body,html[data-theme="cartoon"] #root{background:#fffaf0}html{scroll-behavior:smooth} @media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}\n'+typeStyle+'\n'+skin+'</style></head><body><div id="root"></div><noscript>请启用 JavaScript 查看交互榜单。</noscript><script>'+js+'</script></body></html>';
  const out=path.join(root,'.build','interactive.html');
  await fs.mkdir(path.dirname(out),{recursive:true});
  await fs.writeFile(out,html,'utf8');
  console.log(out,Buffer.byteLength(html,'utf8'));
})().catch(e=>{console.error(e);process.exitCode=1});
