(function (global) {
"use strict";

const DB_NAME="VanCoTienDoSaveDB";
const DB_VERSION=2;
const STORE_NAME="kv";
const AUDIO_STORE_NAME="audio";
const LZW_PREFIX="LZV1:";
const LZW_RESET=256;
const LZW_MAX_CODE=32766;
const LZW_OFFSET=32;
const KEY_PREFIX="van_co_tien_do_";
const DEFAULT_IDB_QUOTA_KB=204800; // 200 MB default when IndexedDB is active
const MAX_AUDIO_FILE_BYTES=40*1024*1024; // 40 MB max per track
const MAX_AUDIO_TRACKS=24;

function _utf8Encode(str) {
if (typeof TextEncoder==="function") {
return new TextEncoder().encode(str);
}
const out=[];
for (let i=0;i<str.length;i++) {
let cp=str.charCodeAt(i);
if (cp>=0xD800&&cp<=0xDBFF&&i + 1<str.length) {
const lo=str.charCodeAt(i + 1);
if (lo>=0xDC00&&lo<=0xDFFF) {
cp=0x10000 + ((cp - 0xD800)<<10) + (lo - 0xDC00);
i++;
}
}
if (cp<0x80) {
out.push(cp);
} else if (cp<0x800) {
out.push(0xC0 | (cp>>6),0x80 | (cp & 0x3F));
} else if (cp<0x10000) {
out.push(0xE0 | (cp>>12),0x80 | ((cp>>6) & 0x3F),0x80 | (cp & 0x3F));
} else {
out.push(0xF0 | (cp>>18),0x80 | ((cp>>12) & 0x3F),0x80 | ((cp>>6) & 0x3F),0x80 | (cp & 0x3F));
}
}
return new Uint8Array(out);
}

function _utf8Decode(bytes) {
if (typeof TextDecoder==="function") {
return new TextDecoder("utf-8").decode(bytes);
}
let out="";
let i=0;
const n=bytes.length;
while (i<n) {
const b0=bytes[i++];
if (b0<0x80) {
out +=String.fromCharCode(b0);
} else if ((b0 & 0xE0)===0xC0&&i<n) {
const b1=bytes[i++];
out +=String.fromCharCode(((b0 & 0x1F)<<6) | (b1 & 0x3F));
} else if ((b0 & 0xF0)===0xE0&&i + 1<n) {
const b1=bytes[i++];
const b2=bytes[i++];
out +=String.fromCharCode(((b0 & 0x0F)<<12) | ((b1 & 0x3F)<<6) | (b2 & 0x3F));
} else if ((b0 & 0xF8)===0xF0&&i + 2<n) {
const b1=bytes[i++];
const b2=bytes[i++];
const b3=bytes[i++];
const cp=(((b0 & 0x07)<<18) | ((b1 & 0x3F)<<12) | ((b2 & 0x3F)<<6) | (b3 & 0x3F)) - 0x10000;
out +=String.fromCharCode(0xD800 + (cp>>10),0xDC00 + (cp & 0x3FF));
}
}
return out;
}

function compressString(raw) {
if (typeof raw!=="string"||raw.length<256||raw.startsWith(LZW_PREFIX)) return raw;
try {
const bytes=_utf8Encode(raw);
if (!bytes||bytes.length===0) return raw;
let dict=new Map();
for (let i=0;i<256;i++) dict.set(String.fromCharCode(i),i);
let nextCode=257;
const out=[];
let w=String.fromCharCode(bytes[0]);
for (let i=1;i<bytes.length;i++) {
const c=String.fromCharCode(bytes[i]);
const wc=w + c;
if (dict.has(wc)) {
w=wc;
} else {
out.push(String.fromCharCode(dict.get(w) + LZW_OFFSET));
if (nextCode<=LZW_MAX_CODE) {
dict.set(wc,nextCode++);
} else {
out.push(String.fromCharCode(LZW_RESET + LZW_OFFSET));
dict=new Map();
for (let j=0;j<256;j++) dict.set(String.fromCharCode(j),j);
nextCode=257;
}
w=c;
}
}
out.push(String.fromCharCode(dict.get(w) + LZW_OFFSET));
const packed=LZW_PREFIX + out.join("");
return packed.length<raw.length?packed :raw;
} catch (err) {
return raw;
}
}

function decompressString(val) {
if (typeof val!=="string"|| !val.startsWith(LZW_PREFIX)) return val;
try {
const body=val.slice(LZW_PREFIX.length);
if (!body) return "";
const n=body.length;
let dict=new Array(LZW_MAX_CODE + 2);
for (let i=0;i<256;i++) dict[i]=[i];
let nextCode=257;
const out=[];
let i=0;
let firstCode=body.charCodeAt(i++) - LZW_OFFSET;
if (firstCode<0|| !dict[firstCode]) return val;
let w=dict[firstCode];
for (let j=0;j<w.length;j++) out.push(w[j]);
while (i<n) {
const k=body.charCodeAt(i++) - LZW_OFFSET;
if (k===LZW_RESET) {
dict=new Array(LZW_MAX_CODE + 2);
for (let j=0;j<256;j++) dict[j]=[j];
nextCode=257;
if (i>=n) break;
const rk=body.charCodeAt(i++) - LZW_OFFSET;
if (rk<0|| !dict[rk]) return val;
w=dict[rk];
for (let j=0;j<w.length;j++) out.push(w[j]);
continue;
}
let entry=null;
if (k>=0&&k<nextCode&&dict[k]) {
entry=dict[k];
} else if (k===nextCode) {
entry=w.concat(w[0]);
} else {
return val;
}
for (let j=0;j<entry.length;j++) out.push(entry[j]);
if (nextCode<=LZW_MAX_CODE) {
dict[nextCode++]=w.concat(entry[0]);
}
w=entry;
}
return _utf8Decode(new Uint8Array(out));
} catch (err) {
console.warn("[SaveStorageEngine] Giải nén LZW thất bại, dùng dữ liệu thô:",err);
return val;
}
}

function _peekTimestamp(rawStr) {
if (typeof rawStr!=="string"|| !rawStr) return 0;
try {
const text=rawStr.startsWith(LZW_PREFIX)?decompressString(rawStr) :rawStr;
const m=text.match(/"savedTimestamp"\s*:\s*(\d+)/);
return m?Number(m[1])||0 :0;
} catch (e) {
return 0;
}
}

function _cleanTrackName(name) {
const s=String(name||"Nhạc Tùy Chọn").replace(/[\x00-\x1F\x7F<>]/g,"").trim();
return s?s.slice(0,96) :"Nhạc Tùy Chọn";
}

class SaveStorageEngine {
constructor() {
this.memCache=new Map();
this.audioIndex=new Map(); // { id -> { id, name, type, size, savedAt } } (metadata only, Blobs stay on disk in IDB!)
this.db=null;
this.idbAvailable=false;
this.idbReady=false;
this.idbInitializing=false;
this.localStorageAvailable=true;
this.estimatedMaxKB=DEFAULT_IDB_QUOTA_KB;
this._pendingOps=[];
this._readyListeners=[];
this._hydrateFromLocalStorageSync();
}

_hydrateFromLocalStorageSync() {
try {
const len=localStorage.length;
for (let i=0;i<len;i++) {
const k=localStorage.key(i);
if (!k|| !k.startsWith(KEY_PREFIX)) continue;
const v=localStorage.getItem(k);
if (typeof v==="string") {
this.memCache.set(k,v);
}
}
this.localStorageAvailable=true;
} catch (err) {
this.localStorageAvailable=false;
}
}

init(onReady) {
if (typeof onReady==="function") {
if (this.idbReady) {
try {onReady(this);} catch (e) {}
} else {
this._readyListeners.push(onReady);
}
}
if (this.idbReady||this.idbInitializing) return;
this.idbInitializing=true;

const finish=(ok)=>{
this.idbAvailable=Boolean(ok);
this.idbReady=true;
this.idbInitializing=false;
if (!this.idbAvailable) {
this.estimatedMaxKB=5120;
} else {
this._refreshBrowserQuotaEstimate();
}
const cbs=this._readyListeners.splice(0,this._readyListeners.length);
for (const cb of cbs) {
try {cb(this);} catch (e) {}
}
};

if (typeof indexedDB==="undefined"|| !indexedDB||typeof indexedDB.open!=="function") {
finish(false);
return;
}

let settled=false;
const safetyTimer=setTimeout(()=>{
if (!settled) {
settled=true;
finish(false);
}
},4000);

const loadAudioIndexThenFinish=(db)=>{
if (!db|| !db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
if (!settled) {settled=true;clearTimeout(safetyTimer);finish(true);}
return;
}
try {
const atx=db.transaction(AUDIO_STORE_NAME,"readonly");
const astore=atx.objectStore(AUDIO_STORE_NAME);
const acur=astore.openCursor();
acur.onsuccess=(ae)=>{
const cur=ae.target.result;
if (cur) {
const rec=cur.value;
if (rec&&typeof rec==="object"&&typeof rec.id==="string") {
const sz=typeof rec.size==="number"&&Number.isFinite(rec.size)?rec.size :(rec.blob&&rec.blob.size?rec.blob.size :0);
this.audioIndex.set(rec.id,{
id:rec.id,
name:_cleanTrackName(rec.name),
type:String(rec.type||(rec.blob&&rec.blob.type)||"audio/mpeg"),
size:Math.max(0,Math.floor(sz)),
savedAt:Number(rec.savedAt)||0
});
}
cur.continue();
} else {
if (!settled) {settled=true;clearTimeout(safetyTimer);finish(true);}
}
};
acur.onerror=()=>{
if (!settled) {settled=true;clearTimeout(safetyTimer);finish(true);}
};
} catch (err) {
if (!settled) {settled=true;clearTimeout(safetyTimer);finish(true);}
}
};

try {
const req=indexedDB.open(DB_NAME,DB_VERSION);
req.onupgradeneeded=(ev)=>{
const db=ev.target.result;
if (!db.objectStoreNames.contains(STORE_NAME)) {
db.createObjectStore(STORE_NAME);
}
if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
db.createObjectStore(AUDIO_STORE_NAME,{keyPath:"id"});
}
};
req.onerror=()=>{
if (settled) return;
settled=true;
clearTimeout(safetyTimer);
finish(false);
};
req.onsuccess=(ev)=>{
if (settled) return;
const db=ev.target.result;
this.db=db;
try {
const tx=db.transaction(STORE_NAME,"readonly");
const store=tx.objectStore(STORE_NAME);
const idbEntries=new Map();
const cursorReq=store.openCursor();
cursorReq.onsuccess=(ce)=>{
const cur=ce.target.result;
if (cur) {
if (typeof cur.key==="string"&&typeof cur.value==="string") {
idbEntries.set(cur.key,cur.value);
}
cur.continue();
} else {
const toPersistToIdb=[];
for (const [k,v] of idbEntries.entries()) {
const existing=this.memCache.get(k);
if (!existing) {
this.memCache.set(k,v);
} else {
const idbTs=_peekTimestamp(v);
const memTs=_peekTimestamp(existing);
if (idbTs>=memTs) {
this.memCache.set(k,v);
} else {
toPersistToIdb.push({op:"set",key:k,val:compressString(existing)});
}
}
}
for (const [k,v] of this.memCache.entries()) {
if (!idbEntries.has(k)) {
const packed=compressString(v);
this.memCache.set(k,packed);
toPersistToIdb.push({op:"set",key:k,val:packed});
}
}
for (const q of this._pendingOps.splice(0,this._pendingOps.length)) {
toPersistToIdb.push(q);
}
if (toPersistToIdb.length>0) {
this._flushIdbOps(toPersistToIdb);
}
loadAudioIndexThenFinish(db);
}
};
cursorReq.onerror=()=>{
loadAudioIndexThenFinish(db);
};
} catch (txErr) {
if (settled) return;
settled=true;
clearTimeout(safetyTimer);
finish(false);
}
};
} catch (openErr) {
if (!settled) {
settled=true;
clearTimeout(safetyTimer);
finish(false);
}
}
}

_refreshBrowserQuotaEstimate() {
try {
if (navigator&&navigator.storage&&typeof navigator.storage.estimate==="function") {
navigator.storage.estimate().then((est)=>{
if (est&&typeof est.quota==="number"&&Number.isFinite(est.quota)&&est.quota>0) {
const realKB=Math.floor(est.quota / 1024);
this.estimatedMaxKB=Math.max(51200,Math.min(1048576,realKB));
const g=global.vanCoTienDoGame;
if (g&&g.ui&&g.ui.activeHubTab==="tab-settings"&&typeof g.ui.renderSettingsTab==="function") {
g.ui.renderSettingsTab();
}
}
}).catch(()=>{});
}
} catch (e) {}
}

_flushIdbOps(ops) {
if (!this.db|| !Array.isArray(ops)||ops.length===0) return;
try {
const tx=this.db.transaction(STORE_NAME,"readwrite");
const store=tx.objectStore(STORE_NAME);
for (const item of ops) {
if (item.op==="set") store.put(item.val,item.key);
else if (item.op==="del") store.delete(item.key);
}
} catch (err) {
console.warn("[SaveStorageEngine] Lỗi ghi IndexedDB:",err);
}
}

get(key) {
if (!key) return null;
let raw=this.memCache.has(key)?this.memCache.get(key) :null;
if (raw===null&&this.localStorageAvailable) {
try {
const lsVal=localStorage.getItem(key);
if (typeof lsVal==="string") {
raw=lsVal;
this.memCache.set(key,lsVal);
}
} catch (err) {
this.localStorageAvailable=false;
}
}
if (typeof raw!=="string") return null;
return raw.startsWith(LZW_PREFIX)?decompressString(raw) :raw;
}

set(key,value,options={}) {
if (!key) return {ok:false,isQuota:false,reason:"Key lưu trống"};
const rawStr=String(value||"");
const packed=compressString(rawStr);
this.memCache.set(key,packed);

if (this.idbAvailable&&this.db) {
this._flushIdbOps([{op:"set",key,val:packed}]);
if (this.localStorageAvailable&& !options.idbOnly) {
try {localStorage.setItem(key,packed);} catch (e) {}
}
return {ok:true,backend:"indexeddb",compressed:packed.startsWith(LZW_PREFIX)};
}
if (this.idbInitializing) {
this._pendingOps.push({op:"set",key,val:packed});
if (this.localStorageAvailable) {
try {localStorage.setItem(key,packed);} catch (e) {}
}
return {ok:true,backend:"indexeddb_pending",compressed:packed.startsWith(LZW_PREFIX)};
}

try {
localStorage.setItem(key,packed);
this.localStorageAvailable=true;
return {ok:true,backend:"localStorage",compressed:packed.startsWith(LZW_PREFIX)};
} catch (err) {
return {ok:false,err,backend:"localStorage"};
}
}

remove(key) {
if (!key) return false;
this.memCache.delete(key);
if (this.idbAvailable&&this.db) {
this._flushIdbOps([{op:"del",key}]);
} else if (this.idbInitializing) {
this._pendingOps.push({op:"del",key});
}
if (this.localStorageAvailable) {
try {localStorage.removeItem(key);} catch (e) {}
}
return true;
}

// ==============================================================================
// PERSISTENT AUDIO VAULT (IndexedDB `audio` store — native binary Blobs!)
// ==============================================================================
_ensureIdbPromise() {
return new Promise((resolve)=>{
if (this.idbReady) {resolve(this.idbAvailable&&Boolean(this.db));return;}
this.init(()=>resolve(this.idbAvailable&&Boolean(this.db)));
});
}

listAudioTracks() {
return Array.from(this.audioIndex.values()).sort((a,b)=>(b.savedAt||0) - (a.savedAt||0));
}

getAudioStorageBytes() {
let total=0;
for (const meta of this.audioIndex.values()) {
total +=Math.max(0,Number(meta.size)||0);
}
return total;
}

async saveAudioTrack(file) {
if (!file||typeof file.size!=="number") {
return {ok:false,reason:"Tệp nhạc không hợp lệ."};
}
if (file.size<=0) {
return {ok:false,reason:"Tệp nhạc rỗng (0 byte)."};
}
if (file.size>MAX_AUDIO_FILE_BYTES) {
return {ok:false,reason:`Tệp nhạc vượt quá giới hạn ${Math.round(MAX_AUDIO_FILE_BYTES / (1024*1024))} MB / bài!`};
}
const hasIdb=await this._ensureIdbPromise();
if (!hasIdb|| !this.db|| !this.db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
return {ok:false,idbBlocked:true,reason:"Trình duyệt đang chặn IndexedDB — chỉ có thể phát tạm trong phiên này."};
}

const cleanName=_cleanTrackName(file.name);
const mimeType=String(file.type||"audio/mpeg");
// Reuse existing ID if exact same filename + file size was already uploaded
let trackId=null;
for (const existing of this.audioIndex.values()) {
if (existing.name===cleanName&&existing.size===file.size) {
trackId=existing.id;
break;
}
}
if (!trackId&&this.audioIndex.size>=MAX_AUDIO_TRACKS) {
return {ok:false,reason:`Kho nhạc đã đầy tối đa ${MAX_AUDIO_TRACKS} bài! Hãy xóa bớt bài cũ trước khi thêm mới.`};
}
if (!trackId) {
trackId=`bgm_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
}

// Convert File to standalone Blob copy so IndexedDB persists reliably across all browsers/mobile WebViews
let storedBlob=file;
try {
if (typeof file.arrayBuffer==="function") {
const buf=await file.arrayBuffer();
storedBlob=new Blob([buf],{type:mimeType});
}
} catch (bufErr) {
storedBlob=file;
}

const nowTs=Date.now();
const record={
id:trackId,
name:cleanName,
type:mimeType,
size:storedBlob.size||file.size,
savedAt:nowTs,
blob:storedBlob
};

return new Promise((resolve)=>{
try {
const tx=this.db.transaction(AUDIO_STORE_NAME,"readwrite");
const store=tx.objectStore(AUDIO_STORE_NAME);
store.put(record);
tx.oncomplete=()=>{
const meta={id:record.id,name:record.name,type:record.type,size:record.size,savedAt:record.savedAt};
this.audioIndex.set(record.id,meta);
resolve({ok:true,track:meta});
};
tx.onerror=()=>{
const err=tx.error;
resolve({ok:false,reason:`Không thể lưu file nhạc vào IndexedDB (${err&&err.name?err.name :"StorageError"}).`});
};
} catch (err) {
resolve({ok:false,reason:`Lỗi lưu nhạc: ${err&&err.message?err.message :"UnknownError"}`});
}
});
}

async getAudioTrack(trackId) {
if (!trackId) return null;
const hasIdb=await this._ensureIdbPromise();
if (!hasIdb|| !this.db|| !this.db.objectStoreNames.contains(AUDIO_STORE_NAME)) return null;
return new Promise((resolve)=>{
try {
const tx=this.db.transaction(AUDIO_STORE_NAME,"readonly");
const store=tx.objectStore(AUDIO_STORE_NAME);
const req=store.get(trackId);
req.onsuccess=()=>{
const rec=req.result;
if (rec&&rec.blob) resolve(rec);
else resolve(null);
};
req.onerror=()=>resolve(null);
} catch (err) {
resolve(null);
}
});
}

async deleteAudioTrack(trackId) {
if (!trackId) return false;
this.audioIndex.delete(trackId);
const hasIdb=await this._ensureIdbPromise();
if (!hasIdb|| !this.db|| !this.db.objectStoreNames.contains(AUDIO_STORE_NAME)) return true;
return new Promise((resolve)=>{
try {
const tx=this.db.transaction(AUDIO_STORE_NAME,"readwrite");
tx.objectStore(AUDIO_STORE_NAME).delete(trackId);
tx.oncomplete=()=>resolve(true);
tx.onerror=()=>resolve(false);
} catch (err) {
resolve(false);
}
});
}

async clearAllAudioTracks() {
this.audioIndex.clear();
const hasIdb=await this._ensureIdbPromise();
if (!hasIdb|| !this.db|| !this.db.objectStoreNames.contains(AUDIO_STORE_NAME)) return true;
return new Promise((resolve)=>{
try {
const tx=this.db.transaction(AUDIO_STORE_NAME,"readwrite");
tx.objectStore(AUDIO_STORE_NAME).clear();
tx.oncomplete=()=>resolve(true);
tx.onerror=()=>resolve(false);
} catch (err) {
resolve(false);
}
});
}

getUsageInfo() {
let gameChars=0;
let totalChars=0;
let slotKeyCount=0;
for (const [k,v] of this.memCache.entries()) {
if (typeof v!=="string") continue;
const len=k.length + v.length;
totalChars +=len;
if (k.startsWith(KEY_PREFIX)) {
gameChars +=len;
slotKeyCount +=1;
}
}
if (!this.idbAvailable&&this.localStorageAvailable) {
try {
let lsTotal=0;
for (let i=0;i<localStorage.length;i++) {
const k=localStorage.key(i);
if (!k) continue;
const v=localStorage.getItem(k)||"";
lsTotal +=k.length + v.length;
}
totalChars=Math.max(totalChars,lsTotal);
} catch (e) {}
}
const unavailable=(!this.idbAvailable&& !this.localStorageAvailable);
const saveKB=Math.max(0,Math.round((gameChars*2) / 1024));
const audioKB=Math.max(0,Math.round(this.getAudioStorageBytes() / 1024));
const audioCount=this.audioIndex.size;
const usedKB=Math.max(0,Math.round((totalChars*2) / 1024)) + audioKB;
const gameKB=saveKB + audioKB;
const estimatedMaxKB=this.idbAvailable?(this.estimatedMaxKB||DEFAULT_IDB_QUOTA_KB) :5120;
const percent=estimatedMaxKB>0?Math.min(100,Number(((usedKB / estimatedMaxKB)*100).toFixed(1))) :0;
return {
unavailable,
backend:this.idbAvailable?"indexeddb" :"localStorage",
backendLabel:this.idbAvailable?"IndexedDB + Nén LZW" :"localStorage + Nén LZW",
usedKB,
gameKB,
saveKB,
audioKB,
audioCount,
maxAudioTracks:MAX_AUDIO_TRACKS,
estimatedMaxKB,
percent,
slotKeyCount
};
}
}

global.VanCoSaveStorage=new SaveStorageEngine();
global.VanCoSaveStorageEngine={
compressString,
decompressString,
SaveStorageEngine,
MAX_AUDIO_FILE_BYTES,
MAX_AUDIO_TRACKS
};
})(window);
