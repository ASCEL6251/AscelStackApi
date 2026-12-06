import { configuredOrigin, type Env } from './config';

/**
 * Browser-facing pages of the API (status, desktop sign-in approval, not found), styled after ascelstack.com:
 * paper / ink palette, Bacasime Antique display type, Inter Tight body, JetBrains Mono for codes.
 * Pages carry no inline script; behaviour ships from same-origin /assets/*.js so the CSP stays strict.
 */

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!);
}

const fonts = 'https://fonts.googleapis.com/css2?family=Bacasime+Antique&family=Inter+Tight:wght@400;500;600;700'
  + '&family=JetBrains+Mono:wght@400;500&display=swap';

/** Content-Security-Policy for a branded page; `extra` adds or extends directives (e.g. Clerk on sign-in). */
export function pageCsp(extra: Partial<Record<'script' | 'connect' | 'img' | 'frame' | 'worker', string>> = {}) {
  return [
    "default-src 'none'", "base-uri 'none'", "frame-ancestors 'none'", "form-action 'self'",
    `script-src 'self'${extra.script ? ' ' + extra.script : ''}`,
    "style-src 'unsafe-inline' https://fonts.googleapis.com", 'font-src https://fonts.gstatic.com',
    `connect-src 'self'${extra.connect ? ' ' + extra.connect : ''}`,
    `img-src 'self' data:${extra.img ? ' ' + extra.img : ''}`,
    ...(extra.frame ? [`frame-src ${extra.frame}`] : []),
    ...(extra.worker ? [`worker-src ${extra.worker}`] : []),
  ].join('; ');
}

const logo = `<svg class="mark" width="30" height="30" viewBox="0 0 100 100" aria-hidden="true">
<path class="l1" d="M50 6 L66 38 L34 38 Z"/>
<path class="l2" d="M32 42 L68 42 L70 46 L80 66 L60 66 L50 46 L40 66 L20 66 L30 46 Z"/>
<path class="l3" d="M18 70 L38 70 L26 94 L6 94 Z M82 70 L62 70 L74 94 L94 94 Z"/></svg>`;

const css = `
:root{color-scheme:light dark;
--paper:#f2f2f3;--paper-raised:#fafafb;--paper-sunk:#e8e8ea;--ink:#1d2d3d;--ink-deep:#142130;--ink-raised:#23374b;
--accent:#5980a6;--tint:#94bce3;--text:#1d1f20;--muted:#5d5d60;--line:#1d2d3d24;
--bg:var(--paper);--surface:color-mix(in srgb,var(--paper-raised) 82%,transparent);--surface-solid:var(--paper-raised);
--fg:var(--text);--fg-muted:var(--muted);--edge:var(--line);--primary:var(--ink);--on-primary:var(--paper);--em:var(--accent);
--mark-3:var(--ink);--ok:#2f8a5b;--warn:#b7791f;--bad:#c24a4a;--grid:#1d2d3d10;
--display:"Bacasime Antique",Georgia,"Times New Roman",serif;--body:"Inter Tight",system-ui,-apple-system,"Segoe UI",sans-serif;
--mono:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,monospace;--ease:cubic-bezier(.22,1,.36,1);--r:14px;--r-l:28px}
@media (prefers-color-scheme:dark){:root{
--bg:var(--ink-deep);--surface:color-mix(in srgb,var(--ink-raised) 70%,transparent);--surface-solid:#1b2c3e;
--fg:var(--paper);--fg-muted:#9fb0c1;--edge:#f2f2f31f;--primary:var(--tint);--on-primary:var(--ink-deep);--em:var(--tint);
--mark-3:var(--paper);--ok:#5ec48f;--warn:#e3b25c;--bad:#ef7d7d;--grid:#f2f2f30b}}
*{box-sizing:border-box}
[hidden]{display:none!important}
html,body{margin:0;min-height:100%}
body{background:var(--bg);color:var(--fg);font:400 1.0625rem/1.55 var(--body);-webkit-font-smoothing:antialiased;overflow-x:hidden}
body::before{content:"";position:fixed;inset:0;z-index:-2;pointer-events:none;
background:linear-gradient(var(--grid) 1px,transparent 1px) 0 0/64px 64px,linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0/64px 64px;
mask:radial-gradient(ellipse 80% 70% at 50% 20%,#000 30%,transparent 80%)}
body::after{content:"";position:fixed;z-index:-1;pointer-events:none;width:70vmax;height:70vmax;left:50%;top:-30vmax;translate:-50% 0;border-radius:50%;
background:radial-gradient(circle,color-mix(in srgb,var(--tint) 34%,transparent),transparent 62%);filter:blur(30px);animation:drift 18s var(--ease) infinite alternate}
@keyframes drift{to{translate:-42% 6vmax;scale:1.12}}
a{color:inherit}
.wrap{width:min(1120px,calc(100% - 2*clamp(1rem,.5rem + 2.5vw,3rem)));margin:0 auto}
.nav{position:sticky;top:14px;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:14px;padding:10px 12px 10px 18px;
border:1px solid var(--edge);border-radius:999px;background:var(--surface);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4)}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font:400 1.35rem/1 var(--display);letter-spacing:-.01em}
.brand small{font:600 .68rem/1 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--fg-muted);border:1px solid var(--edge);border-radius:999px;padding:5px 8px}
.mark .l1{fill:#94bce3}.mark .l2{fill:#5980a6}.mark .l3{fill:var(--mark-3)}
.mark path{transform-box:fill-box;transform-origin:center;animation:stack .9s var(--ease) both}
.mark .l1{animation-delay:.36s}.mark .l2{animation-delay:.18s}
@keyframes stack{from{opacity:0;transform:translateY(-38%)}}
.pill{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;border:1px solid var(--edge);background:var(--surface-solid);
font:600 .8rem/1 var(--body);white-space:nowrap;transition:color .3s,border-color .3s}
.dot{width:8px;height:8px;border-radius:50%;background:var(--fg-muted);position:relative;flex:none}
.dot::after{content:"";position:absolute;inset:0;border-radius:50%;background:inherit;animation:ping 2s var(--ease) infinite}
[data-tone=ok] .dot,.dot[data-tone=ok]{background:var(--ok)}[data-tone=warn] .dot,.dot[data-tone=warn]{background:var(--warn)}[data-tone=bad] .dot,.dot[data-tone=bad]{background:var(--bad)}
[data-tone=pending] .dot::after,.dot[data-tone=pending]::after{animation:none}
@keyframes ping{70%,100%{transform:scale(2.6);opacity:0}}
.eyebrow{display:flex;align-items:center;gap:14px;margin:0 0 22px;font:500 .75rem/1 var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--fg-muted)}
.eyebrow::before{content:"";width:36px;height:1px;background:currentColor}
h1:not([class*=cl-]){font:400 clamp(2.6rem,1.4rem + 4.6vw,5.4rem)/1.02 var(--display);letter-spacing:-.02em;margin:0 0 22px;text-wrap:balance}
h1 em,h2 em{color:var(--em)}
h2:not([class*=cl-]){font:400 clamp(1.7rem,1.2rem + 1.6vw,2.4rem)/1.1 var(--display);letter-spacing:-.01em;margin:0}
.lead{font-size:clamp(1.05rem,.9rem + .5vw,1.3rem);color:var(--fg-muted);max-width:40ch;margin:0}
.rise{opacity:0;animation:rise .9s var(--ease) forwards;animation-delay:calc(var(--i,0) * 90ms + 120ms)}
@keyframes rise{from{opacity:0;transform:translateY(18px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
.card{border:1px solid var(--edge);border-radius:var(--r-l);background:var(--surface);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.btn{appearance:none;border:0;display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:0 24px;border-radius:999px;
background:var(--primary);color:var(--on-primary);font:700 .9rem/1 var(--body);cursor:pointer;transition:transform .35s var(--ease),box-shadow .35s var(--ease)}
.btn:hover{transform:translateY(-2px);box-shadow:0 12px 30px -12px color-mix(in srgb,var(--primary) 70%,transparent)}
.btn:focus-visible{outline:2px solid var(--em);outline-offset:3px}
.btn:disabled{opacity:.6;cursor:progress;transform:none;box-shadow:none}
.btn svg{transition:transform .35s var(--ease)}.btn:hover svg{transform:translateX(3px)}
.ghost{background:transparent;color:var(--fg);border:1px solid var(--edge)}
.mono{font-family:var(--mono)}
footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding:40px 0 34px;color:var(--fg-muted);font-size:.85rem}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;transition:none!important}.rise{opacity:1}}
`;

function shell(title: string, page: string, main: string, scripts: string[] = [], head = '') {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f2f2f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#142130" media="(prefers-color-scheme: dark)">
<title>${escapeHtml(title)}</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 6 L66 38 L34 38 Z" fill="#94BCE3"/><path d="M32 42 L68 42 L70 46 L80 66 L60 66 L50 46 L40 66 L20 66 L30 46 Z" fill="#5980A6"/><path d="M18 70 L38 70 L26 94 L6 94 Z M82 70 L62 70 L74 94 L94 94 Z" fill="#1D2D3D"/></svg>')}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}">
<style>${css}${pageCss[page] ?? ''}</style>
${head}${scripts.map((src) => `<script defer src="${src}"></script>`).join('')}
</head>
<body data-page="${page}">${main}</body></html>`;
}

const arrow = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const pageCss: Record<string, string> = {
  status: `
.hero{display:grid;grid-template-columns:1.25fr 1fr;gap:clamp(24px,4vw,64px);align-items:end;padding:clamp(56px,10vh,110px) 0 48px}
.console{padding:0;overflow:hidden;font:400 .82rem/1.7 var(--mono)}
.console header{display:flex;align-items:center;gap:7px;padding:14px 18px;border-bottom:1px solid var(--edge);color:var(--fg-muted);font-size:.72rem;letter-spacing:.08em;text-transform:uppercase}
.console header i{width:9px;height:9px;border-radius:50%;background:var(--edge)}
.console header span{margin-left:auto}
.console pre{margin:0;padding:18px 20px 22px;min-height:178px;white-space:pre-wrap;word-break:break-word}
.console .k{color:var(--em)}.console .s{color:var(--ok)}.console .c{color:var(--fg-muted)}
.caret{display:inline-block;width:.55em;height:1.1em;vertical-align:-.2em;background:var(--em);animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.checks{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.check{padding:22px 22px 18px;display:flex;flex-direction:column;gap:14px;transition:transform .45s var(--ease),border-color .3s}
.check:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--em) 45%,var(--edge))}
.check .top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.check h3{margin:0;font:600 1.02rem/1.3 var(--body)}
.check p{margin:4px 0 0;color:var(--fg-muted);font-size:.86rem;line-height:1.45}
.state{display:inline-flex;align-items:center;gap:7px;font:600 .74rem/1 var(--body);padding:6px 10px;border-radius:999px;border:1px solid var(--edge);white-space:nowrap}
.metric{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.metric b{font:400 2rem/1 var(--display)}.metric b small{font:500 .8rem var(--mono);color:var(--fg-muted);margin-left:4px}
.metric span{font:500 .72rem/1 var(--mono);color:var(--fg-muted);letter-spacing:.06em}
.spark{display:flex;align-items:flex-end;gap:3px;height:34px}
.spark i{flex:1;min-width:3px;border-radius:3px;background:color-mix(in srgb,var(--em) 55%,transparent);height:var(--h,8%);transition:height .6s var(--ease)}
.spark i:last-child{background:var(--em)}
.spark i[data-tone=bad]{background:var(--bad)}
section{padding:22px 0}
.sec-head{display:flex;justify-content:space-between;align-items:end;gap:16px;margin-bottom:20px}
.sec-head p{margin:0;color:var(--fg-muted);font-size:.9rem}
.facts{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--edge);border-radius:var(--r-l);overflow:hidden;background:var(--surface)}
.fact{padding:22px;border-left:1px solid var(--edge)}.fact:first-child{border-left:0}
.fact dt{font:500 .7rem/1 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--fg-muted);margin-bottom:12px}
.fact dd{margin:0;font:400 1.45rem/1.15 var(--display)}
.fact dd small{display:block;margin-top:6px;font:400 .82rem/1.4 var(--body);color:var(--fg-muted)}
@media (max-width:900px){.hero{grid-template-columns:1fr}.checks{grid-template-columns:1fr}.facts{grid-template-columns:1fr 1fr}.fact:nth-child(3){border-left:0}.fact:nth-child(n+3){border-top:1px solid var(--edge)}}
@media (max-width:560px){.nav .pill span{display:none}.facts{grid-template-columns:1fr}.fact{border-left:0!important;border-top:1px solid var(--edge)}.fact:first-child{border-top:0}}
`,
  authorize: `
.stage{min-height:calc(100vh - 90px);display:grid;place-items:center;padding:40px 0}
.panel{width:min(520px,100%);padding:clamp(26px,5vw,44px);position:relative;overflow:hidden}
.panel::before{content:"";position:absolute;inset:0 0 auto;height:3px;background:linear-gradient(90deg,var(--tint),var(--accent),var(--tint));background-size:200% 100%;animation:sweep 4s linear infinite}
@keyframes sweep{to{background-position:-200% 0}}
.panel h1:not([class*=cl-]){font-size:clamp(2.2rem,1.6rem + 2.4vw,3.1rem);margin-bottom:12px}
.panel .lead{margin-bottom:26px;font-size:1rem}
.steps{display:flex;gap:6px;margin:0 0 30px;padding:0;list-style:none;counter-reset:s}
.steps li{flex:1;display:flex;flex-direction:column;gap:9px;font:500 .7rem/1 var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--fg-muted);counter-increment:s}
.steps li::before{content:"";height:3px;border-radius:3px;background:var(--edge);transition:background .6s var(--ease)}
body[data-step=signin] .steps li:nth-child(1),body[data-step=confirm] .steps li:nth-child(-n+2),body[data-step=done] .steps li{color:var(--fg)}
body[data-step=signin] .steps li:nth-child(1)::before,body[data-step=confirm] .steps li:nth-child(-n+2)::before,body[data-step=done] .steps li::before{background:var(--em)}
.code-label{font:500 .7rem/1 var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--fg-muted);margin:0 0 12px}
.code{display:flex;align-items:center;gap:6px;margin:0 0 26px;perspective:600px}
.code span{display:grid;place-items:center;width:clamp(34px,9vw,46px);height:clamp(44px,11vw,56px);border:1px solid var(--edge);border-radius:10px;background:var(--surface-solid);
font:500 clamp(1.1rem,.9rem + 1vw,1.45rem)/1 var(--mono);animation:flip .7s var(--ease) both;animation-delay:calc(var(--i) * 55ms + 300ms)}
.code b{width:10px;height:2px;background:var(--fg-muted);border-radius:2px;margin:0 2px}
@keyframes flip{from{opacity:0;transform:rotateX(80deg) translateY(-8px)}}
.status{display:flex;align-items:flex-start;gap:10px;margin:0 0 20px;padding:14px 16px;border-radius:var(--r);border:1px solid var(--edge);background:var(--surface-solid);font-size:.92rem;line-height:1.45}
.status .dot{margin-top:6px}
body[data-step=error] .status{border-color:color-mix(in srgb,var(--bad) 50%,var(--edge))}
.panel{border:1px solid transparent;background:linear-gradient(var(--surface-solid),var(--surface-solid)) padding-box,
linear-gradient(150deg,color-mix(in srgb,var(--tint) 70%,transparent),var(--edge) 38%,var(--edge) 62%,color-mix(in srgb,var(--accent) 60%,transparent)) border-box;
box-shadow:0 40px 90px -40px color-mix(in srgb,var(--ink) 55%,transparent),0 2px 0 0 color-mix(in srgb,#fff 6%,transparent) inset}
main [data-auth]{display:none}
body[data-auth=loading] [data-auth=loading],body[data-auth=out] [data-auth=out],body[data-auth=in] [data-auth=in]{display:block;animation:rise .6s var(--ease) both}
.skeleton{height:56px;border-radius:999px;background:linear-gradient(90deg,var(--edge),color-mix(in srgb,var(--edge) 30%,transparent),var(--edge));background-size:200% 100%;animation:sweep 1.4s linear infinite!important}
.wide{width:100%;min-height:56px;font-size:.95rem}
.g{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#fff;margin-left:-10px;flex:none}
.fine{margin:14px 0 0;text-align:center;color:var(--fg-muted);font-size:.84rem;line-height:1.45}
.who{display:flex;align-items:center;gap:14px;margin:0 0 14px;padding:12px 12px 12px 14px;border:1px solid var(--edge);border-radius:var(--r);background:var(--bg)}
.who img,.who .initial{width:42px;height:42px;border-radius:50%;flex:none;object-fit:cover;background:var(--accent);color:#fff;display:grid;place-items:center;font:600 1rem/1 var(--body)}
.who div{min-width:0;flex:1}.who b{display:block;font-weight:600;font-size:.95rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.who span{display:block;color:var(--fg-muted);font-size:.82rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.link{appearance:none;background:none;border:1px solid var(--edge);border-radius:999px;padding:8px 12px;color:var(--fg);font:600 .78rem/1 var(--body);cursor:pointer;transition:border-color .3s}
.link:hover{border-color:var(--em)}.link:focus-visible{outline:2px solid var(--em);outline-offset:2px}
.trust{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:26px 0 0;padding:18px 0 0;border-top:1px solid var(--edge);list-style:none}
.trust li{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font:500 .68rem/1.3 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--fg-muted)}
.trust svg{color:var(--em)}
#clerk-captcha:empty{display:none}
.done{display:none;text-align:center;padding:8px 0 4px}
body[data-step=done] .done{display:block;animation:rise .8s var(--ease) both}
body[data-step=done] .hide-done{display:none}
.tick{width:76px;height:76px;margin:0 auto 18px}
.tick circle{fill:none;stroke:var(--ok);stroke-width:3;stroke-dasharray:226;stroke-dashoffset:226;animation:draw .9s var(--ease) forwards}
.tick path{fill:none;stroke:var(--ok);stroke-width:4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:48;stroke-dashoffset:48;animation:draw .5s .6s var(--ease) forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.done h2{margin-bottom:8px}.done p{margin:0;color:var(--fg-muted)}
`,
  missing: `
.stage{min-height:calc(100vh - 90px);display:grid;place-items:center;text-align:center;padding:40px 0}
.big{font:400 clamp(7rem,4rem + 16vw,15rem)/.9 var(--display);letter-spacing:-.04em;margin:0;background:linear-gradient(180deg,var(--em),color-mix(in srgb,var(--em) 15%,transparent));-webkit-background-clip:text;background-clip:text;color:transparent}
.stage .lead{margin:10px auto 28px}
`,
};

function nav(right = '') {
  return `<header class="wrap nav rise" style="--i:0"><a class="brand" href="/" aria-label="Ascelstack API status">${logo}Ascelstack<small>API</small></a>${right}</header>`;
}

/** The API root: a live status page for people; machines get JSON from the same URL. */
export function statusPage(location: string) {
  const year = new Date().getUTCFullYear();
  const checks = [
    ['gateway', 'Edge gateway', 'TLS termination, routing and security headers on Cloudflare’s network.'],
    ['content', 'Content service', 'Public website content, read live from the AscelStack database.'],
    ['workspace', 'Workspace API', 'Desktop workspace records. Sign-in and an approved device are required.'],
  ];
  return shell('Ascelstack API · Status', 'status', `
${nav('<span class="pill" id="overall" data-tone="pending" role="status"><i class="dot"></i><span>Checking systems…</span></span>')}
<main class="wrap">
  <div class="hero">
    <div>
      <p class="eyebrow rise" style="--i:1">AscelStack One · Platform API</p>
      <h1 class="rise" style="--i:2">The engine behind <em>AscelStack One.</em></h1>
      <p class="lead rise" style="--i:3">A secure edge API for the AscelStack One desktop workspace and the ascelstack.com website. Every request is authenticated, rate-limited and audited.</p>
    </div>
    <div class="card console rise" style="--i:4" aria-label="Live response from the health endpoint">
      <header><i></i><i></i><i></i><span>api.ascelstack.com</span></header>
      <pre id="console"><span class="c"># waiting for first check</span> <span class="caret"></span></pre>
    </div>
  </div>
  <section>
    <div class="sec-head rise" style="--i:5"><h2>Live <em>systems</em></h2><p id="checked">Running checks…</p></div>
    <div class="checks">
${checks.map(([key, name, text], index) => `      <article class="card check rise" style="--i:${6 + index}" data-check="${key}" data-tone="pending">
        <div class="top"><div><h3>${name}</h3><p>${text}</p></div><span class="state"><i class="dot"></i><span>Checking</span></span></div>
        <div class="metric"><b>—<small>ms</small></b><span>LATENCY</span></div>
        <div class="spark" aria-hidden="true">${'<i></i>'.repeat(16)}</div>
      </article>`).join('\n')}
    </div>
  </section>
  <section>
    <dl class="facts rise" style="--i:9">
      <div class="fact"><dt>Edge location</dt><dd class="mono">${escapeHtml(location)}<small>Served from the nearest Cloudflare data centre</small></dd></div>
      <div class="fact"><dt>Transport</dt><dd>HTTPS only<small>HSTS, strict CSP, no framing</small></dd></div>
      <div class="fact"><dt>Identity</dt><dd>Clerk<small>Device-bound sessions for invited members</small></dd></div>
      <div class="fact"><dt>Data</dt><dd>Supabase<small>Row-level access, every change audited</small></dd></div>
    </dl>
  </section>
  <footer><span>© ${year} Ascelstack · api.ascelstack.com</span><span>Checks refresh every 30 seconds</span></footer>
</main>`, ['/assets/status.js']);
}

export function notFoundPage() {
  return shell('Ascelstack API · Not found', 'missing', `
${nav()}
<main class="wrap stage"><div>
  <p class="big rise" style="--i:1">404</p>
  <h2 class="rise" style="--i:2">This route <em>doesn’t exist.</em></h2>
  <p class="lead rise" style="--i:3">The address may be mistyped, or the page has moved.</p>
  <a class="btn rise" style="--i:4" href="/">View API status ${arrow}</a>
</div></main>`);
}

const google = '<svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
const icon = (d: string) => `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

/**
 * Desktop sign-in approval. A custom Google sign-in built on Clerk's headless API (no prebuilt Clerk UI),
 * then an explicit "Approve" that binds the desktop app's device challenge to the signed-in member.
 */
export function browserPage(env: Env, id: string) {
  const issuer = configuredOrigin(env.CLERK_ISSUER);
  if (!/^pk_(test|live)_[a-zA-Z0-9+/=]+$/.test(env.CLERK_PUBLISHABLE_KEY)) {
    throw new Error('Missing browser sign-in configuration');
  }
  const code = id.slice(0, 8).toUpperCase();
  const src = escapeHtml(issuer);
  const key = escapeHtml(env.CLERK_PUBLISHABLE_KEY);
  const tiles = [...code].map((ch, i) => `<span style="--i:${i}">${escapeHtml(ch)}</span>${i === 3 ? '<b></b>' : ''}`).join('');
  return shell('AscelStack One · Approve desktop sign-in', 'authorize', `
${nav('<span class="pill"><i class="dot" data-tone="ok"></i><span>Secure sign-in</span></span>')}
<main class="wrap stage" data-challenge="${id}">
  <div class="card panel rise" style="--i:1">
    <ol class="steps hide-done" aria-label="Progress"><li>Sign in</li><li>Confirm</li><li>Done</li></ol>
    <div class="hide-done">
      <p class="eyebrow">AscelStack One · Desktop</p>
      <h1>Approve your <em>desktop sign-in.</em></h1>
      <p class="lead">Check that this code matches the one shown in your AscelStack One app.</p>
      <p class="code-label">Device code</p>
      <div class="code" aria-label="Device code ${code}">${tiles}</div>
      <p class="status" role="status"><i class="dot" id="dot" data-tone="pending"></i><span id="message">Preparing secure sign-in…</span></p>
      <div data-auth="loading"><div class="skeleton" aria-hidden="true"></div></div>
      <div data-auth="out">
        <button id="google" class="btn wide" type="button"><span class="g">${google}</span>Continue with Google</button>
        <p class="fine">Invite-only. Use the Google account your AscelStack administrator invited.</p>
      </div>
      <div data-auth="in">
        <div class="who"><span class="initial" id="avatar" aria-hidden="true"></span><div><b id="who-name"></b><span id="who-email"></span></div><button id="switch" class="link" type="button">Switch</button></div>
        <button id="approve" class="btn wide" type="button">Approve sign-in ${arrow}</button>
      </div>
      <div id="clerk-captcha"></div>
    </div>
    <div class="done" aria-live="polite">
      <svg class="tick" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M25 41l10 10 21-22"/></svg>
      <h2>You’re <em>signed in.</em></h2>
      <p>Return to AscelStack One to continue. You can close this tab.</p>
    </div>
    <ul class="trust">
      <li>${icon('<path d="M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1"/><circle cx="9" cy="7" r="3.5"/><path d="M17 8l2 2 4-4"/>')}Invite-only</li>
      <li>${icon('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>')}Device approval</li>
      <li>${icon('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')}Encrypted</li>
    </ul>
  </div>
</main>`, ['/desktop/authorize.js'], `<script defer crossorigin="anonymous" data-clerk-publishable-key="${key}" src="${src}/npm/@clerk/clerk-js@6/dist/clerk.browser.js"></script>
`);
}

export const browserScript = `(async () => {
  const $ = (s) => document.querySelector(s);
  const message = $('#message'), dot = $('#dot'), approve = $('#approve'), google = $('#google');
  const challenge = $('main').dataset.challenge;
  const home = window.location.origin + window.location.pathname + '?challenge=' + encodeURIComponent(challenge);
  const tried = 'ascel-sso-' + challenge;
  const set = (auth, step, tone, text) => {
    if (auth) document.body.dataset.auth = auth;
    if (step) document.body.dataset.step = step;
    if (tone) dot.dataset.tone = tone;
    if (text) message.textContent = text;
  };
  const showUser = (user) => {
    const email = user.primaryEmailAddress ? user.primaryEmailAddress.emailAddress : '';
    const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || email;
    $('#who-name').textContent = name;
    $('#who-email').textContent = email;
    const avatar = $('#avatar');
    if (user.hasImage && user.imageUrl) {
      const img = document.createElement('img');
      img.src = user.imageUrl; img.alt = ''; img.width = 42; img.height = 42;
      img.referrerPolicy = 'no-referrer';
      avatar.replaceWith(img);
    } else {
      avatar.textContent = (name || '?').trim().charAt(0).toUpperCase();
    }
  };
  set('loading', 'signin', 'pending');
  try {
    if (!window.Clerk) throw new Error('unavailable');
    await window.Clerk.load();
    const clerk = window.Clerk;
    const params = new URLSearchParams(window.location.search);

    if (!clerk.session && params.has('sso')) {
      const signIn = clerk.client && clerk.client.signIn;
      const verification = signIn && signIn.firstFactorVerification;
      if (signIn && signIn.status === 'complete' && signIn.createdSessionId) {
        await clerk.setActive({ session: signIn.createdSessionId });
      } else if (verification && verification.status === 'transferable') {
        set('out', 'error', 'bad', 'This Google account is not invited to AscelStack One.');
        history.replaceState(null, '', home);
        return;
      } else {
        await clerk.handleRedirectCallback({ signInForceRedirectUrl: home, signUpForceRedirectUrl: home },
          () => { window.location.replace(home); return new Promise(() => {}); }).catch(() => {});
      }
      history.replaceState(null, '', home);
    }

    if (!clerk.session) {
      const failed = sessionStorage.getItem(tried);
      sessionStorage.removeItem(tried);
      if (failed) set('out', 'error', 'bad', 'Sign-in did not finish. Use the Google account you were invited with.');
      else set('out', 'signin', 'warn', 'Sign in with your invited Google account.');
      google.addEventListener('click', async () => {
        google.disabled = true;
        set(null, null, 'pending', 'Opening Google…');
        try {
          sessionStorage.setItem(tried, '1');
          await clerk.client.signIn.authenticateWithRedirect({
            strategy: 'oauth_google',
            redirectUrl: home + '&sso=1',
            redirectUrlComplete: home + '&sso=1',
          });
        } catch {
          sessionStorage.removeItem(tried);
          google.disabled = false;
          set(null, 'error', 'bad', 'Google sign-in could not start. Try again.');
        }
      });
      return;
    }

    sessionStorage.removeItem(tried);
    showUser(clerk.user);
    set('in', 'confirm', 'ok', 'Signed in. Approve to finish signing in on your desktop.');
    $('#switch').addEventListener('click', async () => {
      set(null, null, 'pending', 'Signing out…');
      await clerk.signOut().catch(() => {});
      window.location.replace(home);
    });
    approve.addEventListener('click', async () => {
      approve.disabled = true;
      set(null, null, 'pending', 'Approving…');
      try {
        const token = await clerk.session.getToken({ skipCache: true });
        if (!token) throw new Error();
        const response = await fetch('/v1/desktop/authorize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ challengeId: challenge }),
        });
        if (!response.ok) {
          set(null, 'error', 'bad', response.status === 403
            ? 'This account or device is not eligible for access.'
            : response.status === 410 ? 'The request expired. Start again in the desktop app.'
            : response.status === 409 ? 'This request was already approved. Return to the desktop app.'
            : 'Could not approve sign-in. Try again.');
          approve.disabled = [403, 409, 410].includes(response.status);
          return;
        }
        set(null, 'done', 'ok', 'Sign-in approved. Return to AscelStack One to continue.');
      } catch {
        set(null, 'error', 'bad', 'Could not approve sign-in. Try again.');
        approve.disabled = false;
      }
    });
  } catch {
    set('out', 'error', 'bad', 'Secure sign-in could not load. Reload the page to try again.');
    google.disabled = true;
  }
})();`;

/** Live checks for the status page. Same-origin only; refreshes every 30 s while the tab is visible. */
export const statusScript = `(() => {
  const checks = {
    gateway: { path: '/health', ok: (s) => s === 200, label: (s) => s === 200 ? 'Operational' : 'Degraded' },
    content: { path: '/public/v1/site', ok: (s) => s === 200, label: (s) => s === 200 ? 'Operational' : 'Degraded' },
    workspace: { path: '/v1/r/customers', ok: (s) => s === 401 || s === 403, label: (s) => s === 401 || s === 403 ? 'Protected' : 'Degraded' },
  };
  const history = { gateway: [], content: [], workspace: [] };
  const overall = document.querySelector('#overall');
  const out = document.querySelector('#console');
  const checked = document.querySelector('#checked');
  const esc = (v) => String(v).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  let typing = 0;
  const type = (html) => {
    const run = ++typing;
    const plain = html.replace(/<[^>]+>/g, '');
    let shown = 0;
    const tick = () => {
      if (run !== typing) return;
      shown = Math.min(plain.length, shown + 3);
      let count = 0;
      const partial = html.replace(/(<[^>]+>)|([^<]+)/g, (m, tag, text) => {
        if (tag) return tag;
        const take = Math.max(0, Math.min(text.length, shown - count));
        count += text.length;
        return text.slice(0, take);
      });
      out.innerHTML = partial + ' <span class="caret"></span>';
      if (shown < plain.length) setTimeout(tick, 14);
    };
    tick();
  };
  const probe = async (key) => {
    const check = checks[key];
    const started = performance.now();
    let status = 0, body = null;
    try {
      const response = await fetch(check.path, { cache: 'no-store', credentials: 'omit' });
      status = response.status;
      body = await response.text();
    } catch { status = 0; }
    const ms = Math.max(1, Math.round(performance.now() - started));
    const ok = check.ok(status);
    const card = document.querySelector('[data-check="' + key + '"]');
    card.dataset.tone = ok ? 'ok' : 'bad';
    card.querySelector('.state span').textContent = status ? check.label(status) : 'Unreachable';
    card.querySelector('.metric b').innerHTML = ms + '<small>ms</small>';
    const list = history[key];
    list.push({ ms, ok });
    if (list.length > 16) list.shift();
    const peak = Math.max(120, ...list.map((p) => p.ms));
    const bars = card.querySelectorAll('.spark i');
    bars.forEach((bar, i) => {
      const point = list[i - (bars.length - list.length)];
      bar.style.setProperty('--h', point ? Math.max(8, (point.ms / peak) * 100) + '%' : '8%');
      if (point && !point.ok) bar.dataset.tone = 'bad'; else delete bar.dataset.tone;
    });
    return { key, ok, status, ms, body };
  };
  const run = async () => {
    const results = await Promise.all(Object.keys(checks).map(probe));
    const healthy = results.every((r) => r.ok);
    overall.dataset.tone = healthy ? 'ok' : 'bad';
    overall.querySelector('span').textContent = healthy ? 'All systems operational' : 'Some systems degraded';
    checked.textContent = 'Last checked ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const health = results[0];
    let pretty = health.body || '';
    try { pretty = JSON.stringify(JSON.parse(pretty), null, 2); } catch {}
    type('<span class="c">$</span> <span class="k">GET</span> /health\\n'
      + '<span class="' + (health.ok ? 's' : 'k') + '">HTTP ' + (health.status || 'ERR') + '</span> <span class="c">· ' + health.ms + ' ms · edge</span>\\n\\n'
      + esc(pretty || 'no response'));
  };
  run();
  setInterval(() => { if (!document.hidden) run(); }, 30000);
})();`;
