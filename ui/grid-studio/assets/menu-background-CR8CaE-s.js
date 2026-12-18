import{i as e,n as t,s as n}from"./core-C2eTYZ6u.js";import{a as r,i,o as a,r as o}from"./site-N7PSmoCC.js";import{t as s}from"./hero-portraits-data-CtupLnc4.js";var c=new TextEncoder,l=new TextDecoder,u=e=>c.encode(e),d=4,f=5,p=12,m=65535,h=4096,g=3,_=16384,v=4095,y=65536;function b(e){let t=e.length,n=new Uint8Array(t+Math.floor(t/255)+16),r=new Uint32Array(32768),i=new Uint16Array(65536),a=t=>(e[t]|e[t+1]<<8|e[t+2]<<16|e[t+3]<<24)>>>0,o=e=>Math.imul(a(e),2654435761)>>>17,s=y,c=e=>{for(let t=s;t<e+y;t++){let e=o(t-y);i[t&65535]=Math.min(t-r[e],m),r[e]=t}s=e+y},l=(t,n,r)=>{let i=0;for(;t+i<r&&e[t+i]===e[n+i];)i++;return i},u=(e,t)=>e>>>(t&3)*8&255,b=(t,n,r)=>{let i=0;for(;t+i<n&&e[t+i]===u(r,i);)i++;return i},x=(t,n)=>{let r=0;for(;t-r>0&&e[t-r-1]===u(n,3-r);)r++;return r},S=(t,n,s)=>{let u=t+y,f=u-y<=m?y:u-m,p=a(t),h=s,g=0,v=_,S=0,C=0,w=0;c(t);let T=r[o(t)];for(;T>=f&&v>0;){v--;let r=0,o=T-y;if(e[t+h-1]===e[o+h-1]&&e[t+h]===e[o+h]&&a(o)===p&&(r=d+l(t+d,o+d,n),r>h&&(h=r,g=o)),r===h&&T+h<=u){let e=1,t=1,n=16;for(let r=0;r<h-d+1;r+=t){let a=i[T+r&65535];t=n++>>4,a>e&&(e=a,S=r,n=16)}if(e>1){if(e>T)break;T-=e;continue}}if(i[T&65535]===1&&S===0){let e=T-1;if(C===0&&((p&65535)==p>>>16&&(p&255)==p>>>24?(C=1,w=b(t+4,n,p)+4):C=2),C===1&&e>=f&&a(e-y)===p){let t=b(e-y+4,n,p)+4,r=e-Math.max(e-x(e-y,p),f),a=r+t;if(a>=w&&t<=w)T=e+t-w;else{T=e-r;let t=Math.min(a,w);if(h<t){if(u-T>m)break;h=t,g=T-y}let n=i[T&65535];if(n>T)break;T-=n}continue}}T-=i[T+S&65535]}return h>s?{length:h,offset:t-g}:null},C=0,w=0,T=0,E=e=>{for(;e>=255;e-=255)n[C++]=255;n[C++]=e},D=(t,r)=>{let i=C++,a=w-T;a>=15?(n[i]=240,E(a-15)):n[i]=a<<4,n.set(e.subarray(T,w),C),C+=a,n[C++]=r&255,n[C++]=r>>8,t-d>=15?(n[i]+=15,E(t-d-15)):n[i]+=t-d,w+=t,T=w},O=new Int32Array(4099),k=new Int32Array(4099),A=new Int32Array(4099),j=new Int32Array(4099),M=(e,t,n,r,i)=>{O[e]=t,k[e]=n,A[e]=r,j[e]=i},N=e=>e+(e>=15?1+Math.floor((e-15)/255):0),P=(e,t)=>3+N(e)+(t>=19?1+Math.floor((t-19)/255):0),F=t-p,ee=t-f;for(;w<=F;){let e=w-T,t=S(w,ee,3);if(!t){w++;continue}if(t.length>v){D(t.length,t.offset);continue}for(let t=0;t<d;t++)M(t,N(e+t),0,1,e+t);for(let n=d;n<=t.length;n++)M(n,P(e,n),t.offset,n,e);let n=t.length,r=1,i=0,a=0,o=!1,s=()=>{for(let e=1;e<=g;e++)M(n+e,O[n]+N(e),0,1,e)};for(s();r<n&&!(w+r>F);r++){if(O[r+1]<=O[r]&&O[r+d]<O[r]+3)continue;let e=S(w+r,ee,3);if(!e)continue;if(e.length>v||e.length+r>=h){i=e.length,a=e.offset,n=r+1,o=!0;break}let t=j[r];for(let e=1;e<d;e++){let n=O[r]-N(t)+N(t+e);n<O[r+e]&&M(r+e,n,0,1,t+e)}for(let t=d;t<=e.length;t++){let i=r+t,a,o;A[r]===1?(a=j[r],o=(r>a?O[r-a]:0)+P(a,t)):(a=0,o=O[r]+P(0,t)),(i>n+g||o<=O[i])&&(t===e.length&&n<i&&(n=i),M(i,o,e.offset,t,a))}s()}o||(i=A[n],a=k[n],r=n-i);for(let e=r,t=i,n=a;;){let r=A[e],i=k[e];if(A[e]=t,k[e]=n,t=r,n=i,r>e)break;e-=r}for(let e=0;e<n;){if(A[e]===1){w++,e++;continue}let t=A[e],n=k[e];e+=t,D(t,n)}}let I=t-T;return I>=15?(n[C++]=240,E(I-15)):n[C++]=I<<4,n.set(e.subarray(T),C),n.slice(0,C+I)}function x(e,t){let n=new Uint8Array(t),r=0,i=0;for(;r<e.length;){let t=e[r++],a=t>>4;if(a===15)for(let t=255;t===255;)t=e[r++],a+=t;if(n.set(e.subarray(r,r+a),i),r+=a,i+=a,r>=e.length)break;let o=e[r]|e[r+1]<<8;r+=2;let s=t&15;if(s===15)for(let t=255;t===255;)t=e[r++],s+=t;if(s+=d,!o||o>i)throw Error(`LZ4: ссылка за начало данных.`);for(let e=0;e<s;e++,i++)n[i]=n[i-o]}if(i!==t)throw Error(`LZ4: распаковано ${i} байт вместо ${t}.`);return n}var S={NULL:1,BOOLEAN:2,INT64:3,UINT64:4,DOUBLE:5,STRING:6,BLOB:7,ARRAY:8,OBJECT:9,ARRAY_TYPED:10,INT32:11,UINT32:12,TRUE:13,FALSE:14,INT64_ZERO:15,INT64_ONE:16,DOUBLE_ZERO:17,DOUBLE_ONE:18,FLOAT:19,INT16:20,UINT16:21,INT8:22,UINT8:23,ARRAY_BYTE_LENGTH:24,ARRAY_AUXILIARY:25,UINT32_ZERO:26,UINT32_ONE:27},C={[S.BOOLEAN]:[1,`Uint8`],[S.INT8]:[1,`Int8`],[S.UINT8]:[1,`Uint8`],[S.INT16]:[2,`Int16`],[S.UINT16]:[2,`Uint16`],[S.INT32]:[4,`Int32`],[S.UINT32]:[4,`Uint32`],[S.FLOAT]:[4,`Float32`],[S.INT64]:[8,`BigInt64`],[S.UINT64]:[8,`BigUint64`],[S.DOUBLE]:[8,`Float64`]},w={int8:[S.INT8],uint8:[S.UINT8],int16:[S.INT16],uint16:[S.UINT16],int32:[S.INT32],float:[S.FLOAT],uint32:[S.UINT32,S.UINT32_ZERO,S.UINT32_ONE],int64:[S.INT64,S.INT64_ZERO,S.INT64_ONE],uint64:[S.UINT64],double:[S.DOUBLE,S.DOUBLE_ZERO,S.DOUBLE_ONE],string:[S.STRING],boolean:[S.BOOLEAN]},T=Object.fromEntries(Object.entries(w).flatMap(([e,t])=>t.map(t=>[t,e]))),E={resource:1,resource_name:2,panorama:3,soundevent:4,subclass:5,entity_name:6},D=Uint8Array.from([124,22,18,116,233,6,152,70,175,242,230,62,181,144,55,231]),O=4293844224,k=class{constructor(e,t,n=0){if(!w[e])throw Error(`KV3: неизвестный тип ${e}.`);if(typeof n==`string`&&!E[n])throw Error(`KV3: неизвестный флаг ${n}.`);this.type=e,this.value=t,this.flag=(typeof n==`string`?E[n]:n)||0}},A=Object.fromEntries(Object.keys(w).map(e=>[e,(t,n)=>new k(e,t,n)]));A.resourceName=e=>new k(`string`,e,`resource_name`);function j(e){if(e===null)return{type:S.NULL,flag:0};if(e===!0)return{type:S.TRUE,flag:0};if(e===!1)return{type:S.FALSE,flag:0};if(typeof e==`string`)return{type:S.STRING,flag:0,value:e};if(typeof e==`number`)return Number.isInteger(e)&&e>=-2147483648&&e<=2147483647?{type:S.INT32,flag:0,value:e}:{type:S.DOUBLE,flag:0,value:e};if(typeof e==`bigint`)return{type:S.INT64,flag:0,value:e};if(e instanceof k){if(e.type===`boolean`)return{type:e.value?S.TRUE:S.FALSE,flag:e.flag};let[t,n,r]=w[e.type],i=typeof e.value==`bigint`?Number(e.value):e.value;return n&&i===0&&!Object.is(i,-0)?{type:n,flag:e.flag}:r&&i===1?{type:r,flag:e.flag}:{type:t,flag:e.flag,value:e.value}}if(Array.isArray(e))return{type:S.ARRAY,flag:0,value:e};if(e instanceof Uint8Array)throw Error(`KV3: двоичные блоки не поддерживаются.`);if(typeof e==`object`)return{type:S.OBJECT,flag:0,value:e};throw Error(`KV3: значение ${String(e)} не записать.`)}var M=class{constructor(e){this.width=e,this.bytes=new Uint8Array(64),this.view=new DataView(this.bytes.buffer),this.length=0}put(e,t){if(this.length+this.width>this.bytes.length){let e=new Uint8Array(this.bytes.length*2);e.set(this.bytes),this.bytes=e,this.view=new DataView(e.buffer)}e.startsWith(`Big`)&&(t=BigInt(t)),this.view[`set${e}`](this.length,t,!0),this.length+=this.width}get data(){return this.bytes.subarray(0,this.length)}},N=()=>({1:new M(1),2:new M(2),4:new M(4),8:new M(8)});function P(e,{compression:t=`lz4`}={}){let n=new Map,r=N(),a=N(),o=[],s=[],c={members:0,objects:0,arrays:0,auxiliary:0,elements:0},l=e=>e===``?-1:(n.has(e)||n.set(e,n.size),n.get(e)),d=e=>{if(!e.length)return{kind:S.ARRAY};let t=p(e[0]);for(let n=1;n<e.length;n++){let r=p(e[n]);if(r.type!==t.type||r.flag!==t.flag)return{kind:S.ARRAY}}return{kind:e.length>=256?S.ARRAY_TYPED:C[t.type]?S.ARRAY_AUXILIARY:S.ARRAY_BYTE_LENGTH,element:t}},f=new WeakMap,p=e=>{if(!Array.isArray(e))return j(e);if(!f.has(e)){let{kind:t,element:n}=d(e);f.set(e,{type:t,flag:0,element:n})}return f.get(e)},m=({type:e,flag:t})=>{t?o.push(e|128,t):o.push(e)},h=(e,t,n)=>{if(C[t.type]){let[e,r]=C[t.type];n[e].put(r,t.type===S.BOOLEAN?+!!t.value:t.value);return}switch(t.type){case S.STRING:r[4].put(`Int32`,l(t.value));return;case S.OBJECT:{let t=Object.entries(e);c.objects++,c.members+=t.length,s.push(t.length);for(let[e,n]of t){r[4].put(`Int32`,l(e));let t=p(n);m(t),h(n,t,r)}return}case S.ARRAY:case S.ARRAY_TYPED:case S.ARRAY_BYTE_LENGTH:case S.ARRAY_AUXILIARY:if(t.type===S.ARRAY_AUXILIARY?c.auxiliary++:(c.arrays++,c.elements+=Math.max(1,e.length)),t.type===S.ARRAY){r[4].put(`Int32`,e.length);for(let t of e){let e=p(t);m(e),h(t,e,r)}return}t.type===S.ARRAY_TYPED?r[4].put(`Int32`,e.length):r[1].put(`Uint8`,e.length),m(t.element);for(let n of e)h(n,p(n),t.type===S.ARRAY_AUXILIARY?a:r);return}},g=p(e);m(g),h(e,g,r);let _=i([...n.keys()].flatMap(e=>[u(e),new Uint8Array(1)])),v=new M(4);v.put(`Int32`,n.size);let y=F([_,a[1].data],[a[2].data,i([v.data,a[4].data]),a[8].data]),x=new Uint8Array(s.length*4),w=new DataView(x.buffer);s.forEach((e,t)=>w.setInt32(t*4,e,!0));let T=new Uint8Array(o.length+4);T.set(o),new DataView(T.buffer).setUint32(o.length,O,!0);let E=F([x,r[1].data],[r[2].data,r[4].data,r[8].data],T),k=y,A=E,P=0;if(t===`lz4`)y.length+E.length>=256&&(k=b(y),A=b(E),P=1);else if(t!==`none`)throw Error(`KV3: сжатие ${t} не поддерживается.`);let ee=new Uint8Array(120),I=new DataView(ee.buffer),L=(e,t)=>I.setUint32(e,t,!0),R=(e,t)=>I.setUint16(e,t,!0);return L(0,1263940357),ee.set(D,4),L(20,P),R(24,0),R(26,P?16384:0),L(28,_.length+a[1].length),L(32,1+a[4].length/4),L(36,a[8].length/8),L(40,o.length),R(44,Math.min(c.objects,65535)),R(46,Math.min(c.arrays+c.auxiliary,65535)),L(48,y.length+E.length),L(52,k.length+A.length),L(56,0),L(60,0),L(64,a[2].length/2),L(68,0),L(72,y.length),L(76,P?k.length:0),L(80,E.length),L(84,P?A.length:0),L(88,r[1].length),L(92,r[2].length/2),L(96,r[4].length/4),L(100,r[8].length/8),L(104,1+c.members),L(108,c.objects),L(112,c.arrays),L(116,c.elements),i([ee,k,A])}function F(e,t,n=new Uint8Array){let r=[...e],a=r.reduce((e,t)=>e+t.length,0);return t.forEach((e,t)=>{if(!e.length)return;let n=2<<t,i=(a+n-1&-n)-a;r.push(new Uint8Array(i),e),a+=i+e.length}),r.push(n),i(r)}function ee(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=e=>t.getUint32(e,!0);if(n(0)!==1263940357)throw Error(`KV3: поддерживается только двоичная версия 5.`);let r=n(20);if(n(56))throw Error(`KV3: двоичные блоки не поддерживаются.`);let[i,a,o,s]=[n(72),n(76),n(80),n(84)],c,u;if(r===0)c=e.subarray(120,120+i),u=e.subarray(120+i,120+i+o);else if(r===1)c=x(e.subarray(120,120+a),i),u=x(e.subarray(120+a,120+a+s),o);else throw Error(`KV3: сжатие ${r} не поддерживается.`);let d=(e,t,n)=>n?e+t-1&-t:e,f=(e,t,n)=>{let r={view:new DataView(e.buffer,e.byteOffset,e.byteLength)};return[1,2,4,8].forEach((e,i)=>{t=d(t,e,n[i]),r[e]=t,t+=n[i]*e}),r.end=t,r},p=f(c,0,[n(28),n(64),n(32),n(36)]),m=n(108),h=f(u,m*4,[n(88),n(92),n(96),n(100)]),g=p.view.getInt32(p[4],!0);p[4]+=4;let _=[];for(let e=0,t=p[1];e<g;e++){let e=c.indexOf(0,t);_.push(l.decode(c.subarray(t,e))),p[1]=t=e+1}let v=h.end,y=0,b=v+n(40),w=()=>{let e=u[v++],t=0;return e&128&&(t=u[v++]),e&64&&v++,[e&63,t]},E=(e,t,n)=>{let r=e.view[`get${n}`](e[t],!0);return e[t]+=t,r},D=(e,t,n)=>{let r=(e,n)=>new k(e,typeof n==`bigint`&&Number.isSafeInteger(Number(n))?Number(n):n,t);if(C[e]){let[i,a]=C[e],o=E(n,i,a);return e===S.INT32&&!t?o:e===S.BOOLEAN&&!t?o!==0:e===S.DOUBLE&&!t&&!Number.isInteger(o)?o:r(T[e],e===S.BOOLEAN?o!==0:o)}switch(e){case S.NULL:return null;case S.TRUE:case S.FALSE:return t?r(`boolean`,e===S.TRUE):e===S.TRUE;case S.INT64_ZERO:case S.INT64_ONE:return r(`int64`,e-S.INT64_ZERO);case S.DOUBLE_ZERO:case S.DOUBLE_ONE:return r(`double`,e-S.DOUBLE_ZERO);case S.UINT32_ZERO:case S.UINT32_ONE:return r(`uint32`,e-S.UINT32_ZERO);case S.STRING:{let e=E(h,4,`Int32`),n=e>=0&&e<_.length?_[e]:``;return t?r(`string`,n):n}case S.OBJECT:{let e=h.view.getInt32(y,!0),t={};y+=4;for(let n=0;n<e;n++){let e=_[E(h,4,`Int32`)],[n,r]=w();t[e]=D(n,r,h)}return t}case S.ARRAY:{let e=E(h,4,`Int32`),t=[];for(let n=0;n<e;n++){let[e,n]=w();t.push(D(e,n,h))}return t}case S.ARRAY_TYPED:case S.ARRAY_BYTE_LENGTH:case S.ARRAY_AUXILIARY:{let t=e===S.ARRAY_TYPED?E(h,4,`Int32`):E(h,1,`Uint8`),[n,r]=w(),i=[];for(let a=0;a<t;a++)i.push(D(n,r,e===S.ARRAY_AUXILIARY?p:h));return i}default:throw Error(`KV3: неизвестный тип ${e}.`)}},[A,j]=w(),M=D(A,j,h);if(v!==b||h.view.getUint32(b,!0)!==O)throw Error(`KV3: данные не сошлись с заголовком.`);return M}function I(e){let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=t.getUint32(12,!0),r=[];for(let i=0;i<n;i++){let n=16+i*12,a=n+4+t.getUint32(n+4,!0);r.push([l.decode(e.subarray(n,n+4)),e.subarray(a,a+t.getUint32(n+8,!0))])}return{version:t.getUint16(6,!0),blocks:r}}function L(e,t){let n=e=>e+15&-16,r=[],i=16+t.length*12;for(let[,e]of t)i=n(i),r.push(i),i+=e.length;let a=new Uint8Array(i),o=new DataView(a.buffer);return o.setUint32(0,i,!0),o.setUint16(4,12,!0),o.setUint16(6,e,!0),o.setUint32(8,8,!0),o.setUint32(12,t.length,!0),t.forEach(([e,t],n)=>{let i=16+n*12;a.set(u(e),i),o.setUint32(i+4,r[n]-(i+4),!0),o.setUint32(i+8,t.length,!0),a.set(t,r[n])}),a}var R={layout:{compiled:`vxml`,source:`xml`,resourceVersion:3,identifier:`CompilePanorama`,versions:{"Panorama Layout Compiler Version":16}},style:{compiled:`vcss`,source:`css`,resourceVersion:3,identifier:`CompilePanorama`,versions:{"Panorama Style Compiler Version":11}},script:{compiled:`vjs`,source:`js`,resourceVersion:4,identifier:`CompileJavaScript`,versions:{"JavaScript Compiler Version":4}},typescript:{compiled:`vts`,source:`ts`,resourceVersion:4,identifier:`CompileTypeScript`,versions:{"JavaScript Compiler Version":4}}},te=(e,t)=>e<t?-1:+(e>t);function ne({path:e,kind:t,sourceCRC:n,searchPath:r=`dota_addons/gridstudio`,references:i=[]}){let a=R[t],o=e.replace(/\.[^./]+$/,``),s=(e,t,n)=>({m_RelativeFilename:e,m_SearchPath:r,m_nFileCRC:A.uint32(t),m_bOptional:!n,m_bFileExists:n,m_bIsGameFile:!1}),c={...a.versions,"Panorama Preprocessor Presence/Version":0};return{m_InputDependencies:[s(`${o}.${a.compiled}`,0,!1),s(`${o}.${a.source}`,n,!0)].sort((e,t)=>te(e.m_RelativeFilename,t.m_RelativeFilename)),m_AdditionalInputDependencies:[],m_ArgumentDependencies:[{m_ParameterName:`___OverrideInputData___`,m_ParameterType:`BinaryBlobArg`,m_nFingerprint:A.uint32(0),m_nFingerprintDefault:A.uint32(0)}],m_SpecialDependencies:Object.keys(c).sort(te).map(e=>({m_String:e,m_CompilerIdentifier:a.identifier,m_nFingerprint:A.uint32(c[e]),m_nUserData:A.uint32(0)})),m_SpecialInputDependencies:[],m_AdditionalRelatedFiles:[],m_ChildResourceList:[],m_WeakReferenceList:[...new Set(i)].sort(te).map(A.resourceName),m_SearchableUserData:{IsChildResource:A.int64(0)},m_SubassetReferences:null,m_SubassetDefinitions:null}}function re(e,t,{searchPath:n}={}){let i=e.endsWith(`.vjs_c`)?`script`:e.endsWith(`.vts_c`)?`typescript`:null;if(!i)throw Error(`Не скрипт Panorama: ${e}`);let a=u(t),o=ne({path:e,kind:i,sourceCRC:r(a),searchPath:n});return L(R[i].resourceVersion,[[`RED2`,P(o)],[`DATA`,a]])}var z=Object.freeze({width:1920,height:1080,top:57}),ie=Object.freeze({mediaBytes:{image:4e6,video:12e6},perWidgetBytes:3e7,dailyWidgets:10,dailyMedia:60,accountBytes:3e8,pending:500,page:24}),B=Object.freeze({count:24,text:160,title:60,label:40,minSide:24,media:8}),ae=Object.freeze([`tl`,`tc`,`tr`,`ml`,`mc`,`mr`,`bl`,`bc`,`br`]),oe=Object.freeze([`menu`]),se=Object.freeze([`#ffffff`,`#e8c66a`,`#c4b5ed`,`#7ed07e`,`#7cc4f2`,`#f07878`,`#000000`]),V=Object.freeze({armory:{title:`Арсенал`,call:`DOTAShowArmory();`},learn:{title:`Обучение`,call:`DOTAShowPrimaryTabPage( TopBarLearn );`},watch:{title:`Просмотр`,call:`DOTAShowPrimaryTabPage( TopBarWatch );`},mods:{title:`Игротека`,call:`DOTAShowPrimaryTabPage( TopBarMods );`},profile:{title:`Мой профиль`,call:null},heroStats:{title:`Статистика героев`,call:`DOTAShowProfileHeroStatsPage();`},play:{title:`Играть`,call:`DOTAPlayButtonClicked();`},heroes:{title:`Герои`,call:`DOTAShowPrimaryTabPage( TopBarHeroes );`},settings:{title:`Настройки`,call:`DOTAShowSettingsRebornPopup();`},plus:{title:`Dota Plus`,call:`DOTAShowPlusHomePage();`},patches:{title:`Обновления игры`,call:`DOTAShowPatchesPage();`},battleReport:{title:`Боевой отчёт`,call:`DOTAShowBattleReportPage();`},guild:{title:`Гильдия`,call:`DOTAShowDefaultGuildPage();`},link:{title:`Ссылка`,call:null}}),ce=Object.freeze([`twitch.tv`,`youtube.com`,`youtu.be`,`kick.com`,`t.me`,`vk.com`,`discord.gg`,`discord.com`,`steamcommunity.com`,`store.steampowered.com`,`stratz.com`,`dotabuff.com`,`opendota.com`,`gridstudio.me`,`liquipedia.net`]),H=Object.freeze({clock:{title:`Часы`,icon:`clock`,size:[300,132],min:[96,48],props:{format:`24`,seconds:!1,date:!0,color:`#ffffff`,align:`center`,panel:!1,look:`digital`}},timer:{title:`Таймер до даты`,icon:`timer`,size:[330,120],min:[160,60],props:{title:`До события`,until:``,color:`#ffffff`,panel:!0,look:`cells`}},text:{title:`Текст`,icon:`font`,size:[360,60],min:[40,24],props:{text:`Текст`,size:28,color:`#ffffff`,weight:`bold`,align:`left`,shadow:!0,upper:!1}},shortcut:{title:`Кнопка-ярлык`,icon:`link`,size:[240,56],min:[100,36],props:{label:`Арсенал`,action:`armory`,url:``,color:`#e8c66a`,style:`panel`}},image:{title:`Картинка`,icon:`image`,size:[360,240],min:[32,32],props:{media:``,fit:`cover`,radius:0}},video:{title:`Видео / GIF`,icon:`film`,size:[360,240],min:[64,36],props:{media:``,fit:`cover`,radius:0}},miniProfile:{title:`Мини-профиль`,icon:`user`,size:[340,300],min:[340,300],native:`DOTAMiniShowcase`,fixed:!0,props:{}},lastMatch:{title:`Последний матч`,icon:`trophy`,size:[340,300],min:[340,300],native:`DOTAFrontpageLastMatch`,fixed:!0,props:{look:`gridstudio`}},topLive:{title:`Лайв-матч`,icon:`eye`,size:[340,300],min:[340,300],native:`DOTAFrontpageTopLive`,fixed:!0,props:{}},custom:{title:`Свой виджет`,icon:`groupPlus`,size:[330,484],min:[32,32],props:{designId:``,design:null}}}),le=Object.freeze(Object.keys(H)),U=(e,t,n)=>Math.min(n,Math.max(t,e)),W=e=>Math.round(Number(e)||0),ue=(e,t)=>/^#[0-9a-f]{6}$/i.test(String(e))?String(e).toLowerCase():t,G=(e,t,n)=>t.includes(e)?e:n,K=(e,t,n=``)=>typeof e==`string`?e.replace(/[\u0000-\u001f\u007f]/g,` `).trim().slice(0,t):n;function de(e){let t;try{t=new URL(String(e||``).trim())}catch{return``}if(t.protocol!==`https:`||t.username||t.password||t.port)return``;let n=t.hostname.toLowerCase().replace(/^www\./,``);if(!ce.some(e=>n===e||n.endsWith(`.${e}`)))return``;let r=t.href;return/^[\x21-\x7e]+$/.test(r)&&!/['"<>\\`]/.test(r)&&r.length<=300?r:``}function fe(e,{x:t=960,y:n=540,id:r=null}={}){let i=H[e];if(!i)throw Error(`Нет виджета ${e}`);let[a,o]=i.size;return pe({id:r||`w${Math.random().toString(36).slice(2,8)}`,type:e,scene:`menu`,x:t-a/2,y:n-o/2,w:a,h:o,anchor:`tl`,opacity:100,hidden:!1,props:{...i.props}})}function pe(e){let t=e&&typeof e==`object`?e:{},n=H[t.type];if(!n)return null;let{width:r,height:i,top:a}=z,o=t.type===`custom`?tt(t.props?.design):null,s=n.fixed?n.size[0]:U(W(t.w),n.min[0],r),c=n.fixed?n.size[1]:U(W(t.h),n.min[1],i-a);if(o){let e=o.size[1]/o.size[0];s=U(Math.min(s,Math.floor((i-a)/e),r),n.min[0],r),c=Math.max(n.min[1],Math.round(s*e))}let l={...n.props,...t.props&&typeof t.props==`object`?t.props:{}},u={};for(let e of Object.keys(n.props))u[e]=l[e];if(`color`in u&&(u.color=ue(u.color,n.props.color)),t.type===`clock`&&Object.assign(u,{format:G(u.format,[`24`,`12`],`24`),seconds:!!u.seconds,date:!!u.date,align:G(u.align,[`left`,`center`,`right`],`center`),panel:!!u.panel,look:G(u.look,[`digital`,`round`],`digital`)}),t.type===`timer`&&Object.assign(u,{title:K(u.title,B.title),until:/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(String(u.until))?u.until:``,panel:!!u.panel,look:G(u.look,[`cells`,`line`],`cells`)}),t.type===`lastMatch`&&Object.assign(u,{look:G(u.look,[`gridstudio`,`dota`],`gridstudio`)}),t.type===`text`&&Object.assign(u,{text:K(u.text,B.text),size:U(W(u.size),12,96),weight:G(u.weight,[`normal`,`bold`,`black`],`bold`),align:G(u.align,[`left`,`center`,`right`],`left`),shadow:!!u.shadow,upper:!!u.upper}),t.type===`shortcut`){let e=G(u.action,Object.keys(V),`armory`);Object.assign(u,{label:K(u.label,B.label)||V[e].title,action:e,url:e===`link`?de(u.url):``,style:G(u.style,[`panel`,`plain`,`accent`],`panel`)})}return(t.type===`image`||t.type===`video`)&&Object.assign(u,{media:/^[a-z0-9]{1,64}$/.test(String(u.media))?u.media:``,fit:G(u.fit,[`cover`,`contain`],`cover`),radius:U(W(u.radius),0,64)}),o&&Object.assign(u,{designId:/^d[a-z0-9]{1,16}$/.test(String(u.designId))?u.designId:``,design:o}),{id:/^w[a-z0-9]{1,12}$/.test(String(t.id))?t.id:`w${Math.random().toString(36).slice(2,8)}`,type:t.type,scene:G(t.scene,oe,`menu`),x:U(W(t.x),0,r-s),y:U(W(t.y),a,i-c),w:s,h:c,anchor:G(t.anchor,ae,`tl`),opacity:U(W(t.opacity??100),5,100),hidden:!!t.hidden,props:u}}function me(e){let t=[],n=new Set;for(let r of Array.isArray(e)?e:[]){let e=pe(r);if(e){for(;n.has(e.id);)e.id=`w${Math.random().toString(36).slice(2,8)}`;if(n.add(e.id),t.push(e),t.length>=B.count)break}}return t}var he=e=>[...new Set(me(e).flatMap(e=>e.type===`custom`?nt(e.props.design):(e.type===`image`||e.type===`video`)&&e.props.media?[e.props.media]:[]))];function ge(e){return me(e).filter(e=>!e.hidden).flatMap(e=>(e.type===`image`||e.type===`video`)&&e.props.media?[{kind:e.type,hash:e.props.media,w:e.w,h:e.h,fit:e.props.fit}]:e.type===`custom`?e.props.design.blocks.filter(e=>(e.type===`image`||e.type===`video`)&&e.props.media).map(t=>{let n=e.w/e.props.design.size[0];return{kind:t.type,hash:t.props.media,w:t.w*n,h:t.h*n,fit:t.props.fit}}):[]).map(e=>({...e,key:`${e.kind}:${e.hash}`}))}function _e(e,{designId:t=``,x:n=960,y:r=540}={}){let i=tt(e),[a,o]=i.size;return pe({id:`w${Math.random().toString(36).slice(2,8)}`,type:`custom`,scene:`menu`,x:n-a/2,y:r-o/2,w:a,h:o,anchor:`tl`,opacity:100,hidden:!1,props:{designId:t,design:i}})}var ve=`panorama/styles/gridstudio_widgets.vcss_c`,ye=`panorama/styles/frontpage_lastmatch.vcss_c`,be=`/* GridStudio: the last match as a card of GridStudio's widgets. */
DOTAFrontpageLastMatch.GSWCard
{
	background-color: gradient( linear, 0% 0%, 0% 100%, from( #181d23f2 ), to( #0c0f12f5 ) );
	border: 1px solid #ffffff12;
	border-top: 2px solid #e8c66acc;
	border-radius: 6px;
	box-shadow: #00000099 0px 12px 32px 0px;
}

DOTAFrontpageLastMatch.GSWCard:hover
{
	background-color: gradient( linear, 0% 0%, 0% 100%, from( #20262d ), to( #0e1115 ) );
}

DOTAFrontpageLastMatch.GSWCard #Header
{
	padding: 14px 16px 0px 16px;
}

DOTAFrontpageLastMatch.GSWCard #Header .FrontpageCellHeader
{
	color: #8b96a5;
	font-size: 12px;
	font-weight: semi-bold;
	letter-spacing: 3px;
	text-transform: uppercase;
}

DOTAFrontpageLastMatch.GSWCard .DateTimeLabel
{
	color: #8b96a5;
	font-size: 11px;
	letter-spacing: 2px;
	margin-top: 1px;
}

DOTAFrontpageLastMatch.GSWCard #Details
{
	margin-left: 16px;
	margin-top: 16px;
}

DOTAFrontpageLastMatch.GSWCard #HeroMovieContainer
{
	width: 92px;
	height: 92px;
	margin-right: 14px;
	border-radius: 8px;
	border: 1px solid #ffffff1f;
	opacity-mask: none;
	box-shadow: none;
}

DOTAFrontpageLastMatch.GSWCard #HeroBlurBackground
{
	visibility: collapse;
}

DOTAFrontpageLastMatch.GSWCard #Hero
{
	width: 138px;
	height: 184px;
	margin-left: -23px;
	margin-top: -36px;
}

DOTAFrontpageLastMatch.GSWCard #HeroName
{
	color: #eef2f6;
	font-size: 20px;
	font-weight: bold;
	letter-spacing: 1px;
	margin-bottom: 6px;
}

DOTAFrontpageLastMatch.GSWCard Label.StatCategory
{
	color: #8b96a5;
	font-size: 11px;
	font-weight: semi-bold;
	letter-spacing: 2px;
	min-width: 92px;
}

DOTAFrontpageLastMatch.GSWCard Label.StatValue
{
	color: #eef2f6;
	font-size: 12px;
	font-weight: semi-bold;
}

DOTAFrontpageLastMatch.GSWCard Label.StatValue.Green
{
	color: #7ed07e;
	text-shadow: none;
}

DOTAFrontpageLastMatch.GSWCard Label.StatValue.Red
{
	color: #f07878;
	text-shadow: none;
}

DOTAFrontpageLastMatch.GSWCard #ItemsHeader
{
	margin-left: 16px;
	margin-top: 14px;
	color: #8b96a5;
	font-size: 11px;
	font-weight: semi-bold;
	letter-spacing: 3px;
}

DOTAFrontpageLastMatch.GSWCard #Items
{
	horizontal-align: left;
	margin-left: 12px;
	margin-top: 6px;
	saturation: 1;
	brightness: 1;
}

DOTAFrontpageLastMatch.GSWCard .ItemImage
{
	width: 42px;
	height: 31px;
	margin: 0px 4px;
	border-radius: 4px;
	border: 1px solid #ffffff1a;
	background-color: #0c0f12;
}

DOTAFrontpageLastMatch.GSWCard #RecentGames Label
{
	color: #e8c66a;
}
`,xe=`panorama/scripts/gridstudio_widgets.vjs_c`,Se=Object.freeze({image:`panorama/images/gridstudio/widgets/`,video:`panorama/videos/gridstudio_widgets/`}),Ce=e=>/^panorama\/images\/gridstudio\/widgets\/[a-f0-9]{16}_png\.vtex_c$/.test(e)||/^panorama\/videos\/gridstudio_widgets\/[a-f0-9]{16}\.webm$/.test(e),we=(e,t)=>e===`image`?`${Se.image}${t.slice(0,16)}_png.vtex_c`:`${Se.video}${t.slice(0,16)}.webm`,q=(e,t=``)=>`GSW_${e.id}${t?`_${t}`:``}`,J=e=>`${Math.round(e)}px`;function Te(e){let{width:t,height:n,top:r}=z,i=n-r,a=e.y-r,[o,s]=e.anchor.split(``),c=[`width: ${J(e.w)};`,`height: ${J(e.h)};`],l=0,u=0;return s===`l`?c.push(`horizontal-align: left;`,`margin-left: ${J(e.x)};`):s===`r`?c.push(`horizontal-align: right;`,`margin-right: ${J(t-e.x-e.w)};`):(c.push(`horizontal-align: center;`),l=e.x+e.w/2-t/2),o===`t`?c.push(`vertical-align: top;`,`margin-top: ${J(a)};`):o===`b`?c.push(`vertical-align: bottom;`,`margin-bottom: ${J(i-a-e.h)};`):(c.push(`vertical-align: center;`),u=a+e.h/2-i/2),(l||u)&&c.push(`transform: translateX( ${J(l)} ) translateY( ${J(u)} );`),e.opacity<100&&c.push(`opacity: ${(e.opacity/100).toFixed(2)};`),c}var Ee=[`background-color: gradient( linear, 0% 0%, 0% 100%, from( #181d23f2 ), to( #0c0f12f5 ) );`,`border: 1px solid #ffffff12;`,`border-top: 1px solid #ffffff26;`,`border-radius: 6px;`,`box-shadow: #00000099 0px 12px 32px 0px;`],De=e=>[`width: 100%;`,`height: 2px;`,`background-color: gradient( linear, 0% 0%, 100% 0%, from( ${e} ), to( ${e}00 ) );`,`border-radius: 6px 6px 0px 0px;`],Y=`#8b96a5`,Oe=`#eef2f6`,ke=`text-shadow: 0px 1px 6px 2.0 #000000cc;`,X=(e,t=.16)=>[`font-size: ${J(e)};`,`font-weight: semi-bold;`,`text-transform: uppercase;`,`letter-spacing: ${J(e*t)};`],Z=(e,t)=>`${e}\n{\n${t.map(e=>`\t${e}`).join(`
`)}\n}\n`;function Ae(e,t){let n=q(e),r=e.props,i=(t,n)=>`<Label id="${q(e,t)}" class="${n}" text="" hittest="false" />`;switch(e.type){case`clock`:if(r.look===`round`){let t=(t,n,r)=>`<Panel id="${q(e,t)}" class="${n}" hittest="false">${r}</Panel>`,a=Array.from({length:12},(e,n)=>t(`m${n}`,`GSWMark`,`<Panel class="GSWMarkBar${n%3?``:` is-major`}" hittest="false" />`)).join(``),o=[`hh`,`mh`,...r.seconds?[`sh`]:[]].map(e=>t(e,`GSWHand`,`<Panel class="GSWHandBar is-${e}" hittest="false" />`)).join(``);return`<Panel id="${n}" class="GSW GSWClock GSWDial" hittest="false"><Panel id="${q(e,`face`)}" hittest="false">${a}${r.date?i(`date`,`GSWDialDate`):``}${o}<Panel id="${q(e,`pin`)}" hittest="false" /></Panel></Panel>`}return`<Panel id="${n}" class="GSW GSWClock" hittest="false">${r.panel?`<Panel id="${q(e,`edge`)}" hittest="false" />`:``}<Panel id="${q(e,`box`)}" class="GSWStack" hittest="false"><Panel id="${q(e,`row`)}" hittest="false">${i(`time`,`GSWClockTime`)}${r.seconds?i(`sec`,`GSWClockSec`):``}${r.format===`12`?i(`ampm`,`GSWClockAmPm`):``}</Panel>${r.date?`<Panel id="${q(e,`dates`)}" hittest="false">${i(`day`,`GSWClockDay`)}<Panel id="${q(e,`dot`)}" hittest="false" />${i(`date`,`GSWClockDate`)}</Panel>`:``}</Panel></Panel>`;case`timer`:{if(r.look===`line`)return`<Panel id="${n}" class="GSW GSWTimer" hittest="false">${r.panel?`<Panel id="${q(e,`edge`)}" hittest="false" />`:``}<Panel id="${q(e,`box`)}" class="GSWStack" hittest="false">${r.title?i(`title`,`GSWTimerTitle`):``}${i(`time`,`GSWTimerTime`)}</Panel></Panel>`;let t=[`d`,`h`,`m`,`s`].map(e=>`<Panel class="GSWSeg" hittest="false">${i(`${e}n`,`GSWNum`)}${i(`${e}c`,`GSWUnit`)}</Panel>`).join(`<Panel class="GSWSep" hittest="false" />`);return`<Panel id="${n}" class="GSW GSWTimer" hittest="false">${r.panel?`<Panel id="${q(e,`edge`)}" hittest="false" />`:``}<Panel id="${q(e,`box`)}" class="GSWStack" hittest="false">${r.title?i(`title`,`GSWTimerTitle`):``}<Panel id="${q(e,`segs`)}" hittest="false">${t}</Panel>${i(`done`,`GSWTimerDone`)}</Panel></Panel>`}case`text`:return`<Panel id="${n}" class="GSW GSWTextBox" hittest="false">${i(`text`,`GSWText`)}</Panel>`;case`shortcut`:{let t=r.action===`link`?r.url?`$.DispatchEvent( 'ExternalBrowserGoToURL', '${r.url}' );`:``:V[r.action].call;return`<Button id="${n}" class="GSW GSWShortcut is-${r.style}"${t?` onactivate="${t}"`:``}>${r.style===`panel`?`<Panel id="${q(e,`bar`)}" hittest="false" />`:``}${i(`label`,`GSWShortcutLabel`)}<Panel id="${q(e,`arrow`)}" hittest="false" />${r.action===`link`?`<Panel id="${q(e,`shaft`)}" hittest="false" />`:``}</Button>`}case`image`:return t[`image:${r.media}`]?`<Image id="${n}" class="GSW GSWImage" src="s2r://${t[`image:${r.media}`].replace(/_c$/,``)}" scaling="${r.fit===`contain`?`stretch-to-fit-preserve-aspect`:`stretch-to-cover-preserve-aspect`}" hittest="false" />`:``;case`video`:return t[`video:${r.media}`]?`<MoviePanel id="${n}" class="GSW GSWVideo" src="s2r://${t[`video:${r.media}`]}" repeat="true" autoplay="onload" hittest="false" />`:``;case`custom`:return`<Panel id="${n}" class="GSW GSWCustom" hittest="false">${r.design.blocks.map(n=>je(e,n,t)).join(``)}</Panel>`;default:return`<Panel id="${n}" class="GSW GSWNative" hittest="false"><${H[e.type].native}${e.type===`miniProfile`?` accountid="local"`:``}${e.type===`lastMatch`&&r.look!==`dota`?` class="GSWCard"`:``} /></Panel>`}}function je(e,t,n){let r=q(e,t.id),i=t.props,a=`GSWB${t.anim===`none`?``:` GSWAnim${t.anim[0].toUpperCase()}${t.anim.slice(1)}`}${t.hover?` GSWHover`:``}`,o=t.hover||!!t.tip;switch(t.type){case`image`:return n[`image:${i.media}`]?`<Image id="${r}" class="${a}" src="s2r://${n[`image:${i.media}`].replace(/_c$/,``)}" scaling="${i.fit===`contain`?`stretch-to-fit-preserve-aspect`:`stretch-to-cover-preserve-aspect`}" hittest="${o}" />`:``;case`video`:return n[`video:${i.media}`]?`<MoviePanel id="${r}" class="${a}" src="s2r://${n[`video:${i.media}`]}" repeat="true" autoplay="onload" hittest="${o}" />`:``;case`button`:{let e=i.action===`link`?i.url?`$.DispatchEvent( 'ExternalBrowserGoToURL', '${i.url}' );`:``:V[i.action].call;return`<Button id="${r}" class="${a} GSWButton"${e?` onactivate="${e}"`:``}><Label id="${r}_l" text="" hittest="false" /></Button>`}case`progress`:return`<Panel id="${r}" class="${a}" hittest="${o}"><Panel id="${r}_f" hittest="false" /></Panel>`;case`shape`:return`<Panel id="${r}" class="${a}" hittest="${o}" />`;case`avatar`:return`<DOTAAvatarImage id="${r}" class="${a}" steamid="local" nocompendiumborder="true" hittest="${o}" />`;case`nickname`:return`<Panel id="${r}" class="${a}" hittest="${o}"><DOTAUserName id="${r}_n" steamid="local" hittest="false" /></Panel>`;case`hero`:return i.view===`model`?`<DOTAScenePanel id="${r}" class="${a}" unit="npc_dota_hero_${i.hero}" particleonly="false" antialias="true" drawbackground="false" allowrotation="${i.rotate}" hittest="${o||i.rotate}" />`:i.view===`movie`?`<DOTAHeroMovie id="${r}" class="${a}" heroname="${i.hero}" heroimagestyle="portrait" hittest="${o}" />`:`<DOTAHeroImage id="${r}" class="${a}" heroname="${i.hero}" heroimagestyle="portrait" scaling="stretch-to-cover-preserve-aspect" hittest="${o}" />`;default:return`<Panel id="${r}" class="${a}" hittest="${o}"><Label id="${r}_t" text="" hittest="false" /></Panel>`}}function Me(e){let t=`#${q(e)}`,n=e.props,r=[Z(t,Te(e))];if(e.type===`clock`&&n.look===`round`){let i=Math.round(Math.min(e.w,e.h)),a=`#${q(e,`face`)}`,o=[`width: ${J(i)};`,`height: ${J(i)};`];r.push(Z(a,[...o,`horizontal-align: center;`,`vertical-align: center;`,`border-radius: 50%;`,...n.panel?Ee.filter(e=>!/border-radius|box-shadow/.test(e)):[`background-color: #0c0f1299;`,`border: 1px solid #ffffff1f;`]])),r.push(Z(`${t} .GSWMark, ${t} .GSWHand`,o));for(let t=0;t<12;t++)r.push(Z(`#${q(e,`m${t}`)}`,[`transform: rotateZ( ${t*30}deg );`]));r.push(Z(`${t} .GSWMarkBar`,[`width: 2px;`,`height: ${J(i*.05)};`,`horizontal-align: center;`,`margin-top: ${J(i*.06)};`,`background-color: #ffffff59;`])),r.push(Z(`${t} .GSWMarkBar.is-major`,[`width: 3px;`,`height: ${J(i*.08)};`,`background-color: ${n.color};`]));let s=(e,n,r,a)=>Z(`${t} .GSWHandBar.is-${e}`,[`width: ${J(n)};`,`height: ${J(i*r)};`,`horizontal-align: center;`,`margin-top: ${J(i*(.5-r))};`,`background-color: ${a};`,`border-radius: ${J(n/2)};`]);r.push(s(`hh`,Math.max(3,i*.03),.26,Oe),s(`mh`,Math.max(2,i*.02),.38,Oe),s(`sh`,Math.max(1,i*.008),.42,n.color)),r.push(Z(`#${q(e,`pin`)}`,[`width: ${J(i*.06)};`,`height: ${J(i*.06)};`,`horizontal-align: center;`,`vertical-align: center;`,`border-radius: 50%;`,`background-color: ${n.color};`])),n.date&&r.push(Z(`#${q(e,`date`)}`,[`horizontal-align: center;`,`vertical-align: bottom;`,`margin-bottom: ${J(i*.24)};`,`color: ${Y};`,...X(Math.max(8,i*.06),.14),`white-space: nowrap;`]))}else if(e.type===`clock`){let i=5+(n.seconds?1.5:0)+(n.format===`12`?1.2:0),a=Math.max(10,Math.min(e.h*(n.date?.56:.74),e.w/(i*.6))),o=Math.round(a),s=Math.round(a*.42),c=Math.round(Math.max(9,a*.2));r.push(Z(t,[`overflow: noclip;`])),n.panel&&r.push(Z(t,Ee),Z(`#${q(e,`edge`)}`,De(n.color))),r.push(Z(`#${q(e,`box`)}`,[`width: 100%;`,`flow-children: down;`,`vertical-align: center;`,`padding: 0px 14px;`])),r.push(Z(`#${q(e,`row`)}, #${q(e,`dates`)}`,[`flow-children: right;`,`horizontal-align: ${n.align};`])),r.push(Z(`${t} Label`,[`white-space: nowrap;`,...n.panel?[]:[ke]])),r.push(Z(`#${q(e,`time`)}`,[`color: ${n.color};`,`font-size: ${J(o)};`,`font-weight: light;`,`letter-spacing: 1px;`])),n.seconds&&r.push(Z(`#${q(e,`sec`)}`,[`color: ${n.color};`,`opacity: 0.5;`,`font-size: ${J(s)};`,`font-weight: light;`,`vertical-align: bottom;`,`margin-bottom: ${J(o*.13)};`,`margin-left: 2px;`])),n.format===`12`&&r.push(Z(`#${q(e,`ampm`)}`,[`color: ${Y};`,...X(Math.max(9,a*.24),.1),`vertical-align: bottom;`,`margin-bottom: ${J(o*.17)};`,`margin-left: ${J(a*.12)};`])),n.date&&(r.push(Z(`#${q(e,`dates`)}`,[`margin-top: ${J(Math.max(2,a*.06))};`])),r.push(Z(`#${q(e,`day`)}`,[`color: ${n.color};`,...X(c)])),r.push(Z(`#${q(e,`date`)}`,[`color: ${Y};`,...X(c)])),r.push(Z(`#${q(e,`dot`)}`,[`width: 3px;`,`height: 3px;`,`border-radius: 50%;`,`background-color: ${Y};`,`vertical-align: center;`,`margin: 0px ${J(c*.6)};`])))}else if(e.type===`timer`&&n.look===`line`){let i=Math.max(10,Math.min(e.h*.36,e.w/11)),a=Math.max(9,i*.3);r.push(Z(t,[`overflow: noclip;`])),n.panel&&r.push(Z(t,Ee),Z(`#${q(e,`edge`)}`,De(n.color))),r.push(Z(`#${q(e,`box`)}`,[`width: 100%;`,`flow-children: down;`,`vertical-align: center;`,`padding: 0px 14px;`])),r.push(Z(`${t} Label`,[`horizontal-align: center;`,`text-align: center;`,`white-space: nowrap;`,...n.panel?[]:[ke]])),n.title&&r.push(Z(`#${q(e,`title`)}`,[`color: ${Y};`,...X(a),`margin-bottom: ${J(i*.2)};`])),r.push(Z(`#${q(e,`time`)}`,[`color: ${n.color};`,`font-size: ${J(i)};`,`font-weight: semi-bold;`,`letter-spacing: 1px;`]))}else if(e.type===`timer`){let i=Math.round(Math.max(10,Math.min(e.h*(n.title?.38:.46),e.w/8.4))),a=Math.round(Math.max(8,i*.26)),o=Math.round(Math.max(9,i*.3));r.push(Z(t,[`overflow: noclip;`])),n.panel&&r.push(Z(t,Ee),Z(`#${q(e,`edge`)}`,De(n.color))),r.push(Z(`#${q(e,`box`)}`,[`width: 100%;`,`flow-children: down;`,`vertical-align: center;`,`padding: 0px 14px;`])),r.push(Z(`${t} Label`,[`horizontal-align: center;`,`text-align: center;`,`white-space: nowrap;`,...n.panel?[]:[ke]])),n.title&&r.push(Z(`#${q(e,`title`)}`,[`color: ${Y};`,...X(o),`margin-bottom: ${J(i*.22)};`])),r.push(Z(`#${q(e,`segs`)}`,[`flow-children: right;`,`horizontal-align: center;`])),r.push(Z(`${t} .GSWSeg`,[`flow-children: down;`,`margin: 0px ${J(i*.32)};`])),r.push(Z(`${t} .GSWNum`,[`color: ${Oe};`,`font-size: ${J(i)};`,`font-weight: semi-bold;`,`letter-spacing: 1px;`])),r.push(Z(`#${q(e,`dn`)}`,[`color: ${n.color};`])),r.push(Z(`${t} .GSWUnit`,[`color: ${Y};`,...X(a,.18),`margin-top: 2px;`])),r.push(Z(`${t} .GSWSep`,[`width: 1px;`,`height: ${J(i*.8)};`,`background-color: #ffffff1f;`,`margin-top: ${J(i*.22)};`])),r.push(Z(`#${q(e,`done`)}`,[`visibility: collapse;`,`color: ${n.color};`,...X(Math.max(10,i*.5),.12)])),r.push(Z(`${t}.GSWDone #${q(e,`segs`)}`,[`visibility: collapse;`]),Z(`${t}.GSWDone #${q(e,`done`)}`,[`visibility: visible;`]))}else if(e.type===`text`)r.push(Z(`#${q(e,`text`)}`,[`width: 100%;`,`font-size: ${J(n.size)};`,`color: ${n.color};`,`font-weight: ${n.weight};`,`text-align: ${n.align};`,...n.shadow?[`text-shadow: 0px 1px 6px 2.0 #000000cc;`]:[],...n.upper?[`text-transform: uppercase;`,`letter-spacing: 2px;`]:[]]));else if(e.type===`shortcut`){let i=Math.max(10,Math.min(e.h*.34,24)),a=Math.round(Math.max(6,i*.42)),o=`#111418`,s=n.style===`accent`?o:n.style===`panel`?Oe:n.color,c=n.style===`accent`?`${o}b3`:n.style===`panel`?`#ffffff8c`:n.color,l=n.style===`accent`?[`background-color: ${n.color};`,`border-top: 1px solid #ffffff59;`,`border-radius: 4px;`]:n.style===`panel`?[`background-color: gradient( linear, 0% 0%, 0% 100%, from( #232930 ), to( #161a1f ) );`,`border: 1px solid #ffffff14;`,`border-top: 1px solid #ffffff26;`,`border-radius: 4px;`,`box-shadow: #00000080 0px 6px 18px 0px;`]:[];r.push(Z(t,[...l,`transition-property: brightness, pre-transform-scale2d, background-color;`,`transition-duration: 0.12s;`])),r.push(Z(`${t}:hover`,n.style===`panel`?[`background-color: gradient( linear, 0% 0%, 0% 100%, from( #2d343d ), to( #1c2127 ) );`]:[`brightness: 1.15;`]),Z(`${t}:active`,[`pre-transform-scale2d: 0.98;`])),n.style===`panel`&&r.push(Z(`#${q(e,`bar`)}`,[`width: 3px;`,`height: 100%;`,`background-color: ${n.color};`,`border-radius: 4px 0px 0px 4px;`]));let u=n.style===`plain`?2:Math.round(Math.max(10,i*.9));r.push(Z(`#${q(e,`label`)}`,[`horizontal-align: left;`,`vertical-align: center;`,`white-space: nowrap;`,`text-overflow: ellipsis;`,`margin-left: ${J(u)};`,`max-width: ${J(e.w-u-a*2-i*1.4)};`,`font-size: ${J(i)};`,`color: ${s};`,...X(i,.14).slice(1),...n.style===`plain`?[ke]:[]]));let d=Math.max(8,i*.8),f=Math.round(a*1.3);r.push(Z(`#${q(e,`arrow`)}`,[`width: ${J(a)};`,`height: ${J(a)};`,`border-top: 2px solid ${c};`,`border-right: 2px solid ${c};`,`horizontal-align: right;`,`vertical-align: center;`,`margin-right: ${J(d)};`,`transform: rotateZ( ${n.action===`link`?0:45}deg );`,`transition-property: transform;`,`transition-duration: 0.15s;`])),r.push(Z(`${t}:hover #${q(e,`arrow`)}`,[`transform: translateX( 3px ) rotateZ( ${n.action===`link`?0:45}deg );`])),n.action===`link`&&(r.push(Z(`#${q(e,`shaft`)}`,[`width: ${J(f)};`,`height: 2px;`,`background-color: ${c};`,`horizontal-align: right;`,`vertical-align: center;`,`margin-right: ${J(d+a/2-f/2)};`,`transform: rotateZ( -45deg );`,`transition-property: transform;`,`transition-duration: 0.15s;`])),r.push(Z(`${t}:hover #${q(e,`shaft`)}`,[`transform: translateX( 3px ) rotateZ( -45deg );`])))}else if((e.type===`image`||e.type===`video`)&&n.radius)r.push(Z(t,[`border-radius: ${J(n.radius)};`]));else if(e.type===`custom`){let i=n.design,a=e.w/i.size[0];(i.background||i.radius)&&r.push(Z(t,[...i.background?[`background-color: ${i.background};`]:[],...i.radius?[`border-radius: ${J(i.radius*a)};`]:[]]));for(let t of i.blocks)r.push(Pe(e,t,a))}return r.join(`
`)}var Ne=(e,t)=>[`font-size: ${J(e.size*t)};`,`color: ${e.color};`,`font-weight: ${e.weight||`bold`};`,`text-align: ${e.align||`left`};`];function Pe(e,t,n){let r=`#${q(e,t.id)}`,i=t.props,a=[`x: ${J(t.x*n)};`,`y: ${J(t.y*n)};`,`width: ${J(t.w*n)};`,`height: ${J(t.h*n)};`,...t.opacity<100?[`opacity: ${(t.opacity/100).toFixed(2)};`]:[]],o=[];if(t.type===`image`||t.type===`video`)i.radius&&a.push(`border-radius: ${J(i.radius*n)};`);else if(t.type===`text`||t.type===`clock`||t.type===`timer`)a.push(`overflow: noclip;`),o.push(Z(`${r}_t`,[`width: 100%;`,`vertical-align: center;`,...Ne(i,n),`line-height: ${J(i.size*n*1.15)};`,...t.type===`text`?[...i.shadow?[`text-shadow: 0px 1px 6px 2.0 #000000cc;`]:[],...i.upper?[`text-transform: uppercase;`]:[],...i.spacing?[`letter-spacing: ${J(i.spacing*n)};`]:[]]:[]]));else if(t.type===`button`)a.push(`background-color: ${i.fill};`,...i.radius?[`border-radius: ${J(i.radius*n)};`]:[]),o.push(Z(`${r}_l`,[`horizontal-align: ${i.align};`,`vertical-align: center;`,`white-space: nowrap;`,...i.align===`center`?[]:[`margin-${i.align}: ${J(i.size*n*.9)};`],`font-size: ${J(i.size*n)};`,`color: ${i.color};`,`font-weight: bold;`,...i.upper?[`text-transform: uppercase;`,`letter-spacing: 2px;`]:[]])),i.sound&&o.push(Z(`${r}:active`,[`sound: "${qe[i.sound].sound}";`])),i.hoverSound&&o.push(Z(`${r}:hover`,[`sound: "${Je}";`]));else if(t.type===`avatar`){let e=i.radius?[`border-radius: ${J(i.radius*n)};`]:[];a.push(...e,...i.border&&i.borderWidth?[`border: ${J(i.borderWidth*n)} solid ${i.border};`]:[]),e.length&&o.push(Z(`${r} #AvatarImage`,e))}else if(t.type===`nickname`)a.push(`overflow: clip;`),o.push(Z(`${r}_n`,[`width: 100%;`,`vertical-align: center;`])),o.push(Z(`${r}_n Label`,[`white-space: nowrap;`,`text-overflow: clip;`,...Ne(i,n),`line-height: ${J(i.size*n*1.15)};`,...i.shadow?[`text-shadow: 0px 1px 6px 2.0 #000000cc;`]:[],...i.upper?[`text-transform: uppercase;`]:[]]));else if(t.type===`shape`){let e={down:`0% 100%`,right:`100% 0%`,diagonal:`100% 100%`}[i.direction];a.push(i.fill2?`background-color: gradient( linear, 0% 0%, ${e}, from( ${i.fill} ), to( ${i.fill2} ) );`:`background-color: ${i.fill};`,...i.radius?[`border-radius: ${J(i.radius*n)};`]:[],...i.border&&i.borderWidth?[`border: ${J(i.borderWidth*n)} solid ${i.border};`]:[])}else t.type===`progress`&&(a.push(`background-color: ${i.track};`,...i.radius?[`border-radius: ${J(i.radius*n)};`]:[]),o.push(Z(`${r}_f`,[`width: ${i.value}%;`,`height: 100%;`,`background-color: ${i.fill};`,...i.radius?[`border-radius: ${J(i.radius*n)};`]:[]])));return[Z(r,a),...o].join(`
`)}var Fe=`@keyframes 'GSWAppearAnim'
{
	0% { opacity: 0; }
	100% { opacity: 1; }
}

@keyframes 'GSWPulseAnim'
{
	0% { pre-transform-scale2d: 1; brightness: 1; }
	50% { pre-transform-scale2d: 1.04; brightness: 1.2; }
	100% { pre-transform-scale2d: 1; brightness: 1; }
}

@keyframes 'GSWSlideAnim'
{
	0% { opacity: 0; transform: translateX( -24px ); }
	100% { opacity: 1; transform: translateX( 0px ); }
}

${Z(`.GSWAnimAppear`,[`animation-name: GSWAppearAnim;`,`animation-duration: 0.4s;`,`animation-timing-function: ease-out;`,`animation-iteration-count: 1;`])}
${Z(`.GSWAnimPulse`,[`animation-name: GSWPulseAnim;`,`animation-duration: 1.6s;`,`animation-timing-function: ease-in-out;`,`animation-iteration-count: infinite;`])}
${Z(`.GSWAnimSlide`,[`animation-name: GSWSlideAnim;`,`animation-duration: 0.5s;`,`animation-timing-function: ease-out;`,`animation-iteration-count: 1;`])}
${Z(`.GSWHover`,[`transition-property: brightness, pre-transform-scale2d;`,`transition-duration: 0.12s;`])}
${Z(`.GSWHover:hover`,[`brightness: 1.25;`,`pre-transform-scale2d: 1.03;`])}
${Z(`.GSWButton:active`,[`pre-transform-scale2d: 0.97;`])}`;function Ie(e){return e.flatMap(e=>{let t=e.props;return e.type===`clock`?[{id:q(e),type:`clock`,format:t.format,seconds:t.seconds,date:t.date,look:t.look}]:e.type===`timer`?[{id:q(e),type:`timer`,title:t.title,until:t.until,look:t.look}]:e.type===`text`?[{id:q(e),type:`text`,text:t.text}]:e.type===`shortcut`?[{id:q(e),type:`label`,text:t.label},...t.action===`profile`?[{id:q(e),type:`profile`}]:[]]:e.type===`custom`?t.design.blocks.flatMap(t=>{let n=q(e,t.id),r=t.props,i=t.tip?[{id:n,type:`tip`,text:t.tip}]:[];return t.type===`text`?[{id:`${n}_t`,type:`btext`,text:r.text},...i]:t.type===`button`?[{id:`${n}_l`,type:`btext`,text:r.label},...r.action===`profile`?[{id:n,type:`profile`}]:[],...i]:t.type===`clock`?[{id:`${n}_t`,type:`bclock`,format:r.format,seconds:r.seconds},...i]:t.type===`timer`?[{id:`${n}_t`,type:`btimer`,until:r.until},...i]:i}):[]})}var Le=e=>JSON.stringify(e).replace(/[\u007f-\uffff]/g,e=>`\\u${e.charCodeAt(0).toString(16).padStart(4,`0`)}`),Re=`(function ()
{
	var root = $.GetContextPanel(), top = root, found = {};
	while ( top.GetParent() ) top = top.GetParent();
	var NAMES = {
		ru: { days: [ '\\u0432\\u043e\\u0441\\u043a\\u0440\\u0435\\u0441\\u0435\\u043d\\u044c\\u0435', '\\u043f\\u043e\\u043d\\u0435\\u0434\\u0435\\u043b\\u044c\\u043d\\u0438\\u043a', '\\u0432\\u0442\\u043e\\u0440\\u043d\\u0438\\u043a', '\\u0441\\u0440\\u0435\\u0434\\u0430', '\\u0447\\u0435\\u0442\\u0432\\u0435\\u0440\\u0433', '\\u043f\\u044f\\u0442\\u043d\\u0438\\u0446\\u0430', '\\u0441\\u0443\\u0431\\u0431\\u043e\\u0442\\u0430' ],
			months: [ '\\u044f\\u043d\\u0432\\u0430\\u0440\\u044f', '\\u0444\\u0435\\u0432\\u0440\\u0430\\u043b\\u044f', '\\u043c\\u0430\\u0440\\u0442\\u0430', '\\u0430\\u043f\\u0440\\u0435\\u043b\\u044f', '\\u043c\\u0430\\u044f', '\\u0438\\u044e\\u043d\\u044f', '\\u0438\\u044e\\u043b\\u044f', '\\u0430\\u0432\\u0433\\u0443\\u0441\\u0442\\u0430', '\\u0441\\u0435\\u043d\\u0442\\u044f\\u0431\\u0440\\u044f', '\\u043e\\u043a\\u0442\\u044f\\u0431\\u0440\\u044f', '\\u043d\\u043e\\u044f\\u0431\\u0440\\u044f', '\\u0434\\u0435\\u043a\\u0430\\u0431\\u0440\\u044f' ],
			day: '\\u0434', done: '\\u0423\\u0436\\u0435 \\u043d\\u0430\\u0447\\u0430\\u043b\\u043e\\u0441\\u044c',
			units: [ '\\u0434\\u043d', '\\u0447', '\\u043c\\u0438\\u043d', '\\u0441\\u0435\\u043a' ] },
		en: { days: [ 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday' ],
			months: [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' ],
			day: 'd', done: 'Started', units: [ 'days', 'hrs', 'min', 'sec' ] }
	};
	var words = NAMES[ GSW_DATA.lang ] || NAMES.ru;
	function find( id )
	{
		var panel = found[ id ];
		if ( panel && panel.IsValid() ) return panel;
		panel = root.FindChildTraverse( id ) || top.FindChildTraverse( id );
		if ( panel ) found[ id ] = panel;
		return panel;
	}
	function set( id, text ) { var label = find( id ); if ( label && label.text !== text ) label.text = text; }
	function pad( n ) { return ( n < 10 ? '0' : '' ) + n; }
	function clockText( item, now )
	{
		var h = now.getHours(), tail = '';
		if ( item.format === '12' ) { tail = h < 12 ? ' AM' : ' PM'; h = h % 12 || 12; }
		return ( item.format === '12' ? h : pad( h ) ) + ':' + pad( now.getMinutes() ) + ( item.seconds ? ':' + pad( now.getSeconds() ) : '' ) + tail;
	}
	function timerText( item, now )
	{
		var parts = item.until.split( /[-T:]/ ), end = new Date( +parts[0], +parts[1] - 1, +parts[2], +parts[3], +parts[4] );
		var left = Math.floor( ( end.getTime() - now.getTime() ) / 1000 );
		if ( !item.until || isNaN( left ) ) return '--:--:--';
		if ( left <= 0 ) return words.done;
		var d = Math.floor( left / 86400 ), rest = left % 86400;
		return ( d ? d + words.day + ' ' : '' ) + pad( Math.floor( rest / 3600 ) ) + ':' + pad( Math.floor( rest % 3600 / 60 ) ) + ':' + pad( rest % 60 );
	}
	// A ready clock: the hours and minutes, the seconds and AM/PM apart, the weekday and the date apart.
	function turn( id, degrees ) { var panel = find( id ); if ( panel ) panel.style.transform = 'rotateZ( ' + degrees + 'deg )'; }
	function clock( item, now )
	{
		if ( item.look === 'round' )
		{
			var sec = now.getSeconds(), min = now.getMinutes() + sec / 60;
			turn( item.id + '_hh', ( now.getHours() % 12 + min / 60 ) * 30 );
			turn( item.id + '_mh', min * 6 );
			if ( item.seconds ) turn( item.id + '_sh', sec * 6 );
			if ( item.date ) set( item.id + '_date', GSW_DATA.lang === 'en' ? words.months[ now.getMonth() ].slice( 0, 3 ) + ' ' + now.getDate() : now.getDate() + ' ' + words.months[ now.getMonth() ] );
			return;
		}
		var h = now.getHours(), half = '';
		if ( item.format === '12' ) { half = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; }
		set( item.id + '_time', ( item.format === '12' ? h : pad( h ) ) + ':' + pad( now.getMinutes() ) );
		if ( item.seconds ) set( item.id + '_sec', ':' + pad( now.getSeconds() ) );
		if ( half ) set( item.id + '_ampm', half );
		if ( !item.date ) return;
		set( item.id + '_day', words.days[ now.getDay() ] );
		set( item.id + '_date', GSW_DATA.lang === 'en' ? words.months[ now.getMonth() ] + ' ' + now.getDate() : now.getDate() + ' ' + words.months[ now.getMonth() ] );
	}
	// A ready timer: four cells (days, hours, minutes, seconds); once the date has come, the class GSWDone shows words.done.
	var UNITS = [ 'd', 'h', 'm', 's' ];
	function timer( item, now )
	{
		set( item.id + '_title', item.title );
		if ( item.look === 'line' ) { set( item.id + '_time', timerText( item, now ) ); return; }
		set( item.id + '_done', words.done );
		var parts = item.until.split( /[-T:]/ ), end = new Date( +parts[0], +parts[1] - 1, +parts[2], +parts[3], +parts[4] );
		var left = Math.floor( ( end.getTime() - now.getTime() ) / 1000 ), known = !!item.until && !isNaN( left );
		var box = find( item.id );
		if ( box ) box.SetHasClass( 'GSWDone', known && left <= 0 );
		left = Math.max( 0, left );
		var values = known ? [ String( Math.floor( left / 86400 ) ), pad( Math.floor( left % 86400 / 3600 ) ), pad( Math.floor( left % 3600 / 60 ) ), pad( left % 60 ) ] : [ '-', '--', '--', '--' ];
		for ( var u = 0; u < 4; u++ ) { set( item.id + '_' + UNITS[ u ] + 'n', values[ u ] ); set( item.id + '_' + UNITS[ u ] + 'c', words.units[ u ] ); }
	}
	// The words and the tooltips, once each: false while the panel is not there.
	function settle( item )
	{
		var panel = find( item.type === 'text' ? item.id + '_text' : item.type === 'label' ? item.id + '_label' : item.id );
		if ( !panel ) return false;
		if ( item.type === 'profile' ) { panel.SetPanelEvent( 'onactivate', profile ); return true; }
		if ( item.type !== 'tip' ) { panel.text = item.text; return true; }
		panel.SetPanelEvent( 'onmouseover', function () { $.DispatchEvent( 'UIShowTextTooltip', panel, item.text ); } );
		panel.SetPanelEvent( 'onmouseout', function () { $.DispatchEvent( 'UIHideTextTooltip', panel ); } );
		return true;
	}
	// The profile button: Valve's calls with the account an avatar of the local user knows (test 9, 2026-11-02, the way P6).
	function profile()
	{
		var avatar = find( 'GSWAccount' ), account = avatar ? avatar.accountid : 0;
		$.DispatchEvent( 'DOTAShowShowcasePage', account );
		$.Schedule( 0.5, function () { $.DispatchEvent( 'DOTAShowProfilePage', account ); } );
	}
	var waiting = [];
	for ( var i = 0; i < GSW_DATA.items.length; i++ )
	{
		var kind = GSW_DATA.items[ i ].type;
		if ( kind === 'text' || kind === 'label' || kind === 'btext' || kind === 'tip' || kind === 'profile' ) waiting.push( GSW_DATA.items[ i ] );
	}
	function tick()
	{
		if ( waiting.length )
		{
			var left = [];
			for ( var w = 0; w < waiting.length; w++ ) if ( !settle( waiting[ w ] ) ) left.push( waiting[ w ] );
			waiting = left;
		}
		var now = new Date();
		for ( var i = 0; i < GSW_DATA.items.length; i++ )
		{
			var item = GSW_DATA.items[ i ];
			if ( item.type === 'clock' ) clock( item, now );
			else if ( item.type === 'timer' ) timer( item, now );
			else if ( item.type === 'bclock' ) set( item.id, clockText( item, now ) );
			else if ( item.type === 'btimer' ) set( item.id, timerText( item, now ) );
		}
		$.Schedule( 1, tick );
	}
	tick();
})();
`,ze=`// GridStudio (gridstudio.me): the texts, clocks, timers and tooltips of the main menu's widgets.
var GSW_DATA = `,Be=e=>`${ze}${Le(e)};\n${Re}`,Ve=e=>re(xe,e);function He(e,{media:t={},lang:n=`ru`}={}){let r=me(e).filter(e=>!e.hidden&&e.scene===`menu`&&(e.type!==`image`&&e.type!==`video`||t[`${e.type}:${e.props.media}`]));if(!r.length)return null;let i=r.map(e=>`\t\t\t${Ae(e,t)}`).join(`
`),a=r.some(e=>e.type===`custom`&&e.props.design.blocks.some(e=>e.anim!==`none`||e.hover||e.type===`button`)),o=r.some(e=>e.type===`video`||e.type===`custom`&&e.props.design.blocks.some(e=>e.type===`video`)),s=`/* GridStudio: the main menu's widgets. */\n${Z(`#GridStudioWidgets`,[`width: 100%;`,`height: 100%;`])}\n${Z(`.GSW`,[`overflow: clip;`])}\n${o?`${Z(`.LowVisualQuality #GridStudioWidgets MoviePanel`,[`visibility: visible;`])}\n`:``}${a?`${Fe}\n`:``}${r.map(Me).join(`
`)}`,c=Ie(r),l=r.some(e=>e.type===`lastMatch`&&e.props.look!==`dota`),u=c.some(e=>e.type===`profile`)?`
			<DOTAAvatarImage id="GSWAccount" accountid="local" hittest="false" />`:``;return{panels:i+u,style:u?`${s}\n${Z(`#GSWAccount`,[`width: 1px;`,`height: 1px;`,`opacity: 0;`])}`:s,script:c.length?Be({lang:n===`en`?`en`:`ru`,items:c}):null,lastMatch:l}}function Ue(e,t){let n=e.replace(/(\n[ \t]*)<\/styles>/,`$1\t<include src="s2r://${ve}" />$1</styles>`);if(n===e)throw Error(`В dashboard_page_home.xml не найден блок <styles>.`);let r=`s2r://${xe.replace(/_c$/,``)}`;t.script&&(n=n.includes(`<scripts>`)?n.replace(/(\n[ \t]*)<\/scripts>/,`$1\t<include src="${r}" />$1<\/scripts>`):n.replace(/(<\/styles>)/,`$1\n\t<scripts>\n\t\t<include src="${r}" />\n\t<\/scripts>`));let i=n.replace(/(<DOTAHomePage\b[^>]*>)/,`$1\n\t\t<Panel id="GridStudioWidgets" hittest="false">\n${t.panels}\n\t\t</Panel>`);if(i===n)throw Error(`В dashboard_page_home.xml не найдена страница DOTAHomePage.`);return i}var We=Object.freeze({blocks:40,side:[16,1920],min:1,name:60,tip:100}),Ge=Object.freeze([`none`,`appear`,`pulse`,`slide`]),Ke=Object.freeze({image:{title:`Картинка`,icon:`image`,size:[160,120],props:{media:``,fit:`cover`,radius:0}},video:{title:`Видео / GIF`,icon:`film`,size:[200,120],props:{media:``,fit:`cover`,radius:0}},text:{title:`Текст`,icon:`font`,size:[220,40],props:{text:`Текст`,size:24,color:`#ffffff`,weight:`bold`,align:`left`,shadow:!0,upper:!1,spacing:0}},button:{title:`Кнопка`,icon:`link`,size:[220,48],props:{label:`Кнопка`,action:`armory`,url:``,fill:`#2a3038`,color:`#ffffff`,radius:4,size:16,upper:!0,align:`center`,sound:``,hoverSound:!1}},shape:{title:`Фигура / градиент`,icon:`rect`,size:[200,120],props:{fill:`#0d0f18`,fill2:``,direction:`down`,radius:0,border:``,borderWidth:0}},progress:{title:`Прогресс-бар`,icon:`gauge`,size:[260,12],props:{value:60,fill:`#e8c66a`,track:`#ffffff1a`,radius:6}},clock:{title:`Часы`,icon:`clock`,size:[200,60],props:{format:`24`,seconds:!1,size:40,color:`#ffffff`,align:`left`,weight:`bold`}},timer:{title:`Таймер до даты`,icon:`timer`,size:[220,48],props:{until:``,size:32,color:`#ffffff`,align:`left`,weight:`bold`}},avatar:{title:`Аватар`,icon:`user`,size:[96,96],props:{radius:48,border:``,borderWidth:0}},nickname:{title:`Ник`,icon:`idCard`,size:[260,40],props:{size:26,color:`#ffffff`,weight:`bold`,align:`left`,shadow:!0,upper:!1}},hero:{title:`Герой`,icon:`heroes`,size:[240,320],props:{hero:`lina`,view:`model`,rotate:!0}}}),qe=Object.freeze({click:{title:`Щелчок кнопки`,sound:`ui_generic_button_click`},menu:{title:`Вкладка меню`,sound:`ui_topmenu_activate`},soft:{title:`Тихий щелчок`,sound:`ui_rollover_micro`},slide:{title:`Выезд окна`,sound:`ui_custom_lobby_dialog_slide`},friends:{title:`Список друзей`,sound:`ui_friends_slide_in`},reward:{title:`Награда`,sound:`HeroBadgeLevelUpReward.ShowReward`},relic:{title:`Реликвия`,sound:`Relic.Received`},card:{title:`Карточка`,sound:`playercard.dust_to_pack`}}),Je=`ui_rollover_micro`,Ye=Object.freeze([...new Set(Object.values(s).map(e=>e.name))].sort()),Xe=Object.freeze([`model`,`movie`,`image`]);Object.freeze(Object.keys(Ke));var Ze=[`left`,`center`,`right`],Qe=[`normal`,`bold`,`black`],Q=(e,t)=>/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(String(e))?String(e).toLowerCase():t;function $e(e,{x:t=0,y:n=0,id:r=null}={}){let i=Ke[e];if(!i)throw Error(`Нет блока ${e}`);return et({id:r||`b${Math.random().toString(36).slice(2,8)}`,type:e,x:t,y:n,w:i.size[0],h:i.size[1],opacity:100,anim:`none`,hover:!1,tip:``,props:{...i.props}},[1920,1023])}function et(e,t){let n=e&&typeof e==`object`?e:{},r=Ke[n.type];if(!r)return null;let[i,a]=t,o=U(W(n.w),We.min,i),s=U(W(n.h),We.min,a),c={...r.props,...n.props&&typeof n.props==`object`?n.props:{}},l={};for(let e of Object.keys(r.props))l[e]=c[e];if((n.type===`image`||n.type===`video`)&&Object.assign(l,{media:/^[a-f0-9]{64}$/.test(String(l.media))?l.media:``,fit:G(l.fit,[`cover`,`contain`],`cover`),radius:U(W(l.radius),0,256)}),n.type===`text`&&Object.assign(l,{text:K(l.text,B.text),size:U(W(l.size),8,160),color:Q(l.color,`#ffffff`),weight:G(l.weight,Qe,`bold`),align:G(l.align,Ze,`left`),shadow:!!l.shadow,upper:!!l.upper,spacing:U(W(l.spacing),0,20)}),n.type===`button`){let e=G(l.action,Object.keys(V),`armory`);Object.assign(l,{label:K(l.label,B.label)||V[e].title,action:e,url:e===`link`?de(l.url):``,fill:Q(l.fill,`#2a3038`),color:Q(l.color,`#ffffff`),radius:U(W(l.radius),0,128),size:U(W(l.size),8,96),upper:!!l.upper,align:G(l.align,Ze,`center`),sound:G(l.sound,Object.keys(qe),``),hoverSound:!!l.hoverSound})}return n.type===`shape`&&Object.assign(l,{fill:Q(l.fill,`#0d0f18`),fill2:l.fill2?Q(l.fill2,``):``,direction:G(l.direction,[`down`,`right`,`diagonal`],`down`),radius:U(W(l.radius),0,512),border:l.border?Q(l.border,``):``,borderWidth:U(W(l.borderWidth),0,16)}),n.type===`progress`&&Object.assign(l,{value:U(W(l.value),0,100),fill:Q(l.fill,`#e8c66a`),track:Q(l.track,`#ffffff1a`),radius:U(W(l.radius),0,64)}),n.type===`clock`&&Object.assign(l,{format:G(l.format,[`24`,`12`],`24`),seconds:!!l.seconds,size:U(W(l.size),8,200),color:Q(l.color,`#ffffff`),align:G(l.align,Ze,`left`),weight:G(l.weight,Qe,`bold`)}),n.type===`timer`&&Object.assign(l,{until:/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(String(l.until))?l.until:``,size:U(W(l.size),8,200),color:Q(l.color,`#ffffff`),align:G(l.align,Ze,`left`),weight:G(l.weight,Qe,`bold`)}),n.type===`avatar`&&Object.assign(l,{radius:U(W(l.radius),0,512),border:l.border?Q(l.border,``):``,borderWidth:U(W(l.borderWidth),0,16)}),n.type===`nickname`&&Object.assign(l,{size:U(W(l.size),8,160),color:Q(l.color,`#ffffff`),weight:G(l.weight,Qe,`bold`),align:G(l.align,Ze,`left`),shadow:!!l.shadow,upper:!!l.upper}),n.type===`hero`&&Object.assign(l,{hero:G(l.hero,Ye,`lina`),view:G(l.view,Xe,`model`),rotate:!!l.rotate}),{id:/^b[a-z0-9]{1,12}$/.test(String(n.id))?n.id:`b${Math.random().toString(36).slice(2,8)}`,type:n.type,x:U(W(n.x),0,i-o),y:U(W(n.y),0,a-s),w:o,h:s,opacity:U(W(n.opacity??100),0,100),anim:G(n.anim,Ge,`none`),hover:!!n.hover,tip:K(n.tip,We.tip),props:l}}function tt(e){let t=e&&typeof e==`object`?e:{},[n,r]=We.side,i=Array.isArray(t.size)?t.size:[330,484],a=[U(W(i[0]),n,r),U(W(i[1]),n,z.height-z.top)],o=[],s=new Set;for(let e of Array.isArray(t.blocks)?t.blocks:[]){let t=et(e,a);if(t){for(;s.has(t.id);)t.id=`b${Math.random().toString(36).slice(2,8)}`;if(s.add(t.id),o.push(t),o.length>=We.blocks)break}}return{name:K(t.name,We.name)||`Мой виджет`,size:a,background:t.background?Q(t.background,``):``,radius:U(W(t.radius),0,128),blocks:o}}var nt=e=>[...new Set(tt(e).blocks.filter(e=>(e.type===`image`||e.type===`video`)&&e.props.media).map(e=>e.props.media))],rt=`panorama/scripts/gridstudio_meta.vjs_c`,it=`panorama/scripts/hud/dota_hud_pregame.vts_c`,at=Object.freeze([`heroes`,`pick`]),ot=Object.freeze([`https://gridstudio.me`,`https://dev.gridstudio.me`]),st=e=>ot.includes(e)?e:ot[0],ct=Object.freeze([`ru`,`en`]),lt=Object.freeze([`#e8c66a`,`#ff8a4c`,`#ff5d73`,`#c38bff`,`#5aa9ff`,`#36d1c4`,`#7fdc8a`,`#dfe6ee`]),ut=Object.freeze({"#e8c66a":`Золото`,"#ff8a4c":`Пламя`,"#ff5d73":`Рубин`,"#c38bff":`Аметист`,"#5aa9ff":`Сапфир`,"#36d1c4":`Бирюза`,"#7fdc8a":`Изумруд`,"#dfe6ee":`Серебро`}),dt=Object.freeze([`left`,`right`]),ft=Object.freeze({heroes:!0,pick:!0,bracket:`all`,accent:lt[0],side:`left`,top:8,lang:`ru`});function pt(e){if(!e||typeof e!=`object`)return null;let n=e.heroes===!0,r=e.pick===!0;if(!n&&!r)return null;let i=ft;return{heroes:n,pick:r,bracket:Object.hasOwn(t,e.bracket)?e.bracket:i.bracket,accent:lt.includes(e.accent)?e.accent:i.accent,side:dt.includes(e.side)?e.side:i.side,top:Number.isInteger(e.top)&&e.top>=0&&e.top<=100?e.top:i.top,lang:ct.includes(e.lang)?e.lang:i.lang}}Object.freeze([`wins`,`pick`]);var mt={ru:{tab:`МЕТА`,tabTip:`Мета героев — топ и сборки. Вкладку можно перетащить`,title:`Мета`,roles:[`Керри`,`Мид`,`Оффлейн`,`Подд. 4`,`Подд. 5`],positions:[...n],error:`Нет связи с GridStudio`,retry:`Ещё раз`,empty:`Нет данных`,hero:`Герой`,pick:`Пикрейт`,wins:`Винрейт`,back:`К списку`,stratz:`Открыть на STRATZ`,items:`Предметы`,skills:`Прокачка`,start:`Старт`,boots:`Обувь`,early:`Ранние`,mid:`Середина`,late:`Поздние`,earlyNote:`0–15 мин`,midNote:`15–35 мин`,lateNote:`35+ мин`,talents:`Таланты`,skillsNote:`частый порядок сильных игроков`,week:`Неделя с`,ranks:{...e},settings:`Настройки`,accent:`Акцент`,place:`Вкладка`,placeHint:`Нажми на экран выше, где ей быть, — или перетащи саму вкладку мышью.`,left:`Слева`,right:`Справа`,language:`Язык`,reset:`Как в файле с сайта`,saved:`Сохраняется на этом компьютере`},en:{tab:`META`,tabTip:`Hero meta — top heroes and builds. The tab can be dragged`,title:`Meta`,roles:[`Carry`,`Mid`,`Offlane`,`Soft sup.`,`Hard sup.`],positions:[`Carry`,`Mid`,`Offlane`,`Soft support`,`Hard support`],error:`No connection to GridStudio`,retry:`Retry`,empty:`No data`,hero:`Hero`,pick:`Pick rate`,wins:`Win rate`,back:`Back`,stratz:`Open on STRATZ`,items:`Items`,skills:`Skills`,start:`Starting`,boots:`Boots`,early:`Early`,mid:`Mid game`,late:`Late`,earlyNote:`0–15 min`,midNote:`15–35 min`,lateNote:`35+ min`,talents:`Talents`,skillsNote:`most common order of strong players`,week:`Week of`,ranks:{herald_guardian:`Herald–Guardian`,crusader_archon:`Crusader–Archon`,legend_ancient:`Legend–Ancient`,divine_immortal:`Divine–Immortal`,all:`All ranks`},settings:`Settings`,accent:`Accent`,place:`Tab`,placeHint:`Click the screen above where it should be — or drag the tab itself.`,left:`Left`,right:`Right`,language:`Language`,reset:`As in the file from the site`,saved:`Kept on this computer`}},ht={heroes:{min:40,max:820,wMin:16,wMax:200,lead:56},pick:{min:140,max:860,wMin:112,wMax:320,lead:70}},gt=`panorama/images/gridstudio/stratz.vsvg_c`,_t=e=>JSON.stringify(e).replace(/[\u007f-\uffff]/g,e=>`\\u${e.charCodeAt(0).toString(16).padStart(4,`0`)}`),vt=String.raw`(function ()
{
	var ctx = $.GetContextPanel();
	if ( !ctx || ctx.FindChildTraverse( 'GSMetaTab' ) ) return;
	// The pick screen goes on to the versus screen and the map's loading: Valve's classes on the screen (as Valve's script
	// sets them; the same test as in test 14, which showed the tab in game). Started while they are on, the widget makes
	// nothing. (Not the game's state: a first fix asked Game.GetState() and showed no tab at the pick in game.) In a
	// reconnected match the pick screen is hidden: the tab there is never seen, and no web panel comes without the window.
	var AWAY = [ 'StrategyVersusTransition', 'VersusVisible', 'VersusOutro', 'MapLoading', 'MapLoadingOutro' ];
	function pickOver() { return AWAY.some( function ( name ) { return ctx.BHasClass( name ); } ); }
	if ( C.where === 'pick' && pickOver() ) { $.Msg( 'GridStudio meta: the pick is over, nothing made' ); return; }
	$.Msg( 'GridStudio meta: ' + C.where );
	var over = false;
	// A file made without the site (d2pfx's): the game's own language.
	if ( C.lang === 'auto' ) { var game = ''; try { game = $.Language(); } catch ( e ) {} C.lang = /^(russian|ukrainian|belarusian)/.test( game ) ? 'ru' : 'en'; }
	var shared = {};
	try { var all = GameUI.CustomUIConfig(); shared = all.gridstudioMeta || ( all.gridstudioMeta = {} ); } catch ( e ) {}
	shared.builds = shared.builds || {};
	if ( shared.position === undefined ) shared.position = 0;
	var WHITE = '#eef2f6', INK = '#c3ccd6', MUTED = '#7c8796', DIM = '#4d5662', UP = '#86d98f';
	var TITLE = 'Reaver, Radiance', NUM = 'RadianceM, Radiance';
	var ROLE = [ 'safelaneicon', 'midlaneicon', 'offlaneicon', 'softsupporticon', 'hardsupporticon' ];
	var LEVELS = [ 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 25 ];
	var HOUR = 3600000, range = C.place;
	// The settings in force: the file's, then the user's own from the cookie (while the file is the same).
	var P = { accent: C.accent, side: C.side, top: C.top, lang: C.lang, sort: 'wins' };
	function adopt( prefs ) { if ( prefs && prefs.sig === C.sig ) { P.accent = prefs.accent; P.side = prefs.side; P.top = prefs.top; P.lang = prefs.lang; P.sort = prefs.sort; } }
	adopt( shared.prefs );
	if ( shared.lang && C.texts[ shared.lang ] ) P.lang = shared.lang;
	if ( shared.sort ) P.sort = shared.sort;
	function T() { return C.texts[ P.lang ]; }
	var ACCENT, ACCENT_DEEP, ON_ACCENT, RIGHT, DIR;
	function rgb( c ) { var n = parseInt( c.slice( 1 ), 16 ); return [ ( n >> 16 ) & 255, ( n >> 8 ) & 255, n & 255 ]; }
	function shade( c, k ) { return '#' + rgb( c ).map( function ( x ) { var s = Math.round( x * k ).toString( 16 ); return s.length < 2 ? '0' + s : s; } ).join( '' ); }
	function paint()
	{
		ACCENT = P.accent; ACCENT_DEEP = shade( ACCENT, 0.66 ); RIGHT = P.side === 'right'; DIR = RIGHT ? 1 : -1;
		var v = rgb( ACCENT );
		ON_ACCENT = 0.299 * v[ 0 ] + 0.587 * v[ 1 ] + 0.114 * v[ 2 ] > 150 ? '#15120a' : '#ffffff';
	}
	paint();
	function tabTop() { return Math.round( range.min + ( range.max - range.min ) * P.top / 100 ); }

	function css( panel, s ) { for ( var k in s ) panel.style[ k ] = s[ k ]; return panel; }
	function merge( a, b ) { for ( var k in b ) a[ k ] = b[ k ]; return a; }
	function make( type, parent, s, props ) { return css( $.CreatePanel( type, parent, '', props || {} ), s || {} ); }
	function text( parent, value, s ) { var label = make( 'Label', parent, s ); label.text = value; return label; }
	function hover( panel, on, off ) { panel.SetPanelEvent( 'onmouseover', on ); panel.SetPanelEvent( 'onmouseout', off ); }
	function clean( value ) { return String( value || '' ).replace( /[^a-z0-9_]/g, '' ); }
	function heroTitle( name ) { var title = $.Localize( '#npc_dota_hero_' + name ); return title && title.charAt( 0 ) !== '#' ? title : name; }
	function later( seconds, fn ) { $.Schedule( seconds, function () { try { fn(); } catch ( e ) { $.Msg( 'GridStudio meta: ' + e ); } } ); }
	function open( url ) { $.DispatchEvent( 'ExternalBrowserGoToURL', url ); }
	function xy( v ) { return v && v.x !== undefined ? v : { x: v ? v[ 0 ] : 0, y: v ? v[ 1 ] : 0 }; }
	function motion( panel, props, duration, delay )
	{
		return css( panel, { transitionProperty: props, transitionDuration: ( duration || 0.2 ) + 's', transitionTimingFunction: 'ease-out', transitionDelay: ( delay || 0 ) + 's' } );
	}
	// A panel comes in: from 'from' (opacity 0) to 'to', after 'delay'.
	function appear( panel, delay, from, to )
	{
		css( panel, { opacity: '0', transform: from || 'translateX( ' + ( DIR * 12 ) + 'px )' } );
		motion( panel, 'opacity, transform', 0.26, delay || 0 );
		later( 0.03, function () { if ( panel.IsValid() ) css( panel, { opacity: '1', transform: to || 'translateX( 0px )' } ); } );
		return panel;
	}
	function role( parent, position, size, color )
	{
		return make( 'Image', parent, { width: size + 'px', height: size + 'px', washColor: color }, { src: 's2r://panorama/images/rank_tier_icons/handicap/' + ROLE[ position ] + '_psd.vtex', scaling: 'stretch-to-fit-preserve-aspect' } );
	}
	function caption( parent, value, s )
	{
		return text( parent, value, merge( { fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 'bold', color: MUTED }, s || {} ) );
	}
	// Small marks drawn with panels: a chevron pointing right (45), left (-135) or down (135); a cross; a gear's sliders.
	function chevron( parent, color, angle, s )
	{
		var box = make( 'Panel', parent, merge( { width: '14px', height: '14px' }, s || {} ) );
		// The strokes' weight sits 2.5 px from the box's middle the way the corner points (the top and right edges of a
		// 7 px square, turned): moved back by as much, the chevron stands in the middle of its box.
		var a = ( angle - 45 ) * Math.PI / 180, dx = -Math.round( Math.cos( a ) * 25 ) / 10 || 0, dy = -Math.round( Math.sin( a ) * 25 ) / 10 || 0;
		make( 'Panel', box, { width: '7px', height: '7px', horizontalAlign: 'center', verticalAlign: 'center', borderTop: '2px solid ' + color, borderRight: '2px solid ' + color,
			transform: 'translateX( ' + dx + 'px ) translateY( ' + dy + 'px ) rotateZ( ' + angle + 'deg )' } );
		return box;
	}
	function cross( parent, color, size )
	{
		var box = make( 'Panel', parent, { width: size + 'px', height: size + 'px', horizontalAlign: 'center', verticalAlign: 'center' } );
		[ 45, -45 ].forEach( function ( angle ) { make( 'Panel', box, { width: '100%', height: '2px', verticalAlign: 'center', borderRadius: '1px', backgroundColor: color, transform: 'rotateZ( ' + angle + 'deg )' } ); } );
		return box;
	}
	function sliders( parent, color )
	{
		var box = make( 'Panel', parent, { width: '14px', height: '12px', horizontalAlign: 'center', verticalAlign: 'center', flowChildren: 'down' } );
		[ 9, 3, 7 ].forEach( function ( at, i )
		{
			var line = make( 'Panel', box, { width: '100%', height: '2px', marginTop: i ? '3px' : '0px', borderRadius: '1px', backgroundColor: color + '99' } );
			make( 'Panel', line, { width: '4px', height: '4px', marginTop: '-1px', marginLeft: at + 'px', borderRadius: '2px', backgroundColor: color } );
		} );
		return box;
	}
	// A small pill button; 'on' lights it with the accent.
	function pill( parent, value, on, act, s )
	{
		var b = motion( make( 'Button', parent, merge( { height: '24px', padding: '0px 10px', borderRadius: '12px', backgroundColor: on ? ACCENT + '26' : '#ffffff0a',
			border: '1px solid ' + ( on ? ACCENT + '99' : '#ffffff12' ) }, s || {} ) ), 'background-color', 0.15 );
		text( b, value, { verticalAlign: 'center', fontSize: '12px', fontWeight: 'bold', color: on ? WHITE : MUTED } );
		if ( !on ) hover( b, function () { b.style.backgroundColor = '#ffffff16'; }, function () { b.style.backgroundColor = '#ffffff0a'; } );
		b.SetPanelEvent( 'onactivate', act );
		return b;
	}
	function link( parent, value, url, s )
	{
		var b = make( 'Button', parent, merge( { verticalAlign: 'center' }, s || {} ) );
		var label = motion( text( b, value, { fontSize: '11px', color: DIM } ), 'color', 0.15 );
		hover( b, function () { label.style.color = INK; }, function () { label.style.color = DIM; } );
		b.SetPanelEvent( 'onactivate', function () { open( url ); } );
		return b;
	}
	// A sortable column head: the active one in the accent with its arrow; a click orders by it.
	function sortHead( parent, value, key, width, after )
	{
		var on = P.sort === key;
		var b = make( 'Button', parent, { width: width + 'px', height: '100%', flowChildren: 'right' } );
		make( 'Panel', b, { width: 'fill-parent-flow( 1 )' } );
		var label = motion( caption( b, value, { color: on ? ACCENT : MUTED } ), 'color', 0.15 );
		chevron( b, on ? ACCENT : '#00000000', 135, { width: '12px', height: '12px', marginLeft: '2px', marginTop: '-1px' } );
		if ( !on ) hover( b, function () { label.style.color = INK; }, function () { label.style.color = MUTED; } );
		b.SetPanelEvent( 'onactivate', function () { if ( P.sort !== key ) { P.sort = shared.sort = key; save(); after(); } } );
		return b;
	}

	// --- The data: a collapsed web panel asks GridStudio, the answer comes back in the address it lands on.
	var net = null, queue = [], current = null, round = 0;
	function param( url, name )
	{
		var m = new RegExp( '[?&]' + name + '=([^&#]*)' ).exec( url || '' );
		if ( !m ) return null;
		try { return decodeURIComponent( m[ 1 ].replace( /\+/g, ' ' ) ); } catch ( e ) { return null; }
	}
	function netPanel()
	{
		if ( net && net.IsValid() ) return net;
		net = css( $.CreatePanel( 'HTML', ctx, 'GSMetaNet' ), { width: '8px', height: '8px', visibility: 'collapse' } );
		$.RegisterEventHandler( 'HTMLURLChanged', net, function ()
		{
			for ( var i = 0; i < arguments.length; i++ )
			{
				var url = arguments[ i ];
				if ( typeof url === 'string' && url.indexOf( C.api + '/w/ok?' ) === 0 && current && param( url, 'k' ) === current.kind && param( url, 't' ) === String( current.round ) )
					return finish( param( url, 'd' ), param( url, 'e' ) );
			}
		} );
		return net;
	}
	// 2026-11-27 (users: a black screen after the pick, with the meta widget): a web panel kept in the pick screen's HUD
	// lived on through the map's loading and the match. Now it is there only while it is asked: a few seconds after its
	// last answer it goes, and with the pick it goes for good.
	function dropNet() { if ( net && net.IsValid() ) net.DeleteAsync( 0 ); net = null; }
	function ask( kind, query, done ) { if ( over ) return; queue.push( { kind: kind, query: query, done: done } ); next(); }
	function next()
	{
		if ( over ) return;
		if ( !current && !queue.length ) { later( 3, function () { if ( !current && !queue.length ) dropNet(); } ); return; }
		if ( current || !queue.length ) return;
		current = queue.shift();
		current.round = ++round;
		var mine = current.round;
		netPanel().SetURL( C.api + '/w/' + current.kind + '?' + current.query + ( current.query ? '&' : '' ) + 't=' + mine );
		later( 20, function () { if ( current && current.round === mine ) finish( null, 'timeout' ); } );
	}
	function finish( data, error )
	{
		var job = current;
		current = null;
		try { job.done( error || data === null ? null : data ); } catch ( e ) { $.Msg( 'GridStudio meta: ' + e ); }
		next();
	}
	// The user's own settings: read once a game, written on every change ('' = the file's again).
	function readPrefs( data )
	{
		var f = String( data || '' ).split( '.' );
		if ( f.length < 6 ) return null;
		return { accent: '#' + f[ 0 ], side: f[ 1 ], top: parseInt( f[ 2 ], 10 ), lang: f[ 3 ], sort: f[ 4 ], sig: f[ 5 ] };
	}
	function save()
	{
		var value = [ P.accent.slice( 1 ), P.side, P.top, P.lang, P.sort, C.sig ].join( '.' );
		shared.prefs = readPrefs( value );
		ask( 'prefs', 'set=' + value, function () {} );
	}
	function forget()
	{
		shared.prefs = null; shared.lang = null; shared.sort = null;
		P.accent = C.accent; P.side = C.side; P.top = C.top; P.lang = C.lang; P.sort = 'wins';
		ask( 'prefs', 'set=', function () {} );
		paint(); drawTab(); frame();
	}
	function loadMeta( done )
	{
		var kept = shared.meta;
		if ( kept && kept.bracket === C.bracket && kept.size === C.list && Date.now() - kept.at < HOUR ) return done( kept.value );
		ask( 'meta', 'b=' + C.bracket + '&n=' + C.list, function ( data )
		{
			if ( data === null ) return done( null );
			var parts = data.split( '|' ), value = { week: parts[ 0 ], positions: [] };
			for ( var p = 1; p <= 5; p++ )
				value.positions.push( ( parts[ p ] || '' ).split( ',' ).filter( Boolean ).map( function ( one )
				{
					var f = one.split( ':' );
					return { id: parseInt( f[ 0 ], 10 ) || 0, name: clean( f[ 1 ] ), wins: parseFloat( f[ 2 ] ) || 0, pick: ( parseFloat( f[ 3 ] ) || 0 ) * 2 };
				} ).filter( function ( hero ) { return hero.id && hero.name; } ) );
			shared.meta = { bracket: C.bracket, size: C.list, at: Date.now(), value: value };
			done( value );
		} );
	}
	function loadBuild( hero, position, done )
	{
		var key = hero.id + ':' + position + ':' + C.bracket + ':' + P.lang + ':2', kept = shared.builds[ key ];
		if ( kept && Date.now() - kept.at < HOUR ) return done( kept.value );
		ask( 'build', 'v=2&b=' + C.bracket + '&h=' + hero.id + '&p=' + position + '&l=' + P.lang, function ( data )
		{
			if ( data === null ) return done( null );
			var g = data.split( '|' ), value = {};
			[ 'start', 'boots', 'early', 'mid', 'late' ].forEach( function ( name, i )
			{
				value[ name ] = ( g[ i ] || '' ).split( ',' ).filter( Boolean ).map( function ( one )
				{
					var f = one.split( '@' );
					return { name: clean( f[ 0 ] ), pick: parseFloat( f[ 1 ] ) || 0, wins: parseFloat( f[ 2 ] ) || 0 };
				} ).filter( function ( item ) { return item.name; } );
			} );
			value.abilities = ( g[ 5 ] || '' ).split( ',' ).map( clean ).filter( Boolean );
			value.skills = ( g[ 6 ] || '' ).split( ',' ).filter( Boolean ).map( function ( one ) { return one === 't' ? 't' : parseInt( one, 10 ) || 0; } );
			value.talents = ( g[ 7 ] || '' ).split( ',' ).filter( Boolean ).map( function ( one )
			{
				var f = one.split( '~' ), read = function ( s ) { try { return decodeURIComponent( s || '' ); } catch ( e ) { return ''; } };
				return { side: f[ 0 ] === '1' ? 1 : f[ 0 ] === '0' ? 0 : -1, left: read( f[ 1 ] ), right: read( f[ 2 ] ) };
			} );
			shared.builds[ key ] = { at: Date.now(), value: value };
			done( value );
		} );
	}

	// --- The tab at the edge: three bars that rise on hover, the word, a chevron; dragged, it moves along the edge
	// and to the other side past the middle of the screen.
	var tab = null, barPanels = [], arrowOut = null, tabWord = null, REST = [ 9, 16, 12 ], LIFT = [ 16, 10, 18 ];
	var hovering = false, drag = null, dragged = false, watching = false, wasDown = false;
	function drawTab()
	{
		if ( tab && tab.IsValid() ) tab.DeleteAsync( 0 );
		tab = css( $.CreatePanel( 'Button', ctx, 'GSMetaTab' ), { width: '56px', height: '92px', verticalAlign: 'top', marginTop: tabTop() + 'px', flowChildren: 'down',
			boxShadow: '0px 6px 18px #000000a0', opacity: opened ? '0' : '1' } );
		sideTab();
		motion( tab, 'transform, opacity, box-shadow', 0.18 );
		var bars = make( 'Panel', tab, { horizontalAlign: 'center', marginTop: '14px', height: '20px', flowChildren: 'right' } );
		barPanels = REST.map( function ( h, i )
		{
			return motion( make( 'Panel', bars, { width: '5px', height: h + 'px', marginLeft: i ? '3px' : '0px', verticalAlign: 'bottom', borderRadius: '2px',
				backgroundColor: 'gradient( linear, 0% 0%, 0% 100%, from( ' + ACCENT + ' ), to( ' + ACCENT_DEEP + ' ) )' } ), 'height', 0.2, i * 0.04 );
		} );
		tabWord = text( tab, T().tab, { width: '100%', textAlign: 'center', marginTop: '9px', paddingLeft: '1px', fontFamily: TITLE, fontSize: '12px', letterSpacing: '1px', color: WHITE } );
		arrowOut = motion( chevron( tab, ACCENT, RIGHT ? -135 : 45, { horizontalAlign: 'center', marginTop: '6px' } ), 'transform', 0.18 );
		hover( tab, function ()
		{
			hovering = true;
			if ( !drag ) lift( true );
			$.DispatchEvent( 'UIShowTextTooltip', tab, T().tabTip );
			watch();
		}, function ()
		{
			hovering = false;
			if ( !drag ) lift( false );
			$.DispatchEvent( 'UIHideTextTooltip', tab );
		} );
		tab.SetPanelEvent( 'onactivate', function ()
		{
			$.DispatchEvent( 'UIHideTextTooltip', tab );
			if ( dragged ) { dragged = false; return; }
			if ( !opened ) toggle( true );
		} );
	}
	// The side's look: the edge it leans on, its corners, the light along it.
	function sideTab()
	{
		css( tab, { horizontalAlign: RIGHT ? 'right' : 'left', borderRadius: RIGHT ? '10px 0px 0px 10px' : '0px 10px 10px 0px',
			backgroundColor: 'gradient( linear, ' + ( RIGHT ? '100% 0%, 0% 0%' : '0% 0%, 100% 0%' ) + ', from( #0e1217f4 ), to( #1a2029f4 ) )',
			borderLeft: RIGHT ? '0px solid #00000000' : '3px solid ' + ACCENT, borderRight: RIGHT ? '3px solid ' + ACCENT : '0px solid #00000000' } );
	}
	function lift( up )
	{
		css( tab, { transform: 'translateX( ' + ( up ? -DIR * 4 : 0 ) + 'px )', boxShadow: up ? '0px 6px 22px ' + ACCENT + '40' : '0px 6px 18px #000000a0' } );
		( up ? LIFT : REST ).forEach( function ( h, i ) { barPanels[ i ].style.height = h + 'px'; } );
		arrowOut.style.transform = 'translateX( ' + ( up ? -DIR * 3 : 0 ) + 'px )';
	}
	// The mouse, while it is over the tab or drags it (Panorama has no drag of its own for this; the game's cursor).
	function watch()
	{
		if ( watching ) return;
		watching = true;
		var step = function ()
		{
			if ( !tab || !tab.IsValid() ) { watching = false; return; }
			var down = false, c = { x: 0, y: 0 };
			try { down = GameUI.IsMouseDown( 0 ); c = xy( GameUI.GetCursorPosition() ); } catch ( e ) { watching = false; return; }
			var scale = ctx.actualuiscale_y || 1, at = xy( ctx.GetPositionWithinWindow() );
			if ( down && !wasDown && !drag && hovering ) drag = { y: c.y, x: c.x, top: tabTop(), moved: false };
			wasDown = down;
			if ( drag && down )
			{
				var dy = ( c.y - drag.y ) / scale;
				if ( !drag.moved && Math.abs( dy ) + Math.abs( c.x - drag.x ) / scale > 6 ) { drag.moved = true; $.DispatchEvent( 'UIHideTextTooltip', tab ); }
				if ( drag.moved )
				{
					var y = Math.max( range.min, Math.min( range.max, drag.top + dy ) );
					P.top = Math.round( ( y - range.min ) / ( range.max - range.min ) * 100 );
					tab.style.marginTop = Math.round( y ) + 'px';
					var right = c.x > at.x + ctx.actuallayoutwidth / 2;
					if ( right !== RIGHT ) { P.side = right ? 'right' : 'left'; paint(); drawTab(); hovering = true; }
				}
			}
			if ( drag && !down )
			{
				if ( drag.moved ) { dragged = true; save(); later( 0.3, function () { dragged = false; } ); lift( hovering ); }
				drag = null;
			}
			if ( hovering || drag ) $.Schedule( 1 / 60, step ); else { watching = false; wasDown = false; }
		};
		step();
	}

	// --- The window: a light along its top, the head, the stage (the list, a build or the settings), the foot.
	var win = make( 'Panel', ctx, { width: '480px', height: '736px', verticalAlign: 'top', flowChildren: 'down', border: '1px solid #ffffff14', borderRadius: '12px',
		backgroundColor: 'gradient( linear, 0% 0%, 0% 100%, from( #181d25f8 ), to( #0a0d11fa ) )', boxShadow: '0px 22px 56px #000000c8' } );
	win.visible = false;
	motion( win, 'opacity, transform', 0.22 );
	var shown = { view: 'list' }, sub = null, listView = null, buildView = null, setView = null, opened = false;
	function placeWindow()
	{
		css( win, { horizontalAlign: RIGHT ? 'right' : 'left', marginTop: Math.max( range.wMin, Math.min( range.wMax, tabTop() - range.lead ) ) + 'px',
			marginLeft: RIGHT ? '0px' : '14px', marginRight: RIGHT ? '14px' : '0px' } );
	}
	function frame()
	{
		placeWindow();
		win.RemoveAndDeleteChildren();
		if ( tabWord && tabWord.IsValid() ) tabWord.text = T().tab;
		make( 'Panel', win, { width: '100%', height: '2px', backgroundColor: 'gradient( linear, 0% 0%, 100% 0%, from( ' + ACCENT + '00 ), color-stop( 0.3, ' + ACCENT + 'cc ), color-stop( 0.7, ' + ACCENT + 'cc ), to( ' + ACCENT + '00 ) )' } );
		var head = make( 'Panel', win, { width: '100%', height: '64px', padding: '14px 14px 0px 20px', flowChildren: 'right' } );
		var titles = make( 'Panel', head, { width: 'fill-parent-flow( 1 )', flowChildren: 'down' } );
		text( titles, shown.view === 'settings' ? T().settings : T().title, { fontFamily: TITLE, fontSize: '24px', letterSpacing: '4px', color: WHITE, textTransform: 'uppercase' } );
		sub = text( titles, T().ranks[ C.bracket ] || '', { fontSize: '12px', color: MUTED } );
		// The language, here as well as in the settings.
		var langs = make( 'Panel', head, { flowChildren: 'right', marginTop: '4px', marginRight: '8px' } );
		[ 'ru', 'en' ].forEach( function ( lang, i ) { pill( langs, lang.toUpperCase(), P.lang === lang, function () { setLang( lang ); }, { marginLeft: i ? '4px' : '0px' } ); } );
		var circle = function ( act, draw, on )
		{
			var b = make( 'Button', head, { width: '32px', height: '32px', marginLeft: '6px', borderRadius: '16px', backgroundColor: on ? ACCENT + '26' : '#ffffff0a', border: '1px solid ' + ( on ? ACCENT + '99' : '#00000000' ) } );
			motion( b, 'background-color', 0.15 );
			var mark = motion( draw( b ), 'transform', 0.2 );
			hover( b, function () { b.style.backgroundColor = on ? ACCENT + '3a' : '#ffffff1c'; mark.style.transform = 'rotateZ( 90deg )'; },
				function () { b.style.backgroundColor = on ? ACCENT + '26' : '#ffffff0a'; mark.style.transform = 'rotateZ( 0deg )'; } );
			b.SetPanelEvent( 'onactivate', act );
		};
		circle( function () { if ( shown.view === 'settings' ) { shown = shown.back || { view: 'list' }; frame(); } else { shown = { view: 'settings', back: shown }; frame(); } },
			function ( b ) { return sliders( b, shown.view === 'settings' ? ACCENT : INK ); }, shown.view === 'settings' );
		circle( function () { toggle( false ); }, function ( b ) { return cross( b, INK, 12 ); }, false );
		var stage = make( 'Panel', win, { width: '100%', height: 'fill-parent-flow( 1 )' } );
		listView = make( 'Panel', stage, { width: '100%', height: '100%', flowChildren: 'down' } );
		buildView = make( 'Panel', stage, { width: '100%', height: '100%', flowChildren: 'down' } );
		setView = make( 'Panel', stage, { width: '100%', height: '100%', flowChildren: 'down', padding: '6px 20px' } );
		[ listView, buildView ].forEach( function ( one ) { motion( one, 'opacity, transform', 0.24 ); } );
		// The source by STRATZ's rule ("Powered by STRATZ", a link), and ours.
		var foot = make( 'Panel', win, { width: '100%', height: '34px', padding: '0px 20px', flowChildren: 'right', borderTop: '1px solid #ffffff0d' } );
		link( foot, 'Powered by STRATZ', 'https://stratz.com' );
		make( 'Panel', foot, { width: 'fill-parent-flow( 1 )' } );
		link( foot, 'by gridstudio.me', 'https://gridstudio.me' );
		listView.visible = shown.view === 'list'; buildView.visible = shown.view === 'build'; setView.visible = shown.view === 'settings';
		if ( shown.view === 'settings' ) showSettings();
		else if ( shown.view === 'build' ) showBuild( shown.hero, shown.position, true );
		else { listFrame(); showList(); }
	}
	function setLang( lang ) { if ( P.lang === lang ) return; P.lang = shared.lang = lang; save(); frame(); }
	// Two views on the stage, slid in and out.
	function view( one )
	{
		var other = one === listView ? buildView : listView, back = one === listView;
		css( other, { opacity: '0', transform: 'translateX( ' + ( back ? 40 : -40 ) + 'px )' } );
		later( 0.24, function () { if ( other.IsValid() && ( shown.view === 'list' ) !== ( other === listView ) ) other.visible = false; } );
		one.visible = true;
		css( one, { opacity: '0', transform: 'translateX( ' + ( back ? -40 : 40 ) + 'px )' } );
		later( 0.03, function () { if ( one.IsValid() ) css( one, { opacity: '1', transform: 'translateX( 0px )' } ); } );
	}

	// --- The list: the five roles, the columns (a click orders), the heroes.
	var marker = null, roleButtons = [], columns = null, rows = null;
	function listFrame()
	{
		listView.RemoveAndDeleteChildren();
		var roles = make( 'Panel', listView, { width: '100%', height: '66px', padding: '0px 10px' } );
		var roleRow = make( 'Panel', roles, { width: '100%', height: '100%', flowChildren: 'right' } );
		marker = motion( make( 'Panel', roles, { width: '46px', height: '3px', verticalAlign: 'bottom', borderRadius: '2px', backgroundColor: ACCENT,
			boxShadow: '0px 0px 10px ' + ACCENT + '99', transform: 'translateX( ' + ( 23 + shared.position * 92 ) + 'px )' } ), 'transform', 0.26 );
		roleButtons = T().roles.map( function ( name, i )
		{
			var b = make( 'Button', roleRow, { width: '92px', height: '100%', flowChildren: 'down' } );
			var icon = css( motion( role( b, i, 28, DIM ), 'wash-color, transform', 0.2 ), { horizontalAlign: 'center', marginTop: '6px' } );
			var label = motion( text( b, name, { horizontalAlign: 'center', marginTop: '5px', fontSize: '12px', color: MUTED } ), 'color', 0.2 );
			b.SetPanelEvent( 'onactivate', function () { if ( shared.position !== i ) { shared.position = i; showList(); } } );
			hover( b, function () { if ( shared.position !== i ) icon.style.washColor = INK; icon.style.transform = 'translateY( -2px )'; },
				function () { if ( shared.position !== i ) icon.style.washColor = DIM; icon.style.transform = 'translateY( 0px )'; } );
			return { icon: icon, label: label };
		} );
		columns = make( 'Panel', listView, { width: '100%', height: '34px', padding: '10px 30px 0px 20px', flowChildren: 'right', borderTop: '1px solid #ffffff0a' } );
		rows = make( 'Panel', listView, { width: '100%', height: 'fill-parent-flow( 1 )', flowChildren: 'down', padding: '2px 10px 6px 10px', overflow: 'squish scroll' } );
	}
	function markColumns()
	{
		columns.RemoveAndDeleteChildren();
		caption( columns, '#', { width: '28px' } );
		caption( columns, T().hero, { width: 'fill-parent-flow( 1 )' } );
		sortHead( columns, T().pick, 'pick', 78, showList );
		sortHead( columns, T().wins, 'wins', 80, showList );
	}
	function markRole()
	{
		marker.style.transform = 'translateX( ' + ( 23 + shared.position * 92 ) + 'px )';
		roleButtons.forEach( function ( one, i )
		{
			var on = i === shared.position;
			one.icon.style.washColor = on ? ACCENT : DIM;
			one.label.style.color = on ? WHITE : MUTED;
		} );
	}

	// Grey bars that breathe while the data comes.
	function skeleton( parent, count, height )
	{
		parent.RemoveAndDeleteChildren();
		var bones = [];
		for ( var i = 0; i < count; i++ )
			bones.push( motion( make( 'Panel', parent, { width: '100%', height: height + 'px', marginTop: '6px', borderRadius: '6px',
				backgroundColor: 'gradient( linear, 0% 0%, 100% 0%, from( #ffffff10 ), to( #ffffff04 ) )' } ), 'opacity', 0.7, i * 0.05 ) );
		var up = false;
		var breathe = function () { if ( !bones[ 0 ].IsValid() ) return; up = !up; bones.forEach( function ( b ) { b.style.opacity = up ? '1' : '0.35'; } ); later( 0.75, breathe ); };
		breathe();
	}
	function trouble( parent, retry, value )
	{
		parent.RemoveAndDeleteChildren();
		var box = appear( make( 'Panel', parent, { horizontalAlign: 'center', marginTop: '150px', flowChildren: 'down' } ), 0, 'translateY( 8px )', 'translateY( 0px )' );
		text( box, value || T().error, { horizontalAlign: 'center', fontSize: '16px', color: INK } );
		if ( retry ) pill( box, T().retry, true, retry, { horizontalAlign: 'center', marginTop: '14px', height: '30px', padding: '0px 18px', borderRadius: '15px' } );
	}
	function showList()
	{
		shown = { view: 'list' };
		markRole();
		markColumns();
		skeleton( rows, 10, 44 );
		loadMeta( function ( meta )
		{
			if ( !rows.IsValid() || shown.view !== 'list' ) return;
			if ( !meta ) return trouble( rows, showList );
			var w = /^(\d{4})-(\d\d)-(\d\d)$/.exec( meta.week || '' );
			sub.text = ( w ? T().week + ' ' + w[ 3 ] + '.' + w[ 2 ] + '  \u00b7  ' : '' ) + ( T().ranks[ C.bracket ] || '' );
			var key = P.sort, heroes = ( meta.positions[ shared.position ] || [] ).slice();
			heroes.sort( function ( a, b ) { return b[ key ] - a[ key ]; } );
			rows.RemoveAndDeleteChildren();
			if ( !heroes.length ) return trouble( rows, null, T().empty );
			var top = heroes.reduce( function ( m, h ) { return Math.max( m, h[ key ] ); }, 0 ), low = key === 'wins' ? Math.min( 44, top - 6 ) : 0;
			heroes.forEach( function ( hero, i ) { heroRow( hero, i, key, top, low ); } );
		} );
	}
	function heroRow( hero, i, key, top, low )
	{
		var wait = Math.min( i, 12 ) * 0.032;
		var row = appear( make( 'Button', rows, { width: '100%', height: '50px', marginTop: '2px', borderRadius: '8px', flowChildren: 'right', padding: '0px 10px 0px 0px' } ), wait );
		var edge = motion( make( 'Panel', row, { width: '3px', height: '0px', verticalAlign: 'center', borderRadius: '2px', backgroundColor: ACCENT } ), 'height', 0.18 );
		text( row, ( i < 9 ? '0' : '' ) + ( i + 1 ), { width: '25px', marginLeft: '7px', verticalAlign: 'center', fontFamily: NUM, fontSize: '13px', color: DIM } );
		var frameBox = make( 'Panel', row, { width: '74px', height: '42px', verticalAlign: 'center', borderRadius: '5px', border: '1px solid #ffffff14' } );
		var picture = motion( make( 'DOTAHeroImage', frameBox, { width: '100%', height: '100%' }, { heroname: hero.name, heroimagestyle: 'landscape', scaling: 'stretch-to-cover-preserve-aspect' } ), 'transform', 0.2 );
		var name = motion( text( row, heroTitle( hero.name ), { width: 'fill-parent-flow( 1 )', verticalAlign: 'center', marginLeft: '12px', fontSize: '16px', color: INK, textOverflow: 'ellipsis', whiteSpace: 'nowrap' } ), 'color', 0.15 );
		var cell = function ( value, active, good, width )
		{
			var box = make( 'Panel', row, { width: width + 'px', verticalAlign: 'center', flowChildren: 'down' } );
			text( box, value.toFixed( 1 ) + '%', { width: '100%', textAlign: 'right', fontFamily: NUM, fontSize: active ? '16px' : '13px', fontWeight: active ? 'bold' : 'normal', color: active ? ( good ? UP : WHITE ) : MUTED } );
			if ( !active ) return;
			var track = make( 'Panel', box, { width: '60px', height: '3px', horizontalAlign: 'right', marginTop: '4px', borderRadius: '2px', backgroundColor: '#ffffff12' } );
			var fill = motion( make( 'Panel', track, { width: '0px', height: '100%', borderRadius: '2px', backgroundColor: good ? UP : ACCENT } ), 'width', 0.6, 0.15 + wait );
			later( 0.05, function () { if ( fill.IsValid() ) fill.style.width = Math.round( 6 + 54 * Math.max( 0, Math.min( 1, ( hero[ key ] - low ) / Math.max( 0.1, top - low ) ) ) ) + 'px'; } );
		};
		cell( hero.pick, key === 'pick', false, 78 );
		cell( hero.wins, key === 'wins', hero.wins >= 50, 80 );
		motion( row, 'opacity, transform, background-color', 0.26, wait );
		hover( row, function ()
		{
			row.style.backgroundColor = 'gradient( linear, 0% 0%, 100% 0%, from( #ffffff12 ), to( #ffffff03 ) )';
			edge.style.height = '30px'; name.style.color = WHITE; picture.style.transform = 'scale3d( 1.08, 1.08, 1 )';
		}, function ()
		{
			row.style.backgroundColor = '#00000000';
			edge.style.height = '0px'; name.style.color = INK; picture.style.transform = 'scale3d( 1, 1, 1 )';
		} );
		row.SetPanelEvent( 'onactivate', function () { view( buildView ); showBuild( hero, shared.position + 1 ); } );
	}

	// --- A hero's build: his living portrait, then items or skills.
	var sheetTab = 'items';
	function showBuild( hero, position, again )
	{
		shown = { view: 'build', hero: hero, position: position };
		buildView.RemoveAndDeleteChildren();
		var banner = make( 'Panel', buildView, { width: '100%', height: '118px', padding: '0px 16px' } );
		var movieFrame = appear( make( 'Panel', banner, { width: '96px', height: '108px', verticalAlign: 'center', borderRadius: '8px', border: '1px solid #ffffff1c',
			boxShadow: '0px 6px 18px #00000090' } ), again ? 0 : 0.05, 'scale3d( 0.92, 0.92, 1 )', 'scale3d( 1, 1, 1 )' );
		make( 'DOTAHeroMovie', movieFrame, { width: '100%', height: '100%' }, { heroname: hero.name, autoplay: 'onload' } );
		var facts = appear( make( 'Panel', banner, { marginLeft: '114px', marginTop: '14px', flowChildren: 'down' } ), 0.1 );
		text( facts, heroTitle( hero.name ), { fontFamily: TITLE, fontSize: '22px', letterSpacing: '1px', color: WHITE } );
		var line = make( 'Panel', facts, { flowChildren: 'right', marginTop: '6px' } );
		role( line, position - 1, 18, ACCENT );
		text( line, T().positions[ position - 1 ], { marginLeft: '6px', verticalAlign: 'center', fontSize: '13px', color: INK } );
		text( line, hero.wins.toFixed( 1 ) + '%', { marginLeft: '14px', verticalAlign: 'center', fontFamily: NUM, fontSize: '13px', fontWeight: 'bold', color: hero.wins >= 50 ? UP : INK } );
		text( line, T().wins.toLowerCase(), { marginLeft: '4px', verticalAlign: 'center', fontSize: '12px', color: MUTED } );
		text( line, hero.pick.toFixed( 1 ) + '%', { marginLeft: '12px', verticalAlign: 'center', fontFamily: NUM, fontSize: '13px', color: INK } );
		text( line, T().pick.toLowerCase(), { marginLeft: '4px', verticalAlign: 'center', fontSize: '12px', color: MUTED } );
		// Back to the list, and the hero's page on STRATZ (its logo, the words, the arrow out).
		var actions = appear( make( 'Panel', banner, { marginLeft: '114px', marginTop: '78px', flowChildren: 'right' } ), 0.14 );
		var back = make( 'Button', actions, { height: '28px', padding: '0px 12px 0px 8px', borderRadius: '14px', backgroundColor: '#ffffff0c', flowChildren: 'right' } );
		motion( back, 'background-color', 0.15 );
		var arrow = motion( chevron( back, ACCENT, -135, { verticalAlign: 'center' } ), 'transform', 0.15 );
		text( back, T().back, { marginLeft: '4px', verticalAlign: 'center', fontSize: '12px', color: INK } );
		hover( back, function () { back.style.backgroundColor = '#ffffff1a'; arrow.style.transform = 'translateX( -3px )'; },
			function () { back.style.backgroundColor = '#ffffff0c'; arrow.style.transform = 'translateX( 0px )'; } );
		back.SetPanelEvent( 'onactivate', function () { view( listView ); listFrame(); showList(); } );
		var site = make( 'Button', actions, { height: '28px', marginLeft: '8px', padding: '0px 10px 0px 6px', borderRadius: '14px', backgroundColor: '#0bafd01a', border: '1px solid #0bafd055', flowChildren: 'right' } );
		motion( site, 'background-color', 0.15 );
		make( 'Image', site, { width: '18px', height: '18px', verticalAlign: 'center' }, { src: 's2r://' + C.logo, texturewidth: '48px', textureheight: '48px', scaling: 'stretch-to-fit-preserve-aspect' } );
		text( site, T().stratz, { marginLeft: '6px', verticalAlign: 'center', fontSize: '12px', fontWeight: 'bold', color: WHITE } );
		var out = motion( chevron( site, '#0bafd0', 45, { verticalAlign: 'center', marginLeft: '2px' } ), 'transform', 0.15 );
		hover( site, function () { site.style.backgroundColor = '#0bafd033'; out.style.transform = 'translateX( 3px )'; },
			function () { site.style.backgroundColor = '#0bafd01a'; out.style.transform = 'translateX( 0px )'; } );
		site.SetPanelEvent( 'onactivate', function () { open( 'https://stratz.com/heroes/' + hero.id ); } );

		// Two tabs under a sliding line; on the items' one, the rate they show and are ordered by.
		var bar = make( 'Panel', buildView, { width: '100%', height: '40px', padding: '0px 16px 0px 16px', borderBottom: '1px solid #ffffff0d' } );
		var tabsRow = make( 'Panel', bar, { width: '100%', height: '100%', flowChildren: 'right' } );
		var underline = motion( make( 'Panel', bar, { width: '72px', height: '2px', verticalAlign: 'bottom', backgroundColor: ACCENT } ), 'transform, width', 0.24 );
		var sheet = make( 'Panel', buildView, { width: '100%', height: 'fill-parent-flow( 1 )', flowChildren: 'down', padding: '4px 20px 6px 20px', overflow: 'squish scroll' } );
		var labels = {};
		[ [ 'items', T().items ], [ 'skills', T().skills ] ].forEach( function ( pair )
		{
			var b = make( 'Button', tabsRow, { height: '100%', marginRight: '26px' } );
			labels[ pair[ 0 ] ] = motion( text( b, pair[ 1 ], { verticalAlign: 'center', fontSize: '14px', fontWeight: 'bold', letterSpacing: '1px', color: MUTED } ), 'color', 0.15 );
			b.SetPanelEvent( 'onactivate', function () { if ( sheetTab !== pair[ 0 ] ) { sheetTab = pair[ 0 ]; fillSheet(); } } );
		} );
		make( 'Panel', tabsRow, { width: 'fill-parent-flow( 1 )' } );
		var rates = make( 'Panel', tabsRow, { height: '100%', flowChildren: 'right' } );
		var build = null;
		var width = function ( label ) { return Math.round( label.actuallayoutwidth / ( label.actualuiscale_x || 1 ) ) || 64; };
		var slide = function ()
		{
			if ( !underline.IsValid() ) return;
			labels.items.style.color = sheetTab === 'items' ? WHITE : MUTED;
			labels.skills.style.color = sheetTab === 'skills' ? WHITE : MUTED;
			css( underline, { transform: 'translateX( ' + ( sheetTab === 'items' ? 0 : width( labels.items ) + 26 ) + 'px )', width: width( labels[ sheetTab ] ) + 'px' } );
		};
		function fillSheet()
		{
			slide();
			rates.RemoveAndDeleteChildren();
			if ( sheetTab === 'items' ) { sortHead( rates, T().pick, 'pick', 86, fillSheet ); sortHead( rates, T().wins, 'wins', 86, fillSheet ); }
			if ( !build ) return skeleton( sheet, 6, 40 );
			sheet.RemoveAndDeleteChildren();
			if ( sheetTab === 'items' ) itemsSheet( sheet, build ); else skillsSheet( sheet, build );
		}
		fillSheet();
		later( 0.05, slide );
		loadBuild( hero, position, function ( value )
		{
			if ( !sheet.IsValid() ) return;
			if ( !value ) return trouble( sheet, function () { showBuild( hero, position ); } );
			build = value;
			fillSheet();
		} );
	}

	function section( parent, title, note, delay )
	{
		var head = appear( make( 'Panel', parent, { width: '100%', flowChildren: 'right', marginTop: '12px', marginBottom: '7px' } ), delay );
		caption( head, title, { color: ACCENT } );
		if ( note ) caption( head, note, { marginLeft: '10px', letterSpacing: '1px', color: DIM, fontWeight: 'normal', textTransform: 'none' } );
		return make( 'Panel', parent, { width: '100%', flowChildren: 'right-wrap' } );
	}
	// The items as STRATZ shows them: the start, the boots and the game's phases, each ordered by the rate chosen
	// (by win rate among the ones bought often enough), the rate under each.
	var ITEM_GROUPS = [ [ 'start', 6, 10 ], [ 'boots', 3, 5 ], [ 'early', 6, 5 ], [ 'mid', 6, 5 ], [ 'late', 6, 5 ] ];
	function itemsSheet( sheet, build )
	{
		var order = 0, key = P.sort;
		ITEM_GROUPS.forEach( function ( group, g )
		{
			var list = build[ group[ 0 ] ].filter( function ( item ) { return key === 'pick' || item.pick >= group[ 2 ]; } ).slice();
			list.sort( function ( a, b ) { return b[ key ] - a[ key ]; } );
			list = list.slice( 0, group[ 1 ] );
			if ( !list.length ) return;
			var row = section( sheet, T()[ group[ 0 ] ], T()[ group[ 0 ] + 'Note' ] || '', g * 0.05 );
			list.forEach( function ( item )
			{
				var cell = appear( make( 'Panel', row, { width: '62px', flowChildren: 'down', marginBottom: '4px' } ), 0.06 + Math.min( order++, 18 ) * 0.022, 'scale3d( 0.86, 0.86, 1 )', 'scale3d( 1, 1, 1 )' );
				var box = motion( make( 'Panel', cell, { width: '56px', height: '41px', borderRadius: '5px', border: '1px solid #ffffff1c', boxShadow: '0px 3px 8px #00000080' } ), 'transform, border', 0.15 );
				make( 'DOTAItemImage', box, { width: '100%', height: '100%' }, { itemname: 'item_' + item.name } );
				hover( box, function () { box.style.transform = 'translateY( -2px )'; box.style.border = '1px solid ' + ACCENT + 'aa'; $.DispatchEvent( 'DOTAShowAbilityTooltip', box, 'item_' + item.name ); },
					function () { box.style.transform = 'translateY( 0px )'; box.style.border = '1px solid #ffffff1c'; $.DispatchEvent( 'DOTAHideAbilityTooltip', box ); } );
				var good = key === 'wins' && item.wins >= 55;
				text( cell, item[ key ].toFixed( key === 'pick' && item.pick >= 10 ? 0 : 1 ) + '%', { width: '56px', textAlign: 'center', marginTop: '3px', fontFamily: NUM, fontSize: '12px', color: good ? UP : key === 'wins' ? INK : MUTED } );
			} );
		} );
	}
	function skillsSheet( sheet, build )
	{
		if ( !build.skills.length ) return trouble( sheet, null, T().empty );
		// The grid: the hero's abilities by rows, the points by columns (levels 1-16, 18, 20, 25), talents in the last row.
		var grid = section( sheet, T().skills, T().skillsNote, 0 );
		grid.style.flowChildren = 'down';
		var levels = make( 'Panel', grid, { flowChildren: 'right', marginLeft: '34px', marginBottom: '3px' } );
		build.skills.forEach( function ( _, i ) { text( levels, String( LEVELS[ i ] || '' ), { width: '21px', textAlign: 'center', fontFamily: NUM, fontSize: '10px', color: DIM } ); } );
		build.abilities.concat( [ 't' ] ).forEach( function ( ability, r )
		{
			var line = make( 'Panel', grid, { flowChildren: 'right', height: '25px', marginBottom: '2px' } );
			if ( ability === 't' )
			{
				var mark = make( 'Panel', line, { width: '24px', height: '24px', marginRight: '10px' } );
				make( 'Panel', mark, { width: '11px', height: '11px', horizontalAlign: 'center', verticalAlign: 'center', border: '2px solid ' + ACCENT, transform: 'rotateZ( 45deg )' } );
			}
			else
			{
				var icon = make( 'DOTAAbilityImage', line, { width: '24px', height: '24px', borderRadius: '4px', marginRight: '10px' }, { abilityname: ability } );
				hover( icon, function () { $.DispatchEvent( 'DOTAShowAbilityTooltip', icon, ability ); }, function () { $.DispatchEvent( 'DOTAHideAbilityTooltip', icon ); } );
			}
			build.skills.forEach( function ( point, i )
			{
				var on = ability === 't' ? point === 't' : point === r + 1, corner = ability === 't' ? '10px' : '4px';
				var cell = make( 'Panel', line, { width: '19px', height: '19px', marginRight: '2px', verticalAlign: 'center', borderRadius: corner, backgroundColor: '#ffffff08' } );
				if ( !on ) return;
				var fill = make( 'Panel', cell, { width: '100%', height: '100%', borderRadius: corner,
					backgroundColor: 'gradient( linear, 0% 0%, 0% 100%, from( ' + ACCENT + ' ), to( ' + ACCENT_DEEP + ' ) )' } );
				text( fill, String( LEVELS[ i ] || '' ), { horizontalAlign: 'center', verticalAlign: 'center', fontFamily: NUM, fontSize: '10px', fontWeight: 'bold', color: ON_ACCENT } );
				appear( fill, 0.05 + i * 0.03, 'scale3d( 0.4, 0.4, 1 )', 'scale3d( 1, 1, 1 )' );
			} );
		} );
		// The talents as Dota shows them: 25 at the top, the side most players take lit.
		if ( !build.talents.length ) return;
		var tree = section( sheet, T().talents, '', 0.2 );
		tree.style.flowChildren = 'down';
		[ 3, 2, 1, 0 ].forEach( function ( tier, k )
		{
			var pick = build.talents[ tier ];
			if ( !pick ) return;
			var line = appear( make( 'Panel', tree, { width: '100%', height: '42px', flowChildren: 'right', marginBottom: '4px' } ), 0.25 + k * 0.05 );
			var side = function ( value, chosen, right )
			{
				var box = make( 'Panel', line, { width: '178px', height: '100%', borderRadius: '6px', padding: '0px 8px',
					backgroundColor: chosen ? 'gradient( linear, ' + ( right ? '100% 0%, 0% 0%' : '0% 0%, 100% 0%' ) + ', from( ' + ACCENT + '2e ), to( ' + ACCENT + '08 ) )' : '#ffffff06',
					border: '1px solid ' + ( chosen ? ACCENT + '88' : '#ffffff0d' ) } );
				text( box, value || '-', { width: '100%', verticalAlign: 'center', textAlign: right ? 'left' : 'right', fontSize: '12px', color: chosen ? WHITE : MUTED } );
			};
			side( pick.left, pick.side === 0, false );
			var badge = make( 'Panel', line, { width: '36px', height: '36px', margin: '0px 7px', verticalAlign: 'center', borderRadius: '18px', border: '1px solid ' + ACCENT + '99',
				backgroundColor: 'gradient( radial, 50% 50%, 0% 0%, 18px 18px, from( #24262c ), to( #101114 ) )' } );
			text( badge, String( [ 10, 15, 20, 25 ][ tier ] ), { horizontalAlign: 'center', verticalAlign: 'center', fontFamily: TITLE, fontSize: '14px', color: ACCENT } );
			side( pick.right, pick.side === 1, true );
		} );
	}

	// --- The settings: the accent, where the tab is (a small screen to click on), the language, the file's own again.
	function showSettings()
	{
		setView.RemoveAndDeleteChildren();
		var redo = function () { paint(); drawTab(); save(); frame(); };
		var row = section( setView, T().accent, '', 0 );
		C.accents.forEach( function ( color, i )
		{
			var on = P.accent === color;
			var dot = appear( make( 'Button', row, { width: '34px', height: '34px', marginRight: '8px', marginBottom: '6px', borderRadius: '17px', border: '2px solid ' + ( on ? WHITE : '#00000000' ) } ), i * 0.03, 'scale3d( 0.6, 0.6, 1 )', 'scale3d( 1, 1, 1 )' );
			make( 'Panel', dot, { width: '24px', height: '24px', horizontalAlign: 'center', verticalAlign: 'center', borderRadius: '12px', backgroundColor: color } );
			dot.SetPanelEvent( 'onactivate', function () { if ( P.accent !== color ) { P.accent = color; redo(); } } );
		} );
		// The screen in small: a click puts the tab at that side and height.
		section( setView, T().place, '', 0.05 ).style.flowChildren = 'down';
		var screen = make( 'Button', setView, { width: '256px', height: '144px', borderRadius: '8px', border: '1px solid #ffffff1c', backgroundColor: 'gradient( linear, 0% 0%, 0% 100%, from( #1b212b ), to( #0f1318 ) )' } );
		var spot = make( 'Panel', screen, { width: '8px', height: '22px', verticalAlign: 'top', horizontalAlign: RIGHT ? 'right' : 'left',
			marginTop: Math.round( 8 + ( 144 - 16 - 22 ) * P.top / 100 ) + 'px', borderRadius: RIGHT ? '4px 0px 0px 4px' : '0px 4px 4px 0px', backgroundColor: ACCENT } );
		screen.SetPanelEvent( 'onactivate', function ()
		{
			try
			{
				var c = xy( GameUI.GetCursorPosition() ), at = xy( screen.GetPositionWithinWindow() );
				var x = ( c.x - at.x ) / screen.actuallayoutwidth, y = ( c.y - at.y ) / screen.actuallayoutheight;
				P.side = x > 0.5 ? 'right' : 'left';
				P.top = Math.max( 0, Math.min( 100, Math.round( ( y - 0.1 ) / 0.8 * 100 ) ) );
				redo();
			}
			catch ( e ) { $.Msg( 'GridStudio meta: ' + e ); }
		} );
		var sides = make( 'Panel', setView, { flowChildren: 'right', marginTop: '8px' } );
		pill( sides, T().left, !RIGHT, function () { if ( RIGHT ) { P.side = 'left'; redo(); } } );
		pill( sides, T().right, RIGHT, function () { if ( !RIGHT ) { P.side = 'right'; redo(); } }, { marginLeft: '6px' } );
		text( setView, T().placeHint, { width: '100%', marginTop: '8px', fontSize: '12px', color: MUTED } );
		var langs = section( setView, T().language, '', 0.1 );
		[ 'ru', 'en' ].forEach( function ( lang, i ) { pill( langs, C.languages[ lang ], P.lang === lang, function () { setLang( lang ); }, { marginLeft: i ? '6px' : '0px' } ); } );
		var end = make( 'Panel', setView, { width: '100%', flowChildren: 'right', marginTop: '22px' } );
		pill( end, T().reset, false, forget );
		text( end, T().saved, { marginLeft: '12px', verticalAlign: 'center', fontSize: '11px', color: DIM } );
	}

	// --- Open and close; nothing but the user's own settings is asked before the first opening.
	function toggle( on )
	{
		if ( over ) return;
		opened = on;
		if ( on )
		{
			askPrefs();
			if ( shown.view === 'settings' ) shown = shown.back || { view: 'list' };
			frame();
			win.visible = true;
			css( win, { opacity: '0', transform: 'translateX( ' + ( DIR * 24 ) + 'px )' } );
			later( 0.03, function () { css( win, { opacity: '1', transform: 'translateX( 0px )' } ); } );
			css( tab, { opacity: '0' } );
		}
		else
		{
			css( win, { opacity: '0', transform: 'translateX( ' + ( DIR * 24 ) + 'px )' } );
			later( 0.23, function () { if ( !opened ) win.visible = false; } );
			css( tab, { opacity: '1' } );
		}
	}
	drawTab();
	$.Msg( 'GridStudio meta: ready' );
	// The user's own settings, once a game (taken from the menu when its widget has asked): until they come, the file's.
	// The menu asks at once; the pick screen only when its window opens, so that a pick nobody looks at asks nothing.
	function askPrefs()
	{
		if ( shared.prefsAsked ) return;
		shared.prefsAsked = true;
		ask( 'prefs', '', function ( data )
		{
			var prefs = readPrefs( data );
			if ( !prefs || prefs.sig !== C.sig ) return;
			shared.prefs = prefs;
			adopt( prefs );
			paint(); drawTab();
			if ( opened ) frame();
		} );
	}
	if ( C.where !== 'pick' ) askPrefs();

	// The pick screen goes on to the versus screen and the map's loading: the widget leaves with the pick, all of it: the
	// tab, the window (with its living portrait) and the web panel; it does not come back in this match.
	if ( C.where === 'pick' )
	{
		var leave = function ()
		{
			if ( over ) return;
			if ( !pickOver() ) return later( 0.5, leave );
			over = true; opened = false; queue = []; current = null;
			$.Msg( 'GridStudio meta: the pick is over, the widget leaves' );
			dropNet();
			[ tab, win ].forEach( function ( panel ) { if ( panel && panel.IsValid() ) panel.DeleteAsync( 0 ); } );
		};
		leave();
	}
})();
`;function yt({origin:e,where:t=`heroes`,...n}){if(!at.includes(t))throw Error(`Неизвестное место меты: ${t}`);if(!/^https:\/\/[a-z0-9.-]+$/.test(e))throw Error(`Адрес GridStudio для меты должен быть https://…`);let r=pt({heroes:!0,...n});return`// GridStudio: hero meta (scripts/meta-widget.mjs).\nvar C = ${_t({api:`${e}/api/catalog`,where:t,place:ht[t],bracket:r.bracket,lang:n.lang===`auto`?`auto`:r.lang,accent:r.accent,side:r.side,top:r.top,list:40,sig:xt(r),accents:lt,logo:gt.replace(/_c$/,``),languages:{ru:`Русский`,en:`English`},texts:mt})};\ntry\n{\n${vt}}\n${bt}\n`}var bt=`catch ( e ) { $.Msg( 'GridStudio meta failed: ' + e ); }`,xt=e=>`${e.accent.slice(1)}${e.side[0]}${e.top}${e.lang}`,St=e=>({origin:st(e.origin),bracket:e.bracket,lang:e.lang,accent:e.accent,side:e.side,top:e.top});function Ct(e,{page:t,pregame:n,logo:r=null}){let i=r?[{path:gt,text:r}]:[];return e.heroes&&i.push({path:`panorama/layout/dashboard_page_heroes.vxml_c`,text:Tt(t)},{path:rt,data:re(rt,yt({...St(e),where:`heroes`}))}),e.pick&&i.push({path:it,data:re(it,Et(n,St(e)))}),i}var wt=/(\n[ \t]*)<\/styles>/;function Tt(e){if(!wt.test(e)||e.includes(`<scripts>`))throw Error(`В dashboard_page_heroes.xml не найдено место для скрипта меты.`);return e.replace(wt,(e,t)=>`${t}</styles>\n\t<scripts>\n\t\t<include src="s2r://${rt.replace(/_c$/,``)}" />\n\t<\/scripts>`)}function Et(e,t){if(!/function OnHeroGridBecameVisible\(/.test(e))throw Error(`В dota_hud_pregame.js нет функций экрана выбора героя.`);return`${e.replace(/\n\/\/# sourceMappingURL=.*$/m,``).trimEnd()}\n\n${yt({...t,where:`pick`})}`}var Dt=Object.freeze({bytes:5e7,seconds:30,videoBytes:12e6,maxVideoBytes:14e6,bitrate:4e6}),Ot=Object.freeze({"16:9":[1920,1080],"16:10":[1920,1200],"21:9":[2560,1080],"4:3":[1440,1080]});function kt({start:e,end:t},n,r){let i=Math.min(Dt.seconds,n);return e=Math.max(0,Math.min(e,n-1)),t=Math.min(n,Math.max(t,e+1)),t-e>i&&(r===`start`?t=e+i:e=t-i),{start:e,end:t}}var At=({start:e,end:t},n)=>Math.max(0,t-e-Math.min(n,(t-e)/3)),jt=Object.freeze({blur:24,dim:.8});function Mt({blur:e=0,dim:t=0}={},n=1080){let r=e=>Math.max(0,Math.min(1,Number(e)||0)),i=r(e)*jt.blur*n/1080;return{sigma:i,veil:r(t)*jt.dim,zoom:1+5*i/n}}var Nt=Object.freeze({zoom:1,x:.5,y:.5,rotate:0,flipX:!1,flipY:!1}),Pt=e=>{let t=(Math.round((Number(e)||0)*10)/10%360+540)%360-180;return t===-180?180:t||0};function Ft(e){let t=(e,t,n,r)=>Number.isFinite(e)?Math.min(n,Math.max(t,Math.round(e*1e3)/1e3)):r;return{zoom:t(e?.zoom,1,3,1),x:t(e?.x,0,1,.5),y:t(e?.y,0,1,.5),rotate:Number.isFinite(e?.rotate)?Pt(e.rotate):0,flipX:e?.flipX===!0,flipY:e?.flipY===!0}}function It(e,t,n,r=1,i=Nt){let{zoom:a,x:o,y:s,rotate:c,flipX:l,flipY:u}=Ft(i),d=c*Math.PI/180,f=Math.abs(Math.cos(d)),p=Math.abs(Math.sin(d))<1e-12?0:Math.abs(Math.sin(d)),m=e,h=(n===`cover`?Math.max((m*f+p)/t,m*p+f):Math.min(m/(t*f+p),1/(t*p+f)))*r*a,g=t*h/m,_=h,v=(t*h*f+h*p)/m,y=t*h*p+h*f,b=(1-v)*o+v/2,x=(1-y)*s+y/2;return{x:b-g/2,y:x-_/2,w:g,h:_,bw:v,bh:y,rotate:c,flipX:l,flipY:u}}var Lt=e=>Math.min(Dt.bitrate,Math.floor(Dt.videoBytes*8/Math.max(1,e)));function Rt(e){let t=(t,...n)=>n.every((n,r)=>e[t+r]===n),n=(t,n)=>[...n].every((n,r)=>e[t+r]===n.charCodeAt(0));return t(0,137,80,78,71)?{type:`image`,mime:`image/png`,label:`PNG`,still:!0}:t(0,255,216,255)?{type:`image`,mime:`image/jpeg`,label:`JPEG`,still:!0}:n(0,`GIF8`)?{type:`image`,mime:`image/gif`,label:`GIF`,still:!1}:n(0,`RIFF`)&&n(8,`WEBP`)?{type:`image`,mime:`image/webp`,label:`WebP`,still:!(n(12,`VP8X`)&&e[20]&2)}:t(0,26,69,223,163)?{type:`video`,mime:`video/webm`,label:`WebM`}:n(4,`ftyp`)?{type:`video`,mime:`video/mp4`,label:`MP4`}:null}var zt=`panorama/videos/gridstudio_background.webm`,Bt=`panorama/layout/gridstudio_background.vxml_c`,Vt=`panorama/styles/gridstudio_background.vcss_c`,Ht=e=>`<root>
	<styles>
		<include src="s2r://panorama/styles/dotastyles.vcss_c" />
		<include src="s2r://${Vt}" />
	</styles>
	<Panel class="GridStudioBackground" hittest="false">${e?`
		<CustomLayoutPanel id="GridStudioEvent" layout="${e.layout}" />`:``}
		<MoviePanel id="GridStudioMovie" src="s2r://${zt}" repeat="true" autoplay="onload" hittest="false" />
	</Panel>
</root>
`,Ut=e=>`.GridStudioBackground
{
	width: 100%;
	height: 100%;
	background-color: black;
}

#GridStudioMovie
{
	width: 100%;
	height: 100%;
}
${e?`
#GridStudioEvent
{
	width: 100%;
	height: 100%;
	z-index: 1;
	visibility: collapse;
	opacity: 0;
	pre-transform-scale2d: 1.04;
	transition-property: opacity, pre-transform-scale2d, visibility;
	transition-duration: 0.25s;
	transition-timing-function: ease-in;
}

.GridStudioShowEvent #GridStudioEvent
{
	visibility: visible;
	opacity: 1;
	pre-transform-scale2d: 1;
	transition-duration: 0.6s;
	transition-timing-function: cubic-bezier( 0.22, 0.8, 0.24, 1 );
}

.GridStudioShowEvent #GridStudioMovie
{
	visibility: collapse;
	transition-property: visibility;
	transition-duration: 0.6s;
}
`:``}`,Wt=`panorama/styles/gridstudio_menu.vcss_c`;function Gt(e,t){let n=/<DOTADashboardBackgroundManager\b[^>]*\boverride-background="([^"]*)"/.exec(e)?.[1];return t?.layout&&n===t.layout?t:null}var Kt=Object.freeze({width:330,height:56,gap:16,logo:40}),qt=(e,t)=>`/* GridStudio: the switch to the season event, under the event card of the home page. */
#GridStudioEventToggle
{
	visibility: collapse;
	opacity: 0;
	transform: translateX( 24px );
	horizontal-align: right;
	vertical-align: top;
	margin-right: 58px;
	margin-top: ${t?100:584+Kt.gap}px;
	width: ${Kt.width}px;
	height: ${Kt.height}px;
	flow-children: right;
	padding: 0px 14px;
	background-color: gradient( linear, 0% 0%, 100% 0%, from( #0d0f18eb ), to( #0d0f18be ) );
	border: 1px solid rgba( 235, 247, 255, 0.07 );
	box-shadow: 0px 6px 48px -4px rgba( 0, 0, 0, 0.5 );
	transition-property: background-color, border, opacity, transform, visibility;
	transition-duration: 0.2s;
	transition-timing-function: ease-in-out;
}

.OnHomePage #GridStudioEventToggle
{
	visibility: visible;
	opacity: 1;
	transform: translateX( 0px );
	transition-duration: 0.4s;
	transition-timing-function: cubic-bezier( 0.22, 0.8, 0.24, 1 );
}

/* The button's layer repeats Valve's rules for the pages (dashboard.css #DashboardPages): with the
   play panel open they move aside and blur, and the layer the same way, on the same transition of
   its own base state, so the button stays with the event card both ways. The button's own
   transitions (sliding in with the home page) stay on the button. */
#GridStudioEventLayer
{
	width: 100%;
	height: 100%;
	wash-color: white;
	transform-origin: 50% 50%;
	transform: none;
	transition-property: transform, blur, saturation, wash-color, opacity, hue-rotation, pre-transform-scale2d;
	transition-duration: 0.45s;
	transition-delay: 0.0s;
	transition-timing-function: ease-in;
}

.Connecting #GridStudioEventLayer
{
	transition-duration: 1s;
}

.PreConnected #GridStudioEventLayer
{
	transform: translateZ(-500px) rotateX(80deg) rotateY(50deg) translateY(-610px) translateX(110px);
	pre-transform-scale2d: .3;
	opacity: 0;
}

DOTADashboard.PlayTabVisible #GridStudioEventLayer
{
	blur: gaussian( 5 );
	wash-color: #657b7baa;
	saturation: 0.25;
	transform: translatex( -120px );
}

DOTADashboard.AspectRatio16x10.PlayTabVisible #GridStudioEventLayer
{
	transform: translatex( -208px );
}

#GridStudioEventToggle:hover
{
	background-color: gradient( linear, 0% 0%, 100% 0%, from( #171b28f2 ), to( #11141ed0 ) );
	border: 1px solid rgba( 235, 247, 255, 0.16 );
}

#GridStudioEventLogo
{
	width: ${Kt.logo}px;
	height: ${Kt.logo}px;
	vertical-align: center;
	margin-right: 12px;
	saturation: 0.8;
	transition-property: saturation;
	transition-duration: 0.15s;
}

#GridStudioToggleTitles
{
	width: 250px;
	height: 100%;
}

#GridStudioEventToggle:hover #GridStudioEventLogo
{
	saturation: 1;
}

.GridStudioToggleTitle
{
	vertical-align: center;
	width: 100%;
	font-size: 16px;
	color: #cccccc;
	text-transform: uppercase;
	letter-spacing: 1px;
	text-shadow: 0px 1px 3px 3 #000000;
	transition-property: color, opacity, transform, visibility;
	transition-duration: 0.2s;
	transition-timing-function: ease-in-out;
}

#GridStudioEventToggle:hover .GridStudioToggleTitle
{
	color: #ffffff;
}

#GridStudioEventToggle:active #GridStudioToggleTitles
{
	transform: translateY( 1px );
}

.ShowWhenEvent
{
	visibility: collapse;
	opacity: 0;
	transform: translateY( 8px );
}

.GridStudioShowEvent .ShowWhenEvent
{
	visibility: visible;
	opacity: 1;
	transform: translateY( 0px );
}

.GridStudioShowEvent .ShowWhenMovie
{
	visibility: collapse;
	opacity: 0;
	transform: translateY( -8px );
}
`,Jt=(e,t,n)=>{if(e.split(t).length!==2)throw Error(`В dashboard.xml не найдено место для кнопки ивента: ${t}`);return e.replace(t,()=>n)};function Yt(e,t){let n=`<include src="s2r://panorama/styles/dashboard.vcss_c" />`,r=`<PageManager id="DashboardPages" hittest="false" />`;return Jt(Jt(e,n,`${n}\n\t\t<include src="s2r://${Wt}" />`),r,`${r}
					<Panel id="GridStudioEventLayer" hittest="false">
						<Button id="GridStudioEventToggle" onactivate="ToggleStyle( DashboardCore, GridStudioShowEvent ) PlaySoundEffect( ui_rollover_micro )">
							<Image id="GridStudioEventLogo" src="${t.logo}" scaling="stretch-to-fit-preserve-aspect" hittest="false" />
							<Panel id="GridStudioToggleTitles" hittest="false">
								<Label class="GridStudioToggleTitle ShowWhenMovie" html="true" text="${t.title}" hittest="false" />
								<Label class="GridStudioToggleTitle ShowWhenEvent" text="#UI_BACK" hittest="false" />
							</Panel>
						</Button>
					</Panel>`)}function $(e,t,n=!1){if(/[^\x00-\x7f]/.test(t))throw Error(`Не-ASCII в ${e}: Dota не загрузит меню.`);if(!n&&e.endsWith(`.vxml_c`)&&/\son[a-z]+="/.test(t))throw Error(`Обработчик событий в новой разметке ${e}: Dota не загрузит меню.`);return{path:e,data:a(e,t)}}function Xt(e){let t=/(<DOTADashboardBackgroundManager\b[^>]*\boverride-background=")[^"]*(")/g;if((e.match(t)||[]).length!==1)throw Error(`В dashboard.xml не найден DOTADashboardBackgroundManager с override-background.`);return e.replace(t,`$1s2r://${Bt}$2`)}var Zt=`panorama/styles/gridstudio_home.vcss_c`,Qt=Object.freeze({carnival:`.TopCell`,season:`#QuarteroCell`}),$t=`panorama/styles/frontpage_contents.vcss_c`;function en(e,t,n=hn.cards){if(!e.includes(`.TopCell`)||!e.includes(`.BottomCell`))throw Error(`В frontpage_contents.css не найдены места карточек.`);let r=(e,t)=>`${e}\n{\n${t.map(e=>`\t${e}`).join(`
`)}\n}\n`,i=t.map(e=>r(Qt[e],[`visibility: collapse;`])),a=e=>!t.includes(e),o=n.carnival,s=n.season;a(`carnival`)&&o.icon?i.push(r(`#${sn.carnival}`,[`y: 0px;`,...cn(o.size)])):a(`carnival`)&&o.scale<100&&i.push(r(Qt.carnival,an(o.scale,tn.carnival)));let c=a(`carnival`)?o.icon?o.size+12:Math.round(tn.carnival*o.scale/100)+16:0;if(a(`season`)){let e=[c?`y: ${c}px;`:`y: firstRow;`];s.icon?i.push(r(`#${sn.season}`,[...e,...cn(s.size)]),r(`#${sn.season} DOTAEventStatus`,[`horizontal-align: center;`,`vertical-align: center;`,`ui-scale: ${Math.round(s.size/1.3)}%;`])):(s.scale<100||c!==nn)&&i.push(r(Qt.season,[...e,...s.scale<100?an(s.scale,tn.season):[]]))}(a(`carnival`)&&o.icon||a(`season`)&&s.icon)&&i.push(ln);let l=[[`carnival`,o],[`season`,s]].some(([e,t])=>a(e)&&vn(t));return`${e.trimEnd()}\n\n/* GridStudio: ${l?`the news cards on the home page, hidden, smaller or small icons`:`news cards hidden on the home page`}. */\n${i.join(`
`)}`}var tn={carnival:484,season:234},nn=500,rn=330,an=(e,t)=>{let n=1-e/100;return[`pre-transform-scale2d: ${(e/100).toFixed(2)};`,`transform: translateX( ${Math.round(rn*n/2)}px ) translateY( ${-Math.round(t*n/2)}px );`]},on=`panorama/layout/frontpage_contents.vxml_c`,sn=Object.freeze({carnival:`GSCarnivalIcon`,season:`GSSeasonIcon`}),cn=e=>[`x: ${rn-e}px;`,`width: ${e}px;`,`height: ${e}px;`],ln=`.GSNewsIcon
{
	border-radius: 14px;
	background-color: gradient( linear, 0% 0%, 0% 100%, from( #181d23f2 ), to( #0c0f12f5 ) );
	border: 1px solid #ffffff1f;
	border-top: 1px solid #ffffff33;
	box-shadow: #000000aa 0px 8px 24px 0px;
	transition-property: brightness, pre-transform-scale2d;
	transition-duration: 0.12s;
}

.GSNewsIcon:hover
{
	brightness: 1.25;
}

.GSNewsIcon:active
{
	pre-transform-scale2d: 0.96;
}

#GSCarnivalIcon .GSNewsIconArt
{
	width: 86%;
	height: 86%;
	horizontal-align: center;
	vertical-align: center;
}

#GSSeasonIcon .GSNewsIconArt
{
	width: 100%;
	height: 100%;
	opacity: 0.7;
}
`;function un(e,t,n){let r=(e,t,n)=>{let r=t.exec(e||``)?.[1];if(!r)throw Error(`В карточке новостей не найдено: ${n}.`);return r},i=e=>e.replace(/_c$/,``),a=e,o=(e,t,n)=>{let r=a.replace(e,t);if(r===a)throw Error(`В frontpage_contents.xml не найдена ${n}.`);a=r};if(n.carnival){let e=r(t.carnival,/<DOTAFrontpageCellDarkCarnival\b[^>]*\bonactivate="([^"]+)"/,`вызов Dark Carnival`),n=i(r(t.carnival,/<Image class="DarkCarnivalLogo en" src="([^"]+)"/,`эмблема Dark Carnival`));o(/<DOTAFrontpageCellDarkCarnival\b[^>]*\/>/,`<Button id="${sn.carnival}" class="GSNewsIcon" onactivate="${e}"><Image class="GSNewsIconArt" src="${n}" scaling="stretch-to-fit-preserve-aspect" hittest="false" /></Button>`,`карточка Dark Carnival`)}if(n.season){let e=r(t.season,/<CustomLayoutPanel class="FrontPageSeasonalRewardLineCell" onactivate="([^"]+)"/,`вызов Квортеро`),n=i(r(t.season,/<Image class="BackgroundImage" src="([^"]+)"/,`картинка Квортеро`)),a=r(t.season,/<DOTAFrontpageCellSeasonalRewards eventID="([A-Z0-9_]+)"/,`событие Квортеро`);o(/<CustomLayoutPanel class="FrontpageCell BottomCell" id="QuarteroCell"[^>]*\/>/,`<Button id="${sn.season}" class="GSNewsIcon" onactivate="${e}"><Image class="GSNewsIconArt" src="${n}" scaling="stretch-to-cover-preserve-aspect" hittest="false" /><DOTAEventStatus class="Quartero" eventID="${a}" hittest="false" /></Button>`,`карточка Квортеро`)}return a}var dn=Object.freeze([`heroes`,`collection`,`watch`,`learn`,`mods`]),fn={heroes:`TopBarHeroes`,collection:`TopBarCollection`,watch:`TopBarWatch`,learn:`TopBarLearn`,mods:`TopBarMods`},pn=Object.freeze({chatX:[-640,640],chatY:[-900,16],moveX:[-1500,1500],moveY:[-900,900],scale:[40,100],icon:[56,160]}),mn=Object.freeze([`friends`,`news`]),hn=Object.freeze({chat:Object.freeze({x:0,y:0}),friends:Object.freeze({x:0,y:0}),news:Object.freeze({x:0,y:0}),tabs:dn,cards:Object.freeze({carnival:Object.freeze({icon:!1,scale:100,size:96}),season:Object.freeze({icon:!1,scale:100,size:96})})}),gn=(e,[t,n],r)=>Number.isFinite(Number(e))?Math.min(n,Math.max(t,Math.round(Number(e)))):r;function _n(e){let t=e&&typeof e==`object`?e:{},n=t.chat&&typeof t.chat==`object`?t.chat:{},r=Array.isArray(t.tabs)&&t.tabs.length===dn.length&&dn.every(e=>t.tabs.includes(e))?[...t.tabs]:[...dn],i=e=>{let t=e&&typeof e==`object`?e:{};return{icon:t.icon===!0,scale:gn(t.scale,pn.scale,100),size:gn(t.size,pn.icon,96)}},a=e=>{let t=e&&typeof e==`object`?e:{};return{x:gn(t.x,pn.moveX,0),y:gn(t.y,pn.moveY,0)}};return{chat:{x:gn(n.x,pn.chatX,0),y:gn(n.y,pn.chatY,0)},friends:a(t.friends),news:a(t.news),tabs:r,cards:{carnival:i(t.cards?.carnival),season:i(t.cards?.season)}}}var vn=e=>e.icon||e.scale<100,yn=e=>!!(e.x||e.y),bn=e=>{let t=_n(e);return yn(t.chat)||mn.some(e=>yn(t[e]))||t.tabs.join()!==dn.join()||vn(t.cards.carnival)||vn(t.cards.season)},xn=`panorama/styles/gridstudio_menu_layout.vcss_c`;function Sn(e){let t=[];yn(e.chat)&&t.push(Cn(e.chat));let n=e.friends;return yn(n)&&t.push(`/* GridStudio: the friends rail and the party bar moved. */
#FriendMenuContainer
{
	margin-left: ${32+n.x}px;
	margin-bottom: ${90-n.y}px;
}

#SocialControls
{
	margin-left: ${32+n.x}px;
	margin-bottom: ${21-n.y}px;
}

#MiniShowcaseEditContainer
{
	margin-left: ${414+n.x}px;
	margin-bottom: ${90-n.y}px;
}
`),t.join(`
`)}function Cn({x:e,y:t}){return`/* GridStudio: the chat of the main menu moved. */
DOTADashboard.NoEmbedChatInPage #Chat,
.AspectRatio16x10 #Chat,
.AspectRatio16x10.NoEmbedChatInPage #Chat,
.AspectRatio4x3.NoEmbedChatInPage #Chat
{
	margin-left: ${e>0?2*e:0}px;
	margin-right: ${e<0?28-2*e:28}px;
	margin-bottom: ${130-t}px;
}
`}function wn(e,t){let n=e,r=t.map(e=>{let t=RegExp(`\\n[ \\t]*<RadioButton id="${fn[e]}"[\\s\\S]*?<\\/RadioButton>`).exec(n)?.[0];if(!t)throw Error(`В dashboard.xml нет вкладки ${fn[e]}.`);return n=n.replace(t,``),t}),i=/(<RadioButton id="TopBarHome"[\s\S]*?<\/RadioButton>)/;if(!i.test(n))throw Error(`В dashboard.xml нет логотипа Dota в верхней панели.`);return n.replace(i,`$1${r.join(``)}`)}var Tn=e=>Br(e),En=({x:e,y:t})=>`/* GridStudio: the news column moved. */\n#FrontpageContents\n{\n\tmargin-right: ${-e}px;\n\tmargin-top: ${t}px;\n}\n`;function Dn(e){let t=e.replace(/(\n[ \t]*)<\/styles>/,`$1\t<include src="s2r://${Zt}" />$1</styles>`);if(t===e)throw Error(`В dashboard_page_home.xml не найден блок <styles>.`);return t}function On(e){let t=e.replace(`onnavigatedto="DOTASetFriendsMenuVisible( true )"`,`onnavigatedto="DOTASetFriendsMenuVisible( false )"`);if(t===e)throw Error(`В dashboard_page_home.xml не найдено, где Dota открывает список друзей.`);return t}function kn(e){let t=e.replace(/\n?[ \t]*<Panel id="TodayPages"[\s\S]*?\n[ \t]*<\/Panel>(?=\n[ \t]*<\/DOTAHomePage>)/,``);if(t===e)throw Error(`В dashboard_page_home.xml не найден блок #TodayPages.`);return t}var An=`panorama/layout/dashboard_page_hero_new_v2.vxml_c`,jn=`panorama/styles/gridstudio_hero_background.vcss_c`,Mn=`panorama/videos/gridstudio_hero_background.webm`,Nn=.6,Pn=`/* GridStudio: a video behind the hero instead of Valve's seasonal picture. */
.DashboardPage #HeroLoadoutBackgroundImageContainer
{
	background-color: black;
	blur: gaussian(0px);
	saturation: 1;
}

.DashboardPage #HeroLoadoutBackgroundImageContainer #HeroLoadoutBackgroundImage
{
	visibility: collapse;
}

#GridStudioHeroMovie
{
	width: 100%;
	height: 100%;
	opacity: ${Nn};
	transition-property: opacity, transform;
	transition-duration: 1s;
	transition-timing-function: cubic-bezier(0, 1, 0, 1);
}

.EnableHeroCustomize #GridStudioHeroMovie
{
	opacity: 0.1;
	transform: translateX( -60px );
}
`,Fn=e=>Math.round(e*255).toString(16).padStart(2,`0`),In=`/* GridStudio: the menu's video behind the hero instead of Valve's seasonal picture (seen through the page). */
.DashboardPage #HeroLoadoutBackgroundImageContainer
{
	background-color: #000000${Fn(.4)};
	blur: gaussian(0px);
	saturation: 1;
	transition-property: background-color;
	transition-duration: 1s;
	transition-timing-function: cubic-bezier(0, 1, 0, 1);
}

.DashboardPage #HeroLoadoutBackgroundImageContainer #HeroLoadoutBackgroundImage
{
	visibility: collapse;
}

.EnableHeroCustomize #HeroLoadoutBackgroundImageContainer
{
	background-color: #000000${Fn(.9)};
}
`,Ln=e=>e?Pn:In,Rn=`<include src="s2r://panorama/styles/hero_loadout_background_images.vcss_c" />`,zn=/(<Panel id="HeroLoadoutBackgroundImageContainer" hittest="false">\n)/,Bn=/(<DOTAHeroPageNewV2 [^>]*?) hidebackground="true"/;function Vn(e,t=null){if(e.split(Rn).length!==2||!zn.test(e)||(e.match(new RegExp(Bn.source,`g`))||[]).length!==1)throw Error(`В dashboard_page_hero_new_v2.xml не найден фон за героем.`);let n=e.replace(Rn,`${Rn}\n\t\t<include src="s2r://${jn}" />`);return t?n.replace(zn,`$1\t\t\t<MoviePanel id="GridStudioHeroMovie" src="s2r://${t}" repeat="true" autoplay="onload" hittest="false" />\n`):n.replace(Bn,`$1`)}var Hn=`panorama/layout/dashboard_page_heroes.vxml_c`,Un=`panorama/styles/gridstudio_grid.vcss_c`,Wn=`panorama/videos/gridstudio_grid_background.webm`,Gn=Object.freeze({max:.9,default:.5}),Kn=`<include src="s2r://panorama/styles/dashboard_page_heroes.vcss_c" />`,qn=`<DOTAHeroesPage class="DashboardPage" defaultfocus="HeroGrid">`;function Jn(e,t){if(e.split(Kn).length!==2||e.split(qn).length!==2)throw Error(`В dashboard_page_heroes.xml не найдена страница «Герои».`);let n=t?`<MoviePanel id="GridStudioGridMovie" src="s2r://${Wn}" repeat="true" autoplay="onload" hittest="false" />`:`<Panel id="GridStudioGridVeil" hittest="false" />`;return e.replace(Kn,()=>`${Kn}\n\t\t<include src="s2r://${Un}" />`).replace(qn,()=>`${t?qn.replace(`>`,` hidebackground="true">`):qn}\n\t\t${n}`)}var Yn=e=>Math.round(Math.max(0,Math.min(Gn.max,Number(e)||0))*255).toString(16).padStart(2,`0`),Xn=e=>`/* GridStudio: the background under the hero grid. */
#GridStudioGridMovie,
#GridStudioGridVeil
{
	width: 100%;
	height: 1080px;
	margin-top: -120px;
}
${e==null?``:`
#GridStudioGridVeil
{
	background-color: #000000${Yn(e)};
}
`}`,Zn=`panorama/layout/showcase/dashboard_page_showcase.vxml_c`,Qn=`panorama/styles/gridstudio_profile.vcss_c`,$n=Object.freeze({stratz:`panorama/images/gridstudio/stratz.vsvg_c`,dotabuff:`panorama/images/gridstudio/dotabuff.vsvg_c`}),er=Object.freeze([{id:`Stratz`,icon:`stratz`,label:`STRATZ`,url:`https://stratz.com/players/`},{id:`Dotabuff`,icon:`dotabuff`,label:`DOTABUFF`,url:`https://www.dotabuff.com/players/`}]),tr=Object.freeze([`menu`,`dim`,`hide`]),nr=.7,rr=`<include src="s2r://panorama/styles/showcase/dashboard_page_showcase.vcss_c" />`,ir=`<DOTAShowcasePage class="DashboardPage">`,ar=`						</Panel>
					</Panel>
				</Panel>
			</Panel>
			<Label id="PendingApprovalLabel"`;function or(e,{links:t=!0,bg:n=`menu`}={}){if(e.split(rr).length!==2||e.split(ar).length!==2||e.split(ir).length!==2)throw Error(`В dashboard_page_showcase.xml не найдена строка статуса профиля.`);if(!tr.includes(n))throw Error(`Неизвестный фон профиля: ${n}`);let r=er.map(({id:e,icon:t,label:n,url:r})=>`						<Button id="GridStudio${e}" class="GridStudioStatsLink" onactivate="$.DispatchEvent( 'ExternalBrowserGoToURL', '${r}' + $.Localize( '{s:account_id}', $.GetContextPanel() ) );">
							<Image src="s2r://${$n[t].replace(/_c$/,``)}" texturewidth="48px" textureheight="48px" scaling="stretch-to-fit-preserve-aspect" hittest="false" />
							<Label text="${n}" hittest="false" />
						</Button>`).join(`
`),i=n===`hide`?ir.replace(`>`,` hidebackground="true">`):n===`dim`?`${ir}\n\t\t<Panel id="GridStudioProfileVeil" hittest="false" />`:ir,a=e.replace(rr,()=>`${rr}\n\t\t<include src="s2r://${Qn}" />`).replace(ir,()=>i);return t?a.replace(ar,()=>`						</Panel>
					</Panel>
					<Panel id="GridStudioStatsLinks" hittest="false">
${r}
					</Panel>
				</Panel>
			</Panel>
			<Label id="PendingApprovalLabel"`):a}var sr=`/* GridStudio: buttons to the player's Stratz and Dotabuff pages, under the status line. */
#GridStudioStatsLinks
{
	flow-children: right;
	margin-top: 22px;
}

.GridStudioStatsLink
{
	flow-children: right;
	height: 28px;
	margin-right: 8px;
	padding: 0px 10px 0px 5px;
	background-color: #0d0f18b0;
	border: 1px solid rgba( 235, 247, 255, 0.07 );
	transition-property: background-color, border;
	transition-duration: 0.15s;
	transition-timing-function: ease-in-out;
}

.GridStudioStatsLink:hover
{
	background-color: #171b28e0;
	border: 1px solid rgba( 235, 247, 255, 0.18 );
}

.GridStudioStatsLink Image
{
	width: 18px;
	height: 18px;
	vertical-align: center;
	margin-right: 7px;
	saturation: 0.8;
	transition-property: saturation;
	transition-duration: 0.15s;
}

.GridStudioStatsLink:hover Image
{
	saturation: 1;
}

.GridStudioStatsLink Label
{
	vertical-align: center;
	font-size: 14px;
	color: #B0BCC2;
	text-transform: uppercase;
	letter-spacing: 1px;
	text-shadow: 0px 1px 5px #000000;
	transition-property: color;
	transition-duration: 0.15s;
}

.GridStudioStatsLink:hover Label
{
	color: #ffffff;
}

.GridStudioStatsLink:active Label
{
	transform: translateY( 1px );
}
`,cr=`/* GridStudio: the menu's background darker under the profile. */
#GridStudioProfileVeil
{
	width: 100%;
	height: 1080px;
	margin-top: -120px;
	background-color: #000000${Math.round(nr*255).toString(16).padStart(2,`0`)};
}
`,lr=(e,t)=>[e&&sr,t===`dim`&&cr].filter(Boolean).join(`
`)||`/* GridStudio */
`,ur=`panorama/layout/loading_screen_background_image.vxml_c`,dr=`panorama/styles/gridstudio_loading.vcss_c`,fr=`panorama/videos/gridstudio_loading.webm`,pr=`<include src="s2r://panorama/styles/loading_screen_background_image.vcss_c" />`,mr=`<Panel id="LoadPanel" />`,hr=`/* GridStudio: a video on the loading screen. */
#GridStudioLoadingMovie
{
	width: 100%;
	height: 100%;
}
`;function gr(e,t){if(e.split(pr).length!==2||e.split(mr).length!==2)throw Error(`В loading_screen_background_image.xml не найден экран загрузки.`);return e.replace(pr,()=>`${pr}\n\t\t<include src="s2r://${dr}" />`).replace(mr,()=>`${mr}\n\t\t<MoviePanel id="GridStudioLoadingMovie" src="s2r://${t}" repeat="true" autoplay="onload" hittest="false" />`)}var _r=Object.freeze({collection:[`#TopBarCollection`],watch:[`#TopBarWatch`],learn:[`#TopBarLearn`],mods:[`#TopBarMods`],shards:[`#ShardsButton`],armory:[`#TopBarArmory`],plus:[`#TopBarPlus`,`#PlusButtonParticlesOverlay`]}),vr=`panorama/styles/gridstudio_menu_hide.vcss_c`,yr=e=>`/* GridStudio: top bar buttons the user hid. */
${e.flatMap(e=>_r[e]).join(`,
`)}
{
	visibility: collapse;
}
`,br=/(\n\t<\/styles>)/;function xr(e,t){if(!br.test(e))throw Error(`В dashboard.xml не найдены стили.`);if(t.includes(`panorama/styles/gridstudio_menu_hide.vcss_c`)){for(let t of Object.values(_r))for(let n of t)if(!e.includes(`id="${n.slice(1)}"`))throw Error(`В dashboard.xml нет ${n}.`)}if(t.includes(`panorama/styles/gridstudio_menu_glass.vcss_c`)&&!(e.includes(`id="TopBarBackground"`)&&e.includes(`class="TopPixelFix"`)))throw Error(`В dashboard.xml нет подложки верхней панели.`);if(t.includes(`panorama/styles/gridstudio_menu_glass.vcss_c`)&&!e.includes(`<Panel id="FriendlistBottom">`))throw Error(`В dashboard.xml нет панели группы.`);return e.replace(br,()=>`${t.map(e=>`\n\t\t<include src="s2r://${e}" />`).join(``)}\n\t</styles>`)}var Sr=Object.freeze({bar:100,friends:100,news:100,header:100,showcase:100,party:100}),Cr=Object.freeze(Object.keys(Sr)),wr=`panorama/styles/gridstudio_menu_glass.vcss_c`,Tr=`panorama/layout/friend_menu.vxml_c`,Er=`panorama/styles/gridstudio_friends_glass.vcss_c`,Dr=`panorama/layout/showcase/mini_showcase.vxml_c`,Or=`panorama/styles/gridstudio_mini_profile_glass.vcss_c`,kr=e=>e==null||e===``||!Number.isFinite(Number(e))?100:Math.max(0,Math.min(100,Math.round(Number(e)))),Ar=e=>Object.fromEntries(Cr.map(t=>[t,kr(e?.[t])])),jr=e=>Object.values(Ar(e)).some(e=>e<100),Mr=Object.freeze([[`.LeftRailContain`,`000000`,254],[`.OnHomePage .LeftRailContain`,`000000`,238],[`.Season_MonsterHunter .LeftRailContain`,`0b0c12`,249],[`.Season_Dark_Carnival .LeftRailContain`,`090706`,249],[`#FriendsPanelHeader`,`000000`,255,`black`]].map(Object.freeze)),Nr=(e,t)=>Math.round(e*t/100).toString(16).padStart(2,`0`),Pr=e=>`/* GridStudio: the top bar's ground at ${e} percent, so the menu background shows through. */
#TopBarBackground,
#TopBarContent .TopPixelFix
{
	opacity: ${(e/100).toFixed(2)};
}
`,Fr=e=>`/* GridStudio: the friends rail's ground at ${e} percent, so the menu background shows through. */
${Mr.map(([t,n,r],i)=>`${t}
{
	background-color: #${n}${Nr(r,e)};${i?``:`
	box-shadow: fill #000000${Nr(51,e)} 0px 0px 24px 0px;`}
}
`).join(`
`)}`,Ir=Object.freeze([[`#FriendlistBottom`,`3D4144`,80],[`.OnHomePage #FriendlistBottom`,`3D4144`,144]].map(Object.freeze)),Lr=e=>`/* GridStudio: the party bar's ground at ${e} percent, so the menu background shows through. */
${Ir.map(([t,n,r],i)=>`${t}
{${i?``:`
	background-img-opacity: ${(e/100).toFixed(2)};`}
	border: 1px solid #${n}${Nr(r,e)};
}
`).join(`
`)}`,Rr=Object.freeze({width:388,cell:330,top:Object.freeze([0,484]),bottom:Object.freeze([500,734]),shadow:`0px 6px 48px -4px rgba(0, 0, 0, 0.5)`}),zr=(e,t,n)=>((n<0?Math.floor:Math.ceil)(e/t*1e4)/1e4).toFixed(4),Br=e=>{let{width:t,cell:n,top:r,bottom:i}=Rr,a=i[1];return`/* GridStudio: the news column at ${e} percent, so the menu background shows through. */
#RightColumn
{
	width: ${t}px;
	opacity: ${(e/100).toFixed(2)};
	opacity-brush: gradient( linear, 0% 0%, 100% 0%, from( white ), color-stop( ${zr(n,t,1)}, white ), color-stop( ${zr(n+1,t,1)}, #ffffff00 ), to( #ffffff00 ) );
}

/* The cards' shadows stay out of the gap between them (and, on the right, of the column's free edge). */
#FrontpageContents
{
	height: ${a}px;
	opacity-brush: gradient( linear, 0% 0%, 0% 100%, from( white ), color-stop( ${zr(r[1],a,1)}, white ), color-stop( ${zr(r[1]+1,a,1)}, #ffffff00 ), color-stop( ${zr(i[0]-1,a,-1)}, #ffffff00 ), color-stop( ${zr(i[0],a,-1)}, white ), to( white ) );
}

#FrontpageContents .FrontpageCell
{
	box-shadow: 0px 6px 48px -4px rgba( 0, 0, 0, 0 );
}
`},Vr=(e,t)=>[e<100&&`/* GridStudio: the mini-profile's header row, its ground at ${e} percent (the avatar, the name and the medal stay). */
.LeftRailContain .Header
{
	background-color: #000000${Nr(255,e)};
	background-img-opacity: ${(e/100).toFixed(2)};
	border-bottom: 1px solid #000000${Nr(255,e)};
}
`,t<100&&`/* GridStudio: the mini-profile's picture at ${t} percent, whole, so the menu background shows through. */
.LeftRailContain .ShowcaseData
{
	opacity: ${(t/100).toFixed(2)};
}
`].filter(Boolean).join(`
`),Hr=e=>{let t=Ar(e);return{bar:t.bar<100?Pr(t.bar):``,party:t.party<100?Lr(t.party):``,dashboard:[t.bar<100&&Pr(t.bar),t.party<100&&Lr(t.party)].filter(Boolean).join(`
`),friends:t.friends<100?Fr(t.friends):``,home:t.news<100?Br(t.news):``,miniProfile:Vr(t.header,t.showcase)}},Ur=`<include src="s2r://panorama/styles/friend_menu_home.vcss_c" />`;function Wr(e){if(e.split(Ur).length!==2||!e.includes(`<Panel class="LeftRailContain">`)||!e.includes(`<Panel id="FriendsPanelHeader">`))throw Error(`В friend_menu.xml не найдена панель друзей.`);return e.replace(Ur,()=>`${Ur}\n\t\t<include src="s2r://${Er}" />`)}var Gr=`<include src="s2r://panorama/styles/showcase/mini_showcase.vcss_c" />`;function Kr(e){if(e.split(Gr).length!==2||!e.includes(`<Panel class="Header">`)||!e.includes(`<AsyncDataPanel class="ShowcaseData"`))throw Error(`В mini_showcase.xml не найден мини-профиль.`);return e.replace(Gr,()=>`${Gr}\n\t\t<include src="s2r://${Or}" />`)}Object.freeze([`panorama/layout/dashboard.vxml_c`,`panorama/layout/dashboard_page_home.vxml_c`,Zt,$t,Bt,Vt,Wt,zt,An,jn,Mn,Hn,Un,Wn,Zn,Qn,...Object.values($n),ur,dr,fr,vr,wr,Tr,Er,Dr,Or,ve,xe,xn,on,ye,rt,it]),Object.freeze([zt,Mn,Wn,fr]);function qr({video:e,dashboard:t,home:n=null,frontpage:r=null,widgets:i=null,theme:a=null,news:s=null,hero:c=null,event:l=null,profile:u=null,grid:d=null,loading:f=null,hide:p=[],glass:m=null,friends:h=null,miniProfile:g=null,friendsClosed:_=!1,valve:v=null,contents:y=null,banners:b=null,lastmatch:x=null,meta:S=null,md5:C}){let w=n?s?Object.keys(Qt).filter(e=>s[e]===!1):Object.keys(Qt):[],T=w.length===Object.keys(Qt).length,E=Object.keys(_r).filter(e=>p.includes(e)),D=Ar(m),O=Hr(D);if(!e&&(c&&!c.video||f&&!f.video))throw Error(`Без фона меню видео меню негде взять.`);if(D.friends<100&&!h)throw Error(`Для прозрачной панели друзей нужен friend_menu.xml.`);if((D.header<100||D.showcase<100)&&!g)throw Error(`Для прозрачного мини-профиля нужен mini_showcase.xml.`);if(D.news<100&&!n)throw Error(`Для прозрачных новостей нужен dashboard_page_home.xml.`);let k=a||{},A=k[`panorama/styles/frontpage_contents.vcss_c`]||r;if(w.length&&!T&&!A)throw Error(`Чтобы скрыть одну карточку новостей, нужен frontpage_contents.css.`);if(i?.made&&!n)throw Error(`Для виджетов нужен dashboard_page_home.xml.`);if(_&&!n)throw Error(`Чтобы закрыть список друзей, нужен dashboard_page_home.xml.`);let j=_n(v),M=yn(j.chat)||yn(j.friends),N=j.tabs.join()!==dn.join(),P=!!n&&!T&&yn(j.news),F={carnival:{...j.cards.carnival,icon:j.cards.carnival.icon&&!w.includes(`carnival`)},season:{...j.cards.season,icon:j.cards.season.icon&&!w.includes(`season`)}},ee=n&&!T&&(!w.includes(`carnival`)&&vn(F.carnival)||!w.includes(`season`)&&vn(F.season));if((F.carnival.icon||F.season.icon)&&(!y||!b))throw Error(`Для карточек-значков нужны frontpage_contents.xml и карточки Valve.`);let I=[E.length&&`panorama/styles/gridstudio_menu_hide.vcss_c`,O.dashboard&&`panorama/styles/gridstudio_menu_glass.vcss_c`,M&&`panorama/styles/gridstudio_menu_layout.vcss_c`].filter(Boolean),L=T?100:D.news,R=e?Gt(t,l):null,te=e?Xt(R?Yt(t,R):t):t,ne=I.length?xr(te,I):te,re=N?wn(ne,j.tabs):ne,z=e?[$(`panorama/layout/dashboard.vxml_c`,re,!0),$(Bt,Ht(R)),$(Vt,Ut(R)),{path:zt,data:e}]:I.length||N?[$(`panorama/layout/dashboard.vxml_c`,re,!0)]:[];R&&z.splice(3,0,$(Wt,qt(R,T)));let ie=T?kn(n):L<100||P?Dn(n):null,B=i?.made||null,ae=_?On(ie||n):ie;(ae||B)&&z.splice(1,0,$(`panorama/layout/dashboard_page_home.vxml_c`,B?Ue(ae||n,B):ae,!0),...!T&&(L<100||P)?[$(Zt,[L<100&&Tn(L),P&&En(j.news)].filter(Boolean).join(`
`))]:[]);let oe=!T&&(w.length>0||ee);if(oe&&!A)throw Error(`Для карточек новостей нужен frontpage_contents.css.`);oe&&z.push($($t,en(A,w,F),!0)),(F.carnival.icon||F.season.icon)&&z.push($(on,un(y,b,{carnival:F.carnival.icon,season:F.season.icon}),!0));let se=!!i?.made?.lastMatch;if(se&&!(k[`panorama/styles/frontpage_lastmatch.vcss_c`]||x))throw Error(`Для «Последнего матча» нужен frontpage_lastmatch.css.`);se&&z.push($(ye,`${(k[`panorama/styles/frontpage_lastmatch.vcss_c`]||x).trimEnd()}\n\n${be}`,!0));for(let[e,t]of Object.entries(k))(e!==`panorama/styles/frontpage_contents.vcss_c`||!oe)&&(e!==`panorama/styles/frontpage_lastmatch.vcss_c`||!se)&&z.push($(e,t,!0));if(B){z.push($(ve,B.style)),B.script&&z.push({path:xe,data:Ve(B.script)});for(let e of i.media||[])Ce(e.path)&&z.push({path:e.path,data:e.data})}c&&(z.push($(An,Vn(c.page,c.video?Mn:null),!0),$(jn,Ln(!!c.video))),c.video&&z.push({path:Mn,data:c.video}));let V=S?Ct(S,{page:d?Jn(d.page,!!d.video):S.page,pregame:S.pregame,logo:S.logo}):[],ce=V.find(e=>e.path===Hn);d&&(z.push($(Hn,ce?ce.text:Jn(d.page,!!d.video),!0),$(Un,Xn(d.video?null:d.dim??Gn.default))),d.video&&z.push({path:Wn,data:d.video}));for(let e of V)e.path===`panorama/layout/dashboard_page_heroes.vxml_c`?d||z.push($(Hn,e.text,!0)):z.push(e.text?$(e.path,e.text):e);let H=u?.links!==!1,le=u?.bg??`menu`;return u&&(H||le!==`menu`)&&z.push($(Zn,or(u.page,{links:H,bg:le}),!0),$(Qn,lr(H,le)),...H?Object.entries($n).map(([e,t])=>$(t,u.icons[e])):[]),f&&(z.push($(ur,gr(f.page,f.video?fr:zt),!0),$(dr,hr)),f.video&&z.push({path:fr,data:f.video})),E.length&&z.push($(vr,yr(E))),O.dashboard&&z.push($(wr,O.dashboard)),M&&z.push($(xn,Sn(j))),O.friends&&z.push($(Tr,Wr(h),!0),$(Er,O.friends)),O.miniProfile&&z.push($(Dr,Kr(g),!0),$(Or,O.miniProfile)),z.length?o(z.filter((e,t)=>z.findIndex(t=>t.path===e.path)===t),{version:2,md5:C}):null}export{I as $,qe as A,le as B,bn as C,pt as D,ft as E,B as F,$e as G,me as H,ce as I,he as J,fe as K,z as L,V as M,ae as N,Ye as O,se as P,ee as Q,ie as R,At as S,ut as T,nt as U,tt as V,_e as W,we as X,ge as Y,He as Z,Gt as _,Sr as a,Mt as b,Ot as c,kt as d,It as f,Lt as g,qr as h,Nt as i,Ke as j,We as k,hn as l,Rt as m,Gn as n,_r as o,jr as p,de as q,Nn as r,Dt as s,Cr as t,tr as u,Ft as v,lt as w,_n as x,Ar as y,H as z};