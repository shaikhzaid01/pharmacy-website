import{c as a}from"./palettes-C7xorWp4.js";import{j as n}from"./vendor-react-DeBO1Ysa.js";import{m as t}from"./vendor-motion-BJOe8qkG.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s=[["line",{x1:"4",x2:"20",y1:"12",y2:"12",key:"1e0a9i"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6",key:"1owob3"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18",key:"yk5zj1"}]],p=a("Menu",s);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],l=a("X",c),r=[.22,1,.36,1];function m({pageKey:o,children:i}){return n.jsx(t.div,{initial:{opacity:0,y:6},animate:{opacity:1,y:0},transition:{duration:.24,ease:r},children:i},o)}function x({children:o,className:i="",delay:e=0}){return n.jsx(t.div,{initial:{opacity:0,y:12},whileInView:{opacity:1,y:0},viewport:{once:!0,amount:"some"},transition:{duration:.28,delay:e,ease:r},className:i,children:o})}function f({children:o,className:i="",hover:e=!0}){return n.jsx(t.div,{whileHover:e?{y:-2}:void 0,transition:{type:"spring",stiffness:360,damping:28},style:{backgroundColor:"var(--p-surface)"},className:`rounded-3xl border border-slate-200/90 shadow-xs transition-colors ${i}`,children:o})}export{f as B,p as M,m as P,x as R,l as X};
