const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/foldline-editorial-map/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent();
  await page.locator("#front rect").first().waitFor({state:"visible"});
  async function receipt(front,back,fh,bh){
    const n=front.length;
    assert.equal(await read("count"),String(n*2));
    for(const [side,order,hinges] of [["front",front,fh],["back",back,bh]]){
      assert.equal(await read(side+"-order"),order.join(" · "));
      assert.equal(await read(side+"-hinges"),hinges.join(" · "));
      const cells=await page.locator("#"+side+" g[data-logical]").evaluateAll(es=>es.map(e=>{
        const r=e.querySelector("rect"),b=r.getBoundingClientRect();
        return {p:Number(e.dataset.physical),l:Number(e.dataset.logical),slot:Number(e.dataset.slot),
          x:Number(r.getAttribute("x")),w:Number(r.getAttribute("width")),
          width:b.width,height:b.height,fill:getComputedStyle(r).fill};
      }));
      assert.equal(cells.length,n);
      for(const [i,c] of cells.entries()){
        assert.equal(c.slot,i+1);
        assert.equal(c.p,side==="front"?i+1:n-i);
        assert.equal(c.l,order[i]);
        assert.ok(Math.abs(c.x-(20+560/n*i))<1e-7&&Math.abs(c.w-560/n)<1e-7);
        assert.ok(c.width>0&&c.height>0);
        assert.equal(c.fill,side==="front"?"rgb(242, 197, 121)":"rgb(218, 214, 239)");
      }
      const h=await page.locator("#"+side+" g[data-hinge]").evaluateAll(es=>es.map(e=>{
        const line=e.querySelector("line"),style=getComputedStyle(line);
        return {p:Number(e.dataset.hinge),kind:e.dataset.kind,length:line.getTotalLength(),
          x:Number(line.getAttribute("x1")),stroke:style.stroke,dash:style.strokeDasharray};
      }));
      assert.equal(h.length,n-1);
      for(const [i,c] of h.entries()){
        assert.equal(c.p,side==="front"?i+1:n-i-1);
        assert.equal(c.kind,hinges[i]==="V"?"valley":"mountain");
        assert.ok(c.length>0&&c.stroke==="rgb(129, 47, 61)");
        assert.ok(Math.abs(c.x-(20+560/n*(i+1)))<1e-7);
        assert.ok(c.dash.includes(hinges[i]==="V"?"3px":"10px"));
      }
    }
    assert.deepEqual(await l("reading").locator("li").evaluateAll(es=>es.map(e=>Number(e.dataset.logical))),
      Array.from({length:2*n},(_,i)=>i+1));
  }
  await receipt([1,2,3,4],[5,6,7,8],["V","M","V"],["M","V","M"]);
  assert.equal(await l("reading").locator("li").first().textContent(),"1. Opening · front slot 1 · physical P1");
  const original=await l("front").innerHTML();
  await l("panels").focus();
  await page.keyboard.press("End");
  await l("edition").selectOption("specimen");
  await l("direction").selectOption("rtl");
  await l("first").selectOption("mountain");
  assert.equal(await l("front").innerHTML(),original);
  const apply=page.getByRole("button",{name:"Apply map"});
  if(width<=390) await apply.tap(); else await apply.click();
  await receipt([6,5,4,3,2,1],[12,11,10,9,8,7],["M","V","M","V","M"],["V","M","V","M","V"]);
  assert.equal(await read("history"),"1");
  assert.equal(await l("reading").locator("li").first().textContent(),"1. Entry · front slot 6 · physical P6");
  assert.equal(await l("reading").locator("li").last().textContent(),"12. Close · back slot 1 · physical P6");
  await l("direction").selectOption("ltr");
  await apply.click();
  await receipt([1,2,3,4,5,6],[7,8,9,10,11,12],["M","V","M","V","M"],["V","M","V","M","V"]);
  await l("undo").click();
  await receipt([6,5,4,3,2,1],[12,11,10,9,8,7],["M","V","M","V","M"],["V","M","V","M","V"]);
  await l("reset").click();
  await receipt([1,2,3,4],[5,6,7,8],["V","M","V"],["M","V","M"]);
  assert.ok(await l("undo").isDisabled());
  await fit(page,width,motion);
  await page.goto(url+"work.html");
  await page.getByRole("link",{name:"Open Almanac / three ↗"}).click();
  await page.waitForURL("**/bench.html#almanac");
  await page.locator("#front rect").first().waitFor({state:"visible"});
  await receipt([1,2,3],[4,5,6],["M","V"],["M","V"]);
  assert.equal(await l("panels").inputValue(),"3");
  assert.equal(await l("reading").locator("li").last().textContent(),"6. Interval · back slot 3 · physical P1");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try {
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [1280,768,390,320]) {
      for(const motion of ["reduce","no-preference"]) await journey(browser,url,width,motion);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
