import{r as n}from"./vendor-react-DeBO1Ysa.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _=r=>r.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),i=(...r)=>r.filter((o,a,c)=>!!o&&o.trim()!==""&&c.indexOf(o)===a).join(" ").trim();/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var u={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=n.forwardRef(({color:r="currentColor",size:o=24,strokeWidth:a=2,absoluteStrokeWidth:c,className:l="",children:e,iconNode:F,...t},p)=>n.createElement("svg",{ref:p,...u,width:o,height:o,stroke:r,strokeWidth:c?Number(a)*24/Number(o):a,className:i("lucide",l),...t},[...F.map(([d,m])=>n.createElement(d,m)),...Array.isArray(e)?e:[e]]));/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b=(r,o)=>{const a=n.forwardRef(({className:c,...l},e)=>n.createElement(y,{ref:e,iconNode:o,className:i(`lucide-${_(r)}`,c),...l}));return a.displayName=`${r}`,a},h=[{id:"clinical-jade",name:"Clinical Jade (Default)",tagline:"Botanical jade & deep navy ink for high-trust clinical clarity",color_primary:"#0F766E",color_secondary:"#0B1324",color_accent:"#0D9488",color_background:"#F7FAF9",color_surface:"#FFFFFF",color_text:"#0B1324"},{id:"apothecary-cobalt",name:"Apothecary Cobalt",tagline:"Precision cobalt & midnight slate for modern hospital pharmacies",color_primary:"#1D4ED8",color_secondary:"#0F172A",color_accent:"#0284C7",color_background:"#F8FAFC",color_surface:"#FFFFFF",color_text:"#0F172A"},{id:"botanical-sage",name:"Botanical Sage",tagline:"Forest sage & warm linen for neighborhood apothecaries",color_primary:"#15803D",color_secondary:"#0D261B",color_accent:"#16A34A",color_background:"#F8FAF8",color_surface:"#FFFFFF",color_text:"#111827"},{id:"editorial-charcoal",name:"Editorial Charcoal",tagline:"Obsidian slate & warm paper for authoritative editorial presence",color_primary:"#1E293B",color_secondary:"#090D16",color_accent:"#0369A1",color_background:"#FAF9F6",color_surface:"#FFFFFF",color_text:"#0F172A"},{id:"royal-sapphire",name:"Royal Sapphire Care",tagline:"Deep sapphire & crisp mist for institutional pharmacy portals",color_primary:"#3730A3",color_secondary:"#1E1B4B",color_accent:"#0284C7",color_background:"#F8FAFC",color_surface:"#FFFFFF",color_text:"#0F172A"}];function A(r){const o=(r==null?void 0:r.color_primary)||"#0F766E",a=(r==null?void 0:r.color_secondary)||"#0B1324",c=(r==null?void 0:r.color_accent)||"#0D9488",l=(r==null?void 0:r.color_background)||"#F7FAF9",e=(r==null?void 0:r.color_surface)||"#FFFFFF",F=(r==null?void 0:r.color_text)||"#0B1324";return{"--p-primary":o,"--p-secondary":a,"--p-accent":c,"--p-bg":l,"--p-surface":e,"--p-text":F,"--p-primary-soft":`color-mix(in srgb, ${o} 11%, transparent)`,"--p-primary-border":`color-mix(in srgb, ${o} 26%, transparent)`,"--p-primary-deep":`color-mix(in srgb, ${o} 68%, #071917)`,"--p-primary-darker":`color-mix(in srgb, ${o} 48%, #051211)`}}export{h as C,b as c,A as g};
