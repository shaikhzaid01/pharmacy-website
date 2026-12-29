import{r as L,j as e}from"./vendor-react-DeBO1Ysa.js";import{H as G}from"./vendor-inertia-Lo-o1zQP.js";import{A as E}from"./AdminLayout-BxD4Y25E.js";import{S as F}from"./shield-check-Co_Z_JFR.js";import{G as z}from"./globe-DrsliDfW.js";import{P as A}from"./phone-Dg6qSV_4.js";import{L as W}from"./loader-circle-CWN81y6F.js";import{D as C}from"./download-BN44-451.js";import{P as O}from"./printer-DtdLzmhA.js";import"./palettes-D8O1piED.js";import"./app-fxk-_L6t.js";import"./vendor-motion-CrWGajSg.js";import"./building-2-DeNNIweK.js";import"./file-badge-DAYQhLKk.js";import"./pill-ibI0p9Kk.js";import"./sparkles-C0G9wrgC.js";import"./x-Dk59Om_n.js";import"./circle-check-7j3ewEeZ.js";import"./circle-alert-D0gXvjQi.js";const T={dark:{label:"Dark Matte",card:"bg-[#111315] text-white border border-white/10",text:"text-white",muted:"text-white/65",divider:"border-white/15",badge:"bg-white/10 text-white border-white/15",svgBg:"#111315",svgBorder:"rgba(255,255,255,0.12)",svgText:"#ffffff",svgMuted:"rgba(255,255,255,0.68)",svgDivider:"rgba(255,255,255,0.16)",svgBadgeBg:"rgba(255,255,255,0.10)",svgBadgeText:"#ffffff",svgBadgeBorder:"rgba(255,255,255,0.18)"},emerald:{label:"Emerald Brand",card:"text-white border border-white/15",text:"text-white",muted:"text-white/75",divider:"border-white/20",badge:"bg-white/15 text-white border-white/20",svgBg:"url(#emeraldGrad)",svgBorder:"rgba(255,255,255,0.16)",svgText:"#ffffff",svgMuted:"rgba(255,255,255,0.78)",svgDivider:"rgba(255,255,255,0.22)",svgBadgeBg:"rgba(255,255,255,0.15)",svgBadgeText:"#ffffff",svgBadgeBorder:"rgba(255,255,255,0.22)"},light:{label:"Clean White",card:"bg-white text-slate-900 border border-slate-200",text:"text-slate-900",muted:"text-slate-500",divider:"border-slate-200",badge:"bg-[#0a6e58]/10 text-[#0a6e58] border-[#0a6e58]/20",svgBg:"#ffffff",svgBorder:"#e2e8f0",svgText:"#0f172a",svgMuted:"#64748b",svgDivider:"#e2e8f0",svgBadgeBg:"rgba(10,110,88,0.10)",svgBadgeText:"#0a6e58",svgBadgeBorder:"rgba(10,110,88,0.22)"}};function w(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}function Q(t){const n=t.match(/viewBox=["']([^"']+)["']/i),c=t.match(/\bwidth=["'](\d+(?:\.\d+)?)/i),s=t.match(/\bheight=["'](\d+(?:\.\d+)?)/i),f=(n==null?void 0:n[1])||`0 0 ${(c==null?void 0:c[1])||"280"} ${(s==null?void 0:s[1])||"280"}`,a=t.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);return{viewBox:f,inner:a?a[1]:t}}async function q(t){try{const n=await fetch(t);if(!n.ok)return null;const c=await n.blob(),s=await new Promise((a,i)=>{const r=new FileReader;r.onload=()=>a(String(r.result)),r.onerror=()=>i(new Error("Failed to read logo")),r.readAsDataURL(c)}),f=await new Promise(a=>{const i=new Image;i.onload=()=>a({width:i.naturalWidth||200,height:i.naturalHeight||72}),i.onerror=()=>a({width:200,height:72}),i.src=s});return{dataUrl:s,...f}}catch{return null}}function ge({settings:t,targetUrl:n,qrSvg:c}){const[s,f]=L.useState("dark"),[a,i]=L.useState(null),r=T[s],g=(t==null?void 0:t.pharmacy_name)||"Pharmacy Portal",u=t!=null&&t.logo_path?`/storage/${t.logo_path}`:null,v=n.replace(/^https?:\/\//,""),y=t!=null&&t.phone?String(t.phone).trim():"",k=async()=>{const{viewBox:m,inner:x}=Q(c),l=u?await q(u):null;let o="";if(l){const N=Math.min(240/l.width,68/l.height),$=Math.round(l.width*N),B=Math.round(l.height*N),S=Math.max(180,$+48),H=B+26,_=(720-S)/2,R=678;o=`
                <rect x="${_}" y="${R}" width="${S}" height="${H}" rx="20" fill="#ffffff" filter="url(#softShadow)" />
                <image href="${l.dataUrl}" x="${(720-$)/2}" y="${R+13}" width="${$}" height="${B}" preserveAspectRatio="xMidYMid meet" />
            `}else o=`
                <circle cx="${720/2}" cy="726" r="46" fill="${r.svgBadgeBg}" stroke="${r.svgBadgeBorder}" stroke-width="3" />
                <text x="${720/2}" y="736" text-anchor="middle" fill="${r.svgBadgeText}" font-family="Inter, system-ui, sans-serif" font-size="30" font-weight="700">Rx</text>
            `;const p=y?`
                <g transform="translate(${720/2}, 970)">
                    <text text-anchor="middle" fill="${r.svgMuted}" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="500">☎  ${w(y)}</text>
                </g>
            `:"",j=y?934:950,b=w(g),D=w(v),M=g.length>26?28:g.length>18?32:36,P=v.length>38?18:21;return`<?xml version="1.0" encoding="UTF-8"?>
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
    <rect x="2" y="2" width="716" height="1036" rx="56" fill="${r.svgBg}" stroke="${r.svgBorder}" stroke-width="4" />

    <!-- Heading -->
    <text x="${720/2}" y="138" text-anchor="middle" fill="${r.svgText}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="72" font-weight="500" letter-spacing="-1">Thank you</text>
    <text x="${720/2}" y="198" text-anchor="middle" fill="${r.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="25" font-weight="500" letter-spacing="3.5">SCAN TO VERIFY &amp; CHECK STOCK</text>

    <!-- Crisp White QR Frame -->
    <rect x="148" y="236" width="424" height="424" rx="34" fill="#ffffff" filter="url(#softShadow)" />
    <svg x="176" y="264" width="368" height="368" viewBox="${w(m)}">
        ${x}
    </svg>

    <!-- Logo Pill / Rx Badge -->
    ${o}

    <!-- Pharmacy Name -->
    <text x="${720/2}" y="820" text-anchor="middle" fill="${r.svgText}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="${M}" font-weight="800" letter-spacing="-0.5">${b}</text>

    <!-- Divider -->
    <line x1="68" y1="858" x2="652" y2="858" stroke="${r.svgDivider}" stroke-width="2" />

    <!-- Bottom Info Strip -->
    <text x="${720/2}" y="896" text-anchor="middle" fill="${r.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="21" font-weight="500">🛡  Verified Licenses • Live Medicine Stock</text>
    <text x="${720/2}" y="${j}" text-anchor="middle" fill="${r.svgMuted}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="${P}" font-weight="500">🌐  ${D}</text>
    ${p}
</svg>`},U=async()=>{i("svg");try{const d=await k(),h=new Blob([d],{type:"image/svg+xml;charset=utf-8"}),m=URL.createObjectURL(h),x=document.createElement("a");x.href=m,x.download=`pharmacy-qr-sticker-${s}.svg`,x.click(),URL.revokeObjectURL(m)}finally{i(null)}},I=async()=>{i("png");try{const d=await k(),h=new Blob([d],{type:"image/svg+xml;charset=utf-8"}),m=URL.createObjectURL(h);await new Promise(x=>{const l=new Image;l.onload=()=>{const o=document.createElement("canvas");o.width=1080,o.height=1560;const p=o.getContext("2d");if(p){p.clearRect(0,0,o.width,o.height),p.drawImage(l,0,0,o.width,o.height);const j=o.toDataURL("image/png"),b=document.createElement("a");b.href=j,b.download=`pharmacy-qr-sticker-${s}.png`,b.click()}URL.revokeObjectURL(m),x()},l.onerror=()=>{URL.revokeObjectURL(m),x()},l.src=m})}finally{i(null)}};return e.jsxs(E,{title:"QR Code Management",children:[e.jsx(G,{title:"QR Code"}),e.jsx("style",{children:`
                @media print {
                    body * {
                        visibility: hidden !important;
                    }
                    #printable-qr-sticker,
                    #printable-qr-sticker * {
                        visibility: visible !important;
                    }
                    #printable-qr-sticker {
                        position: fixed !important;
                        top: 50% !important;
                        left: 50% !important;
                        transform: translate(-50%, -50%) !important;
                        box-shadow: none !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        margin: 0 !important;
                    }
                }
            `}),e.jsxs("div",{className:"mb-6",children:[e.jsx("h2",{style:{fontFamily:"var(--font-display)"},className:"text-2xl font-bold text-slate-900 tracking-tight",children:"Counter QR Sticker"}),e.jsx("p",{className:"text-sm text-slate-500 mt-1",children:"Print or download a branded countertop QR sticker so customers can scan to verify licenses and check live stock."})]}),!(t!=null&&t.is_published)&&e.jsx("div",{className:"mb-6 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800",children:"Your site is currently unpublished. Visitors scanning this QR code will see a setup notice."}),e.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",children:[e.jsx("div",{className:"lg:col-span-7 flex justify-center bg-[#e9eeec] rounded-3xl p-6 sm:p-10 border border-slate-200/80",children:e.jsxs("div",{id:"printable-qr-sticker",style:s==="emerald"?{background:"linear-gradient(165deg, #0f8e6e 0%, #064739 65%, #03221b 100%)"}:void 0,className:`w-full max-w-[360px] rounded-[28px] shadow-[0_24px_60px_rgba(15,23,42,0.22)] px-7 py-8 flex flex-col items-center text-center transition-all duration-300 ${r.card}`,children:[e.jsx("p",{style:{fontFamily:'Georgia, "Times New Roman", serif'},className:`text-4xl italic font-medium tracking-tight leading-none ${r.text}`,children:"Thank you"}),e.jsx("p",{className:`text-sm font-medium tracking-[0.14em] uppercase mt-3 mb-5 ${r.muted}`,children:"Scan to Verify & Check Stock"}),e.jsx("div",{className:"bg-white p-3.5 rounded-2xl shadow-lg mb-5",children:e.jsx("div",{className:"w-[188px] h-[188px] [&>svg]:w-full [&>svg]:h-full",dangerouslySetInnerHTML:{__html:c}})}),e.jsxs("div",{className:"flex flex-col items-center gap-2.5 w-full",children:[u?e.jsx("div",{className:"bg-white rounded-xl px-3.5 py-1.5 shadow-sm max-w-[180px]",children:e.jsx("img",{src:u,alt:g,className:"max-h-9 w-auto object-contain mx-auto"})}):e.jsx("div",{className:`w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-sm ${r.badge}`,children:"Rx"}),e.jsx("p",{style:{fontFamily:"var(--font-display)"},className:`text-lg font-bold tracking-tight ${r.text}`,children:g})]}),e.jsxs("div",{className:`w-full mt-5 pt-4 border-t ${r.divider} space-y-2`,children:[e.jsxs("div",{className:`flex items-center justify-center gap-1.5 text-[11px] font-medium ${r.muted}`,children:[e.jsx(F,{className:"w-3.5 h-3.5 shrink-0"}),e.jsx("span",{children:"Verified Licenses • Live Medicine Stock"})]}),e.jsxs("div",{className:`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] ${r.muted}`,children:[e.jsxs("span",{className:"inline-flex items-center gap-1",children:[e.jsx(z,{className:"w-3 h-3 shrink-0"}),v]}),(t==null?void 0:t.phone)&&e.jsxs("span",{className:"inline-flex items-center gap-1 tabular-nums",children:[e.jsx(A,{className:"w-3 h-3 shrink-0"}),t.phone]})]})]})]})}),e.jsx("aside",{className:"lg:col-span-5 lg:sticky lg:top-[88px] space-y-5",children:e.jsxs("div",{className:"bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-5",children:[e.jsxs("div",{children:[e.jsx("h3",{style:{fontFamily:"var(--font-display)"},className:"text-[16px] font-bold text-slate-900",children:"Sticker Style"}),e.jsx("p",{className:"text-xs text-slate-500 mt-0.5",children:"Choose a finish that matches your pharmacy counter."})]}),e.jsx("div",{className:"grid grid-cols-3 gap-2",children:["dark","emerald","light"].map(d=>{const h=s===d;return e.jsx("button",{type:"button",onClick:()=>f(d),className:`h-10 px-3 rounded-full text-xs font-semibold border transition cursor-pointer ${h?"bg-[#0a6e58] text-white border-[#0a6e58] shadow-xs":"bg-[#f4f6f5] text-slate-700 border-slate-200/80 hover:bg-white"}`,children:T[d].label},d)})}),e.jsxs("div",{className:"pt-4 border-t border-slate-100 space-y-1.5",children:[e.jsx("p",{className:"text-xs font-medium text-slate-500",children:"Target URL"}),e.jsx("p",{className:"text-xs font-mono text-slate-800 bg-[#f4f6f5] rounded-xl px-3.5 py-2.5 border border-slate-200/80 break-all",children:n})]}),e.jsxs("div",{className:"space-y-2.5 pt-2",children:[e.jsxs("button",{type:"button",disabled:a!==null,onClick:I,style:{background:"linear-gradient(135deg, #0d8568 0%, #0a6e58 100%)"},className:"w-full h-11 rounded-full text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60",children:[a==="png"?e.jsx(W,{className:"w-4 h-4 animate-spin"}):e.jsx(C,{className:"w-4 h-4"}),e.jsx("span",{children:a==="png"?"Generating PNG...":"Download Sticker PNG (HD)"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2.5",children:[e.jsxs("button",{type:"button",disabled:a!==null,onClick:U,className:"h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60",children:[a==="svg"?e.jsx(W,{className:"w-3.5 h-3.5 animate-spin"}):e.jsx(C,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:a==="svg"?"Generating...":"Download SVG"})]}),e.jsxs("button",{type:"button",onClick:()=>window.print(),className:"h-10 rounded-full border border-slate-200 bg-[#f4f6f5] hover:bg-white text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer",children:[e.jsx(O,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"Print Sticker"})]})]})]})]})})]})]})}export{ge as default};
