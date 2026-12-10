import { useState } from "react";
import { Download, Eye, SlidersHorizontal, Sparkles } from "lucide-react";

type K="score"|"accuracy"|"combo"|"pp"|"count300"|"count100"|"count50"|"miss";
const labels:Record<K,string>={score:"Score",accuracy:"Accuracy",combo:"Max combo",pp:"DPP",count300:"300",count100:"100",count50:"50",miss:"Miss"};
const initial:Record<K,string>={score:"",accuracy:"",combo:"",pp:"",count300:"",count100:"",count50:"",miss:""};

export default function App(){
 const [bgImage,setBgImage]=useState("");
 const [bgName,setBgName]=useState("");
 const [pfpImage,setPfpImage]=useState("");
 const [pfpName,setPfpName]=useState("");
 const [player,setPlayer]=useState(""),[map,setMap]=useState(""),[diff,setDiff]=useState(""),[mapper,setMapper]=useState("");
 const [artist,setArtist]=useState("");
 const [rank,setRank]=useState(""),[hdRank,setHdRank]=useState(""),[mods,setMods]=useState(""),[country,setCountry]=useState("Colombia"),[national,setNational]=useState("#2"),[global,setGlobal]=useState("#392"),[playerPp,setPlayerPp]=useState("");
 const [mapStatus,setMapStatus]=useState("Ranked");
 const [csSpeed,setCsSpeed]=useState<number>(1.5);
 const [diffList,setDiffList]=useState<{id:string;name:string;color:string}[]>([]);
 const [selectedDiffId,setSelectedDiffId]=useState<string>("");
 const addDiff=()=>{const n=newDiffName.trim();if(!n)return;const created={id:`d-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,name:n,color:newDiffColor};setDiffList(prev=>[...prev,created]);setSelectedDiffId(created.id);setDiff(n);setNewDiffName("");};
 const selectPlayedDiff=(id:string)=>{setSelectedDiffId(id);const found=diffList.find(item=>item.id===id);if(found)setDiff(found.name);};
 const removeDiff=(id:string)=>setDiffList(prev=>{const next=prev.filter(item=>item.id!==id);if(selectedDiffId===id)setSelectedDiffId(next[0]?.id||"");return next;});
 const moveDiff=(idx:number,dir:-1|1)=>setDiffList(prev=>{const target=idx+dir;if(target<0||target>=prev.length)return prev;const next=[...prev];const [item]=next.splice(idx,1);next.splice(target,0,item);return next;});
 const updateDiffColor=(id:string,color:string)=>setDiffList(prev=>prev.map(item=>item.id===id?{...item,color}:item));
 const [newDiffName,setNewDiffName]=useState("");
 const [newDiffColor,setNewDiffColor]=useState("#6ce5b1");
 const countries=["Colombia","México","Argentina","Chile","Perú","España","Estados Unidos","Brasil","Japón","Corea del Sur","Canadá","Reino Unido"];
 const statusOptions=["Ranked","Loved","Approved","Qualified","Graveyard"];
 const modOptions=["EZ","NF","HT","HR","SD","DT","NC","HD","FL","RX","AP","PF","CS"];
 const normalizedModText=mods.toUpperCase();
 const tokenMatches=normalizedModText.match(/[A-Z]{2,4}/g)||[];
 const activeMods:string[]=Array.from(new Set(tokenMatches));
 const hasHd=activeMods.includes("HD");
 const hasCs=activeMods.includes("CS")||/\bCS\b/.test(normalizedModText);
 const formatModsDisplay=(raw:string,speedVal:number,csActive:boolean)=>{
  const parts=raw.trim()?raw.trim().split(/[\s,+]+/).filter(Boolean):[];
  const cleaned=parts.filter(p=>p.toUpperCase()!=="CS");
  const csLabel=`CS + ${speedVal.toFixed(2).replace(/0$/,"").replace(/\.$/,"")}x`;
  if(csActive){return [...cleaned,csLabel].join(" + ");}
  return cleaned.length?cleaned.join(" + "):"No Mod";
 };
 const modsDisplay=formatModsDisplay(mods,csSpeed,hasCs);
 const toggleMod=(m:string)=>{
  const current=new Set(activeMods);
  if(current.has(m))current.delete(m);else current.add(m);
  const ordered=[...modOptions.filter(x=>current.has(x)),...[...current].filter(x=>!modOptions.includes(x))];
  setMods(ordered.join(" "));
 };
 const parseNum=(v:string)=>Math.max(0,parseFloat(v.replace(/[^0-9.]/g,""))||0);
 const parseLenSec=(v:string)=>{const p=v.split(":").map(Number);if(p.length===2&&!isNaN(p[0])&&!isNaN(p[1]))return Math.max(0,p[0]*60+p[1]);return parseNum(v);};
 const clampPct=(val:number,max:number)=>Math.max(12,Math.min(100,Math.round((val/max)*100)));
 const [statScale,setStatScale]=useState<Record<K,number>>({score:100,accuracy:100,combo:100,pp:100,count300:100,count100:100,count50:100,miss:100});
 const [length,setLength]=useState(""),[bpm,setBpm]=useState(""),[objects,setObjects]=useState(""),[stars,setStars]=useState(""),[date,setDate]=useState("");
 const mapMetrics=[
  {label:"Duración",exportLabel:"LENGTH",value:length,pct:clampPct(parseLenSec(length),300)},
  {label:"BPM",exportLabel:"BPM",value:bpm,pct:clampPct(parseNum(bpm),260)},
  {label:"Objetos",exportLabel:"OBJECTS",value:objects,pct:clampPct(parseNum(objects),2500)},
  {label:"Dificultad",exportLabel:"STAR RATING",value:`${stars}★`,exportValue:stars,pct:clampPct(parseNum(stars),10)}
 ];
 const [stats,setStats]=useState(initial),[visible,setVisible]=useState<Record<K,boolean>>({score:true,accuracy:true,combo:true,pp:true,count300:true,count100:true,count50:false,miss:true});
 const [mode,setMode]=useState("both"),[blur,setBlur]=useState(10),[dark,setDark]=useState(38),[accent,setAccent]=useState("#f0b45b");
 const statOrder:K[]=["score","pp","accuracy","combo","count300","count100","count50","miss"];
 const shown=statOrder.filter(k=>visible[k]);
 const shade=mode==="dark"||mode==="both"?dark/100:0;
 const bg={filter:mode==="blur"||mode==="both"?`blur(${blur}px)`:"none",backgroundImage:`linear-gradient(120deg,rgba(8,11,18,${shade+.2}),rgba(8,11,18,${shade+.38})),${bgImage?`url("${bgImage}")`:"radial-gradient(ellipse at 68% 22%,#e99c4b,transparent 35%),radial-gradient(ellipse at 38% 75%,#884d42,transparent 40%),linear-gradient(130deg,#263247,#62443e 55%,#17202d)"}`,backgroundSize:"cover",backgroundPosition:"center"};
 const setStat=(k:K,v:string)=>setStats(s=>({...s,[k]:v}));
 function exportPng(){
  const c=document.createElement("canvas");c.width=1920;c.height=1080;const context=c.getContext("2d");if(!context)return;const x:CanvasRenderingContext2D=context;
  const loadImg=(src:string)=>new Promise<HTMLImageElement|null>(resolve=>{if(!src)return resolve(null);const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;});
  Promise.all([loadImg(bgImage),loadImg(pfpImage)]).then(([bgImg,pfpImg])=>{
  const g=x.createLinearGradient(0,0,1920,1080);g.addColorStop(0,"#273247");g.addColorStop(.55,"#765044");g.addColorStop(1,"#17202d");x.fillStyle=g;x.fillRect(0,0,1920,1080);
  if(bgImg){const scale=Math.max(1920/bgImg.width,1080/bgImg.height),w=bgImg.width*scale,h=bgImg.height*scale,dx=(1920-w)/2,dy=(1080-h)/2;
   if((mode==="blur"||mode==="both")&&blur>0){const tmp=document.createElement("canvas");tmp.width=1920;tmp.height=1080;const tx=tmp.getContext("2d");
    if(tx){try{tx.filter=`blur(${Math.min(blur*2,48)}px)`;tx.drawImage(bgImg,dx,dy,w,h);x.drawImage(tmp,0,0);}catch{const s2=Math.max(1,Math.min(16,Math.round(blur/2)));const sw=Math.max(1,Math.round(1920/s2)),sh=Math.max(1,Math.round(1080/s2));const mini=document.createElement("canvas");mini.width=sw;mini.height=sh;const mx=mini.getContext("2d");if(mx){mx.drawImage(bgImg,dx/s2,dy/s2,w/s2,h/s2);x.imageSmoothingEnabled=true;x.drawImage(mini,0,0,1920,1080);}}}}
   else{x.drawImage(bgImg,dx,dy,w,h);}}
  const overlayAlpha=Math.min(0.75,shade*0.75+0.12);
  x.fillStyle=`rgba(8,11,18,${overlayAlpha})`;x.fillRect(0,0,1920,1080);
  const box=(a:number,b:number,w:number,h:number,r:number,col:string,stroke?:string)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=col;x.fill();if(stroke){x.strokeStyle=stroke;x.lineWidth=2;x.stroke();}};
  const fitSize=(s:string,base:number,softLen:number,minScale=0.62)=>{const len=s.trim().length;if(len<=softLen)return base;const ratio=Math.max(minScale,softLen/len);return Math.round(base*ratio);};
  const txt=(s:string,a:number,b:number,size:number,col:string,weight="400",align:CanvasTextAlign="left")=>{x.font=`${weight} ${size}px Arial`;x.fillStyle=col;x.textAlign=align;x.fillText(s,a,b)};
  box(28,28,1864,1024,32,"rgba(14,17,26,.28)","rgba(255,255,255,.26)");
  box(74,212,292,656,22,"rgba(10,13,22,.42)","rgba(255,255,255,.24)");
  x.save();x.beginPath();x.arc(220,334,84,0,Math.PI*2);x.clip();
  if(pfpImg){const pScale=Math.max(168/pfpImg.width,168/pfpImg.height),pw=pfpImg.width*pScale,ph=pfpImg.height*pScale;x.drawImage(pfpImg,220-pw/2,334-ph/2,pw,ph);}
  else{x.fillStyle=accent;x.fillRect(136,250,168,168);txt(player[0]||"A",220,362,82,"#201a20","700","center");}
  x.restore();x.beginPath();x.arc(220,334,84,0,Math.PI*2);x.strokeStyle="rgba(255,255,255,.78)";x.lineWidth=3.5;x.stroke();
  txt(player,220,462,fitSize(player,34,12,0.68),"#f5f6fa","700","center");
  if(country.trim()){txt(country,220,494,fitSize(country,19,16,0.72),"#78ded5","600","center");}
  txt(`Global: ${global}`,220,524,fitSize(`Global: ${global}`,18,16,0.72),"#e6e8f0","500","center");
  txt(`National: ${national}`,220,552,fitSize(`National: ${national}`,18,16,0.72),"#e6e8f0","500","center");
  if(playerPp.trim()){txt(`PP: ${playerPp.replace(/pp$/i,"")}pp`,220,588,fitSize(playerPp,22,12,0.7),"#6ce5b1","700","center");}
  box(102,794,236,44,10,"rgba(8,11,18,.52)","rgba(255,255,255,.16)");
  txt(date,220,823,16,"#cfd3df","400","center");
  if(bgImg){const scale=Math.max(1920/bgImg.width,1080/bgImg.height),w=bgImg.width*scale,h=bgImg.height*scale,dx=(1920-w)/2,dy=(1080-h)/2;const sB=Math.max(4,Math.min(10,Math.round(Math.max(blur,6)/2.5)));const bw=Math.max(1,Math.round(1920/sB)),bh=Math.max(1,Math.round(1080/sB));const sb=document.createElement("canvas");sb.width=bw;sb.height=bh;const sbx=sb.getContext("2d");if(sbx){sbx.drawImage(bgImg,dx/sB,dy/sB,w/sB,h/sB);x.save();x.beginPath();x.roundRect(386,212,1124,656,22);x.clip();x.imageSmoothingEnabled=true;x.drawImage(sb,0,0,1920,1080);x.fillStyle=`rgba(10,13,20,${Math.min(0.42,overlayAlpha*0.58)})`;x.fillRect(386,212,1124,656);x.restore();}}
  box(386,212,1124,656,22,"rgba(12,16,26,.22)","rgba(255,255,255,.24)");
  box(406,232,1084,132,16,"rgba(10,13,22,.36)","rgba(255,255,255,.18)");
  txt(`${map} - ${diff}`,948,284,38,"#ffffff","700","center");
  txt(`Map: ${mapper}   Diff: ${diff}`,948,322,20,"#6fe3c1","600","center");
  diffList.forEach((df,idx)=>{const cx=430+idx*24,cy=348;x.beginPath();x.arc(cx,cy,7,0,Math.PI*2);x.fillStyle=df.color;x.fill();if(df.id===selectedDiffId){x.beginPath();x.arc(cx,cy,10,0,Math.PI*2);x.strokeStyle="#ffffff";x.lineWidth=2;x.stroke();}});
  const rankLen=rank.trim().length;
  const rankFont=(hasHd?84:112)*(rankLen>=2?0.78:1);
  box(406,384,218,464,18,"rgba(10,13,22,.34)","rgba(255,255,255,.18)");
  txt("Rank",515,422,19,"#d0d4e0","500","center");
  txt(rank||"-",515,hasHd?595:655,rankFont,"#ffffff","700","center");
  if(hasHd){box(436,645,158,44,10,"rgba(108,229,177,.14)","rgba(108,229,177,.42)");txt(hdRank,515,674,25,"#6ce5b1","700","center");}
  const hasScore=shown.includes("score");
  if(hasScore){box(642,384,848,142,16,"rgba(12,16,26,.34)","rgba(255,255,255,.2)");txt("Score",666,418,19,"#d0d4e0","500");txt(stats.score,1462,482,Math.round(fitSize(stats.score,52,11,0.62)*statScale.score/100),"#ffffff","700","right");}
  const midPair:K[]=(["combo","accuracy"] as K[]).filter(k=>visible[k]);
  midPair.forEach((k,idx)=>{const mw=414,mx=642+idx*434,my=542,mh=142;box(mx,my,mw,mh,16,"rgba(12,16,26,.34)","rgba(255,255,255,.2)");txt(labels[k],mx+22,my+34,19,"#d0d4e0","500");txt(stats[k],mx+mw-24,my+96,Math.round(fitSize(stats[k],42,9,0.64)*statScale[k]/100),k==="combo"?"#f5d04c":"#ffffff","700","right");});
  const botExtras=shown.filter(k=>k!=="score"&&k!=="combo"&&k!=="accuracy");
  const botCards=[{label:"Mods",val:mods||"No Mod",col:"#f5d04c",sc:1,soft:7},...botExtras.map(k=>({label:labels[k],val:stats[k],col:k==="miss"?"#ff7b93":k==="pp"?"#6ce5b1":"#ffffff",sc:statScale[k]/100,soft:k==="pp"?8:6}))];
  const bwCount=Math.max(1,botCards.length);
  const bGap=18,bTotalW=848,bCardW=(bTotalW-bGap*(bwCount-1))/bwCount;
  const maxCardFont=Math.max(20,Math.min(34,Math.floor(bCardW/6.2)));
  botCards.forEach((bc,idx)=>{const bx=642+idx*(bCardW+bGap),by=700,bh=148;box(bx,by,bCardW,bh,16,"rgba(12,16,26,.34)","rgba(255,255,255,.2)");txt(bc.label,bx+16,by+34,17,"#d0d4e0","500");txt(bc.val,bx+bCardW-14,by+96,Math.round(fitSize(bc.val,maxCardFont,bc.soft,0.62)*bc.sc),bc.col,"700","right");});
  box(1530,212,316,656,22,"rgba(10,13,22,.42)","rgba(255,255,255,.24)");
  box(1564,238,248,46,12,"rgba(255,255,255,.14)","rgba(255,255,255,.22)");
  txt(mapStatus,1688,268,20,"#ffffff","600","center");
  const quickVals=[length,bpm,objects,stars];
  const drawQuickIcon=(kind:number,cx:number,cy:number)=>{
   x.save();x.strokeStyle="#ffffff";x.fillStyle="#ffffff";x.lineWidth=2;
   if(kind===0){x.beginPath();x.arc(cx,cy,7.5,0,Math.PI*2);x.stroke();x.beginPath();x.moveTo(cx,cy-4.5);x.lineTo(cx,cy);x.lineTo(cx+3.5,cy+2);x.stroke();}
   else if(kind===1){x.beginPath();x.moveTo(cx-6,cy+6);x.lineTo(cx-3,cy-6);x.lineTo(cx+3,cy-6);x.lineTo(cx+6,cy+6);x.closePath();x.stroke();x.beginPath();x.moveTo(cx,cy+2);x.lineTo(cx+4,cy-4);x.stroke();}
   else if(kind===2){x.beginPath();x.arc(cx,cy,7.5,0,Math.PI*2);x.stroke();x.beginPath();x.arc(cx,cy,2.5,0,Math.PI*2);x.fill();}
   else{x.beginPath();for(let p=0;p<10;p++){const rad=p%2===0?8:3.6;const ang=-Math.PI/2+p*Math.PI/5;const px=cx+Math.cos(ang)*rad,py=cy+Math.sin(ang)*rad;if(p===0)x.moveTo(px,py);else x.lineTo(px,py);}x.closePath();x.stroke();}
   x.restore();
  };
  quickVals.forEach((qv,qi)=>{const qx=1564+qi*64,qy=326;x.beginPath();x.arc(qx+18,qy,15,0,Math.PI*2);x.fillStyle="rgba(255,255,255,.08)";x.fill();x.strokeStyle=accent;x.lineWidth=2.5;x.stroke();drawQuickIcon(qi,qx+18,qy);txt(qv,qx+18,qy+36,15,"#f5d04c","700","center");});
  mapMetrics.forEach((m,i)=>{const ry=426+i*84;txt(m.label,1554,ry,17,"#e4e7f0","500");txt(m.exportValue??m.value,1826,ry,18,"#ffffff","700","right");box(1554,ry+12,272,7,3,"rgba(255,255,255,.14)");box(1554,ry+12,Math.round((272*m.pct)/100),7,3,accent);});
  const url=c.toDataURL("image/png");const a=document.createElement("a");a.download="droidcard-score.png";a.href=url;a.style.display="none";document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);});
 }
 return <main className="app-shell">
  <header className="topbar"><div className="brand"><div className="brand-mark">D</div><div><strong>DroidCard</strong><span>osu!droid Score Card Maker</span></div></div><button className="export-button" onClick={exportPng}><Download size={17}/> Export PNG</button></header>
  <section className="intro"><div className="eyebrow"><Sparkles size={14}/> SCORE CARDS, REIMAGINED</div><h1>Tu resultado. <span>Tu historia.</span></h1><p>Una tarjeta inspirada en las pantallas de resultados de osu!droid: jugador, score y datos del beatmap en una sola composición.</p></section>
  <div className="workspace">
   <section className="preview-panel"><div className="section-heading"><Eye size={18}/><h2>Vista previa</h2><span className="live-tag">LIVE</span></div>
    <div className="score-card"><div className="card-bg" style={bg}/>
     <section className="player-column"><div className="avatar">{pfpImage?<img src={pfpImage} alt={player}/>:(player[0]||"")}</div><h3>{player}</h3><p className="rank-lines">{country.trim()&&<strong className="country-line">{country}</strong>}<span>Global: {global}</span><span>National: {national}</span></p>{playerPp.trim()&&<strong className="player-pp">PP: {playerPp.replace(/pp$/i,"")}pp</strong>}<small>{date}</small></section>
     <section className="result-column"><header className="map-heading centered-heading"><h2>{artist.trim()?`${artist} - `:""}{map} - {diff}</h2><p>{artist.trim()&&<>Artist: {artist} <span>·</span> </>}Map: {mapper} <span>·</span> Diff: {diff}</p><div className="diff-dots-bar">{diffList.map(df=><button type="button" key={df.id} onClick={()=>selectPlayedDiff(df.id)} className={df.id===selectedDiffId?"diff-dot-chip selected-diff-dot":"diff-dot-chip"} title={`${df.name} (elegir diff)`} style={{background:df.color,borderRadius:"50%"}}/>)}<b className="mods-inline">{modsDisplay}</b></div></header>
      <div className="result-grid"><div className="rank-panel" style={{"--rank-scale":rank.trim().length>=2?0.78:1} as React.CSSProperties}><span>RANK</span><strong>{rank||"-"}</strong>{hasHd&&<small className="hd-rank-badge">HD {hdRank||"-"}</small>}</div><div className="stats-grid">
       {shown.includes("score")&&<div className="score-tile wide"><span>SCORE</span><strong>{stats.score}</strong></div>}
       {shown.filter(k=>k!=="score").map(k=><div className="score-tile" key={k} style={{"--stat-scale":statScale[k]/100,"--val-shrink":Math.max(0.66,Math.min(1,7/Math.max(1,stats[k].trim().length)))} as React.CSSProperties}><span>{labels[k].toUpperCase()}</span><strong className={k==="miss"?"miss":""}>{stats[k]}</strong></div>)}
      </div></div>
     </section>
     <aside className="map-column"><div className="classified">{mapStatus.toUpperCase()}</div>{mapMetrics.map(m=><div className="map-detail" key={m.label}><div className="map-detail-top"><span>{m.label}</span><b>{m.value}</b></div><div className="map-bar"><i style={{width:`${m.pct}%`,background:accent}}/></div></div>)}<div className="map-column-footer">BEATMAP DATA</div></aside>
    </div><p className="preview-note">Tarjeta horizontal 16:9 · Lista para personalizar.</p>
   </section>
   <section className="editor-panel"><div className="section-heading"><SlidersHorizontal size={18}/><h2>Personalización</h2></div>
    <div className="field-group"><h3>Jugador y beatmap</h3>
      <label className="upload-bg"><span>Foto de perfil (PFP)</span><input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const reader=new FileReader();reader.onload=()=>{setPfpImage(String(reader.result||""));setPfpName(f.name)};reader.readAsDataURL(f)}}}/></label>
      {pfpName&&<div className="bg-selected"><span>{pfpName}</span><button type="button" onClick={()=>{setPfpImage("");setPfpName("")}}>Quitar PFP</button></div>}
      <label>Jugador<input value={player} onChange={e=>setPlayer(e.target.value)}/></label>
      <label>País<select className="country-select" value={countries.includes(country)?country:"Otro"} onChange={e=>{if(e.target.value!=="Otro")setCountry(e.target.value);}}>{countries.map(c=><option key={c} value={c}>{c}</option>)}<option value="Otro">Otro (escribir abajo)</option></select></label>
      {!countries.includes(country)&&<label>País personalizado<input value={country} onChange={e=>setCountry(e.target.value)}/></label>}
      {[["Ranking nacional",national,setNational],["Ranking global",global,setGlobal],["PP del jugador",playerPp,setPlayerPp],["Beatmap",map,setMap],["Dificultad",diff,setDiff],["Artista",artist,setArtist],["Mapper",mapper,setMapper]].map(([label,value,set]:any)=><label key={label}>{label}<input value={value} onChange={e=>set(e.target.value)}/></label>)}
      <div className="diff-manager">
       <span className="diff-manager-title">Dificultades (puntos superiores)</span>
       <div className="diff-add-row">
        <input placeholder="Nombre diff (ej. Extra)" value={newDiffName} onChange={e=>setNewDiffName(e.target.value)}/>
        <input type="color" className="diff-color-input" value={newDiffColor} onChange={e=>setNewDiffColor(e.target.value)}/>
        <button type="button" className="diff-action-btn" onClick={addDiff}>+ Diff</button>
       </div>
       {diffList.length>0&&<label className="diff-played-select-wrap">Diff jugada<select className="country-select" value={selectedDiffId} onChange={e=>selectPlayedDiff(e.target.value)}>{diffList.map((df,idx)=><option key={df.id} value={df.id}>{idx+1}. {df.name}</option>)}</select></label>}
       <div className="diff-list">
        {diffList.map((df,idx)=><div key={df.id} className={df.id===selectedDiffId?"diff-item-row played-row":"diff-item-row"}>
         <input type="color" className="diff-mini-color" value={df.color} onChange={e=>updateDiffColor(df.id,e.target.value)}/>
         <button type="button" className="diff-pick-btn" onClick={()=>selectPlayedDiff(df.id)}>{idx+1}. {df.name}</button>
         <div className="diff-item-controls">
          <button type="button" onClick={()=>moveDiff(idx,-1)} disabled={idx===0}>↑</button>
          <button type="button" onClick={()=>moveDiff(idx,1)} disabled={idx===diffList.length-1}>↓</button>
          <button type="button" onClick={()=>removeDiff(df.id)}>×</button>
         </div>
        </div>)}
       </div>
       </div>
      </div>
    <div className="field-group"><h3>Resultado</h3><div className="two-fields"><label>Rank<input value={rank} onChange={e=>setRank(e.target.value)}/></label><label>Mods (teclado)<input placeholder="Ej: HD DT CS" value={mods} onChange={e=>setMods(e.target.value)}/></label></div>
      {hasCs&&<label className="range-label">Custom Speed (CS) <b>{csSpeed.toFixed(2).replace(/0$/,"").replace(/\.$/,"")}x</b><input type="range" min="0.5" max="2.0" step="0.05" value={csSpeed} onChange={e=>setCsSpeed(+e.target.value)}/></label>}
      <div className="mods-selector">{modOptions.map(m=><button type="button" key={m} className={activeMods.includes(m)?"mod-chip active":"mod-chip"} onClick={()=>toggleMod(m)}>{m}</button>)}<button type="button" className="mod-chip clear" onClick={()=>setMods("")}>NM</button></div>
      {hasHd&&<label>Ranking con Hidden (HD)<input value={hdRank} onChange={e=>setHdRank(e.target.value)} placeholder="Ej. SH o SSH"/></label>}
     {(Object.keys(labels) as K[]).map(k=><div className={`stat-control ${visible[k]?"":"is-off"}`} key={k}>
      <div className="stat-control-top"><label className="check-label"><input type="checkbox" checked={visible[k]} onChange={e=>setVisible(v=>({...v,[k]:e.target.checked}))}/>{labels[k]}</label><input className="stat-value" value={stats[k]} disabled={!visible[k]} onChange={e=>setStat(k,e.target.value)}/></div>
      <label className="stat-size">Tamaño <b>{statScale[k]}%</b><input type="range" min="70" max="140" step="5" value={statScale[k]} disabled={!visible[k]} onChange={e=>setStatScale(v=>({...v,[k]:+e.target.value}))}/></label>
     </div>)}
    </div>
    <div className="field-group"><h3>Información del beatmap</h3><label>Estado del mapa<select className="country-select" value={mapStatus} onChange={e=>setMapStatus(e.target.value)}>{statusOptions.map(st=><option key={st} value={st}>{st}</option>)}</select></label><div className="two-fields">{[["Duración",length,setLength],["BPM",bpm,setBpm],["Objetos",objects,setObjects],["Estrellas",stars,setStars]].map(([l,v,s]:any)=><label key={l}>{l}<input value={v} onChange={e=>s(e.target.value)}/></label>)}</div><label>Fecha<input value={date} onChange={e=>setDate(e.target.value)}/></label></div>
    <div className="field-group"><h3>Fondo del beatmap</h3>
      <label className="upload-bg"><span>Seleccionar imagen de fondo</span><input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const reader=new FileReader();reader.onload=()=>{setBgImage(String(reader.result||""));setBgName(f.name)};reader.readAsDataURL(f)}}}/></label>
      {bgName&&<div className="bg-selected"><span>{bgName}</span><button type="button" onClick={()=>{setBgImage("");setBgName("")}}>Quitar imagen</button></div>}
      <p className="bg-help">Elige una imagen guardada en tu teléfono. Se usará en la vista previa y en el PNG exportado.</p>
     </div>
     <div className="field-group"><h3>Fondo y estilo</h3><div className="mode-grid">{(["original","blur","dark","both"]).map(m=><button key={m} className={mode===m?"mode active":"mode"} onClick={()=>setMode(m)}>{({original:"Original",blur:"Blur",dark:"Oscuro",both:"Ambos"} as any)[m]}</button>)}</div><label className="range-label">Desenfoque <b>{blur}px</b><input type="range" min="0" max="30" value={blur} onChange={e=>setBlur(+e.target.value)}/></label><label className="range-label">Oscurecimiento <b>{dark}%</b><input type="range" min="0" max="85" value={dark} onChange={e=>setDark(+e.target.value)}/></label><label>Color de acento<input className="color-input" type="color" value={accent} onChange={e=>setAccent(e.target.value)}/></label></div>
    <button className="wide-export" onClick={exportPng}><Download size={17}/> Exportar tarjeta PNG</button>
   </section>
    </div>
  <footer>DROIDCARD <span>·</span> Redesign 0.3.0</footer>
 </main>;
}
