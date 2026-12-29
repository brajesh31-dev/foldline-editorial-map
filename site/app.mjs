import {PRESETS,createBench,arrange} from "./model.mjs";
const $=id=>document.getElementById(id),keys=["edition","panels","direction","first"];
const preset=location.hash.slice(1);
const bench=createBench(Object.hasOwn(PRESETS,preset)?PRESETS[preset]:PRESETS.letter);
const ns="http://www.w3.org/2000/svg";
function el(tag,attrs,text){
  const node=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs)) node.setAttribute(k,String(v));
  if(text!==undefined) node.textContent=text;
  return node;
}
function sync(){
  for(const k of keys) $(k).value=String(bench.state[k]);
  $("panels-out").textContent=$("panels").value;
}
function draw(id,face,n,back){
  const g=$(id),w=560/n;
  g.replaceChildren();
  for(const p of face.panels){
    const x=20+w*(p.slot-1);
    const group=el("g",{"data-logical":p.logical,"data-physical":p.physical,"data-slot":p.slot});
    group.append(el("rect",{x,y:24,width:w,height:128,fill:back?"#dad6ef":"#f2c579",
      stroke:"#241f24","stroke-width":1}));
    group.append(el("text",{x:x+w/2,y:66,"text-anchor":"middle","font-size":24,
      fill:"#241f24"},String(p.logical).padStart(2,"0")));
    group.append(el("text",{x:x+w/2,y:105,"text-anchor":"middle","font-size":12,
      fill:"#241f24"},"P"+p.physical));
    g.append(group);
  }
  for(const h of face.hinges){
    const x=20+w*h.slot;
    const group=el("g",{"data-hinge":h.physical,"data-kind":h.kind,"data-slot":h.slot});
    group.append(el("line",{x1:x,y1:12,x2:x,y2:166,stroke:"#812f3d","stroke-width":3,
      "stroke-dasharray":h.kind==="valley"?"3 6":"10 4"}));
    group.append(el("text",{x,y:185,"text-anchor":"middle","font-size":12,
      fill:"#812f3d"},h.kind==="valley"?"V":"M"));
    g.append(group);
  }
}
function render(msg){
  const m=arrange(bench.state),list=$("reading");
  draw("front",m.front,m.panels,false);
  draw("back",m.back,m.panels,true);
  list.replaceChildren();
  for(const p of m.reading){
    const row=document.createElement("li");
    row.dataset.logical=String(p.logical);
    row.textContent=p.logical+". "+p.label+" · "+p.face+" slot "+p.slot+" · physical P"+p.physical;
    list.append(row);
  }
  $("front-order").textContent=m.front.panels.map(p=>p.logical).join(" · ");
  $("back-order").textContent=m.back.panels.map(p=>p.logical).join(" · ");
  $("front-hinges").textContent=m.front.hinges.map(h=>h.kind==="valley"?"V":"M").join(" · ");
  $("back-hinges").textContent=m.back.hinges.map(h=>h.kind==="valley"?"V":"M").join(" · ");
  $("count").textContent=m.panels*2;
  $("applied").textContent=m.edition+" / "+m.direction.toUpperCase()+" / "+m.first;
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("status").textContent=msg;
}
$("form").addEventListener("input",()=>{
  $("panels-out").textContent=$("panels").value;
  $("status").textContent="Draft changed. Apply to register the map.";
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const next=Object.fromEntries(keys.map(k=>[k,$(k).value]));
  const changed=bench.apply(next);
  sync();
  render(changed?"Panel map registered.":"No change.");
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous panel map restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  sync();
  render("Opening panel map restored.");
});
sync();
render("Opening panel map.");
