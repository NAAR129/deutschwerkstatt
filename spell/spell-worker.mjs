// German spelling with real Hunspell; all text stays inside this worker.
import {loadSpellEngine} from './engine.mjs';
let enginePromise=null;
function ready(){if(!enginePromise)enginePromise=loadSpellEngine().catch(e=>{enginePromise=null;throw e});return enginePromise}
const modernWords=new Set(['Tablet','Tablets','iPad','iPads','Smartphone','Smartphones','App','Apps','WhatsApp','ChatGPT','TikTok','YouTube','E-Mail','E-Mails','Onlineunterricht','Homeoffice','KI','WLAN','Blog','Blogs','Podcast','Podcasts','Emoji','Emojis','Stories','Selfie','Selfies','Gaming','Game','Games','Laptop','Laptops','Story','Stories','Teamchat','Screenshot','Screenshots','Influencer','Influencerin','Streaming','Social-Media','Geschichtenbuch','Geschichtenbücher','DeutschWerkstatt']);
const normalizeWord=w=>w.normalize('NFC').replace(/[’‘]/g,"'");
export function spellText(text,known,engine){
 const ignored=new Set(known.map(normalizeWord)),memo=new Map(),findings=[];let suggestionsMade=0;
 for(const token of text.matchAll(/\p{L}+(?:[-'’]\p{L}+)*/gu)){
   const raw=token[0],word=normalizeWord(raw);
   if(word.length<=1||word.length>80||modernWords.has(word)||ignored.has(word)||word.length>=2&&word===word.toUpperCase())continue;
   if(/[\d@]/.test(text[token.index-1]||'')||/[\d@]/.test(text[token.index+raw.length]||''))continue;
   if(/^(?:https?|www|com|de|org|net|html)$/i.test(word)&&/[./:@]/.test(text[token.index+raw.length]||''))continue;
   let result=memo.get(word);if(!result){
     if(engine.check(word))result={ok:true};
     else{let suggestions=[];if(suggestionsMade<35){suggestionsMade++;suggestions=engine.suggest(word,5).filter(s=>s&&s!==word).slice(0,4)}result={ok:false,suggestions}}
     memo.set(word,result);
   }
   if(!result.ok)findings.push({start:token.index,end:token.index+raw.length,type:'spelling',original:raw,fromDictionary:true,msg:'Dieses Wort ist im deutschen Wörterbuch nicht in dieser Form enthalten. Prüfe die Schreibweise. Eigennamen und neue Fachwörter können trotzdem richtig sein.',suggestion:result.suggestions.join(' / ')});
   if(findings.length>=100)break;
 }
 return findings;
}
self.onmessage=async({data})=>{
 const {id,action,text,known}=data||{};try{
 const engine=await ready();
 const issues=action==='check'?spellText(typeof text==='string'?text:'',Array.isArray(known)?known:[],engine):[];
 self.postMessage({id,ok:true,issues});
 }catch(error){self.postMessage({id,ok:false,message:'Das Wörterbuch konnte nicht geladen oder verwendet werden.'})}
};
