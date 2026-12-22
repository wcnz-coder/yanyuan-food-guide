const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright-core');
const filename=path.resolve(process.env.GUIDE_HTML || path.join(__dirname,'../index.html'));
const updated=true;
const engine=process.argv[2]||'chromium';
const baseline=process.env.GUIDE_BASELINE==='1';
const total=baseline?64:91;
const counts=baseline?[20,28,16]:[33,39,19];
const hash=baseline?'a2114bb36375376dff4625729c8fa914cef9e593a8590e93a5b8fddba398c057':createHash('sha256').update(readFileSync(path.join(__dirname,'../assets/author-avatar.jpg'))).digest('hex');
const newItems=[
  ['农园 · 三楼','烧椒肥牛',4],['农园 · 三楼','鸭血粉丝',3],['家园 · 三楼','麻辣烫',3],
  ['3W','照烧鸡排饭',3],['全家','照烧脆骨丸',4],['全家','韩式甜辣年糕串',3],
  ['29地下甜工社','红油青柠千层',3],['小北奶站','草莓牛奶',4],['教师之家','炙烤熔岩酸奶芝士蛋糕',5],
  ['教师之家 · 台湾美食节','宝岛盐酥鸡',4],['教师之家','小卤肉河粉',3],['教师之家','大肠包小肠',2],
  ['教师之家','台式卤肉饭',4],['教师之家','抹茶栗子蒙布朗',4],['教师之家','士林炸鸡排',3],
  ['艺园 · 二楼','脱骨辣子鸡',3],['艺园 · 二楼','麻辣牛肉方便面',3],['29地下甜工社','奥利奥巧克力毛巾卷',4],
  ['艺园 · 二楼','剁椒炒蛋',4],['学一','苹果糖',4],['29地下','麻糍',4],
  ['艺园 · 二楼','蛋炒饭',2],['餐车','香辣鸡腿饭加海带红烧肉',3],['家园 · 三楼','炒烤肉饭',3],
  ['艺园 · 一楼','黄焖排骨（辣）',5],['29地下甜工社','岩烧芋泥（名称待确认）',2],['勺西','乳酪蛋糕',4],
];
const fuzzyCases=[['擂饭','擂椒饭'],['南瓜燕麦奈','南瓜燕麦奶'],['土耳其烤肉羊','土耳其烤羊肉'],['勺西 烤羊','土耳其烤羊肉']];
(async()=>{
  const safari=engine==='webkit';
  const browser=await (safari?webkit:chromium).launch(safari?{headless:true}:{headless:true,executablePath:process.env.CHROMIUM_PATH});
  try{
    for(const javaScriptEnabled of [false,true]){
      const ctx=await browser.newContext({...devices[safari?'iPhone 13':'Pixel 7'],javaScriptEnabled,offline:true,reducedMotion:'reduce'});
      try{
        const page=await ctx.newPage(),errors=[],external=[];
        page.on('pageerror',e=>errors.push(String(e)));
        page.on('request',r=>{if(/^https?:/i.test(r.url()))external.push(r.url())});
        await page.goto(pathToFileURL(filename).href);
        const root=page.locator(javaScriptEnabled?'#root main.ys':'#static-menu');
        await root.waitFor();
        if(javaScriptEnabled) await page.locator('#static-menu').waitFor({state:'detached'});
        if(!baseline){
          const favicon=page.locator('head link[rel="icon"]');
          assert.equal(await favicon.count(),1);
          assert.equal(await favicon.getAttribute('type'),'image/png');
          assert.equal(await favicon.getAttribute('sizes'),'64x64');
          const expectedIcon=readFileSync(path.join(__dirname,'../assets/favicon.png')).toString('base64');
          assert.equal(await favicon.getAttribute('href'),'data:image/png;base64,'+expectedIcon);
          const iconSize=await favicon.evaluate(async link=>{
            const img=new Image();
            img.src=link.href;
            await img.decode();
            return [img.naturalWidth,img.naturalHeight];
          });
          assert.deepEqual(iconSize,[64,64]);
          console.log('Favicon: 64x64 embedded PNG decodes; JavaScript '+(javaScriptEnabled?'on':'off')+'.');
        }
        const cards=root.locator('.ys-card');
        assert.equal(await cards.count(),total);
        assert.deepEqual(await Promise.all(['red','mid','black'].map(t=>root.locator('.ys-card[data-tier="'+t+'"]').count())),counts);
        const rows=await cards.evaluateAll(els=>els.map(el=>[el.querySelector('.ys-local').textContent,el.querySelector('h3').textContent,Number(el.querySelector('.ys-score').getAttribute('aria-label').split(' ')[0])]));
        for(const [place,name,rating] of newItems) assert.equal(rows.filter(r=>r[0]===place&&r[1]===name&&r[2]===rating).length,baseline?0:1,name);
        if(!baseline){
          assert.equal(await page.title(),'燕园美食红黑榜｜个人试吃手记');
          const brokenLinks=await root.locator('a[href^="#"]').evaluateAll(links=>
            links.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash));
          assert.deepEqual(brokenLinks,[]);
          assert.equal((await root.locator('.ys-top').textContent()).trim(),'个人试吃手记');
          assert.equal((await root.locator('.ys-footer').textContent()).trim(),'个人试吃手记');
          assert.ok(!(await root.textContent()).includes('饭点编辑部'));
          assert.equal(await root.getAttribute('data-theme'),'apple');
          assert.equal(await root.locator('.ys-apple-card3d').count(),1);
        }else{
          assert.equal(await root.locator('.ys-byline strong').textContent(),'灰皂沫.🛁');
        }
        assert.equal(await root.locator('.ys-special').filter({hasText:'炙烤熔岩酸奶芝士蛋糕'}).count(),baseline?0:1);
        assert.equal(await root.locator('.ys-special').filter({hasText:'黄焖排骨（辣）'}).count(),baseline?0:1);
        assert.equal(await root.locator('.ys-special').count(),baseline?4:6);
        if(!baseline){
          assert.equal(await root.locator('.ys-special .ys-plate, .ys-special img').count(),0);
          assert.equal(await root.locator('.ys-special-meta .ys-score[aria-label="5 星"]').count(),6);
          if(javaScriptEnabled){
            const carousel=root.locator('.ys-specials');
            await root.getByRole('button',{name:'下一组精选'}).click();
            await page.waitForFunction(()=>document.querySelector('.ys-specials').scrollLeft>100);
            await root.getByRole('button',{name:'上一组精选'}).click();
            await page.waitForFunction(()=>document.querySelector('.ys-specials').scrollLeft<3);
            await root.getByRole('button',{name:'上一组精选'}).click();
            await page.waitForFunction(()=>{
              const r=document.querySelector('.ys-specials');
              return r.scrollWidth-r.clientWidth-r.scrollLeft<3;
            });
            await root.getByRole('button',{name:'下一组精选'}).click();
            await page.waitForFunction(()=>document.querySelector('.ys-specials').scrollLeft<3);
            await carousel.locator('.ys-special').first().click();
            assert.equal(await cards.first().locator('h3').textContent(),'擂椒饭');
            await root.locator('.ys-reset').click();
            await root.locator('.ys-lucky').click();
            assert.equal(await root.locator('.ys-pick').count(),1);
            assert.match(await root.locator('.ys-pick small').textContent(),/[45] 星/);
            await root.locator('.ys-dismiss').click();
            await root.locator('.ys-strip button').last().click();
            assert.equal(await cards.count(),counts[2]);
            assert.ok(await root.locator('.ys-random').isDisabled());
            await root.locator('.ys-reset').click();
            await cards.first().locator('.ys-book').click();
            await root.locator('.ys-saved').click();
            assert.equal(await cards.count(),1);
            await cards.first().locator('.ys-book').click();
            assert.equal(await cards.count(),0);
            await root.locator('.ys-reset').click();
            assert.equal(await cards.count(),total);

            // Switch to original Cartoon theme via bottom-right corner dock and verify all cartoon invariants
            await page.getByRole('button',{name:'卡通风',exact:true}).click();
            assert.equal(await root.getAttribute('data-theme'),'cartoon');
            assert.equal(await root.locator('.ys-apple-card3d').count(),0);
            const signatureStyle=await root.evaluate(async el=>{
              await document.fonts.ready;
              const header=el.querySelector('.ys-top');
              const shell=el.querySelector('.ys-shell');
              const label=header.querySelector('.ys-byline');
              const footer=el.querySelector('.ys-footer > span');
              const {width}=header.getBoundingClientRect();
              const gutterDiff=Math.abs((header.getBoundingClientRect().left-shell.getBoundingClientRect().left)
                -(shell.getBoundingClientRect().right-header.getBoundingClientRect().right));
              return {width,gutterDiff,headerFont:getComputedStyle(label).fontFamily,footerFont:getComputedStyle(footer).fontFamily};
            });
            assert.ok(signatureStyle.width<280 && signatureStyle.gutterDiff<2,JSON.stringify(signatureStyle));
            assert.equal(signatureStyle.headerFont.split(',')[0].replaceAll('"',''),'Yanyuan Reading');
            assert.equal(signatureStyle.headerFont,signatureStyle.footerFont);
            const colorChecks={
              red:['rgb(255, 244, 239)','rgb(232, 93, 77)','rgb(255, 190, 59)'],
              mid:['rgb(255, 251, 239)','rgb(235, 165, 43)','rgb(247, 184, 49)'],
              black:['rgb(247, 244, 251)','rgb(123, 112, 139)','rgb(147, 136, 163)']
            };
            for(const [tier,palette] of Object.entries(colorChecks)){
              const values=await root.locator('.ys-card[data-tier="'+tier+'"]').first().evaluate(card=>{
                const style=getComputedStyle(card);
                return [style.backgroundColor,style.borderTopColor,getComputedStyle(card.querySelector('.ys-star.is-on')).fill];
              });
              assert.deepEqual(values,palette);
            }
            {
              const [selector,file]=['.ys-figure','hero.webp'];
              const img=await root.locator(selector).first().evaluate(async el=>{
                const src=getComputedStyle(el).backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'');
                const pic=new Image(); pic.src=src; await pic.decode();
                return [pic.naturalWidth,pic.naturalHeight,src.split(',')[1]];
              });
              assert.deepEqual(img.slice(0,2),[1536,1024]);
              assert.ok(readFileSync(path.join(__dirname,'../assets',file)).equals(Buffer.from(img[2],'base64')));
            }
            const cartoonWidths=await page.locator('html').evaluate(e=>[e.scrollWidth,e.clientWidth]);
            assert.equal(cartoonWidths[0],cartoonWidths[1]);
            // Reload verifies localStorage persistence of cartoon theme, then switch back to Apple
            await page.reload();
            await root.waitFor();
            assert.equal(await root.getAttribute('data-theme'),'cartoon');
            await page.getByRole('button',{name:'苹果风',exact:true}).click();
            assert.equal(await root.getAttribute('data-theme'),'apple');
            assert.equal(await root.locator('.ys-apple-card3d').count(),1);
          }else{
            assert.equal(await root.locator('.ys-specials a').count(),6);
            assert.equal(await root.locator('button').count(),0);
          }
          console.log('Dual-theme (Apple + Cartoon), cover, 6 featured cards and '+(javaScriptEnabled?'carousel, dish links, random, tier shortcuts, theme persistence & favorites OK.':'static navigation OK.'));
        }
        const avatar=root.locator('img[alt="作者头像"]');
        assert.equal(await avatar.count(),updated?1:0);
        if(updated){
          const src=await avatar.getAttribute('src');
          assert.match(src,/^data:image\/jpeg;base64,/);
          assert.equal(createHash('sha256').update(Buffer.from(src.split(',')[1],'base64')).digest('hex'),hash);
          await avatar.evaluate(img=>img.decode());
          assert.ok(await avatar.evaluate(img=>img.naturalWidth>0));
          await avatar.isVisible().then(assert.ok);
        }
        const widths=await page.locator('html').evaluate(e=>[e.scrollWidth,e.clientWidth]);
        assert.equal(widths[0],widths[1]);
        if(javaScriptEnabled){
          const q=page.getByRole('searchbox',{name:'搜索菜名或口味'});
          const title=cards.locator('h3');
          const results=[];
          for(const [input,want] of fuzzyCases){
            await q.fill(input);
            if(updated) assert.equal(await title.first().textContent(),want);
            else if(input!=='勺西 烤羊') assert.equal(await cards.count(),0);
            else assert.equal(await title.first().textContent(),want);
            results.push(input+' → '+(await title.first().count()?await title.first().textContent():'无结果'));
          }
          await q.fill('南瓜燕麦奶');
          assert.equal(await title.first().textContent(),'南瓜燕麦奶');
          if(updated){
            await q.fill('南瓜燕麦奈');
            await page.getByRole('combobox',{name:'用餐地点'}).selectOption('勺西');
            assert.equal(await cards.count(),0);
            await page.getByRole('combobox',{name:'用餐地点'}).selectOption('老光华楼');
            assert.equal(await title.first().textContent(),'南瓜燕麦奶');
            await page.getByRole('button',{name:'黑榜 · 1–2 星'}).click();
            assert.equal(await cards.count(),0);
            await page.getByRole('button',{name:'清空筛选'}).click();
            await q.fill('甜甜圈火箭发动机');
            assert.equal(await cards.count(),0);
            await page.getByRole('button',{name:'清空筛选'}).click();
            assert.equal(await cards.count(),total);
            if(!baseline){
              await page.getByRole('button',{name:'教师之家专场',exact:true}).click();
              assert.equal(await cards.count(),7);
              await q.fill('炙烤熔岩酸奶芝士蛋羔');
              assert.equal(await cards.first().locator('h3').textContent(),'炙烤熔岩酸奶芝士蛋糕');
              await page.getByRole('button',{name:'清空筛选'}).click();
            }
            if(process.env.CAPTURE_AVATAR==='1'&&!safari){
              await page.evaluate(()=>window.scrollTo(0,0));
              await page.screenshot({path:path.join(__dirname,'../.build/author-mobile-review.png'),scale:'css'});
            }
          }
          console.log(engine+' JS on: '+results.join('；')+'；精确全名命中；作者头像='+Number(updated)+(updated?'；地点、星级过滤和无关词检查通过。':'。'));
        }else{
          await page.getByRole('link',{name:/黑榜/}).click();
          assert.match(page.url(),/#read-black$/);
          console.log(engine+' JS off: '+total+' cards; 作者头像='+Number(updated)+'; anchor works; '+widths[1]+'px.');
        }
        assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
        console.log('Checked '+total+' cards ('+counts.join('/')+'), '+(baseline?0:newItems.length)+' new entries, and avatar SHA256 '+hash);
      }finally{await ctx.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
