/* Début des mois hégiriens : reconnaît dans les flux de la جريدة le communiqué du ministère des Habous et l’écrit dans jarida/hijri.json. Aucune IA.
   Lancé par tools/jarida.mjs à chaque passage. Les gardes, parce qu’une date fausse vaut moins que rien :
   - seulement entre le soir du 29 et le lendemain du dernier jour possible ;
   - seulement les journaux marocains, jamais un titre au conditionnel, un calcul d’astronome ou un autre pays ;
   - le jour lu doit être l’un de ceux que permet un mois de 29 ou 30 jours, et un seul ;
   - deux journaux d’accord, aucun d’un autre avis. */
import fs from 'node:fs';import path from 'node:path';import {norm} from './jarida.mjs';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),J=864e5;
const js=fs.readFileSync(path.join(R,'js/58-taqwim.js'),'utf8'),lis=n=>JSON.parse(js.match(new RegExp('const '+n+'=(\\{.*?\\});','s'))[1]);
export const OF=lis('TQ_OF'),PR=lis('TQ_PR');
const JR=['الاحد','الاثنين','الثلاثاء','الاربعاء','الخميس','الجمعه','السبت'];
const MO=[null,'محرم','صفر','ربيع الاول','ربيع (?:الاخر|الثاني)','جمادي الاولي','جمادي (?:الاخره|الثانيه|الاخري)','رجب','شعبان','رمضان','شوال','ذي القعده','ذي الحجه'];
const NON=/(^| )(?:فلكي\S*|فلكيا|متوقع\S*|المتوقع\S*|يتوقع|مرتقب\S*|المرتقب\S*|يرتقب|المحتمل|محتمل|ينتظر|حسابات|الحسابات|هل|توقعات|السعوديه|مصر|المصريه|الجزائر|الجزايريه|تونس|الامارات|قطر|الكويت|فرنسا|تركيا|ليبيا|موريتانيا|العراق|الاردن|سلطنه|اندونيسيا)( |$)/;
const iso=t=>new Date(t).toISOString().slice(0,10),T=d=>Date.parse(d+'T00:00Z');
const jours=(t,C)=>C.filter(c=>new RegExp('(^| )(?:و|ب|ل)?'+JR[new Date(c).getUTCDay()]+'( |$)').test(t));
/* A : articles des flux ; deja : mois déjà reconnus. Rend les nouveaux : {'1448-8':{d,s}} */
export function annonces(A,deja,now){const N={};let lo=null,hi=null;
for(const k of [...Object.keys(OF),...Object.keys(PR)]){const su=OF[k]||deja[k]&&deja[k].d;if(su){lo=hi=T(su);continue}
const a=lo+29*J,z=hi+30*J;if(a-7*36e5>now)break;const m=+k.split('-')[1],C=[];for(let c=a;c<=z;c+=J)C.push(c);
const mot=new RegExp('(^| )(?:فاتح|غره|اول ايام|اول يوم)(?: \\S+){0,3}? '+MO[m]+'( |$)'+(m===10?'|(^| )عيد الفطر( |$)':'')),V=new Map();
for(const x of A){if(x.e||!['ma','po'].includes(x.o)||x.q<a-7*36e5||x.q>z+J)continue;const t=norm(x.t),d=norm(x.t+' '+x.d);if(NON.test(d)||!mot.test(d)||!/المغرب|المملكه|الاوقاف/.test(d))continue;
let j=jours(t,C);if(j.length!==1)j=jours(d,C);if(j.length===1)(V.get(j[0])||V.set(j[0],new Set()).get(j[0])).add(x.s)}
if(V.size===1){const [[d,s]]=V;if(s.size>=2){N[k]={d:iso(d),s:[...s].slice(0,4)};lo=hi=d;continue}}
lo=a;hi=z}
return N}
export function ecrire(A,now){const F=path.join(R,'jarida/hijri.json');let H={v:1,m:{}};try{H=JSON.parse(fs.readFileSync(F,'utf8'))}catch(_){}
const N=annonces(A,H.m,now);if(!Object.keys(N).length)return;Object.assign(H.m,N);fs.writeFileSync(F,JSON.stringify(H)+'\n');console.log('mois hégirien annoncé : '+JSON.stringify(N))}
