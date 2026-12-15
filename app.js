(()=>{
"use strict";
const STORE="friday_gym_app_v4";
const LEGACY_STORES=["friday_gym_app_v3","friday_gym_app_v2"];
const APP_VERSION=363;
const CATEGORIES=["Beine","Brust","Rücken","Schulter","Bizeps","Trizeps","Core"];
const WEEKDAYS=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
const WEEKDAY_PLURALS=["Sonntage","Montage","Dienstage","Mittwoche","Donnerstage","Freitage","Samstage"];
const LEG_PRESS_STACK=[21,29,37,45,53,61,69,77,85,93,101,109,117,125,133,141,149,157,165,173,181,189,197,205,213];
const ONESIGNAL_APP_ID="27e3d356-24f5-48c7-bb0e-211585d3a179";
const ONESIGNAL_SW_PATH="/Gym-Tracker/onesignal/OneSignalSDKWorker.js";
const ONESIGNAL_SW_SCOPE="/Gym-Tracker/onesignal/";

const clone=o=>JSON.parse(JSON.stringify(o));
const setDef=(label,target,type,weight,min,max)=>({label,target,type,weight,min,max});
const targetText=(kind,min,max)=>kind==="time"?`Ziel ${min}–${max} Sek.`:`Ziel ${min}–${max} Wdh.`;
function relabelSets(def,sets){
  let wi=0,ai=0;
  sets.forEach(s=>{
    if(s.type==="warmup"){
      wi++;
      s.label=sets.filter(x=>x.type==="warmup").length===1?"Aufwärmen":`Warm-up ${wi}`;
    }else{
      ai++;
      if(def.id==="sideplank"&&sets.filter(x=>x.type==="work").length===2){s.label=ai===1?"Links":"Rechts"}
      else s.label=`Arbeit ${ai}`;
    }
    s.target=targetText(def.kind,Number(s.min),Number(s.max));
  });
  return sets;
}
const EXERCISES={
  legpress:{id:"legpress",name:"Beinpresse",category:"Beine",unit:"kg",kind:"stack",increment:8,subtitle:"Maschine · 8-kg-Stufen",sets:[setDef("Aufwärmen","Ziel 10–12 Wdh.","warmup",53,10,12),setDef("Arbeit 1","Ziel 8–12 Wdh.","work",101,8,12),setDef("Arbeit 2","Ziel 8–12 Wdh.","work",101,8,12)]},
  bench:{id:"bench",name:"Bankdrücken",category:"Brust",unit:"kg",kind:"weight",increment:5,subtitle:"2 Ramp-up + 2 Arbeitssätze · 5-kg-Schritte",sets:[setDef("Warm-up 1","Ziel 8–10 Wdh.","warmup",30,8,10),setDef("Warm-up 2","Ziel 4–6 Wdh.","warmup",40,4,6),setDef("Arbeit 1","Ziel 6–10 Wdh.","work",50,6,10),setDef("Arbeit 2","Ziel 6–10 Wdh.","work",50,6,10)]},
  pulldown:{id:"pulldown",name:"Latzug",category:"Rücken",unit:"kg",kind:"weight",increment:5,subtitle:"1 Aufwärmsatz + 2 Arbeitssätze",sets:[setDef("Aufwärmen","Ziel 8–10 Wdh.","warmup",30,8,10),setDef("Arbeit 1","Ziel 8–12 Wdh.","work",55,8,12),setDef("Arbeit 2","Ziel 8–12 Wdh.","work",55,8,12)]},
  row:{id:"row",name:"Kabelrudern",category:"Rücken",unit:"kg",kind:"weight",increment:5,subtitle:"2 Arbeitssätze · kein eigener Aufwärmsatz",sets:[setDef("Arbeit 1","Ziel 8–12 Wdh.","work",50,8,12),setDef("Arbeit 2","Ziel 8–12 Wdh.","work",50,8,12)]},
  legcurl:{id:"legcurl",name:"Beinbeuger",category:"Beine",unit:"kg",kind:"weight",increment:5,subtitle:"Maschine",settings:["Knie 10","Knöchel 4"],sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work",35,10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work",35,10,15)]},
  lateral:{id:"lateral",name:"Seitheben",category:"Schulter",unit:"kg/Hand",kind:"weight",increment:1,subtitle:"2 Arbeitssätze",sets:[setDef("Arbeit 1","Ziel 12–15 Wdh.","work",7,12,15),setDef("Arbeit 2","Ziel 12–15 Wdh.","work",7,12,15)]},
  abmachine:{id:"abmachine",name:"Bauchmaschine",category:"Core",unit:"kg",kind:"weight",increment:5,subtitle:"2 Arbeitssätze · 5-kg-Stufen",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work",30,10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work",30,10,15)]},
  shoulderpress:{id:"shoulderpress",name:"Schulterpresse Maschine",category:"Schulter",unit:"kg",kind:"weight",increment:5,subtitle:"Maschine",sets:[setDef("Aufwärmen","Ziel 8–10 Wdh.","warmup","",8,10),setDef("Arbeit 1","Ziel 8–12 Wdh.","work","",8,12),setDef("Arbeit 2","Ziel 8–12 Wdh.","work","",8,12)]},
  backextension:{id:"backextension",name:"Rückenstrecker / 45° Back Extensions",category:"Rücken",unit:"Körpergewicht",kind:"body",increment:0,subtitle:"Körpergewicht · Wdh.-Progression",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  seatedcurls:{id:"seatedcurls",name:"Sitzende Bizepscurls mit Rückenlehne",category:"Bizeps",unit:"kg/Hand",kind:"weight",increment:1,subtitle:"Kurzhanteln",sets:[setDef("Arbeit 1","Ziel 8–12 Wdh.","work","",8,12),setDef("Arbeit 2","Ziel 8–12 Wdh.","work","",8,12)]},
  ropepushdown:{id:"ropepushdown",name:"Trizepsdrücken am Kabelzug mit Seil",category:"Trizeps",unit:"kg",kind:"weight",increment:2.5,subtitle:"Kabelzug",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  sideplank:{id:"sideplank",name:"Side Plank",category:"Core",unit:"Sek.",kind:"time",increment:0,subtitle:"Zeitprogression",sets:[setDef("Links","Ziel 30–45 Sek.","work","",30,45),setDef("Rechts","Ziel 30–45 Sek.","work","",30,45)]},
  dips:{id:"dips",name:"Dips",category:"Trizeps",unit:"BW",kind:"dips",increment:2.5,subtitle:"Körpergewicht / Zusatz- oder Unterstützungsgewicht",sets:[setDef("Arbeit 1","Ziel 6–12 Wdh.","work","",6,12),setDef("Arbeit 2","Ziel 6–12 Wdh.","work","",6,12)]},
  assistedpullup:{id:"assistedpullup",name:"Klimmzüge mit Unterstützung",category:"Rücken",unit:"kg Unterstützung",kind:"assisted",increment:5,subtitle:"Weniger Unterstützung = Progression",sets:[setDef("Arbeit 1","Ziel 6–10 Wdh.","work","",6,10),setDef("Arbeit 2","Ziel 6–10 Wdh.","work","",6,10)]},
  scottcurl:{id:"scottcurl",name:"Scott Curls",category:"Bizeps",unit:"kg",kind:"weight",increment:2.5,subtitle:"Stange / Maschine",sets:[setDef("Arbeit 1","Ziel 8–12 Wdh.","work","",8,12),setDef("Arbeit 2","Ziel 8–12 Wdh.","work","",8,12)]},
  situps:{id:"situps",name:"Sit-ups",category:"Core",unit:"Körpergewicht",kind:"body",increment:0,subtitle:"Wdh.-Progression",sets:[setDef("Arbeit 1","Ziel 12–20 Wdh.","work","",12,20),setDef("Arbeit 2","Ziel 12–20 Wdh.","work","",12,20)]},
  inclinebench:{id:"inclinebench",name:"Schrägbankdrücken",category:"Brust",unit:"kg",kind:"weight",increment:5,subtitle:"1 Ramp-up + 2 Arbeitssätze",sets:[setDef("Warm-up","Ziel 6–8 Wdh.","warmup","",6,8),setDef("Arbeit 1","Ziel 6–10 Wdh.","work","",6,10),setDef("Arbeit 2","Ziel 6–10 Wdh.","work","",6,10)]},
  cablefly:{id:"cablefly",name:"Brust-Seilzug / Cable Fly",category:"Brust",unit:"kg",kind:"weight",increment:2.5,subtitle:"Kabelzug",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  butterfly:{id:"butterfly",name:"Butterfly",category:"Brust",unit:"kg",kind:"weight",increment:5,subtitle:"Maschine",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  adductor:{id:"adductor",name:"Adduktoren",category:"Beine",unit:"kg",kind:"weight",increment:5,subtitle:"Maschine",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  abductor:{id:"abductor",name:"Abduktoren",category:"Beine",unit:"kg",kind:"weight",increment:5,subtitle:"Maschine",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  jackknife:{id:"jackknife",name:"Klappmesser",category:"Core",unit:"Körpergewicht",kind:"body",increment:0,subtitle:"Wdh.-Progression",sets:[setDef("Arbeit 1","Ziel 8–15 Wdh.","work","",8,15),setDef("Arbeit 2","Ziel 8–15 Wdh.","work","",8,15)]},
  plank:{id:"plank",name:"Plank",category:"Core",unit:"Sek.",kind:"time",increment:0,subtitle:"Zeitprogression",sets:[setDef("Arbeit 1","Ziel 30–60 Sek.","work","",30,60),setDef("Arbeit 2","Ziel 30–60 Sek.","work","",30,60)]},
  legextension:{id:"legextension",name:"Beinstrecker",category:"Beine",unit:"kg",kind:"weight",increment:5,subtitle:"Maschine",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  calfraise:{id:"calfraise",name:"Wadenheben",category:"Beine",unit:"kg",kind:"weight",increment:5,subtitle:"Gewichtsübung",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]},
  facepull:{id:"facepull",name:"Face Pulls",category:"Schulter",unit:"kg",kind:"weight",increment:2.5,subtitle:"Kabelzug",sets:[setDef("Arbeit 1","Ziel 12–15 Wdh.","work","",12,15),setDef("Arbeit 2","Ziel 12–15 Wdh.","work","",12,15)]},
  reversefly:{id:"reversefly",name:"Reverse Fly",category:"Schulter",unit:"kg",kind:"weight",increment:2.5,subtitle:"Maschine / Kabel",sets:[setDef("Arbeit 1","Ziel 12–15 Wdh.","work","",12,15),setDef("Arbeit 2","Ziel 12–15 Wdh.","work","",12,15)]},
  chestsupportedrow:{id:"chestsupportedrow",name:"Brustgestütztes Rudern",category:"Rücken",unit:"kg",kind:"weight",increment:5,subtitle:"Ruderübung",sets:[setDef("Arbeit 1","Ziel 8–12 Wdh.","work","",8,12),setDef("Arbeit 2","Ziel 8–12 Wdh.","work","",8,12)]},
  overheadrope:{id:"overheadrope",name:"Trizeps über Kopf am Seil",category:"Trizeps",unit:"kg",kind:"weight",increment:2.5,subtitle:"Kabelzug",sets:[setDef("Arbeit 1","Ziel 10–15 Wdh.","work","",10,15),setDef("Arbeit 2","Ziel 10–15 Wdh.","work","",10,15)]}
};
const MAIN_PLAN=["legpress","bench","pulldown","row","legcurl","lateral","abmachine"];

function parseDateOnly(s){const [y,m,d]=s.split("-").map(Number);return new Date(Date.UTC(y,m-1,d));}
function dateToISO(d){return d.toISOString().slice(0,10)}
function todayISO(){const n=new Date();return dateToISO(new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())))}
function addDaysISO(iso,n){const d=parseDateOnly(iso);d.setUTCDate(d.getUTCDate()+n);return dateToISO(d)}
function weekdayOfISO(iso){return parseDateOnly(iso).getUTCDay()}
function formatDate(iso){return new Intl.DateTimeFormat("de-AT",{weekday:"short",day:"2-digit",month:"2-digit",year:"numeric",timeZone:"UTC"}).format(parseDateOnly(iso))}
function weekKeyFromISO(iso){const d=parseDateOnly(iso);const day=d.getUTCDay();const delta=(day+6)%7;d.setUTCDate(d.getUTCDate()-delta);return dateToISO(d)}
function nextWeekKey(weekKey,n=1){return addDaysISO(weekKey,7*n)}
function nearestLegPressWeight(v){const n=Number(v);if(!Number.isFinite(n))return 101;return LEG_PRESS_STACK.reduce((b,x)=>Math.abs(x-n)<Math.abs(b-n)?x:b,LEG_PRESS_STACK[0])}
function safeNum(v){if(v===""||v===null||typeof v==="undefined")return "";const n=Number(String(v).replace(",","."));return Number.isFinite(n)&&n>=0&&n<1000?n:""}
function dayDateOnOrAfter(fromIso,weekday){const d=parseDateOnly(fromIso);const delta=(weekday-d.getUTCDay()+7)%7;d.setUTCDate(d.getUTCDate()+delta);return dateToISO(d)}
function mainSlotForActual(actualIso,weekday){const d=parseDateOnly(actualIso);let rel=(d.getUTCDay()-weekday+7)%7;if(rel===6)return addDaysISO(actualIso,1);if(rel===0)return actualIso;if(rel===1)return addDaysISO(actualIso,-1);if(rel===2)return addDaysISO(actualIso,-2);return null}
function targetMainSlotForToday(weekday){const t=todayISO();return mainSlotForActual(t,weekday)||dayDateOnOrAfter(t,weekday)}
function relativeToMainToday(weekday){const t=todayISO();const slot=mainSlotForActual(t,weekday);if(!slot)return null;return Math.round((parseDateOnly(t)-parseDateOnly(slot))/86400000)}
function extraScheduledDate(day){const t=todayISO();return weekdayOfISO(t)===day.weekday?t:dayDateOnOrAfter(t,day.weekday)}
function mainDay(){return state.days.find(d=>d.isMain)||state.days[0]}
function selectedDay(){return state.days.find(d=>d.id===state.selectedDayId)||mainDay()}
function isMainHistory(s){return s.isMain===true||(!s.trainingDayId&&!!(s.slotFriday||s.seriesSlot))||s.trainingDayId==="main"}
function mainHistoryWeek(s){return s.seriesWeekKey||weekKeyFromISO(s.seriesSlot||s.slotFriday||s.actualDate||s.date)}

function progressFromDef(def){return {sets:clone(def.sets),dipsMode:def.kind==="dips"?"bodyweight":null,updatedAt:null}}
function initialState(){const progress={};Object.values(EXERCISES).forEach(d=>progress[d.id]=progressFromDef(d));return {appVersion:APP_VERSION,profileName:"",days:[{id:"main",name:"Haupttraining",weekday:5,isMain:true,reminderEnabled:true,exerciseIds:clone(MAIN_PLAN)}],selectedDayId:"main",exerciseProgress:progress,activeSessions:{},history:[],settings:{}}}
function migrateLegacy(old){const s=initialState();s.profileName=typeof old.profileName==="string"?old.profileName:"";s.history=Array.isArray(old.history)?clone(old.history):[];if(Array.isArray(old.plan)){old.plan.forEach(ex=>{if(!ex||!EXERCISES[ex.id]||!Array.isArray(ex.sets))return;s.exerciseProgress[ex.id].sets=clone(ex.sets).map(x=>({...x,reps:undefined}));});}
  // Alte v2.3.4-Zielbereiche sicher übernehmen, aber Seitheben auf den aktuellen 12–15-Stand normieren.
  if(s.exerciseProgress.lateral){s.exerciseProgress.lateral.sets.forEach(x=>{if(x.type==="work"){x.target="Ziel 12–15 Wdh.";x.min=12;x.max=15}})}
  // Eine bereits begonnene v2.x-Einheit nach Möglichkeit ebenfalls übernehmen.
  if(old.sessionSets&&typeof old.sessionSets==="object"){const key=`main:${targetMainSlotForToday(5)}`;const active={exerciseIds:clone(MAIN_PLAN),temporary:false,setsByExercise:{},dipsModes:{}};let any=false;for(const id of MAIN_PLAN){if(!Array.isArray(old.sessionSets[id]))continue;active.setsByExercise[id]=clone(old.sessionSets[id]).map((set,i)=>{const sid=set.sessionId||`legacy_${i}`;const wkey=`${id}_${sid}_weight`,rkey=`${id}_${sid}_reps`;const out={...set,sessionId:sid,reps:""};if(old.draft&&Object.prototype.hasOwnProperty.call(old.draft,wkey))out.weight=old.draft[wkey];if(old.draft&&Object.prototype.hasOwnProperty.call(old.draft,rkey))out.reps=old.draft[rkey];if(id==="lateral"&&out.type==="work"){out.target="Ziel 12–15 Wdh.";out.min=12;out.max=15}return out});any=true}if(any)s.activeSessions[key]=active}
  return s;
}
function normalizeState(s){if(!s||!Array.isArray(s.days)||!s.exerciseProgress)return initialState();s.appVersion=APP_VERSION;if(!Array.isArray(s.history))s.history=[];if(!s.activeSessions||typeof s.activeSessions!=="object")s.activeSessions={};if(!s.selectedDayId||!s.days.some(d=>d.id===s.selectedDayId))s.selectedDayId=(s.days.find(d=>d.isMain)||s.days[0]).id;Object.values(EXERCISES).forEach(def=>{if(!s.exerciseProgress[def.id])s.exerciseProgress[def.id]=progressFromDef(def);else relabelSets(def,s.exerciseProgress[def.id].sets)});return s}
function loadState(){try{const raw=localStorage.getItem(STORE);if(raw)return normalizeState(JSON.parse(raw));for(const key of LEGACY_STORES){const r=localStorage.getItem(key);if(r)return migrateLegacy(JSON.parse(r));}}catch(e){console.error(e)}return initialState()}
let state=loadState();
function saveState(){localStorage.setItem(STORE,JSON.stringify(state))}
saveState();

function sessionKey(day){if(day.isMain)return `${day.id}:${targetMainSlotForToday(day.weekday)}`;return `${day.id}:${extraScheduledDate(day)}`}
function sessionFor(day,create=true){const key=sessionKey(day);if(!state.activeSessions[key]&&create){state.activeSessions[key]={exerciseIds:clone(day.exerciseIds),temporary:false,setsByExercise:{},dipsModes:{}};saveState()}return state.activeSessions[key]}
function exerciseIdsForDay(day){const s=sessionFor(day);return s&&Array.isArray(s.exerciseIds)?s.exerciseIds:day.exerciseIds}
function sessionSets(day,exId){const s=sessionFor(day);if(!s.setsByExercise[exId]){s.setsByExercise[exId]=clone(state.exerciseProgress[exId].sets).map((x,i)=>({...x,sessionId:`base_${i}_${Math.random().toString(36).slice(2,7)}`,extra:false,reps:""}));saveState()}return s.setsByExercise[exId]}
function sessionDipsMode(day,exId){const s=sessionFor(day);return s.dipsModes[exId]||state.exerciseProgress[exId].dipsMode||"bodyweight"}
function setSessionDipsMode(day,exId,mode){const s=sessionFor(day);s.dipsModes[exId]=mode;saveState()}
function regularWork(sets){let w=sets.filter(x=>x.type==="work"&&!x.extra);if(!w.length)w=sets.filter(x=>x.type==="work");return w}
function progressionFor(exId,sets,dipsMode){const def=EXERCISES[exId];const work=regularWork(sets);if(!work.length||work.some(x=>x.reps===""||x.reps===null||typeof x.reps==="undefined"))return {mode:"neutral",text:"Progression wird nach den regulären Arbeitssätzen bewertet."};const allTop=work.every(x=>Number(x.reps)>=Number(x.max));const below=work.some(x=>Number(x.reps)<Number(x.min));if(def.kind==="body")return {mode:"body",text:allTop?"Obergrenze erreicht – Wiederholungen/Variante progressiv steigern.":"Körpergewicht: Wiederholungen sauber steigern."};if(def.kind==="time")return {mode:"body",text:allTop?"Zeit-Obergrenze erreicht – nächste Variante/ längere Haltezeit erwägen.":"Haltezeit innerhalb des Zielbereichs steigern."};if(def.kind==="dips"&&dipsMode==="bodyweight")return {mode:"body",text:allTop?"BW-Obergrenze erreicht – Zusatzgewicht kann als nächster Schritt verwendet werden.":"Körpergewicht: Wiederholungen steigern."};const first=Number(work[0].weight);if(!Number.isFinite(first))return {mode:"neutral",text:"Arbeitsgewicht festlegen, dann kann die Progression berechnet werden."};let next=first;if(allTop){if(def.kind==="stack"){const i=LEG_PRESS_STACK.indexOf(nearestLegPressWeight(first));next=LEG_PRESS_STACK[Math.min(LEG_PRESS_STACK.length-1,i+1)]}else if(def.kind==="assisted"||(def.kind==="dips"&&dipsMode==="support")){next=Math.max(0,first-def.increment)}else next=first+def.increment;const label=(def.kind==="assisted"||(def.kind==="dips"&&dipsMode==="support"))?`${next} kg Unterstützung`:`${next} ${def.unit}`;return {mode:"up",nextWeight:next,text:`Nächste Einheit: ${label}`}}if(below)return {mode:"hold",nextWeight:first,text:"Gewicht/Unterstützung halten. Zielbereich zuerst stabil erreichen."};return {mode:"hold",nextWeight:first,text:"Wert halten und Wiederholungen innerhalb des Zielbereichs steigern."}}

function updateProgressAfterSession(exId,sets,dipsMode){const def=EXERCISES[exId],p=state.exerciseProgress[exId],prog=progressionFor(exId,sets,dipsMode);const usedWarmups=sets.filter(x=>x.type==="warmup"&&!x.extra).map(x=>safeNum(x.weight));const work=regularWork(sets);p.sets.forEach((s,i)=>{if(s.type==="warmup"&&usedWarmups.length){const warmIndex=p.sets.filter((x,j)=>j<=i&&x.type==="warmup").length-1;if(usedWarmups[warmIndex]!=="")s.weight=def.kind==="stack"?nearestLegPressWeight(usedWarmups[warmIndex]):usedWarmups[warmIndex]}});if(work.length&&!["body","time"].includes(def.kind)&&!(def.kind==="dips"&&dipsMode==="bodyweight")){let used=safeNum(work[0].weight);if(used!==""){if(def.kind==="stack")used=nearestLegPressWeight(used);let next=prog.mode==="up"&&Number.isFinite(Number(prog.nextWeight))?Number(prog.nextWeight):Number(used);p.sets.forEach(s=>{if(s.type==="work")s.weight=next})}}if(def.kind==="dips")p.dipsMode=dipsMode;p.updatedAt=todayISO();}

function latestExerciseHistory(exId){for(const session of state.history){const item=(session.exercises||[]).find(e=>e.id===exId);if(item)return {session,item}}return null}
function exerciseTrend(exId){const entries=[];for(const session of state.history){const item=(session.exercises||[]).find(e=>e.id===exId);if(!item)continue;const w=regularWork(item.sets||[]);if(!w.length)continue;const weight=Number(w[0].weight);const reps=w.map(x=>Number(x.reps)).filter(Number.isFinite);if(reps.length!==w.length)continue;entries.push({weight,reps,total:reps.reduce((a,b)=>a+b,0),min:Number(w[0].min||0)})}if(entries.length<3||!Number.isFinite(entries[0].weight))return null;const same=[];for(const e of entries){if(e.weight!==entries[0].weight)break;same.push(e)}if(same.length<3)return null;const last3=same.slice(0,3).reverse();const gain=last3.at(-1).total-last3[0].total;if(gain>=2)return {title:"Fortschritt bei gleichem Gewicht",text:`${last3.map(e=>e.reps.join("/")).join(" → ")}`};if(same.length>=5)return {title:"Plateau prüfen",text:`Seit ${same.length} Einheiten keine klare Steigerung.`};return {title:"Progression beobachten",text:"Seit 3 Einheiten kaum Veränderung."}}

function mainCompletedWeekKeys(){return new Set(state.history.filter(isMainHistory).map(mainHistoryWeek))}
function rewardStats(){const main=mainDay();const completed=mainCompletedWeekKeys();const targetSlot=targetMainSlotForToday(main.weekday);const targetWeek=weekKeyFromISO(targetSlot);const done=completed.has(targetWeek);let anchor=done?targetWeek:nextWeekKey(targetWeek,-1);let streak=0,cursor=anchor;while(completed.has(cursor)){streak++;cursor=nextWeekKey(cursor,-1)}let done12=0;cursor=targetWeek;for(let i=0;i<12;i++){if(completed.has(cursor))done12++;cursor=nextWeekKey(cursor,-1)}const now=parseDateOnly(todayISO());let monthTotal=0,monthDone=0;for(let d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1));d.getUTCMonth()===now.getUTCMonth();d.setUTCDate(d.getUTCDate()+1)){if(d.getUTCDay()===main.weekday){monthTotal++;if(completed.has(weekKeyFromISO(dateToISO(d))))monthDone++}}const milestone=streak===0?4:(Math.floor(streak/4)+1)*4;let badge="Start";if(streak>=12)badge="Gold";else if(streak>=8)badge="Silber";else if(streak>=4)badge="Bronze";return {streak,done12,monthTotal,monthDone,milestone,badge,done,targetSlot}}
function resolvedNextMainDate(){const main=mainDay(),target=targetMainSlotForToday(main.weekday),week=weekKeyFromISO(target);return mainCompletedWeekKeys().has(week)?addDaysISO(target,7):target}

const el=id=>document.getElementById(id);
const trainingView=el("trainingView"),historyView=el("historyView"),exercisesView=el("exercisesView"),footerbar=el("footerbar");
let currentPoolCategory="Alle",swapCtx=null,progressCtx=null,settingsDraft=null,deferredInstallPrompt=null,oneSignalInstance=null;
function toast(msg){const t=el("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
function showDialog(id){el(id).classList.remove("hidden")}
function hideDialog(id){el(id).classList.add("hidden")}
function populateWeekdaySelect(select,value){select.innerHTML="";WEEKDAYS.forEach((n,i)=>{const o=document.createElement("option");o.value=i;o.textContent=n;if(i===Number(value))o.selected=true;select.appendChild(o)})}

function renderHeader(){
  const profile=state.profileName?.trim()||"";
  el("headerEyebrow").textContent=profile ? `Willkommen, ${profile}` : "Willkommen";
  el("nextMainDate").textContent=formatDate(resolvedNextMainDate());
}
function renderDaySelector(){
  const box=el("daySelector");
  box.innerHTML="";
  const count=state.days.length;
  box.dataset.count=String(count);
  box.classList.toggle("many-days",count>3);
  state.days.forEach(day=>{
    const b=document.createElement("button");
    b.className="day-chip"+(day.id===state.selectedDayId?" active":"")+(day.isMain?" main-day":"");
    b.innerHTML=`<span class="day-chip-top">${day.isMain?"Haupttraining":"Zusatztraining"}</span><span class="day-chip-name">${day.name}</span><small>${WEEKDAYS[day.weekday]}</small>`;
    b.onclick=()=>{reorderCtx=null;state.selectedDayId=day.id;saveState();renderTraining()};
    box.appendChild(b);
  });
}
function renderReward(){const box=el("rewardCard"),day=selectedDay();if(!day.isMain){box.innerHTML=`<div class="card compact"><strong>${day.name}</strong><div class="muted">Zusätzlicher Trainingstag · beeinflusst die Hauptserie nicht.</div></div>`;return}const r=rewardStats(),cons=Math.round(r.done12/12*100),left=Math.max(0,r.milestone-r.streak),rel=relativeToMainToday(day.weekday);let status="";if(r.done)status="✅ Wochenziel erledigt – Serie gesichert.";else if(rel===-1)status=`💪 Vorziehen möglich: Heute zählt bereits für ${WEEKDAYS[day.weekday]}.`;else if(rel===0)status="🔥 Heute ist dein regulärer Trainingstag.";else if(rel===1)status="⏳ Nachholen möglich – die Serie ist noch rettbar.";else if(rel===2)status="⚠️ Letzte Chance: Heute Serie retten.";else status=`Nächstes Trainingsfenster: ${WEEKDAYS[(day.weekday+6)%7]} bis ${WEEKDAYS[(day.weekday+2)%7]}.`;const name=state.profileName?.trim()||"Dein Profil";box.innerHTML=`<div class="reward-card"><div class="reward-top"><div><div class="reward-name">${name}</div><div class="reward-streak">🔥 ${r.streak} ${WEEKDAY_PLURALS[day.weekday]} in Folge</div></div><div class="reward-badge">${r.badge}</div></div><div class="reward-grid"><div class="reward-metric"><span>Dieser Monat</span><strong>${r.monthDone}/${r.monthTotal} Trainings</strong></div><div class="reward-metric"><span>12-Wochen-Konstanz</span><strong>${r.done12}/12 · ${cons}%</strong></div></div><div class="reward-progress"><div style="width:${Math.min(100,r.streak/r.milestone*100)}%"></div></div><div class="reward-next"><strong>${status}</strong></div><div class="reward-next">${left?`Noch ${left} Woche${left===1?"":"n"} bis zum nächsten ${r.milestone}er-Meilenstein.`:"Meilenstein erreicht."}</div></div>`}

function unitLabel(exId,mode){const d=EXERCISES[exId];if(d.kind==="dips"){if(mode==="support")return "kg Unterstütz.";if(mode==="added")return "kg Zusatz";return "BW"}return d.unit}
function renderExerciseCard(day,exId,index){const def=EXERCISES[exId],sets=sessionSets(day,exId),mode=sessionDipsMode(day,exId);const card=document.createElement("section");card.className="card";const settings=(def.settings||[]).map(x=>`<span class="machine-pill">${x}</span>`).join("");card.innerHTML=`<div class="card-head"><div><div class="exercise-title">${index+1}. ${def.name}</div><div class="subtitle">${def.subtitle}</div>${settings?`<div class="machine-setting">${settings}</div>`:""}</div><div class="badge">${unitLabel(exId,mode)}</div></div><div class="exercise-actions"><button class="action-btn" data-act="swap">Tauschen</button><button class="icon-btn" data-act="up" aria-label="Nach oben">↑</button><button class="icon-btn" data-act="down" aria-label="Nach unten">↓</button><button class="action-btn danger" data-act="remove">Entfernen</button></div>`;
  if(def.kind==="dips"){const wrap=document.createElement("div");wrap.className="mode-select";wrap.innerHTML=`<label class="field-label">Dips-Modus</label><select class="text-input"><option value="bodyweight">Körpergewicht</option><option value="support">Unterstützungsgewicht</option><option value="added">Zusatzgewicht</option></select>`;const sel=wrap.querySelector("select");sel.value=mode;sel.onchange=()=>{setSessionDipsMode(day,exId,sel.value);renderTraining()};card.appendChild(wrap)}
  const rh=document.createElement("div");rh.className="row-head";const repHead=def.kind==="time"?"Sek.":"Wdh.";const weightHead=(def.kind==="assisted"||(def.kind==="dips"&&mode==="support"))?"Unterst.":(def.kind==="dips"&&mode==="added"?"Zusatz":"Gewicht");rh.innerHTML=`<div></div><div>${weightHead}</div><div>${repHead}</div><div></div>`;card.appendChild(rh);
  sets.forEach((set,i)=>{const row=document.createElement("div");row.className="set-row"+(i===0?" first":"");const label=document.createElement("div");label.className="set-name";label.innerHTML=`${set.label}<span class="target">${set.target}</span>`;let weight;if(def.kind==="stack"){weight=document.createElement("select");weight.className="num";LEG_PRESS_STACK.forEach(v=>{const o=document.createElement("option");o.value=v;o.textContent=v;if(v===nearestLegPressWeight(set.weight))o.selected=true;weight.appendChild(o)});weight.onchange=()=>{set.weight=Number(weight.value);saveState();renderSuggestion(card,exId,sets,mode)}}else{weight=document.createElement("input");weight.className="num";weight.inputMode="decimal";weight.type="text";const noWeight=def.kind==="body"||def.kind==="time"||(def.kind==="dips"&&mode==="bodyweight");if(noWeight){weight.disabled=true;weight.placeholder=def.kind==="time"?"–":"BW";weight.value=""}else{weight.value=set.weight??"";weight.oninput=()=>{set.weight=safeNum(weight.value);saveState();renderSuggestion(card,exId,sets,mode)}}}
    const reps=document.createElement("input");reps.className="num";reps.type="number";reps.inputMode="numeric";reps.min=0;reps.max=999;reps.placeholder=def.kind==="time"?"Sek.":"Wdh.";reps.value=set.reps??"";reps.oninput=()=>{let v=parseInt(reps.value,10);set.reps=Number.isFinite(v)&&v>=0?v:"";saveState();renderSuggestion(card,exId,sets,mode)};const rem=document.createElement("button");rem.className="set-remove";rem.textContent="−";rem.onclick=()=>{if(sets.length<=1)return toast("Mindestens ein Satz bleibt bestehen");sets.splice(i,1);saveState();renderTraining()};row.append(label,weight,reps,rem);card.appendChild(row)});
  const setButtons=document.createElement("div");setButtons.className="set-add-actions";
  const addWarm=document.createElement("button");addWarm.className="add-set";addWarm.textContent="+ Aufwärmsatz";addWarm.onclick=()=>{const warm=sets.filter(x=>x.type==="warmup"),work=sets.filter(x=>x.type==="work"),base=clone(warm.at(-1)||work.at(0)||state.exerciseProgress[exId].sets.at(0));base.type="warmup";base.extra=true;base.reps="";base.sessionId=`extra_warm_${Date.now()}`;base.label=`Extra Warm-up`;const firstWork=sets.findIndex(x=>x.type==="work");sets.splice(firstWork<0?0:firstWork,0,base);saveState();renderTraining()};
  const addWork=document.createElement("button");addWork.className="add-set";addWork.textContent="+ Arbeitssatz";addWork.onclick=()=>{const work=sets.filter(x=>x.type==="work"),base=clone(work.at(-1)||sets.at(-1)||state.exerciseProgress[exId].sets.at(-1));base.type="work";base.label=`Extra Arbeit`;base.extra=true;base.reps="";base.sessionId=`extra_work_${Date.now()}`;sets.push(base);saveState();renderTraining()};
  setButtons.append(addWarm,addWork);card.appendChild(setButtons);const sug=document.createElement("div");sug.className="suggestion";sug.dataset.suggestion=exId;card.appendChild(sug);renderSuggestion(card,exId,sets,mode);const trend=exerciseTrend(exId);if(trend){const tr=document.createElement("div");tr.className="trend-hint";tr.innerHTML=`<strong>${trend.title}</strong>${trend.text}`;card.appendChild(tr)}
  card.querySelector('[data-act="swap"]').onclick=()=>openSwap(day,index,exId);card.querySelector('[data-act="up"]').onclick=()=>moveExercise(day,index,-1);card.querySelector('[data-act="down"]').onclick=()=>moveExercise(day,index,1);card.querySelector('[data-act="remove"]').onclick=()=>removeExercise(day,index);return card}
function renderSuggestion(card,exId,sets,mode){const e=card.querySelector(`[data-suggestion="${exId}"]`);if(!e)return;const p=progressionFor(exId,sets,mode);e.className="suggestion"+(p.mode==="up"?" up":p.mode==="hold"?" hold":"");e.textContent=p.text}
function renderTraining(){renderHeader();renderDaySelector();renderReward();renderReorderBar();const day=selectedDay(),box=el("trainingCards");box.innerHTML="";const ids=exerciseIdsForDay(day);if(!ids.length)box.innerHTML='<div class="card compact muted">Dieser Trainingstag ist noch leer. Füge Übungen aus dem Übungspool hinzu.</div>';ids.forEach((id,i)=>box.appendChild(renderExerciseCard(day,id,i)));footerbar.classList.remove("hidden")}

function currentSessionPlan(day){return exerciseIdsForDay(day)}
function openSwap(day,index,exId){swapCtx={dayId:day.id,index,oldId:exId};el("swapInfo").textContent=`${EXERCISES[exId].name} ersetzen durch:`;const select=el("swapSelect");select.innerHTML="";const used=currentSessionPlan(day);Object.values(EXERCISES).filter(x=>!used.includes(x.id)||x.id===exId).sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name)).forEach(x=>{if(x.id===exId)return;const o=document.createElement("option");o.value=x.id;o.textContent=`${x.category} · ${x.name}`;select.appendChild(o)});showDialog("swapDialog")}
function applySwap(permanent){if(!swapCtx)return;const day=state.days.find(d=>d.id===swapCtx.dayId),newId=el("swapSelect").value;if(!day||!newId)return;const s=sessionFor(day);if(permanent){day.exerciseIds[swapCtx.index]=newId;if(!s.temporary)s.exerciseIds=clone(day.exerciseIds)}else{s.exerciseIds=clone(s.exerciseIds||day.exerciseIds);s.exerciseIds[swapCtx.index]=newId;s.temporary=true}saveState();hideDialog("swapDialog");renderTraining();toast(permanent?"Übung dauerhaft getauscht":"Übung nur für dieses Training getauscht")}

let reorderCtx=null;

function startOrUpdateReorder(day,index,delta){
  const current=clone(exerciseIdsForDay(day));
  if(!reorderCtx || reorderCtx.dayId!==day.id){
    reorderCtx={
      dayId:day.id,
      originalPlan:clone(day.exerciseIds),
      originalSession:clone(current),
      working:clone(current),
      wasTemporary:!!sessionFor(day).temporary,
      activeExerciseId:null
    };
  }

  const id=reorderCtx.working[index];
  if(!id)return;

  reorderCtx.activeExerciseId=id;

  const curIndex=reorderCtx.working.indexOf(id);
  const nextIndex=curIndex+delta;
  if(nextIndex<0||nextIndex>=reorderCtx.working.length)return;

  [reorderCtx.working[curIndex],reorderCtx.working[nextIndex]]=
    [reorderCtx.working[nextIndex],reorderCtx.working[curIndex]];

  const s=sessionFor(day);
  s.exerciseIds=clone(reorderCtx.working);
  s.temporary=true;
  renderTraining();
}

function renderReorderBar(){
  const bar=el("reorderBar");
  if(!bar)return;
  const active=reorderCtx && reorderCtx.dayId===selectedDay().id;
  bar.classList.toggle("hidden",!active);
  if(!active)return;

  const day=selectedDay();
  const permanentBtn=el("reorderPermanent");
  const hint=bar.querySelector(".reorder-copy span");
  const planSet=new Set(day.exerciseIds);

  const activeId=reorderCtx.activeExerciseId;
  const activeIsTemporaryOnly=activeId && !planSet.has(activeId);

  permanentBtn.disabled=!!activeIsTemporaryOnly;
  permanentBtn.classList.toggle("disabled-choice",!!activeIsTemporaryOnly);

  if(activeIsTemporaryOnly){
    permanentBtn.title="Diese Übung wurde nur für heute hinzugefügt und kann daher nicht dauerhaft einsortiert werden.";
    if(hint) hint.textContent="Diese Übung ist nur heute im Training – ihre Position kann nur für heute gespeichert werden.";
  }else{
    permanentBtn.title="";
    if(hint) hint.textContent="Mit ↑ / ↓ verschieben, danach einmal bestätigen.";
  }
}

function finishReorder(permanent){
  if(!reorderCtx)return;
  const day=state.days.find(d=>d.id===reorderCtx.dayId);
  if(!day)return;

  const s=sessionFor(day);
  const planSet=new Set(day.exerciseIds);
  const activeId=reorderCtx.activeExerciseId;
  const activeIsTemporaryOnly=activeId && !planSet.has(activeId);

  if(permanent && activeIsTemporaryOnly){
    toast("Diese Nur-heute-Übung kann nicht dauerhaft einsortiert werden.");
    return;
  }

  if(permanent){
    // Nur sichtbare Planübungen neu anordnen. Heute fehlende Planübungen
    // bleiben an ihrer Position; Nur-heute-Übungen bleiben in der Einheit.
    const reorderedPlan=reorderCtx.working.filter(id=>planSet.has(id));
    const visiblePlanIds=new Set(reorderedPlan);
    let nextVisibleIndex=0;
    day.exerciseIds=day.exerciseIds.map(id=>visiblePlanIds.has(id)?reorderedPlan[nextVisibleIndex++]:id);

    const hasTemporaryOnly=reorderCtx.working.some(id=>!planSet.has(id));
    if(hasTemporaryOnly || reorderCtx.wasTemporary){
      s.exerciseIds=clone(reorderCtx.working);
      s.temporary=true;
    }else{
      s.exerciseIds=clone(day.exerciseIds);
      s.temporary=false;
    }
  }else{
    s.exerciseIds=clone(reorderCtx.working);
    s.temporary=true;
  }

  reorderCtx=null;
  saveState();
  renderTraining();
  toast(permanent?"Reihenfolge dauerhaft gespeichert":"Reihenfolge nur für dieses Training gespeichert");
}

function cancelReorder(){
  if(!reorderCtx)return;
  const day=state.days.find(d=>d.id===reorderCtx.dayId);
  if(day){
    const s=sessionFor(day);
    s.exerciseIds=clone(reorderCtx.originalSession);
    s.temporary=reorderCtx.wasTemporary;
  }
  reorderCtx=null;
  renderTraining();
}

function moveExercise(day,index,delta){
  startOrUpdateReorder(day,index,delta);
}

let removeCtx=null;
function removeExercise(day,index){
  const current=exerciseIdsForDay(day);
  const id=current[index];
  if(!id)return;
  removeCtx={dayId:day.id,index,exId:id};
  el("removeExerciseInfo").textContent=`${EXERCISES[id].name} aus ${day.name} entfernen`;
  showDialog("removeExerciseDialog");
}
function applyRemove(permanent){
  if(!removeCtx)return;
  const day=state.days.find(d=>d.id===removeCtx.dayId);
  if(!day)return;
  const s=sessionFor(day);
  const current=clone(exerciseIdsForDay(day));
  const idx=current.indexOf(removeCtx.exId);
  if(idx>=0)current.splice(idx,1);

  if(permanent){
    day.exerciseIds=day.exerciseIds.filter(id=>id!==removeCtx.exId);
    if(s.temporary){
      s.exerciseIds=current;
    }else{
      s.exerciseIds=clone(day.exerciseIds);
    }
  }else{
    s.exerciseIds=current;
    s.temporary=true;
  }
  saveState();
  hideDialog("removeExerciseDialog");
  renderTraining();
  toast(permanent?"Übung dauerhaft entfernt":"Übung nur für dieses Training entfernt");
  removeCtx=null;
}

function openAddExercise(){
  const cat=el("addCategory");
  cat.innerHTML='<option value="Alle">Alle Kategorien</option>';
  CATEGORIES.forEach(c=>{const o=document.createElement("option");o.value=c;o.textContent=c;cat.appendChild(o)});
  cat.value="Alle";
  updateAddExerciseSelect();
  showDialog("addExerciseDialog");
}
function updateAddExerciseSelect(){
  const day=selectedDay(),cat=el("addCategory").value,sel=el("addExerciseSelect");
  const used=currentSessionPlan(day);
  sel.innerHTML="";
  Object.values(EXERCISES)
    .filter(x=>(cat==="Alle"||x.category===cat)&&!used.includes(x.id))
    .sort((a,b)=>a.name.localeCompare(b.name))
    .forEach(x=>{const o=document.createElement("option");o.value=x.id;o.textContent=`${x.category} · ${x.name}`;sel.appendChild(o)});
}
function applyAddExercise(permanent){
  const id=el("addExerciseSelect").value;
  if(!id)return toast("Keine weitere Übung in dieser Auswahl verfügbar");
  const day=selectedDay();
  const s=sessionFor(day);
  const current=clone(exerciseIdsForDay(day));
  if(!current.includes(id))current.push(id);

  if(permanent){
    if(!day.exerciseIds.includes(id))day.exerciseIds.push(id);
    if(s.temporary){
      s.exerciseIds=current;
    }else{
      s.exerciseIds=clone(day.exerciseIds);
    }
  }else{
    s.exerciseIds=current;
    s.temporary=true;
  }
  saveState();
  hideDialog("addExerciseDialog");
  renderTraining();
  toast(permanent?"Übung dauerhaft hinzugefügt":"Übung nur für dieses Training hinzugefügt");
}

function openSettings(){settingsDraft=clone({days:state.days});populateWeekdaySelect(el("mainWeekdaySelect"),(settingsDraft.days.find(d=>d.isMain)||settingsDraft.days[0]).weekday);renderExtraEditor();showDialog("settingsDialog")}
function renderExtraEditor(){const box=el("extraDaysEditor");box.innerHTML="";settingsDraft.days.filter(d=>!d.isMain).forEach(day=>{const row=document.createElement("div");row.className="extra-day-row";row.innerHTML=`<div class="extra-day-grid"><input class="text-input day-name" value="${day.name}"><select class="text-input day-week"></select></div><label class="check-row"><input type="checkbox" class="day-reminder" ${day.reminderEnabled?"checked":""}> Push-Erinnerung für diesen Zusatztag</label><button class="action-btn danger day-delete" type="button">Tag löschen</button>`;populateWeekdaySelect(row.querySelector(".day-week"),day.weekday);row.querySelector(".day-name").oninput=e=>day.name=e.target.value;row.querySelector(".day-week").onchange=e=>day.weekday=Number(e.target.value);row.querySelector(".day-reminder").onchange=e=>day.reminderEnabled=e.target.checked;row.querySelector(".day-delete").onclick=()=>{settingsDraft.days=settingsDraft.days.filter(d=>d.id!==day.id);renderExtraEditor()};box.appendChild(row)})}
function addExtraDayDraft(){const used=new Set(settingsDraft.days.map(d=>d.weekday));let weekday=1;while(used.has(weekday)&&weekday<7)weekday++;if(weekday>6)weekday=0;settingsDraft.days.push({id:`extra_${Date.now()}`,name:"Zusatztraining",weekday,isMain:false,reminderEnabled:false,exerciseIds:[]});renderExtraEditor()}
function saveSettings(){const main=settingsDraft.days.find(d=>d.isMain);main.weekday=Number(el("mainWeekdaySelect").value);const weekdays=settingsDraft.days.map(d=>d.weekday);if(new Set(weekdays).size!==weekdays.length)return toast("Jeder Trainingstag braucht einen eigenen Wochentag.");const oldIds=new Set(state.days.map(d=>d.id));state.days=settingsDraft.days.map(d=>({...d,name:(d.name||"Training").trim()||"Training"}));for(const key of Object.keys(state.activeSessions)){const dayId=key.split(":")[0];if(!state.days.some(d=>d.id===dayId))delete state.activeSessions[key]}if(!state.days.some(d=>d.id===state.selectedDayId))state.selectedDayId=main.id;saveState();hideDialog("settingsDialog");syncOneSignalTags();renderAll();toast("Trainingstage gespeichert")}

function renderSchemaEditor(exId){
  const def=EXERCISES[exId],p=state.exerciseProgress[exId],box=el("schemaEditor");
  if(!box)return;
  box.innerHTML="";
  p.sets.forEach((set,i)=>{
    const row=document.createElement("div");row.className="schema-row";row.dataset.index=i;
    const typeLabel=set.type==="warmup"?"Aufwärmen":"Arbeit";
    const targetUnit=def.kind==="time"?"Sek.":"Wdh.";
    row.innerHTML=`<div class="schema-row-top"><strong>${typeLabel} ${set.type==="warmup"?p.sets.slice(0,i+1).filter(x=>x.type==="warmup").length:p.sets.slice(0,i+1).filter(x=>x.type==="work").length}</strong><button type="button" class="set-remove schema-delete">−</button></div><div class="schema-grid"><label>Min. ${targetUnit}<input class="text-input schema-min" type="number" min="1" max="999" value="${set.min}"></label><label>Max. ${targetUnit}<input class="text-input schema-max" type="number" min="1" max="999" value="${set.max}"></label></div>`;
    row.querySelector(".schema-delete").onclick=()=>{const works=p.sets.filter(x=>x.type==="work");if(set.type==="work"&&works.length<=1)return toast("Mindestens ein Arbeitssatz bleibt bestehen");p.sets.splice(i,1);relabelSets(def,p.sets);renderSchemaEditor(exId)};
    box.appendChild(row);
  });
}
function addDefaultSchemaSet(exId,type){
  const def=EXERCISES[exId],p=state.exerciseProgress[exId],same=p.sets.filter(x=>x.type===type),other=p.sets.filter(x=>x.type!==type);
  let base=clone(same.at(-1)||other.at(type==="warmup"?0:-1)||def.sets.at(0));
  base.type=type;base.reps=undefined;base.extra=false;
  if(type==="warmup"){
    const firstWork=p.sets.findIndex(x=>x.type==="work");p.sets.splice(firstWork<0?0:firstWork,0,base);
  }else p.sets.push(base);
  relabelSets(def,p.sets);renderSchemaEditor(exId);
}
function openProgress(exId){
  progressCtx=exId;const def=EXERCISES[exId],p=state.exerciseProgress[exId],work=p.sets.find(x=>x.type==="work");
  el("progressTitle").textContent=`${def.name} bearbeiten`;const box=el("progressFields");box.innerHTML="";
  const prog=document.createElement("div");prog.className="editor-section";prog.innerHTML='<div class="subhead">Progression</div>';
  if(def.kind==="dips"){
    prog.innerHTML+=`<label class="field-label">Standardmodus</label><select id="progMode" class="text-input"><option value="bodyweight">Körpergewicht</option><option value="support">Unterstützungsgewicht</option><option value="added">Zusatzgewicht</option></select><label class="field-label">Aktueller Gewichts-/Unterstützungswert</label><input id="progWeight" class="text-input" inputmode="decimal" value="${work?.weight??""}">`;
  }else if(["body","time"].includes(def.kind)){
    prog.innerHTML+=`<p class="muted">${def.kind==="time"?"Progression erfolgt über Haltezeit.":"Progression erfolgt primär über Wiederholungen."}</p>`;
  }else{
    prog.innerHTML+=`<label class="field-label">Aktueller Arbeitswert</label><input id="progWeight" class="text-input" inputmode="decimal" value="${work?.weight??""}"><p class="mini">Progressionsschritt: ${def.kind==="assisted"?"−":"+"}${def.increment} ${def.unit}</p>`;
  }
  box.appendChild(prog);
  if(def.kind==="dips")el("progMode").value=p.dipsMode||"bodyweight";
  const schema=document.createElement("div");schema.className="editor-section";schema.innerHTML=`<div class="subhead">Standard-Satzschema</div><p class="mini">Gilt für neue Trainingseinheiten. Eine bereits geöffnete Einheit bleibt unverändert.</p><div id="schemaEditor"></div><div class="schema-actions"><button type="button" class="small-btn" id="schemaAddWarm">+ Aufwärmsatz</button><button type="button" class="small-btn" id="schemaAddWork">+ Arbeitssatz</button></div>`;box.appendChild(schema);
  renderSchemaEditor(exId);el("schemaAddWarm").onclick=()=>addDefaultSchemaSet(exId,"warmup");el("schemaAddWork").onclick=()=>addDefaultSchemaSet(exId,"work");showDialog("progressDialog");
}
function saveProgress(){
  const exId=progressCtx,def=EXERCISES[exId],p=state.exerciseProgress[exId];
  const rows=[...document.querySelectorAll("#schemaEditor .schema-row")];
  rows.forEach((row,i)=>{const s=p.sets[i],min=Math.max(1,parseInt(row.querySelector(".schema-min").value,10)||1),max=Math.max(min,parseInt(row.querySelector(".schema-max").value,10)||min);s.min=min;s.max=max;s.target=targetText(def.kind,min,max)});
  relabelSets(def,p.sets);
  if(def.kind==="dips")p.dipsMode=el("progMode").value;
  if(!["body","time"].includes(def.kind)){
    const inp=el("progWeight");if(inp){let w=safeNum(inp.value);if(w!==""){if(def.kind==="stack")w=nearestLegPressWeight(w);p.sets.forEach(s=>{if(s.type==="work")s.weight=w})}}
  }
  p.updatedAt=todayISO();saveState();hideDialog("progressDialog");renderAll();toast("Übung gespeichert");
}
function planTagsFor(exId){return state.days.filter(d=>d.exerciseIds.includes(exId)).map(d=>d.name)}
function progressSummary(exId){const def=EXERCISES[exId],p=state.exerciseProgress[exId],work=p.sets.find(x=>x.type==="work"),warmCount=p.sets.filter(x=>x.type==="warmup").length,workSets=p.sets.filter(x=>x.type==="work"),workCount=workSets.length,range=workSets.length?`${workSets[0].min}–${workSets[0].max} ${def.kind==="time"?"Sek.":"Wdh."}`:"–",schema=`${warmCount} Aufwärm · ${workCount} Arbeit · ${range}`;let base="";if(def.kind==="body")base="Körpergewicht · Progression über Wiederholungen";else if(def.kind==="time")base="Zeitprogression";else if(def.kind==="dips"){const m=p.dipsMode||"bodyweight";base=m==="bodyweight"?"Körpergewicht · Wdh.-Progression":`${work?.weight||"–"} kg ${m==="support"?"Unterstützung":"Zusatzgewicht"}`}else if(def.kind==="assisted")base=`${work?.weight||"–"} kg Unterstützung · weniger = Progression`;else base=`${work?.weight!==""&&typeof work?.weight!=="undefined"?work.weight:"–"} ${def.unit} · Schritt ${def.kind==="stack"?"Maschinenstufe":`+${def.increment}`}`;return `${base}<br><span class="schema-summary">${schema}</span>`}
function renderExercises(){const search=el("exerciseSearch").value.trim().toLowerCase(),box=el("exercisePool");box.innerHTML="";Object.values(EXERCISES).filter(x=>(currentPoolCategory==="Alle"||x.category===currentPoolCategory)&&(!search||x.name.toLowerCase().includes(search))).sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name)).forEach(def=>{const card=document.createElement("div");card.className="pool-card";const last=latestExerciseHistory(def.id),tags=planTagsFor(def.id);card.innerHTML=`<div class="pool-top"><div><div class="pool-name">${def.name}</div><div class="pool-meta">${def.category} · ${def.subtitle}</div></div><div class="badge">${def.unit}</div></div><div class="pool-progress"><strong>${progressSummary(def.id)}</strong>${last?`<div class="muted">Zuletzt: ${formatDate(last.session.actualDate||last.session.date)}</div>`:"<div class=\"muted\">Noch keine gespeicherte Einheit.</div>"}</div>${tags.length?`<div class="pool-plan-tags">${tags.map(t=>`<span class="plan-tag">${t}</span>`).join("")}</div>`:""}<div class="pool-actions"><button class="action-btn edit-progress">Übung bearbeiten</button></div>`;card.querySelector(".edit-progress").onclick=()=>openProgress(def.id);box.appendChild(card)})}
function renderCategoryFilters(){const box=el("categoryFilters");box.innerHTML="";["Alle",...CATEGORIES].forEach(c=>{const b=document.createElement("button");b.className="category-chip"+(c===currentPoolCategory?" active":"");b.textContent=c;b.onclick=()=>{currentPoolCategory=c;renderCategoryFilters();renderExercises()};box.appendChild(b)})}

function historyMainCount(){return state.history.filter(isMainHistory).length}
function renderHistory(){const box=el("historyList");box.innerHTML="";const increases=state.history.flatMap(s=>s.exercises||[]).filter(e=>e.progression?.mode==="up").length;const last=state.history[0];el("historyStats").innerHTML=`<div class="stat-card"><span>Einheiten gesamt</span><strong>${state.history.length}</strong></div><div class="stat-card"><span>Haupttrainings</span><strong>${historyMainCount()}</strong></div><div class="stat-card"><span>Gewichtssteigerungen</span><strong>${increases}</strong></div><div class="stat-card"><span>Letztes Training</span><strong>${last?formatDate(last.actualDate||last.date):"–"}</strong></div>`;if(!state.history.length){box.innerHTML='<div class="history-card muted">Noch keine Trainingseinheiten gespeichert.</div>';return}state.history.forEach((s,idx)=>{const c=document.createElement("div");c.className="history-card";const meta=s.trainingDayName||(isMainHistory(s)?"Haupttraining":"Training");c.innerHTML=`<div class="history-top"><div><div class="history-date">${formatDate(s.actualDate||s.date)}</div><div class="history-meta">${meta}${isMainHistory(s)?" · Hauptserie":" · Zusatztraining"}</div></div><button class="delete-btn">Löschen</button></div>`;(s.exercises||[]).forEach(e=>{const d=EXERCISES[e.id]||{name:e.name||e.id,unit:e.unit||"kg"};const work=regularWork(e.sets||[]);const text=work.map(x=>{const w=(d.kind==="body"||d.kind==="time"||(d.kind==="dips"&&e.dipsMode==="bodyweight"))?"":`${x.weight} ${d.unit} × `;return `${w}${x.reps}`}).join(" · ");const r=document.createElement("div");r.className="history-ex";r.innerHTML=`<strong>${d.name}</strong><span>${text||"–"}</span>`;c.appendChild(r)});c.querySelector(".delete-btn").onclick=()=>{if(!confirm("Diese Einheit wirklich löschen?"))return;state.history.splice(idx,1);saveState();syncOneSignalTags();renderAll()};box.appendChild(c)})}

function finishOpen(){const day=selectedDay(),missing=[];exerciseIdsForDay(day).forEach(id=>{const w=regularWork(sessionSets(day,id));if(w.some(s=>s.reps===""))missing.push(EXERCISES[id].name)});el("finishSummary").textContent=missing.length?`Bei ${missing.join(", ")} fehlen noch Angaben. Du kannst trotzdem speichern.`:`${day.name} wird gespeichert und die übungsbezogene Progression aktualisiert.`;showDialog("finishDialog")}
function finishWorkout(){const day=selectedDay(),actual=todayISO();let seriesSlot=null,seriesWeekKey=null,scheduledDate=null;if(day.isMain){seriesSlot=mainSlotForActual(actual,day.weekday);if(!seriesSlot){alert(`Das Haupttraining zählt im Fenster ${WEEKDAYS[(day.weekday+6)%7]} bis ${WEEKDAYS[(day.weekday+2)%7]}. Heute liegt außerhalb dieses Fensters.`);return}seriesWeekKey=weekKeyFromISO(seriesSlot)}else scheduledDate=weekdayOfISO(actual)===day.weekday?actual:extraScheduledDate(day);const ids=exerciseIdsForDay(day);const exercises=ids.map(id=>{const sets=clone(sessionSets(day,id)),mode=sessionDipsMode(day,id),progression=progressionFor(id,sets,mode);updateProgressAfterSession(id,sets,mode);return {id,name:EXERCISES[id].name,unit:EXERCISES[id].unit,sets,dipsMode:mode,progression}});const session={date:actual,actualDate:actual,trainingDayId:day.id,trainingDayName:day.name,isMain:day.isMain,scheduledWeekday:day.weekday,seriesSlot,seriesWeekKey,scheduledDate,exercises,appVersion:APP_VERSION};if(day.isMain)state.history=state.history.filter(s=>!(isMainHistory(s)&&mainHistoryWeek(s)===seriesWeekKey));state.history.unshift(session);if(state.history.length>120)state.history=state.history.slice(0,120);delete state.activeSessions[sessionKey(day)];saveState();syncOneSignalTags(seriesSlot);hideDialog("finishDialog");renderAll();toast(day.isMain?"Training gespeichert · Serie gesichert":"Zusatztraining gespeichert")}
function buildChatExport(){const day=selectedDay(),lines=[`${day.name} – ${formatDate(todayISO())}`];exerciseIdsForDay(day).forEach(id=>{const def=EXERCISES[id],sets=regularWork(sessionSets(day,id));if(!sets.some(x=>x.reps!==""))return;const mode=sessionDipsMode(day,id);lines.push(`${def.name}: ${sets.map(x=>{let w="";if(!["body","time"].includes(def.kind)&&!(def.kind==="dips"&&mode==="bodyweight"))w=`${x.weight} ${def.unit} × `;return `${w}${x.reps}${def.kind==="time"?" s":" Wdh."}`}).join(" | ")}`)});return lines.join("\n")}

function exportBackup(){const payload={type:"no-pain-no-gain-backup",version:APP_VERSION,createdAt:new Date().toISOString(),appState:state};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`no-pain-no-gain-backup-${todayISO()}.json`;a.click();URL.revokeObjectURL(a.href)}
function importBackup(file){const r=new FileReader();r.onload=()=>{try{const p=JSON.parse(r.result);let incoming=p.appState||p;if(incoming.days&&incoming.exerciseProgress)state=normalizeState(incoming);else state=migrateLegacy(incoming);saveState();syncOneSignalTags();renderAll();toast("Backup importiert")}catch(e){alert("Backup konnte nicht gelesen werden.")}};r.readAsText(file)}

function latestMainSlot(){const vals=state.history.filter(isMainHistory).map(s=>s.seriesSlot||s.slotFriday).filter(Boolean).sort();return vals.at(-1)||"none"}
function latestExtraCompletedByWeekday(wd){const vals=state.history.filter(s=>!isMainHistory(s)&&Number(s.scheduledWeekday)===wd).map(s=>s.scheduledDate||s.actualDate||s.date).filter(Boolean).sort();return vals.at(-1)||"none"}
function syncOneSignalTags(slotOverride=""){window.OneSignalDeferred=window.OneSignalDeferred||[];OneSignalDeferred.push(function(OneSignal){try{if(!OneSignal.User.PushSubscription.optedIn)return;const tags={gym_reminders_enabled:"1",main_weekday:String(mainDay().weekday),last_completed_slot:slotOverride||latestMainSlot(),app_version:"3.1"};for(let i=0;i<7;i++){tags[`extra_reminder_d${i}`]="0";tags[`extra_completed_d${i}`]=latestExtraCompletedByWeekday(i)}state.days.filter(d=>!d.isMain&&d.reminderEnabled).forEach(d=>tags[`extra_reminder_d${d.weekday}`]="1");OneSignal.User.addTags(tags)}catch(e){console.error("tag sync",e)}})}
function updatePushUI(OneSignal){try{if(!OneSignal.Notifications.isPushSupported()){el("pushBtn").disabled=true;el("pushBtn").textContent="Push nicht unterstützt";return}const active=!!OneSignal.User.PushSubscription.optedIn;el("pushBtn").textContent=active?"Push aktiv ✓":"Push-Benachrichtigungen aktivieren";el("pushStatus").textContent=active?"Haupttraining und aktivierte Zusatztage können Erinnerungen senden.":"Push ist auf diesem Gerät noch nicht aktiviert."}catch(e){}}
async function requestPush(){if(!oneSignalInstance)return toast("Push wird noch geladen …");try{await oneSignalInstance.Notifications.requestPermission();if(!oneSignalInstance.User.PushSubscription.optedIn)await oneSignalInstance.User.PushSubscription.optIn();updatePushUI(oneSignalInstance);syncOneSignalTags()}catch(e){el("pushStatus").textContent=`Push-Fehler: ${e.message||e}`}}
window.OneSignalDeferred=window.OneSignalDeferred||[];OneSignalDeferred.push(async function(OneSignal){try{await OneSignal.init({appId:ONESIGNAL_APP_ID,serviceWorkerPath:ONESIGNAL_SW_PATH,serviceWorkerParam:{scope:ONESIGNAL_SW_SCOPE},serviceWorkerOverrideForTypical:true,notifyButton:{enable:false},allowLocalhostAsSecureOrigin:true});oneSignalInstance=OneSignal;updatePushUI(OneSignal);if(OneSignal.User.PushSubscription.optedIn)syncOneSignalTags();OneSignal.User.PushSubscription.addEventListener("change",()=>{updatePushUI(OneSignal);syncOneSignalTags()});OneSignal.Notifications.addEventListener("permissionChange",()=>updatePushUI(OneSignal))}catch(e){el("pushStatus").textContent=`OneSignal-Fehler: ${e.message||e}`}})

function switchTab(name){const map={training:trainingView,history:historyView,exercises:exercisesView};Object.entries(map).forEach(([k,v])=>v.classList.toggle("hidden",k!==name));["Training","History","Exercises"].forEach(x=>el(`tab${x}`).classList.toggle("active",x.toLowerCase()===name));footerbar.classList.toggle("hidden",name!=="training");if(name==="history")renderHistory();if(name==="exercises"){renderCategoryFilters();renderExercises()}}
function renderAll(){renderHeader();renderTraining();renderHistory();renderCategoryFilters();renderExercises()}


function openProfileSettings(){
  el("profileNameInput").value=state.profileName?.trim()||"";
  showDialog("profileDialog");
}
function saveProfileSettings(){
  const value=el("profileNameInput").value.trim();
  if(!value)return toast("Bitte einen Namen eingeben.");
  state.profileName=value;
  saveState();
  hideDialog("profileDialog");
  renderHeader();
  renderReward();
  toast("Profil gespeichert");
}

el("reorderCancel").onclick=cancelReorder;el("reorderToday").onclick=()=>finishReorder(false);el("reorderPermanent").onclick=()=>finishReorder(true);el("profileSettingsBtn").onclick=openProfileSettings;el("profileClose").onclick=()=>hideDialog("profileDialog");el("profileCancel").onclick=()=>hideDialog("profileDialog");el("profileSave").onclick=saveProfileSettings;el("tabTraining").onclick=()=>switchTab("training");el("tabHistory").onclick=()=>switchTab("history");el("tabExercises").onclick=()=>switchTab("exercises");el("trainingSettingsBtn").onclick=openSettings;el("addExerciseBtn").onclick=openAddExercise;el("addCategory").onchange=updateAddExerciseSelect;el("addExerciseCancel").onclick=()=>hideDialog("addExerciseDialog");el("addExerciseToday").onclick=()=>applyAddExercise(false);el("addExercisePermanent").onclick=()=>applyAddExercise(true);el("swapCancel").onclick=()=>hideDialog("swapDialog");el("swapToday").onclick=()=>applySwap(false);el("swapPermanent").onclick=()=>applySwap(true);el("removeExerciseCancel").onclick=()=>{hideDialog("removeExerciseDialog");removeCtx=null;};el("removeExerciseToday").onclick=()=>applyRemove(false);el("removeExercisePermanent").onclick=()=>applyRemove(true);el("settingsCancel").onclick=()=>hideDialog("settingsDialog");el("settingsSave").onclick=saveSettings;el("addExtraDayBtn").onclick=addExtraDayDraft;el("progressCancel").onclick=()=>hideDialog("progressDialog");el("progressSave").onclick=saveProgress;el("finishBtn").onclick=finishOpen;el("finishCancel").onclick=()=>hideDialog("finishDialog");el("finishConfirm").onclick=finishWorkout;el("chatExportBtn").onclick=()=>{el("exportText").value=buildChatExport();showDialog("exportDialog")};el("exportClose").onclick=()=>hideDialog("exportDialog");el("exportCopy").onclick=async()=>{try{await navigator.clipboard.writeText(el("exportText").value);toast("In Zwischenablage kopiert")}catch(e){el("exportText").select();document.execCommand("copy")}};el("backupExportBtn").onclick=exportBackup;el("backupImportBtn").onclick=()=>el("backupFile").click();el("backupFile").onchange=e=>{if(e.target.files[0])importBackup(e.target.files[0]);e.target.value=""};el("pushBtn").onclick=requestPush;el("exerciseSearch").oninput=renderExercises;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;el("installBtn").classList.add("show")});el("installBtn").onclick=async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;el("installBtn").classList.remove("show")};
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(console.error);
renderAll();
})();
