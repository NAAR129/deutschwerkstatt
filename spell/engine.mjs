// Local Hunspell bridge, no network requests containing user text.
// The only resources read by this engine are the locally hosted dictionary files
// and WebAssembly module, all from this directory.
import Hunspell from './hunspell.mjs';
const utf8=new TextEncoder(),decoder=new TextDecoder('utf-8');
export async function makeSpellEngine(affBytes,dicBytes,options={}){
 const m=await Hunspell(options);
 m.FS.writeFile('/de.aff',new Uint8Array(affBytes));
 m.FS.writeFile('/de.dic',new Uint8Array(dicBytes));
 function cstr(s){const bytes=utf8.encode(s),p=m._malloc(bytes.length+1);if(!p)throw Error('Speicher konnte nicht reserviert werden.');m.HEAPU8.set(bytes,p);m.HEAPU8[p+bytes.length]=0;return p}
 function readString(p){let e=p;const a=m.HEAPU8;while(e<a.length&&a[e]!==0)e++;return decoder.decode(a.subarray(p,e))}
 const ap=cstr('/de.aff'),dp=cstr('/de.dic');
 let handle;try{handle=m._Hunspell_create(ap,dp)}finally{m._free(ap);m._free(dp)}
 if(!handle)throw Error('Wörterbuch konnte nicht geöffnet werden.');
 m.FS.unlink('/de.aff');m.FS.unlink('/de.dic');
 const check=word=>{const p=cstr(word);try{return Boolean(m._Hunspell_spell(handle,p))}finally{m._free(p)}};
 const suggest=(word,limit=4)=>{const p=cstr(word),list=m._malloc(4);if(!list){m._free(p);throw Error('Kein Speicher.')}m.HEAPU32[list>>>2]=0;let n=0;try{n=m._Hunspell_suggest(handle,list,p);const first=m.HEAPU32[list>>>2],answers=[];for(let i=0;i<Math.min(n,limit);i++){const sp=m.HEAPU32[(first>>>2)+i];if(sp)answers.push(readString(sp))}return answers}finally{if(n>0)m._Hunspell_free_list(handle,list,n);m._free(list);m._free(p)}};
 return {check,suggest,dispose:()=>{if(handle){m._Hunspell_destroy(handle);handle=0}}};
}
export async function loadSpellEngine(){
 const response=await Promise.all([fetch(new URL('de.aff',import.meta.url)),fetch(new URL('de.dic',import.meta.url)),fetch(new URL('hunspell.wasm.b64',import.meta.url))]);
 if(response.some(r=>!r.ok))throw Error('Das lokale Wörterbuch konnte nicht geladen werden.');
 const [aff,dic,wasmText]=await Promise.all([response[0].arrayBuffer(),response[1].arrayBuffer(),response[2].text()]);
 const wasmBinary=Uint8Array.from(atob(wasmText.replace(/\s+/g,'')),c=>c.charCodeAt(0));
 return makeSpellEngine(aff,dic,{wasmBinary});
}
