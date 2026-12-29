import{r as W,j as e}from"./vendor-react-DeBO1Ysa.js";import{H as G}from"./vendor-inertia-Lo-o1zQP.js";import{A as z}from"./AdminLayout-2ij5lIC5.js";import{S as F}from"./shield-check-COBDpkYp.js";import{G as A}from"./globe-xa5QP2Rr.js";import{P as Q}from"./phone-B6BOnSS9.js";import{L as N}from"./loader-circle-C6J-01s8.js";import{D as C}from"./download-CW8UU45P.js";import{P as O}from"./printer-Bzrad45N.js";import"./palettes-Cb0LGbDz.js";import"./app-CqQ_0CXK.js";import"./vendor-motion-CrWGajSg.js";import"./building-2-DnXttbAq.js";import"./file-badge-BIaM0OWI.js";import"./pill-DU9V3sR9.js";import"./sparkles-sO7hvQlE.js";import"./x-BJQO87sq.js";import"./circle-check-BmpenQ8z.js";import"./circle-alert-CXT9rI_n.js";const T={dark:{label:"Dark Matte",card:"bg-[#111315] text-white border border-white/10",text:"text-white",muted:"text-white/65",divider:"border-white/15",badge:"bg-white/10 text-white border-white/15",svgBg:"#111315",svgBorder:"rgba(255,255,255,0.12)",svgText:"#ffffff",svgMuted:"rgba(255,255,255,0.68)",svgDivider:"rgba(255,255,255,0.16)",svgBadgeBg:"rgba(255,255,255,0.10)",svgBadgeText:"#ffffff",svgBadgeBorder:"rgba(255,255,255,0.18)"},emerald:{label:"Emerald Brand",card:"text-white border border-white/15",text:"text-white",muted:"text-white/75",divider:"border-white/20",badge:"bg-white/15 text-white border-white/20",svgBg:"url(#emeraldGrad)",svgBorder:"rgba(255,255,255,0.16)",svgText:"#ffffff",svgMuted:"rgba(255,255,255,0.78)",svgDivider:"rgba(255,255,255,0.22)",svgBadgeBg:"rgba(255,255,255,0.15)",svgBadgeText:"#ffffff",svgBadgeBorder:"rgba(255,255,255,0.22)"},light:{label:"Clean White",card:"bg-white text-slate-900 border border-slate-200",text:"text-slate-900",muted:"text-slate-500",divider:"border-slate-200",badge:"bg-[#0a6e58]/10 text-[#0a6e58] border-[#0a6e58]/20",svgBg:"#ffffff",svgBorder:"#e2e8f0",svgText:"#0f172a",svgMuted:"#64748b",svgDivider:"#e2e8f0",svgBadgeBg:"rgba(10,110,88,0.10)",svgBadgeText:"#0a6e58",svgBadgeBorder:"rgba(10,110,88,0.22)"}};function b(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}function V(t){const m=t.match(/viewBox=["']([^"']+)["']/i),h=t.match(/\bwidth=["'](\d+(?:\.\d+)?)/i),d=t.match(/\bheight=["'](\d+(?:\.\d+)?)/i),g=(m==null?void 0:m[1])||`0 0 ${(h==null?void 0:h[1])||"280"} ${(d==null?void 0:d[1])||"280"}`,s=t.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);return{viewBox:g,inner:s?s[1]:t}}async function Y(t){try{const m=await fetch(t);if(!m.ok)return null;const h=await m.blob(),d=await new Promise((s,o)=>{const a=new FileReader;a.onload=()=>s(String(a.result)),a.onerror=()=>o(new Error("Failed to read logo")),a.readAsDataURL(h)}),g=await new Promise(s=>{const o=new Image;o.onload=()=>s({width:o.naturalWidth||200,height:o.naturalHeight||72}),o.onerror=()=>s({width:200,height:72}),o.src=d});return{dataUrl:d,...g}}catch{return null}}function pe({settings:t,targetUrl:m,qrSvg:h}){const[d,g]=W.useState("dark"),[s,o]=W.useState(null),a=T[d],f=(t==null?void 0:t.pharmacy_name)||"Pharmacy Portal",w=t!=null&&t.logo_path?`/storage/${t.logo_path}`:null,y=m.replace(/^https?:\/\//,""),v=t!=null&&t.phone?String(t.phone).trim():"",j=async()=>{const{viewBox:r,inner:l}=V(h),i=w?await Y(w):null;let n="";if(i){const B=Math.min(240/i.width,68/i.height),k=Math.round(i.width*B),S=Math.round(i.height*B),R=Math.max(180,k+48),_=S+26,E=(720-R)/2,L=678;n=`
                <rect x="${E}" y="${L}" width="${R}" height="${_}" rx="20" fill="#ffffff" filter="url(#softShadow)" />
                <image href="${i.dataUrl}" x="${(720-k)/2}" y="${L+13}" width="${k}" height="${S}" preserveAspectRatio="xMidYMid meet" />
            `}else n=`
                <circle cx="${720/2}" cy="726" r="46" fill="${a.svgBadgeBg}" stroke="${a.svgBadgeBorder}" stroke-width="3" />
                <text x="${720/2}" y="736" text-anchor="middle" fill="${a.svgBadgeText}" font-family="Inter, system-ui, sans-serif" font-size="30" font-weight="700">Rx</text>
            `;const p=v?`
                <g transform="translate(${720/2}, 970)">
                    <text text-anchor="middle" fill="${a.svgMuted}" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="500">☎  ${b(v)}</text>
                </g>
            `:"",$=v?934:950,u=b(f),D=b(y),M=f.length>26?28:f.length>18?32:36,H=y.length>38?18:21;return`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="720" height="1040" viewBox="0 0 720 1040">
    <defs>
        <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="30%" y2="100%">
            <stop offset="0%" stop-color="#0f8e6e" />
            <stop offset="65%" stop-color="#064739" />
            <stop offset="100%" stop-color="#03221b" />
        </linearGradient>
        <filter id="softShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.24" />
        </filter>
    </defs>

    <!-- Main Rounded Sticker Card -->
    <rect x="2" y="2" width="716" height="1036" rx="56" fill="${a.svgBg}" stroke="${a.svgBorder}" stroke-width="4" />

    <!-- Heading -->
    <text x="${720/2}" y="138" text-anchor="middle" fill="${a.svgText}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="72" font-weight="500" letter-spacing="-1">Thank you</text>
    <text x="${720/2}" y="198" text-anchor="middle" fill="${a.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="25" font-weight="500" letter-spacing="3.5">SCAN TO VERIFY &amp; CHECK STOCK</text>

    <!-- Crisp White QR Frame -->
    <rect x="148" y="236" width="424" height="424" rx="34" fill="#ffffff" filter="url(#softShadow)" />
    <svg x="176" y="264" width="368" height="368" viewBox="${b(r)}">
        ${l}
    </svg>

    <!-- Logo Pill / Rx Badge -->
    ${n}

    <!-- Pharmacy Name -->
    <text x="${720/2}" y="820" text-anchor="middle" fill="${a.svgText}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="${M}" font-weight="800" letter-spacing="-0.5">${u}</text>

    <!-- Divider -->
    <line x1="68" y1="858" x2="652" y2="858" stroke="${a.svgDivider}" stroke-width="2" />

    <!-- Bottom Info Strip -->
    <text x="${720/2}" y="896" text-anchor="middle" fill="${a.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="21" font-weight="500">🛡  Verified Licenses • Live Medicine Stock</text>
    <text x="${720/2}" y="${$}" text-anchor="middle" fill="${a.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="${H}" font-weight="500">🌐  ${D}</text>
    ${p}
</svg>`},U=async()=>{o("svg");try{const c=await j(),x=new Blob([c],{type:"image/svg+xml;charset=utf-8"}),r=URL.createObjectURL(x),l=document.createElement("a");l.href=r,l.download=`pharmacy-qr-sticker-${d}.svg`,l.click(),URL.revokeObjectURL(r)}finally{o(null)}},I=async()=>{o("png");try{const c=await j(),x=new Blob([c],{type:"image/svg+xml;charset=utf-8"}),r=URL.createObjectURL(x);await new Promise(l=>{const i=new Image;i.onload=()=>{const n=document.createElement("canvas");n.width=1080,n.height=1560;const p=n.getContext("2d");if(p){p.clearRect(0,0,n.width,n.height),p.drawImage(i,0,0,n.width,n.height);const $=n.toDataURL("image/png"),u=document.createElement("a");u.href=$,u.download=`pharmacy-qr-sticker-${d}.png`,u.click()}URL.revokeObjectURL(r),l()},i.onerror=()=>{URL.revokeObjectURL(r),l()},i.src=r})}finally{o(null)}},P=async()=>{var c;o("print");try{const x=await j(),r=document.createElement("iframe");r.style.position="fixed",r.style.right="0",r.style.bottom="0",r.style.width="0",r.style.height="0",r.style.border="0",r.setAttribute("aria-hidden","true"),document.body.appendChild(r);const l=(c=r.contentWindow)==null?void 0:c.document;if(!l){r.remove(),window.print();return}l.open(),l.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${b(f)} - Counter QR Sticker</title>
<style>
    @page {
        size: portrait;
        margin: 0;
    }
    html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
    .sheet {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100vw;
        height: 100vh;
        box-sizing: border-box;
        padding: 12mm;
        page-break-inside: avoid;
        break-inside: avoid;
    }
    svg {
        max-width: 100%;
        max-height: 100%;
        width: auto;
        height: auto;
        display: block;
    }
</style>
</head>
<body>
    <div class="sheet">${x}</div>
</body>
</html>`),l.close(),await new Promise(n=>setTimeout(n,150));const i=r.contentWindow;i&&(i.focus(),i.print()),setTimeout(()=>r.remove(),2e3)}finally{o(null)}};return e.jsxs(z,{title:"QR Code Management",children:[e.jsx(G,{title:"QR Code"}),e.jsxs("div",{className:"mb-6",children:[e.jsx("h2",{style:{fontFamily:"var(--font-display)"},className:"text-2xl font-bold text-slate-900 tracking-tight",children:"Counter QR Sticker"}),e.jsx("p",{className:"text-sm text-slate-500 mt-1",children:"Print or download a branded countertop QR sticker so customers can scan to verify licenses and check live stock."})]}),!(t!=null&&t.is_published)&&e.jsx("div",{className:"mb-6 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800",children:"Your site is currently unpublished. Visitors scanning this QR code will see a setup notice."}),e.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",children:[e.jsx("div",{className:"lg:col-span-7 flex justify-center bg-[#e9eeec] rounded-3xl p-6 sm:p-10 border border-slate-200/80",children:e.jsxs("div",{id:"printable-qr-sticker",style:d==="emerald"?{background:"linear-gradient(165deg, #0f8e6e 0%, #064739 65%, #03221b 100%)"}:void 0,className:`w-full max-w-[360px] rounded-[28px] shadow-[0_24px_60px_rgba(15,23,42,0.22)] px-7 py-8 flex flex-col items-center text-center transition-all duration-300 ${a.card}`,children:[e.jsx("p",{style:{fontFamily:'Georgia, "Times New Roman", serif'},className:`text-4xl italic font-medium tracking-tight leading-none ${a.text}`,children:"Thank you"}),e.jsx("p",{className:`text-sm font-medium tracking-[0.14em] uppercase mt-3 mb-5 ${a.muted}`,children:"Scan to Verify & Check Stock"}),e.jsx("div",{className:"bg-white p-3.5 rounded-2xl shadow-lg mb-5",children:e.jsx("div",{className:"w-[188px] h-[188px] [&>svg]:w-full [&>svg]:h-full",dangerouslySetInnerHTML:{__html:h}})}),e.jsxs("div",{className:"flex flex-col items-center gap-2.5 w-full",children:[w?e.jsx("div",{className:"bg-white rounded-xl px-3.5 py-1.5 shadow-sm max-w-[180px]",children:e.jsx("img",{src:w,alt:f,className:"max-h-9 w-auto object-contain mx-auto"})}):e.jsx("div",{className:`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-sm ${a.badge}`,children:"Rx"}),e.jsx("p",{style:{fontFamily:"var(--font-display)"},className:`text-lg font-bold tracking-tight ${a.text}`,children:f})]}),e.jsxs("div",{className:`w-full mt-5 pt-4 border-t ${a.divider} space-y-2`,children:[e.jsxs("div",{className:`flex items-center justify-center gap-1.5 text-[11px] font-medium ${a.muted}`,children:[e.jsx(F,{className:"w-3.5 h-3.5 shrink-0"}),e.jsx("span",{children:"Verified Licenses • Live Medicine Stock"})]}),e.jsxs("div",{className:`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] ${a.muted}`,children:[e.jsxs("span",{className:"inline-flex items-center gap-1",children:[e.jsx(A,{className:"w-3 h-3 shrink-0"}),y]}),(t==null?void 0:t.phone)&&e.jsxs("span",{className:"inline-flex items-center gap-1 tabular-nums",children:[e.jsx(Q,{className:"w-3 h-3 shrink-0"}),t.phone]})]})]})]})}),e.jsx("aside",{className:"lg:col-span-5 lg:sticky lg:top-[88px] space-y-5",children:e.jsxs("div",{className:"bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5",children:[e.jsxs("div",{children:[e.jsx("h3",{style:{fontFamily:"var(--font-display)"},className:"text-[16px] font-bold text-slate-900",children:"Sticker Style"}),e.jsx("p",{className:"text-xs text-slate-500 mt-0.5",children:"Choose a finish that matches your pharmacy counter."})]}),e.jsx("div",{className:"grid grid-cols-3 gap-2",children:["dark","emerald","light"].map(c=>{const x=d===c;return e.jsx("button",{type:"button",onClick:()=>g(c),className:`h-10 px-3 rounded-full text-xs font-semibold border transition cursor-pointer ${x?"bg-[#0a6e58] text-white border-[#0a6e58] shadow-xs":"bg-[#f4f6f5] text-slate-700 border-slate-200/80 hover:bg-white"}`,children:T[c].label},c)})}),e.jsxs("div",{className:"pt-4 border-t border-slate-100 space-y-1.5",children:[e.jsx("p",{className:"text-xs font-medium text-slate-500",children:"Target URL"}),e.jsx("p",{className:"text-xs font-mono text-slate-800 bg-[#f4f6f5] rounded-xl px-3.5 py-2.5 border border-slate-200/80 break-all",children:m})]}),e.jsxs("div",{className:"space-y-2.5 pt-2",children:[e.jsxs("button",{type:"button",disabled:s!==null,onClick:I,style:{background:"linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)"},className:"w-full h-11 rounded-full text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60",children:[s==="png"?e.jsx(N,{className:"w-4 h-4 animate-spin"}):e.jsx(C,{className:"w-4 h-4"}),e.jsx("span",{children:s==="png"?"Generating PNG...":"Download Sticker PNG (HD)"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2.5",children:[e.jsxs("button",{type:"button",disabled:s!==null,onClick:U,className:"h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60",children:[s==="svg"?e.jsx(N,{className:"w-3.5 h-3.5 animate-spin"}):e.jsx(C,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:s==="svg"?"Generating...":"Download SVG"})]}),e.jsxs("button",{type:"button",disabled:s!==null,onClick:P,className:"h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60",children:[s==="print"?e.jsx(N,{className:"w-3.5 h-3.5 animate-spin"}):e.jsx(O,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:s==="print"?"Preparing...":"Print Sticker"})]})]})]})]})})]})]})}export{pe as default};
