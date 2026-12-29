const edition=labels=>Object.freeze(labels);
export const EDITIONS=Object.freeze({
  letter:edition(["Opening","Headline","Line","Margin","Caption","Break",
    "Note","Colophon","Frame","Index","Tail","Seal"]),
  specimen:edition(["Entry","Form","Stroke","Space","Counter","Detail",
    "Register","Pair","Rhythm","Plate","Credit","Close"]),
  almanac:edition(["Preface","Dawn","Noon","Dusk","Night","Interval",
    "Passage","Verse","Field","Trace","Afterword","End"]),
  folio:edition(["Cover","Spread","Column","Image","Inset","Footnote",
    "Sequence","Gloss","Proof","Contents","Folio","Back"])
});
export const DEFAULT=Object.freeze({edition:"letter",panels:4,direction:"ltr",first:"valley"});
export const PRESETS=Object.freeze({
  letter:DEFAULT,
  specimen:Object.freeze({edition:"specimen",panels:6,direction:"rtl",first:"mountain"}),
  almanac:Object.freeze({edition:"almanac",panels:3,direction:"ltr",first:"mountain"}),
  folio:Object.freeze({edition:"folio",panels:5,direction:"rtl",first:"valley"})
});
export function normalize(raw={}){
  const n=Number(raw.panels);
  return {
    edition:Object.hasOwn(EDITIONS,raw.edition)?raw.edition:"letter",
    panels:Number.isFinite(n)?Math.max(3,Math.min(6,Math.round(n))):4,
    direction:raw.direction==="rtl"?"rtl":"ltr",first:raw.first==="mountain"?"mountain":"valley"
  };
}
const opposite=x=>x==="valley"?"mountain":"valley";
export function arrange(raw){
  const s=normalize(raw),n=s.panels,labels=EDITIONS[s.edition];
  const face=back=>{
    const panels=Array.from({length:n},(_,i)=>{
      const logical=(back?n:0)+(s.direction==="ltr"?i+1:n-i);
      return {slot:i+1,physical:back?n-i:i+1,logical,label:labels[logical-1]};
    });
    const hinges=Array.from({length:n-1},(_,i)=>{
      const physical=back?n-i-1:i+1;
      const frontKind=physical%2?s.first:opposite(s.first);
      return {slot:i+1,physical,kind:back?opposite(frontKind):frontKind};
    });
    return {panels,hinges};
  };
  const front=face(false),back=face(true);
  const reading=[...front.panels.map(p=>({...p,face:"front"})),
    ...back.panels.map(p=>({...p,face:"back"}))].sort((a,b)=>a.logical-b.logical);
  return {...s,front,back,reading};
}
export function createBench(input=DEFAULT){
  let current=normalize(input),history=[];
  return Object.freeze({
    get state(){return {...current};},
    get depth(){return history.length;},
    apply(raw){
      const next=normalize(raw);
      if(JSON.stringify(next)===JSON.stringify(current)) return false;
      history.push(current);
      if(history.length>32) history.shift();
      current=next;
      return true;
    },
    undo(){
      if(!history.length) return false;
      current=history.pop();
      return true;
    },
    reset(){current=normalize(input);history=[];}
  });
}
