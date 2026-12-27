import {resolveHomeDevice, resolveRoborockEntity, resolverForMeter} from '../device-bindings.mjs';
function haNav(href){const u=new URL(href,window.location.origin);history.pushState(null,'',u.pathname+u.search+u.hash);window.dispatchEvent(new CustomEvent('location-changed',{detail:{replace:false}}));}
import {lightingState, lightingFingerprint, unavailable} from './lighting-state.mjs?v=20260907.5';
import {installLightFields} from './light-field.mjs?v=20261202.1';

const esc = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = name => `<ha-icon icon="mdi:${esc(name)}"></ha-icon>`;
const format = s => unavailable(s) ? '暂无数据' : `${s.state}${s.attributes?.unit_of_measurement || ''}`;
const tint = (bindings, states) => {
  const color=bindings.map(l=>states[l.entity]?.attributes?.rgb_color).find(rgb=>Array.isArray(rgb)&&rgb.length===3&&rgb.every(Number.isFinite));
  return color?`rgb(${color.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join(',')})`:'#ffe1ad';
};
const css = `
:host{display:block;color:#ecf0ed;background:#121719;font:14px var(--primary-font-family,-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif);letter-spacing:0;color-scheme:dark;--muted:#8f9b96;--line:#344142;--green:#b7d5b7;--amber:#edce91}
*{box-sizing:border-box;letter-spacing:0}button,input{font:inherit;color:inherit}button{cursor:pointer;background:none;border:0}button:disabled{opacity:.45;cursor:default}button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--green);outline-offset:4px}ha-icon{width:21px;height:21px;--mdc-icon-size:21px;display:inline-flex;flex-shrink:0}h1,h2,h3,p{margin:0}a{color:var(--green);text-decoration:none}.page{padding:28px 36px 22px;max-width:1800px;margin:auto;min-height:calc(100dvh - 56px);background:linear-gradient(180deg,#172022 0%,#111718 62%,#101414 100%)}
.top{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:25px}.top h1{font-size:34px;font-weight:650;text-shadow:0 12px 38px #0008}.date{color:#a2aaa6;font-size:13px;margin-top:7px}.outside{display:flex;align-items:center;gap:13px;text-align:left}.outside ha-icon{color:#f0d891;filter:drop-shadow(0 0 16px #e9be5d55);--mdc-icon-size:32px;width:32px;height:32px}.outside strong{font-size:23px;font-weight:520}.outside small{display:block;font-size:11px;color:var(--muted);margin-top:5px}
.layout,.layout-footer{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:30px}.layout-footer{align-items:center;padding:8px 0 16px}.footer-spacer,.space-panel{display:none}.visual{min-width:0}.toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:0 0 12px;min-height:42px}.status{display:flex;align-items:center;gap:9px;font-size:12px;color:#bfc9c3}.status .dot{width:6px;height:6px;border-radius:50%;background:var(--green)}.tools{display:flex;align-items:center;gap:4px}.icon-button{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:5px;color:#a9b6ad}.icon-button:hover,.icon-button[aria-pressed=true]{background:#303a35;color:#d2e9c9}.scale{min-width:40px;text-align:center;font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}
.viewport{width:100%;overflow:auto;scrollbar-width:thin;scrollbar-color:#53635c transparent;overscroll-behavior:contain;touch-action:pan-x pan-y;position:relative;scroll-behavior:smooth}.scene{position:relative;aspect-ratio:1365/1024;width:100%;min-width:100%;isolation:isolate;overflow:hidden;filter:drop-shadow(0 18px 38px #0007);transition:width .55s cubic-bezier(.2,.82,.22,1),margin .55s cubic-bezier(.2,.82,.22,1)}.scene>svg{display:block;width:100%;height:100%}.base{transition:opacity .4s ease}.room-light,.accent-light{opacity:0;transition:opacity .6s ease;pointer-events:none}.zone-shape{fill:transparent;stroke:transparent;stroke-width:2;pointer-events:none;vector-effect:non-scaling-stroke;transition:stroke .22s ease,fill .22s ease}.zone-shape.selected{stroke:#d9efd090;stroke-width:1;fill:#e4f3dc09}.scene[data-image-failed=true]>svg{visibility:hidden}.image-error{display:none;position:absolute;inset:0;align-items:center;justify-content:center;color:var(--muted)}.scene[data-image-failed=true] .image-error{display:flex}
.pin{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:7px;min-height:34px;padding:5px 10px;border-radius:9px;white-space:nowrap;background:#202629dd;border:1px solid #6c78722e;box-shadow:0 3px 12px #0002;color:#c2cbc5;font-size:12px;z-index:2;transition:background .2s,color .2s,box-shadow .2s}.pin:hover,.pin[aria-pressed=true]{background:#dde8db;color:#213328;border-color:#b9d0b3}.pin .pin-dot{width:6px;height:6px;border-radius:50%;background:#7e8784;flex-shrink:0}.pin[data-state=on] .pin-dot{background:#ffe0a3;box-shadow:0 0 10px #ffd98ccc}.pin[data-state=unavailable] .pin-dot{background:#ba9469}.pin small{display:none}.labels-hidden .pin .pin-name{display:none}.labels-hidden .pin{width:34px;height:34px;min-width:34px;min-height:34px;padding:0;border-radius:50%;justify-content:center}.labels-hidden .pin ha-icon{width:18px;height:18px;--mdc-icon-size:18px}.labels-hidden .pin{padding:6px;min-width:28px;min-height:28px;justify-content:center}.legend{display:flex;align-items:center;gap:20px;color:#9da9a4;font-size:11px;padding:0}.legend span{display:flex;align-items:center;gap:6px}.legend i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#777f7b}.legend .lit{background:#edce91;box-shadow:0 0 8px #edce9188}.legend .unknown{background:#b99670}.all-rooms{justify-self:center}
.rail{border-left:1px solid var(--line);padding-left:28px;padding-top:7px;min-width:0}.room-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.room-heading h2{font-size:26px;font-weight:620}.room-heading>ha-icon{color:#a8cfb0;width:30px;height:30px;--mdc-icon-size:30px;filter:drop-shadow(0 0 14px #b7d5b744)}.room-status{font-size:12px;color:#9facaa;min-height:18px}.environment{display:flex;gap:25px;padding:24px 0;border-bottom:1px solid var(--line)}.environment button{text-align:left;padding:0}.environment strong{display:block;font-size:28px;font-weight:520;font-variant-numeric:tabular-nums}.environment small{display:block;font-size:11px;color:var(--muted);margin-top:6px}.rail h3{font-size:13px;color:#dce9df;font-weight:500;margin:26px 0 9px}.light-row{display:flex;align-items:center;gap:11px;padding:15px 0 10px}.light-icon{color:#88a395}.light-row[data-state=on] .light-icon{color:#f0d28f;filter:drop-shadow(0 0 10px #e8c78866)}.light-copy{min-width:0;flex:1;text-align:left;padding:0}.light-copy strong{display:block;font-size:14px;font-weight:500;overflow-wrap:anywhere;line-height:1.45}.light-copy small{font-size:10px;color:var(--muted);margin-top:4px;display:block}.switch{width:42px;height:25px;border-radius:14px;background:#3f4b49;padding:3px;flex-shrink:0;box-shadow:inset 0 1px 4px #0005}.switch:after{content:'';display:block;width:19px;height:19px;background:#d5ded8;border-radius:50%;transition:transform .2s,background .2s;box-shadow:0 2px 6px #0005}.switch[aria-checked=true]{background:#8ab99c}.switch[aria-checked=true]:after{background:#f2fbf3;transform:translateX(17px)}.brightness{display:flex;align-items:center;gap:8px;padding:2px 0 14px 32px}.brightness input{width:100%;min-width:0;accent-color:#b1cdab;height:18px;margin:0}.brightness span{font-size:10px;color:var(--muted);min-width:32px;text-align:right}.light-unit{border-bottom:1px solid #ffffff14}.details{display:flex;align-items:center;justify-content:space-between;width:100%;font-size:13px;padding:20px 0;color:#d4e7d8}.details:hover{color:white}.extra-lights{color:#c0cac3;margin-top:15px;font-size:12px}.extra-lights summary{cursor:pointer;padding:8px 0}.empty{color:var(--muted);padding:20px 0;font-size:12px;line-height:1.75}.bottom{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border:1px solid #ffffff1f;border-top-color:#ffffff34;border-radius:18px;padding:14px 18px;margin-top:10px;background:#16212370;box-shadow:inset 0 1px #ffffff0e,0 18px 45px #00000020}.readout{text-align:left;padding:0 24px;min-width:0;display:flex;gap:13px;align-items:center;border-right:1px solid #ffffff1d}.readout:last-child{border-right:0}.readout>ha-icon{color:#a6d2b3;width:38px;height:38px;--mdc-icon-size:22px;padding:8px;border-radius:12px;background:#d8f4e217;box-shadow:inset 0 1px #ffffff10}.readout small{display:block;color:#97a59f;font-size:11px}.readout strong{display:block;font-size:20px;font-weight:550;margin-top:6px;overflow-wrap:anywhere}.readout p{font-size:11px;color:var(--muted);margin-top:5px}.footer{display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#6f7d75;margin-top:25px;gap:12px}.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:90%;padding:12px 20px;border-radius:6px;background:#d6e4d2;color:#283c2d;box-shadow:0 6px 25px #0004;z-index:30;font-size:13px}.waiting{color:#c8a977}.viewport:focus-visible{outline:1px solid #a4b59d}.layout:fullscreen{background:#121719;padding:24px;overflow:auto}.layout:fullscreen .scene{max-height:calc(100dvh - 130px)}
@media(min-width:1280px){.layout,.layout-footer{grid-template-columns:220px minmax(0,1fr) 286px;gap:28px}.footer-spacer,.space-panel{display:block}.space-panel{align-self:start;color:#dfe8e2}.clock{display:block;font-size:60px;line-height:1;font-weight:650;margin:6px 0 10px;font-variant-numeric:tabular-nums;text-shadow:0 16px 42px #0009}.space-weather{display:flex;align-items:center;gap:12px;margin:20px 0 18px}.space-weather ha-icon{width:32px;height:32px;--mdc-icon-size:32px;color:#e8d08a;filter:drop-shadow(0 0 16px #e8bd5d50)}.space-weather strong{display:block;font-size:22px;font-weight:520}.space-weather small{display:block;color:#9aa6a1;font-size:11px;margin-top:3px}.space-card{border:1px solid #ffffff1b;border-top-color:#ffffff2f;border-radius:14px;background:#17222578;box-shadow:inset 0 1px #ffffff0b,0 14px 34px #0000001d;padding:10px;margin-top:16px}.space-item{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:32px;padding:0 10px;border-radius:9px;color:#9facaa;font-size:12px}.space-item:hover,.space-item[aria-pressed=true]{background:#d8e9e113;color:#edf6ef}.space-index{font-size:10px;color:#6f7e78;font-variant-numeric:tabular-nums}.layout-footer .legend{grid-column:2}.layout-footer .all-rooms{grid-column:3}}
@media(min-width:1500px){.layout,.layout-footer{grid-template-columns:236px minmax(0,1fr) 306px;gap:36px}.rail{padding-left:34px}.page{padding:32px 44px}.top{margin-bottom:30px}}
@media(max-width:1100px){.page{padding:24px}.layout,.layout-footer{grid-template-columns:minmax(0,1fr) 225px;gap:20px}.rail{padding-left:20px}.pin{font-size:11px;padding:4px 6px;min-height:32px}.room-heading h2{font-size:22px}.legend{gap:12px}.environment{gap:17px}.environment strong{font-size:21px}}
@media(max-width:760px){.page{padding:21px 16px}.top{margin-bottom:23px}.top h1{font-size:25px}.outside strong{font-size:16px}.layout,.layout-footer{grid-template-columns:1fr;gap:8px}.layout-footer{padding:13px 0 16px}.rail{border-left:0;border-top:1px solid var(--line);padding:22px 3px 0}.scene{min-width:530px}.viewport{max-height:480px}.pin{font-size:11px;min-height:32px}.legend{justify-content:center;gap:11px;font-size:10px;flex-wrap:wrap}.status{font-size:11px}.room-heading h2{font-size:23px}.environment{padding:20px 0;gap:38px}.light-row{padding:15px 0 11px}.rail h3{margin-top:23px}.light-copy strong{font-size:14px}.brightness{padding-right:0}.bottom{grid-template-columns:1fr 1fr;gap:22px 15px;padding-top:22px;margin-top:14px}.readout:last-child{grid-column:1/-1;padding-top:18px;border-top:1px solid var(--line)}.readout strong{font-size:18px}.footer{font-size:9px}.icon-button{width:31px}.fullscreen-button{display:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;

const glassCSS = `
.tools,.pin,.rail,.all-rooms,.bottom,.space-card{-webkit-backdrop-filter:blur(24px) saturate(128%);backdrop-filter:blur(24px) saturate(128%)}
.tools{flex-shrink:0;padding:3px;border:1px solid #ffffff1c;border-top-color:#ffffff31;border-radius:10px;background:#e5f2ed0d;box-shadow:inset 0 1px #ffffff09,0 8px 24px #00000018}
.toolbar{gap:8px}.status{line-height:1.55}.status .dot{flex-shrink:0}.icon-button:hover,.icon-button[aria-pressed=true]{background:#d2e8d81f;color:#e7f3e7}
.pin{background:#20292c7a;border-color:#ffffff36;color:#f2f6f2;box-shadow:inset 0 1px #ffffff17,0 7px 20px #00000030;text-shadow:0 1px 2px #0005}
.pin:hover{background:#7b948477;border-color:#e7f6e667}
.pin[aria-pressed=true]{background:#263f38c7;border-color:#dff2d682;color:#f7fff5;box-shadow:inset 0 1px #ffffff2e,0 0 0 1px #b7d5b722,0 8px 22px #0004}
.rail{align-self:start;padding:25px 24px 10px;border:1px solid #ffffff20;border-top-color:#ffffff3d;border-radius:16px;background:linear-gradient(145deg,#ffffff10,#ffffff03),#1824268c;box-shadow:inset 0 1px #ffffff10,0 22px 55px #00000026}
.room-heading h2{font-size:22px}.room-status{color:#a8b5ad}.rail .environment{padding:22px 0}.rail .light-unit,.rail .environment{border-color:#ffffff13}.details{color:#d0e1d2}
.all-rooms{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-width:148px;min-height:50px;padding:0 22px;border:1px solid #ffffff33;border-top-color:#ffffff55;border-radius:999px;background:linear-gradient(180deg,#e8f6ef24,#d8e9e113);box-shadow:inset 0 1px #ffffff18,0 14px 34px #00000022;color:#edf7f1;font-size:15px;font-weight:560;line-height:1.2;white-space:nowrap;text-decoration:none}
.all-rooms ha-icon{width:21px;height:21px;--mdc-icon-size:21px}.all-rooms:hover{background:linear-gradient(180deg,#effaf438,#d8e9e11c);border-color:#d3e6d875}.all-rooms:active{background:#d8e9e132;transform:translateY(1px)}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.pin{background:#293333e8}.rail{background:#252d2ef2}.tools,.bottom,.space-card{background:#293131}}
@media(max-width:760px){.rail{padding:20px 18px 3px;margin-top:8px}.tools{padding:2px}.toolbar{padding-bottom:11px}.tools .icon-button{width:29px}.tools .scale{min-width:36px}.room-heading h2{font-size:22px}}
@media(prefers-reduced-transparency:reduce){.tools,.pin,.rail,.all-rooms,.bottom,.space-card{backdrop-filter:none;-webkit-backdrop-filter:none;background:#293233}.pin[aria-pressed=true]{background:#4d6553}}
`;

const tabletCSS = `
.tools a{color:inherit}.tools a:focus-visible{outline:2px solid var(--green);outline-offset:3px}
@media(min-width:740px){
 .page.tablet-fit{height:var(--atlas-height,100dvh);min-height:0;max-width:none;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:7px;padding:max(16px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
 .tablet-fit .top{margin:0;gap:16px}.tablet-fit .top h1{font-size:30px}.tablet-fit .date{font-size:12px;margin-top:4px}.tablet-fit .outside strong{font-size:22px}
 .tablet-fit .layout,.tablet-fit .layout-footer{grid-template-columns:minmax(0,1fr) 240px;gap:22px}.tablet-fit .layout{height:100%;min-height:0}.tablet-fit .layout-footer{padding:0 0 2px}
 .tablet-fit .visual{display:flex;flex-direction:column;min-height:0}.tablet-fit .toolbar{flex-shrink:0;padding-bottom:9px}.tablet-fit .viewport{flex:1;min-height:0;max-height:none}.tablet-fit .scene{min-width:0;margin-inline:auto}
 .tablet-fit .legend{font-size:10px}.tablet-fit .all-rooms{min-width:142px;min-height:48px}.tablet-fit .rail{max-height:100%;overflow:auto;scrollbar-width:thin;padding:16px 18px 2px}.tablet-fit .fullscreen-button{display:none}
 .tablet-fit .bottom{margin:0;padding-top:12px;gap:18px;grid-template-columns:repeat(3,minmax(0,1fr))}.tablet-fit .readout strong{font-size:17px}.tablet-fit .readout small,.tablet-fit .readout p{font-size:10px}.tablet-fit .readout:last-child{grid-column:auto;border-right:0;padding-top:0}.tablet-fit .footer{display:none}
}
@media(min-width:1100px){.tablet-fit .layout,.tablet-fit .layout-footer{grid-template-columns:minmax(0,1fr) 260px}}
@media(min-width:1280px){.tablet-fit .top .outside{display:none}.tablet-fit .layout,.tablet-fit .layout-footer{grid-template-columns:220px minmax(0,1fr) 286px;gap:28px}.tablet-fit .layout-footer .legend{grid-column:2}.tablet-fit .layout-footer .all-rooms{grid-column:3}}
@media(min-width:1500px){.tablet-fit .layout,.tablet-fit .layout-footer{grid-template-columns:236px minmax(0,1fr) 306px;gap:36px}}
@media(min-width:740px) and (max-height:850px){
 .tablet-fit .rail{padding-top:14px;padding-bottom:0}
 .tablet-fit .room-heading{margin-bottom:4px}.tablet-fit .rail h2{font-size:20px}.tablet-fit .room-status{font-size:11px}.tablet-fit .environment{padding:10px 0;gap:18px}.tablet-fit .environment strong{font-size:20px}
 .tablet-fit .rail h3{margin:10px 0 2px}.tablet-fit .light-row{padding:6px 0 3px;gap:8px}.tablet-fit .light-copy strong{font-size:12px}.tablet-fit .light-copy small{font-size:9px;margin-top:1px}.tablet-fit .brightness{padding-bottom:4px}.tablet-fit .switch{width:38px;height:23px}.tablet-fit .switch:after{width:17px;height:17px}.tablet-fit .switch[aria-checked=true]:after{transform:translateX(15px)}.tablet-fit .details{padding:9px 0}
}
@media(min-width:740px) and (orientation:portrait){
 .tablet-fit .layout,.tablet-fit .layout-footer{grid-template-columns:1fr;gap:10px}.tablet-fit .layout{grid-template-rows:minmax(0,1fr) auto}.tablet-fit .layout-footer{padding:0}.tablet-fit .rail{display:grid;grid-template-columns:1fr 1fr;gap:0 20px;padding:12px 18px 2px;margin:0;overflow:auto}.tablet-fit .legend{justify-content:center;flex-wrap:wrap}.tablet-fit .all-rooms{justify-self:center}
 .tablet-fit .room-heading{grid-column:1;grid-row:1;margin-bottom:3px;justify-content:flex-start;gap:15px}.tablet-fit .room-heading h2{font-size:21px}.tablet-fit .room-status{grid-column:1;grid-row:2;font-size:11px}
 .tablet-fit .environment{grid-column:2;grid-row:1/3;align-self:center;justify-content:flex-end;gap:24px;padding:0;border:0}.tablet-fit .environment strong{font-size:22px}.tablet-fit .environment small{font-size:10px;margin-top:3px}
 .tablet-fit .rail h3{display:none}.tablet-fit .light-row{padding:9px 0 5px;gap:8px}.tablet-fit .light-copy strong{font-size:12px}.tablet-fit .light-copy small{font-size:9px;margin-top:2px}.tablet-fit .brightness{padding-bottom:6px}.tablet-fit .details{grid-column:1/-1;padding:10px 0}
}
`;


const RAIL_SVGS = {"vacuum": "<svg viewBox=\"0 0 120 100\" width=\"64\" height=\"54\" style=\"flex-shrink:0\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"dockBody\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n      <stop offset=\"0%\" stop-color=\"#f8fafc\"/>\n      <stop offset=\"100%\" stop-color=\"#cbd5e1\"/>\n    </linearGradient>\n    <linearGradient id=\"robBody\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n      <stop offset=\"0%\" stop-color=\"#ffffff\"/>\n      <stop offset=\"100%\" stop-color=\"#d1d5db\"/>\n    </linearGradient>\n  </defs>\n  <rect x=\"26\" y=\"10\" width=\"68\" height=\"62\" rx=\"10\" fill=\"url(#dockBody)\" stroke=\"#94a3b8\" stroke-width=\"1.3\"/>\n  <rect x=\"34\" y=\"18\" width=\"52\" height=\"16\" rx=\"4\" fill=\"#e2e8f0\"/>\n  <rect x=\"36\" y=\"42\" width=\"48\" height=\"28\" rx=\"6\" fill=\"#1e293b\"/>\n  <ellipse cx=\"60\" cy=\"74\" rx=\"34\" ry=\"14\" fill=\"url(#robBody)\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n  <ellipse cx=\"60\" cy=\"70\" rx=\"10\" ry=\"4.5\" fill=\"#cbd5e1\" stroke=\"#64748b\" stroke-width=\"1\"/>\n  <circle cx=\"60\" cy=\"70\" r=\"2.2\" fill=\"#22c55e\"/>\n</svg>", "tv": "<svg viewBox=\"0 0 120 100\" width=\"64\" height=\"54\" style=\"flex-shrink:0\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"tvScreen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n      <stop offset=\"0%\" stop-color=\"#1e293b\"/>\n      <stop offset=\"50%\" stop-color=\"#0f172a\"/>\n      <stop offset=\"100%\" stop-color=\"#334155\"/>\n    </linearGradient>\n  </defs>\n  <rect x=\"10\" y=\"16\" width=\"100\" height=\"60\" rx=\"5\" fill=\"#0f172a\" stroke=\"#64748b\" stroke-width=\"2\"/>\n  <rect x=\"14\" y=\"20\" width=\"92\" height=\"52\" rx=\"2.5\" fill=\"url(#tvScreen)\"/>\n  <path d=\"M18 66 L44 36 L68 54 L86 32 L102 66 Z\" fill=\"#38bdf8\" opacity=\"0.22\"/>\n  <rect x=\"52\" y=\"76\" width=\"16\" height=\"6\" rx=\"1\" fill=\"#64748b\"/>\n  <rect x=\"36\" y=\"82\" width=\"48\" height=\"4\" rx=\"2\" fill=\"#94a3b8\"/>\n  <circle cx=\"60\" cy=\"74\" r=\"1.5\" fill=\"#22c55e\"/>\n</svg>", "homepod": "<svg viewBox=\"0 0 120 100\" width=\"64\" height=\"54\" style=\"flex-shrink:0\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <radialGradient id=\"hpMesh\" cx=\"40%\" cy=\"38%\" r=\"60%\">\n      <stop offset=\"0%\" stop-color=\"#4b5563\"/>\n      <stop offset=\"55%\" stop-color=\"#1f2937\"/>\n      <stop offset=\"100%\" stop-color=\"#111827\"/>\n    </radialGradient>\n    <radialGradient id=\"hpTop\" cx=\"50%\" cy=\"50%\" r=\"50%\">\n      <stop offset=\"0%\" stop-color=\"#ffffff\"/>\n      <stop offset=\"45%\" stop-color=\"#93c5fd\" stop-opacity=\"0.7\"/>\n      <stop offset=\"100%\" stop-color=\"#1f2937\" stop-opacity=\"0\"/>\n    </radialGradient>\n  </defs>\n  <ellipse cx=\"60\" cy=\"84\" rx=\"28\" ry=\"6\" fill=\"#000000\" opacity=\"0.22\"/>\n  <circle cx=\"60\" cy=\"52\" r=\"32\" fill=\"url(#hpMesh)\" stroke=\"#64748b\" stroke-width=\"1.2\"/>\n  <ellipse cx=\"60\" cy=\"24\" rx=\"16\" ry=\"6\" fill=\"#18181b\" stroke=\"#475569\" stroke-width=\"1\"/>\n  <ellipse cx=\"60\" cy=\"24\" rx=\"9\" ry=\"3.5\" fill=\"url(#hpTop)\"/>\n</svg>", "cctv": "<svg viewBox=\"0 0 120 100\" width=\"64\" height=\"54\" style=\"flex-shrink:0\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"camBody\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n      <stop offset=\"0%\" stop-color=\"#f1f5f9\"/>\n      <stop offset=\"100%\" stop-color=\"#cbd5e1\"/>\n    </linearGradient>\n    <radialGradient id=\"camLens\" cx=\"45%\" cy=\"40%\" r=\"55%\">\n      <stop offset=\"0%\" stop-color=\"#4b5563\"/>\n      <stop offset=\"55%\" stop-color=\"#1f2937\"/>\n      <stop offset=\"100%\" stop-color=\"#0f172a\"/>\n    </radialGradient>\n  </defs>\n  <rect x=\"34\" y=\"76\" width=\"52\" height=\"10\" rx=\"5\" fill=\"#94a3b8\"/>\n  <rect x=\"48\" y=\"64\" width=\"24\" height=\"14\" rx=\"4\" fill=\"#cbd5e1\"/>\n  <circle cx=\"60\" cy=\"40\" r=\"28\" fill=\"url(#camBody)\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n  <circle cx=\"60\" cy=\"39\" r=\"15\" fill=\"#111827\"/>\n  <circle cx=\"60\" cy=\"39\" r=\"10\" fill=\"url(#camLens)\"/>\n  <circle cx=\"56\" cy=\"35\" r=\"2.8\" fill=\"#93c5fd\" opacity=\"0.8\"/>\n  <circle cx=\"60\" cy=\"59\" r=\"2.2\" fill=\"#22c55e\"/>\n</svg>", "energy": "<svg viewBox=\"0 0 120 100\" width=\"64\" height=\"54\" style=\"flex-shrink:0\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"mtBody\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n      <stop offset=\"0%\" stop-color=\"#f8fafc\"/>\n      <stop offset=\"100%\" stop-color=\"#cbd5e1\"/>\n    </linearGradient>\n  </defs>\n  <rect x=\"24\" y=\"12\" width=\"72\" height=\"76\" rx=\"12\" fill=\"url(#mtBody)\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n  <rect x=\"34\" y=\"22\" width=\"52\" height=\"26\" rx=\"5\" fill=\"#e0f2fe\" stroke=\"#7dd3fc\" stroke-width=\"1\"/>\n  <path d=\"M62 26 L54 36 H60 L58 44 L67 34 H61 Z\" fill=\"#03a9f4\"/>\n  <rect x=\"36\" y=\"56\" width=\"48\" height=\"6\" rx=\"3\" fill=\"#94a3b8\" opacity=\"0.5\"/>\n  <rect x=\"36\" y=\"56\" width=\"32\" height=\"6\" rx=\"3\" fill=\"#03a9f4\"/>\n  <circle cx=\"44\" cy=\"74\" r=\"3\" fill=\"#22c55e\"/>\n  <circle cx=\"60\" cy=\"74\" r=\"3\" fill=\"#94a3b8\"/>\n  <circle cx=\"76\" cy=\"74\" r=\"3\" fill=\"#94a3b8\"/>\n</svg>", "router": "<svg viewBox=\"0 0 120 100\" width=\"64\" height=\"54\" style=\"flex-shrink:0\" xmlns=\"http://www.w3.org/2000/svg\">\n  <defs>\n    <linearGradient id=\"rtBody\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n      <stop offset=\"0%\" stop-color=\"#475569\"/>\n      <stop offset=\"100%\" stop-color=\"#1e293b\"/>\n    </linearGradient>\n  </defs>\n  <rect x=\"26\" y=\"18\" width=\"5\" height=\"36\" rx=\"2.5\" fill=\"#64748b\"/>\n  <rect x=\"89\" y=\"18\" width=\"5\" height=\"36\" rx=\"2.5\" fill=\"#64748b\"/>\n  <rect x=\"14\" y=\"48\" width=\"92\" height=\"28\" rx=\"6\" fill=\"url(#rtBody)\" stroke=\"#64748b\" stroke-width=\"1\"/>\n  <rect x=\"18\" y=\"52\" width=\"84\" height=\"6\" rx=\"2\" fill=\"#64748b\" opacity=\"0.45\"/>\n  <circle cx=\"28\" cy=\"66\" r=\"2.5\" fill=\"#22c55e\"/>\n  <circle cx=\"38\" cy=\"66\" r=\"2.5\" fill=\"#22c55e\"/>\n  <circle cx=\"48\" cy=\"66\" r=\"2.5\" fill=\"#38bdf8\"/>\n  <rect x=\"64\" y=\"63\" width=\"6\" height=\"6\" rx=\"1\" fill=\"#94a3b8\"/>\n  <rect x=\"73\" y=\"63\" width=\"6\" height=\"6\" rx=\"1\" fill=\"#94a3b8\"/>\n  <rect x=\"82\" y=\"63\" width=\"6\" height=\"6\" rx=\"1\" fill=\"#94a3b8\"/>\n  <rect x=\"91\" y=\"63\" width=\"6\" height=\"6\" rx=\"1\" fill=\"#94a3b8\"/>\n  <rect x=\"22\" y=\"76\" width=\"10\" height=\"4\" rx=\"1.5\" fill=\"#94a3b8\"/>\n  <rect x=\"88\" y=\"76\" width=\"10\" height=\"4\" rx=\"1.5\" fill=\"#94a3b8\"/>\n</svg>"};
function renderRailCard({title, badge, statusText, statusColor='#5bd78b', lines=[], svg='', href='', entity=''}) {
  const tag = href ? 'a' : 'button';
  const attrs = href ? `data-navigate href="${esc(href)}"` : `type="button" data-info="${esc(entity)}"`;
  return `<${tag} ${attrs} class="rail-rich-card" style="display:block;width:100%;text-align:left;margin-top:10px;padding:12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);text-decoration:none;color:inherit;cursor:pointer;transition:background .15s">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">
      <strong style="font-size:13.5px;color:#eef2ef">${esc(title)}</strong>
      ${badge ? `<span style="font-size:10px;color:#aebbb4;background:rgba(255,255,255,0.1);padding:2px 7px;border-radius:10px;white-space:nowrap">${esc(badge)}</span>` : ''}
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <div style="min-width:0;flex:1">
        <div style="font-size:13px;font-weight:600;color:${statusColor}">${esc(statusText)}</div>
        ${lines.map(l => `<div style="font-size:11.5px;color:#aebbb4;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l}</div>`).join('')}
      </div>
      ${svg}
    </div>
  </${tag}>`;
}

const DEFAULT_CURTAINS = [
  { id: 'curtain_master', name: '主卧窗帘', room: '主卧', subtitle: 'Dooya 杜亚 · 02', entity: 'cover.dooya_curtain_02_du_ya_chuang_lian_02', pin: [60.5, 13.8] },
  { id: 'curtain_second', name: '次卧窗帘', room: '次卧', subtitle: 'Dooya 杜亚 · 01', entity: 'cover.dooya_curtain_01_du_ya_chuang_lian', pin: [63.5, 91.5] },
];

function curtainThumbSVG(pos, online, uid='0') {
  const p = online && pos != null ? Math.max(0, Math.min(100, Number(pos))) : 0;
  const drapeW = Math.round(9 + (1 - p / 100) * 32);
  const glowOp = online ? (0.12 + (p / 100) * 0.42).toFixed(2) : '0.06';
  const drapeColor = online ? '#94a3b8' : '#475569';
  const drapeHi = online ? '#cbd5e1' : '#64748b';
  const rightX = 102 - drapeW;
  const gid = `cwSky_${String(uid).replace(/[^a-zA-Z0-9_-]/g,'')}`;
  return `<svg viewBox="0 0 120 100" width="64" height="54" style="flex-shrink:0" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fde68a" stop-opacity="${glowOp}"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="${(Number(glowOp) * 0.65).toFixed(2)}"/>
      </linearGradient>
    </defs>
    <rect x="16" y="16" width="88" height="70" rx="7" fill="#0f172a" stroke="#475569" stroke-width="1.4"/>
    <rect x="20" y="22" width="80" height="60" rx="4" fill="url(#${gid})"/>
    <line x1="60" y1="22" x2="60" y2="82" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
    <rect x="18" y="21" width="${drapeW}" height="62" rx="3" fill="${drapeColor}" fill-opacity="0.92"/>
    <line x1="${18 + Math.round(drapeW * 0.35)}" y1="22" x2="${18 + Math.round(drapeW * 0.35)}" y2="82" stroke="${drapeHi}" stroke-opacity="0.45" stroke-width="1.2"/>
    <line x1="${18 + Math.round(drapeW * 0.7)}" y1="22" x2="${18 + Math.round(drapeW * 0.7)}" y2="82" stroke="#1e293b" stroke-opacity="0.35" stroke-width="1.2"/>
    <rect x="${rightX}" y="21" width="${drapeW}" height="62" rx="3" fill="${drapeColor}" fill-opacity="0.92"/>
    <line x1="${rightX + Math.round(drapeW * 0.3)}" y1="22" x2="${rightX + Math.round(drapeW * 0.3)}" y2="82" stroke="#1e293b" stroke-opacity="0.35" stroke-width="1.2"/>
    <line x1="${rightX + Math.round(drapeW * 0.65)}" y1="22" x2="${rightX + Math.round(drapeW * 0.65)}" y2="82" stroke="${drapeHi}" stroke-opacity="0.45" stroke-width="1.2"/>
    <rect x="12" y="13" width="96" height="5" rx="2.5" fill="#94a3b8"/>
    <circle cx="13" cy="15.5" r="3" fill="#cbd5e1"/>
    <circle cx="107" cy="15.5" r="3" fill="#cbd5e1"/>
  </svg>`;
}

const curtainCSS = `
.curtain-pin .pin-pct{font-size:10px;color:#b7d5b7;font-variant-numeric:tabular-nums;opacity:.92;margin-left:-1px}
.curtain-pin[data-state=closed] .pin-pct{color:#8f9b96}
.curtain-pin[data-state=unavailable]{opacity:.72}
.curtain-pin[data-state=unavailable] .pin-pct{color:#d9a962}
.curtain-pin[data-state=open]{border-color:#b7d5b766;box-shadow:inset 0 1px #ffffff20,0 0 0 1px #b7d5b71c,0 7px 20px #00000030}
.curtain-pin[data-state=moving]{border-color:#f59e0b88;box-shadow:0 0 0 3px #f59e0b22,0 7px 20px #00000030}
.labels-hidden .curtain-pin .pin-pct{display:none}
.curtain-bar-track{height:5px;border-radius:999px;background:rgba(255,255,255,.10);overflow:hidden;margin-top:8px}
.curtain-bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#5bd78b,#93e5b3);transition:width .3s cubic-bezier(.22,1,.36,1)}
.curtain-rail-hint{margin-top:14px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.03);border:1px dashed rgba(255,255,255,.09);font-size:11.5px;color:#8f9b96;line-height:1.55;display:flex;align-items:center;gap:8px}
.curtain-rail-hint ha-icon{width:16px;height:16px;--mdc-icon-size:16px;color:#8fb89d;flex-shrink:0}
.room-back-chip{display:inline-flex;align-items:center;gap:5px;margin-top:8px;padding:5px 10px;border-radius:999px;font-size:11.5px;color:#b7d5b7;background:rgba(183,213,183,.10);border:1px solid rgba(183,213,183,.24);transition:background .15s,border-color .15s}
.room-back-chip:hover{background:rgba(183,213,183,.18);border-color:rgba(183,213,183,.42)}
.room-back-chip ha-icon{width:14px;height:14px;--mdc-icon-size:14px}

.cm-backdrop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,10,12,.72);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;pointer-events:none;transition:opacity .22s ease;overscroll-behavior:contain}
.cm-backdrop.open{opacity:1;pointer-events:auto}
.cm-backdrop[hidden]{display:none!important}
.cm-sheet{position:relative;width:min(440px,100%);max-height:calc(100dvh - 32px);overflow-y:auto;display:flex;flex-direction:column;gap:16px;padding:22px 22px 24px;border-radius:24px;background:linear-gradient(160deg,rgba(29,42,45,.97) 0%,rgba(16,23,25,.98) 100%);border:1px solid rgba(255,255,255,.16);border-top-color:rgba(255,255,255,.28);box-shadow:0 28px 70px rgba(0,0,0,.62),inset 0 1px rgba(255,255,255,.12);color:#eef3ef;transform:translateY(16px) scale(.97);transition:transform .26s cubic-bezier(.22,1,.36,1)}
.cm-backdrop.open .cm-sheet{transform:translateY(0) scale(1)}
.cm-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.cm-tabs{display:inline-flex;align-items:center;gap:4px;padding:4px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);flex:1;min-width:0}
.cm-tab{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 10px;border-radius:10px;font-size:13px;font-weight:520;color:#9facaa;transition:background .18s,color .18s}
.cm-tab[aria-selected=true]{background:rgba(183,213,183,.18);color:#f3faf4;box-shadow:inset 0 0 0 1px rgba(183,213,183,.32)}
.cm-tab-dot{width:6px;height:6px;border-radius:50%;background:#64748b;flex-shrink:0}
.cm-tab-dot.online{background:#5bd78b;box-shadow:0 0 8px #5bd78b88}
.cm-tab-dot.offline{background:#d9a962}
.cm-close{width:40px;height:40px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.10);color:#c7d4cd;flex-shrink:0;transition:background .15s,color .15s}
.cm-close:hover{background:rgba(255,255,255,.14);color:#fff}

.cm-meta{display:flex;align-items:center;justify-content:space-between;gap:10px}
.cm-meta-left strong{display:block;font-size:19px;font-weight:620;color:#f3f7f4}
.cm-meta-left small{display:block;font-size:12px;color:#8f9b96;margin-top:3px}
.cm-badge{font-size:11.5px;padding:4px 10px;border-radius:999px;background:rgba(91,215,139,.14);border:1px solid rgba(91,215,139,.34);color:#86efac;white-space:nowrap}
.cm-badge.offline{background:rgba(245,158,11,.12);border-color:rgba(245,158,11,.35);color:#fcd34d}
.cm-badge.moving{background:rgba(56,189,248,.14);border-color:rgba(56,189,248,.38);color:#7dd3fc}

.cm-stage{position:relative;height:210px;border-radius:18px;overflow:hidden;background:linear-gradient(180deg,#121c22 0%,#0c1317 100%);border:1px solid rgba(255,255,255,.12);touch-action:none;user-select:none;-webkit-user-select:none;cursor:ew-resize;display:flex;align-items:center;justify-content:center}
.cm-stage.disabled{cursor:default}
.cm-glow{position:absolute;inset:0;background:radial-gradient(ellipse 75% 75% at 50% 42%,rgba(253,230,138,.42) 0%,rgba(56,189,248,.18) 52%,rgba(15,23,42,0) 100%);opacity:var(--glow-op,.3);transition:opacity .32s ease;pointer-events:none}
.cm-window-grid{position:absolute;inset:14px 12px 10px;border:1px solid rgba(255,255,255,.08);border-radius:10px;pointer-events:none}
.cm-window-grid:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(255,255,255,.07)}
.cm-window-grid:after{content:'';position:absolute;left:0;right:0;top:52%;height:1px;background:rgba(255,255,255,.06)}
.cm-rod{position:absolute;top:10px;left:10px;right:10px;height:6px;border-radius:999px;background:linear-gradient(180deg,#cbd5e1,#64748b);box-shadow:0 2px 6px rgba(0,0,0,.5);z-index:4;pointer-events:none}
.cm-drape{position:absolute;top:15px;bottom:8px;width:var(--drape-w,25%);background:repeating-linear-gradient(90deg,rgba(196,210,206,.92) 0px,rgba(148,166,162,.90) 9px,rgba(82,99,98,.94) 17px,rgba(164,180,176,.92) 25px);box-shadow:0 6px 24px rgba(0,0,0,.45);transition:width .32s cubic-bezier(.22,1,.36,1);z-index:2;pointer-events:none}
.cm-drape.left{left:8px;border-radius:2px 4px 8px 4px;border-right:1px solid rgba(255,255,255,.28)}
.cm-drape.right{right:8px;border-radius:4px 2px 4px 8px;border-left:1px solid rgba(255,255,255,.28)}
.cm-sheet.dragging .cm-drape,.cm-sheet.dragging .cm-glow,.cm-sheet.dragging .cm-slider-fill,.cm-sheet.dragging .cm-slider-thumb{transition:none!important}
.cm-readout{position:relative;z-index:5;text-align:center;padding:10px 18px;border-radius:16px;background:rgba(12,18,20,.64);border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.cm-readout strong{display:block;font-size:38px;line-height:1.05;font-weight:650;font-variant-numeric:tabular-nums;color:#f5faf6;letter-spacing:-0.02em}
.cm-readout span{display:block;font-size:12px;color:#b7d5b7;margin-top:4px}
.cm-drag-tip{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);z-index:5;font-size:10.5px;color:rgba(226,236,231,.68);background:rgba(12,18,20,.52);padding:3px 10px;border-radius:999px;pointer-events:none;white-space:nowrap}

.cm-slider-block{display:flex;flex-direction:column;gap:8px}
.cm-slider-labels{display:flex;justify-content:space-between;font-size:11.5px;color:#8f9b96;padding:0 2px}
.cm-slider-labels b{color:#dce9df;font-weight:550;font-variant-numeric:tabular-nums}
.cm-slider-wrap{position:relative;height:48px;display:flex;align-items:center;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.cm-slider-wrap.disabled{opacity:.42;cursor:default}
.cm-slider-track{position:relative;width:100%;height:16px;border-radius:999px;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.10);overflow:hidden;box-shadow:inset 0 2px 6px rgba(0,0,0,.38)}
.cm-slider-fill{position:absolute;left:0;top:0;bottom:0;width:var(--slider-pct,0%);border-radius:999px;background:linear-gradient(90deg,#3b9b6d 0%,#6ee7a8 100%);transition:width .24s cubic-bezier(.22,1,.36,1)}
.cm-slider-thumb{position:absolute;top:50%;left:var(--slider-pct,0%);width:32px;height:32px;transform:translate(-50%,-50%);border-radius:50%;background:linear-gradient(180deg,#ffffff 0%,#dce9df 100%);border:2px solid #2b6f4e;box-shadow:0 4px 16px rgba(0,0,0,.48),0 0 0 4px rgba(110,231,168,.18);transition:left .24s cubic-bezier(.22,1,.36,1),transform .14s ease;pointer-events:none}
.cm-sheet.dragging .cm-slider-thumb{transform:translate(-50%,-50%) scale(1.12);box-shadow:0 6px 20px rgba(0,0,0,.55),0 0 0 7px rgba(110,231,168,.26)}

.cm-presets{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.cm-preset{min-height:36px;border-radius:11px;font-size:12px;font-weight:520;font-variant-numeric:tabular-nums;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);color:#c3d0c9;transition:background .15s,border-color .15s,color .15s,transform .12s}
.cm-preset:hover:not(:disabled){background:rgba(255,255,255,.12);color:#fff}
.cm-preset:active:not(:disabled){transform:scale(.95)}
.cm-preset.active{background:rgba(91,215,139,.18);border-color:rgba(91,215,139,.48);color:#d7fae3}

.cm-actions{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.cm-act{min-height:52px;border-radius:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12.5px;font-weight:560;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#e9f1ec;transition:background .15s,border-color .15s,transform .12s}
.cm-act ha-icon{width:22px;height:22px;--mdc-icon-size:22px}
.cm-act:hover:not(:disabled){background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.24)}
.cm-act:active:not(:disabled){transform:scale(.95)}
.cm-act.primary{background:linear-gradient(180deg,rgba(91,215,139,.24),rgba(53,151,99,.18));border-color:rgba(91,215,139,.44);color:#e6fdf0}
.cm-act.stop{background:rgba(245,158,11,.15);border-color:rgba(245,158,11,.38);color:#fde68a}
.cm-act.stop:hover:not(:disabled){background:rgba(245,158,11,.24)}

@media(max-width:739px){
  .cm-backdrop{padding:0;background:#101719}
  .cm-sheet{width:100%;height:100dvh;max-width:none;max-height:none;border-radius:0;border:0;box-shadow:none;padding:max(18px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));justify-content:space-between;gap:18px;transform:translateY(28px)}
  .cm-backdrop.open .cm-sheet{transform:translateY(0)}
  .cm-tab{min-height:42px;font-size:14px}
  .cm-close{width:44px;height:44px}
  .cm-stage{flex:1;min-height:230px;max-height:360px}
  .cm-readout strong{font-size:48px}
  .cm-slider-wrap{height:58px}
  .cm-slider-track{height:22px}
  .cm-slider-thumb{width:40px;height:40px}
  .cm-preset{min-height:42px;font-size:13px}
  .cm-act{min-height:64px;border-radius:18px;font-size:13.5px}
  .cm-act ha-icon{width:25px;height:25px;--mdc-icon-size:25px}
}
`;


const DEFAULT_LAMP_FIXTURES = [
  {
    id: 'lamp_second_bed',
    name: '次卧主灯',
    room: '次卧',
    subtitle: '双灯泡 · 本地直连',
    pin: [66.2, 87.5],
    presets_entity: 'input_text.cw_lamp_custom_presets',
    bulbs: [
      {
        id: 'b1',
        name: '灯泡 1',
        subtitle: '192.168.1.250',
        entity: 'light.zhi_neng_cai_deng_2',
        timer: 'timer.cw_lamp_1_countdown',
        countdown_action: 'input_select.cw_lamp_1_countdown_action',
        sched_on_en: 'input_boolean.cw_lamp_1_sched_on_en',
        sched_on_time: 'input_datetime.cw_lamp_1_sched_on_time',
        sched_off_en: 'input_boolean.cw_lamp_1_sched_off_en',
        sched_off_time: 'input_datetime.cw_lamp_1_sched_off_time',
      },
      {
        id: 'b2',
        name: '灯泡 2',
        subtitle: '192.168.1.251',
        entity: 'light.zhi_neng_cai_deng_3',
        timer: 'timer.cw_lamp_2_countdown',
        countdown_action: 'input_select.cw_lamp_2_countdown_action',
        sched_on_en: 'input_boolean.cw_lamp_2_sched_on_en',
        sched_on_time: 'input_datetime.cw_lamp_2_sched_on_time',
        sched_off_en: 'input_boolean.cw_lamp_2_sched_off_en',
        sched_off_time: 'input_datetime.cw_lamp_2_sched_off_time',
      },
    ],
  },
];

const LAMP_COLOR_PRESETS = [
  { name: '琥珀', h: 32, s: 88, hex: '#ffaa44' },
  { name: '日落', h: 14, s: 94, hex: '#ff6633' },
  { name: '樱粉', h: 332, s: 68, hex: '#ff7eb6' },
  { name: '星紫', h: 268, s: 78, hex: '#9f6bff' },
  { name: '极光', h: 202, s: 88, hex: '#38bdf8' },
  { name: '森绿', h: 145, s: 76, hex: '#4ade80' },
];

const LAMP_SCENES = [
  {
    id: 'morning',
    name: '晨间唤醒',
    desc: '6000K · 100%',
    icon: 'weather-sunny',
    c1: '#d9ecff',
    c2: '#e8f4ff',
    b1: { mode: 'ct', kelvin: 6000, bri: 100 },
    b2: { mode: 'ct', kelvin: 6000, bri: 100 },
  },
  {
    id: 'read',
    name: '专注阅读',
    desc: '4500K · 85%',
    icon: 'book-open-variant',
    c1: '#fff4e0',
    c2: '#fff4e0',
    b1: { mode: 'ct', kelvin: 4500, bri: 85 },
    b2: { mode: 'ct', kelvin: 4500, bri: 85 },
  },
  {
    id: 'relax',
    name: '温馨放松',
    desc: '3200K · 60%',
    icon: 'sofa-outline',
    c1: '#ffd089',
    c2: '#ffd089',
    b1: { mode: 'ct', kelvin: 3200, bri: 60 },
    b2: { mode: 'ct', kelvin: 3200, bri: 60 },
  },
  {
    id: 'night',
    name: '助眠夜灯',
    desc: '2700K · 12%',
    icon: 'weather-night',
    c1: '#ff9d3b',
    c2: '#ff9d3b',
    b1: { mode: 'ct', kelvin: 2700, bri: 12 },
    b2: { mode: 'ct', kelvin: 2700, bri: 12 },
  },
  {
    id: 'sunset',
    name: '日落微醺',
    desc: '双色 · 橘橙+琥珀',
    icon: 'weather-sunset',
    dual: true,
    c1: '#ff6430',
    c2: '#ffaf42',
    b1: { mode: 'hs', h: 16, s: 92, bri: 55 },
    b2: { mode: 'hs', h: 35, s: 82, bri: 45 },
  },
  {
    id: 'cinema',
    name: '影院氛围',
    desc: '双色 · 深蓝+星紫',
    icon: 'movie-open-outline',
    dual: true,
    c1: '#3898ff',
    c2: '#9b5cff',
    b1: { mode: 'hs', h: 215, s: 88, bri: 28 },
    b2: { mode: 'hs', h: 272, s: 82, bri: 24 },
  },
];

function kelvinToRGB(k) {
  const temp = Math.max(2000, Math.min(7000, Number(k) || 4000)) / 100;
  let r, g, b;
  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }
  return [
    Math.round(Math.max(0, Math.min(255, r))),
    Math.round(Math.max(0, Math.min(255, g))),
    Math.round(Math.max(0, Math.min(255, b))),
  ];
}

function hsToRGB(h, s) {
  const hh = ((Number(h) || 0) % 360 + 360) % 360;
  const ss = Math.max(0, Math.min(100, Number(s) || 0)) / 100;
  const c = ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = 1 - c;
  let r = 0, g = 0, b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function rgbCss(rgb) {
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

function parseTimerDurationSec(str) {
  if (!str) return 0;
  const parts = String(str).split(':').map(Number);
  if (parts.length === 3 && parts.every(Number.isFinite)) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function formatCountdown(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = n => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

function presetBulbCss(entry) {
  if (!Array.isArray(entry) || entry[0] === -1) return '#475569';
  if (entry[0] === 1) return rgbCss(hsToRGB(entry[1], entry[2]));
  return rgbCss(kelvinToRGB(entry[1]));
}

function presetBulbLabel(entry) {
  if (!Array.isArray(entry) || entry[0] === -1) return '关';
  if (entry[0] === 1) return `彩光${entry[3] ?? 80}%`;
  return `${entry[1] ?? 4500}K ${entry[2] ?? 80}%`;
}

function lampThumbSVG(bInfos, uid = '0') {
  const list = Array.isArray(bInfos) && bInfos.length ? bInfos.slice(0, 3) : [{ on: false, cssColor: '#475569', briPct: 0 }];
  const safeId = String(uid).replace(/[^a-zA-Z0-9_-]/g, '');
  const xs = list.length === 1 ? [60] : list.length === 2 ? [42, 78] : [28, 60, 92];
  const r = list.length === 3 ? 12 : 15;
  const glowR = list.length === 3 ? 22 : 28;
  const barX = list.length === 1 ? 38 : list.length === 2 ? 24 : 14;
  const barW = list.length === 1 ? 44 : list.length === 2 ? 72 : 92;
  const defs = list.map((b, i) => {
    const c = b?.on ? b.cssColor : '#475569';
    const gOp = b?.on ? (0.22 + (b.briPct / 100) * 0.50).toFixed(2) : '0';
    return `<radialGradient id="lg${i}_${safeId}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${c}" stop-opacity="${gOp}"></stop><stop offset="100%" stop-color="${c}" stop-opacity="0"></stop></radialGradient>`;
  }).join('');
  const bulbsSvg = list.map((b, i) => {
    const cx = xs[i];
    const c = b?.on ? b.cssColor : '#475569';
    const op = b?.on ? (0.38 + (b.briPct / 100) * 0.62).toFixed(2) : '0.18';
    return `<line x1="${cx}" y1="18" x2="${cx}" y2="33" stroke="#94a3b8" stroke-width="2"></line>`
      + `<circle cx="${cx}" cy="56" r="${glowR}" fill="url(#lg${i}_${safeId})"></circle>`
      + `<rect x="${cx - 6}" y="31" width="12" height="7" rx="2.5" fill="#94a3b8"></rect>`
      + `<circle cx="${cx}" cy="53" r="${r}" fill="${c}" fill-opacity="${op}" stroke="${b?.on ? c : '#64748b'}" stroke-opacity="0.78" stroke-width="1.5"></circle>`
      + `<circle cx="${cx - 4}" cy="48" r="3" fill="#ffffff" fill-opacity="${b?.on ? '0.60' : '0.12'}"></circle>`;
  }).join('');
  return `<svg viewBox="0 0 120 100" width="50" height="42" style="flex-shrink:0" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs><rect x="${barX}" y="12" width="${barW}" height="6" rx="3" fill="#64748b"></rect>${bulbsSvg}</svg>`;
}

const lampCSS = `
.lamp-floor-glow{position:absolute;transform:translate(-50%,-50%);width:21%;height:26%;border-radius:50%;pointer-events:none;z-index:1;mix-blend-mode:screen;filter:blur(16px);opacity:0;transition:opacity .45s ease,background .35s ease}
.lamp-pin .pin-pct{font-size:10px;color:#fde68a;font-variant-numeric:tabular-nums;opacity:.95;margin-left:-1px}
.lamp-pin[data-state=off] .pin-pct{color:#8f9b96}
.lamp-pin[data-state=on]{border-color:var(--lamp-border,rgba(253,230,138,.65));box-shadow:inset 0 1px #ffffff26,0 0 14px var(--lamp-glow,rgba(253,224,138,.36)),0 7px 20px #00000030}
.lamp-pin[data-state=on] .pin-icon ha-icon{color:var(--lamp-color,#fde68a);filter:drop-shadow(0 0 6px var(--lamp-glow,rgba(253,224,138,.6)))}
.lamp-pin[data-state=unavailable]{opacity:.72}
.labels-hidden .lamp-pin .pin-pct{display:none}

.curtain-rail-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:5px}
.curtain-rail-grid[data-count="1"]{grid-template-columns:1fr}
.curtain-rail-grid[data-count="3"],.curtain-rail-grid[data-count="5"],.curtain-rail-grid[data-count="6"]{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.curtain-mini-card{display:flex;flex-direction:column;justify-content:space-between;gap:4px;width:100%;text-align:left;padding:8px 9px 7px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:inherit;cursor:pointer;transition:background .18s,border-color .18s}
.curtain-mini-card:hover{background:rgba(255,255,255,0.10);border-color:rgba(183,213,183,0.40)}
.curtain-mini-top{display:flex;align-items:center;justify-content:space-between;gap:4px}
.curtain-mini-top strong{font-size:12px;color:#eef2ef;font-weight:560;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.curtain-mini-mid{display:flex;align-items:center;justify-content:space-between;gap:4px}
.curtain-mini-card svg{width:36px!important;height:30px!important;flex-shrink:0}
.curtain-mini-st{font-size:11px;font-weight:600;line-height:1.25}
.curtain-mini-sub{font-size:9.5px;color:#8f9b96;margin-top:1px}
.curtain-mini-card.compact3{align-items:center;text-align:center;padding:7px 6px 6px;gap:3px}
.curtain-mini-card.compact3 .curtain-mini-top{width:100%;justify-content:center}
.curtain-mini-card.compact3 .curtain-mini-top strong{font-size:11.5px}
.curtain-mini-card.compact3 svg{width:38px!important;height:26px!important;margin:1px 0}
.curtain-mini-card.compact3 .curtain-mini-st{font-size:10.5px;font-variant-numeric:tabular-nums}
.curtain-mini-card.compact3 .curtain-bar-track{width:100%}
.curtain-bar-track{height:3.5px!important;margin-top:2px!important}
.curtain-rail-hint{display:none!important}

.lamp-rail-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:10px 0 5px!important}
.lamp-rail-heading small{font-size:10px;color:#9facaa;font-weight:450}
.lamp-rail-master-btn{padding:2px 8px;border-radius:999px;font-size:10px;font-weight:540;color:#fde68a;background:rgba(253,230,138,.12);border:1px solid rgba(253,230,138,.28);cursor:pointer;transition:background .15s}
.lamp-rail-master-btn:hover{background:rgba(253,230,138,.22)}
.lamp-rail-list{display:flex;flex-direction:column;gap:8px}
.lamp-rail-card{position:relative;display:block;width:100%;text-align:left;padding:9px 10px 8px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:inherit;cursor:pointer;transition:background .2s,border-color .2s,box-shadow .2s}
.lamp-rail-card:hover{background:rgba(255,255,255,0.10);border-color:rgba(253,230,138,0.42);box-shadow:0 6px 20px rgba(0,0,0,0.26)}
.lamp-rail-card[data-on=true]{border-color:var(--card-border,rgba(253,230,138,0.28));background:linear-gradient(135deg,var(--card-tint,rgba(253,230,138,0.09)),rgba(255,255,255,0.04))}
.lamp-rail-card.dragging .lamp-rail-bri-fill,.lamp-rail-card.dragging .lamp-rail-bri-thumb{transition:none!important}
.lamp-rail-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
.lamp-rail-title{display:flex;align-items:center;gap:6px;min-width:0}
.lamp-rail-title strong{font-size:13px;color:#eef2ef;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lamp-rail-badge{font-size:9.5px;color:#aebbb4;background:rgba(255,255,255,0.1);padding:1.5px 6px;border-radius:10px;white-space:nowrap}
.lamp-quick-btn{width:36px;height:20px;border-radius:12px;background:#3f4b49;padding:2px;flex-shrink:0;position:relative;box-shadow:inset 0 1px 4px #0005;transition:background .2s;cursor:pointer}
.lamp-quick-btn:after{content:'';display:block;width:16px;height:16px;background:#d5ded8;border-radius:50%;transition:transform .2s,background .2s;box-shadow:0 2px 5px #0005}
.lamp-quick-btn[aria-checked=true]{background:#d9a94e}
.lamp-quick-btn[aria-checked=true]:after{background:#fffdf5;transform:translateX(16px)}

.lamp-rail-bri-row{display:flex;align-items:center;gap:7px;min-height:26px;margin-top:6px;padding:2px 0;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer}
.lamp-rail-bri-ico{display:inline-flex;align-items:center;justify-content:center;color:#d6c9a5;opacity:.85;flex-shrink:0}
.lamp-rail-bri-ico ha-icon{width:14px;height:14px;--mdc-icon-size:14px}
.lamp-rail-bri-track{position:relative;flex:1;height:8px;border-radius:999px;background:rgba(255,255,255,.11);border:1px solid rgba(255,255,255,.09);box-shadow:inset 0 1px 4px rgba(0,0,0,.35);pointer-events:none}
.lamp-rail-bri-fill{position:absolute;left:0;top:0;bottom:0;border-radius:999px;transition:width .2s cubic-bezier(.22,1,.36,1),background .2s}
.lamp-rail-bri-thumb{position:absolute;top:50%;width:15px;height:15px;border-radius:50%;transform:translate(-50%,-50%);background:#fffdf5;border:2px solid #1d2629;box-shadow:0 2px 6px rgba(0,0,0,.52),0 0 0 2px rgba(253,230,138,.25);transition:left .2s cubic-bezier(.22,1,.36,1),transform .12s ease}
.lamp-rail-card.dragging .lamp-rail-bri-thumb{transform:translate(-50%,-50%) scale(1.2)}
.lamp-rail-bri-val{min-width:28px;text-align:right;font-size:10.5px;font-weight:600;color:#e5ece8;font-variant-numeric:tabular-nums;flex-shrink:0}

.lamp-rail-quick-scenes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,.07)}
.lamp-rail-sc-btn{height:24px;border-radius:7px;font-size:10.5px;font-weight:520;color:#cbd5d0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:background .15s,border-color .15s,color .15s}
.lamp-rail-sc-btn:hover{background:rgba(255,255,255,.14);border-color:rgba(253,230,138,.36);color:#fff}
.lamp-rail-sc-btn i{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.lamp-rail-pills{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.lamp-rail-pill{display:inline-flex;align-items:center;gap:3px;font-size:9.5px;padding:1.5px 6px;border-radius:999px;background:rgba(253,230,138,.12);border:1px solid rgba(253,230,138,.26);color:#fde68a;font-variant-numeric:tabular-nums}
.lamp-rail-pill.sched{background:rgba(125,211,252,.11);border-color:rgba(125,211,252,.26);color:#bae6fd}

.lm-backdrop{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,10,12,.72);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;pointer-events:none;transition:opacity .2s ease;overscroll-behavior:contain}
.lm-backdrop.open{opacity:1;pointer-events:auto}
.lm-backdrop[hidden]{display:none!important}
.lm-sheet{position:relative;width:min(490px,100%);max-height:calc(100dvh - 24px);overflow-y:auto;scrollbar-width:thin;display:flex;flex-direction:column;gap:10px;padding:15px 16px 16px;border-radius:22px;background:linear-gradient(160deg,rgba(29,40,44,.98) 0%,rgba(14,20,23,.99) 100%);border:1px solid rgba(255,255,255,.16);border-top-color:rgba(255,255,255,.28);box-shadow:0 28px 70px rgba(0,0,0,.64),inset 0 1px rgba(255,255,255,.12);color:#eef3ef;transform:translateY(14px) scale(.97);transition:transform .24s cubic-bezier(.22,1,.36,1);overscroll-behavior:contain}
.lm-sheet>*{flex-shrink:0}
.lm-backdrop.open .lm-sheet{transform:translateY(0) scale(1)}
.lm-sheet.dragging .lm-slider-thumb,.lm-sheet.dragging .lm-slider-fill,.lm-sheet.dragging .lm-stage-glow,.lm-sheet.dragging .lm-orb-circle,.lm-sheet.dragging .lm-pad-thumb{transition:none!important}
.lm-mobile-handle{display:none;width:36px;height:4px;border-radius:999px;background:rgba(255,255,255,.20);margin:0 auto 2px}

.lm-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.lm-tabs{display:inline-flex;align-items:center;gap:4px;padding:3px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}
.lm-tabs[hidden]{display:none!important}
.lm-tab{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:32px;padding:0 8px;border-radius:9px;font-size:12.5px;font-weight:520;color:#9facaa;transition:background .16s,color .16s;white-space:nowrap}
.lm-tab[aria-selected=true]{background:rgba(253,230,138,.18);color:#fff9e6;box-shadow:inset 0 0 0 1px rgba(253,230,138,.34)}
.lm-dot{width:7px;height:7px;border-radius:50%;background:#64748b;flex-shrink:0;transition:background .2s,box-shadow .2s}
.lm-close{width:36px;height:36px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.10);color:#c7d4cd;flex-shrink:0;margin-left:auto}
.lm-close:hover{background:rgba(255,255,255,.14);color:#fff}

.lm-meta{display:flex;align-items:center;justify-content:space-between;gap:10px}
.lm-meta-left{min-width:0}
.lm-meta-left strong{display:block;font-size:16px;font-weight:620;color:#f5f8f5}
.lm-meta-left small{display:block;font-size:11px;color:#8f9b96;margin-top:2px}
.lm-meta-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}
.lm-sync-btn{min-height:32px;padding:0 9px;border-radius:999px;font-size:11px;font-weight:540;color:#cbd5d0;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);display:inline-flex;align-items:center;gap:4px;transition:background .15s,color .15s}
.lm-sync-btn:hover{background:rgba(255,255,255,.14);color:#fff}
.lm-sync-btn ha-icon{width:14px;height:14px;--mdc-icon-size:14px}
.lm-sync-btn[hidden]{display:none!important}
.lm-pwr{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:0 12px;border-radius:999px;font-size:12px;font-weight:580;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#cbd5d0;transition:background .18s,border-color .18s,color .18s,box-shadow .18s}
.lm-pwr ha-icon{width:15px;height:15px;--mdc-icon-size:15px}
.lm-pwr[aria-pressed=true]{background:linear-gradient(135deg,rgba(253,224,138,.26),rgba(234,179,8,.18));border-color:rgba(253,224,138,.52);color:#fef3c7;box-shadow:0 0 16px rgba(253,224,138,.18)}

.lm-stage{position:relative;min-height:84px;flex-shrink:0;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#11191f 0%,#0a1014 100%);border:1px solid rgba(255,255,255,.11);display:flex;align-items:center;justify-content:space-between;padding:10px 12px;gap:10px}
.lm-stage-glow{position:absolute;inset:0;pointer-events:none;transition:background .22s ease,opacity .22s ease}
.lm-bulbs-row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;flex:1;min-width:0}
.lm-bulb-card{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:background .18s,border-color .18s,opacity .18s}
.lm-bulb-card:hover{background:rgba(255,255,255,.08)}
.lm-bulb-card.selected{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.20)}
.lm-bulb-card.dimmed{opacity:.45}
.lm-bulb-left{display:flex;align-items:center;gap:8px;min-width:0}
.lm-orb-circle{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#1e293b;border:1.5px solid rgba(255,255,255,.16);flex-shrink:0;transition:background .2s,box-shadow .2s,border-color .2s}
.lm-orb-circle ha-icon{width:17px;height:17px;--mdc-icon-size:17px;color:#94a3b8}
.lm-orb-meta{text-align:left;min-width:0}
.lm-orb-meta b{display:block;font-size:11.5px;color:#eef3ef;font-weight:560}
.lm-orb-meta span{display:block;font-size:10px;color:#9facaa;font-variant-numeric:tabular-nums;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lm-orb-pwr{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#94a3b8;flex-shrink:0;transition:background .15s,color .15s,border-color .15s}
.lm-orb-pwr:hover{background:rgba(255,255,255,.16);color:#fff}
.lm-orb-pwr[aria-pressed=true]{background:rgba(253,230,138,.20);border-color:rgba(253,230,138,.45);color:#fef3c7}
.lm-orb-pwr ha-icon{width:14px;height:14px;--mdc-icon-size:14px}

.lm-sec-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:3px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
.lm-sec-tab{min-height:31px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:12px;font-weight:540;color:#9facaa;transition:background .15s,color .15s}
.lm-sec-tab ha-icon{width:15px;height:15px;--mdc-icon-size:15px}
.lm-sec-tab[aria-selected=true]{background:rgba(255,255,255,.12);color:#f4f8f5;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}

.lm-panel{display:flex;flex-direction:column;gap:9px}
.lm-block{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}
.lm-block-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:#9facaa}
.lm-block-head b{color:#eef3ef;font-weight:580;font-variant-numeric:tabular-nums}

.lm-slider-wrap{position:relative;height:30px;display:flex;align-items:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer}
.lm-slider-track{position:relative;width:100%;height:14px;border-radius:999px;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.10);overflow:hidden;box-shadow:inset 0 2px 5px rgba(0,0,0,.35);pointer-events:none}
.lm-slider-fill{position:absolute;left:0;top:0;bottom:0;border-radius:999px;pointer-events:none;transition:width .15s ease}
.lm-slider-track.bri .lm-slider-fill{background:linear-gradient(90deg,#92743b 0%,#fde68a 100%)}
.lm-slider-track.ct{background:linear-gradient(90deg,#ff9d3b 0%,#fff4de 52%,#bfe6ff 100%)}
.lm-slider-thumb{position:absolute;top:50%;width:24px;height:24px;transform:translate(-50%,-50%);border-radius:50%;background:#ffffff;border:2px solid #1e293b;box-shadow:0 3px 10px rgba(0,0,0,.52),0 0 0 3px rgba(255,255,255,.16);pointer-events:none;transition:left .15s ease,transform .12s ease}
.lm-sheet.dragging .lm-slider-thumb{transform:translate(-50%,-50%) scale(1.16)}
.lm-drag-tip{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%) scale(.9);padding:2px 7px;border-radius:7px;background:#0f172a;border:1px solid rgba(255,255,255,.22);color:#fef3c7;font-size:11px;font-weight:620;white-space:nowrap;font-variant-numeric:tabular-nums;opacity:0;pointer-events:none;transition:opacity .12s,transform .12s;box-shadow:0 4px 12px rgba(0,0,0,.45)}
.lm-slider-wrap.active-drag .lm-drag-tip{opacity:1;transform:translateX(-50%) scale(1)}

.lm-pad2d{position:relative;width:100%;height:92px;border-radius:12px;overflow:hidden;cursor:crosshair;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 2px 10px rgba(0,0,0,.28);background:linear-gradient(to top,rgba(255,255,255,.96) 0%,rgba(255,255,255,0) 100%),linear-gradient(to right,#ff3b30 0%,#ffcc00 17%,#34c759 33%,#00c7be 50%,#007aff 67%,#af52de 83%,#ff2d55 100%)}
.lm-pad-thumb{position:absolute;width:22px;height:22px;transform:translate(-50%,-50%);border-radius:50%;border:2.5px solid #ffffff;box-shadow:0 2px 10px rgba(0,0,0,.65),0 0 0 2px rgba(0,0,0,.25);pointer-events:none;transition:left .12s ease,top .12s ease,transform .12s ease}
.lm-sheet.dragging .lm-pad-thumb{transform:translate(-50%,-50%) scale(1.2)}

.lm-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.lm-chip{min-height:29px;padding:0 6px;border-radius:8px;font-size:11px;font-weight:520;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);color:#c3d0c9;transition:background .15s,border-color .15s,color .15s}
.lm-chip:hover{background:rgba(255,255,255,.12);color:#fff}
.lm-chip.active{background:rgba(253,230,138,.18);border-color:rgba(253,230,138,.48);color:#fef3c7}

.lm-mode-switch{display:inline-flex;gap:3px;padding:2px;border-radius:9px;background:rgba(255,255,255,.06)}
.lm-mode-btn{padding:4px 9px;border-radius:7px;font-size:11px;color:#9facaa}
.lm-mode-btn[aria-selected=true]{background:rgba(255,255,255,.15);color:#fff;font-weight:550}

.lm-swatches{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
.lm-swatch{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 3px;border-radius:9px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);font-size:10px;color:#d6e0db;transition:background .15s,border-color .15s,transform .12s}
.lm-swatch:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.24);transform:translateY(-1px)}
.lm-swatch i{width:16px;height:16px;border-radius:50%;flex-shrink:0;box-shadow:0 0 8px rgba(0,0,0,.35)}

.lm-scene-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.lm-scene-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:13px;text-align:left;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.10);color:#eef3ef;transition:transform .16s,background .16s,border-color .16s,box-shadow .16s}
.lm-scene-card:hover{transform:translateY(-1px);background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.24);box-shadow:0 6px 18px rgba(0,0,0,.28)}
.lm-scene-card:active{transform:scale(.97)}
.lm-scene-swatch{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid rgba(255,255,255,.20);box-shadow:0 4px 12px rgba(0,0,0,.32)}
.lm-scene-swatch ha-icon{width:17px;height:17px;--mdc-icon-size:17px;color:#111827}
.lm-scene-copy{min-width:0;flex:1}
.lm-scene-copy strong{display:block;font-size:12.5px;font-weight:580;color:#f3f7f4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lm-scene-copy small{display:block;font-size:10px;color:#9facaa;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.lm-preset-save-bar{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:10px;background:rgba(253,230,138,.08);border:1px solid rgba(253,230,138,.28)}
.lm-preset-save-bar input{flex:1;min-width:0;height:28px;padding:0 9px;border-radius:7px;background:rgba(0,0,0,.34);border:1px solid rgba(255,255,255,.16);color:#f4f8f5;font-size:12px}
.lm-preset-save-bar input:focus{outline:1px solid rgba(253,230,138,.55)}
.lm-preset-empty{font-size:11px;color:#8f9b96;padding:8px 10px;border-radius:10px;border:1px dashed rgba(255,255,255,.11);text-align:center;line-height:1.45}
.lm-preset-card{padding-right:28px}
.lm-preset-del{position:absolute;top:6px;right:6px;width:20px;height:20px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;color:#9facaa;background:rgba(255,255,255,.06);transition:background .15s,color .15s}
.lm-preset-del:hover{background:rgba(239,68,68,.24);color:#fecaca}
.lm-preset-del ha-icon{width:13px;height:13px;--mdc-icon-size:13px}

.lm-fade-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.lm-fade-info{display:flex;align-items:center;gap:8px}
.lm-fade-info ha-icon{width:18px;height:18px;--mdc-icon-size:18px;color:#fde68a}
.lm-fade-info strong{display:block;font-size:12.5px;color:#eef3ef}
.lm-fade-info small{display:block;font-size:10.5px;color:#8f9b96}
.lm-fade-btns{display:flex;gap:6px}

.lm-cd-banner{display:flex;flex-direction:column;gap:7px;padding:9px 11px;border-radius:11px;background:rgba(253,230,138,.10);border:1px solid rgba(253,230,138,.28)}
.lm-cd-banner[hidden]{display:none!important}
.lm-cd-banner-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.lm-cd-banner strong{display:block;font-size:18px;font-weight:650;color:#fef3c7;font-variant-numeric:tabular-nums}
.lm-cd-banner small{display:block;font-size:10.5px;color:#d6d0ba;margin-top:1px}
.lm-cd-progress{height:4px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}
.lm-cd-progress i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#fde68a);transition:width .6s linear}
.lm-cd-btns{display:flex;gap:6px}
.lm-mini-btn{padding:5px 10px;border-radius:8px;font-size:11px;font-weight:540;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.14);color:#eef3ef;display:inline-flex;align-items:center;gap:4px}
.lm-mini-btn[hidden]{display:none!important}
.lm-mini-btn ha-icon{width:13px;height:13px;--mdc-icon-size:13px}
.lm-mini-btn:hover{background:rgba(255,255,255,.18)}
.lm-mini-btn.danger{background:rgba(239,68,68,.16);border-color:rgba(239,68,68,.36);color:#fecaca}
.lm-mini-btn.primary{background:rgba(91,215,139,.20);border-color:rgba(91,215,139,.44);color:#dcfce7}
.lm-mini-btn.gold{background:rgba(253,230,138,.14);border-color:rgba(253,230,138,.36);color:#fef3c7}

.lm-cd-custom{display:flex;align-items:center;gap:8px}
.lm-cd-custom input{width:68px;height:29px;padding:0 8px;border-radius:8px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.14);color:#eef3ef;text-align:center;font-variant-numeric:tabular-nums}
.lm-cd-custom span{font-size:11.5px;color:#9facaa}

.lm-sched-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.lm-sched-row:last-child{border-bottom:0;padding-bottom:0}
.lm-sched-info{display:flex;align-items:center;gap:8px;min-width:0}
.lm-sched-info ha-icon{width:18px;height:18px;--mdc-icon-size:18px;color:#fde68a}
.lm-sched-info strong{display:block;font-size:12.5px;color:#eef3ef;font-weight:540}
.lm-sched-info small{display:block;font-size:10.5px;color:#8f9b96;margin-top:1px}
.lm-sched-ctrl{display:flex;align-items:center;gap:10px}
.lm-time-input{height:30px;padding:0 8px;border-radius:8px;background:rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.15);color:#eef3ef;font-size:12.5px;font-variant-numeric:tabular-nums;color-scheme:dark}
.lm-note{font-size:10.5px;color:#8f9b96;line-height:1.4;display:flex;align-items:center;gap:6px}
.lm-note ha-icon{width:14px;height:14px;--mdc-icon-size:14px;color:#8fb89d}

@media(max-width:739px){
  .lm-backdrop{padding:0;background:#101719}
  .lm-sheet{width:100%;height:100dvh;max-width:none;max-height:none;border-radius:0;border:0;box-shadow:none;padding:max(14px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left))}
  .lm-mobile-handle{display:block}
  .lm-bulbs-row{grid-template-columns:1fr}
  .lm-stage{min-height:auto;padding:10px}
  .lm-slider-wrap{height:36px}
  .lm-slider-thumb{width:26px;height:26px}
  .lm-pad2d{height:112px}
  .lm-swatches{grid-template-columns:repeat(3,minmax(0,1fr))}
  .lamp-rail-bri-row{min-height:32px}
  .lamp-rail-bri-thumb{width:18px;height:18px}
}
`;

class HomeFloorplan extends HTMLElement {
  constructor() {
    super(); this.attachShadow({mode:'open'});this._selected=null;this._zoom=1;this._labels=true;this._pending=new Set();this._editMode=false;this._drag=null;this._pinBackup=null;this._draftPins=null;this._curtainModalId=null;this._curtainDrag=null;this._curtainOptimistic={};this._lampModalId=null;this._lampTarget='all';this._lampSection='control';this._lampColorMode='ct';this._lampDrag=null;this._lampRailDrag=null;this._lampOptimistic={};this._lampCountdownAction='turn_off';this._lampTick=null;this._lampPresetFormOpen=false;this._suppressLampCardClickUntil=0;this._lmBackdropDown=false;this._cmBackdropDown=false;this._lastRailHtml='';this._onWinPointerMove=(e)=>this._pointerMove(e);this._onWinPointerUp=(e)=>this._pointerUp(e);this._onWinBlur=()=>{if(this._lampDrag)this._finishLampDrag(true);if(this._lampRailDrag)this._finishLampRailDrag(true);if(this._curtainDrag)this._pointerUp({pointerId:this._curtainDrag.pointerId,type:'pointercancel'});};this._onTouchGuard=(e)=>{if(e.target?.closest?.('[data-lm-slider],[data-lm-pad2d],[data-lamp-rail-bri],[data-cm-slider]')){e.preventDefault();}};
    this.shadowRoot.addEventListener('click',event=>this._click(event));
    this.shadowRoot.addEventListener('pointerdown',event=>this._pointerDown(event));
    this.shadowRoot.addEventListener('pointermove',event=>this._pointerMove(event));
    this.shadowRoot.addEventListener('pointerup',event=>this._pointerUp(event));
    this.shadowRoot.addEventListener('pointercancel',event=>this._pointerUp(event));
    this.shadowRoot.addEventListener('change',event=>this._change(event));
    this.shadowRoot.addEventListener('input',event=>{if(event.target.dataset.brightness)event.target.nextElementSibling.textContent=event.target.value+'%';});
    this.shadowRoot.addEventListener('focusout',()=>{clearTimeout(this._blurTimer);this._blurTimer=setTimeout(()=>this._update(),0);});
    this._onResize=()=>{cancelAnimationFrame(this._resizeFrame);this._resizeFrame=requestAnimationFrame(()=>this._applyZoom());};
    this._onKeyDown=(e)=>{if(e.key==='Escape'){if(this._lampModalId)this._closeLampModal();else if(this._curtainModalId)this._closeCurtainModal();}else if(e.key==='Enter'&&this.shadowRoot.activeElement?.matches('[data-lm-cd-input]')){const mins=Math.max(1,Math.min(720,Math.round(Number(this.shadowRoot.activeElement.value||15))));this._lampStartCountdown(mins);}else if(e.key==='Enter'&&this.shadowRoot.activeElement?.matches('[data-lm-preset-name]')){this._lampSaveCustomPreset();}};
  }
  setConfig(value){this.config=value;}
  set config(value){this._config=value;this._build();}
  set hass(value){this._hass=value;if(!this.shadowRoot.querySelector('.scene'))this._build();else this._update();}
  get hass(){return this._hass;}
  connectedCallback(){window.addEventListener('keydown',this._onKeyDown);if(this.shadowRoot.querySelector('.viewport'))this._observeSize();clearInterval(this._clockTimer);clearInterval(this._lampTick);this._detachWinDrag();this.shadowRoot.removeEventListener('touchstart',this._onTouchGuard);this._clockTimer=setInterval(()=>{const el=this.shadowRoot.querySelector('[data-clock]');if(el)el.textContent=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());},30000);clearInterval(this._lampTick);this._lampTick=setInterval(()=>this._tickLampCountdowns(),1000);this.shadowRoot.addEventListener('touchstart',this._onTouchGuard,{passive:false});}
  disconnectedCallback(){window.removeEventListener('keydown',this._onKeyDown);clearInterval(this._clockTimer);clearTimeout(this._toastTimer);clearTimeout(this._blurTimer);this._resizeObserver?.disconnect();cancelAnimationFrame(this._resizeFrame);window.removeEventListener('resize',this._onResize);window.visualViewport?.removeEventListener('resize',this._onResize);}
  _observeSize(){this._resizeObserver?.disconnect();this._resizeObserver=new ResizeObserver(this._onResize);this._resizeObserver.observe(this.shadowRoot.querySelector('.viewport'));window.removeEventListener('resize',this._onResize);window.addEventListener('resize',this._onResize);window.visualViewport?.removeEventListener('resize',this._onResize);window.visualViewport?.addEventListener('resize',this._onResize);this._onResize();}
  _curtains(){return Array.isArray(this._config?.curtains)&&this._config.curtains.length?this._config.curtains:DEFAULT_CURTAINS;}
  _curtainInfo(ct){
    const s=this._state(ct.entity);
    const online=!unavailable(s);
    const opt=this._curtainOptimistic[ct.entity];
    const useOpt=opt&&Date.now()<opt.until&&online;
    const rawPos=s?.attributes?.current_position;
    let pos=Number.isFinite(Number(rawPos))?Math.max(0,Math.min(100,Math.round(Number(rawPos)))):(s?.state==='open'?100:(s?.state==='closed'?0:null));
    if(useOpt&&opt.pos!=null)pos=opt.pos;
    const rawState=s?.state||'unavailable';
    const moving=online&&(rawState==='opening'||rawState==='closing');
    let statusText,statusColor;
    if(!online){statusText='设备离线';statusColor='#94a3b8';}
    else if(rawState==='opening'){statusText=pos!=null?`正在打开 · ${pos}%`:'正在打开…';statusColor='#f59e0b';}
    else if(rawState==='closing'){statusText=pos!=null?`正在关闭 · ${pos}%`:'正在关闭…';statusColor='#f59e0b';}
    else if(pos===100){statusText='已全开 · 100%';statusColor='#5bd78b';}
    else if(pos===0){statusText='已关闭 · 0%';statusColor='#94a3b8';}
    else if(pos!=null){statusText=`开启 ${pos}%`;statusColor='#38bdf8';}
    else{statusText=rawState==='open'?'已开启':'已关闭';statusColor=rawState==='open'?'#5bd78b':'#94a3b8';}
    const pinState=!online?'unavailable':moving?'moving':(pos===0?'closed':'open');
    return {s,online,pos,moving,rawState,statusText,statusColor,pinState,iconName:online&&pos===0?'curtains-closed':'curtains'};
  }

  _attachWinDrag(){
    window.addEventListener('pointermove',this._onWinPointerMove,{capture:true,passive:false});
    window.addEventListener('pointerup',this._onWinPointerUp,true);
    window.addEventListener('mouseup',this._onWinPointerUp,true);
    window.addEventListener('pointercancel',this._onWinPointerUp,true);
    window.addEventListener('blur',this._onWinBlur);
  }
  _detachWinDrag(){
    window.removeEventListener('pointermove',this._onWinPointerMove,true);
    window.removeEventListener('pointerup',this._onWinPointerUp,true);
    window.removeEventListener('mouseup',this._onWinPointerUp,true);
    window.removeEventListener('pointercancel',this._onWinPointerUp,true);
    window.removeEventListener('blur',this._onWinBlur);
  }
  _lamps(){return Array.isArray(this._config?.lamp_fixtures)&&this._config.lamp_fixtures.length?this._config.lamp_fixtures:DEFAULT_LAMP_FIXTURES;}
  _timerMeta(timerEntity){
    if(!timerEntity)return {active:false,rem:0,total:0};
    const ts=this._state(timerEntity);
    if(!ts||ts.state!=='active')return {active:false,rem:0,total:0};
    const total=parseTimerDurationSec(ts.attributes?.duration)||1;
    const fin=ts.attributes?.finishes_at;
    const rem=fin?Math.max(0,Math.ceil((Date.parse(fin)-Date.now())/1000)):parseTimerDurationSec(ts.attributes?.remaining||ts.attributes?.duration);
    return {active:rem>0,rem,total:Math.max(total,rem)};
  }
  _bulbInfo(bulb){
    const s=this._state(bulb.entity);
    const online=!unavailable(s);
    const opt=this._lampOptimistic[bulb.entity];
    const useOpt=opt&&Date.now()<opt.until&&online;
    let on=online&&s.state==='on';
    if(useOpt&&opt.on!==undefined)on=opt.on;
    const rawBri=s?.attributes?.brightness;
    let briPct=(rawBri!=null&&Number.isFinite(Number(rawBri)))?Math.max(1,Math.min(100,Math.round(Number(rawBri)/255*100))):(on?100:0);
    if(useOpt&&opt.briPct!=null)briPct=opt.briPct;
    const attrMode=s?.attributes?.color_mode;
    let mode=(attrMode==='hs'||attrMode==='rgb'||attrMode==='xy')?'hs':'ct';
    if(useOpt&&opt.mode)mode=opt.mode;
    const rawK=s?.attributes?.color_temp_kelvin;
    let kelvin=(rawK!=null&&Number.isFinite(Number(rawK)))?Math.max(2700,Math.min(6500,Math.round(Number(rawK)))):4500;
    if(useOpt&&opt.kelvin!=null)kelvin=opt.kelvin;
    const rawHs=s?.attributes?.hs_color;
    let hue=(Array.isArray(rawHs)&&rawHs[0]!=null&&Number.isFinite(Number(rawHs[0])))?Math.round(Number(rawHs[0])):32;
    let sat=(Array.isArray(rawHs)&&rawHs[1]!=null&&Number.isFinite(Number(rawHs[1])))?Math.round(Number(rawHs[1])):85;
    if(useOpt&&opt.hue!=null)hue=opt.hue;
    if(useOpt&&opt.sat!=null)sat=opt.sat;
    const rgb=mode==='hs'?hsToRGB(hue,sat):kelvinToRGB(kelvin);
    const cssColor=rgbCss(rgb);
    const tm=this._timerMeta(bulb.timer);
    const countdownAction=(bulb.countdown_action&&this._state(bulb.countdown_action)?.state)||'turn_off';
    const schedOnEn=Boolean(bulb.sched_on_en&&this._state(bulb.sched_on_en)?.state==='on');
    const schedOnTime=((bulb.sched_on_time&&this._state(bulb.sched_on_time)?.state)||'19:00:00').slice(0,5);
    const schedOffEn=Boolean(bulb.sched_off_en&&this._state(bulb.sched_off_en)?.state==='on');
    const schedOffTime=((bulb.sched_off_time&&this._state(bulb.sched_off_time)?.state)||'23:30:00').slice(0,5);
    const shortSpec=!online?'离线':!on?'已关闭':(mode==='hs'?`彩光 · ${briPct}%`:`${kelvin}K · ${briPct}%`);
    return {bulb,s,online,on,briPct,mode,kelvin,hue,sat,rgb,cssColor,shortSpec,timerActive:tm.active,timerRemainingSec:tm.rem,timerTotalSec:tm.total,countdownAction,schedOnEn,schedOnTime,schedOffEn,schedOffTime};
  }
  _fixtureInfo(fx){
    const bInfos=(fx.bulbs||[]).map(b=>this._bulbInfo(b));
    const onlineList=bInfos.filter(b=>b.online);
    const onList=bInfos.filter(b=>b.on);
    const anyOn=onList.length>0;
    const allOn=onlineList.length>0&&onList.length===onlineList.length;
    const avgBri=anyOn?Math.round(onList.reduce((a,b)=>a+b.briPct,0)/onList.length):0;
    const primary=onList[0]||bInfos[0];
    const cssColor=anyOn&&primary?primary.cssColor:'#94a3b8';
    const rgb=anyOn&&primary?primary.rgb:[148,163,184];
    const b1=bInfos[0], b2=bInfos[1];
    const outOfSync=bInfos.length>=2&&b1&&b2&&b1.online&&b2.online&&(b1.on!==b2.on||Math.abs(b1.briPct-b2.briPct)>8||b1.mode!==b2.mode||(b1.mode==='ct'&&Math.abs(b1.kelvin-b2.kelvin)>300)||(b1.mode==='hs'&&Math.abs(b1.hue-b2.hue)>15));
    const canSwap=bInfos.length===2&&b1?.on&&b2?.on&&(b1.mode!==b2.mode||(b1.mode==='ct'&&Math.abs(b1.kelvin-b2.kelvin)>300)||(b1.mode==='hs'&&Math.abs(b1.hue-b2.hue)>12)||Math.abs(b1.briPct-b2.briPct)>10);
    let statusText,statusColor;
    if(!onlineList.length){statusText='设备离线';statusColor='#94a3b8';}
    else if(!anyOn){statusText='已关闭';statusColor='#94a3b8';}
    else if(bInfos.length===1){statusText=`已开启 · ${avgBri}%`;statusColor=cssColor;}
    else if(onList.length===bInfos.length){statusText=`${bInfos.length===2?'双灯':'全部'}开启 · ${avgBri}%`;statusColor=cssColor;}
    else{statusText=`${onList[0].bulb.name}开启 · ${onList[0].briPct}%`;statusColor=cssColor;}
    let modeDesc=fx.subtitle||'点击调控';
    if(anyOn&&primary){
      if(b1?.on&&b2?.on&&b1.mode==='hs'&&b2.mode==='hs'&&Math.abs(b1.hue-b2.hue)>12){
        modeDesc='双色氛围 · 彩光混搭';
      }else{
        modeDesc=primary.mode==='hs'?`彩光模式 · 色相 ${primary.hue}°`:`白光 ${primary.kelvin}K · ${primary.kelvin<=3300?'暖黄':primary.kelvin>=5300?'冷白':'自然白'}`;
      }
    }
    const activeTimers=bInfos.filter(b=>b.timerActive);
    const activeSchedOn=bInfos.find(b=>b.schedOnEn);
    const activeSchedOff=bInfos.find(b=>b.schedOffEn);
    const sleepFading=this._state('script.cw_lamp_fade_sleep')?.state==='on';
    const pinState=!onlineList.length?'unavailable':anyOn?'on':'off';
    return {fx,bInfos,onlineCount:onlineList.length,onCount:onList.length,anyOn,allOn,avgBri,cssColor,rgb,outOfSync,canSwap,statusText,statusColor,modeDesc,activeTimers,activeSchedOn,activeSchedOff,sleepFading,pinState};
  }
  _lampCustomPresets(fx){
    if(!fx)return [];
    const ent=fx.presets_entity;
    let raw='';
    if(ent&&this._state(ent)){
      raw=this._state(ent).state||'';
    }else{
      try{raw=localStorage.getItem(`home_atlas_lamp_presets_${fx.id}`)||'';}catch(_){}
    }
    try{
      const arr=JSON.parse(raw||'[]');
      return Array.isArray(arr)?arr.filter(p=>p&&typeof p.n==='string'&&Array.isArray(p.b)):[];
    }catch(_){return [];}
  }
  async _lampWriteCustomPresets(fx, list){
    const str=JSON.stringify(list);
    if(str.length>255)return {ok:false,reason:'容量已满（HA 同步上限 5 组，请先删除旧预设）'};
    const ent=fx.presets_entity;
    if(ent&&this._state(ent)){
      try{
        await this._hass.callService('input_text','set_value',{entity_id:ent,value:str});
        return {ok:true,synced:true};
      }catch(_){
        return {ok:false,reason:'HA 同步保存失败'};
      }
    }else{
      try{localStorage.setItem(`home_atlas_lamp_presets_${fx.id}`,str);return {ok:true,synced:false};}
      catch(_){return {ok:false,reason:'本地保存失败'};}
    }
  }
  _lampSuggestPresetName(fx){
    const fi=this._fixtureInfo(fx);
    const onList=fi.bInfos.filter(b=>b.on);
    if(!onList.length)return '全关预设';
    if(onList.length>=2&&onList[0].mode==='hs'&&onList[1].mode==='hs'&&Math.abs(onList[0].hue-onList[1].hue)>15)return '双色氛围';
    const p=onList[0];
    if(p.mode==='hs')return `彩光${p.briPct}%`;
    const tone=p.kelvin<=3100?'暖黄':p.kelvin<=4000?'暖白':p.kelvin<=5200?'自然白':'冷白';
    return `${tone}${p.briPct}%`;
  }
  async _lampSaveCustomPreset(){
    const fx=this._activeLampFixture();
    if(!fx)return;
    const inp=this.shadowRoot.querySelector('[data-lm-preset-name]');
    const name=String(inp?.value||this._lampSuggestPresetName(fx)).trim().slice(0,8);
    if(!name){this._toast('请输入预设名称');return;}
    const fi=this._fixtureInfo(fx);
    const snap=fi.bInfos.map(bi=>{
      if(!bi.on)return [-1];
      if(bi.mode==='hs')return [1,Math.round(bi.hue),Math.round(bi.sat),Math.round(bi.briPct)];
      return [0,Math.round(bi.kelvin),Math.round(bi.briPct)];
    });
    const list=this._lampCustomPresets(fx).slice();
    const existIdx=list.findIndex(p=>p.n===name);
    if(existIdx>=0)list[existIdx]={n:name,b:snap};
    else{
      if(list.length>=5){this._toast('最多保存 5 组预设，请先删除不常用的');return;}
      list.push({n:name,b:snap});
    }
    const res=await this._lampWriteCustomPresets(fx,list);
    if(!res.ok){this._toast(res.reason);return;}
    this._lampPresetFormOpen=false;
    this._toast(res.synced?`已保存「${name}」（手机与网页已同步）`:`已保存「${name}」`);
    setTimeout(()=>{if(this._lampModalId)this._renderLampModal();},220);
  }
  async _lampDeleteCustomPreset(idx){
    const fx=this._activeLampFixture();
    if(!fx)return;
    const list=this._lampCustomPresets(fx).slice();
    if(idx<0||idx>=list.length)return;
    const removed=list.splice(idx,1)[0];
    const res=await this._lampWriteCustomPresets(fx,list);
    if(!res.ok){this._toast(res.reason);return;}
    this._toast(`已删除预设「${removed.n}」`);
    setTimeout(()=>{if(this._lampModalId)this._renderLampModal();},220);
  }
  async _lampApplyCustomPreset(idx, fixtureId){
    const fx=this._lamps().find(f=>f.id===fixtureId)||this._activeLampFixture();
    if(!fx)return;
    const list=this._lampCustomPresets(fx);
    const preset=list[idx];
    if(!preset)return;
    const bulbs=fx.bulbs||[];
    const calls=[];
    bulbs.forEach((b,i)=>{
      const spec=preset.b[i]||preset.b[0];
      if(!Array.isArray(spec)||spec[0]===-1){
        this._lampOptimistic[b.entity]={...(this._lampOptimistic[b.entity]||{}),on:false,until:Date.now()+3500};
        calls.push(this._hass.callService('light','turn_off',{entity_id:b.entity}));
      }else if(spec[0]===1){
        const h=Number(spec[1])||0, s=Number(spec[2])||80, bri=Math.max(1,Math.min(100,Number(spec[3])||80));
        this._lampOptimistic[b.entity]={on:true,mode:'hs',hue:h,sat:s,briPct:bri,until:Date.now()+3800};
        calls.push(this._hass.callService('light','turn_on',{entity_id:b.entity,hs_color:[h,s],brightness_pct:bri}));
      }else{
        const k=Math.max(2700,Math.min(6500,Number(spec[1])||4500)), bri=Math.max(1,Math.min(100,Number(spec[2])||80));
        this._lampOptimistic[b.entity]={on:true,mode:'ct',kelvin:k,briPct:bri,until:Date.now()+3800};
        calls.push(this._hass.callService('light','turn_on',{entity_id:b.entity,color_temp_kelvin:k,brightness_pct:bri}));
      }
    });
    if(this._lampModalId)this._patchLampModal();
    this._update(true);
    try{
      await Promise.all(calls);
      this._toast(`已切换至「${preset.n}」`);
    }catch(_){this._toast('预设切换失败');}
    this._update(true);
  }
  async _lampSwapBulbs(){
    const fx=this._activeLampFixture();
    const bulbs=fx?.bulbs||[];
    if(bulbs.length!==2)return;
    const [i1,i2]=bulbs.map(b=>this._bulbInfo(b));
    const buildCall=(entity,src)=>{
      if(!src.on){
        this._lampOptimistic[entity]={...(this._lampOptimistic[entity]||{}),on:false,until:Date.now()+3500};
        return this._hass.callService('light','turn_off',{entity_id:entity});
      }
      const data={entity_id:entity,brightness_pct:Math.max(1,src.briPct||80)};
      const opt={on:true,briPct:data.brightness_pct,mode:src.mode,until:Date.now()+3800};
      if(src.mode==='hs'){data.hs_color=[src.hue,src.sat];opt.hue=src.hue;opt.sat=src.sat;}
      else{data.color_temp_kelvin=src.kelvin;opt.kelvin=src.kelvin;}
      this._lampOptimistic[entity]=opt;
      return this._hass.callService('light','turn_on',data);
    };
    const calls=[buildCall(bulbs[0].entity,i2),buildCall(bulbs[1].entity,i1)];
    this._patchLampModal();
    this._update(true);
    try{
      await Promise.all(calls);
      this._toast('已互换两颗灯泡配色与亮度');
    }catch(_){this._toast('互换失败');}
    this._update(true);
  }
  async _lampMasterToggleAll(){
    const lamps=this._lamps();
    const allIds=lamps.flatMap(fx=>(fx.bulbs||[]).map(b=>b.entity));
    const anyOn=lamps.some(fx=>this._fixtureInfo(fx).anyOn);
    const turnOn=!anyOn;
    for(const id of allIds)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),on:turnOn,until:Date.now()+3200};
    this._update(true);
    try{
      await this._hass.callService('light',turnOn?'turn_on':'turn_off',{entity_id:allIds});
      this._toast(turnOn?'已开启全屋灯光':'已关闭全屋灯光');
    }catch(_){
      for(const id of allIds)delete this._lampOptimistic[id];
      this._toast('全屋灯光控制失败');
    }
    this._update(true);
  }

  _zone(){return this._selected?(this._config?.zones.find(z=>z.id===this._selected)||null):null;}
  _state(id){return this._hass?.states[id];}
  _selectZone(id){this._selected=(this._selected===id)?null:id;this._renderRail();this._applyZoom();}
  _build(){
    if(!this._config||!this._hass)return;
    this._lastRailHtml='';const c=this._config,asset=esc(c.force_night?(c.night_image||c.image):c.image),zones=c.zones,curtains=this._curtains(),lamps=this._lamps();if(c.hide_labels)this._labels=false;
    const width=Number(c.image_width)||1365, height=Number(c.image_height)||1024;
    this._aspectRatio=width/height;
    const spaceItems=zones.map((z,i)=>`<button class="space-item" data-zone="${esc(z.id)}" aria-label="选择${esc(z.name)}" aria-pressed="false"><span><span class="space-index">${String(i+1).padStart(2,'0')}</span> ${esc(z.name)}</span><span>${icon(z.icon||'floor-plan')}</span></button>`).join('');
    const curtainPins=curtains.map(ct=>`<button class="pin curtain-pin" style="left:${ct.pin[0]}%;top:${ct.pin[1]}%" data-curtain="${esc(ct.id)}" aria-label="控制${esc(ct.name)}" aria-pressed="false"><span class="pin-icon" style="display:inline-flex;align-items:center;justify-content:center">${icon('curtains')}</span><span class="pin-name">${esc(ct.name)}</span><span class="pin-pct" data-curtain-pct="${esc(ct.id)}"></span></button>`).join('');
    this.shadowRoot.innerHTML=`<style>${css}</style><main class="page"><header class="top"><div><h1>我的家</h1><p class="date">${new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date())}</p></div><button class="outside" data-info="${esc(c.weather)}">${icon('weather-partly-cloudy')}<span><strong data-weather></strong><small>室外天气</small></span></button></header><div class="layout"><aside class="space-panel" aria-label="空间索引"><strong class="clock" data-clock></strong><p class="date">${new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date())}</p><button class="space-weather" data-info="${esc(c.weather)}">${icon('weather-partly-cloudy')}<span><strong data-weather-side></strong><small>示例城市 · 实时天气</small></span></button><div class="space-card">${spaceItems}</div></aside><section class="visual"><div class="toolbar"><span class="status"><i class="dot"></i><span data-summary></span></span><div class="tools"><button class="icon-button" data-tool="labels" aria-label="房间标签" title="房间标签" aria-pressed="true">${icon('format-text')}</button><button class="icon-button" data-tool="minus" aria-label="缩小" title="缩小">${icon('minus')}</button><button class="icon-button scale" data-tool="reset" aria-label="适应画面" title="适应画面">100%</button><button class="icon-button" data-tool="plus" aria-label="放大" title="放大">${icon('plus')}</button><button class="icon-button fullscreen-button" data-tool="fullscreen" aria-label="全屏户型" title="全屏">${icon('fullscreen')}</button></div></div><div class="viewport" tabindex="0" aria-label="住宅户型"><div class="scene" style="aspect-ratio:${width}/${height}"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="按实际户型和照片整理的住宅模型"><defs>${zones.map(z=>`<clipPath id="room-${esc(z.id)}"><polygon points="${esc(z.points)}"/></clipPath>${(z.accents||[]).map((a,i)=>`<clipPath id="accent-${esc(z.id)}-${i}"><polygon points="${esc(a.points)}"/></clipPath>`).join('')}`).join('')}</defs><image class="base" href="${asset}" width="${width}" height="${height}" preserveAspectRatio="none"/>${zones.map(z=>`<image class="room-light" data-light-zone="${esc(z.id)}" href="${asset}" width="${width}" height="${height}" preserveAspectRatio="none" clip-path="url(#room-${esc(z.id)})"/>${(z.accents||[]).map((a,i)=>`<image class="accent-light" data-accent="${esc(z.id)}-${i}" href="${asset}" width="${width}" height="${height}" preserveAspectRatio="none" clip-path="url(#accent-${esc(z.id)}-${i})"/>`).join('')}<polygon class="zone-shape" data-shape="${esc(z.id)}" points="${esc(z.points)}"/>`).join('')}</svg>${zones.map(z=>`<button class="pin" style="left:${z.pin[0]}%;top:${z.pin[1]}%" data-zone="${esc(z.id)}" aria-label="选择${esc(z.name)}" aria-pressed="false"><span class="pin-icon" style="display:inline-flex;align-items:center;justify-content:center">${icon(z.icon||"floor-plan")}</span><span class="pin-name">${esc(z.name)}</span></button>`).join('')}${curtainPins}${lamps.map(fx=>`<div class="lamp-floor-glow" data-lamp-glow="${esc(fx.id)}" style="left:${fx.pin[0]}%;top:${Math.max(5,fx.pin[1]-2)}%"></div><button class="pin lamp-pin" style="left:${fx.pin[0]}%;top:${fx.pin[1]}%" data-lamp="${esc(fx.id)}" aria-label="控制${esc(fx.name)}" aria-pressed="false"><span class="pin-icon" style="display:inline-flex;align-items:center;justify-content:center">${icon((fx.bulbs||[]).length>1?'lightbulb-group':'lightbulb')}</span><span class="pin-name">${esc(fx.name)}</span><span class="pin-pct" data-lamp-pct="${esc(fx.id)}"></span></button>`).join('')}<div class="image-error">户型图片暂不可用</div></div></div></section><aside class="rail" aria-label="房间控制"></aside></div><div class="layout-footer"><span class="footer-spacer"></span><div class="legend"><span><i class="lit"></i>已亮</span><span><i></i>已关</span><span><i class="unknown"></i>状态不完整</span></div><a class="all-rooms" href="/my-home/system" aria-label="全部房间">${icon('view-grid-outline')}<span>全部房间</span></a></div><section class="bottom"><button class="readout" data-info="${esc(c.temperature)}">${icon('thermometer')}<span><small>客厅环境</small><strong data-temperature></strong><p data-humidity></p></span></button><button class="readout" data-info="${esc(c.air)}">${icon('air-filter')}<span><small>阳台空气 · PM2.5</small><strong data-air></strong><p>新风机传感器</p></span></button><button class="readout" data-info="${esc(c.media)}">${icon('television-play')}<span><small>家庭影音</small><strong data-media></strong><p>Apple TV</p></span></button><a class="readout" href="/my-home/system">${icon('nas')}<span><small>NAS · NAS</small><strong data-nas></strong><p data-nas-detail></p></span></a></section><footer class="footer"><span>Home Assistant · Home Atlas</span><span>户型与家具布局参考实景 · 配色已整理</span></footer></main><div class="cm-backdrop" hidden role="dialog" aria-modal="true" aria-label="窗帘控制"></div><div class="lm-backdrop" hidden role="dialog" aria-modal="true" aria-label="灯光控制"></div>`;
    const style=document.createElement('style');style.textContent='.base{filter:none}.light-tint{pointer-events:none;mix-blend-mode:soft-light;opacity:0;transition:opacity .6s ease,fill .6s ease}.zone-shape,.zone-shape.selected{pointer-events:all;cursor:pointer;stroke:none;fill:transparent}@media(max-width:760px){.pin{font-size:10px;gap:5px;padding:4px 5px;min-height:32px}}'+glassCSS+tabletCSS+curtainCSS+lampCSS;this.shadowRoot.append(style);
    this.shadowRoot.querySelector('.page').classList.toggle('tablet-fit',Boolean(c.fit_screen));if(!this._labels){this.shadowRoot.querySelector('.scene').classList.add('labels-hidden');this.shadowRoot.querySelector('[data-tool="labels"]')?.setAttribute('aria-pressed','false');}
    const roomsLink=this.shadowRoot.querySelector('.all-rooms');
    roomsLink.className='icon-button all-rooms';
    const isAdmin=this._hass.user?.is_admin;
    roomsLink.href=isAdmin?'/config/areas':'/my-home/system';
    roomsLink.dataset.navigate='';
    roomsLink.title=isAdmin?'全部房间':'家庭设备';
    roomsLink.setAttribute('aria-label',roomsLink.title);
    roomsLink.innerHTML=icon('view-grid-outline');
    this.shadowRoot.querySelector('.tools').prepend(roomsLink);
    const toolbarStyle=document.createElement('style');
    toolbarStyle.textContent='.toolbar{flex-wrap:wrap}.toolbar .all-rooms{width:44px;min-width:44px;min-height:44px;padding:0;border-radius:5px;flex-shrink:0}.toolbar .all-rooms ha-icon{width:21px;height:21px;--mdc-icon-size:21px}.toolbar .tools{margin-left:auto;max-width:100%;flex-wrap:wrap}.toolbar .nav-link{min-width:36px;min-height:44px}.layout-footer{min-height:18px}.indoor-air{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0;align-self:flex-start;text-align:left;width:fit-content;max-width:100%;min-height:30px;padding:2px 0;margin:9px 0 5px;font-size:12px;color:#a8b7ae}.indoor-air ha-icon{width:18px;height:18px;--mdc-icon-size:18px;color:#b7d5bd}.indoor-air strong{font-size:14px;font-weight:550;color:#dceadf;font-variant-numeric:tabular-nums}.indoor-air small{font-size:11px;color:#97a79d}.indoor-air:disabled{opacity:.7}.indoor-air:hover:not(:disabled){color:#edf6ef}@media(max-width:600px){.toolbar .status{flex-basis:100%}.toolbar .tools{margin-left:0}}@media(max-width:420px){.toolbar .tools{gap:1px}.toolbar .tools .icon-button{width:28px;min-width:28px}.toolbar .tools .all-rooms,.toolbar .tools .nav-link{width:32px;min-width:32px}.toolbar .tools .scale{min-width:32px}}';
    this.shadowRoot.append(toolbarStyle);
    const manage=document.createElement('a');manage.className='icon-button';manage.dataset.recoverMenu='';manage.href='/my-home?disable_km';manage.title='显示 HA 菜单';manage.setAttribute('aria-label','显示 HA 菜单');manage.innerHTML=icon('menu');this.shadowRoot.querySelector('.tools').append(manage);
    const editBtn=document.createElement('button');editBtn.className='icon-button edit-pins-btn';editBtn.dataset.tool='edit-pins';editBtn.title='编辑图标位置';editBtn.setAttribute('aria-label','编辑图标位置');editBtn.setAttribute('aria-pressed','false');editBtn.innerHTML=icon('pencil-outline');this.shadowRoot.querySelector('.tools').insertBefore(editBtn,manage);
    const editBar=document.createElement('div');editBar.className='edit-banner';editBar.hidden=true;editBar.innerHTML=`<span><ha-icon icon="mdi:cursor-move"></ha-icon><b data-edit-hint>拖动地图上的图标调整位置</b></span><div class="edit-actions"><button type="button" class="edit-cancel" data-tool="cancel-pins">取消</button><button type="button" class="edit-save" data-tool="save-pins">保存位置</button></div>`;this.shadowRoot.querySelector('.toolbar').after(editBar);
    const editStyle=document.createElement('style');editStyle.textContent=`
.edit-pins-btn[aria-pressed=true]{background:rgba(91,215,139,.22)!important;color:#86efac!important;box-shadow:inset 0 0 0 1px rgba(91,215,139,.45)}
.edit-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:8px 0 6px;padding:8px 12px;border-radius:10px;background:rgba(91,215,139,.11);border:1px solid rgba(91,215,139,.32);color:#dff7ea;font-size:12px}
.edit-banner[hidden]{display:none!important}
.edit-banner span{display:flex;align-items:center;gap:7px}
.edit-banner ha-icon{width:17px;height:17px;--mdc-icon-size:17px;color:#5bd78b}
.edit-banner b{font-weight:500}
.edit-actions{display:flex;gap:8px}
.edit-actions button{padding:5px 12px;border-radius:7px;font-size:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#e2ece7}
.edit-actions button:hover{background:rgba(255,255,255,.15)}
.edit-actions .edit-save{background:#2a7a52;border-color:#5bd78b88;color:#f0fdf4;font-weight:500}
.edit-actions .edit-save:hover{background:#349363}
.scene.edit-mode .pin{cursor:grab!important;touch-action:none!important;border:1.5px dashed #5bd78b!important;box-shadow:0 0 0 3px rgba(91,215,139,.18),0 6px 18px rgba(0,0,0,.35)!important;transition:none!important}
.scene.edit-mode .pin.dragging{cursor:grabbing!important;z-index:20!important;transform:translate(-50%,-50%) scale(1.18)!important;background:#1e3a2f!important;border-style:solid!important;box-shadow:0 0 0 5px rgba(91,215,139,.35),0 10px 26px rgba(0,0,0,.5)!important}
`;this.shadowRoot.append(editStyle);
    this.shadowRoot.querySelectorAll('.zone-shape').forEach(shape=>shape.dataset.zoneHit=shape.dataset.shape);
    for(const z of zones){
      const createTint=(points,attribute,value,after)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','polygon');p.classList.add('light-tint');p.setAttribute('points',points);p.setAttribute(attribute,value);after.after(p);};
      createTint(z.points,'data-tint-zone',z.id,this.shadowRoot.querySelector(`[data-light-zone="${z.id}"]`));
      (z.accents||[]).forEach((a,i)=>createTint(a.points,'data-tint-accent',`${z.id}-${i}`,this.shadowRoot.querySelector(`[data-accent="${z.id}-${i}"]`)));
    }
    this.shadowRoot.querySelector('.footer span:last-child').textContent='';
    this.shadowRoot.querySelector('.bottom').innerHTML=`<a class="readout" data-navigate href="${esc(c.vehicle_path||'/my-home/tesla')}">${icon('car-electric')}<span><small>Model 3 · 外星人</small><strong data-nas></strong><p data-nas-detail></p></span></a><a class="readout" data-navigate href="${esc(c.energy_path||'/my-home/energy')}">${icon('lightning-bolt-outline')}<span><small>国网电表 · 家庭 / 充电桩</small><strong data-power></strong><p data-energy-detail></p></span></a><a class="readout" data-navigate href="/my-home/mining">${icon('pickaxe')}<span><small>Pearl 矿场 · RTX 5060</small><strong data-media></strong><p data-mining-detail></p></span></a>`;
    const readoutStyle=document.createElement('style');readoutStyle.textContent=`
@keyframes railSlideIn{
  0%{opacity:0;transform:translateX(14px) scale(0.985)}
  100%{opacity:1;transform:translateX(0) scale(1)}
}
@keyframes pinPulse{
  0%{box-shadow:0 0 0 0 rgba(183,213,183,0.55)}
  70%{box-shadow:0 0 0 11px rgba(183,213,183,0)}
  100%{box-shadow:0 0 0 0 rgba(183,213,183,0)}
}
@keyframes sceneFade{
  0%{opacity:0.65;filter:brightness(0.85)}
  100%{opacity:1;filter:brightness(1)}
}
.rail.zone-enter .room-heading,
.rail.zone-enter .room-status{animation:railSlideIn .28s cubic-bezier(.22,1,.36,1) both}
.rail.zone-enter .rail-rich-card{animation:railSlideIn .34s cubic-bezier(.22,1,.36,1) both}
.rail.zone-enter .rail-rich-card:nth-of-type(1){animation-delay:.04s}
.rail.zone-enter .rail-rich-card:nth-of-type(2){animation-delay:.09s}
.rail.zone-enter .rail-rich-card:nth-of-type(3){animation-delay:.14s}
.rail.zone-enter .details{animation:railSlideIn .34s cubic-bezier(.22,1,.36,1) .12s both}
.rail-rich-card{transition:transform .2s cubic-bezier(.22,1,.36,1),background .2s,border-color .2s,box-shadow .2s!important}
.rail-rich-card:hover{transform:translateY(-2px);background:rgba(255,255,255,0.10)!important;border-color:rgba(183,213,183,0.38)!important;box-shadow:0 8px 24px rgba(0,0,0,0.28)}
.rail-rich-card:active{transform:scale(0.985)}
.pin{transition:transform .26s cubic-bezier(.22,1,.36,1),background .22s,border-color .22s,box-shadow .22s!important}
.pin[aria-pressed=true]{transform:translate(-50%,-50%) scale(1.12)!important;box-shadow:0 0 0 4px rgba(183,213,183,0.22),0 6px 18px rgba(0,0,0,0.35)!important}
.space-item{transition:transform .18s ease,background .2s,color .2s,border-color .2s}
.space-item[aria-pressed=true]{transform:translateX(3px)}
.readout{transition:transform .2s cubic-bezier(.22,1,.36,1),background .2s,border-color .2s}
.readout:hover{transform:translateY(-2px)}
image.base.switching{animation:sceneFade .55s ease}
@media(prefers-reduced-motion:reduce){
  .rail.zone-enter .room-heading,.rail.zone-enter .room-status,.rail.zone-enter .rail-rich-card,.rail.zone-enter .details,.pin[aria-pressed=true],image.base.switching{animation:none!important}
  .rail-rich-card,.pin,.space-item,.readout{transition:none!important}
}
`+'.bottom{grid-template-columns:repeat(3,minmax(0,1fr))}.readout span{min-width:0}.readout strong,.readout p{white-space:normal;overflow-wrap:anywhere}.power-mix{display:flex;width:100%;height:5px;margin-top:8px;overflow:hidden;border-radius:2px;background:#394546}.power-mix i{display:block;height:100%;min-width:2px}.power-mix .home,.power-legend .home{background:#b7d5b7}.power-mix .account104,.power-legend .account104{background:#67aec1}.power-legend{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:5px;color:#8f9b96;font-size:9px;line-height:1.3}.power-legend span{display:inline-flex;align-items:center;gap:4px}.power-legend i{width:6px;height:6px;border-radius:1px}.power-legend b{font-weight:500;color:#cbd5cf;font-variant-numeric:tabular-nums}.power-mix[hidden],.power-legend[hidden]{display:none!important}.rail-air{display:block;text-align:left;color:#a9b8b0;font-size:12px;padding:0 0 18px;line-height:1.6}.readout:last-child{border-right:0}@media(max-width:600px){.bottom{grid-template-columns:1fr}.readout{border-right:0}}';this.shadowRoot.append(readoutStyle);
    let navAnchor=roomsLink;
    if(c.vehicle_path){
      const link=document.createElement('a');
      link.className='icon-button nav-link';link.href=c.vehicle_path;link.dataset.navigate='';link.title='Model 3';link.setAttribute('aria-label','Model 3 车辆');
      link.innerHTML=icon('car-electric');
      roomsLink.after(link);
      navAnchor=link;
    }
    const shortcuts=[['用电详情',c.energy_path||'/my-home/energy','lightning-bolt-outline']];
    if(isAdmin)shortcuts.unshift(['Marketplace','/marketplace','storefront-outline']);
    for(const [label,path,symbol] of shortcuts){
      const link=document.createElement('a');link.className='icon-button nav-link';link.href=path;link.dataset.navigate='';link.title=label;link.setAttribute('aria-label',label);link.innerHTML=icon(symbol);navAnchor.after(link);navAnchor=link;
    }
    const maintenance=document.createElement('a');maintenance.className='icon-button nav-link';maintenance.href='/my-home/system';maintenance.dataset.navigate='';maintenance.title='设备与维护';maintenance.setAttribute('aria-label','设备与维护');maintenance.innerHTML=icon('tune-variant');
    this.shadowRoot.querySelector('[data-tool="fullscreen"]').replaceWith(maintenance);
    if(c.weather){const indoorAir=document.createElement('a');indoorAir.className='indoor-air';indoorAir.href='/my-home/weather';indoorAir.dataset.navigate='';indoorAir.setAttribute('aria-label','查看示例城市详细天气');indoorAir.innerHTML=`${icon('weather-partly-cloudy')}<span>体感</span><strong data-w-app></strong><span style="margin-left:12px">湿度</span><strong data-w-hum></strong><span style="margin-left:12px">紫外线</span><strong data-w-uv></strong>`;this.shadowRoot.querySelector('.toolbar').after(indoorAir);}
    if(c.outline){
      const ns='http://www.w3.org/2000/svg',clip=document.createElementNS(ns,'clipPath'),poly=document.createElementNS(ns,'polygon');
      clip.id='house-silhouette';poly.setAttribute('points',c.outline);clip.append(poly);
      this.shadowRoot.querySelector('defs').append(clip);this.shadowRoot.querySelector('.base').setAttribute('clip-path','url(#house-silhouette)');
    }
    installLightFields(this.shadowRoot,zones,width,height);
    const probe=new Image();probe.onload=()=>{};probe.onerror=()=>{this.shadowRoot.querySelector('.scene').dataset.imageFailed='true';};probe.src=c.image;
    this._update(true);this._observeSize();this._applyZoom();
  }
  _update(force=false){
    if(!this._config||!this._hass||!this.shadowRoot.querySelector('.scene'))return;
    const states=this._hass.states,c=this._config;
    const fp=lightingFingerprint(c.zones,states);
    if(force||fp!==this._fingerprint){
      this._fingerprint=fp;
      for(const z of c.zones){
        const s=lightingState(z.provisional?{lights:[]}:z,states);
        const room=lightingState({lights:z.provisional?[]:z.lights.filter(l=>l.effect!=='accent')},states);
        this.shadowRoot.querySelector(`[data-light-zone="${z.id}"]`).style.opacity=room.on.length?String(.24+.76*room.level):'0';
        const roomTint=this.shadowRoot.querySelector(`[data-tint-zone="${z.id}"]`);roomTint.style.opacity=room.on.length?String(.2*room.level):'0';roomTint.setAttribute('fill',tint(room.on,states));
        (z.accents||[]).forEach((a,i)=>{const active=lightingState({lights:z.provisional?[]:z.lights.filter(l=>a.entities.includes(l.entity))},states);this.shadowRoot.querySelector(`[data-accent="${z.id}-${i}"]`).style.opacity=active.on.length?String(.24+.76*active.level):'0';const colored=this.shadowRoot.querySelector(`[data-tint-accent="${z.id}-${i}"]`);colored.style.opacity=active.on.length?String(.35*active.level):'0';colored.setAttribute('fill',tint(active.on,states));});
        for(const marker of this.shadowRoot.querySelectorAll(`[data-zone="${z.id}"]`)){marker.dataset.state=s.status;marker.title=`${z.name} · ${s.label}`;}
      }
      const active=c.zones.filter(z=>!z.provisional&&lightingState(z,states).on.length).length;
      const missing=c.zones.filter(z=>!z.provisional&&lightingState(z,states).missing).length;
      const isDay=c.force_night?false:(states['sun.sun']?.state==='above_horizon');
      const targetImg=isDay?(c.day_image||c.image):(c.night_image||c.image);
      const baseEl=this.shadowRoot.querySelector('image.base');
      if(baseEl&&targetImg&&baseEl.getAttribute('href')!==targetImg){baseEl.classList.remove('switching');void baseEl.offsetWidth;baseEl.setAttribute('href',targetImg);baseEl.classList.add('switching');}
      if(!c.no_lights){
        this.shadowRoot.querySelector('[data-summary]').textContent=`${active} 个空间亮灯${missing?` · ${missing} 处状态不完整`:''}`;
      }
    }
    if (c.no_lights) {
      const bindings = Object.values(this._deviceBindings).flat();
      const available = bindings.filter(id => !unavailable(states[id])).length;
      this.shadowRoot.querySelector('[data-summary]').textContent = `${available}/${bindings.length} 个设备数据可用`;
    }
    for (const ct of this._curtains()) {
      const info = this._curtainInfo(ct);
      const pin = this.shadowRoot.querySelector(`.curtain-pin[data-curtain="${ct.id}"]`);
      if (pin) {
        pin.dataset.state = info.pinState;
        pin.title = `${ct.name} · ${info.statusText}`;
        const ico = pin.querySelector('.pin-icon ha-icon');
        if (ico && ico.getAttribute('icon') !== `mdi:${info.iconName}`) ico.setAttribute('icon', `mdi:${info.iconName}`);
        const pctEl = pin.querySelector(`[data-curtain-pct="${ct.id}"]`);
        if (pctEl) pctEl.textContent = !info.online ? '离线' : (info.pos != null ? `${info.pos}%` : '');
      }
    }
    if (this._curtainModalId && !this._curtainDrag) this._updateCurtainModal();
    for (const fx of this._lamps()) {
      const finfo = this._fixtureInfo(fx);
      const pin = this.shadowRoot.querySelector(`.lamp-pin[data-lamp="${fx.id}"]`);
      if (pin) {
        pin.dataset.state = finfo.pinState;
        pin.title = `${fx.name} · ${finfo.statusText}`;
        pin.style.setProperty('--lamp-color', finfo.cssColor);
        pin.style.setProperty('--lamp-glow', `rgba(${finfo.rgb[0]},${finfo.rgb[1]},${finfo.rgb[2]},0.52)`);
        pin.style.setProperty('--lamp-border', `rgba(${finfo.rgb[0]},${finfo.rgb[1]},${finfo.rgb[2]},0.68)`);
        const ico = pin.querySelector('.pin-icon ha-icon');
        const multi = (fx.bulbs || []).length > 1;
        const desiredIcon = finfo.anyOn ? (multi ? 'mdi:lightbulb-group' : 'mdi:lightbulb-on') : (multi ? 'mdi:lightbulb-group-outline' : 'mdi:lightbulb-outline');
        if (ico && ico.getAttribute('icon') !== desiredIcon) ico.setAttribute('icon', desiredIcon);
        const pctEl = pin.querySelector(`[data-lamp-pct="${fx.id}"]`);
        if (pctEl) pctEl.textContent = !finfo.onlineCount ? '离线' : (finfo.anyOn ? `${finfo.avgBri}%` : '关');
      }
      const floorGlow = this.shadowRoot.querySelector(`[data-lamp-glow="${fx.id}"]`);
      if (floorGlow) {
        if (finfo.anyOn) {
          const onB = finfo.bInfos.filter(b => b.on);
          const b1 = onB[0], b2 = onB[1] || onB[0];
          const c1 = `rgba(${b1.rgb[0]},${b1.rgb[1]},${b1.rgb[2]},0.62)`;
          const c2 = `rgba(${b2.rgb[0]},${b2.rgb[1]},${b2.rgb[2]},0.62)`;
          floorGlow.style.background = `radial-gradient(circle at 38% 52%, ${c1} 0%, transparent 62%), radial-gradient(circle at 62% 52%, ${c2} 0%, transparent 62%)`;
          floorGlow.style.opacity = String((0.26 + (finfo.avgBri / 100) * 0.62).toFixed(2));
        } else {
          floorGlow.style.opacity = '0';
        }
      }
    }
    if (this._lampModalId && !this._lampDrag) this._patchLampModal();
    const homeMeter=resolverForMeter(this._hass,'0001'), carMeter=resolverForMeter(this._hass,'0002');
    const power=this._state(homeMeter('current_month_usage') ?? c.month_energy);
    const day=this._state(homeMeter('previous_daily_usage') ?? c.day_energy);
    const evMonth=this._state(carMeter('current_month_usage'));
    const evDay=this._state(carMeter('previous_daily_usage'));
    const airButton=this.shadowRoot.querySelector('.indoor-air');
    if(c.no_lights){const leg=this.shadowRoot.querySelector('.legend');if(leg)leg.style.visibility='hidden';}
    if(airButton&&c.weather){
      const wa=this._state(c.weather)?.attributes||{};
      this.shadowRoot.querySelector('[data-w-app]').textContent=wa.apparent_temperature!=null?`${Math.round(Number(wa.apparent_temperature))}°C`:'--';
      this.shadowRoot.querySelector('[data-w-hum]').textContent=wa.humidity!=null?`${Math.round(Number(wa.humidity))}%`:'--';
      this.shadowRoot.querySelector('[data-w-uv]').textContent=wa.uv_index!=null?`${wa.uv_index}`:'--';
      airButton.hidden=false;
    }
    const homeM=unavailable(power)?'--':Number(power.state).toFixed(1),evM=unavailable(evMonth)?null:Number(evMonth.state).toFixed(1);
    this.shadowRoot.querySelector('[data-power]').textContent=evM!==null?`家 ${homeM} · 桩 ${evM} 度`:`${homeM} 度 (本月)`;
    const homeD=unavailable(day)?'--':Number(day.state).toFixed(1),evD=unavailable(evDay)?null:Number(evDay.state).toFixed(1);
    this.shadowRoot.querySelector('[data-energy-detail]').textContent=evD!==null?`昨日 家 ${homeD} · 桩 ${evD} 度`:`上一日 ${homeD} 度`;
    const s5060=states['sensor.pearl_5060_ben_lun_suan_li']?.attributes?.status==='online';const sowner=states['sensor.pearl_worker2_ben_lun_suan_li']?.attributes?.status==='online';const proc=states['sensor.pearl_5060_jin_cheng_zhuang_tai']?.state==='运行中';const cnt=(s5060?1:0)+(sowner?1:0);const h5060=Number(states['sensor.pearl_5060_ben_lun_suan_li']?.attributes?.hashrate1h||0)/1e12;const howner=Number(states['sensor.pearl_worker2_ben_lun_suan_li']?.attributes?.hashrate1h||0)/1e12;const total1h=(h5060+howner).toFixed(2);const gpuT=states['sensor.pearl_5060_gpu_wen_du']?.state??'--';const gpuW=states['sensor.pearl_5060_gpu_gong_hao']?.state??'--';const prl=Number(states['sensor.pearl_ben_lun_lei_ji_chan_bi']?.state||0).toFixed(4);const mediaValue=this.shadowRoot.querySelector('[data-media]');mediaValue.textContent=cnt>0?`运行正常 (${cnt}/2) · ${total1h} TH/s`:(proc?'本机启动中':'全部已停止');const miningDet=this.shadowRoot.querySelector('[data-mining-detail]');if(miningDet)miningDet.textContent=`${gpuT}°C / ${gpuW}W · 累计 ${prl} PRL`;
    const bat=this._state('sensor.model3_battery'),rng=this._state('sensor.model3_range'),chg=this._state('binary_sensor.model3_charging')?.state==='on';this.shadowRoot.querySelector('[data-nas]').textContent=unavailable(bat)?'等待车辆上报':`电量 ${Math.round(Number(bat.state))}%${chg?' ⚡ 充电中':''}`;this.shadowRoot.querySelector('[data-nas-detail]').textContent=unavailable(rng)?'':`续航 ${Math.round(Number(rng.state))} km`;
    const w=this._state(c.weather);const wn={sunny:'晴',partlycloudy:'多云',cloudy:'阴',rainy:'有雨','clear-night':'晴夜'},weatherText=unavailable(w)?'暂无数据':`${w.attributes.temperature??''}° ${wn[w.state]||''}`;
    this.shadowRoot.querySelector('[data-weather]').textContent=weatherText;
    this.shadowRoot.querySelector('[data-weather-side]').textContent=weatherText;
    this.shadowRoot.querySelector('[data-clock]').textContent=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
    if(!this.shadowRoot.activeElement?.matches('[data-brightness]'))this._renderRail();
  }
  get _deviceBindings(){
    return {
      homepod: ['media_player.bedroom_bedroom'],
      mining: ['sensor.pearl_5060_jin_cheng_zhuang_tai'],
      tv: [resolveHomeDevice(this._hass,'tv',this._config.media)],
      printer: ['sensor.aurora_printer_status'],
      energy: [resolverForMeter(this._hass,'0001')('current_month_usage') ?? this._config.month_energy],
      vacuum: [resolveHomeDevice(this._hass,'vacuum')],
      router: ['binary_sensor.192_168_0_1'],
      cctv: [resolveHomeDevice(this._hass,'camera')],
      curtains: this._curtains().map(c=>c.entity),
      lamps: this._lamps().flatMap(f=>(f.bulbs||[]).map(b=>b.entity)),
    };
  }
  _renderCurtainsRail(){
    const curtains=this._curtains();
    const infos=curtains.map(ct=>({ct,info:this._curtainInfo(ct)}));
    const onlineCnt=infos.filter(x=>x.info.online).length;
    const compact3=curtains.length===3||curtains.length>=5;
    const cards=infos.map(({ct,info})=>{
      const pct=info.online&&info.pos!=null?info.pos:0;
      const barStyle=info.online?`width:${pct}%`:'width:0%';
      const shortSt=!info.online?'离线':info.pos===100?'全开':info.pos===0?'已关':`${pct}%`;
      if(compact3){
        const shortName=ct.room||ct.name.replace(/窗帘$/,'')||ct.name;
        return `<button type="button" data-open-curtain="${esc(ct.id)}" class="curtain-mini-card compact3" title="${esc(ct.name)} · ${esc(shortSt)}">
          <div class="curtain-mini-top"><strong>${esc(shortName)}</strong></div>
          ${curtainThumbSVG(info.pos, info.online, ct.id)}
          <div class="curtain-mini-st" style="color:${info.statusColor}">${esc(shortSt)}</div>
          <div class="curtain-bar-track"><div class="curtain-bar-fill" style="${barStyle}"></div></div>
        </button>`;
      }
      return `<button type="button" data-open-curtain="${esc(ct.id)}" class="curtain-mini-card">
        <div class="curtain-mini-top"><strong>${esc(ct.name)}</strong></div>
        <div class="curtain-mini-mid">
          <div style="min-width:0">
            <div class="curtain-mini-st" style="color:${info.statusColor}">${esc(shortSt)}</div>
            <div class="curtain-mini-sub">${esc(ct.room||'窗帘')}</div>
          </div>
          ${curtainThumbSVG(info.pos, info.online, ct.id)}
        </div>
        <div class="curtain-bar-track"><div class="curtain-bar-fill" style="${barStyle}"></div></div>
      </button>`;
    }).join('');
    const lamps=this._lamps();
    const lampCards=lamps.map(fx=>{
      const fi=this._fixtureInfo(fx);
      const fillPct=fi.anyOn?fi.avgBri:0;
      const barStyle=fi.anyOn?`width:${fillPct}%;background:linear-gradient(90deg,rgba(${fi.rgb[0]},${fi.rgb[1]},${fi.rgb[2]},.55),${fi.cssColor})`:'width:0%';
      const cardStyle=fi.anyOn?`--card-tint:rgba(${fi.rgb[0]},${fi.rgb[1]},${fi.rgb[2]},0.09);--card-border:rgba(${fi.rgb[0]},${fi.rgb[1]},${fi.rgb[2]},0.30)`:'';
      const pills=[];
      if(fi.sleepFading) pills.push(`<span class="lamp-rail-pill">🌙 渐暗入睡中</span>`);
      else if(fi.activeTimers.length){
        const t=fi.activeTimers[0];
        const actLbl=t.countdownAction==='turn_on'?'开':'关';
        pills.push(`<span class="lamp-rail-pill" data-lamp-rail-cd="${esc(fx.id)}">⏱ ${formatCountdown(t.timerRemainingSec)} 后${actLbl}</span>`);
      }
      if(fi.activeSchedOn) pills.push(`<span class="lamp-rail-pill sched">⏰ ${esc(fi.activeSchedOn.schedOnTime)} 开</span>`);
      if(fi.activeSchedOff) pills.push(`<span class="lamp-rail-pill sched">🌙 ${esc(fi.activeSchedOff.schedOffTime)} 关</span>`);
      return `<div class="lamp-rail-card" data-open-lamp="${esc(fx.id)}" data-on="${fi.anyOn}" style="${cardStyle}" role="button" tabindex="0">
        <div class="lamp-rail-top">
          <div class="lamp-rail-title">
            <strong>${esc(fx.name)}</strong>
            <span class="lamp-rail-badge">${esc(fx.room||'卧室')}</span>
          </div>
          <button type="button" class="lamp-quick-btn" role="switch" aria-checked="${fi.anyOn}" aria-label="开关${esc(fx.name)}" data-lamp-quick-toggle="${esc(fx.id)}" ${!fi.onlineCount?'disabled':''}></button>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <div style="min-width:0;flex:1">
            <div style="font-size:12.5px;font-weight:600;color:${fi.statusColor}" data-lamp-rail-status="${esc(fx.id)}">${esc(fi.statusText)}</div>
            <div style="font-size:10.5px;color:#9facaa;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(fi.modeDesc)}</div>
            ${pills.length?`<div class="lamp-rail-pills">${pills.join('')}</div>`:''}
          </div>
          ${lampThumbSVG(fi.bInfos, fx.id)}
        </div>
        <div class="lamp-rail-bri-row" data-lamp-rail-bri="${esc(fx.id)}" role="slider" aria-label="调节${esc(fx.name)}亮度" aria-valuemin="1" aria-valuemax="100" aria-valuenow="${fillPct}">
          <span class="lamp-rail-bri-ico">${icon('brightness-6')}</span>
          <div class="lamp-rail-bri-track" data-lamp-rail-track="${esc(fx.id)}">
            <div class="lamp-rail-bri-fill" data-lamp-rail-fill="${esc(fx.id)}" style="${barStyle}"></div>
            <div class="lamp-rail-bri-thumb" data-lamp-rail-thumb="${esc(fx.id)}" style="left:${fillPct}%"></div>
          </div>
          <span class="lamp-rail-bri-val" data-lamp-rail-val="${esc(fx.id)}">${fi.anyOn?`${fillPct}%`:'关'}</span>
        </div>
        <div class="lamp-rail-quick-scenes">
          <button type="button" class="lamp-rail-sc-btn" data-lamp-quick-scene="${esc(fx.id)}:night"><i style="background:#ff9d3b"></i>夜灯</button>
          <button type="button" class="lamp-rail-sc-btn" data-lamp-quick-scene="${esc(fx.id)}:read"><i style="background:#fff4e0"></i>阅读</button>
          <button type="button" class="lamp-rail-sc-btn" data-lamp-quick-scene="${esc(fx.id)}:sunset"><i style="background:#ff6633"></i>日落</button>
        </div>
      </div>`;
    }).join('');
    const lampOnTotal=lamps.reduce((a,fx)=>a+this._fixtureInfo(fx).onCount,0);
    const lampBulbTotal=lamps.reduce((a,fx)=>a+(fx.bulbs||[]).length,0);
    const lampHeadingLabel=lamps.length>1?'全屋灯光':`${lamps[0]?.room||'卧室'}灯光`;
    const lampHeadingRight=lamps.length>1
      ? `<button type="button" class="lamp-rail-master-btn" data-lamp-master-all>${lampOnTotal>0?'一键全关':'一键全开'}</button>`
      : `<small>拖动调亮 · 点击精细调控</small>`;
    return `<div class="room-heading"><h2>窗帘与灯光</h2>${icon('home-lightbulb-outline')}</div><p class="room-status">${onlineCnt}/${curtains.length} 窗帘在线 · ${lampOnTotal}/${lampBulbTotal} 灯泡亮起</p><h3>全屋窗帘</h3><div class="curtain-rail-grid" data-count="${curtains.length}">${cards}</div><h3 class="lamp-rail-heading"><span>${esc(lampHeadingLabel)}</span>${lampHeadingRight}</h3><div class="lamp-rail-list">${lampCards}</div>`;
  }
  _renderRail(){
    const z=this._zone();
    const activeId=z?.id||null;
    this.shadowRoot.querySelectorAll('.pin[data-zone]').forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.zone===activeId)));
    this.shadowRoot.querySelectorAll('.curtain-pin').forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.curtain===this._curtainModalId)));
    this.shadowRoot.querySelectorAll('.lamp-pin').forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.lamp===this._lampModalId)));
    this.shadowRoot.querySelectorAll('.space-item').forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.zone===activeId)));
    this.shadowRoot.querySelectorAll('.zone-shape').forEach(shape=>shape.classList.toggle('selected',shape.dataset.shape===activeId));
    const rail=this.shadowRoot.querySelector('.rail');
    if(!rail)return;
    if(!z){
      const content=this._renderCurtainsRail();
      if(this._lampRailDrag)return;
    if(this._lastRailHtml!==content){this._lastRailHtml=content;
        const switched=this._lastZone!=='__curtains__';this._lastZone='__curtains__';
        rail.classList.remove('zone-enter');
        rail.innerHTML=content;
        if(switched){
          void rail.offsetWidth;
          rail.classList.add('zone-enter');
          clearTimeout(this._enterTimer);
          this._enterTimer=setTimeout(()=>rail.classList.remove('zone-enter'),550);
        }
      }
      return;
    }
    const s=lightingState(z,this._hass.states);
    const environment=(z.sensors||[]).filter(id=>this._state(id)?.attributes?.device_class!=='pm25').map(id=>`<button data-room="${esc(z.area)}"><strong>${esc(format(this._state(id)))}</strong><small>${this._state(id)?.attributes?.device_class==='humidity'?'相对湿度':'室内温度'}</small></button>`).join('');
    const air=(z.air_sensors||[]).map(id=>this._state(id)).find(state=>!unavailable(state));
    const primary=z.lights.filter(l=>l.effect!=='accent'),accent=z.lights.filter(l=>l.effect==='accent');
    
    const st = this._hass.states;
    const bindings=this._deviceBindings;
    const richCards = [];
    for (const d of (z.devices || [])) {
      const k = d.card_type;
      if (k === 'homepod') {
        const mp = st['media_player.bedroom_bedroom'];
        const stateMap = {playing:'播放中', paused:'已暂停', idle:'待机', standby:'待机', off:'已关机', unavailable:'离线'};
        const stText = unavailable(mp) ? (mp ? '连接不可用' : '待接入') : (stateMap[mp.state] || mp.state);
        const stColor = mp?.state === 'playing' ? '#5bd78b' : '#94a3b8';
        const media = mp?.attributes?.media_title || '暂无播放内容';
        const vol = mp?.attributes?.volume_level != null ? `${Math.round(mp.attributes.volume_level * 100)}%` : '--';
        richCards.push(renderRailCard({
          title: '书房音箱', badge: 'HomePod mini', statusText: stText, statusColor: stColor,
          lines: [`曲目 <b style="color:#eef2ef">${esc(media)}</b>`, `音量 <b style="color:#eef2ef">${vol}</b>`],
          svg: RAIL_SVGS.homepod, href: d.path || '/my-home/homepod'
        }));
      } else if (k === 'mining') {
        const s5060 = st['sensor.pearl_5060_ben_lun_suan_li']?.attributes?.status === 'online';
        const sowner = st['sensor.pearl_worker2_ben_lun_suan_li']?.attributes?.status === 'online';
        const proc = st['sensor.pearl_5060_jin_cheng_zhuang_tai']?.state === '运行中';
        const cnt = (s5060 ? 1 : 0) + (sowner ? 1 : 0);
        const stText = cnt > 0 ? `运行正常 (${cnt}/2 在线)` : (proc ? '本机启动中' : '全部已停止');
        const stColor = cnt > 0 ? '#5bd78b' : (proc ? '#f59e0b' : '#94a3b8');
        const h5060 = Number(st['sensor.pearl_5060_ben_lun_suan_li']?.attributes?.hashrate1h || 0) / 1e12;
        const howner = Number(st['sensor.pearl_worker2_ben_lun_suan_li']?.attributes?.hashrate1h || 0) / 1e12;
        const total1h = (h5060 + howner).toFixed(2);
        const temp = st['sensor.pearl_5060_gpu_wen_du']?.state ?? '--';
        const pwr = st['sensor.pearl_5060_gpu_gong_hao']?.state ?? '--';
        const prl = Number(st['sensor.pearl_ben_lun_lei_ji_chan_bi']?.state || 0).toFixed(4);
        richCards.push(renderRailCard({
          title: 'Pearl 矿场', badge: 'RTX 5060 + WORKER2', statusText: stText, statusColor: stColor,
          lines: [`近1h <b style="color:#eef2ef">${total1h} TH/s</b>`, `<b style="color:#eef2ef">${temp}°C</b> / <b style="color:#eef2ef">${pwr}W</b>`, `本轮累计 <b style="color:#5bd78b">${prl} PRL</b>`],
          svg: `<svg viewBox="0 0 120 100" width="64" height="54" style="flex-shrink:0" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gpuBodyRail" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect x="10" y="24" width="100" height="52" rx="9" fill="url(#gpuBodyRail)" stroke="#64748b" stroke-width="1.5"/><circle cx="40" cy="50" r="17" fill="#1e293b" stroke="#475569" stroke-width="1.5"/><circle cx="40" cy="50" r="5" fill="#22c55e"/><path d="M40 35 L43 46 L54 50 L43 54 L40 65 L37 54 L26 50 L37 46 Z" fill="#64748b" opacity="0.65"/><circle cx="80" cy="50" r="17" fill="#1e293b" stroke="#475569" stroke-width="1.5"/><circle cx="80" cy="50" r="5" fill="#38bdf8"/><path d="M80 35 L83 46 L94 50 L83 54 L80 65 L77 54 L66 50 L77 46 Z" fill="#64748b" opacity="0.65"/><rect x="20" y="18" width="24" height="6" rx="2" fill="#22c55e" opacity="0.85"/><rect x="22" y="76" width="32" height="5" rx="1.5" fill="#94a3b8"/></svg>`,
          href: d.path || '/my-home/mining'
        }));
      } else if (k === 'tv') {
        const tv = st[bindings.tv[0]];
        const isOn = tv && !['off', 'standby', 'unavailable', 'unknown'].includes(tv.state);
        const stText = unavailable(tv) ? (tv ? '连接不可用' : '待接入') : (isOn ? (tv.state === 'playing' ? '播放中' : '已开机') : '待机 / 关机');
        const stColor = isOn ? '#5bd78b' : '#94a3b8';
        const app = tv?.attributes?.app_name || tv?.attributes?.source || '暂无信号';
        richCards.push(renderRailCard({
          title: '客厅电视', badge: 'SONY 65"', statusText: stText, statusColor: stColor,
          lines: [`输入源 <b style="color:#eef2ef">${esc(app)}</b>`],
          svg: RAIL_SVGS.tv, href: d.path || '/my-home/media'
        }));
      } else if (k === 'printer') {
        const pSt = st['sensor.aurora_printer_status'];
        const pToner = st['sensor.aurora_printer_toner'];
        const pDev = st['sensor.aurora_printer_device_status'];
        const pTcp = st['sensor.aurora_printer_tcp_connections'];
        const online = !unavailable(pSt);
        const stText = online ? pSt.state : (pSt ? '离线' : '待接入');
        const badDev = pDev && !unavailable(pDev) && ['警告', '故障'].includes(pDev.state);
        const stColor = !online ? '#94a3b8' : badDev ? '#f87171' : pSt.state === '打印中' ? '#38bdf8' : pSt.state === '预热中' ? '#f59e0b' : '#5bd78b';
        const tonerTxt = unavailable(pToner) ? '—' : `${pToner.state}%`;
        const devTxt = unavailable(pDev) ? '—' : pDev.state;
        const tcpTxt = unavailable(pTcp) ? '—' : pTcp.state;
        richCards.push(renderRailCard({
          title: '震旦打印机', badge: 'AD 220MNW · 电视旁', statusText: stText, statusColor: stColor,
          lines: [
            `碳粉 <b style="color:#eef2ef">${esc(tonerTxt)}</b> · 硬件 <b style="color:#eef2ef">${esc(devTxt)}</b>`,
            `TCP连接 <b style="color:#eef2ef">${esc(tcpTxt)}</b> · 192.168.1.120`
          ],
          svg: `<svg viewBox="0 0 120 100" width="64" height="54" style="flex-shrink:0" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="printerBodyRail" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect x="30" y="14" width="60" height="22" rx="3" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><rect x="14" y="32" width="92" height="40" rx="8" fill="url(#printerBodyRail)" stroke="#64748b" stroke-width="1.5"/><rect x="28" y="54" width="64" height="30" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><line x1="38" y1="64" x2="82" y2="64" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/><line x1="38" y1="72" x2="70" y2="72" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/><circle cx="92" cy="43" r="3.5" fill="#5bd78b"/><circle cx="81" cy="43" r="2.5" fill="#38bdf8" opacity="0.8"/></svg>`, href: d.path || '/my-home/printer'
        }));
      } else if (k === 'energy') {
        const meter=resolverForMeter(this._hass,'0001');
        const month=st[bindings.energy[0]], prior=st[meter('previous_daily_usage')];
        const balance=st[meter('account_balance')], annual=st[meter('current_year_charge')];
        const m=unavailable(month)?'--':esc(month.state), yday=unavailable(prior)?'--':esc(prior.state);
        const balLine=!unavailable(balance)?`余额 ¥ ${esc(balance.state)}`:
          !unavailable(annual)?`本年电费 ¥ ${esc(annual.state)}`:(month?'暂无账单数据':'电表待接入');
        richCards.push(renderRailCard({
          title: '家庭用电', badge: '国家电网 · 0001', statusText: `本月 ${m} kWh`, statusColor: '#38bdf8',
          lines: [`昨日 <b style="color:#eef2ef">${yday} kWh</b>`, balLine],
          svg: RAIL_SVGS.energy, href: d.path || '/my-home/energy'
        }));
      } else if (k === 'vacuum') {
        const vacuumId=bindings.vacuum[0];
        const vac=st[vacuumId];
        const vMap = {docked:'充电座待命', cleaning:'清扫中', returning:'回充中', paused:'已暂停', idle:'待机', error:'异常'};
        const stText = unavailable(vac) ? (vac ? '连接不可用' : '待接入') : (vMap[vac.state] || vac.state);
        const stColor = unavailable(vac) ? '#94a3b8' : vac.state === 'cleaning' ? '#38bdf8' : vac?.state === 'error' ? '#f87171' : '#5bd78b';
        const water = (id, alert) => ({off: '正常', on: alert})[st[id]?.state] || '—';
        const cleanWater = water(resolveRoborockEntity(this._hass,vacuumId,'binary_sensor','clean_box_empty','binary_sensor.ke_ting_p10s_pro_dock_clean_water_box'), '需加水');
        const dirtyWater = water(resolveRoborockEntity(this._hass,vacuumId,'binary_sensor','dirty_box_full','binary_sensor.ke_ting_p10s_pro_dock_dirty_water_box'), '需倒水');
        richCards.push(renderRailCard({
          title: '扫地僧', badge: '石头 P10S Pro', statusText: stText, statusColor: stColor,
          lines: [`清水箱 <b style="color:#eef2ef">${cleanWater}</b> · 污水箱 <b style="color:#eef2ef">${dirtyWater}</b>`],
          svg: RAIL_SVGS.vacuum, href: d.path || '/my-home/vacuum'
        }));
      } else if (k === 'router') {
        const wan = st['binary_sensor.192_168_0_1'];
        const delay = st['sensor.192_168_0_1_round_trip_time_average'];
        const loss = st['sensor.192_168_0_1_packet_loss'];
        richCards.push(renderRailCard({
          title: '家庭网络', badge: 'TL-R5009PE-AC', statusText: unavailable(wan) ? (wan ? '连接不可用' : '待接入') : (wan.state === 'on' ? '网关可达' : '网关不可达'), statusColor: unavailable(wan) ? '#94a3b8' : (wan.state === 'on' ? '#5bd78b' : '#f87171'),
          lines: [`平均延迟 <b style="color:#eef2ef">${format(delay)}</b>`, `丢包率 <b style="color:#eef2ef">${format(loss)}</b>`],
          svg: RAIL_SVGS.router, href: d.path || '/my-home/network'
        }));
      } else if (k === 'cctv') {
        const cam = st[bindings.cctv[0]];
        const det = st['binary_sensor.ke_ting_tp_ipc_person_detection']?.state === 'on';
        const online = cam && !['unavailable', 'unknown'].includes(cam.state);
        richCards.push(renderRailCard({
          title: '电梯口安防', badge: 'TP-IPC', statusText: det ? '检测到人形活动' : (online ? '画面可用' : (cam ? '连接不可用' : '待接入')), statusColor: det ? '#f59e0b' : (online ? '#5bd78b' : '#94a3b8'),
          lines: [`画面状态 <b style="color:#eef2ef">${online ? '可查看' : '暂不可用'}</b>`],
          svg: RAIL_SVGS.cctv, href: d.path || '/my-home/security'
        }));
      }
    }
    const deviceIds=(z.devices||[]).flatMap(device=>bindings[device.card_type]||[]);
    const connected=deviceIds.filter(id=>!unavailable(st[id])).length;
    const roomStatus=z.subtitle || (this._config.no_lights ? (deviceIds.length ? `${connected}/${deviceIds.length} 个设备数据可用` : '暂无已绑定设备') : s.label);
    const devHtml = richCards.join('');
    const miningHtml = '';
    const lightsBlock=this._config.no_lights?'':`<h3>灯光</h3>${primary.map(l=>this._light(l,z.provisional)).join('')||'<div class="empty">暂无已绑定的房间主灯</div>'}${accent.length?`<h3>局部照明</h3>${accent.map(l=>this._light(l,z.provisional)).join('')}`:''}`;
    const html=`<div class="room-heading"><h2>${esc(z.name)}</h2>${icon(z.icon||'floor-plan')}</div><p class="room-status">${esc(roomStatus)}</p><button type="button" class="room-back-chip" data-clear-zone>${icon('curtains')}<span>返回窗帘与灯光</span></button>${environment?`<div class="environment">${environment}</div>`:''}${devHtml?`<h3>区域设备</h3>${devHtml}`:''}${miningHtml}${lightsBlock}${z.page?`<a class="details" data-navigate href="${esc(z.page)}">进入详情页 ${icon('arrow-right')}</a>`:(z.area?`<button class="details" data-room="${esc(z.area)}">房间设备 ${icon('arrow-right')}</button>`:'')}`;
    const airHtml=air?`<button class="rail-air" data-room="${esc(z.area)}">PM2.5 ${esc(format(air))}</button>`:'';
    const content=airHtml?html.replace('<h3>灯光</h3>',airHtml+'<h3>灯光</h3>'):html;
    if(this._lampRailDrag)return;
    if(this._lastRailHtml!==content){this._lastRailHtml=content;
      const switched=this._lastZone!==z.id;this._lastZone=z.id;
      const focused=this.shadowRoot.activeElement;const action=focused?.dataset?.toggle;
      rail.classList.remove('zone-enter');
      rail.innerHTML=content;
      if(switched){
        void rail.offsetWidth;
        rail.classList.add('zone-enter');
        clearTimeout(this._enterTimer);
        this._enterTimer=setTimeout(()=>rail.classList.remove('zone-enter'),550);
      }
      if(action)rail.querySelector(`[data-toggle="${action}"]`)?.focus({preventScroll:true});
    }
  }
  _light(binding,provisional){const s=this._state(binding.entity);const lost=unavailable(s),on=s?.state==='on';const pending=this._pending.has(binding.entity);const label=binding.name||s?.attributes?.friendly_name||binding.entity;return `<div class="light-unit"><div class="light-row" data-state="${on?'on':'off'}"><span class="light-icon">${icon(binding.effect==='accent'?'led-strip-variant':'lightbulb-outline')}</span><button class="light-copy" data-info="${esc(binding.entity)}"><strong>${esc(label)}</strong><small>${pending?'正在发送':lost?'设备离线':on?'已开启':'已关闭'}</small></button><button class="switch" role="switch" data-toggle="${esc(binding.entity)}" aria-label="${esc(label)}" aria-checked="${on}" ${lost||pending||provisional?'disabled':''}></button></div>${on&&!lost&&s.attributes.brightness!=null&&binding.entity.startsWith('light.')?`<label class="brightness"><input type="range" min="1" max="100" value="${Math.round(s.attributes.brightness/255*100)}" aria-label="${esc(label)}亮度" data-brightness="${esc(binding.entity)}" ${pending||provisional?'disabled':''}><span>${Math.round(s.attributes.brightness/255*100)}%</span></label>`:''}</div>`;}
  _applyZoom(){
    const scene=this.shadowRoot.querySelector('.scene');if(!scene)return;
    const viewport=this.shadowRoot.querySelector('.viewport'),page=this.shadowRoot.querySelector('.page');
    const fitting=this._config.fit_screen&&window.innerWidth>=740;
    const height=Math.max(300,Math.floor((window.visualViewport?.height||window.innerHeight)-Math.max(0,this.getBoundingClientRect().top)));
    const heightValue=height+'px';if(page.style.getPropertyValue('--atlas-height')!==heightValue)page.style.setProperty('--atlas-height',heightValue);
    const width=fitting?Math.min(viewport.clientWidth,Math.max(0,viewport.clientHeight-3)*this._aspectRatio):viewport.clientWidth;
    scene.style.width=`${Math.floor(width*this._zoom)}px`;scene.style.minWidth=fitting?'0':'100%';
    scene.style.marginTop=fitting&&this._zoom===1?`${Math.max(0,Math.floor((viewport.clientHeight-width/this._aspectRatio)/2))}px`:'0';
    this.shadowRoot.querySelector('.scale').textContent=Math.round(this._zoom*100)+'%';
  }
  _click(event){
    if(event.target.classList?.contains('cm-backdrop')){if(this._cmBackdropDown)this._closeCurtainModal();this._cmBackdropDown=false;return;}
    if(event.target.classList?.contains('lm-backdrop')){if(this._lmBackdropDown)this._closeLampModal();this._lmBackdropDown=false;return;}
    if(event.target.closest('[data-lamp-rail-bri]')){event.stopPropagation();return;}
    const masterAll=event.target.closest('[data-lamp-master-all]');
    if(masterAll){event.stopPropagation();this._lampMasterToggleAll();return;}
    const quickToggle=event.target.closest('[data-lamp-quick-toggle]');
    if(quickToggle){event.stopPropagation();this._lampQuickToggle(quickToggle.dataset.lampQuickToggle);return;}
    const quickScene=event.target.closest('[data-lamp-quick-scene]');
    if(quickScene){event.stopPropagation();const [fxId,scId]=quickScene.dataset.lampQuickScene.split(':');this._lampApplyScene(scId,fxId,'all');return;}
    const openLampCard=event.target.closest('[data-open-lamp]');
    if(openLampCard&&!event.target.closest('button[data-lamp-quick-toggle],button[data-lamp-quick-scene],[data-lamp-rail-bri]')){if(Date.now()<this._suppressLampCardClickUntil)return;this._openLampModal(openLampCard.dataset.openLamp,'all');return;}
    const orbPwr=event.target.closest('[data-lm-bulb-toggle]');
    if(orbPwr){event.stopPropagation();this._lampToggleSingleBulb(orbPwr.dataset.lmBulbToggle);return;}
    const orbCard=event.target.closest('[data-lm-orb-card]');
    if(orbCard&&!event.target.closest('[data-lm-bulb-toggle]')){this._lampTarget=orbCard.dataset.lmOrbCard;this._syncLampColorModeFromState();this._renderLampModal();return;}
    const presetDel=event.target.closest('[data-lm-preset-del]');
    if(presetDel){event.stopPropagation();this._lampDeleteCustomPreset(Number(presetDel.dataset.lmPresetDel));return;}
    const presetApply=event.target.closest('[data-lm-preset-apply]');
    if(presetApply&&!event.target.closest('[data-lm-preset-del]')){this._lampApplyCustomPreset(Number(presetApply.dataset.lmPresetApply),this._lampModalId);return;}
    const navigation=event.target.closest('[data-navigate],a[href^="/my-home"]');
    if(navigation){event.preventDefault();event.stopPropagation();haNav(navigation.getAttribute("href")||navigation.href);return;}
    const recovery=event.target.closest('[data-recover-menu]');
    if(recovery){event.preventDefault();event.stopPropagation();haNav(recovery.getAttribute("href")||recovery.href);return;}
    const button=event.target.closest('button,[data-zone-hit]');if(!button||button.disabled)return;
    if(button.dataset.cmClose!==undefined){this._closeCurtainModal();return;}
    if(button.dataset.cmTab){this._openCurtainModal(button.dataset.cmTab);return;}
    if(button.dataset.cmPreset!==undefined){this._curtainCommand('set_cover_position',{position:Number(button.dataset.cmPreset)});return;}
    if(button.dataset.cmAction){this._curtainCommand(button.dataset.cmAction);return;}
    if(button.dataset.clearZone!==undefined){this._selected=null;this._renderRail();this._applyZoom();return;}
    if(button.dataset.openCurtain){this._openCurtainModal(button.dataset.openCurtain);return;}
    if(button.dataset.lmClose!==undefined){this._closeLampModal();return;}
    if(button.dataset.lmTarget){this._lampTarget=button.dataset.lmTarget;this._syncLampColorModeFromState();this._renderLampModal();return;}
    if(button.dataset.lmSection){this._lampSection=button.dataset.lmSection;this._lampPresetFormOpen=false;this._renderLampModal();return;}
    if(button.dataset.lmColorMode){this._lampColorMode=button.dataset.lmColorMode;this._renderLampModal();return;}
    if(button.dataset.lmPower!==undefined){this._lampTogglePower();return;}
    if(button.dataset.lmSync!==undefined){this._lampSyncBulbs();return;}
    if(button.dataset.lmSwap!==undefined){this._lampSwapBulbs();return;}
    if(button.dataset.lmPresetOpenForm!==undefined){this._lampPresetFormOpen=!this._lampPresetFormOpen;this._renderLampModal();setTimeout(()=>{const i=this.shadowRoot.querySelector('[data-lm-preset-name]');if(i){i.focus();i.select();}},40);return;}
    if(button.dataset.lmPresetSave!==undefined){this._lampSaveCustomPreset();return;}
    if(button.dataset.lmPresetCancel!==undefined){this._lampPresetFormOpen=false;this._renderLampModal();return;}
    if(button.dataset.lmBriPreset!==undefined){this._lampApplyBrightness(Number(button.dataset.lmBriPreset));return;}
    if(button.dataset.lmCtPreset!==undefined){this._lampColorMode='ct';this._lampApplyColorTemp(Number(button.dataset.lmCtPreset));return;}
    if(button.dataset.lmSwatch!==undefined){const p=LAMP_COLOR_PRESETS[Number(button.dataset.lmSwatch)];if(p){this._lampColorMode='hs';this._lampApplyHS(p.h,p.s);}return;}
    if(button.dataset.lmScene){this._lampApplyScene(button.dataset.lmScene,this._lampModalId,this._lampTarget);return;}
    if(button.dataset.lmFadeStart!==undefined){this._lampStartSleepFade(Number(button.dataset.lmFadeStart));return;}
    if(button.dataset.lmFadeCancel!==undefined){this._lampCancelSleepFade();return;}
    if(button.dataset.lmCdAction){this._lampCountdownAction=button.dataset.lmCdAction;this._patchLampModal();return;}
    if(button.dataset.lmCdStart!==undefined){this._lampStartCountdown(Number(button.dataset.lmCdStart));return;}
    if(button.dataset.lmCdCustom!==undefined){const inp=this.shadowRoot.querySelector('[data-lm-cd-input]');const mins=Math.max(1,Math.min(720,Math.round(Number(inp?.value||15))));this._lampStartCountdown(mins);return;}
    if(button.dataset.lmCdCancel!==undefined){this._lampCancelCountdown();return;}
    if(button.dataset.lmCdExtend!==undefined){this._lampExtendCountdown(Number(button.dataset.lmCdExtend));return;}
    if(button.dataset.lmSchedToggle){this._lampToggleSchedule(button.dataset.lmSchedToggle);return;}
    if(button.dataset.lamp){if(this._editMode)return;this._openLampModal(button.dataset.lamp,'all');return;}
    if(button.dataset.curtain){if(this._editMode)return;this._openCurtainModal(button.dataset.curtain);return;}
    if(button.dataset.zone||button.dataset.zoneHit){if(this._editMode&&button.classList?.contains('pin'))return;this._selectZone(button.dataset.zone||button.dataset.zoneHit);}
    else if(button.dataset.toggle)this._service(button.dataset.toggle,this._state(button.dataset.toggle)?.state==='on'?'turn_off':'turn_on');
    else if(button.dataset.info)this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:button.dataset.info},bubbles:true,composed:true}));
    else if(button.dataset.room)this.dispatchEvent(new CustomEvent('atlas-room',{detail:button.dataset.room,bubbles:true,composed:true}));
    else if(button.dataset.tool){switch(button.dataset.tool){case'edit-pins':this._toggleEditPins();return;case'save-pins':this._savePins();return;case'cancel-pins':this._cancelEditPins();return;case'plus':this._zoom=Math.min(2.5,this._zoom+.25);break;case'minus':this._zoom=Math.max(1,this._zoom-.25);break;case'reset':this._zoom=1;this.shadowRoot.querySelector('.viewport').scrollTo({left:0,top:0,behavior:'smooth'});break;case'labels':this._labels=!this._labels;this.shadowRoot.querySelector('.scene').classList.toggle('labels-hidden',!this._labels);button.setAttribute('aria-pressed',String(this._labels));break;case'fullscreen':if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else this.shadowRoot.querySelector('.layout').requestFullscreen?.().catch(()=>this._toast('当前浏览器不支持全屏'));break;}this._applyZoom();}
  }
  _openCurtainModal(curtainId){
    const curtains=this._curtains();
    const ct=curtains.find(c=>c.id===curtainId)||curtains[0];
    if(!ct)return;
    this._curtainModalId=ct.id;
    const backdrop=this.shadowRoot.querySelector('.cm-backdrop');
    if(!backdrop)return;
    this._renderCurtainModal();
    backdrop.hidden=false;
    void backdrop.offsetWidth;
    backdrop.classList.add('open');
    this._renderRail();
  }
  _closeCurtainModal(){
    this._curtainModalId=null;
    this._curtainDrag=null;
    const backdrop=this.shadowRoot.querySelector('.cm-backdrop');
    if(backdrop){
      backdrop.classList.remove('open');
      clearTimeout(this._cmCloseTimer);
      this._cmCloseTimer=setTimeout(()=>{if(!this._curtainModalId)backdrop.hidden=true;},220);
    }
    this._renderRail();
  }
  _activeCurtain(){
    return this._curtains().find(c=>c.id===this._curtainModalId)||null;
  }
  _renderCurtainModal(){
    const backdrop=this.shadowRoot.querySelector('.cm-backdrop');
    const ct=this._activeCurtain();
    if(!backdrop||!ct)return;
    const curtains=this._curtains();
    const tabsHtml=curtains.map(item=>{
      const info=this._curtainInfo(item);
      return `<button type="button" class="cm-tab" data-cm-tab="${esc(item.id)}" aria-selected="${item.id===ct.id}"><i class="cm-tab-dot ${info.online?'online':'offline'}"></i><span>${esc(item.name)}</span></button>`;
    }).join('');
    const presets=[0,25,50,75,100].map(v=>`<button type="button" class="cm-preset" data-cm-preset="${v}">${v===0?'全关':v===100?'全开':`${v}%`}</button>`).join('');
    backdrop.innerHTML=`<div class="cm-sheet" data-cm-sheet>
      <div class="cm-head">
        <div class="cm-tabs" role="tablist">${tabsHtml}</div>
        <button type="button" class="cm-close" data-cm-close aria-label="关闭">${icon('close')}</button>
      </div>
      <div class="cm-meta">
        <div class="cm-meta-left"><strong data-cm-title>${esc(ct.name)}</strong><small data-cm-sub>${esc(ct.room?`${ct.room} · ${ct.subtitle||''}`:(ct.subtitle||''))}</small></div>
        <span class="cm-badge" data-cm-badge></span>
      </div>
      <div class="cm-stage" data-cm-stage>
        <div class="cm-glow"></div>
        <div class="cm-window-grid"></div>
        <div class="cm-rod"></div>
        <div class="cm-drape left"></div>
        <div class="cm-drape right"></div>
        <div class="cm-readout"><strong data-cm-pct>--</strong><span data-cm-state></span></div>
        <span class="cm-drag-tip" data-cm-tip>左右拖动帘布或下方滑块调节开合度</span>
      </div>
      <div class="cm-slider-block">
        <div class="cm-slider-labels"><span>关闭 0%</span><b data-cm-slider-label>目标位置</b><span>全开 100%</span></div>
        <div class="cm-slider-wrap" data-cm-slider role="slider" aria-valuemin="0" aria-valuemax="100" aria-label="窗帘开合百分比">
          <div class="cm-slider-track"><div class="cm-slider-fill"></div></div>
          <div class="cm-slider-thumb"></div>
        </div>
      </div>
      <div class="cm-presets">${presets}</div>
      <div class="cm-actions">
        <button type="button" class="cm-act primary" data-cm-action="open_cover">${icon('arrow-expand-horizontal')}<span>打开</span></button>
        <button type="button" class="cm-act stop" data-cm-action="stop_cover">${icon('pause')}<span>暂停</span></button>
        <button type="button" class="cm-act" data-cm-action="close_cover">${icon('arrow-collapse-horizontal')}<span>关闭</span></button>
      </div>
    </div>`;
    this._updateCurtainModal();
  }
  _applyModalVisual(pos, online, statusLabel, isDragging=false){
    const sheet=this.shadowRoot.querySelector('[data-cm-sheet]');
    if(!sheet)return;
    const p=online&&pos!=null?Math.max(0,Math.min(100,Math.round(pos))):0;
    const drapeW=(8+(1-p/100)*41).toFixed(2)+'%';
    const glowOp=online?(0.14+(p/100)*0.76).toFixed(2):'0.08';
    sheet.style.setProperty('--drape-w',drapeW);
    sheet.style.setProperty('--glow-op',glowOp);
    sheet.style.setProperty('--slider-pct',`${p}%`);
    const pctEl=sheet.querySelector('[data-cm-pct]');
    if(pctEl)pctEl.textContent=online?(pos!=null?`${p}%`:'--'):'离线';
    const stEl=sheet.querySelector('[data-cm-state]');
    if(stEl)stEl.textContent=statusLabel;
    const lbl=sheet.querySelector('[data-cm-slider-label]');
    if(lbl)lbl.textContent=isDragging?`松手设定至 ${p}%`:(online?`当前开合 ${p}%`:'设备暂离线');
    const slider=sheet.querySelector('[data-cm-slider]');
    if(slider){slider.setAttribute('aria-valuenow',String(p));slider.classList.toggle('disabled',!online);}
    const stage=sheet.querySelector('[data-cm-stage]');
    if(stage)stage.classList.toggle('disabled',!online);
    sheet.querySelectorAll('.cm-preset').forEach(btn=>{
      const v=Number(btn.dataset.cmPreset);
      btn.disabled=!online;
      btn.classList.toggle('active',online&&pos!=null&&Math.abs(v-p)<=4);
    });
  }
  _updateCurtainModal(){
    const ct=this._activeCurtain();
    const sheet=this.shadowRoot.querySelector('[data-cm-sheet]');
    if(!ct||!sheet)return;
    const info=this._curtainInfo(ct);
    const badge=sheet.querySelector('[data-cm-badge]');
    if(badge){
      badge.textContent=!info.online?'设备离线':(info.moving?(info.rawState==='opening'?'正在打开':'正在关闭'):'已在线');
      badge.className='cm-badge'+(info.online?(info.moving?' moving':''):' offline');
    }
    const tip=sheet.querySelector('[data-cm-tip]');
    if(tip)tip.textContent=info.online?'左右拖动帘布或滑块，松手即执行':'设备当前离线，上线后即可控制';
    sheet.querySelectorAll('[data-cm-action]').forEach(btn=>{btn.disabled=!info.online;});
    for(const item of this._curtains()){
      const dot=sheet.querySelector(`.cm-tab[data-cm-tab="${item.id}"] .cm-tab-dot`);
      if(dot){
        const on=this._curtainInfo(item).online;
        dot.classList.toggle('online',on);
        dot.classList.toggle('offline',!on);
      }
    }
    this._applyModalVisual(info.pos, info.online, info.statusText, false);
  }
  async _curtainCommand(service, data={}){
    const ct=this._activeCurtain();
    if(!ct)return;
    const info=this._curtainInfo(ct);
    if(!info.online){this._toast(`${ct.name}当前离线`);return;}
    if(service==='set_cover_position'&&data.position!=null){
      this._curtainOptimistic[ct.entity]={pos:data.position,until:Date.now()+3500};
      this._applyModalVisual(data.position,true,`设定至 ${data.position}%`,false);
    }else if(service==='open_cover'){
      this._curtainOptimistic[ct.entity]={pos:100,until:Date.now()+3500};
      this._applyModalVisual(100,true,'正在打开…',false);
    }else if(service==='close_cover'){
      this._curtainOptimistic[ct.entity]={pos:0,until:Date.now()+3500};
      this._applyModalVisual(0,true,'正在关闭…',false);
    }else if(service==='stop_cover'){
      delete this._curtainOptimistic[ct.entity];
    }
    try{
      await this._hass.callService('cover',service,{entity_id:ct.entity,...data});
    }catch(_){
      delete this._curtainOptimistic[ct.entity];
      this._toast('窗帘指令发送失败，请检查连接');
    }
    this._update(true);
  }

  _activeLampFixture(){return this._lamps().find(f=>f.id===this._lampModalId)||null;}
  _activeLampBulbs(){
    const fx=this._activeLampFixture();
    if(!fx)return [];
    if(this._lampTarget==='all'||(fx.bulbs||[]).length<=1)return fx.bulbs||[];
    return (fx.bulbs||[]).filter(b=>b.id===this._lampTarget);
  }
  _syncLampColorModeFromState(){
    const bulbs=this._activeLampBulbs();
    const infos=bulbs.map(b=>this._bulbInfo(b));
    const ref=infos.find(i=>i.on)||infos[0];
    if(ref)this._lampColorMode=ref.mode;
    if(ref?.countdownAction)this._lampCountdownAction=ref.countdownAction;
  }
  _openLampModal(fixtureId, target='all'){
    const fx=this._lamps().find(f=>f.id===fixtureId)||this._lamps()[0];
    if(!fx)return;
    this._lampModalId=fx.id;
    this._lampTarget=(fx.bulbs||[]).length<=1?(fx.bulbs?.[0]?.id||'all'):(target||'all');
    this._lampPresetFormOpen=false;
    this._syncLampColorModeFromState();
    const backdrop=this.shadowRoot.querySelector('.lm-backdrop');
    if(!backdrop)return;
    this._renderLampModal();
    backdrop.hidden=false;
    void backdrop.offsetWidth;
    backdrop.classList.add('open');
    this._renderRail();
  }
  _closeLampModal(){
    if(this._lampDrag)this._finishLampDrag(true);
    this._lampModalId=null;
    this._lampPresetFormOpen=false;
    const backdrop=this.shadowRoot.querySelector('.lm-backdrop');
    if(backdrop){
      backdrop.classList.remove('open');
      clearTimeout(this._lmCloseTimer);
      this._lmCloseTimer=setTimeout(()=>{if(!this._lampModalId)backdrop.hidden=true;},220);
    }
    this._renderRail();
  }
  _tickLampCountdowns(){
    if(!this._hass)return;
    for(const fx of this._lamps()){
      const el=this.shadowRoot.querySelector(`[data-lamp-rail-cd="${fx.id}"]`);
      if(el){
        const fi=this._fixtureInfo(fx);
        if(fi.activeTimers.length){
          const t=fi.activeTimers[0];
          el.textContent=`⏱ ${formatCountdown(t.timerRemainingSec)} 后${t.countdownAction==='turn_on'?'开':'关'}`;
        }
      }
    }
    if(this._lampModalId&&this._lampSection==='schedule'){
      const cdEl=this.shadowRoot.querySelector('[data-lm-cd-clock]');
      const bar=this.shadowRoot.querySelector('[data-lm-cd-bar]');
      const banner=this.shadowRoot.querySelector('[data-lm-cd-banner]');
      if(cdEl&&banner){
        const infos=this._activeLampBulbs().map(b=>this._bulbInfo(b));
        const active=infos.find(i=>i.timerActive);
        if(active){
          banner.hidden=false;
          cdEl.textContent=formatCountdown(active.timerRemainingSec);
          if(bar)bar.style.width=`${Math.max(2,Math.min(100,Math.round((active.timerRemainingSec/Math.max(1,active.timerTotalSec))*100)))}%`;
        }else{
          banner.hidden=true;
        }
      }
    }
  }
  async _lampQuickToggle(fixtureId){
    const fx=this._lamps().find(f=>f.id===fixtureId);
    if(!fx)return;
    const fi=this._fixtureInfo(fx);
    const ids=(fx.bulbs||[]).map(b=>b.entity);
    const turnOn=!fi.anyOn;
    for(const id of ids)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),on:turnOn,until:Date.now()+3000};
    this._update(true);
    try{
      await this._hass.callService('light',turnOn?'turn_on':'turn_off',{entity_id:ids});
    }catch(_){
      for(const id of ids)delete this._lampOptimistic[id];
      this._toast('灯泡控制发送失败');
    }
    this._update(true);
  }
  async _lampToggleSingleBulb(bulbId){
    const fx=this._activeLampFixture();
    const bulb=(fx?.bulbs||[]).find(b=>b.id===bulbId);
    if(!bulb)return;
    const info=this._bulbInfo(bulb);
    const turnOn=!info.on;
    this._lampOptimistic[bulb.entity]={...(this._lampOptimistic[bulb.entity]||{}),on:turnOn,until:Date.now()+3000};
    this._patchLampModal();
    try{
      await this._hass.callService('light',turnOn?'turn_on':'turn_off',{entity_id:bulb.entity});
    }catch(_){
      delete this._lampOptimistic[bulb.entity];
      this._toast(`${bulb.name} 开关失败`);
    }
    this._update(true);
  }
  async _lampTogglePower(){
    const bulbs=this._activeLampBulbs();
    if(!bulbs.length)return;
    const infos=bulbs.map(b=>this._bulbInfo(b));
    const turnOn=!infos.some(i=>i.on);
    const ids=bulbs.map(b=>b.entity);
    for(const id of ids)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),on:turnOn,until:Date.now()+3000};
    this._patchLampModal();
    try{
      await this._hass.callService('light',turnOn?'turn_on':'turn_off',{entity_id:ids});
    }catch(_){
      for(const id of ids)delete this._lampOptimistic[id];
      this._toast('开关指令发送失败');
    }
    this._update(true);
  }
  async _lampSyncBulbs(){
    const fx=this._activeLampFixture();
    const bulbs=fx?.bulbs||[];
    if(bulbs.length<2)return;
    const infos=bulbs.map(b=>this._bulbInfo(b));
    const src=infos.find(i=>i.on)||infos[0];
    const ids=bulbs.map(b=>b.entity);
    const svc={entity_id:ids,brightness_pct:Math.max(1,src.briPct||100)};
    const opt={on:true,briPct:svc.brightness_pct,mode:src.mode,until:Date.now()+3500};
    if(src.mode==='hs'){svc.hs_color=[src.hue,src.sat];opt.hue=src.hue;opt.sat=src.sat;}
    else{svc.color_temp_kelvin=src.kelvin;opt.kelvin=src.kelvin;}
    for(const id of ids)this._lampOptimistic[id]=opt;
    this._patchLampModal();
    try{
      await this._hass.callService('light','turn_on',svc);
      this._toast('已将全部灯泡同步为一致状态');
    }catch(_){
      this._toast('同步失败');
    }
    this._update(true);
  }
  async _lampApplyBrightness(pct, fixtureId=null){
    const p=Math.max(1,Math.min(100,Math.round(pct)));
    const bulbs=fixtureId?(this._lamps().find(f=>f.id===fixtureId)?.bulbs||[]):this._activeLampBulbs();
    const ids=bulbs.map(b=>b.entity);
    if(!ids.length)return;
    for(const id of ids)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),on:true,briPct:p,until:Date.now()+3500};
    if(this._lampModalId)this._patchLampModal();
    this._update(true);
    try{await this._hass.callService('light','turn_on',{entity_id:ids,brightness_pct:p});}
    catch(_){for(const id of ids)delete this._lampOptimistic[id];this._toast('亮度调节失败');}
    this._update(true);
  }
  async _lampApplyColorTemp(kelvin){
    const k=Math.max(2700,Math.min(6500,Math.round(kelvin)));
    const ids=this._activeLampBulbs().map(b=>b.entity);
    for(const id of ids)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),on:true,mode:'ct',kelvin:k,until:Date.now()+3500};
    this._patchLampModal();
    try{await this._hass.callService('light','turn_on',{entity_id:ids,color_temp_kelvin:k});}
    catch(_){for(const id of ids)delete this._lampOptimistic[id];this._toast('色温调节失败');}
    this._update(true);
  }
  async _lampApplyHS(h, s){
    const hh=Math.max(0,Math.min(360,Math.round(h)));
    const ss=Math.max(1,Math.min(100,Math.round(s)));
    const ids=this._activeLampBulbs().map(b=>b.entity);
    for(const id of ids)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),on:true,mode:'hs',hue:hh,sat:ss,until:Date.now()+3500};
    this._patchLampModal();
    try{await this._hass.callService('light','turn_on',{entity_id:ids,hs_color:[hh,ss]});}
    catch(_){for(const id of ids)delete this._lampOptimistic[id];this._toast('颜色调节失败');}
    this._update(true);
  }
  async _lampApplyScene(sceneId, fixtureId, target='all'){
    const sc=LAMP_SCENES.find(s=>s.id===sceneId);
    const fx=this._lamps().find(f=>f.id===fixtureId)||this._lamps()[0];
    if(!sc||!fx)return;
    const bulbs=target==='all'?(fx.bulbs||[]):(fx.bulbs||[]).filter(b=>b.id===target);
    const calls=[];
    bulbs.forEach((b,idx)=>{
      const spec=(target==='all'&&idx%2===1&&sc.b2)?sc.b2:sc.b1;
      const data={entity_id:b.entity,brightness_pct:spec.bri};
      const opt={on:true,briPct:spec.bri,mode:spec.mode,until:Date.now()+3800};
      if(spec.mode==='hs'){data.hs_color=[spec.h,spec.s];opt.hue=spec.h;opt.sat=spec.s;}
      else{data.color_temp_kelvin=spec.kelvin;opt.kelvin=spec.kelvin;}
      this._lampOptimistic[b.entity]=opt;
      calls.push(this._hass.callService('light','turn_on',data));
    });
    if(this._lampModalId)this._patchLampModal();
    this._update(true);
    try{
      await Promise.all(calls);
      this._toast(`已切换至「${sc.name}」`);
    }catch(_){
      this._toast('情景模式切换失败');
    }
    this._update(true);
  }
  async _lampStartSleepFade(minutes){
    const mins=Math.max(1,Math.min(120,Math.round(minutes)));
    const bulbs=this._activeLampBulbs();
    const ids=bulbs.map(b=>b.entity);
    const hh=String(Math.floor(mins/60)).padStart(2,'0');
    const mm=String(mins%60).padStart(2,'0');
    const dur=`${hh}:${mm}:00`;
    try{
      const tasks=[this._hass.callService('script','cw_lamp_fade_sleep',{targets:ids,minutes:mins})];
      for(const b of bulbs){
        if(b.countdown_action&&this._state(b.countdown_action))tasks.push(this._hass.callService('input_select','select_option',{entity_id:b.countdown_action,option:'turn_off'}));
        if(b.timer&&this._state(b.timer))tasks.push(this._hass.callService('timer','start',{entity_id:b.timer,duration:dur}));
      }
      await Promise.all(tasks);
      this._toast(`已启动 ${mins} 分钟渐暗入睡（HA 服务端平滑变暗至关闭）`);
    }catch(_){
      this._toast('渐暗入睡启动失败');
    }
    setTimeout(()=>this._update(true),350);
  }
  async _lampCancelSleepFade(){
    const bulbs=this._activeLampBulbs();
    const timers=bulbs.map(b=>b.timer).filter(t=>t&&this._state(t));
    try{
      const tasks=[this._hass.callService('script','turn_off',{entity_id:'script.cw_lamp_fade_sleep'})];
      if(timers.length)tasks.push(this._hass.callService('timer','cancel',{entity_id:timers}));
      await Promise.all(tasks);
      this._toast('已取消渐暗入睡');
    }catch(_){this._toast('取消失败');}
    setTimeout(()=>this._update(true),300);
  }
  async _lampStartCountdown(minutes){
    const mins=Math.max(1,Math.min(720,Math.round(minutes)));
    const bulbs=this._activeLampBulbs().filter(b=>b.timer&&this._state(b.timer));
    if(!bulbs.length){this._toast('当前灯具未配置倒计时实体');return;}
    const act=this._lampCountdownAction||'turn_off';
    const hh=String(Math.floor(mins/60)).padStart(2,'0');
    const mm=String(mins%60).padStart(2,'0');
    const dur=`${hh}:${mm}:00`;
    try{
      await Promise.all(bulbs.flatMap(b=>{
        const arr=[this._hass.callService('timer','start',{entity_id:b.timer,duration:dur})];
        if(b.countdown_action&&this._state(b.countdown_action))arr.unshift(this._hass.callService('input_select','select_option',{entity_id:b.countdown_action,option:act}));
        return arr;
      }));
      const scope=this._lampTarget==='all'?'全部':bulbs[0]?.name;
      this._toast(`已开启 ${scope} ${mins} 分钟倒计时（到期${act==='turn_on'?'开灯':'关灯'}）`);
    }catch(_){this._toast('倒计时启动失败');}
    setTimeout(()=>this._update(true),300);
  }
  async _lampCancelCountdown(){
    const timers=this._activeLampBulbs().map(b=>b.timer).filter(t=>t&&this._state(t));
    try{
      const tasks=[];
      if(timers.length)tasks.push(this._hass.callService('timer','cancel',{entity_id:timers}));
      if(this._state('script.cw_lamp_fade_sleep'))tasks.push(this._hass.callService('script','turn_off',{entity_id:'script.cw_lamp_fade_sleep'}));
      await Promise.all(tasks);
      this._toast('已取消倒计时');
    }catch(_){this._toast('取消倒计时失败');}
    setTimeout(()=>this._update(true),300);
  }
  async _lampExtendCountdown(addMins){
    const bulbs=this._activeLampBulbs().filter(b=>b.timer&&this._state(b.timer));
    try{
      await Promise.all(bulbs.map(b=>{
        const tm=this._timerMeta(b.timer);
        const totalSec=Math.max(60,tm.rem+addMins*60);
        const hh=String(Math.floor(totalSec/3600)).padStart(2,'0');
        const mm=String(Math.floor((totalSec%3600)/60)).padStart(2,'0');
        const ss=String(totalSec%60).padStart(2,'0');
        return this._hass.callService('timer','start',{entity_id:b.timer,duration:`${hh}:${mm}:${ss}`});
      }));
      this._toast(`已延长 ${addMins} 分钟`);
    }catch(_){this._toast('延长失败');}
    setTimeout(()=>this._update(true),300);
  }
  async _lampToggleSchedule(kind){
    const field=kind==='on'?'sched_on_en':'sched_off_en';
    const bulbs=this._activeLampBulbs().filter(b=>b[field]&&this._state(b[field]));
    if(!bulbs.length){this._toast('当前灯具未配置定时实体');return;}
    const anyEnabled=bulbs.some(b=>this._state(b[field])?.state==='on');
    const svc=anyEnabled?'turn_off':'turn_on';
    try{
      await this._hass.callService('input_boolean',svc,{entity_id:bulbs.map(b=>b[field])});
      this._toast(`${kind==='on'?'定时打开':'定时关闭'}已${svc==='turn_on'?'启用':'停用'}`);
    }catch(_){this._toast('定时开关更新失败');}
    setTimeout(()=>this._update(true),300);
  }
  async _lampSetScheduleTime(kind, hhmm){
    if(!/^\d{2}:\d{2}$/.test(hhmm))return;
    const tField=kind==='on'?'sched_on_time':'sched_off_time';
    const eField=kind==='on'?'sched_on_en':'sched_off_en';
    const bulbs=this._activeLampBulbs().filter(b=>b[tField]&&this._state(b[tField]));
    if(!bulbs.length)return;
    try{
      await this._hass.callService('input_datetime','set_datetime',{entity_id:bulbs.map(b=>b[tField]),time:`${hhmm}:00`});
      const enIds=bulbs.map(b=>b[eField]).filter(e=>e&&this._state(e));
      if(enIds.length)await this._hass.callService('input_boolean','turn_on',{entity_id:enIds});
      this._toast(`已设定每日 ${hhmm} 自动${kind==='on'?'开灯':'关灯'}`);
    }catch(_){this._toast('定时时间保存失败');}
    setTimeout(()=>this._update(true),300);
  }
  _renderLampModal(){
    const backdrop=this.shadowRoot.querySelector('.lm-backdrop');
    const fx=this._activeLampFixture();
    if(!backdrop||!fx)return;
    const bulbs=fx.bulbs||[];
    const allLabel=bulbs.length===2?'双灯联动':'全部灯泡';
    const tabsHtml=[{id:'all',name:allLabel},...bulbs.map(b=>({id:b.id,name:b.name}))]
      .map(t=>`<button type="button" class="lm-tab" data-lm-target="${esc(t.id)}" aria-selected="${this._lampTarget===t.id}"><i class="lm-dot" data-lm-dot="${esc(t.id)}"></i><span>${esc(t.name)}</span></button>`).join('');

    const orbsHtml=bulbs.map(b=>`<div class="lm-bulb-card" data-lm-orb-card="${esc(b.id)}" role="button" tabindex="0">
      <div class="lm-bulb-left">
        <div class="lm-orb-circle" data-lm-orb="${esc(b.id)}"><ha-icon icon="mdi:lightbulb-outline" data-lm-orb-ico="${esc(b.id)}"></ha-icon></div>
        <div class="lm-orb-meta"><b>${esc(b.name)}</b><span data-lm-orb-st="${esc(b.id)}">--</span></div>
      </div>
      <button type="button" class="lm-orb-pwr" data-lm-bulb-toggle="${esc(b.id)}" aria-pressed="false" title="单独开关${esc(b.name)}" aria-label="单独开关${esc(b.name)}">${icon('power')}</button>
    </div>`).join('');

    const briPresets=[{v:10,l:'夜灯 10%'},{v:35,l:'柔光 35%'},{v:70,l:'舒适 70%'},{v:100,l:'最亮 100%'}]
      .map(p=>`<button type="button" class="lm-chip" data-lm-bri-preset="${p.v}">${p.l}</button>`).join('');
    const ctPresets=[{v:2700,l:'助眠暖黄'},{v:3500,l:'温馨暖白'},{v:4500,l:'自然阅读'},{v:6500,l:'清醒冷白'}]
      .map(p=>`<button type="button" class="lm-chip" data-lm-ct-preset="${p.v}">${p.l}</button>`).join('');
    const swatches=LAMP_COLOR_PRESETS.map((p,idx)=>`<button type="button" class="lm-swatch" data-lm-swatch="${idx}"><i style="background:${p.hex}"></i><span>${esc(p.name)}</span></button>`).join('');
    const sceneCards=LAMP_SCENES.map(sc=>{
      const bg=sc.dual?`linear-gradient(135deg,${sc.c1} 0%,${sc.c2} 100%)`:sc.c1;
      return `<button type="button" class="lm-scene-card" data-lm-scene="${esc(sc.id)}">
        <span class="lm-scene-swatch" style="background:${bg}">${icon(sc.icon)}</span>
        <span class="lm-scene-copy"><strong>${esc(sc.name)}</strong><small>${esc(sc.desc)}</small></span>
      </button>`;
    }).join('');

    const customPresets=this._lampCustomPresets(fx);
    const syncedBackend=Boolean(fx.presets_entity&&this._state(fx.presets_entity));
    const customCards=customPresets.map((p,idx)=>{
      const c1=presetBulbCss(p.b[0]);
      const c2=presetBulbCss(p.b[1]||p.b[0]);
      const bg=p.b.length>1?`linear-gradient(135deg,${c1} 0%,${c2} 100%)`:c1;
      const labels=p.b.map(presetBulbLabel);
      const allSame=labels.length>1&&labels.every(l=>l===labels[0]);
      const desc=allSame?`${labels.length===2?'双灯':'全部'} · ${labels[0]}`:labels.join(' · ');
      return `<div class="lm-scene-card lm-preset-card" data-lm-preset-apply="${idx}" role="button" tabindex="0">
        <span class="lm-scene-swatch" style="background:${bg}">${icon('star-four-points')}</span>
        <span class="lm-scene-copy"><strong>${esc(p.n)}</strong><small>${esc(desc)}</small></span>
        <button type="button" class="lm-preset-del" data-lm-preset-del="${idx}" title="删除预设" aria-label="删除预设${esc(p.n)}">${icon('close')}</button>
      </div>`;
    }).join('');

    const presetFormHtml=this._lampPresetFormOpen?`<div class="lm-preset-save-bar">
      <input type="text" maxlength="8" data-lm-preset-name value="${esc(this._lampSuggestPresetName(fx))}" placeholder="预设名称（最多8字）" aria-label="自定义预设名称">
      <button type="button" class="lm-mini-btn primary" data-lm-preset-save>保存</button>
      <button type="button" class="lm-mini-btn" data-lm-preset-cancel>取消</button>
    </div>`:'';

    const controlBody=`<div class="lm-panel">
      <div class="lm-block">
        <div class="lm-block-head"><span>亮度调节（拖动实时生效）</span><b data-lm-bri-lbl>--</b></div>
        <div class="lm-slider-wrap" data-lm-slider="bri" role="slider" aria-valuemin="1" aria-valuemax="100" aria-valuenow="100">
          <div class="lm-slider-track bri"><div class="lm-slider-fill" data-lm-fill="bri"></div></div>
          <div class="lm-slider-thumb" data-lm-thumb="bri"><span class="lm-drag-tip" data-lm-tip="bri">100%</span></div>
        </div>
        <div class="lm-chips">${briPresets}</div>
      </div>
      <div class="lm-block">
        <div class="lm-block-head">
          <span>冷暖 / 颜色</span>
          <div class="lm-mode-switch">
            <button type="button" class="lm-mode-btn" data-lm-color-mode="ct" aria-selected="${this._lampColorMode==='ct'}">白光冷暖</button>
            <button type="button" class="lm-mode-btn" data-lm-color-mode="hs" aria-selected="${this._lampColorMode==='hs'}">炫彩调色盘</button>
          </div>
        </div>
        ${this._lampColorMode==='ct'?`
          <div class="lm-block-head"><span>2700K 暖黄</span><b data-lm-ct-lbl>4500K</b><span>6500K 冷白</span></div>
          <div class="lm-slider-wrap" data-lm-slider="ct" role="slider" aria-valuemin="2700" aria-valuemax="6500" aria-valuenow="4500">
            <div class="lm-slider-track ct"></div>
            <div class="lm-slider-thumb" data-lm-thumb="ct"><span class="lm-drag-tip" data-lm-tip="ct">4500K</span></div>
          </div>
          <div class="lm-chips">${ctPresets}</div>
        `:`
          <div class="lm-block-head"><span>二维调色盘（左右色相 · 上下饱和度）</span><b data-lm-hs-lbl>32° · 85%</b></div>
          <div class="lm-pad2d" data-lm-pad2d role="application" aria-label="彩光二维调色盘">
            <div class="lm-pad-thumb" data-lm-pad-thumb></div>
          </div>
          <div class="lm-swatches">${swatches}</div>
        `}
      </div>
    </div>`;

    const scenesBody=`<div class="lm-panel">
      <div class="lm-block">
        <div class="lm-block-head">
          <span>我的预设（${customPresets.length}/5 · ${syncedBackend?'跨设备同步':'本机保存'}）</span>
          <button type="button" class="lm-mini-btn gold" data-lm-preset-open-form>${icon('bookmark-plus-outline')}<span>存为预设</span></button>
        </div>
        ${presetFormHtml}
        ${customPresets.length?`<div class="lm-scene-grid">${customCards}</div>`:`<div class="lm-preset-empty">调好喜欢的亮度与双灯配色后，点右上角「存为预设」即可在手机和网页同步调用</div>`}
      </div>
      <div class="lm-scene-grid">${sceneCards}</div>
      <div class="lm-block">
        <div class="lm-fade-row">
          <div class="lm-fade-info">${icon('weather-night')}<div><strong>渐暗入睡（HA 服务端）</strong><small data-lm-fade-sub>亮度分 10 级平滑渐暗至自动关灯</small></div></div>
          <div class="lm-fade-btns">
            <button type="button" class="lm-mini-btn" data-lm-fade-start="15">15分渐暗</button>
            <button type="button" class="lm-mini-btn" data-lm-fade-start="30">30分渐暗</button>
            <button type="button" class="lm-mini-btn danger" data-lm-fade-cancel hidden>停止</button>
          </div>
        </div>
      </div>
    </div>`;

    const hasTimer=bulbs.some(b=>b.timer&&this._state(b.timer));
    const hasSched=bulbs.some(b=>b.sched_on_en&&this._state(b.sched_on_en));
    const schedBody=(!hasTimer&&!hasSched)
      ? `<div class="lm-panel"><div class="lm-note">${icon('information-outline')}<span>该灯具暂未绑定定时与倒计时助手实体，后续接入时补充配置即可启用。</span></div></div>`
      : `<div class="lm-panel">
      ${hasTimer?`<div class="lm-block">
        <div class="lm-block-head">
          <span data-lm-cd-title>倒计时控制</span>
          <div class="lm-mode-switch">
            <button type="button" class="lm-mode-btn" data-lm-cd-action="turn_off" aria-selected="true">到期关灯</button>
            <button type="button" class="lm-mode-btn" data-lm-cd-action="turn_on" aria-selected="false">到期开灯</button>
          </div>
        </div>
        <div class="lm-cd-banner" data-lm-cd-banner hidden>
          <div class="lm-cd-banner-top">
            <div>
              <strong data-lm-cd-clock>00:00</strong>
              <small data-lm-cd-desc>运行中</small>
            </div>
            <div class="lm-cd-btns">
              <button type="button" class="lm-mini-btn" data-lm-cd-extend="10">+10分</button>
              <button type="button" class="lm-mini-btn danger" data-lm-cd-cancel>取消</button>
            </div>
          </div>
          <div class="lm-cd-progress"><i data-lm-cd-bar style="width:100%"></i></div>
        </div>
        <div class="lm-chips">
          <button type="button" class="lm-chip" data-lm-cd-start="15">15 分钟</button>
          <button type="button" class="lm-chip" data-lm-cd-start="30">30 分钟</button>
          <button type="button" class="lm-chip" data-lm-cd-start="45">45 分钟</button>
          <button type="button" class="lm-chip" data-lm-cd-start="60">60 分钟</button>
        </div>
        <div class="lm-cd-custom">
          <span>自定义：</span>
          <input type="number" min="1" max="720" value="20" data-lm-cd-input aria-label="自定义倒计时分钟数">
          <span data-lm-cd-suffix>分钟后关闭</span>
          <button type="button" class="lm-mini-btn primary" style="margin-left:auto" data-lm-cd-custom>启动</button>
        </div>
      </div>`:''}
      ${hasSched?`<div class="lm-block">
        <div class="lm-block-head"><span data-lm-sched-title>每日定时开关</span><b>HA 后端执行</b></div>
        <div class="lm-sched-row">
          <div class="lm-sched-info">${icon('weather-sunset-up')}<div><strong>每日定时打开</strong><small data-lm-sched-on-sub>未启用</small></div></div>
          <div class="lm-sched-ctrl">
            <input type="time" class="lm-time-input" value="19:00" data-lm-sched-time="on" aria-label="每日定时打开时间">
            <button type="button" class="switch" role="switch" aria-checked="false" data-lm-sched-toggle="on" aria-label="启用每日定时打开"></button>
          </div>
        </div>
        <div class="lm-sched-row">
          <div class="lm-sched-info">${icon('weather-night')}<div><strong>每日定时关闭</strong><small data-lm-sched-off-sub>未启用</small></div></div>
          <div class="lm-sched-ctrl">
            <input type="time" class="lm-time-input" value="23:30" data-lm-sched-time="off" aria-label="每日定时关闭时间">
            <button type="button" class="switch" role="switch" aria-checked="false" data-lm-sched-toggle="off" aria-label="启用每日定时关闭"></button>
          </div>
        </div>
      </div>`:''}
      <div class="lm-note">${icon('check-decagram-outline')}<span>所有倒计时、渐暗与定时均在 Home Assistant 服务端执行，关闭网页或 App 照样准时生效。</span></div>
    </div>`;

    const bodyHtml=this._lampSection==='control'?controlBody:this._lampSection==='scenes'?scenesBody:schedBody;
    backdrop.innerHTML=`<div class="lm-sheet" data-lm-sheet>
      <div class="lm-mobile-handle"></div>
      <div class="lm-head">
        <div class="lm-tabs" role="tablist" ${bulbs.length<=1?'hidden':''}>${tabsHtml}</div>
        <button type="button" class="lm-close" data-lm-close aria-label="关闭">${icon('close')}</button>
      </div>
      <div class="lm-meta">
        <div class="lm-meta-left"><strong data-lm-title></strong><small data-lm-sub></small></div>
        <div class="lm-meta-actions">
          <button type="button" class="lm-sync-btn" data-lm-swap hidden title="互换两颗灯泡的配色与亮度">${icon('swap-horizontal')}<span>互换</span></button>
          <button type="button" class="lm-sync-btn" data-lm-sync hidden title="同步所有灯泡为一致颜色和亮度">${icon('sync')}<span>同步</span></button>
          <button type="button" class="lm-pwr" data-lm-power aria-pressed="false">${icon('power')}<span data-lm-pwr-lbl>已关闭</span></button>
        </div>
      </div>
      <div class="lm-stage">
        <div class="lm-stage-glow" data-lm-stage-glow></div>
        <div class="lm-bulbs-row">${orbsHtml}</div>
      </div>
      <div class="lm-sec-tabs" role="tablist">
        <button type="button" class="lm-sec-tab" data-lm-section="control" aria-selected="${this._lampSection==='control'}">${icon('tune-variant')}<span>调光调色</span></button>
        <button type="button" class="lm-sec-tab" data-lm-section="scenes" aria-selected="${this._lampSection==='scenes'}">${icon('creation')}<span>预设情景</span></button>
        <button type="button" class="lm-sec-tab" data-lm-section="schedule" aria-selected="${this._lampSection==='schedule'}">${icon('timer-cog-outline')}<span>定时倒计时</span></button>
      </div>
      ${bodyHtml}
    </div>`;
    this._patchLampModal();
  }
  _patchLampModal(){
    const sheet=this.shadowRoot.querySelector('[data-lm-sheet]');
    const fx=this._activeLampFixture();
    if(!sheet||!fx||this._lampDrag)return;
    const fi=this._fixtureInfo(fx);
    const bulbs=fx.bulbs||[];
    const actBulbs=this._activeLampBulbs();
    const actInfos=actBulbs.map(b=>this._bulbInfo(b));
    const onInfos=actInfos.filter(i=>i.on);
    const ref=onInfos[0]||actInfos[0];
    const anyOn=onInfos.length>0;
    const briPct=anyOn?Math.round(onInfos.reduce((a,b)=>a+b.briPct,0)/onInfos.length):0;
    const kelvin=ref?ref.kelvin:4500;
    const hue=ref?ref.hue:32;
    const sat=ref?ref.sat:85;
    const ctPct=Math.max(0,Math.min(100,((kelvin-2700)/(6500-2700))*100));
    const huePct=Math.max(0,Math.min(100,(hue/360)*100));
    const satY=Math.max(0,Math.min(100,100-sat));
    const hsRgb=hsToRGB(hue,sat);
    const hsCss=rgbCss(hsRgb);

    const dotAll=sheet.querySelector('[data-lm-dot="all"]');
    if(dotAll){dotAll.style.background=fi.anyOn?fi.cssColor:'#64748b';dotAll.style.boxShadow=fi.anyOn?`0 0 8px ${fi.cssColor}`:'none';}
    for(const bi of fi.bInfos){
      const d=sheet.querySelector(`[data-lm-dot="${bi.bulb.id}"]`);
      if(d){d.style.background=bi.on?bi.cssColor:'#64748b';d.style.boxShadow=bi.on?`0 0 8px ${bi.cssColor}`:'none';}
    }

    const titleSuffix=bulbs.length<=1?'':(this._lampTarget==='all'?(bulbs.length===2?'双灯联动':'全部灯泡'):(actBulbs[0]?.name||''));
    const tEl=sheet.querySelector('[data-lm-title]');
    if(tEl)tEl.textContent=titleSuffix?`${fx.name} · ${titleSuffix}`:fx.name;
    const sEl=sheet.querySelector('[data-lm-sub]');
    if(sEl)sEl.textContent=bulbs.length<=1
      ?`${fx.room||''} · ${actBulbs[0]?.subtitle||fx.subtitle||''}`
      :(this._lampTarget==='all'?`${fx.room||''} · ${fi.onCount}/${bulbs.length} 盏开启 · 点灯泡卡片可单控`:`${fx.room||''} · ${actBulbs[0]?.subtitle||''} · 独立调控中`);
    const syncBtn=sheet.querySelector('[data-lm-sync]');
    if(syncBtn)syncBtn.hidden=!(this._lampTarget==='all'&&fi.outOfSync);
    const swapBtn=sheet.querySelector('[data-lm-swap]');
    if(swapBtn)swapBtn.hidden=!(this._lampTarget==='all'&&fi.canSwap);
    const pwrBtn=sheet.querySelector('[data-lm-power]');
    if(pwrBtn)pwrBtn.setAttribute('aria-pressed',String(anyOn));
    const pwrLbl=sheet.querySelector('[data-lm-pwr-lbl]');
    if(pwrLbl)pwrLbl.textContent=anyOn?'已开启':'已关闭';

    for(const bi of fi.bInfos){
      const isSel=this._lampTarget==='all'||this._lampTarget===bi.bulb.id||bulbs.length<=1;
      const card=sheet.querySelector(`[data-lm-orb-card="${bi.bulb.id}"]`);
      if(card){card.classList.toggle('selected',isSel);card.classList.toggle('dimmed',!isSel);}
      const orb=sheet.querySelector(`[data-lm-orb="${bi.bulb.id}"]`);
      const ico=sheet.querySelector(`[data-lm-orb-ico="${bi.bulb.id}"]`);
      const st=sheet.querySelector(`[data-lm-orb-st="${bi.bulb.id}"]`);
      const pBtn=sheet.querySelector(`[data-lm-bulb-toggle="${bi.bulb.id}"]`);
      if(orb){
        if(bi.on){
          orb.style.background=`radial-gradient(circle at 35% 30%,#fff,${bi.cssColor})`;
          orb.style.borderColor=bi.cssColor;
          orb.style.boxShadow=`0 0 ${Math.round(10+bi.briPct*0.20)}px rgba(${bi.rgb[0]},${bi.rgb[1]},${bi.rgb[2]},0.68)`;
        }else{
          orb.style.background='#1e293b';orb.style.borderColor='rgba(255,255,255,.16)';orb.style.boxShadow='none';
        }
      }
      if(ico){ico.setAttribute('icon',bi.on?'mdi:lightbulb-on':'mdi:lightbulb-outline');ico.style.color=bi.on?'#1e293b':'#64748b';}
      if(st)st.textContent=bi.shortSpec;
      if(pBtn)pBtn.setAttribute('aria-pressed',String(bi.on));
    }
    const glow=sheet.querySelector('[data-lm-stage-glow]');
    if(glow){
      const b1=fi.bInfos[0], b2=fi.bInfos[1]||fi.bInfos[0];
      const g1=b1?.on?`rgba(${b1.rgb[0]},${b1.rgb[1]},${b1.rgb[2]},${(0.14+b1.briPct/100*0.30).toFixed(2)})`:'transparent';
      const g2=b2?.on?`rgba(${b2.rgb[0]},${b2.rgb[1]},${b2.rgb[2]},${(0.14+b2.briPct/100*0.30).toFixed(2)})`:'transparent';
      glow.style.background=`radial-gradient(ellipse 55% 95% at 25% 50%,${g1} 0%,transparent 75%),radial-gradient(ellipse 55% 95% at 75% 50%,${g2} 0%,transparent 75%)`;
    }

    // Control tab
    const briLbl=sheet.querySelector('[data-lm-bri-lbl]');
    if(briLbl)briLbl.textContent=anyOn?`${briPct}%`:'已关闭';
    const briFill=sheet.querySelector('[data-lm-fill="bri"]');
    if(briFill)briFill.style.width=`${briPct}%`;
    const briThumb=sheet.querySelector('[data-lm-thumb="bri"]');
    if(briThumb)briThumb.style.left=`${briPct}%`;
    const briTip=sheet.querySelector('[data-lm-tip="bri"]');
    if(briTip)briTip.textContent=`${briPct}%`;
    sheet.querySelectorAll('[data-lm-bri-preset]').forEach(btn=>{
      btn.classList.toggle('active',anyOn&&Math.abs(briPct-Number(btn.dataset.lmBriPreset))<=4);
    });

    const ctLbl=sheet.querySelector('[data-lm-ct-lbl]');
    if(ctLbl)ctLbl.textContent=`${kelvin}K`;
    const ctThumb=sheet.querySelector('[data-lm-thumb="ct"]');
    if(ctThumb)ctThumb.style.left=`${ctPct.toFixed(1)}%`;
    const ctTip=sheet.querySelector('[data-lm-tip="ct"]');
    if(ctTip)ctTip.textContent=`${kelvin}K`;
    sheet.querySelectorAll('[data-lm-ct-preset]').forEach(btn=>{
      btn.classList.toggle('active',anyOn&&this._lampColorMode==='ct'&&Math.abs(kelvin-Number(btn.dataset.lmCtPreset))<=250);
    });

    const hsLbl=sheet.querySelector('[data-lm-hs-lbl]');
    if(hsLbl)hsLbl.textContent=`${hue}° · 饱和度 ${sat}%`;
    const padThumb=sheet.querySelector('[data-lm-pad-thumb]');
    if(padThumb){padThumb.style.left=`${huePct.toFixed(1)}%`;padThumb.style.top=`${satY.toFixed(1)}%`;padThumb.style.background=hsCss;}

    // Scenes tab fade status
    const fadeSub=sheet.querySelector('[data-lm-fade-sub]');
    if(fadeSub)fadeSub.textContent=fi.sleepFading?'正在平滑变暗中，结束后自动关灯…':'亮度分 10 级平滑渐暗至自动关灯';
    const fadeCancel=sheet.querySelector('[data-lm-fade-cancel]');
    if(fadeCancel)fadeCancel.hidden=!fi.sleepFading;

    // Schedule tab
    const cdTitle=sheet.querySelector('[data-lm-cd-title]');
    if(cdTitle)cdTitle.textContent=`倒计时控制（${titleSuffix||fx.name}）`;
    const scTitle=sheet.querySelector('[data-lm-sched-title]');
    if(scTitle)scTitle.textContent=`每日定时开关（${titleSuffix||fx.name}）`;
    sheet.querySelectorAll('[data-lm-cd-action]').forEach(btn=>{
      btn.setAttribute('aria-selected',String(btn.dataset.lmCdAction===(this._lampCountdownAction||'turn_off')));
    });
    const cdSuffix=sheet.querySelector('[data-lm-cd-suffix]');
    if(cdSuffix)cdSuffix.textContent=`分钟后${this._lampCountdownAction==='turn_on'?'打开':'关闭'}`;

    const activeTimer=actInfos.find(i=>i.timerActive);
    const cdBanner=sheet.querySelector('[data-lm-cd-banner]');
    if(cdBanner){
      cdBanner.hidden=!activeTimer;
      if(activeTimer){
        const cl=sheet.querySelector('[data-lm-cd-clock]');
        if(cl)cl.textContent=formatCountdown(activeTimer.timerRemainingSec);
        const ds=sheet.querySelector('[data-lm-cd-desc]');
        if(ds)ds.textContent=fi.sleepFading?'渐暗入睡运行中 · 结束后自动关灯':`运行中 · 到期自动${activeTimer.countdownAction==='turn_on'?'打开':'关闭'}${titleSuffix||fx.name}`;
        const bar=sheet.querySelector('[data-lm-cd-bar]');
        if(bar)bar.style.width=`${Math.max(2,Math.min(100,Math.round((activeTimer.timerRemainingSec/Math.max(1,activeTimer.timerTotalSec))*100)))}%`;
      }
    }

    const schedOnEn=actInfos.some(i=>i.schedOnEn);
    const schedOffEn=actInfos.some(i=>i.schedOffEn);
    const schedOnTime=(actInfos.find(i=>i.schedOnEn)||actInfos[0])?.schedOnTime||'19:00';
    const schedOffTime=(actInfos.find(i=>i.schedOffEn)||actInfos[0])?.schedOffTime||'23:30';
    const onSub=sheet.querySelector('[data-lm-sched-on-sub]');
    if(onSub)onSub.textContent=schedOnEn?`每天 ${schedOnTime} 自动开灯`:'未启用';
    const offSub=sheet.querySelector('[data-lm-sched-off-sub]');
    if(offSub)offSub.textContent=schedOffEn?`每天 ${schedOffTime} 自动关灯`:'未启用';
    const onSw=sheet.querySelector('[data-lm-sched-toggle="on"]');
    if(onSw)onSw.setAttribute('aria-checked',String(schedOnEn));
    const offSw=sheet.querySelector('[data-lm-sched-toggle="off"]');
    if(offSw)offSw.setAttribute('aria-checked',String(schedOffEn));
    const onInp=sheet.querySelector('[data-lm-sched-time="on"]');
    if(onInp&&this.shadowRoot.activeElement!==onInp&&onInp.value!==schedOnTime)onInp.value=schedOnTime;
    const offInp=sheet.querySelector('[data-lm-sched-time="off"]');
    if(offInp&&this.shadowRoot.activeElement!==offInp&&offInp.value!==schedOffTime)offInp.value=schedOffTime;
  }
  _previewLampRailDrag(d, pct){
    const p=Math.max(1,Math.min(100,Math.round(pct)));
    const rgb=d.rgb||[255,220,170];
    const css=rgbCss(rgb);
    const card=this.shadowRoot.querySelector(`[data-open-lamp="${d.fxId}"]`);
    if(card){
      card.setAttribute('data-on','true');
      const fill=card.querySelector(`[data-lamp-rail-fill="${d.fxId}"]`);
      if(fill){fill.style.width=`${p}%`;fill.style.background=`linear-gradient(90deg,rgba(${rgb[0]},${rgb[1]},${rgb[2]},.55),${css})`;}
      const thumb=card.querySelector(`[data-lamp-rail-thumb="${d.fxId}"]`);
      if(thumb)thumb.style.left=`${p}%`;
      const val=card.querySelector(`[data-lamp-rail-val="${d.fxId}"]`);
      if(val)val.textContent=`${p}%`;
      const st=card.querySelector(`[data-lamp-rail-status="${d.fxId}"]`);
      if(st)st.textContent=`调节亮度 · ${p}%`;
    }
    const glow=this.shadowRoot.querySelector(`[data-lamp-glow="${d.fxId}"]`);
    if(glow){glow.style.opacity=String((0.26+(p/100)*0.62).toFixed(2));}
    return p;
  }
  _sendLampRailLive(d, val, immediate=false){
    if(!d||!this._hass)return;
    if(!immediate&&d.lastSentVal!=null&&Math.abs(val-d.lastSentVal)<2)return;
    const sendNow=()=>{
      clearTimeout(d.throttleTimer);d.throttleTimer=null;
      const v=d.val;
      if(!immediate&&d.lastSentVal===v)return;
      d.lastSentVal=v;d.lastSentAt=Date.now();
      const fx=this._lamps().find(f=>f.id===d.fxId);
      const ids=(fx?.bulbs||[]).map(b=>b.entity);
      if(!ids.length)return;
      for(const id of ids)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),on:true,briPct:v,until:Date.now()+3500};
      this._hass.callService('light','turn_on',{entity_id:ids,brightness_pct:v}).catch(()=>{});
    };
    const elapsed=Date.now()-(d.lastSentAt||0);
    if(immediate||elapsed>=130)sendNow();
    else if(!d.throttleTimer)d.throttleTimer=setTimeout(()=>sendNow(),Math.max(20,130-elapsed));
  }
  _finishLampRailDrag(cancelled=false){
    const d=this._lampRailDrag;
    if(!d)return;
    this._lampRailDrag=null;
    clearTimeout(d.throttleTimer);
    this._detachWinDrag();
    this._suppressLampCardClickUntil=Date.now()+280;
    this.shadowRoot.querySelector(`[data-open-lamp="${d.fxId}"]`)?.classList.remove('dragging');
    if(!cancelled&&d.val!=null&&d.lastSentVal!==d.val){
      this._lampApplyBrightness(d.val,d.fxId);
    }else{
      this._lastRailHtml='';
      this._update(true);
    }
  }
  _previewLampDrag(kind, pctX, pctY=0){
    const sheet=this.shadowRoot.querySelector('[data-lm-sheet]');
    if(!sheet)return 0;
    const px=Math.max(0,Math.min(100,pctX));
    const py=Math.max(0,Math.min(100,pctY));
    const updateActiveOrbs=(rgb, bri, specText)=>{
      const css=rgbCss(rgb);
      for(const b of this._activeLampBulbs()){
        const orb=sheet.querySelector(`[data-lm-orb="${b.id}"]`);
        const ico=sheet.querySelector(`[data-lm-orb-ico="${b.id}"]`);
        const st=sheet.querySelector(`[data-lm-orb-st="${b.id}"]`);
        if(orb){
          orb.style.background=`radial-gradient(circle at 35% 30%,#fff,${css})`;
          orb.style.borderColor=css;
          orb.style.boxShadow=`0 0 ${Math.round(10+bri*0.20)}px rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.70)`;
        }
        if(ico){ico.setAttribute('icon','mdi:lightbulb-on');ico.style.color='#1e293b';}
        if(st&&specText)st.textContent=specText;
      }
      const glow=sheet.querySelector('[data-lm-stage-glow]');
      if(glow){
        const g=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.16+bri/100*0.32).toFixed(2)})`;
        glow.style.background=`radial-gradient(ellipse 55% 95% at 25% 50%,${g} 0%,transparent 75%),radial-gradient(ellipse 55% 95% at 75% 50%,${g} 0%,transparent 75%)`;
      }
    };
    const d=this._lampDrag;
    if(kind==='bri'){
      const v=Math.max(1,Math.min(100,Math.round(px)));
      const thumb=sheet.querySelector('[data-lm-thumb="bri"]');
      if(thumb)thumb.style.left=`${px.toFixed(1)}%`;
      const fill=sheet.querySelector('[data-lm-fill="bri"]');
      if(fill)fill.style.width=`${px.toFixed(1)}%`;
      const lbl=sheet.querySelector('[data-lm-bri-lbl]');
      if(lbl)lbl.textContent=`${v}%`;
      const tip=sheet.querySelector('[data-lm-tip="bri"]');
      if(tip)tip.textContent=`${v}%`;
      updateActiveOrbs(d?.rgb||[255,220,170],v,`亮度 ${v}%`);
      return v;
    }
    if(kind==='ct'){
      const k=Math.round(2700+(px/100)*(6500-2700));
      const thumb=sheet.querySelector('[data-lm-thumb="ct"]');
      if(thumb)thumb.style.left=`${px.toFixed(1)}%`;
      const lbl=sheet.querySelector('[data-lm-ct-lbl]');
      if(lbl)lbl.textContent=`${k}K`;
      const tip=sheet.querySelector('[data-lm-tip="ct"]');
      if(tip)tip.textContent=`${k}K`;
      const rgb=kelvinToRGB(k);
      updateActiveOrbs(rgb,d?.bri||100,`${k}K · ${d?.bri||100}%`);
      return k;
    }
    if(kind==='pad2d'){
      const h=Math.round((px/100)*360);
      const s=Math.max(1,Math.min(100,Math.round(100-py)));
      const rgb=hsToRGB(h,s);
      const css=rgbCss(rgb);
      const thumb=sheet.querySelector('[data-lm-pad-thumb]');
      if(thumb){thumb.style.left=`${px.toFixed(1)}%`;thumb.style.top=`${py.toFixed(1)}%`;thumb.style.background=css;}
      const lbl=sheet.querySelector('[data-lm-hs-lbl]');
      if(lbl)lbl.textContent=`${h}° · 饱和度 ${s}%`;
      updateActiveOrbs(rgb,d?.bri||100,`彩光 · ${d?.bri||100}%`);
      return {h,s};
    }
    return px;
  }
  _sendLampLive(d, val, immediate=false){
    if(!d||!this._hass)return;
    const isPad=d.kind==='pad2d';
    if(!immediate&&d.lastSentVal!=null){
      if(isPad){
        if(Math.abs(val.h-d.lastSentVal.h)<4&&Math.abs(val.s-d.lastSentVal.s)<4)return;
      }else{
        const minStep=d.kind==='ct'?50:2;
        if(Math.abs(val-d.lastSentVal)<minStep)return;
      }
    }
    const sendNow=()=>{
      clearTimeout(d.throttleTimer);d.throttleTimer=null;
      const v=d.val;
      if(!immediate&&d.lastSentVal!=null){
        if(isPad&&v.h===d.lastSentVal.h&&v.s===d.lastSentVal.s)return;
        if(!isPad&&v===d.lastSentVal)return;
      }
      d.lastSentVal=isPad?{...v}:v;
      d.lastSentAt=Date.now();
      const ids=this._activeLampBulbs().map(b=>b.entity);
      if(!ids.length)return;
      const svcData={entity_id:ids};
      const optPatch={on:true,until:Date.now()+3500};
      if(d.kind==='bri'){svcData.brightness_pct=v;optPatch.briPct=v;}
      else if(d.kind==='ct'){svcData.color_temp_kelvin=v;optPatch.mode='ct';optPatch.kelvin=v;this._lampColorMode='ct';}
      else if(isPad){svcData.hs_color=[v.h,v.s];optPatch.mode='hs';optPatch.hue=v.h;optPatch.sat=v.s;this._lampColorMode='hs';}
      for(const id of ids)this._lampOptimistic[id]={...(this._lampOptimistic[id]||{}),...optPatch};
      this._hass.callService('light','turn_on',svcData).catch(()=>{});
    };
    const elapsed=Date.now()-(d.lastSentAt||0);
    if(immediate||elapsed>=130){
      sendNow();
    }else if(!d.throttleTimer){
      d.throttleTimer=setTimeout(()=>sendNow(),Math.max(20,130-elapsed));
    }
  }
  _finishLampDrag(cancelled=false){
    const d=this._lampDrag;
    if(!d)return;
    this._lampDrag=null;
    clearTimeout(d.throttleTimer);
    this._detachWinDrag();
    try{d.target?.releasePointerCapture?.(d.pointerId);}catch(_){}
    d.target?.classList?.remove('active-drag');
    this.shadowRoot.querySelector('[data-lm-sheet]')?.classList.remove('dragging');
    if(!cancelled){
      const changed=d.kind==='pad2d'
        ?(!d.lastSentVal||d.lastSentVal.h!==d.val.h||d.lastSentVal.s!==d.val.s)
        :(d.lastSentVal!==d.val);
      if(changed){
        if(d.kind==='bri')this._lampApplyBrightness(d.val);
        else if(d.kind==='ct')this._lampApplyColorTemp(d.val);
        else if(d.kind==='pad2d')this._lampApplyHS(d.val.h,d.val.s);
      }else{
        this._patchLampModal();
      }
    }else{
      this._patchLampModal();
    }
  }

  _toggleEditPins(){
    if(this._editMode){this._savePins();return;}
    this._editMode=true;
    const zEntries=(this._config?.zones||[]).map(z=>[`zone:${z.id}`,[Number(z.pin[0]),Number(z.pin[1])]]);
    const cEntries=this._curtains().map(ct=>[`curtain:${ct.id}`,[Number(ct.pin[0]),Number(ct.pin[1])]]);
    const lEntries=this._lamps().map(fx=>[`lamp:${fx.id}`,[Number(fx.pin[0]),Number(fx.pin[1])]]);
    this._pinBackup=Object.fromEntries([...zEntries,...cEntries,...lEntries]);
    this._draftPins=Object.fromEntries([...zEntries,...cEntries,...lEntries].map(([k,v])=>[k,[...v]]));
    this.shadowRoot.querySelector('.scene')?.classList.add('edit-mode');
    const btn=this.shadowRoot.querySelector('.edit-pins-btn');
    if(btn){btn.setAttribute('aria-pressed','true');btn.title='保存图标位置';btn.innerHTML=icon('content-save-outline');}
    const bar=this.shadowRoot.querySelector('.edit-banner');
    if(bar)bar.hidden=false;
    const hint=this.shadowRoot.querySelector('[data-edit-hint]');
    if(hint)hint.textContent='拖动地图上的图标调整位置，完成后点「保存位置」';
  }
  _cancelEditPins(){
    if(this._pinBackup){
      for(const [key,pos] of Object.entries(this._pinBackup)){
        const [kind,id]=key.split(':');
        const sel=kind==='curtain'?`.pin[data-curtain="${id}"]`:kind==='lamp'?`.pin[data-lamp="${id}"]`:`.pin[data-zone="${id}"]`;
        const el=this.shadowRoot.querySelector(sel);
        if(el){el.style.left=pos[0]+'%';el.style.top=pos[1]+'%';}
      }
    }
    this._exitEditMode();
    this._toast('已还原图标位置');
  }
  _exitEditMode(){
    this._editMode=false;this._drag=null;this._pinBackup=null;this._draftPins=null;
    this.shadowRoot.querySelector('.scene')?.classList.remove('edit-mode');
    this.shadowRoot.querySelectorAll('.pin.dragging').forEach(p=>p.classList.remove('dragging'));
    const btn=this.shadowRoot.querySelector('.edit-pins-btn');
    if(btn){btn.setAttribute('aria-pressed','false');btn.title='编辑图标位置';btn.innerHTML=icon('pencil-outline');}
    const bar=this.shadowRoot.querySelector('.edit-banner');
    if(bar)bar.hidden=true;
  }
  _pointerDown(event){
    this._lmBackdropDown=Boolean(event.target.classList?.contains('lm-backdrop'));
    this._cmBackdropDown=Boolean(event.target.classList?.contains('cm-backdrop'));
    const railBri=event.target.closest('[data-lamp-rail-bri]');
    if(railBri&&!this._lampModalId&&!this._curtainModalId&&(event.pointerType!=='mouse'||event.button===0)){
      event.preventDefault();event.stopPropagation();
      const fxId=railBri.dataset.lampRailBri;
      const fx=this._lamps().find(f=>f.id===fxId);
      const track=railBri.querySelector('[data-lamp-rail-track]')||railBri;
      const rect=track.getBoundingClientRect();
      if(fx&&rect.width>0){
        const fi=this._fixtureInfo(fx);
        const px=Math.max(1,Math.min(100,((event.clientX-rect.left)/rect.width)*100));
        this._lampRailDrag={fxId,target:railBri,track,pointerId:event.pointerId,rgb:fi.anyOn?fi.rgb:[253,230,138],val:null,lastSentVal:null,lastSentAt:0,throttleTimer:null};
        this.shadowRoot.querySelector(`[data-open-lamp="${fxId}"]`)?.classList.add('dragging');
        this._attachWinDrag();
        this._lampRailDrag.val=this._previewLampRailDrag(this._lampRailDrag,px);
        this._sendLampRailLive(this._lampRailDrag,this._lampRailDrag.val,true);
      }
      return;
    }
    if(this._lampModalId){
      const pad=event.target.closest('[data-lm-pad2d]');
      const lSlider=event.target.closest('[data-lm-slider]');
      const hit=pad||lSlider;
      if(hit&&(event.pointerType!=='mouse'||event.button===0)){
        event.preventDefault();event.stopPropagation();
        this._lmBackdropDown=false;
        const kind=pad?'pad2d':lSlider.dataset.lmSlider;
        const rect=hit.getBoundingClientRect();
        const px=Math.max(0,Math.min(100,((event.clientX-rect.left)/Math.max(1,rect.width))*100));
        const py=Math.max(0,Math.min(100,((event.clientY-rect.top)/Math.max(1,rect.height))*100));
        const infos=this._activeLampBulbs().map(b=>this._bulbInfo(b));
        const ref=infos.find(i=>i.on)||infos[0];
        this._lampDrag={target:hit,pointerId:event.pointerId,kind,hue:ref?.hue??32,sat:ref?.sat??85,bri:ref?.briPct||100,rgb:ref?.rgb||[255,220,170],val:null,lastSentVal:null,lastSentAt:0,throttleTimer:null};
        hit.classList.add('active-drag');
        this.shadowRoot.querySelector('[data-lm-sheet]')?.classList.add('dragging');
        this._attachWinDrag();
        this._lampDrag.val=this._previewLampDrag(kind,px,py);
        this._sendLampLive(this._lampDrag,this._lampDrag.val,true);
        return;
      }
    }
    if(this._curtainModalId){
      const slider=event.target.closest('[data-cm-slider]');
      const stage=event.target.closest('[data-cm-stage]');
      if(slider||stage){
        const ct=this._activeCurtain();
        const info=ct&&this._curtainInfo(ct);
        if(!ct||!info?.online)return;
        event.preventDefault();event.stopPropagation();
        const target=slider||stage;
        target.setPointerCapture?.(event.pointerId);
        const sheet=this.shadowRoot.querySelector('[data-cm-sheet]');
        sheet?.classList.add('dragging');
        const rect=target.getBoundingClientRect();
        const startPos=info.pos!=null?info.pos:0;
        let currentPos=startPos;
        let mode='stage';
        let side=1;
        if(slider){
          mode='slider';
          currentPos=Math.round(Math.max(0,Math.min(100,((event.clientX-rect.left)/Math.max(1,rect.width))*100)));
        }else{
          side=event.clientX<(rect.left+rect.width/2)?-1:1;
        }
        this._curtainDrag={target,pointerId:event.pointerId,mode,rect,startX:event.clientX,startPos,side,pos:currentPos};this._attachWinDrag();
        this._applyModalVisual(currentPos,true,currentPos===100?'松手全开':currentPos===0?'松手全关':`调节至 ${currentPos}%`,true);
        return;
      }
    }
    if(!this._editMode)return;
    const pin=event.target.closest('.pin');
    if(!pin)return;
    event.preventDefault();event.stopPropagation();
    pin.setPointerCapture?.(event.pointerId);
    pin.classList.add('dragging');
    const isCurtain=Boolean(pin.dataset.curtain);
    const isLamp=Boolean(pin.dataset.lamp);
    const kind=isCurtain?'curtain':isLamp?'lamp':'zone';
    const id=isCurtain?pin.dataset.curtain:isLamp?pin.dataset.lamp:pin.dataset.zone;
    this._drag={pin,kind,id,key:`${kind}:${id}`,pointerId:event.pointerId};
  }
  _pointerMove(event){
    if(this._lampRailDrag&&event.pointerId===this._lampRailDrag.pointerId){
      if(event.pointerType==='mouse'&&(event.buttons&1)===0){this._finishLampRailDrag(false);return;}
      const d=this._lampRailDrag;
      const rect=d.track.getBoundingClientRect();
      if(rect.width>0){
        const px=Math.max(1,Math.min(100,((event.clientX-rect.left)/rect.width)*100));
        d.val=this._previewLampRailDrag(d,px);
        this._sendLampRailLive(d,d.val,false);
      }
      return;
    }
    if(this._lampDrag&&event.pointerId===this._lampDrag.pointerId){
      if(event.pointerType==='mouse'&&(event.buttons&1)===0){this._finishLampDrag(false);return;}
      const d=this._lampDrag;
      const rect=d.target.getBoundingClientRect();
      if(rect.width>0){
        const px=Math.max(0,Math.min(100,((event.clientX-rect.left)/rect.width)*100));
        const py=rect.height>0?Math.max(0,Math.min(100,((event.clientY-rect.top)/rect.height)*100)):0;
        d.val=this._previewLampDrag(d.kind,px,py);
        this._sendLampLive(d,d.val,false);
      }
      return;
    }
    if(this._curtainDrag&&event.pointerId===this._curtainDrag.pointerId){
      if(event.pointerType==='mouse'&&(event.buttons&1)===0){this._pointerUp(event);return;}
      const d=this._curtainDrag;
      let nextPos;
      if(d.mode==='slider'){
        const rect=d.target.getBoundingClientRect();
        nextPos=Math.round(Math.max(0,Math.min(100,((event.clientX-rect.left)/Math.max(1,rect.width))*100)));
      }else{
        const halfW=Math.max(80,d.rect.width*0.42);
        const delta=((event.clientX-d.startX)*d.side/halfW)*100;
        nextPos=Math.round(Math.max(0,Math.min(100,d.startPos+delta)));
      }
      if(nextPos!==d.pos){
        d.pos=nextPos;
        this._applyModalVisual(nextPos,true,nextPos===100?'松手全开':nextPos===0?'松手全关':`调节至 ${nextPos}%`,true);
      }
      return;
    }
    if(!this._editMode||!this._drag)return;
    const scene=this.shadowRoot.querySelector('.scene');
    if(!scene)return;
    const rect=scene.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const x=Math.round(Math.max(2,Math.min(98,((event.clientX-rect.left)/rect.width)*100))*100)/100;
    const y=Math.round(Math.max(2,Math.min(98,((event.clientY-rect.top)/rect.height)*100))*100)/100;
    this._drag.pin.style.left=x+'%';
    this._drag.pin.style.top=y+'%';
    if(!this._draftPins)this._draftPins={};
    this._draftPins[this._drag.key]=[x,y];
    const item=this._drag.kind==='curtain'
      ?this._curtains().find(c=>c.id===this._drag.id)
      :this._drag.kind==='lamp'
      ?this._lamps().find(f=>f.id===this._drag.id)
      :(this._config?.zones||[]).find(z=>z.id===this._drag.id);
    const hint=this.shadowRoot.querySelector('[data-edit-hint]');
    if(hint)hint.textContent=`正在移动「${item?.name||this._drag.id}」：X ${x.toFixed(1)}% · Y ${y.toFixed(1)}%`;
  }
  _pointerUp(event){
    if(this._lampRailDrag&&(event.pointerId===this._lampRailDrag.pointerId||event.type==='mouseup'||event.pointerType==='mouse')){
      this._finishLampRailDrag(event.type==='pointercancel');
      return;
    }
    if(this._lampDrag&&(event.pointerId===this._lampDrag.pointerId||event.type==='mouseup'||event.pointerType==='mouse')){
      this._finishLampDrag(event.type==='pointercancel');
      return;
    }
    if(this._curtainDrag&&(event.pointerId===this._curtainDrag.pointerId||event.type==='mouseup'||event.pointerType==='mouse')){
      this._detachWinDrag();
      const d=this._curtainDrag;
      this._curtainDrag=null;
      try{d.target.releasePointerCapture?.(event.pointerId);}catch(_){}
      this.shadowRoot.querySelector('[data-cm-sheet]')?.classList.remove('dragging');
      if(event.type!=='pointercancel'){
        this._curtainCommand('set_cover_position',{position:d.pos});
      }else{
        this._updateCurtainModal();
      }
      return;
    }
    if(!this._drag)return;
    try{this._drag.pin.releasePointerCapture?.(event.pointerId);}catch(_){}
    this._drag.pin.classList.remove('dragging');
    this._drag=null;
  }
  async _savePins(){
    const pinMap={...(this._pinBackup||{}),...(this._draftPins||{})};
    try{
      const seg=window.location.pathname.split('/').filter(Boolean)[0];
      const urlPath=(!seg||seg==='lovelace')?null:seg;
      const wsReq=urlPath?{type:'lovelace/config',url_path:urlPath}:{type:'lovelace/config'};
      const cfg=JSON.parse(JSON.stringify(await this._hass.callWS(wsReq)));
      let updated=false;
      for(const view of (cfg.views||[])){
        const cards=[...(view.cards||[]),...((view.sections||[]).flatMap(s=>s.cards||[]))];
        for(const card of cards){
          if(card?.type==='custom:home-floorplan'&&Array.isArray(card.zones)){
            for(const z of card.zones){if(pinMap[`zone:${z.id}`]){z.pin=[...pinMap[`zone:${z.id}`]];updated=true;}}
            if(!Array.isArray(card.curtains))card.curtains=this._curtains().map(c=>({...c,pin:[...c.pin]}));
            for(const ct of card.curtains){if(pinMap[`curtain:${ct.id}`]){ct.pin=[...pinMap[`curtain:${ct.id}`]];updated=true;}}
            if(!Array.isArray(card.lamp_fixtures))card.lamp_fixtures=this._lamps().map(f=>({...f,pin:[...f.pin]}));
            for(const fx of card.lamp_fixtures){if(pinMap[`lamp:${fx.id}`]){fx.pin=[...pinMap[`lamp:${fx.id}`]];updated=true;}}
          }
        }
      }
      if(!updated)throw new Error('未找到平面图卡片配置');
      const saveReq=urlPath?{type:'lovelace/config/save',url_path:urlPath,config:cfg}:{type:'lovelace/config/save',config:cfg};
      await this._hass.callWS(saveReq);
      this._exitEditMode();
      this._toast('图标位置已永久保存');
    }catch(err){
      console.error('savePins failed:',err);
      this._toast(`保存失败：${err?.message||err}`);
    }
  }
  _change(event){
    const input=event.target;
    if(input.dataset?.lmSchedTime){this._lampSetScheduleTime(input.dataset.lmSchedTime,input.value);return;}
    const id=input.dataset.brightness,value=Number(input.value);
    if(id&&Number.isFinite(value)&&value>=1&&value<=100){
      this._service(id,'turn_on',{brightness_pct:value});
      input.blur();
    }
  }
  async _service(id,service,data={}){
    const zone=this._zone();if(zone?.provisional||!zone?.lights.some(l=>l.entity===id)||unavailable(this._state(id))||this._pending.has(id))return;
    this._pending.add(id);this._renderRail();
    try{await this._hass.callService(id.split('.')[0],service,{entity_id:id,...data});}
    catch(_){this._toast('操作未完成，请检查设备连接');}
    finally{this._pending.delete(id);this._update(true);}
  }
  _toast(text){this.shadowRoot.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=text;this.shadowRoot.append(el);clearTimeout(this._toastTimer);this._toastTimer=setTimeout(()=>el.remove(),4500);}
}
if(!customElements.get('home-floorplan'))customElements.define('home-floorplan',HomeFloorplan);
