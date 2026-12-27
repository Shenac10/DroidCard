import { useEffect, useRef, useState } from "react";
import {
  getProfileByUid,
  getProfileByUsername,
  getScores,
  getModsForScore,
  getAvatarUrl,
  type OsuDroidProfile,
  type OsuDroidScore,
} from "./api/osudroid";
import { Download, Eye, SlidersHorizontal, Sparkles } from "lucide-react";
import { getBeatmapByMd5, getBeatmapsetDetails } from "./api/hinai";

type K="score"|"accuracy"|"combo"|"pp"|"count300"|"count100"|"count50"|"miss";
const labels:Record<K,string>={score:"Score",accuracy:"Accuracy",combo:"Max combo",pp:"DPP",count300:"300",count100:"100",count50:"50",miss:"Miss"};
const initial:Record<K,string>={score:"",accuracy:"",combo:"",pp:"",count300:"",count100:"",count50:"",miss:""};

// Original 24x24 line pictograms, used when no icon file is loaded for a mod.
const modPaths:Record<string,string>={
 HD:"M2 12Q12 2 22 12Q12 22 2 12ZM4 20L20 4",HR:"M5 13L12 6L19 13M5 19L12 12L19 19",EZ:"M5 6L12 13L19 6M5 12L12 19L19 12",
 DT:"M4 6L11 12L4 18M13 6L20 12L13 18",HT:"M20 6L13 12L20 18M11 6L4 12L11 18",NC:"M9 18V5L19 3V15M9 18a3 2 0 1 1-.1 0M19 15a3 2 0 1 1-.1 0",
 FL:"M8 3H16L14 9V21H10V9ZM8 6H16",NF:"M12 3L20 6V12Q19 19 12 22Q5 19 4 12V6Z",SD:"M12 3L22 20H2ZM12 9V14M12 17V17.5",
 PF:"M12 3L15 9L22 10L17 15L18 21L12 18L6 21L7 15L2 10L9 9Z"};
const modFileNames:Record<string,string>={hidden:"HD",hardrock:"HR",easy:"EZ",doubletime:"DT",halftime:"HT",nightcore:"NC",flashlight:"FL",nofail:"NF",suddendeath:"SD",perfect:"PF",relax:"RX",autopilot:"AP",precise:"PR",reallyeasy:"RE",traceable:"TC",scorev2:"V2"};
let bannerFont:Promise<unknown>|null=null;
function loadBannerFont(){
 bannerFont??=new Promise<void>(done=>{const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Quicksand:wght@700&family=Nunito:wght@400;600;700&display=swap";l.onload=()=>Promise.all(["700 100px Quicksand","400 100px Nunito","600 100px Nunito","700 100px Nunito"].map(f=>document.fonts.load(f))).then(()=>done(),()=>done());l.onerror=()=>done();document.head.appendChild(l);setTimeout(done,4000);});
 return bannerFont;
}
export default function App(){
 const [language,setLanguage]=useState<"es"|"en">("es");
 const previewCanvasRef=useRef<HTMLCanvasElement|null>(null);
 const drawVersionsRef=useRef(new WeakMap<HTMLCanvasElement,number>());
 const [cardStyle,setCardStyle]=useState<"classic"|"thumbnail"|"banner"|"cpol">("classic");
 const [showFc,setShowFc]=useState(false);
 const [mapCombo,setMapCombo]=useState(""),[fcPp,setFcPp]=useState(""),[mapRank,setMapRank]=useState("");
 const [caption,setCaption]=useState("");
 const [modIcons,setModIcons]=useState<Record<string,string>>({});
 const [logoImage,setLogoImage]=useState("");
 const [showFlag,setShowFlag]=useState(true);
 const [contentScale,setContentScale]=useState(100);
 const [frameScale,setFrameScale]=useState(100);
 const [bgImage,setBgImage]=useState("");
 const [bgName,setBgName]=useState("");
 const [pfpImage,setPfpImage]=useState("");
 const [pfpName,setPfpName]=useState("");
 const [player,setPlayer]=useState(""),[map,setMap]=useState(""),[diff,setDiff]=useState(""),[mapper,setMapper]=useState("");
 const [artist,setArtist]=useState("");
 const [rank,setRank]=useState(""),[mods,setMods]=useState(""),[modsKnown,setModsKnown]=useState(true),[country,setCountry]=useState(""),[national,setNational]=useState(""),[global,setGlobal]=useState(""),[playerPp,setPlayerPp]=useState("");
 const [mapStatus,setMapStatus]=useState("");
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
 const countryCodes="AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");
 const countryNames=new Intl.DisplayNames([language==="es"?"es":"en"],{type:"region"});
 const countryLabel=(code:string)=>countryNames.of(code)||code;
 const statusOptions=["Ranked","Loved","Approved","Qualified","Pending","Graveyard"];
 // Order players usually write mods in (EZ HD DT HR FL: "HDDTHR"); unknown ones go last.
 const modOptions=["EZ","RE","NF","HT","HD","DT","NC","HR","FL","SD","PF","RX","AP","TC","PR","V2","AT","CS"];
 const modIndex=(m:string)=>{const i=modOptions.indexOf(m.toUpperCase());return i<0?modOptions.length:i;};
 const sortMods=(list:string[])=>[...list].sort((a,b)=>modIndex(a)-modIndex(b));
 const normalizedModText=mods.toUpperCase();
 const tokenMatches=normalizedModText.match(/[A-Z]{1,3}[0-9]?/g)||[];
 const activeMods:string[]=sortMods(Array.from(new Set(tokenMatches)));
 const hasHd=activeMods.includes("HD");
 const baseRank=rank.trim().toUpperCase().replace(/^(SH|XH)$/,m=>m[0]);
 const displayRank=hasHd?(baseRank==="S"?"SH":baseRank==="X"?"XH":baseRank):baseRank;
 const rankColors:Record<string,string>={X:"#f0b45b",XH:"#c7d0e0",S:"#f0b45b",SH:"#c7d0e0",A:"#6ce5b1",B:"#69aefc",C:"#b48cff",D:"#ff7b93"};
 const rankColor=rankColors[displayRank]??"#ffffff";
 const formatNumber=(value:number,decimals=0)=>value.toLocaleString("en-US",{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
 const formatStat=(key:string,value:string)=>{
  if(key!=="score"&&key!=="pp")return value;
  const numeric=Number(value.replace(/,/g,"").trim());
  if(!value.trim()||!Number.isFinite(numeric))return value;
  return formatNumber(numeric,key==="pp"?2:0);
 };
 const hasCs=activeMods.includes("CS")||/\bCS\b/.test(normalizedModText);
 const formatModsDisplay=(raw:string,speedVal:number,csActive:boolean)=>{
  if(!modsKnown)return "Mods no disponibles";
  const parts=raw.trim()?raw.trim().split(/[\s,+]+/).filter(Boolean):[];
  const cleaned=sortMods(parts.filter(p=>p.toUpperCase()!=="CS"));
  const csLabel=`CS +${speedVal.toFixed(2)}`;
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
 type BottomTextKey="mods"|"pp"|"count300"|"count100"|"count50"|"miss";
 type TextOffset={x:number;y:number;align:"left"|"center"|"right"};
 type TextPosition={label:TextOffset;value:TextOffset};
 const defaultBottomPosition:TextPosition={
  label:{x:0,y:0,align:"left"},
  value:{x:0,y:0,align:"right"}
 };
 const [bottomTextPosition,setBottomTextPosition]=useState<Record<BottomTextKey,TextPosition>>({
  mods:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}},
  pp:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}},
  count300:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}},
  count100:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}},
  count50:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}},
  miss:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}}
 });
 const updateBottomText=(key:BottomTextKey,target:"label"|"value",patch:Partial<TextOffset>)=>{
  setBottomTextPosition(prev=>({...prev,[key]:{...prev[key],[target]:{...prev[key][target],...patch}}}));
 };
 const moveBottomText=(key:BottomTextKey,target:"label"|"value",dx:number,dy:number)=>{
  setBottomTextPosition(prev=>{
   const current=prev[key][target];
   return {...prev,[key]:{...prev[key],[target]:{...current,x:current.x+dx,y:current.y+dy}}};
  });
 };
 const resetBottomText=(key:BottomTextKey,target:"label"|"value")=>{
  setBottomTextPosition(prev=>({...prev,[key]:{...prev[key],[target]:{...defaultBottomPosition[target]}}}));
 };
 type CenterTextKey="score"|"combo"|"accuracy";
 const [centerTextPosition,setCenterTextPosition]=useState<Record<CenterTextKey,TextPosition>>({
  score:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}},
  combo:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}},
  accuracy:{label:{...defaultBottomPosition.label},value:{...defaultBottomPosition.value}}
 });
 const updateCenterText=(key:CenterTextKey,target:"label"|"value",patch:Partial<TextOffset>)=>{
  setCenterTextPosition(prev=>({...prev,[key]:{...prev[key],[target]:{...prev[key][target],...patch}}}));
 };
 const moveCenterText=(key:CenterTextKey,target:"label"|"value",dx:number,dy:number)=>{
  setCenterTextPosition(prev=>{
   const current=prev[key][target];
   return {...prev,[key]:{...prev[key],[target]:{...current,x:current.x+dx,y:current.y+dy}}};
  });
 };
 const resetCenterText=(key:CenterTextKey,target:"label"|"value")=>{
  setCenterTextPosition(prev=>({...prev,[key]:{...prev[key],[target]:{...defaultBottomPosition[target]}}}));
 };
 const [length,setLength]=useState(""),[bpm,setBpm]=useState(""),[objects,setObjects]=useState(""),[stars,setStars]=useState(""),[date,setDate]=useState("");
  const adjustedBpm=hasCs?bpm.replace(/\d+(?:\.\d+)?/g,n=>String(Math.round(Number(n)*csSpeed*100)/100)):bpm;
 const originalSeconds=parseLenSec(length);
 const adjustedSeconds=hasCs&&originalSeconds>0?Math.round(originalSeconds/csSpeed):originalSeconds;
 const adjustedLength=length&&originalSeconds>0?`${Math.floor(adjustedSeconds/60)}:${String(adjustedSeconds%60).padStart(2,"0")}`:length;

const mapMetrics=[
  {label:language==="es"?"Duración":"Length",exportLabel:"LENGTH",value:adjustedLength,pct:clampPct(parseLenSec(adjustedLength),300)},
  {label:"BPM",exportLabel:"BPM",value:adjustedBpm,pct:clampPct(parseNum(adjustedBpm),260)},
  {label:"Objetos",exportLabel:"OBJECTS",value:objects,pct:clampPct(parseNum(objects),2500)},
  {label:"Dificultad",exportLabel:"STAR RATING",value:`${stars}★`,exportValue:stars,pct:clampPct(parseNum(stars),10)}
 ];
 const [stats,setStats]=useState(initial),[visible,setVisible]=useState<Record<K,boolean>>({score:true,accuracy:true,combo:true,pp:true,count300:true,count100:true,count50:true,miss:true});
 const [mode,setMode]=useState("both"),[blur,setBlur]=useState(10),[dark,setDark]=useState(38),[accent,setAccent]=useState("#f0b45b");
 const statOrder:K[]=["score","pp","accuracy","combo","count300","count100","count50","miss"];
 const shown=statOrder.filter(k=>visible[k]);
 const shade=mode==="dark"||mode==="both"?dark/100:0;
 const bg={filter:mode==="blur"||mode==="both"?`blur(${blur}px)`:"none",backgroundImage:`linear-gradient(120deg,rgba(8,11,18,${shade+.2}),rgba(8,11,18,${shade+.38})),${bgImage?`url("${bgImage}")`:"radial-gradient(ellipse at 68% 22%,#e99c4b,transparent 35%),radial-gradient(ellipse at 38% 75%,#884d42,transparent 40%),linear-gradient(130deg,#263247,#62443e 55%,#17202d)"}`,backgroundSize:"cover",backgroundPosition:"center"};
 const setStat=(k:K,v:string)=>setStats(s=>({...s,[k]:v}));
 const [apiQuery,setApiQuery]=useState("");
 const [apiProfile,setApiProfile]=useState<OsuDroidProfile|null>(null);
 const [historyCollapsed,setHistoryCollapsed]=useState(false);
 const [apiScores,setApiScores]=useState<OsuDroidScore[]>([]);
 const [apiPage,setApiPage]=useState(0);
 const [apiHasMore,setApiHasMore]=useState(false);
 const [apiLoading,setApiLoading]=useState(false);
 const [apiError,setApiError]=useState("");
 const [apiSearchingAll,setApiSearchingAll]=useState(false);
 const [apiSearchProgress,setApiSearchProgress]=useState(0);
 const [mapQuery,setMapQuery]=useState("");
 const [selectedMapHash,setSelectedMapHash]=useState("");

 const playedMaps=Array.from(
  new Map(apiScores.map(score=>[
   score.hash,
   {hash:score.hash,name:score.filename,count:apiScores.filter(item=>item.hash===score.hash).length}
  ])).values()
 );

 const filteredMaps=playedMaps.filter(item=>
  item.name.toLowerCase().includes(mapQuery.trim().toLowerCase())
 ).slice(0,8);

 const selectedMapScores=apiScores.filter(score=>
  !selectedMapHash||score.hash===selectedMapHash
 );


 const searchOsuDroid=async()=>{
  const query=apiQuery.trim();
  if(!query){setApiError("Introduce un nombre o UID.");return;}
  setApiLoading(true);
  setApiError("");
  setApiProfile(null);
  setPfpImage("");
  setPfpName("");
  setApiScores([]);
  setSelectedMapHash("");
  setMapQuery("");
  setApiPage(0);
  setApiHasMore(false);
  try{
   const profile=/^\d+$/.test(query)
    ?await getProfileByUid(Number(query))
    :await getProfileByUsername(query);
   setApiProfile(profile);
   setPfpImage(getAvatarUrl(profile.UserId));
   setPfpName(`Avatar de ${profile.Username}`);
   setPlayer(profile.Username);
   setGlobal(`#${profile.GlobalRank}`);
   setNational(`#${profile.CountryRank}`);
   setPlayerPp(String(profile.OverallPP));
   if(profile.Region){
    const regionName=new Intl.DisplayNames(["es"],{type:"region"}).of(profile.Region.toUpperCase());
    setCountry(profile.Region.toUpperCase());
   }
   const scores=await getScores({uid:profile.UserId,order:"date",page:0});
   setApiScores(scores);
   setApiHasMore(scores.length===100);
  }catch(error){
   setApiError(error instanceof Error?error.message:"No se pudo consultar osu!droid.");
  }finally{
   setApiLoading(false);
  }
 };

 const loadMoreOsuDroid=async()=>{
  if(!apiProfile||apiLoading||!apiHasMore)return;
  const nextPage=apiPage+1;
  setApiLoading(true);
  setApiError("");
  try{
   const scores=await getScores({uid:apiProfile.UserId,order:"date",page:nextPage});
   setApiScores(previous=>[...previous,...scores]);
   setApiPage(nextPage);
   setApiHasMore(scores.length===100);
  }catch(error){
   setApiError(error instanceof Error?error.message:language==="es"?"No se pudieron cargar más puntuaciones.":"Could not load more scores.");
  }finally{
   setApiLoading(false);
  }
 };

 const searchAllMapHistory=async()=>{
  if(!apiProfile||apiLoading||apiSearchingAll||!apiHasMore)return;
  setApiSearchingAll(true);
  setApiError("");
  setApiSearchProgress(0);
  let page=apiPage;
  let hasMore=true;
  let loaded=0;
  try{
   while(hasMore&&loaded<100){
    page++;
    const scores=await getScores({uid:apiProfile.UserId,order:"date",page});
    setApiScores(previous=>{
     const known=new Set(previous.map(item=>item.id));
     return [...previous,...scores.filter(item=>!known.has(item.id))];
    });
    loaded++;
    setApiSearchProgress(loaded);
    setApiPage(page);
    hasMore=scores.length===100;
    setApiHasMore(hasMore);
   }
  }catch(error){
   setApiError(error instanceof Error?error.message:language==="es"?"No se pudo completar la búsqueda del historial.":"Could not complete the history search.");
  }finally{
   setApiSearchingAll(false);
  }
 };

 const normalizeRank=(value:string)=>{
  const validRanks=["XH","SH","X","S","A","B","C","D"];
  const normalized=value.trim().toUpperCase();
  return validRanks.includes(normalized)?normalized:normalized;
 };

 const importOsuDroidScore=async(score:OsuDroidScore)=>{
  // Importar primero la puntuación para conservarla aunque Hinai falle.
  setRank(normalizeRank(score.mark));
  setModsKnown(false);
  setMods("");
  setMap(score.filename);
  setDate(score.date ? new Date(score.date*1000).toLocaleDateString("es-CO") : "");
  setStats(previous=>({
   ...previous,
   score:String(score.score ?? ""),
   accuracy:typeof score.accuracy==="number"?`${(score.accuracy*100).toFixed(2)}%`:"",
   combo:String(score.combo ?? ""),
   pp:score.pp == null ? "" : score.pp.toFixed(2),
   count300:String(score.perfect ?? ""),
   count100:String(score.good ?? ""),
   count50:String(score.bad ?? ""),
   miss:String(score.miss ?? "")
  }));

  // Recuperar los mods de esta puntuación exacta.
  try {
   const scoreMods = await getModsForScore(score.hash, score.id, score.uid);

   if (scoreMods !== null) {
    const acronyms = scoreMods.map(mod => mod.acronym.toUpperCase());
    const csMod = scoreMods.find(mod => mod.acronym.toUpperCase() === "CS");
    const rate = csMod?.settings?.rateMultiplier;

    setMods(acronyms.join(" "));
    setCsSpeed(typeof rate === "number" && Number.isFinite(rate) && rate > 0 ? rate : 1.5);
    setModsKnown(true);
   }
  } catch (error) {
   console.warn("[DroidCard] No se pudieron recuperar los mods:", error);
  }

  setApiLoading(true);
  setApiError("");
  try{
console.log("[DroidCard] MD5:", score.hash);

const lookup=await getBeatmapByMd5(score.hash);
   const backgroundUrl=`https://mirror.hinamizawa.ai/v3/osu/beatmaps/bg/${lookup.beatmapset_id}`;
   setBgImage(backgroundUrl);
   setBgName(language==="es"?"Fondo automático":"Automatic background");
console.log("[DroidCard] Hinai lookup:", lookup);

const details=await getBeatmapsetDetails(lookup.beatmapset_id);
console.log("[DroidCard] Hinai details:", details);
   const beatmap=details.beatmaps.find(
    item=>item.checksum?.toLowerCase()===score.hash.toLowerCase()
   ); 

   if(!beatmap){
    throw new Error(language==="es"?"No se encontró la dificultad exacta de esta puntuación.":"Could not find the exact difficulty for this score.");
   }

   setArtist(details.artist||lookup.beatmapset.artist||"");
   setMap(details.title||lookup.beatmapset.title||"");
   setMapper(details.creator||lookup.beatmapset.creator||"");
   const diffColors=["#6ce5b1","#a78bfa","#f9a8d4","#fbbf24","#60a5fa","#fb8585"];
   const importedDiffs=[...details.beatmaps]
    .sort((a,b)=>a.difficulty_rating-b.difficulty_rating)
    .map((item,index)=>({
     id:`hinai-${item.id}`,
     name:item.version,
     color:diffColors[index%diffColors.length]
    }));
   setDiffList(importedDiffs);
   const playedDiffId=`hinai-${beatmap.id}`;
   setSelectedDiffId(playedDiffId);

   setDiff(beatmap.version||"");

   const rawStatus=(beatmap.status||details.status||lookup.beatmapset.status||"ranked").toLowerCase();
   const statusLabel=rawStatus.charAt(0).toUpperCase()+rawStatus.slice(1);
   if(statusOptions.includes(statusLabel)){
    setMapStatus(statusLabel);
   }

   if(typeof beatmap.total_length==="number"){
    const minutes=Math.floor(beatmap.total_length/60);
    const seconds=String(beatmap.total_length%60).padStart(2,"0");
    setLength(`${minutes}:${seconds}`);
   }else{
    setLength("");
   }

   const minBpm=beatmap.min_bpm;
   const maxBpm=beatmap.max_bpm;
   if(typeof minBpm==="number"&&typeof maxBpm==="number"){
    setBpm(minBpm===maxBpm?String(minBpm):`${minBpm}–${maxBpm}`);
   }else{
    setBpm(beatmap.bpm==null?(lookup.bpm==null?"":String(lookup.bpm)):String(beatmap.bpm));
   }

   setObjects(beatmap.total_objects==null?"":String(beatmap.total_objects));
   setStars(beatmap.difficulty_rating==null?"":Number(beatmap.difficulty_rating).toFixed(2));
  }catch(error){
   const message=error instanceof Error?error.message:"Error desconocido";
   setApiError(language==="es"?`Puntuación importada, pero no se pudieron cargar los datos del beatmap: ${message}`:`Score imported, but beatmap data could not be loaded: ${message}`);
  }finally{
   setApiLoading(false);
  }
 };

 function renderCard(canvas:HTMLCanvasElement,download=false){
  canvas.width=1920;canvas.height=1080;
  const version=(drawVersionsRef.current.get(canvas)||0)+1;
  drawVersionsRef.current.set(canvas,version);
  const context=canvas.getContext("2d");if(!context)return;
  const x:CanvasRenderingContext2D=context;
  const loadImg=(src:string)=>new Promise<HTMLImageElement|null>(resolve=>{if(!src)return resolve(null);const img=new Image();if(src.startsWith("http://")||src.startsWith("https://"))img.crossOrigin="anonymous";img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;});
  const flagSrc=(cardStyle==="thumbnail"||cardStyle==="cpol")&&countryCodes.includes(country)?`https://flagcdn.com/w1280/${country.toLowerCase()}.png`:"";
  Promise.all([loadImg(bgImage),loadImg(pfpImage),loadImg(flagSrc),loadImg(cardStyle==="banner"||cardStyle==="cpol"?logoImage:""),cardStyle==="banner"||cardStyle==="cpol"?loadBannerFont():null,Promise.all(Object.entries(modIcons).map(async([k,v])=>[k,await loadImg(v)] as const))]).then(([bgImg,pfpImg,flagImg,logoImg,,icons])=>{
  if(drawVersionsRef.current.get(canvas)!==version)return;
  const g=x.createLinearGradient(0,0,1920,1080);g.addColorStop(0,"#273247");g.addColorStop(.55,"#765044");g.addColorStop(1,"#17202d");x.fillStyle=g;x.fillRect(0,0,1920,1080);
  if(bgImg){const scale=Math.max(1920/bgImg.width,1080/bgImg.height),w=bgImg.width*scale,h=bgImg.height*scale,dx=(1920-w)/2,dy=(1080-h)/2;
   if((mode==="blur"||mode==="both")&&blur>0){const tmp=document.createElement("canvas");tmp.width=1920;tmp.height=1080;const tx=tmp.getContext("2d");
    if(tx){try{tx.filter=`blur(${Math.min(blur*2,48)}px)`;tx.drawImage(bgImg,dx,dy,w,h);x.drawImage(tmp,0,0);}catch{const s2=Math.max(1,Math.min(16,Math.round(blur/2)));const sw=Math.max(1,Math.round(1920/s2)),sh=Math.max(1,Math.round(1080/s2));const mini=document.createElement("canvas");mini.width=sw;mini.height=sh;const mx=mini.getContext("2d");if(mx){mx.drawImage(bgImg,dx/s2,dy/s2,w/s2,h/s2);x.imageSmoothingEnabled=true;x.drawImage(mini,0,0,1920,1080);}}}}
   else{x.drawImage(bgImg,dx,dy,w,h);}}
  const overlayAlpha=Math.min(0.75,shade*0.75+0.12);
  x.fillStyle=`rgba(8,11,18,${overlayAlpha})`;x.fillRect(0,0,1920,1080);
  const save=()=>{if(!download)return;const url=canvas.toDataURL("image/png");const a=document.createElement("a");a.download="droidcard-score.png";a.href=url;a.style.display="none";document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1000);};
  let title=map.replace(/\.osu$/i,"");
  if(diff&&title.endsWith(`[${diff}]`))title=title.slice(0,-(diff.length+2)).trim();
  if(cardStyle==="cpol"){drawCpol(x,pfpImg,flagImg,logoImg,title,bgImg,Object.fromEntries(icons as (readonly [string,HTMLImageElement|null])[]));save();return;}
  if(cardStyle==="banner"){drawBanner(x,pfpImg,logoImg,title);save();return;}
  if(cardStyle==="thumbnail"){drawThumbnail(x,pfpImg,flagImg,title);save();return;}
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
  if(country.trim()){const countryText=countryCodes.includes(country)?countryLabel(country):country;txt(countryText,220,494,fitSize(countryText,19,16,0.72),"#78ded5","600","center");}
  if(global.trim())txt(`Global: ${global}`,220,524,fitSize(`Global: ${global}`,18,16,0.72),"#e6e8f0","500","center");
  if(national.trim())txt(`National: ${national}`,220,552,fitSize(`National: ${national}`,18,16,0.72),"#e6e8f0","500","center");
  if(playerPp.trim()){txt(`PP: ${playerPp.replace(/pp$/i,"")}pp`,220,588,fitSize(playerPp,22,12,0.7),"#6ce5b1","700","center");}
  box(102,794,236,44,10,"rgba(8,11,18,.52)","rgba(255,255,255,.16)");
  txt(date,220,823,16,"#cfd3df","400","center");
  if(bgImg){
   const scale=Math.max(1920/bgImg.width,1080/bgImg.height);
   const w=bgImg.width*scale,h=bgImg.height*scale;
   const dx=(1920-w)/2,dy=(1080-h)/2;
   const centerBg=document.createElement("canvas");
   centerBg.width=1920;centerBg.height=1080;
   const centerCtx=centerBg.getContext("2d");
   if(centerCtx){
    centerCtx.filter=`blur(${Math.min(blur*2.5,60)}px)`;
    centerCtx.drawImage(bgImg,dx,dy,w,h);
    x.save();
    x.beginPath();
    x.roundRect(386,212,1124,656,22);
    x.clip();
    x.drawImage(centerBg,0,0);
    x.fillStyle=`rgba(10,13,20,${Math.min(0.42,overlayAlpha*0.58)})`;
    x.fillRect(386,212,1124,656);
    x.restore();
   }
  }
  box(386,212,1124,656,22,"rgba(12,16,26,.22)","rgba(255,255,255,.24)");
  box(406,232,1084,132,16,"rgba(10,13,22,.36)","rgba(255,255,255,.18)");
  txt(title,948,284,38,"#ffffff","700","center");
  txt(`Map: ${mapper}   Diff: ${diff}`,948,322,20,"#6fe3c1","600","center");
  diffList.forEach((df,idx)=>{const cx=430+idx*24,cy=348;x.beginPath();x.arc(cx,cy,7,0,Math.PI*2);x.fillStyle=df.color;x.fill();if(df.id===selectedDiffId){x.beginPath();x.arc(cx,cy,10,0,Math.PI*2);x.strokeStyle="#ffffff";x.lineWidth=2;x.stroke();}});
  const rankLen=displayRank.length;
  const rankFont=112*(rankLen>=2?0.78:1);
  box(406,384,218,464,18,"rgba(10,13,22,.34)","rgba(255,255,255,.18)");
  txt("Rank",515,422,19,"#d0d4e0","500","center");
  txt(displayRank||"-",515,620,rankFont,rankColor,"700","center");
  const hasScore=shown.includes("score");
  if(hasScore){
   const pos=centerTextPosition.score,labelPos=pos.label,valuePos=pos.value;
   const labelX=(labelPos.align==="left"?666:labelPos.align==="center"?1066:1466)+labelPos.x;
   const valueX=(valuePos.align==="left"?666:valuePos.align==="center"?1066:1462)+valuePos.x;
   box(642,384,848,142,16,"rgba(12,16,26,.34)","rgba(255,255,255,.2)");
   txt("Score",labelX,418+labelPos.y,19,"#d0d4e0","500",labelPos.align);
   txt(formatStat("score",stats.score),valueX,482+valuePos.y,Math.round(fitSize(stats.score,52,11,0.62)*statScale.score/100),"#ffffff","700",valuePos.align);
  }
  const midPair:CenterTextKey[]=(["combo","accuracy"] as CenterTextKey[]).filter(k=>visible[k]);
  midPair.forEach((k,idx)=>{
   const mw=414,mx=642+idx*434,my=542,mh=142;
   const pos=centerTextPosition[k],labelPos=pos.label,valuePos=pos.value;
   const labelX=(labelPos.align==="left"?mx+22:labelPos.align==="center"?mx+mw/2:mx+mw-22)+labelPos.x;
   const valueX=(valuePos.align==="left"?mx+24:valuePos.align==="center"?mx+mw/2:mx+mw-24)+valuePos.x;
   box(mx,my,mw,mh,16,"rgba(12,16,26,.34)","rgba(255,255,255,.2)");
   txt(labels[k],labelX,my+34+labelPos.y,19,"#d0d4e0","500",labelPos.align);
   txt(formatStat(k,stats[k]),valueX,my+96+valuePos.y,Math.round(fitSize(stats[k],42,9,0.64)*statScale[k]/100),k==="combo"?"#f5d04c":"#ffffff","700",valuePos.align);
  });
  const botExtras=shown.filter(k=>k!=="score"&&k!=="combo"&&k!=="accuracy");
  const botCards=[{label:"Mods",val:modsDisplay,col:"#f5d04c",sc:1,soft:7},...botExtras.map(k=>({label:labels[k],val:formatStat(k,stats[k]),col:k==="miss"?"#ff7b93":k==="pp"?"#6ce5b1":"#ffffff",sc:statScale[k]/100,soft:k==="pp"?8:6}))];
  const bwCount=Math.max(1,botCards.length);
  const bGap=18,bTotalW=848,bCardW=(bTotalW-bGap*(bwCount-1))/bwCount;
  const maxCardFont=Math.max(20,Math.min(34,Math.floor(bCardW/6.2)));
  botCards.forEach((bc,idx)=>{
   const bx=642+idx*(bCardW+bGap),by=700,bh=148;
   box(bx,by,bCardW,bh,16,"rgba(12,16,26,.34)","rgba(255,255,255,.2)");
   const key:BottomTextKey=idx===0?"mods":botExtras[idx-1];
   const pos=bottomTextPosition[key];
   const labelPos=pos.label;
   const valuePos=pos.value;
   const labelX=(labelPos.align==="left"?bx+16:labelPos.align==="center"?bx+bCardW/2:bx+bCardW-16)+labelPos.x;
   const valueX=(valuePos.align==="left"?bx+14:valuePos.align==="center"?bx+bCardW/2:bx+bCardW-14)+valuePos.x;
   const availableWidth=bCardW-28;
   const preferredSize=Math.max(10,Math.round(maxCardFont*bc.sc));
   x.font=`700 ${preferredSize}px Arial`;
   const measuredWidth=x.measureText(bc.val).width;
   const autoScale=measuredWidth>0?Math.min(1,availableWidth/measuredWidth):1;
   const valueSize=Math.max(10,Math.floor(preferredSize*autoScale));
   txt(bc.label,labelX,by+34+labelPos.y,17,"#d0d4e0","500",labelPos.align);
   txt(bc.val,valueX,by+96+valuePos.y,valueSize,bc.col,"700",valuePos.align);
  });
  box(1530,212,316,656,22,"rgba(10,13,22,.42)","rgba(255,255,255,.24)");
  box(1564,238,248,46,12,"rgba(255,255,255,.14)","rgba(255,255,255,.22)");
  txt(mapStatus,1688,268,20,"#ffffff","600","center");
  const quickVals=[adjustedLength,adjustedBpm,objects,stars];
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
  save();
  });
 }
 // Coordinates follow a 1488x820 enlargement of the reference, scaled to 1920x1080.
 function drawCpol(x:CanvasRenderingContext2D,pfp:HTMLImageElement|null,flag:HTMLImageElement|null,logo:HTMLImageElement|null,title:string,bg:HTMLImageElement|null,icons:Record<string,HTMLImageElement|null>){
  const X=(v:number)=>v*1.29,Y=(v:number)=>v*1.317;
  const font=(size:number,weight=600)=>`${weight} ${size}px Nunito, "Trebuchet MS", sans-serif`;
  const fit=(t:string,size:number,max:number,weight=600)=>{x.font=font(size,weight);const w=x.measureText(t).width;return w>max?Math.floor(size*max/w):size;};
  const put=(t:string,a:number,b:number,size:number,col="#ffffff",align:CanvasTextAlign="center",weight=600,glow="",blur=0)=>{x.save();x.font=font(size,weight);x.textAlign=align;x.textBaseline="middle";x.shadowColor=glow||"rgba(0,0,0,.7)";x.shadowBlur=glow?blur:5;x.shadowOffsetY=glow?0:4;x.fillStyle=col;x.fillText(t,X(a),Y(b));x.restore();};
  const box=(a:number,b:number,w:number,h:number,r:number|number[],fill:string,stroke="")=>{x.beginPath();x.roundRect(X(a),Y(b),X(w),Y(h),r);x.fillStyle=fill;x.fill();if(stroke){x.lineWidth=6;x.strokeStyle=stroke;x.stroke();}};
  const short=(v:string)=>{const n=Number(v.replace(/[,x]/gi,""));return Number.isFinite(n)&&n>=1000?`${+(n/1000).toFixed(1)}K`:v.replace(/x$/i,"");};
  const round=(v:string)=>{const n=Number(v.replace(/,/g,""));return Number.isFinite(n)?String(Math.round(n)):v;};
  // Panel colours follow the average hue of the map background.
  let hue=199;
  if(bg){const c=document.createElement("canvas");c.width=c.height=1;const g=c.getContext("2d");if(g){g.drawImage(bg,0,0,1,1);const [r,gr,b]=g.getImageData(0,0,1,1).data,max=Math.max(r,gr,b),d=max-Math.min(r,gr,b);if(d>8)hue=Math.round((60*(max===r?(gr-b)/d:max===gr?(b-r)/d+2:(r-gr)/d+4)+360)%360);}}
  const line=`hsl(${hue},65%,30%)`,dark=`hsl(${hue},65%,10%)`,accentHue=`hsl(${hue},85%,66%)`;
  const isFc=Number(stats.miss)===0&&stats.miss!=="";
  box(0,296,1488,524,0,`hsla(${hue},45%,6%,.9)`);box(8,296,1472,6,3,line);
  // Misses (or FC), stars tab and PP.
  if(isFc||showFc){put("FC",48,142,235,"#ffb547","left",700,"#ff9d1f",45);}
  else if(visible.miss&&stats.miss){const size=fit(stats.miss,265,X(250),700);put(stats.miss,48,142,size,"#ff3358","left",700,"#ff1744",45);x.font=font(size,700);put("x",48+x.measureText(stats.miss).width/1.29+6,162,size*.65,"#ff3358","left",700,"#ff1744",35);}
  // Tab icon and star colour follow the map status.
  const [tab,starCol,icon]=({Loved:["#c24f86","#ff7ec0","heart"],Approved:["#4f9a55","#8ee67a","check"],Qualified:["#3c9488","#62e6cf","check"],Pending:["#b07a35","#ffc35c","clock"],Graveyard:["#5c6066","#c3c7cd","cross"]} as Record<string,string[]>)[mapStatus]??["#3d86a8","#55c3f5","chevrons"];
  if(stars){box(522,-20,118,116,[0,0,60,60],tab);
   const cx=X(578),cy=Y(48);x.save();x.translate(cx,cy);x.strokeStyle=x.fillStyle="#ffffff";x.lineWidth=11;x.lineCap="round";x.lineJoin="round";x.beginPath();
   if(icon==="heart"){x.moveTo(0,32);x.bezierCurveTo(-55,-4,-30,-48,0,-18);x.bezierCurveTo(30,-48,55,-4,0,32);x.fill();}
   else{if(icon==="chevrons")for(const dy of [-20,8]){x.moveTo(-23,dy+21);x.lineTo(0,dy);x.lineTo(23,dy+21);}
    else if(icon==="check"){x.moveTo(-26,2);x.lineTo(-7,22);x.lineTo(28,-18);}
    else if(icon==="clock"){x.arc(0,0,30,0,Math.PI*2);x.moveTo(0,-16);x.lineTo(0,0);x.lineTo(14,8);}
    else{x.moveTo(0,-30);x.lineTo(0,30);x.moveTo(-20,-10);x.lineTo(20,-10);}
    x.stroke();}
   x.restore();
   put(stars,672,60,fit(stars,126,X(330),700),starCol,"left",700,starCol,22);}
  if(visible.pp&&stats.pp){const t=`${round(stats.pp)}PP`;put(t,1420,90,fit(t,118,X(390),700),"#ffffff","right",700,"rgba(255,255,255,.55)",22);}
  if(fcPp&&!isFc&&!showFc){const t=`${round(fcPp)}PP`;put(t,1420,184,fit(t,85,X(330),700),"#ffc04d","right",700,"rgba(255,170,40,.55)",18);}
  // Combo, difficulty and BPM pills on the divider.
  const full=stats.combo.replace(/[,x\s]/gi,"").replace(/\B(?=(\d{3})+(?!\d))/g," ");
  const combo=!visible.combo||!stats.combo?"":isFc||showFc?`${full}x`:mapCombo?`${short(stats.combo)} / ${short(mapCombo)}`:`${full}x`;
  if(combo){box(36,259,266,81,50,dark,line);put(combo,169,300,fit(combo,62,X(236)),"#ffffff");}
  if(diff){const size=fit(diff,52,X(540));x.font=font(size);const w=Math.min(590,Math.max(320,x.measureText(diff).width/1.29+70));box(735-w/2,257,w,86,12,dark,line);put(diff,735,301,size);}
  if(adjustedBpm){const t=`${adjustedBpm}bpm`;box(1168,259,268,81,50,dark,line);put(t,1302,300,fit(t,62,X(236)));}
  put(title,735,408,fit(title,88,X(1180),700),"#ffffff","center",700);
  // Rank, accuracy and map position.
  if(displayRank){const base=baseRank==="SS"?"X":baseRank,shown=base.charAt(0),silver=(shown==="X"||shown==="S")&&(hasHd||activeMods.includes("FL")||/H$/.test(rank.trim().toUpperCase()));
   const col=silver?"#c7d0e0":({X:"#f5d547",S:"#f5c94a",A:"#5fe35f",B:"#4fa8ff",C:"#cf6bff",D:"#ff4d5e"} as Record<string,string>)[shown]??"#ffffff";
   put(shown,182,552,315,col,"center",400,col,40);}
  if(visible.accuracy&&stats.accuracy)put(stats.accuracy,604,518,fit(stats.accuracy,80,X(250),400),"#ffffff","right",400);
  if(mapRank){const n=mapRank.replace(/^#/,""),col=n==="1"?"#ffd45c":n==="2"?"#a9d4ee":n==="3"?"#e89a5b":"#3fdc9a";put(`#${n}`,604,617,72,col,"right",400,col,14);}
  // Avatar with the flag overlapping its lower edge.
  const ax=X(642),ay=Y(471),aw=X(186),ah=Y(186);
  x.save();x.beginPath();x.roundRect(ax,ay,aw,ah,24);x.clip();
  if(pfp){const z=Math.max(aw/pfp.width,ah/pfp.height);x.drawImage(pfp,ax+(aw-pfp.width*z)/2,ay+(ah-pfp.height*z)/2,pfp.width*z,pfp.height*z);}
  else{x.fillStyle="#20242f";x.fillRect(ax,ay,aw,ah);put(player[0]||"?",735,564,120);}
  x.restore();
  if(flag){x.save();x.beginPath();x.roundRect(X(696),Y(627),X(78),Y(52),10);x.clip();x.drawImage(flag,X(696),Y(627),X(78),Y(52));x.restore();}
  // Name box and mod badges.
  box(864,471,584,95,18,`hsl(${hue},50%,13%)`);box(864,471,9,95,[18,0,0,18],line);put(player,894,519,fit(player,84,X(530)),"#ffffff","left");
  const mods=!modsKnown?[]:[...activeMods.filter(m=>m!=="CS"),...(hasCs?[`${csSpeed.toFixed(2)}x`]:[])];
  const shown=mods.length?mods:modsDisplay==="No Mod"?["NM"]:[];
  const bw=Math.min(98,590/(shown.length||1));
  shown.forEach((m,i)=>{const left=864+i*bw,img=icons[m];
   if(img){const z=Math.min(X(bw-4)/img.width,Y(74)/img.height);x.drawImage(img,X(left+bw/2)-img.width*z/2,Y(619)-img.height*z/2,img.width*z,img.height*z);return;}
   const col=["DT","NC"].includes(m)?"#7b74e8":["EZ","NF","HT","RE"].includes(m)?"#8fd46a":["HD","HR","FL","SD","PF"].includes(m)?"#e8d36a":"#8fb4c8",ink=["DT","NC"].includes(m)?"#ffffff":"#14181f";
   box(left,585,bw,67,[i?0:14,i===shown.length-1?14:0,i===shown.length-1?14:0,i?0:14],col);
   if(!modPaths[m]){put(m,left+bw/2,620,fit(m,46,X(bw-10),700),ink,"center",700);return;}
   const z=Math.min(3,X(bw-12)/24);x.save();x.translate(X(left+bw/2)-12*z,Y(618.5)-12*z);x.scale(z,z);x.strokeStyle=ink;x.lineWidth=2.4;x.lineCap="round";x.lineJoin="round";x.stroke(new Path2D(modPaths[m]));x.restore();});
  // Bottom caption; words between *asterisks* take the accent colour.
  if(caption.trim()){const parts=caption.split("*").map((t,i)=>({t,on:i%2===1}));const full=parts.map(p=>p.t).join("");const size=fit(full,82,1300,600);x.font=font(size);let at=735-x.measureText(full).width/2/1.29;
   for(const p of parts){if(!p.t)continue;x.font=font(size);const w=x.measureText(p.t).width/1.29;put(p.t,at,728,size,p.on?accentHue:"#ffffff","left");at+=w;}}
  // Your own logo where the reference shows a platform icon.
  if(logo){const z=Math.min(X(118)/logo.width,Y(104)/logo.height);x.drawImage(logo,X(28),Y(786)-logo.height*z,logo.width*z,logo.height*z);}
 }
 function drawBanner(x:CanvasRenderingContext2D,pfp:HTMLImageElement|null,logo:HTMLImageElement|null,title:string){
  const font=(size:number)=>`700 ${size}px Quicksand, "Trebuchet MS", sans-serif`;
  const width=(s:string,size:number)=>{x.font=font(size);return x.measureText(s).width;};
  const fit=(s:string,size:number,max:number)=>{const w=width(s,size);return w>max?Math.floor(size*max/w):size;};
  const put=(s:string,a:number,b:number,size:number,col="#ffffff",align:CanvasTextAlign="left",glow="",blur=0)=>{x.save();x.font=font(size);x.textAlign=align;x.textBaseline="middle";if(glow){x.shadowColor=glow;x.shadowBlur=blur;}else{x.shadowColor="rgba(0,0,0,.6)";x.shadowOffsetY=col==="#ffffff"?5:0;x.shadowBlur=col==="#ffffff"?6:0;}x.fillStyle=col;x.fillText(s,a,b);x.restore();};
  const pill=(a:number,b:number,w:number,h:number,col:string,radius:number|number[]=h/2,border="#ffffff")=>{x.beginPath();x.roundRect(a,b,w,h,radius);x.fillStyle=col;x.fill();x.lineWidth=6;x.strokeStyle=border;x.stroke();};
  // Dark panel under a clear top strip, separated by a white line.
  x.fillStyle="rgba(3,32,42,.8)";x.fillRect(0,211,1920,869);x.fillStyle="#ffffff";x.fillRect(0,207,1920,7);
  // Star rating tab hanging from the top edge, BPM pill on the line.
  if(stars){const size=fit(stars,76,330),w=width(stars,size),total=w+80;pill(953-total/2-55,-10,total+110,120,"#0a0b0d",[0,0,55,55]);put(stars,953-total/2,58,size);put("★",953-total/2+w+8,55,80,"#ffbe55");}
  if(adjustedBpm){const t=`${adjustedBpm} bpm`,size=fit(t,48,480),w=Math.max(340,width(t,size)+80);pill(955-w/2,172,w,80,"#0a0b0d");put(t,955,213,size,"#ffffff","center");}
  // White player band from the left edge, avatar on top of it.
  const name=fit(player,82,700);
  x.fillStyle="#ffffff";x.beginPath();x.roundRect(0,288,width(player,name)+430,126,[0,63,63,0]);x.fill();
  x.save();x.beginPath();x.arc(202,352,104,0,Math.PI*2);x.clip();
  if(pfp){const z=Math.max(208/pfp.width,208/pfp.height);x.drawImage(pfp,202-pfp.width*z/2,352-pfp.height*z/2,pfp.width*z,pfp.height*z);}
  else{x.fillStyle="#20242f";x.fillRect(98,248,208,208);put(player[0]||"?",202,355,100,"#ffffff","center");}
  x.restore();x.beginPath();x.arc(202,352,106,0,Math.PI*2);x.lineWidth=8;x.strokeStyle="#ffffff";x.stroke();
  put(player,350,354,name,"#0c0e12");
  put(title,95,545,fit(title,132,1300));
  if(diff)put(`[${diff}]`,98,652,fit(`[${diff}]`,66,1300));
  // Mod pills followed by the accuracy pill, shrunk if there are many.
  const mods=!modsKnown?[]:[...activeMods.filter(m=>m!=="CS"),...(hasCs?[`${csSpeed.toFixed(2)}x`]:[])];
  const items=[...(mods.length?mods:modsDisplay==="No Mod"?["NM"]:[]).map(t=>({t,light:false})),...(visible.accuracy&&stats.accuracy?[{t:stats.accuracy,light:true}]:[])];
  const pillW=(i:{t:string;light:boolean})=>Math.max(i.light?290:120,width(i.t,54)+54);
  const need=items.reduce((n,i)=>n+pillW(i)+20,0),q=Math.min(1,1300/(need||1));
  let px=99;
  for(const i of items){const w=pillW(i)*q;pill(px,720,w,82*q,i.light?"#ffffff":"#0a0b0d");put(i.t,px+w/2,720+43*q,54*q,i.light?"#0c0e12":"#ffffff","center");px+=w+20*q;}
  let end=95;
  if(visible.pp&&stats.pp){const n=Number(stats.pp.replace(/,/g,"")),t=`${Number.isFinite(n)?Math.round(n):stats.pp}pp`,size=Math.round(148*statScale.pp/100);put(t,95,900,size,"#ffffff","left","rgba(255,255,255,.55)",22);end+=width(t,size)+28;}
  if(showFc)put("FC",end,900,148,"#fdf6a8","left","#ffe45c",32);
  if(displayRank){for(let i=0;i<2;i++)put(displayRank[0],1690,500,590,"#f4f4f4","center",rankColor==="#c7d0e0"?"#ffffff":rankColor,60);}
  // Optional watermark in the bottom-right corner.
  if(logo){const z=Math.min(230/logo.width,160/logo.height);x.save();x.globalAlpha=.5;x.drawImage(logo,1870-logo.width*z,1040-logo.height*z,logo.width*z,logo.height*z);x.restore();}
 }
 // Layout adapted from ishnad/automatic-osu-thumbnail-maker (1920x1080).
 function drawThumbnail(x:CanvasRenderingContext2D,pfp:HTMLImageElement|null,flag:HTMLImageElement|null,title:string){
  // Bowl-shaped frame: the player's flag, or the accent colour if there is none.
  const k=frameScale/100;
  const outside=(ry:number)=>{x.beginPath();x.rect(0,0,1920,1080);x.ellipse(960,0,935*k,ry*k,0,0,Math.PI*2);x.clip("evenodd");};
  x.save();outside(888);
  if(flag){const f=Math.max(1920/flag.width,1080/flag.height);x.save();x.filter="blur(12px)";const g=f*1.04;x.drawImage(flag,960-flag.width*g/2,540-flag.height*g/2,flag.width*g,flag.height*g);x.restore();
   x.fillStyle="rgba(8,11,18,.45)";x.fillRect(0,0,1920,1080);}
  else{x.fillStyle=accent;x.fillRect(0,0,1920,1080);}
  // Darker rim around the opening.
  x.beginPath();x.ellipse(960,0,935*k+30,933*k,0,0,Math.PI*2);x.fillStyle="rgba(0,0,0,.35)";x.fill();
  x.restore();
  x.save();const c=contentScale/100*Math.min(1,k);x.translate(960,0);x.scale(c,c);x.translate(-960,0);
  const font=(size:number)=>`700 ${size}px "Trebuchet MS", Arial, sans-serif`;
  const fit=(s:string,size:number,max:number)=>{x.font=font(size);const w=x.measureText(s).width;return w>max?Math.floor(size*max/w):size;};
  const put=(s:string,a:number,b:number,size:number,align:CanvasTextAlign="center",col="#ffffff",max=1800)=>{
   x.font=font(fit(s,size,max));x.textAlign=align;x.lineJoin="round";x.lineWidth=8;x.strokeStyle="#000000";x.strokeText(s,a,b);x.fillStyle=col;x.fillText(s,a,b);
  };
  put(title,960,150,140,"center","#ffffff",1100);
  if(diff)put(`[${diff}]`,960,245,70,"center","#ffffff",960);
  x.save();x.beginPath();x.arc(960,480,170,0,Math.PI*2);x.clip();
  if(pfp){const z=Math.max(340/pfp.width,340/pfp.height);x.drawImage(pfp,960-pfp.width*z/2,480-pfp.height*z/2,pfp.width*z,pfp.height*z);}
  else{x.fillStyle="#20242f";x.fillRect(790,310,340,340);put(player[0]||"?",960,540,170);}
  x.restore();
  x.beginPath();x.arc(960,480,170,0,Math.PI*2);x.lineWidth=10;x.strokeStyle="#ffffff";x.stroke();
  // More than 4 mods are split into 2 or 3 rows so they stay readable.
  const tokens=!modsKnown?[]:[...activeMods.filter(m=>m!=="CS"),...(hasCs?[`${csSpeed.toFixed(2)}x`]:[])];
  const rowCount=tokens.length<=4?1:Math.min(3,Math.ceil(tokens.length/3));
  const per=Math.ceil(tokens.length/rowCount);
  const rows=tokens.length?Array.from({length:rowCount},(_,i)=>(i?"":"+")+tokens.slice(i*per,(i+1)*per).join("")):modsDisplay==="No Mod"?["NM"]:[];
  if(visible.accuracy&&stats.accuracy)put(stats.accuracy,750,415,Math.round(115*statScale.accuracy/100),"right","#ffffff",600);
  const base=[115,86,72][rowCount-1],maxW=rowCount>1?280:300;
  const size=rows.length?Math.min(...rows.map(r=>fit(r,base,maxW))):base;
  let modsWidth=0;
  rows.forEach((r,i)=>{x.font=font(size);modsWidth=Math.max(modsWidth,x.measureText(r).width+28);put(r,750,(rowCount>1?535:580)+i*(size+6),size,"right");});
  if(displayRank){x.save();x.shadowColor=rankColor;x.shadowBlur=28;put(displayRank[0],750-modsWidth,575,155,"right",rankColor);x.restore();}
  if(visible.pp&&stats.pp){const n=Number(stats.pp.replace(/,/g,""));put(`${Number.isFinite(n)?Math.round(n):stats.pp}PP`,1170,415,Math.round(115*statScale.pp/100),"left","#ffffff",600);}
  if(stars){put(stars,1170,580,115,"left");const w=x.measureText(stars).width;put("★",1180+w,580,120,"left","#ffd700");}
  if(showFc)put("FC",50,270,240,"left","#ffd700");
  put(player,960,790,100,"center","#ffffff",780);
  x.restore();
  // Whole flag in a corner, so emblems hidden by the opening are still visible.
  if(flag&&showFlag){const h=170,w=Math.min(300,h*flag.width/flag.height),hh=w*flag.height/flag.width;x.save();x.shadowColor="rgba(0,0,0,.7)";x.shadowBlur=20;x.drawImage(flag,40,1040-hh,w,hh);x.restore();x.strokeStyle="#ffffff";x.lineWidth=4;x.strokeRect(40,1040-hh,w,hh);}
 }
 function exportPng(){
  const canvas=document.createElement("canvas");
  renderCard(canvas,true);
 }
 useEffect(()=>{
  if(previewCanvasRef.current)renderCard(previewCanvasRef.current);
 });
 return <main className="app-shell">
  <header className="topbar"><div className="brand"><div className="brand-mark">D</div><div><strong>DroidCard</strong><span>osu!droid Score Card Maker</span></div></div><div className="topbar-actions"><button type="button" className="language-toggle" onClick={()=>setLanguage(v=>v==="es"?"en":"es")} aria-label={language==="es"?"Switch to English":"Cambiar a español"}>{language==="es"?"EN":"ES"}</button><button className="export-button" onClick={exportPng}><Download size={17}/> {language==="es"?"Exportar PNG":"Export PNG"}</button></div></header>
  <section className="intro"><div className="eyebrow"><Sparkles size={14}/> {language==="es"?"TARJETAS DE PUNTUACIÓN, REIMAGINADAS":"SCORE CARDS, REIMAGINED"}</div><h1>{language==="es"?"Tu resultado.":"Your score."} <span>{language==="es"?"Tu historia.":"Your story."}</span></h1><p>{language==="es"?"Una tarjeta inspirada en las pantallas de resultados de osu!droid: jugador, score y datos del beatmap en una sola composición.":"A card inspired by osu!droid result screens: player, score, and beatmap details in one composition."}</p></section>
  <div className="workspace">
   <section className="preview-panel"><div className="section-heading"><Eye size={18}/><h2>{language==="es"?"Vista previa":"Preview"}</h2><span className="live-tag">LIVE</span></div>
    <div className="mode-grid" style={{gridTemplateColumns:"repeat(4,1fr)"}} role="group" aria-label={language==="es"?"Estilo de tarjeta":"Card style"}>{(["classic","thumbnail","banner","cpol"] as const).map(st=><button type="button" key={st} aria-pressed={cardStyle===st} className={cardStyle===st?"mode active":"mode"} onClick={()=>setCardStyle(st)}>{st==="classic"?(language==="es"?"Clásico":"Classic"):st==="thumbnail"?(language==="es"?"Miniatura":"Thumbnail"):st==="banner"?"Banner":"cpol"}</button>)}</div>
    {cardStyle!=="classic"&&<label className="check-label"><input type="checkbox" checked={showFc} onChange={e=>setShowFc(e.target.checked)}/>{language==="es"?"Mostrar FC":"Show FC"}</label>}
    {cardStyle==="thumbnail"&&<label className="check-label"><input type="checkbox" checked={showFlag} onChange={e=>setShowFlag(e.target.checked)}/>{language==="es"?"Mostrar bandera completa":"Show full flag"}</label>}
    {cardStyle==="cpol"&&([["Combo máximo del mapa","Map max combo",mapCombo,setMapCombo],["PP si fuera FC","PP if FC",fcPp,setFcPp],["Puesto en el mapa (#)","Map rank (#)",mapRank,setMapRank]] as const).map(([es,en,val,set])=><label className="check-label" key={en}>{language==="es"?es:en}<input type="text" inputMode="numeric" value={val} onChange={e=>set(e.target.value)}/></label>)}
    {cardStyle==="cpol"&&<label className="check-label">{language==="es"?"Frase inferior (*palabra* = color)":"Bottom caption (*word* = colour)"}<input type="text" value={caption} placeholder="New *Top* Play | 1st *FC*" onChange={e=>setCaption(e.target.value)}/></label>}
    {cardStyle==="cpol"&&<label className="check-label">{language==="es"?"Tus iconos de mods (hd.png, selection-mod-hidden.png…)":"Your mod icons (hd.png, selection-mod-hidden.png…)"}<input type="file" multiple accept="image/*" onChange={e=>{for(const f of Array.from(e.target.files??[])){const name=f.name.toLowerCase().replace(/\.[a-z]+$/,"").replace(/@2x$/,"").replace(/^selection-mod-/,"");const key=modFileNames[name]??name.toUpperCase();const r=new FileReader();r.onload=()=>setModIcons(prev=>({...prev,[key]:String(r.result)}));r.readAsDataURL(f);}}}/></label>}
    {(cardStyle==="banner"||cardStyle==="cpol")&&<label className="check-label">{language==="es"?"Logo (esquina inferior)":"Logo (bottom corner)"}<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>setLogoImage(String(r.result));r.readAsDataURL(f);}}/></label>}
    {cardStyle==="thumbnail"&&<>
     <label className="range-label">{language==="es"?"Tamaño del contenido":"Content size"} <b>{contentScale}%</b><input type="range" min="50" max="120" step="1" value={contentScale} onChange={e=>setContentScale(+e.target.value)}/></label>
     <label className="range-label">{language==="es"?"Tamaño de la abertura":"Opening size"} <b>{frameScale}%</b><input type="range" min="70" max="130" step="1" value={frameScale} onChange={e=>setFrameScale(+e.target.value)}/></label>
    </>}
    <canvas
      ref={previewCanvasRef}
      className="score-preview-canvas"
      width={1920}
      height={1080}
      aria-label="Vista previa de la tarjeta"
     />
     <div className="preview-diff-controls">
      <span>{language==="es"?"Dificultad jugada:":"Played difficulty:"}</span>
      {diffList.map(df=><button type="button" key={df.id} onClick={()=>selectPlayedDiff(df.id)} className={df.id===selectedDiffId?"diff-dot-chip selected-diff-dot":"diff-dot-chip"} title={`${df.name} (elegir diff)`} style={{background:df.color,borderRadius:"50%"}}/>)}
      <b className="mods-inline">{modsDisplay}</b>
     </div>
     <p className="preview-note">{language==="es"?"Vista previa idéntica al PNG · 1920 × 1080.":"Preview matches the exported PNG · 1920 × 1080."}</p>
   </section>
   <section className="editor-panel"><div className="section-heading"><SlidersHorizontal size={18}/><h2>{language==="es"?"Personalización":"Customization"}</h2></div>
    <div className="field-group api-importer">
     <h3>{language==="es"?"Importar desde osu!droid":"Import from osu!droid"}</h3>
     <p>{language==="es"?"Busca cualquier jugador mediante su nombre o UID.":"Find any player by username or UID."}</p>
     <div className="api-search-row">
      <input
       placeholder={language==="es"?"Nombre de jugador o UID":"Player username or UID"}
       value={apiQuery}
       onChange={e=>setApiQuery(e.target.value)}
       onKeyDown={e=>{if(e.key==="Enter")void searchOsuDroid();}}
      />
      <button type="button" onClick={()=>void searchOsuDroid()} disabled={apiLoading}>
       {apiLoading?(language==="es"?"Buscando...":"Searching..."):(language==="es"?"Buscar":"Search")}
      </button>
     </div>
     {apiError&&<p className="api-error">{apiError}</p>}
     {apiProfile&&<div className="api-profile">
      <strong>{apiProfile.Username}</strong>
      <div className="api-profile-stats">
       <span>UID: {apiProfile.UserId}</span>
       <span>Global: #{apiProfile.GlobalRank}</span>
       <span>Nacional: #{apiProfile.CountryRank}</span>
       <span>PP: {apiProfile.OverallPP}</span>
       <span>Plays: {apiProfile.OverallPlaycount}</span>
       <span>Accuracy: {(apiProfile.OverallAccuracy*100).toFixed(2)}%</span>
      </div>
      <button
       type="button"
       className="api-history-toggle"
       aria-expanded={!historyCollapsed}
       onClick={()=>setHistoryCollapsed(v=>!v)}
      >{historyCollapsed?(language==="es"?"Mostrar historial ↓":"Show history ↓"):(language==="es"?"Ocultar historial ↑":"Hide history ↑")}</button>
      {!historyCollapsed&&<>
      <div className="api-score-heading">
       <strong>{language==="es"?"Buscar mapas jugados":"Search played maps"}</strong>
       <span>{playedMaps.length} {language==="es"?"mapas":"maps"}</span>
      </div>
      <input
       className="api-map-search"
       placeholder={language==="es"?"Buscar por nombre del mapa...":"Search by map name..."}
       value={mapQuery}
       onChange={e=>{setMapQuery(e.target.value);setSelectedMapHash("");}}
      />
      {mapQuery.trim()!==""&&apiHasMore&&<button
       type="button"
       className="api-load-more"
       onClick={()=>void searchAllMapHistory()}
       disabled={apiLoading||apiSearchingAll}
      >{apiSearchingAll?`Searching... page ${apiSearchProgress}/100`:language==="es"?"Buscar en todo el historial":"Search entire history"}</button>}
      {apiSearchingAll&&<p className="api-search-progress">{language==="es"?"Revisando puntuaciones. Puedes seguir viendo los resultados mientras carga.":"Checking scores. You can keep browsing results while they load."}</p>}
      {mapQuery.trim()!==""&&filteredMaps.length===0&&
       <p>{language==="es"?"No hay mapas coincidentes entre las puntuaciones cargadas.":"No matching maps among the loaded scores."}</p>}
      {filteredMaps.length>0&&
       <div className="api-map-list">
        {filteredMaps.map(item=><button
         type="button"
         className={selectedMapHash===item.hash?"api-map active":"api-map"}
         key={item.hash}
         onClick={()=>setSelectedMapHash(item.hash)}
        >
         <span>{item.name}</span>
         <small>{item.count} {language==="es"?"puntuaciones":"scores"}</small>
        </button>)}
       </div>}
      <div className="api-score-heading">
       <strong>{selectedMapHash?(language==="es"?"Puntuaciones del mapa":"Map scores"):(language==="es"?"Puntuaciones recientes":"Recent scores")}</strong>
       <span>{selectedMapScores.length} {language==="es"?"cargadas":"loaded"}</span>
      </div>
      {selectedMapHash&&<button
       type="button"
       className="api-load-more"
       onClick={()=>setSelectedMapHash("")}
      >{language==="es"?"Ver todas las puntuaciones":"View all scores"}</button>}
      {selectedMapScores.map(score=><button
       type="button"
       className="api-score-card"
       key={score.id}
       onClick={()=>void importOsuDroidScore(score)}
      >
       <span className="api-card-top">
        <span className="api-card-map">{score.filename}</span>
        <span className="api-card-rank">{score.mark}</span>
       </span>
       <span className="api-card-pp">{score.pp == null ? "—" : `${formatNumber(score.pp,2)} PP`}</span>
       <span className="api-card-stats">
        <span><small>PRECISIÓN</small><strong>{(score.accuracy*100).toFixed(2)}%</strong></span>
        <span><small>COMBO</small><strong>{score.combo}x</strong></span>
        <span><small>PUNTUACIÓN</small><strong>{formatNumber(score.score)}</strong></span>
       </span>
       <span className="api-card-footer">
        <span>{score.date?new Date(score.date*1000).toLocaleDateString("es-CO"):language==="es"?"Fecha desconocida":"Unknown date"}</span>
        <span>Mods: {score.mods==null?language==="es"?"Se intentarán recuperar al importar":"Will be retrieved on import":"Available"}</span>
       </span>
      </button>)}
      {apiScores.length===0&&!apiLoading&&<p>{language==="es"?"No se encontraron puntuaciones.":"No scores found."}</p>}
      {apiHasMore&&<button
       type="button"
       className="api-load-more"
       onClick={()=>void loadMoreOsuDroid()}
       disabled={apiLoading}
      >{apiLoading?(language==="es"?"Cargando...":"Loading..."):(language==="es"?"Cargar 100 más":"Load 100 more")}</button>}
      </>}
     </div>}
    </div>
    <div className="field-group"><h3>{language==="es"?"Jugador y beatmap":"Player and beatmap"}</h3>
      <label className="upload-bg"><span>{language==="es"?"Foto de perfil (PFP)":"Profile picture (PFP)"}</span><input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const reader=new FileReader();reader.onload=()=>{setPfpImage(String(reader.result||""));setPfpName(f.name)};reader.readAsDataURL(f)}}}/></label>
      {pfpName&&<div className="bg-selected"><span>{pfpName}</span><button type="button" onClick={()=>{setPfpImage("");setPfpName("")}}>{language==="es"?"Quitar PFP":"Remove PFP"}</button></div>}
      <label>{language==="es"?"Jugador":"Player"}<input value={player} onChange={e=>setPlayer(e.target.value)}/></label>
      <label>{language==="es"?"País":"Country"}<select className="country-select" value={country?(countryCodes.includes(country)?"__country__":"Otro"):""} onChange={e=>{if(e.target.value!=="Otro"&&e.target.value!=="__country__")setCountry(e.target.value);}}><option value="">{language==="es"?"Seleccionar país":"Select country"}</option>{countryCodes.map(c=><option key={c} value={c}>{countryLabel(c)}</option>)}<option value="Otro">{language==="es"?"Otro (escribir abajo)":"Other (enter below)"}</option></select></label>
      {country&&!countryCodes.includes(country)&&<label>{language==="es"?"País personalizado":"Custom country"}<input value={country} onChange={e=>setCountry(e.target.value)}/></label>}
      {[[language==="es"?"Ranking nacional":"National ranking",national,setNational],[language==="es"?"Ranking global":"Global ranking",global,setGlobal],[language==="es"?"PP del jugador":"Player PP",playerPp,setPlayerPp],[language==="es"?"Beatmap":"Beatmap",map,setMap],[language==="es"?"Dificultad":"Difficulty",diff,setDiff],[language==="es"?"Artista":"Artist",artist,setArtist],[language==="es"?"Mapper":"Mapper",mapper,setMapper]].map(([label,value,set]:any)=><label key={label}>{label}<input value={value} onChange={e=>set(e.target.value)}/></label>)}
      <div className="diff-manager">
       <span className="diff-manager-title">{language==="es"?"Dificultades (puntos superiores)":"Difficulties (top dots)"}</span>
       <div className="diff-add-row">
        <input placeholder={language==="es"?"Nombre diff (ej. Extra)":"Difficulty name (e.g. Extra)"} value={newDiffName} onChange={e=>setNewDiffName(e.target.value)}/>
        <input type="color" className="diff-color-input" value={newDiffColor} onChange={e=>setNewDiffColor(e.target.value)}/>
        <button type="button" className="diff-action-btn" onClick={addDiff}>{language==="es"?"+ Diff":"+ Difficulty"}</button>
       </div>
       {diffList.length>0&&<label className="diff-played-select-wrap">{language==="es"?"Diff jugada":"Played difficulty"}<select className="country-select" value={selectedDiffId} onChange={e=>selectPlayedDiff(e.target.value)}>{diffList.map((df,idx)=><option key={df.id} value={df.id}>{idx+1}. {df.name}</option>)}</select></label>}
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
    <div className="field-group"><h3>{language==="es"?"Resultado":"Result"}</h3><div className="two-fields"><label>Rank<input value={rank} onChange={e=>setRank(e.target.value)}/></label><label>{language==="es"?"Mods (teclado)":"Mods (keyboard)"}<input placeholder={language==="es"?"Ej: HD DT CS":"e.g. HD DT CS"} value={mods} onChange={e=>setMods(e.target.value)}/></label></div>
      {hasCs&&<label className="range-label">Custom Speed (CS) <b>{csSpeed.toFixed(2).replace(/0$/,"").replace(/\.$/,"")}x</b><input type="range" min="0.5" max="2.0" step="0.05" value={csSpeed} onChange={e=>setCsSpeed(+e.target.value)}/></label>}
      <div className="mods-selector">{modOptions.map(m=><button type="button" key={m} className={activeMods.includes(m)?"mod-chip active":"mod-chip"} onClick={()=>toggleMod(m)}>{m}</button>)}<button type="button" className="mod-chip clear" onClick={()=>setMods("")}>NM</button></div>

     {(Object.keys(labels) as K[]).map(k=><div className={`stat-control ${visible[k]?"":"is-off"}`} key={k}>
      <div className="stat-control-top"><label className="check-label"><input type="checkbox" checked={visible[k]} onChange={e=>setVisible(v=>({...v,[k]:e.target.checked}))}/>{labels[k]}</label><input className="stat-value" value={stats[k]} disabled={!visible[k]} onChange={e=>setStat(k,e.target.value)}/></div>
      <label className="stat-size">{language==="es"?"Tamaño":"Size"} <b>{statScale[k]}%</b><input type="range" min="70" max="200" step="5" value={statScale[k]} disabled={!visible[k]} onChange={e=>setStatScale(v=>({...v,[k]:+e.target.value}))}/></label>
     </div>)}
     {cardStyle==="classic"&&<>
     <div className="bottom-position-editor">
      <h3>{language==="es"?"Posición de textos inferiores":"Bottom text positions"}</h3>
      {([
       {key:"mods" as BottomTextKey,label:"Mods"},
       {key:"pp" as BottomTextKey,label:"PP"},
       {key:"count300" as BottomTextKey,label:"300"},
       {key:"count100" as BottomTextKey,label:"100"},
       {key:"count50" as BottomTextKey,label:"50"},
       {key:"miss" as BottomTextKey,label:"Miss"}
      ]).filter(item=>item.key==="mods"||visible[item.key as K]).map(item=>
       <div className="bottom-position-card" key={item.key}>
        <strong>{item.label}</strong>
        {(["label","value"] as const).map(target=>
         <div className="bottom-position-row" key={target}>
          <span>{target==="label"?(language==="es"?"Etiqueta":"Label"):(language==="es"?"Valor":"Value")}</span>
          <select value={bottomTextPosition[item.key][target].align} onChange={e=>updateBottomText(item.key,target,{align:e.target.value as TextOffset["align"]})}>
           <option value="left">{language==="es"?"Izquierda":"Left"}</option>
           <option value="center">{language==="es"?"Centro":"Center"}</option>
           <option value="right">{language==="es"?"Derecha":"Right"}</option>
          </select>
          <div className="bottom-move-controls">
           <button type="button" onClick={()=>moveBottomText(item.key,target,0,-2)}>↑</button>
           <button type="button" onClick={()=>moveBottomText(item.key,target,-2,0)}>←</button>
           <button type="button" onClick={()=>moveBottomText(item.key,target,0,2)}>↓</button>
           <button type="button" onClick={()=>moveBottomText(item.key,target,2,0)}>→</button>
           <button type="button" onClick={()=>resetBottomText(item.key,target)}>↺</button>
          </div>
         </div>
        )}
       </div>
      )}
     </div>
     <div className="bottom-position-editor">
      <h3>{language==="es"?"Posición de textos centrales":"Center text positions"}</h3>
      {([
       {key:"score" as CenterTextKey,label:"Score"},
       {key:"combo" as CenterTextKey,label:"Max Combo"},
       {key:"accuracy" as CenterTextKey,label:"Accuracy"}
      ]).filter(item=>visible[item.key]).map(item=>
       <div className="bottom-position-card" key={item.key}>
        <strong>{item.label}</strong>
        {(["label","value"] as const).map(target=>
         <div className="bottom-position-row" key={target}>
          <span>{target==="label"?(language==="es"?"Etiqueta":"Label"):(language==="es"?"Valor":"Value")}</span>
          <select value={centerTextPosition[item.key][target].align} onChange={e=>updateCenterText(item.key,target,{align:e.target.value as TextOffset["align"]})}>
           <option value="left">{language==="es"?"Izquierda":"Left"}</option>
           <option value="center">{language==="es"?"Centro":"Center"}</option>
           <option value="right">{language==="es"?"Derecha":"Right"}</option>
          </select>
          <div className="bottom-move-controls">
           <button type="button" onClick={()=>moveCenterText(item.key,target,0,-2)}>↑</button>
           <button type="button" onClick={()=>moveCenterText(item.key,target,-2,0)}>←</button>
           <button type="button" onClick={()=>moveCenterText(item.key,target,0,2)}>↓</button>
           <button type="button" onClick={()=>moveCenterText(item.key,target,2,0)}>→</button>
           <button type="button" onClick={()=>resetCenterText(item.key,target)}>↺</button>
          </div>
         </div>
        )}
       </div>
      )}
     </div>
     </>}
    </div>
    <div className="field-group"><h3>{language==="es"?"Información del beatmap":"Beatmap information"}</h3><label>{language==="es"?"Estado del mapa":"Map status"}<select className="country-select" value={mapStatus} onChange={e=>setMapStatus(e.target.value)}><option value="">{language==="es"?"Seleccionar estado":"Select status"}</option>{statusOptions.map(st=><option key={st} value={st}>{st}</option>)}</select></label><div className="two-fields">{[[language==="es"?"Duración":"Length",length,setLength],["BPM",bpm,setBpm],[language==="es"?"Objetos":"Objects",objects,setObjects],["Estrellas",stars,setStars]].map(([l,v,s]:any)=><label key={l}>{l}<input value={v} onChange={e=>s(e.target.value)}/></label>)}</div><label>{language==="es"?"Fecha":"Date"}<input value={date} onChange={e=>setDate(e.target.value)}/></label></div>
    <div className="field-group"><h3>{language==="es"?"Fondo del beatmap":"Beatmap background"}</h3>
      <label className="upload-bg"><span>{language==="es"?"Seleccionar imagen de fondo":"Select background image"}</span><input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const reader=new FileReader();reader.onload=()=>{setBgImage(String(reader.result||""));setBgName(f.name)};reader.readAsDataURL(f)}}}/></label>
      {bgName&&<div className="bg-selected"><span>{bgName}</span><button type="button" onClick={()=>{setBgImage("");setBgName("")}}> {language==="es"?"Quitar imagen":"Remove image"}</button></div>}
      <p className="bg-help">{language==="es"?"Elige una imagen guardada en tu teléfono. Se usará en la vista previa y en el PNG exportado.":"Choose an image saved on your phone. It will be used in the preview and exported PNG."}</p>
     </div>
     <div className="field-group"><h3>{language==="es"?"Fondo y estilo":"Background and style"}</h3><div className="mode-grid">{(["original","blur","dark","both"]).map(m=><button key={m} className={mode===m?"mode active":"mode"} onClick={()=>setMode(m)}>{({original:"Original",blur:"Blur",dark:language==="es"?"Oscuro":"Dark",both:language==="es"?"Ambos":"Both"} as any)[m]}</button>)}</div><label className="range-label">{language==="es"?"Desenfoque":"Blur"} <b>{blur}px</b><input type="range" min="0" max="30" value={blur} onChange={e=>setBlur(+e.target.value)}/></label><label className="range-label">{language==="es"?"Oscurecimiento":"Darkness"} <b>{dark}%</b><input type="range" min="0" max="85" value={dark} onChange={e=>setDark(+e.target.value)}/></label><label>{language==="es"?"Color de acento":"Accent color"}<input className="color-input" type="color" value={accent} onChange={e=>setAccent(e.target.value)}/></label></div>
    <button className="wide-export" onClick={exportPng}><Download size={17}/> {language==="es"?"Exportar tarjeta PNG":"Export scorecard PNG"}</button>
   </section>
    </div>
  <footer>DROIDCARD <span>·</span> Redesign 0.3.0</footer>
 </main>;
}
