import{c as r}from"./palettes-BMPz3BPB.js";import{j as n}from"./vendor-react-DeBO1Ysa.js";import{m as t}from"./vendor-motion-BJOe8qkG.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s=[["line",{x1:"4",x2:"20",y1:"12",y2:"12",key:"1e0a9i"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6",key:"1owob3"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18",key:"yk5zj1"}]],l=r("Menu",s);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],p=r("X",d),a=[.22,1,.36,1];function m({pageKey:i,children:e}){return n.jsx(t.div,{initial:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:.24,ease:a},children:e},i)}function v({children:i,className:e="",delay:o=0}){return n.jsx(t.div,{initial:{opacity:0,y:12},whileInView:{opacity:1,y:0},viewport:{once:!0,amount:"some"},transition:{duration:.28,delay:o,ease:a},className:e,children:i})}function x({children:i,className:e="",hover:o=!0}){return n.jsx(t.div,{whileHover:o?{y:-2}:void 0,transition:{type:"spring",stiffness:360,damping:28},style:{backgroundColor:"var(--p-surface)"},className:`rounded-3xl border border-slate-200/90 shadow-xs transition-colors ${e}`,children:i})}function f({children:i,className:e=""}){return n.jsx(t.div,{initial:"hidden",whileInView:"visible",viewport:{once:!0,amount:"some"},variants:{hidden:{},visible:{transition:{staggerChildren:.04}}},className:e,children:i})}function g({children:i,className:e=""}){return n.jsx(t.div,{variants:{hidden:{opacity:0,y:10},visible:{opacity:1,y:0,transition:{duration:.28,ease:a}}},className:e,children:i})}export{x as B,l as M,m as P,v as R,f as S,p as X,g as a};
