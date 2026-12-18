var e=Object.freeze({neutralChroma:.035,primaryChroma:.17,minChroma:.06}),t=e=>/^[a-z0-9_/]+\.css$/.test(e)&&!/^(?:hud\/|dota_hud|custom_game|hero_colors|chat_colors)/.test(e),n=/player|team|radiant|dire|rarity|quality|tier|rank|medal|plus|immortal|arcana|legendary|mythical|rare|uncommon|common|ancient|win|loss|victory|defeat|health|mana|xp|gold/i,r=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,i=e=>e<=.0031308?12.92*e:1.055*e**(1/2.4)-.055;function a(e,t,n){let[i,a,o]=[e,t,n].map(e=>r(e/255)),s=Math.cbrt(.4122214708*i+.5363325363*a+.0514459929*o),c=Math.cbrt(.2119034982*i+.6806995451*a+.1073969566*o),l=Math.cbrt(.0883024619*i+.2817188376*a+.6299787005*o),u=.2104542553*s+.793617785*c-.0040720468*l,d=1.9779984951*s-2.428592205*c+.4505937099*l,f=.0259040371*s+.7827717662*c-.808675766*l;return[u,Math.hypot(d,f),(Math.atan2(f,d)*180/Math.PI+360)%360]}function o(e,t,n){let r=(e+.3963377774*t+.2158037573*n)**3,i=(e-.1055613458*t-.0638541728*n)**3,a=(e-.0894841775*t-1.291485548*n)**3;return[4.0767416621*r-3.3077115913*i+.2309699292*a,-1.2684380046*r+2.6097574011*i-.3413193965*a,-.0041960863*r-.7034186147*i+1.707614701*a]}function s(e,t,n){let r=n*Math.PI/180,a=0,s=t,c=o(e,t*Math.cos(r),t*Math.sin(r)),l=e=>e.every(e=>e>=-1e-4&&e<=1.0001);if(!l(c)){for(let t=0;t<18;t++){let t=(a+s)/2,n=o(e,t*Math.cos(r),t*Math.sin(r));l(n)?(a=t,c=n):s=t}c=o(e,a*Math.cos(r),a*Math.sin(r))}return c.map(e=>Math.round(Math.min(1,Math.max(0,i(Math.min(1,Math.max(0,e)))))*255))}var c=(e,t)=>{let n=Math.abs(e-t)%360;return n>180?360-n:n},l=(e,t,n)=>(e+((t-e+540)%360-180)*n+360)%360;function u(t){let n=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(t));if(!n)throw Error(`Акцент — цвет вида #rrggbb.`);let[,r,i]=a(parseInt(n[1],16),parseInt(n[2],16),parseInt(n[3],16)),{neutralChroma:o,primaryChroma:u,minChroma:d}=e,f=Math.min(u,Math.max(d,r));return(e,t,n,{keep:r=!1}={})=>{let[u,p,m]=a(e,t,n);if(r)return[e,t,n];if(p<o)return s(u,Math.min(.02,f*.18)*Math.min(1,u*4),i);if(p>.1&&(m>120&&m<160||m<35||m>350))return s(u,p,l(m,i,.25));let h=c(m,i)>90&&p>.12;return s(u,Math.min(f*1.15,Math.max(d,f/.12*p)),h?l(i,m,.3):i)}}var d=e=>e.toString(16).padStart(2,`0`);function f(e,t){let r=0,i=(e,n,i,a)=>{let o=t(e,n,i,{keep:a});return(o[0]!==e||o[1]!==n||o[2]!==i)&&r++,o};return{text:e.split(`
`).map(e=>{let t=/^\s*@define\s+([\w-]+)/.exec(e)&&n.test(/^\s*@define\s+([\w-]+)/.exec(e)[1]);return e.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g,(e,n)=>{let r=n.length<=4?[...n].map(e=>e+e).join(``):n,[a,o,s]=[0,2,4].map(e=>parseInt(r.slice(e,e+2),16)),c=r.length===8?r.slice(6):``,[l,u,f]=i(a,o,s,t);return`#${d(l)}${d(u)}${d(f)}${c}`}).replace(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*[\d.]+\s*)?\)/g,(e,n,r,a,o)=>{let[s,c,l]=i(Number(n),Number(r),Number(a),t);return o?`rgba( ${s}, ${c}, ${l}${o.replace(/\s+/g,` `)})`:`rgb( ${s}, ${c}, ${l} )`})}).join(`
`),changed:r}}function p(t){let n=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(t));if(!n)throw Error(`Акцент — цвет вида #rrggbb.`);let[,r,i]=a(parseInt(n[1],16),parseInt(n[2],16),parseInt(n[3],16)),o=Math.min(e.primaryChroma,Math.max(e.minChroma,r)),c=(e,t)=>`#${s(e,t,i).map(d).join(``)}`;return{surface:c(.17,.014),surfaceHigh:c(.23,.02),outline:c(.42,.03),onSurface:c(.93,.012),onSurfaceVariant:c(.76,.025),primary:c(.8,o*.8),onPrimary:c(.26,o*.55),primaryContainer:c(.36,o*.75),onPrimaryContainer:c(.92,o*.3),logo:g(i,r)}}var m=[200,55,42];function h([e,t,n],r){let i=r*Math.PI/180,a=Math.cos(i),o=Math.sin(i),s=[.213+a*.787-o*.213,.715-a*.715-o*.715,.072-a*.072+o*.928,.213-a*.213+o*.143,.715+a*.285+o*.14,.072-a*.072-o*.283,.213-a*.213-o*.787,.715-a*.715+o*.715,.072+a*.928+o*.072],c=e=>Math.min(255,Math.max(0,Math.round(e)));return[c(s[0]*e+s[1]*t+s[2]*n),c(s[3]*e+s[4]*t+s[5]*n),c(s[6]*e+s[7]*t+s[8]*n)]}function g(e,t){let n=0,r=1/0;for(let t=0;t<360;t++){let[,,i]=a(...h(m,t)),o=Math.abs((i-e+540)%360-180);o<r&&(r=o,n=t)}let[,i]=a(...m);return{rotate:n>180?n-360:n,saturation:+Math.min(1,Math.max(.12,t/i)).toFixed(2)}}var _=e=>`#TopBarBackground
{
	background-image: none;
	background-color: ${e.surface};
	height: 64px;
	border-bottom: 1px solid ${e.outline}66;
}

#TopBarBackground #TopBarDefaultBackground,
#TopBarBackground #TopBarPlusBackground,
#TopBarBackground #TopBarArmoryBackground,
#TopBarBackground .TopBarRightBackground
{
	background-image: none;
	background-color: transparent;
}

#HomeButtonMap
{
	visibility: collapse;
}

#SimpleDotaLogo
{
	opacity: 1;
	hue-rotation: ${e.logo.rotate}deg;
	saturation: ${e.logo.saturation};
}

`;function v(e,{topbar:t=!0}={}){let n=e;return{"dashboard.css":`${t?_(n):``}.TopBarMenuItem Label
{
	color: ${n.onSurfaceVariant};
	text-shadow: none;
}

.TopBarMenuItem:hover Label,
.TopBarMenuItem:selected Label
{
	color: ${n.onSurface};
}

.TopBarMenuItem:selected
{
	border-bottom: 3px solid ${n.primary};
}

#DOTAQuitButton
{
	wash-color: ${n.primary};
}

#DOTAQuitButton:hover
{
	wash-color: ${n.onPrimaryContainer};
}
`,"play.css":`.PlayButton
{
	background-image: none;
	background-color: ${n.primary};
	border: 0px;
	border-radius: 24px;
	box-shadow: 0px 6px 18px 0px ${n.primary}44;
}

.PlayButton Label
{
	color: ${n.onPrimary};
	text-shadow: none;
}
`,"frontpage_shared.css":`.FrontpageCell
{
	border-radius: 16px;
}
`,"dotastyles.css":`.PopupButton
{
	background-color: ${n.primaryContainer};
	border-radius: 20px;
}

TextEntry,
DropDown,
DOTASettingsEnumDropDown,
.ButtonBevel,
.ButtonDark
{
	border-radius: 8px;
}

VerticalScrollBar .ScrollThumb,
HTMLVerticalScrollBar .ScrollThumb,
HorizontalScrollBar .ScrollThumb,
HTMLHorizontalScrollBar .ScrollThumb
{
	background-color: ${n.outline};
	border-radius: 4px;
}
`,"gamestyles.css":`.PopupButton,
.PopupButton:active
{
	background-color: ${n.primaryContainer};
	border: 1px solid transparent;
	border-radius: 20px;
}

.PopupButton:enabled:hover
{
	background-color: ${n.primary};
}

.PopupButton:enabled:hover Label
{
	color: ${n.onPrimary};
}
`,"popups/popups_shared.css":`.PopupPanel
{
	background-color: ${n.surface}f2;
	border: 1px solid ${n.outline}88;
	border-radius: 16px;
}
`,"popups/popup_settings_reborn.css":`#SettingsNavigationContainer .SettingsNavigationButton
{
	border-radius: 20px;
}

#SettingsNavigationContainer .SettingsNavigationButton:selected,
#SettingsNavigationContainer .SettingsNavigationButton:hover:selected
{
	background-color: ${n.primaryContainer};
	border: 1px solid transparent;
}

.SettingsTabButton:selected
{
	background-color: ${n.primaryContainer};
	border: 1px solid ${n.primary};
}
`}}var y={"dashboard.css":/#TopBarBackground|#TopBarDefaultBackground|#TopBarArmoryBackground|#TopBarPlusBackground|\.TopBarRightBackground/,"play.css":/\.PlayButton\b|#PlayButton\b/,"dotastyles.css":/\.PopupButton\b/};function b(e,t,{topbar:n=!0}={}){let r=y[e];if(!r||e===`dashboard.css`&&!n)return``;let i=new Set;for(let[,e,n]of t.replace(/\/\*[\s\S]*?\*\//g,``).matchAll(/([^{}]+)\{([^{}]*)\}/g)){let t=e.trim().replace(/\s+/g,` `);r.test(t)&&/background-image\s*:/.test(n)&&!/:hover|:active/.test(t)&&i.add(t)}return[...i].map(e=>`${e.split(`,`).map(e=>e.trim()).join(`,
`)}\n{\n\tbackground-image: none;\n}\n`).join(`
`)}function x(e,t,n,{topbar:r=!0,map:i=u(n),rules:a=v(p(n),{topbar:r})}={}){let o=t.replace(/^\/\*[^\n]*\*\/\r?\n/,``),{text:s,changed:c}=f(o,i),l=[b(e,o,{topbar:r}),a[e]||``].filter(Boolean).join(`
`);return l?{text:`${s.trimEnd()}\n\n/* GridStudio: the theme's own rules. */\n${l}`,changed:c+1}:{text:s,changed:c}}var S=(e,t,{topbar:n=!0}={})=>`/* GridStudio theme ${e.toLowerCase()} ${t}${n?``:` no-topbar`} */\n`,C=/^#[0-9a-f]{6}$/i,w=e=>`panorama/styles/${e.replace(/\.css$/,`.vcss_c`)}`;function T(e){let n=/^panorama\/styles\/([a-z0-9_/]+)\.vcss_c$/.exec(e),r=n&&`${n[1]}.css`;return r&&t(r)&&r!==E?r:null}var E=`custom_ui.css`;function D(e,t,{version:n,drop:r=[],topbar:i=!0}={}){if(!C.test(t))throw Error(`Акцент — цвет вида #rrggbb.`);if(!/^[0-9a-f]{7,40}$/.test(n||``))throw Error(`Нет версии стилей Dota.`);let a=u(t),o=v(p(t),{topbar:i}),s=S(t,n,{topbar:i}),c=new Set(r),l={};for(let[n,r]of Object.entries(e)){let e=w(n);if(!T(e)||c.has(e))continue;let{text:u,changed:d}=x(n,r.replace(/\r\n/g,`
`),t,{topbar:i,map:a,rules:o});d&&!/[^\x00-\x7f]/.test(u)&&(l[e]=s+u)}return l}export{D as n,p as r,C as t};