/* =====================================================================
   brosilomilo.id — style.css
   Tema: Light (default) & Dark via atribut data-theme pada <html>
   ===================================================================== */
:root{
  --bg:#FFFFFF; --surface:#F6F6F7; --surface-2:#EEEEF0; --border:#E4E4E7;
  --text:#2D2D2D; --muted:#666666;
  --accent:#BC5858; --accent-hover:#A94D4D; --on-accent:#FFFFFF; --accent-soft:rgba(188,88,88,.10);
  --ok:#3F7D58; --ok-soft:rgba(63,125,88,.12); --warn:#A87620; --warn-soft:rgba(168,118,32,.14);
  --shadow:0 1px 2px rgba(0,0,0,.04),0 6px 20px rgba(0,0,0,.05);
  --board-bg:#FFFFFF; --board-text:#2D2D2D; --board-line:#E4E4E7; --board-hand:#2F5D8A; --board-mark:#BC5858;
  --radius:16px;
}
[data-theme="dark"]{
  --bg:#141414; --surface:#222225; --surface-2:#2B2B2F; --border:#34343A;
  --text:#E4E4E7; --muted:#A1A1AA;
  --accent:#D16B6B; --accent-hover:#DC7C7C; --on-accent:#FFFFFF; --accent-soft:rgba(209,107,107,.15);
  --ok:#6DB88A; --ok-soft:rgba(109,184,138,.14); --warn:#D9A94E; --warn-soft:rgba(217,169,78,.15);
  --shadow:0 1px 2px rgba(0,0,0,.3),0 8px 24px rgba(0,0,0,.25);
  --board-bg:#1E2522; --board-text:#ECEFEA; --board-line:#33403A; --board-hand:#A9D6F5; --board-mark:#F0A5A5;
}
*{box-sizing:border-box;margin:0;padding:0}
[hidden]{display:none!important}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif;background:var(--bg);color:var(--text);line-height:1.6;transition:background .3s,color .3s;min-height:100vh}
button{font:inherit;color:inherit;cursor:pointer;border:none;background:none}
a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:8px}
.wrap{width:100%;max-width:1040px;margin:0 auto;padding:0 18px}
.narrow{max-width:760px}

/* ---------- Navbar ---------- */
.nav{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--border)}
.nav .wrap{display:flex;align-items:center;justify-content:space-between;height:60px}
/* Logo: ganti isi <a class="logo"> dengan <img src="logo.png" alt="brosilomilo.id"> kalau sudah punya file logo */
.logo{display:inline-flex;align-items:center;font-weight:800;font-size:1.15rem;letter-spacing:-.02em}
.logo span{color:var(--accent)}
.logo img{display:block;height:28px;width:auto}
.theme-btn{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--border);background:var(--surface);font-size:.85rem;font-weight:600;transition:background .2s,border-color .2s}
.theme-btn:hover{border-color:var(--accent)}
.theme-btn svg{width:16px;height:16px}

/* ---------- Buttons ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 20px;border-radius:12px;font-weight:700;font-size:.95rem;transition:transform .12s,background .2s,border-color .2s}
.btn:active{transform:scale(.98)}
.btn-primary{background:var(--accent);color:var(--on-accent)}
.btn-primary:hover{background:var(--accent-hover)}
.btn-ghost{border:1px solid var(--border);background:var(--surface)}
.btn-ghost:hover{border-color:var(--accent)}
.btn-sm{min-height:36px;padding:0 14px;font-size:.85rem;border-radius:10px}
.btn[disabled]{opacity:.45;cursor:not-allowed}

/* ---------- Hero ---------- */
.hero{padding:56px 0 36px;text-align:center}
.hero h1{font-size:clamp(1.9rem,6vw,3rem);line-height:1.15;letter-spacing:-.03em;font-weight:800;max-width:720px;margin:0 auto 14px}
.hero h1 em{font-style:normal;color:var(--accent)}
.hero p{color:var(--muted);max-width:540px;margin:0 auto 24px;font-size:1.02rem}
.hero-cta{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}

/* ---------- Sections & cards ---------- */
.section{padding:36px 0}
.section h2{font-size:1.4rem;letter-spacing:-.02em;margin-bottom:6px}
.section .sub{color:var(--muted);margin-bottom:22px;font-size:.95rem}
.grid{display:grid;gap:14px}
.grid-3{grid-template-columns:1fr}
@media(min-width:760px){.grid-3{grid-template-columns:repeat(3,1fr)}}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:20px;box-shadow:var(--shadow)}
.meta{display:flex;gap:8px;flex-wrap:wrap}
.chip{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;background:var(--bg);border:1px solid var(--border);font-size:.76rem;font-weight:600;color:var(--muted)}
.chip.ok{background:var(--ok-soft);border-color:transparent;color:var(--ok)}
.chip.bad{background:var(--accent-soft);border-color:transparent;color:var(--accent)}
.chip.warn{background:var(--warn-soft);border-color:transparent;color:var(--warn)}

/* Error / loading */
.loading{color:var(--muted);font-size:.92rem}
.err-box{border-color:var(--accent);background:var(--accent-soft);box-shadow:none}
.err-box h3{font-size:1.05rem;margin-bottom:6px;color:var(--accent)}
.err-box p{font-size:.92rem;margin-bottom:10px}
.err-box code{background:var(--bg);border:1px solid var(--border);padding:2px 7px;border-radius:6px;font-size:.82rem;word-break:break-all}
.err-box ul{margin:0 0 14px 18px;font-size:.9rem;display:grid;gap:4px}

/* Pricing */
.price{display:flex;flex-direction:column;gap:10px}
.price.featured{border-color:var(--accent);position:relative}
.price .tag{position:absolute;top:-11px;right:16px;background:var(--accent);color:var(--on-accent);font-size:.7rem;font-weight:700;padding:3px 10px;border-radius:999px}
.price h3{font-size:1rem;color:var(--muted);font-weight:600}
.price .amt{font-size:1.9rem;font-weight:800;letter-spacing:-.03em}
.price .amt small{font-size:.8rem;color:var(--muted);font-weight:500;letter-spacing:0}
.price ul{list-style:none;display:grid;gap:7px;font-size:.88rem;color:var(--muted);flex:1;margin-bottom:6px}
.price li::before{content:"✓";color:var(--accent);font-weight:800;margin-right:8px}
.note{margin-top:14px;font-size:.78rem;color:var(--muted);text-align:center}
.foot{padding:30px 0 44px;text-align:center;color:var(--muted);font-size:.82rem;border-top:1px solid var(--border);margin-top:20px}

/* ---------- Exam ---------- */
.exam-head{position:sticky;top:0;z-index:25;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--border)}
.exam-head .wrap{display:flex;align-items:center;justify-content:space-between;gap:10px;height:62px}
.eh-left{display:flex;align-items:center;gap:10px;min-width:0}
.eh-badge{background:var(--accent);color:var(--on-accent);font-weight:800;font-size:.8rem;padding:5px 11px;border-radius:9px;white-space:nowrap}
.eh-prog{font-weight:700;font-size:.9rem;white-space:nowrap}
.eh-prog span{color:var(--muted);font-weight:500}
.eh-right{display:flex;align-items:center;gap:8px}
.timer{display:inline-flex;align-items:center;gap:6px;padding:0 12px;height:38px;border-radius:10px;background:var(--surface);border:1px solid var(--border);font-weight:800;font-variant-numeric:tabular-nums;font-size:.95rem}
.timer.low{background:var(--accent-soft);border-color:var(--accent);color:var(--accent);animation:pulse 1s infinite}
@keyframes pulse{50%{opacity:.6}}
.progress{height:3px;background:var(--border)}
.progress i{display:block;height:100%;background:var(--accent);transition:width .3s}
.q-card{margin:22px 0 14px}
.q-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.q-text{font-size:1.05rem;font-weight:600;line-height:1.65;white-space:pre-line}
.opts{display:grid;gap:10px;margin:16px 0}
.opt{display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;padding:13px 14px;border-radius:14px;background:var(--surface);border:1.5px solid var(--border);transition:border-color .15s,background .15s,transform .1s}
.opt:hover{border-color:var(--accent)}
.opt:active{transform:scale(.99)}
.opt .k{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-weight:800;font-size:.85rem;background:var(--bg);border:1px solid var(--border);transition:all .15s}
.opt .t{padding-top:3px;font-size:.96rem}
.opt.sel{border-color:var(--accent);background:var(--accent-soft)}
.opt.sel .k{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.opt.correct{border-color:var(--ok);background:var(--ok-soft)}
.opt.correct .k{background:var(--ok);color:#fff;border-color:var(--ok)}
.opt.wrong{border-color:var(--accent);background:var(--accent-soft)}
.opt.wrong .k{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.opt .lbl{margin-left:auto;font-size:.7rem;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;background:var(--bg);color:var(--muted);align-self:center}
.opt.static{cursor:default}
.opt.static:hover{border-color:var(--border)}
.opt.static.correct:hover{border-color:var(--ok)}
.opt.static.wrong:hover{border-color:var(--accent)}
.actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding-bottom:40px}
.actions .grp{display:flex;gap:10px;flex-wrap:wrap}
.btn-doubt.on{background:var(--warn-soft);border-color:var(--warn);color:var(--warn)}

/* ---------- Sheets / modals ---------- */
.overlay{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;animation:fade .2s}
@media(min-width:640px){.overlay{align-items:center}}
@keyframes fade{from{opacity:0}to{opacity:1}}
.sheet{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:var(--bg);border:1px solid var(--border);border-radius:20px 20px 0 0;padding:22px;animation:up .25s ease}
@media(min-width:640px){.sheet{border-radius:20px}}
@keyframes up{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.sheet h3{font-size:1.1rem;margin-bottom:4px}
.sheet .sub{color:var(--muted);font-size:.88rem;margin-bottom:14px}
.sheet-actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
.nums{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:14px}
.num{height:44px;border-radius:11px;border:1.5px solid var(--border);background:var(--surface);font-weight:700;font-size:.92rem;transition:all .15s}
.num.done{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.num.doubt{background:var(--warn-soft);border-color:var(--warn);color:var(--warn)}
.num.cur{outline:2px solid var(--text);outline-offset:2px}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:.76rem;color:var(--muted);margin-bottom:14px}
.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px;border:1.5px solid var(--border)}
.legend i.a{background:var(--accent);border-color:var(--accent)}
.legend i.b{background:var(--warn-soft);border-color:var(--warn)}

/* Pilih subtes */
.subtes-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left;padding:13px 14px;border-radius:14px;background:var(--surface);border:1.5px solid var(--border);margin-bottom:10px;transition:border-color .15s,transform .1s}
.subtes-row:hover:not(:disabled){border-color:var(--accent)}
.subtes-row:active:not(:disabled){transform:scale(.99)}
.subtes-row .l{display:flex;align-items:center;gap:12px;min-width:0}
.subtes-row .kd{flex:none;min-width:46px;height:30px;padding:0 8px;border-radius:9px;display:grid;place-items:center;font-weight:800;font-size:.78rem;background:var(--accent-soft);color:var(--accent)}
.subtes-row .nm{font-weight:700;font-size:.93rem;line-height:1.3}
.subtes-row .mt{font-size:.78rem;color:var(--muted);white-space:nowrap;text-align:right}
.subtes-row.all{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.subtes-row.all .kd{background:rgba(255,255,255,.2);color:var(--on-accent)}
.subtes-row.all .mt{color:var(--on-accent);opacity:.9}
.subtes-row.all:hover:not(:disabled){background:var(--accent-hover);border-color:var(--accent-hover)}
.subtes-row:disabled{opacity:.6;cursor:not-allowed}
.subtes-sep{font-size:.75rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin:16px 0 10px}

/* ---------- Result ---------- */
.res-hero{text-align:center;padding:36px 0 10px}
.ring{--p:0;width:164px;height:164px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;background:conic-gradient(var(--accent) calc(var(--p)*1%),var(--surface-2) 0);transition:background .6s}
.ring div{width:132px;height:132px;border-radius:50%;background:var(--bg);display:grid;place-items:center;align-content:center}
.ring b{font-size:2.3rem;line-height:1;font-weight:800;letter-spacing:-.04em}
.ring small{color:var(--muted);font-size:.75rem;font-weight:600}
.res-hero h2{font-size:1.3rem}
.res-hero p{color:var(--muted);font-size:.92rem}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:22px 0}
.stat{text-align:center;padding:14px 8px}
.stat b{display:block;font-size:1.6rem;font-weight:800}
.stat span{font-size:.78rem;color:var(--muted);font-weight:600}
.stat.ok b{color:var(--ok)} .stat.bad b{color:var(--accent)}
.status{display:flex;gap:10px;align-items:flex-start;margin:0 0 16px;font-size:.92rem;border-left:4px solid var(--border)}
.status.ok{border-left-color:var(--ok);background:var(--ok-soft)}
.status.bad{border-left-color:var(--accent);background:var(--accent-soft)}
.status.warn{border-left-color:var(--warn);background:var(--warn-soft)}
.status b{display:block;margin-bottom:2px}
.sub-grid{display:grid;gap:12px}
@media(min-width:640px){.sub-grid{grid-template-columns:1fr 1fr}}
.sub-score{display:grid;gap:8px}
.sub-score .hd{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.sub-score .nm{font-weight:700;font-size:.92rem;line-height:1.3}
.sub-score .sc{font-size:1.7rem;font-weight:800;letter-spacing:-.03em;line-height:1.1}
.sub-score .sc small{font-size:.78rem;color:var(--muted);font-weight:600;letter-spacing:0}
.sub-score .ft{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.78rem;color:var(--muted)}
.note-card{font-size:.86rem;color:var(--muted);margin-top:14px;background:var(--bg);box-shadow:none}
.note-card b{color:var(--text)}
.topic{display:grid;gap:12px}
.topic-row .top{display:flex;justify-content:space-between;font-size:.88rem;font-weight:600;margin-bottom:6px;gap:10px}
.topic-row .top span{color:var(--muted);font-weight:500;white-space:nowrap}
.bar{height:8px;border-radius:999px;background:var(--surface-2);overflow:hidden}
.bar i{display:block;height:100%;background:var(--accent);border-radius:999px}
.h-sec{font-size:1.15rem;margin:28px 0 12px;letter-spacing:-.01em}
.review{margin-bottom:14px}
.review .q-text{font-size:.98rem;margin-bottom:4px}
.expl{margin:14px 0;padding:14px;border-radius:12px;background:var(--bg);border:1px dashed var(--border);font-size:.9rem}
.expl b{display:block;margin-bottom:4px;font-size:.8rem;color:var(--accent);text-transform:uppercase;letter-spacing:.04em}
.rev-actions{display:flex;gap:8px;flex-wrap:wrap}
.res-cta{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:26px 0 50px}

/* ---------- Papan Tulis AI ---------- */
.board-modal{width:100%;max-width:720px;max-height:92vh;display:flex;flex-direction:column;background:var(--board-bg);color:var(--board-text);border:1px solid var(--board-line);border-radius:20px 20px 0 0;overflow:hidden;animation:up .25s ease}
@media(min-width:640px){.board-modal{border-radius:20px}}
.board-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;border-bottom:1px solid var(--board-line)}
.board-bar b{font-size:.88rem}
.board-bar small{display:block;opacity:.6;font-size:.72rem;font-weight:500}
.board-bar .grp{display:flex;gap:6px}
.board-btn{height:32px;padding:0 12px;border-radius:9px;border:1px solid var(--board-line);font-size:.78rem;font-weight:700;color:var(--board-text);transition:border-color .15s}
.board-btn:hover{border-color:var(--board-mark)}
.board-body{padding:18px 18px 26px;overflow:auto;min-height:320px;background-image:linear-gradient(var(--board-line) 1px,transparent 1px);background-size:100% 34px;background-position:0 -1px}
.board-q{font-size:.85rem;opacity:.7;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--board-line);white-space:pre-line}
.step{opacity:0;transform:translateY(8px);transition:opacity .4s,transform .4s;margin-bottom:16px}
.step.in{opacity:1;transform:none}
.step .stag{display:inline-block;font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:2px 9px;border-radius:999px;border:1px solid var(--board-line);margin-bottom:6px;opacity:.9}
.step .stxt{font-size:.98rem;line-height:1.65;white-space:pre-line}
.step.rumus .stag{color:var(--board-mark);border-color:var(--board-mark)}
.step.rumus .stxt{font-weight:600;border-left:3px solid var(--board-mark);padding-left:12px}
.step.coretan .stxt{font-family:'Caveat',cursive;font-size:1.55rem;line-height:1.35;color:var(--board-hand)}
.step.kesimpulan .stag{background:var(--board-mark);color:#fff;border-color:var(--board-mark)}
.step.kesimpulan .stxt{font-weight:700}
.caret::after{content:"▍";margin-left:1px;opacity:.7;animation:blink .8s infinite}
@keyframes blink{50%{opacity:0}}

/* ---------- Toast ---------- */
#toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);background:var(--text);color:var(--bg);padding:11px 18px;border-radius:12px;font-size:.88rem;font-weight:600;opacity:0;pointer-events:none;transition:all .25s;z-index:80;max-width:90vw;text-align:center}
#toast.show{opacity:1;transform:translate(-50%,0)}

@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}

/* ---------- Hero baru + beranda ---------- */
.hero2{position:relative;overflow:hidden;padding:44px 0 28px}
.hero2-in{position:relative;display:grid;gap:30px;align-items:center}
@media(min-width:860px){.hero2-in{grid-template-columns:1.1fr .9fr}}
.hero2 h1{font-size:clamp(1.9rem,5.5vw,3rem);line-height:1.15;letter-spacing:-.03em;font-weight:800;margin-bottom:14px}
.hero2 h1 em{font-style:normal;color:var(--accent)}
.hero2 p{color:var(--muted);max-width:480px;margin-bottom:22px}
.sym{position:absolute;inset:0;pointer-events:none}
.sym i{position:absolute;left:var(--x);top:var(--y);font-style:normal;font-weight:800;font-size:var(--s,1.5rem);color:var(--accent);opacity:.15;animation:drift var(--d,10s) ease-in-out infinite alternate}
@keyframes drift{from{transform:translateY(0) rotate(-7deg)}to{transform:translateY(-24px) rotate(9deg)}}
.demo{position:relative;max-width:420px;width:100%;margin:0 auto;padding:18px}
.demo-top{display:flex;justify-content:space-between;gap:8px;margin-bottom:10px}
.tbar{height:6px;border-radius:99px;background:var(--surface-2);overflow:hidden;margin-bottom:14px}
.tbar i{display:block;height:100%;background:var(--accent);animation:tdown 9s linear infinite}
@keyframes tdown{from{width:100%}to{width:58%}}
.demo-q{font-weight:700;margin-bottom:12px!important;max-width:none!important;color:var(--text)!important}
.dopt{position:relative;display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--border);border-radius:12px;background:var(--bg);margin-bottom:8px;font-weight:600;font-size:.95rem}
.dopt b{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:var(--surface-2);font-size:.8rem}
.dopt.c{animation:pickc 9s infinite}
@keyframes pickc{0%,38%{background:var(--bg);border-color:var(--border);color:var(--text)}42%,100%{background:var(--ok-soft);border-color:var(--ok);color:var(--ok)}}
.cur{position:absolute;right:16px;top:55%;color:var(--text);animation:curmove 9s infinite}
@keyframes curmove{0%{transform:translate(70px,-90px);opacity:0}8%{opacity:1}34%{transform:translate(0,0) scale(1)}38%{transform:translate(0,0) scale(.78)}42%{transform:translate(0,0) scale(1)}60%{opacity:1}72%,100%{transform:translate(0,0);opacity:0}}
.demo-score{margin-top:12px;padding:9px 12px;border-radius:12px;background:var(--ok-soft);color:var(--ok);font-weight:700;font-size:.88rem;text-align:center;animation:pop 9s infinite}
@keyframes pop{0%,44%{opacity:0;transform:translateY(8px) scale(.94)}50%,88%{opacity:1;transform:none}96%,100%{opacity:0;transform:translateY(-4px)}}
.feat h3{font-size:1.05rem;margin-bottom:6px;letter-spacing:-.01em}
.feat p{color:var(--muted);font-size:.9rem}
@media(prefers-reduced-motion:reduce){.dopt.c{background:var(--ok-soft);border-color:var(--ok);color:var(--ok)}.demo-score{opacity:1}.cur{display:none}}

/* ---------- Gambar soal, lanjut try out, riwayat ---------- */
.q-img{display:block;max-width:100%;max-height:340px;margin:12px auto;border-radius:10px;background:#fff}
.resume{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:16px;border-color:var(--accent)}
.resume span{display:block;font-size:.85rem;color:var(--muted)}
.resume .grp{display:flex;gap:8px}
.hist-row{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--border);font-size:.9rem}
.hist-row small{color:var(--muted);font-weight:600}
#riwayatBox .card .btn{margin-top:12px}

/* ---------- Navbar menu (daftar, premium, tryout, latihan, panduan, paket) ---------- */
.nav .wrap{gap:14px}
.menu{margin-left:auto}
.menu>ul{list-style:none;display:flex;align-items:center;gap:2px;margin:0;padding:0}
.menu a,.dd-btn{display:inline-flex;align-items:center;gap:5px;height:38px;padding:0 12px;border-radius:10px;font-size:.88rem;font-weight:600;color:var(--text);white-space:nowrap;background:none;border:0;cursor:pointer;font-family:inherit}
.menu a:hover,.dd-btn:hover{background:var(--surface-2)}
.menu a[aria-current=page],.dd.on>.dd-btn{color:var(--accent)}
.dd{position:relative}
.dd-btn svg{width:12px;height:12px;transition:transform .15s}
.dd.open .dd-btn svg{transform:rotate(180deg)}
.dd-menu{display:none;position:absolute;left:0;top:calc(100% + 6px);min-width:160px;list-style:none;margin:0;padding:6px;background:var(--bg);border:1px solid var(--border);border-radius:14px;box-shadow:var(--shadow)}
.dd.open .dd-menu{display:block}
.dd-menu a{display:flex;width:100%}
.nav-r{display:flex;align-items:center;gap:8px}
.burger{display:none;place-items:center;width:38px;height:38px;border:1px solid var(--border);border-radius:999px;background:var(--surface);color:var(--text);cursor:pointer}
@media(max-width:860px){
  .burger{display:inline-grid}
  .nav-r{margin-left:auto}
  .menu{display:none;position:absolute;left:0;right:0;top:100%;margin:0;background:var(--bg);border-bottom:1px solid var(--border);padding:8px 18px 14px;max-height:calc(100vh - 60px);overflow:auto}
  .nav.open .menu{display:block}
  .menu>ul{flex-direction:column;align-items:stretch;gap:0}
  .menu a,.dd-btn{width:100%;justify-content:space-between;height:44px}
  .dd-menu{position:static;display:none;box-shadow:none;border:0;padding:0 0 4px 14px;background:transparent}
  .dd.open .dd-menu{display:block}
}

/* ---------- Halaman (router) ---------- */
.page{padding:30px 0 10px;min-height:62vh}
.page h1{font-size:clamp(1.6rem,4.5vw,2.2rem);letter-spacing:-.03em;font-weight:800;margin-bottom:8px}
.page .h1-sub{display:block;font-size:.9rem;font-weight:600;color:var(--muted);letter-spacing:0;margin-top:4px}
.page .lead{color:var(--muted);margin-bottom:24px;max-width:640px}
.crumb{font-size:.82rem;color:var(--muted);margin-bottom:12px}
.crumb a{color:var(--accent);font-weight:600}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}
.chips a.chip:hover{border-color:var(--accent)}
.empty{min-height:46vh;display:grid;place-items:center;text-align:center;color:var(--muted);padding:20px}
.empty b{display:block;font-size:1.2rem;color:var(--text);margin-bottom:6px}
.to-card{display:flex;flex-direction:column;gap:10px}
.to-top{display:flex;gap:6px;flex-wrap:wrap}
.to-card h3{font-size:1.1rem;line-height:1.3;letter-spacing:-.01em}
.to-card p{color:var(--muted);font-size:.86rem;flex:1}
.to-card .meta{display:flex;flex-wrap:wrap;gap:6px}
.pick-grid{display:grid;gap:12px;grid-template-columns:1fr}
@media(min-width:640px){.pick-grid{grid-template-columns:1fr 1fr}}
.pick-grid .subtes-row,.page>.wrap>.subtes-row{margin-bottom:0}
.page a.jalur-card{text-decoration:none;color:inherit}
.card.guide{margin-bottom:14px}
.card.guide h2{font-size:1.05rem;margin-bottom:10px}
.card.guide ul{margin:0 0 0 18px;display:grid;gap:6px;font-size:.92rem;color:var(--muted)}
.card.guide li b{color:var(--text)}
.form-card{max-width:440px;margin:0 auto}
.fld{display:grid;gap:5px;font-size:.82rem;font-weight:600;color:var(--muted);margin-bottom:12px}
.fld input{width:100%;font:inherit;font-size:.92rem;color:var(--text);background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:9px 12px;min-height:44px}
.fld input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}

/* ---------- Kartu jalur & etalase: polos, logo merah penuh; mode gelap memakai gaya yang sama (warna tema biasa) ---------- */
.ic{width:1.15em;height:1.15em;flex:none}
.chip .ic,.chip svg{width:13px;height:13px}
.btn .ic{width:16px;height:16px}
.timer .ic{vertical-align:-.17em}
.jalur-card,.to-card{display:flex;flex-direction:column;gap:14px;padding:22px;transition:transform .2s,border-color .2s,box-shadow .2s}
.jalur-card:hover,.to-card:hover{transform:translateY(-3px);border-color:var(--accent)}
.jalur-top{display:flex;align-items:center;gap:14px}
.jalur-ico{flex:none;width:50px;height:50px;border-radius:14px;display:grid;place-items:center;background:var(--accent);color:#fff}
.jalur-ico .ic{width:26px;height:26px}
.jalur-card h3{font-size:1.3rem;letter-spacing:-.02em;line-height:1.2}
.jalur-card .jd{font-size:.8rem;color:var(--muted);font-weight:600;margin-top:2px}
.jalur-card p{color:var(--muted);font-size:.9rem;flex:1}
.jstats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.jstats.two{grid-template-columns:repeat(2,1fr)}
.js{display:grid;justify-items:start;gap:1px;padding:10px 12px;border-radius:12px;background:var(--bg);border:1px solid var(--border)}
.js .ic{color:var(--accent);margin-bottom:4px;width:18px;height:18px}
.js b{font-size:1.05rem;font-weight:800;letter-spacing:-.01em;line-height:1.2}
.js span{font-size:.72rem;color:var(--muted);font-weight:600}
.to-top .chip{gap:6px}

/* ---------- Paket Membership: border, label Terbaik, kilap & kilau ---------- */
.price.best{--shine:rgba(188,88,88,.13);box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 35%,transparent),0 10px 28px color-mix(in srgb,var(--accent) 14%,transparent)}
[data-theme="dark"] .price.best{--shine:rgba(255,255,255,.11)}
.price.best::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(110deg,transparent 38%,var(--shine) 50%,transparent 62%);background-size:260% 100%;background-position:150% 0;animation:shine 4.5s ease-in-out infinite}
@keyframes shine{0%{background-position:150% 0}55%,100%{background-position:-50% 0}}
.spark{position:absolute;color:var(--accent);pointer-events:none;animation:twinkle 2.6s ease-in-out infinite}
.spark svg{display:block;width:100%;height:100%}
.spark.s1{top:62px;right:22px;width:16px;height:16px}
.spark.s2{top:104px;right:46px;width:10px;height:10px;animation-delay:.9s}
.spark.s3{top:40px;right:70px;width:8px;height:8px;animation-delay:1.7s}
@keyframes twinkle{0%,100%{opacity:.2;transform:scale(.55) rotate(0)}50%{opacity:1;transform:scale(1) rotate(25deg)}}

/* ---------- Kode promo (gaya tiket) ---------- */
.promo-box{max-width:560px;margin:30px auto 0}
.ticket{display:flex;align-items:stretch;min-height:56px}
.tk-l{position:relative;z-index:1;flex:none;display:flex;align-items:center;gap:8px;padding:0 16px 0 18px;background:var(--accent);color:#fff;font-weight:800;font-size:.95rem;letter-spacing:.02em;border-radius:16px 0 0 16px;border-right:2px dashed rgba(255,255,255,.55)}
.tk-l svg{width:22px;height:22px}
.tk-l::before,.tk-l::after{content:"";position:absolute;right:-9px;width:16px;height:16px;border-radius:50%;background:var(--bg)}
.tk-l::before{top:-8px}
.tk-l::after{bottom:-8px}
.tk-r{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:0 10px 0 18px;background:var(--accent-soft);border:2px dashed var(--accent);border-left:0;border-radius:0 16px 16px 0}
.promo-in{flex:1;min-width:0;font:inherit;font-size:1rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--accent);background:none;border:0;padding:0;min-height:48px}
.promo-in::placeholder{text-transform:none;letter-spacing:0;font-weight:700;color:var(--accent);opacity:.7}
.promo-in:focus{outline:none}
.ticket:focus-within .tk-r{box-shadow:0 0 0 3px var(--accent-soft)}
.tk-btn{flex:none;height:36px;padding:0 16px;border-radius:10px;background:var(--accent);color:#fff;font-weight:700;font-size:.88rem}
.tk-btn:hover{background:var(--accent-hover)}
.tk-clear{flex:none;height:36px;padding:0 6px;color:var(--accent);font-weight:700;font-size:.82rem;text-decoration:underline}
@media(max-width:420px){.tk-l span{display:none}.tk-l{padding:0 14px}}
.promo-msg{font-size:.86rem;margin-top:10px;min-height:1.3em;text-align:center;color:var(--muted)}
.promo-msg.ok{color:var(--ok)}
.promo-msg.bad{color:var(--accent)}
.amt-old{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:.9rem;margin-bottom:-4px}
.amt-old s{text-decoration-thickness:1.5px}

/* ---------- Tanya AI di Papan Tulis ---------- */
.ask{border-top:1px solid var(--board-line);padding:10px 14px 14px}
.ask-out{white-space:pre-wrap;font-size:.9rem;line-height:1.6;max-height:30vh;overflow:auto;margin-bottom:8px}
.ask-out:empty{display:none}
.ask-row{display:flex;gap:8px}
.ask-row input{flex:1;min-width:0;height:36px;border-radius:9px;border:1px solid var(--board-line);background:transparent;color:var(--board-text);padding:0 12px;font:inherit;font-size:.88rem}
.ask-row input:focus{outline:none;border-color:var(--board-mark)}
.ask-row .board-btn:disabled{opacity:.5;cursor:wait}

/* Jawaban Tanya AI di papan tulis (coretan + sketsa) */
.ask-board{margin-top:22px;padding-top:14px;border-top:2px dashed var(--board-line)}
.step.gambar .stag{color:var(--board-mark);border-color:var(--board-mark)}
.step.gambar .stxt{font-family:'Caveat',cursive;font-size:1.35rem;line-height:1.3;color:var(--board-hand)}
.gsvg{display:block;width:100%;max-width:440px;height:auto;margin-top:8px;color:var(--board-hand);overflow:visible}
.gsvg line,.gsvg path,.gsvg rect,.gsvg circle,.gsvg polygon{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.gsvg .dot{fill:currentColor}
.gsvg text{fill:currentColor;stroke:none;font-family:'Caveat',cursive;font-size:18px}
.gsvg .sh{opacity:0;animation:gin .5s ease forwards}
@keyframes gin{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.gsvg .sh{animation:none;opacity:1}}

/* ===== Upgrade: sketsa coretan, suara, maskot ===== */
.board-body{flex:1 1 auto;min-height:240px}
.sketch-box{margin:6px 0 18px}
.sketch-box .stag{display:inline-block;font-size:.68rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:2px 9px;border-radius:999px;border:1px solid var(--board-mark);color:var(--board-mark);margin-bottom:6px}
.sketch{display:block;width:100%;max-width:580px;height:auto;overflow:visible}
.sk.stroke{fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.sk.txt{fill:currentColor;stroke:none;font-family:'Caveat',cursive;font-size:27px;font-weight:600;text-anchor:middle}
.sk.lbl{font-size:23px;opacity:.95}
.sk.w-ink{color:var(--board-hand)}
.sk.w-merah{color:var(--board-mark)}
.sk.w-hijau{color:#2E8B57}
.sk.w-biru{color:#2A6FCF}
.sk.w-kuning{color:#B98300}
[data-theme="dark"] .sk.w-hijau{color:#6FD39B}
[data-theme="dark"] .sk.w-biru{color:#8CC4FF}
[data-theme="dark"] .sk.w-kuning{color:#F6D55C}

/* strip suara + maskot */
.voice-bar{display:flex;align-items:center;gap:12px;padding:6px 14px;border-top:1px solid var(--board-line)}
.mascot-box{flex:0 0 auto;width:84px;height:98px;padding:0;border:0;background:none;cursor:pointer;border-radius:18px;-webkit-tap-highlight-color:transparent}
.mascot-box:focus-visible{outline:2px solid var(--board-mark);outline-offset:2px}
.mascot{display:block;width:100%;height:100%;overflow:visible;--m:0}
.voice-info{display:flex;flex-direction:column;gap:6px;min-width:0}
.voice-btns{display:flex;gap:6px;flex-wrap:wrap}
.voice-btns .board-btn:disabled{opacity:.45;cursor:default}
.vchip{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;font-size:.72rem;font-weight:800;letter-spacing:.03em;padding:3px 10px;border-radius:999px;border:1px solid var(--board-line)}
.vchip .vdot{width:8px;height:8px;border-radius:50%;background:#8a8f8c}
.vchip[data-s="speaking"] .vdot{background:#2E8B57;animation:vpulse .8s infinite}
.vchip[data-s="listening"] .vdot{background:#D64545;animation:vpulse .8s infinite}
.vchip[data-s="thinking"] .vdot{background:#E0A800;animation:vpulse 1.1s infinite}
.vchip[data-s="muted"],.vchip[data-s="nosupport"]{opacity:.7}
@keyframes vpulse{50%{transform:scale(1.5);opacity:.5}}
#micBtn[aria-pressed="true"]{background:#D64545;border-color:#D64545;color:#fff}
.ask-row .board-btn{flex:0 0 auto}

/* maskot */
.mascot .m-shadow{fill:rgba(0,0,0,.14)}
.mascot .m-face{fill:#FFD9B3;stroke:#3b2f2f;stroke-width:2.5}
.mascot .m-hair{fill:#5b3a29;stroke:#3b2f2f;stroke-width:2}
.mascot .m-torso{fill:#7FB2E5;stroke:#3b2f2f;stroke-width:2.5}
.mascot .m-arm-l path,.mascot .m-arm-r path{fill:none;stroke:#FFD9B3;stroke-width:7;stroke-linecap:round}
.mascot .m-chalk{fill:#fff;stroke:#3b2f2f;stroke-width:1.5}
.mascot .m-eyes ellipse{fill:#2d2d2d}
.mascot .m-cheek{fill:#F4A0A0;opacity:.55}
.mascot .m-smile{fill:none;stroke:#8a2f3a;stroke-width:3;stroke-linecap:round}
.mascot .m-mouth{fill:#8a2f3a;opacity:0;transform-box:fill-box;transform-origin:center;transform:scaleY(calc(.15 + var(--m,0) * .95))}
.mascot[data-state="speaking"] .m-smile{opacity:0}
.mascot[data-state="speaking"] .m-mouth{opacity:1}
.mascot .m-ring{opacity:0}
.mascot .m-ring circle{fill:none;stroke:#D64545;stroke-width:3}
.mascot[data-state="listening"] .m-ring{opacity:1;animation:mring 1.1s ease-out infinite;transform-origin:60px 56px}
.mascot .m-dots{opacity:0}
.mascot .m-dots circle{fill:var(--board-mark)}
.mascot[data-state="thinking"] .m-dots{opacity:1}
.mascot[data-state="thinking"] .m-dots circle:nth-child(1){animation:mdot 1s .0s infinite}
.mascot[data-state="thinking"] .m-dots circle:nth-child(2){animation:mdot 1s .2s infinite}
.mascot[data-state="thinking"] .m-dots circle:nth-child(3){animation:mdot 1s .4s infinite}
.mascot .m-body{animation:mbob 3.4s ease-in-out infinite}
.mascot .m-eyes{animation:mblink 4.6s infinite;transform-box:fill-box;transform-origin:center}
.mascot[data-state="speaking"] .m-body{animation:msway .9s ease-in-out infinite;transform-origin:60px 128px}
.mascot[data-state="speaking"] .m-arm-r{animation:mwave .7s ease-in-out infinite;transform-origin:86px 96px}
.mascot[data-state="thinking"] .m-head{transform:rotate(-6deg);transform-origin:60px 86px}
@keyframes mbob{50%{transform:translateY(-2px)}}
@keyframes msway{0%,100%{transform:rotate(-1.8deg)}50%{transform:rotate(1.8deg)}}
@keyframes mwave{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(10deg)}}
@keyframes mblink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes mdot{50%{transform:translateY(-4px);opacity:.4}}
@keyframes mring{0%{transform:scale(.9);opacity:.9}100%{transform:scale(1.15);opacity:0}}
@media (prefers-reduced-motion:reduce){
  .mascot .m-body,.mascot .m-eyes,.mascot[data-state="speaking"] .m-body,.mascot[data-state="speaking"] .m-arm-r,.mascot[data-state="listening"] .m-ring,.mascot[data-state="thinking"] .m-dots circle{animation:none}
  .vchip .vdot{animation:none!important}
  .sketch .sk{transition:none!important}
}
@media (max-width:480px){.mascot-box{width:66px;height:77px}.voice-btns .board-btn{padding:0 9px;font-size:.72rem}}

/* ===== maskot berekspresi: emosi (data-emosi), gerak (data-gerak), efek ===== */
.mascot{--lx:0;--ly:0}
.mascot .m-look{transform:translate(calc(var(--lx,0) * 1px),calc(var(--ly,0) * 1px));transition:transform .12s linear}
.mascot .m-eyes ellipse{transform-box:fill-box;transform-origin:center;transition:transform .25s}
.mascot .m-eyes,.mascot .m-cheek,.mascot .m-smile{transition:opacity .2s}
.mascot .m-face{transition:fill .35s}
.mascot .m-head{transition:transform .3s}
/* lapisan alternatif tersembunyi sampai emosinya aktif */
.mascot .m-eyes-up,.mascot .m-eyes-sleep,.mascot .m-mouth-sad,.mascot .m-mouth-open,.mascot .m-mouth-flat,.mascot .m-mouth-zig,.mascot .m-mouth-o,.mascot .m-fx{opacity:0;transition:opacity .2s}
.mascot .m-eyes-up path,.mascot .m-eyes-sleep path{fill:none;stroke:#2d2d2d;stroke-width:3;stroke-linecap:round}
.mascot .m-brow{fill:none;stroke:#3b2f2f;stroke-width:3;stroke-linecap:round;transform-box:fill-box;transform-origin:center;transition:transform .25s}
.mascot .m-mouth-sad,.mascot .m-mouth-flat,.mascot .m-mouth-zig{fill:none;stroke:#8a2f3a;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.mascot .m-mouth-open{fill:#8a2f3a;stroke:#8a2f3a;stroke-width:2;stroke-linejoin:round}
.mascot .m-mouth-o{fill:#8a2f3a}
.mascot text{font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-weight:800;font-size:19px;text-anchor:middle}
.mascot .fx-tears path{fill:#6FB7F2;stroke:#3b82c4;stroke-width:1}
.mascot .fx-vein path{fill:none;stroke:#D64545;stroke-width:2.6;stroke-linecap:round;transform-box:fill-box;transform-origin:center}
.mascot .fx-sweat path{fill:#9ED0F7;stroke:#3b82c4;stroke-width:1}
.mascot .fx-spark path{fill:#F6C945;stroke:#C99A12;stroke-width:.8;transform-box:fill-box;transform-origin:center}
.mascot .fx-q{fill:var(--board-mark)}
.mascot .fx-ex{fill:#D64545}
.mascot .fx-zzz{fill:var(--board-hand);font-size:13px}

/* smile bawaan disembunyikan bila emosi memakai mulut lain; saat bicara hanya mulut animasi */
.mascot:is([data-emosi="senang"],[data-emosi="semangat"],[data-emosi="sedih"],[data-emosi="kesal"],[data-emosi="marah"],[data-emosi="kaget"],[data-emosi="bingung"],[data-emosi="ngantuk"]) .m-smile{opacity:0}
.mascot:is([data-emosi="senang"],[data-emosi="bangga"],[data-emosi="malu"]) .m-eyes{opacity:0}
.mascot:is([data-emosi="senang"],[data-emosi="bangga"],[data-emosi="malu"]) .m-eyes-up{opacity:1}
.mascot[data-emosi="ngantuk"] .m-eyes{opacity:0}
.mascot[data-emosi="ngantuk"] .m-eyes-sleep{opacity:1}

.mascot[data-emosi="senang"] .m-mouth-open,.mascot[data-emosi="semangat"] .m-mouth-open{opacity:1}
.mascot[data-emosi="sedih"] .m-mouth-sad{opacity:1}
.mascot:is([data-emosi="kesal"],[data-emosi="bingung"],[data-emosi="ngantuk"]) .m-mouth-flat{opacity:1}
.mascot[data-emosi="marah"] .m-mouth-zig{opacity:1}
.mascot[data-emosi="kaget"] .m-mouth-o{opacity:1}
.mascot[data-state="speaking"] :is(.m-smile,.m-mouth-sad,.m-mouth-open,.m-mouth-flat,.m-mouth-zig,.m-mouth-o){opacity:0!important}

/* mata & alis */
.mascot[data-emosi="semangat"] .m-eyes ellipse{transform:scale(1.15)}
.mascot[data-emosi="kaget"] .m-eyes ellipse{transform:scale(1.4)}
.mascot:is([data-emosi="kesal"],[data-emosi="marah"]) .m-eyes ellipse{transform:scaleY(.72)}
.mascot[data-emosi="sedih"] .m-eyes ellipse{transform:scaleY(.9)}
.mascot[data-emosi="sedih"] .m-brow-l{transform:translateY(1px) rotate(-17deg)}
.mascot[data-emosi="sedih"] .m-brow-r{transform:translateY(1px) rotate(17deg)}
.mascot[data-emosi="kesal"] .m-brow-l{transform:translateY(2px) rotate(14deg)}
.mascot[data-emosi="kesal"] .m-brow-r{transform:translateY(2px) rotate(-14deg)}
.mascot[data-emosi="marah"] .m-brow-l{transform:translateY(3px) rotate(26deg)}
.mascot[data-emosi="marah"] .m-brow-r{transform:translateY(3px) rotate(-26deg)}
.mascot[data-emosi="kaget"] .m-brow{transform:translateY(-5px)}
.mascot:is([data-emosi="semangat"],[data-emosi="bangga"],[data-emosi="senang"]) .m-brow{transform:translateY(-2px)}
.mascot[data-emosi="bingung"] .m-brow-l{transform:translateY(-4px) rotate(-6deg)}
.mascot[data-emosi="bingung"] .m-brow-r{transform:translateY(1px) rotate(10deg)}
.mascot[data-emosi="malu"] .m-brow-l{transform:rotate(-10deg)}
.mascot[data-emosi="malu"] .m-brow-r{transform:rotate(10deg)}

/* wajah & pipi */
.mascot[data-emosi="kesal"] .m-face{fill:#FFC7A6}
.mascot[data-emosi="marah"] .m-face{fill:#F59A82}
.mascot[data-emosi="sedih"] .m-face{fill:#F6D3BC}
.mascot[data-emosi="malu"] .m-cheek{opacity:1}
.mascot:is([data-emosi="senang"],[data-emosi="semangat"],[data-emosi="bangga"]) .m-cheek{opacity:.8}
.mascot:is([data-emosi="kesal"],[data-emosi="marah"],[data-emosi="sedih"]) .m-cheek{opacity:0}

/* postur kepala */
.mascot[data-emosi="sedih"] .m-head{transform:translateY(4px) rotate(-3deg);transform-origin:60px 86px}
.mascot[data-emosi="bingung"] .m-head{transform:rotate(8deg);transform-origin:60px 86px}
.mascot[data-emosi="bangga"] .m-head{transform:translateY(-2px) rotate(-3deg);transform-origin:60px 86px}
.mascot[data-emosi="malu"] .m-head{transform:rotate(-7deg);transform-origin:60px 86px}
.mascot[data-emosi="ngantuk"] .m-head{transform:translateY(5px) rotate(7deg);transform-origin:60px 86px}
.mascot[data-state="listening"] .m-head{transform:translateY(3px) rotate(4deg);transform-origin:60px 86px}
.mascot[data-emosi="marah"] .m-head{animation:mgetar .11s linear infinite}

/* efek */
.mascot[data-emosi="sedih"] .fx-tears,.mascot:is([data-emosi="kesal"],[data-emosi="marah"]) .fx-vein,
.mascot:is([data-emosi="bingung"],[data-emosi="malu"]) .fx-sweat,
.mascot:is([data-emosi="senang"],[data-emosi="semangat"],[data-emosi="bangga"]) .fx-spark,
.mascot[data-emosi="bingung"] .fx-q,.mascot[data-emosi="kaget"] .fx-ex,.mascot[data-emosi="ngantuk"] .fx-zzz{opacity:1}
.mascot[data-emosi="sedih"] .fx-tears path{animation:mtear 1.5s ease-in infinite}
.mascot[data-emosi="sedih"] .fx-tears path:nth-child(2){animation-delay:.6s}
.mascot:is([data-emosi="kesal"],[data-emosi="marah"]) .fx-vein path{animation:mvein .5s ease-in-out infinite alternate}
.mascot .fx-spark path{animation:mkilau 1.1s ease-in-out infinite}
.mascot .fx-spark path:nth-child(2){animation-delay:.5s}
.mascot[data-emosi="ngantuk"] .fx-zzz{animation:mzzz 2.4s ease-in-out infinite}
.mascot[data-emosi="ngantuk"] .m-body{animation-duration:6s}
.mascot:is([data-emosi="senang"],[data-emosi="semangat"]) .m-body{animation-duration:1.4s}

/* gerak (dipicu lewat data-gerak, otomatis lepas) */
.mascot[data-gerak="melambai"] .m-arm-r{animation:mwave .45s ease-in-out 5;transform-origin:86px 96px}
.mascot[data-gerak="mengangguk"] .m-head{animation:mangguk .5s ease-in-out 3;transform-origin:60px 86px}
.mascot[data-gerak="menggeleng"] .m-head{animation:mgeleng .4s ease-in-out 3;transform-origin:60px 86px}
.mascot[data-gerak="melompat"] .m-hop{animation:mlompat .5s ease-out 2}
.mascot[data-gerak="melompat"] .m-shadow{animation:mbayang .5s ease-out 2;transform-box:fill-box;transform-origin:center}
.mascot[data-gerak="menunjuk"] .m-arm-r{animation:mtunjuk .8s ease-in-out 3;transform-origin:86px 96px}
@keyframes mangguk{0%,100%{transform:translateY(0)}35%{transform:translateY(4px) rotate(3deg)}65%{transform:translateY(-1px)}}
@keyframes mgeleng{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}
@keyframes mlompat{0%,100%{transform:translateY(0)}45%{transform:translateY(-15px)}}
@keyframes mbayang{45%{transform:scale(.7);opacity:.5}}
@keyframes mtunjuk{0%,100%{transform:rotate(-20deg)}50%{transform:rotate(-34deg)}}
@keyframes mgetar{0%,100%{transform:translateX(0)}25%{transform:translateX(-1.4px)}75%{transform:translateX(1.4px)}}
@keyframes mtear{0%{transform:translateY(-3px);opacity:0}25%{opacity:1}100%{transform:translateY(11px);opacity:0}}
@keyframes mvein{from{transform:scale(.9)}to{transform:scale(1.25)}}
@keyframes mkilau{0%,100%{transform:scale(.7);opacity:.6}50%{transform:scale(1.15);opacity:1}}
@keyframes mzzz{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-5px);opacity:1}}

/* gelembung ucapan maskot */
.m-bubble{position:relative;align-self:flex-start;max-width:min(100%,280px);font-size:.8rem;font-weight:700;line-height:1.35;padding:6px 11px;border-radius:12px;border:1.5px solid var(--board-line);background:var(--board-bg);color:var(--board-text);box-shadow:0 2px 6px rgba(0,0,0,.08);animation:mpop .2s ease-out}
.m-bubble[hidden]{display:none}
.m-bubble::before{content:"";position:absolute;left:-6px;top:10px;width:10px;height:10px;background:var(--board-bg);border-left:1.5px solid var(--board-line);border-bottom:1.5px solid var(--board-line);transform:rotate(45deg)}
@keyframes mpop{from{transform:scale(.85);opacity:0}}
@media (prefers-reduced-motion:reduce){
  .mascot .m-head,.mascot .m-hop,.mascot .m-shadow,.mascot .m-arm-r,.mascot .fx-tears path,.mascot .fx-vein path,.mascot .fx-spark path,.mascot .fx-zzz,.m-bubble{animation:none!important}
  .mascot .m-look{transition:none}
}

/* ---------- Tombol "Tanya Bromilo?" di Papan Tulis ---------- */
.btn-milo{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 18px;border-radius:999px;background:var(--accent);color:var(--on-accent);font-weight:800;font-size:.9rem;box-shadow:0 4px 14px rgba(188,88,88,.35);transition:transform .15s,background .15s}
.btn-milo:hover{background:var(--accent-hover);transform:translateY(-1px)}
.voice-info{justify-content:center}

/* ---------- Ngobrol sama Milo.ai ---------- */
.nav-milo{font-weight:800;color:var(--accent)}
.milo-page{position:relative;--milo-res:118px;padding:10px 0 12px}
.milo-wrap{max-width:1680px;margin:0 auto;padding:0 14px}
.milo-top{display:flex;align-items:center;gap:14px;margin-bottom:8px;flex-wrap:wrap}
.milo-top h1{font-size:1.1rem;font-weight:800}
.milo-back{font-size:.82rem;font-weight:700;padding:6px 12px;border-radius:999px;border:1px solid var(--border);background:var(--surface)}
.milo-back:hover{border-color:var(--accent)}
.milo-frame{position:relative;flex:1 1 0;min-width:0;max-width:max(420px,calc((100vh - var(--milo-res,118px)) * 5 / 3))}
.milo-stage{position:relative;aspect-ratio:5/3;background:var(--board-bg);color:var(--board-text);border:1px solid var(--board-line);border-radius:20px;overflow:hidden;background-image:linear-gradient(var(--board-line) 1px,transparent 1px);background-size:100% 8.34%;background-position:0 -1px}
.milo-board{position:absolute;inset:0;overflow:hidden}
.milo-board .papan{display:block;width:100%;height:100%}
.milo-q{position:absolute;left:14px;top:10px;right:14px;z-index:1;font-size:.78rem;font-weight:700;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.milo-start{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-weight:800;font-size:1.1rem;background:color-mix(in srgb,var(--board-bg) 86%,transparent);cursor:pointer;z-index:3}
.milo-board .sk.txt{font-weight:600}
.milo-mascot{position:absolute;right:14px;bottom:8px;display:flex;align-items:flex-end;gap:8px;max-width:calc(100% - 28px);pointer-events:none}
.milo-mascot>*{pointer-events:auto}
.milo-box{width:clamp(110px,10.5vw,200px);height:auto;aspect-ratio:120/140}
.milo-side{display:flex;flex-direction:column;align-items:flex-end;gap:8px;margin-bottom:10px}
.milo-side .m-bubble{max-width:min(280px,42vw);align-self:flex-end}
.milo-side .m-bubble::before{left:auto;right:18px;top:auto;bottom:-6px;border-left:0;border-top:0;border-right:1.5px solid var(--board-line);border-bottom:1.5px solid var(--board-line)}
.milo-ctl{display:flex;gap:8px}
.ctl-btn{position:relative;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--board-bg);color:var(--board-text);border:1.5px solid var(--board-line);box-shadow:0 2px 8px rgba(0,0,0,.1);transition:transform .15s,border-color .15s,background .15s}
.ctl-btn:hover{border-color:var(--accent);transform:translateY(-1px)}
.ctl-btn svg{width:22px;height:22px}
.ctl-btn .ic-slash{opacity:0}
.ctl-btn[data-s="off"]{color:var(--muted)}
.ctl-btn[data-s="off"] .ic-slash{opacity:1}
.ctl-btn[data-s="listening"]{background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.ctl-pulse{position:absolute;inset:-2px;border-radius:50%;border:2px solid var(--accent);opacity:0;pointer-events:none}
.ctl-btn[data-s="listening"] .ctl-pulse{animation:ctlpulse 1.5s ease-out infinite}
.ctl-btn[data-s="listening"] .ctl-pulse::after{content:"";position:absolute;inset:-2px;border-radius:50%;border:2px solid var(--accent);animation:ctlpulse 1.5s .6s ease-out infinite}
@keyframes ctlpulse{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.7);opacity:0}}
.ctl-dot{position:absolute;top:2px;right:2px;width:11px;height:11px;border-radius:50%;background:#E0A800;border:2px solid var(--board-bg)}
.ctl-dot[hidden]{display:none}
.milo-heard{min-height:1.6em;padding:4px 6px 0;font-size:.92rem;opacity:.75;font-style:italic;text-align:center}
.milo-chat{position:absolute;right:10px;top:10px;z-index:6;width:min(360px,calc(100% - 20px));height:min(440px,calc(100% - 20px));display:flex;flex-direction:column;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.28);overflow:hidden;animation:up .2s ease}
.milo-chat[hidden]{display:none}
.milo-chat header{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 10px 16px;border-bottom:1px solid var(--border);font-size:.9rem}
.chat-x{width:32px;height:32px;border-radius:50%;display:grid;place-items:center}
.chat-x:hover{background:var(--surface-2)}
.chat-x svg{width:18px;height:18px}
.chat-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
.chat-msg{max-width:86%;padding:8px 12px;border-radius:14px;font-size:.88rem;line-height:1.45;white-space:pre-wrap;word-break:break-word}
.chat-msg.milo{align-self:flex-start;background:var(--surface-2);border-bottom-left-radius:4px}
.chat-msg.kamu{align-self:flex-end;background:var(--accent);color:var(--on-accent);border-bottom-right-radius:4px}
.chat-empty{margin:auto;text-align:center;font-size:.85rem;color:var(--muted);padding:0 14px}
.chat-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--border)}
.chat-form input{flex:1;min-width:0;height:40px;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--text);padding:0 14px;font:inherit;font-size:.9rem}
.chat-form input:focus{outline:none;border-color:var(--accent)}
.chat-send{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent)}
.chat-send svg{width:18px;height:18px}
@media (max-width:640px){
  .milo-frame{width:100%}
  .milo-mascot{position:static;justify-content:flex-end;margin-top:8px;max-width:100%}
  .milo-box{width:96px}
  .milo-chat{position:fixed;left:0;right:0;bottom:0;width:100%;height:68vh;border-radius:18px 18px 0 0;z-index:40}
}
@media (prefers-reduced-motion:reduce){.ctl-btn[data-s="listening"] .ctl-pulse,.ctl-btn[data-s="listening"] .ctl-pulse::after{animation:none;opacity:.5}}

/* ---------- Milo: papan besar, mic dan chat di luar papan (kanan atas, tersusun ke bawah) ---------- */
.milo-layout{display:flex;justify-content:center;align-items:flex-start;gap:14px;width:100%}
.milo-layout::before{content:"";flex:none;width:58px} /* penyeimbang agar papan tetap di tengah */
.milo-ctl-col{flex:none;display:flex;flex-direction:column;gap:12px;width:58px;align-items:center}
.milo-ctl-col .ctl-btn{width:52px;height:52px}
.milo-ctl-col .ctl-btn svg{width:24px;height:24px}
@media (min-width:1700px){
  .milo-page{--milo-res:60px}
  .milo-top{position:absolute;left:28px;top:16px;flex-direction:column;align-items:flex-start;gap:10px;margin:0}
}
@media (max-width:640px){
  .milo-layout{flex-direction:column;gap:8px}
  .milo-layout::before{display:none}
  .milo-ctl-col{order:-1;flex-direction:row;width:auto;align-self:flex-end}
  .milo-frame{flex:none;width:100%;max-width:none}
  .milo-chat{top:auto}
}

/* ---------- Papan Milo: coretan tangan, ujung spidol, tombol potong ---------- */
.sk.stroke{stroke-width:3.2}
.pen{fill:var(--accent);opacity:0;pointer-events:none}
.sk.txt.ph{opacity:.55;font-size:22px;animation:phkedip 1.2s ease-in-out infinite}
@keyframes phkedip{50%{opacity:.25}}
.ctl-btn[hidden]{display:none}
.ctl-stop{background:var(--accent);color:var(--on-accent);border-color:var(--accent);animation:up .15s ease}
@media (prefers-reduced-motion:reduce){.sk.txt.ph{animation:none}}

/* ---------- Teks suara: satu baris di atas papan, bisa digeser, tepi memudar ---------- */
.milo-q{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:2;display:block;box-sizing:border-box;margin:0;padding:7px 30px;font-size:.95rem;font-weight:700;line-height:1.3;white-space:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;cursor:grab;touch-action:pan-x;user-select:none;border:1px solid var(--border);border-radius:999px;background:var(--surface);color:var(--text);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 26px,#000 calc(100% - 26px),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 26px,#000 calc(100% - 26px),transparent 100%)}
.milo-q[hidden]{display:none}
.milo-q::-webkit-scrollbar{display:none}
.milo-q.drag{cursor:grabbing}
.milo-q.interim{font-style:italic;opacity:.75}
.milo-q .q-in{display:inline-block}
.milo-page{--milo-res:118px}
@media (min-width:1700px){.milo-page{--milo-res:60px}}
@media (max-width:640px){.milo-page{--milo-res:60px}}

#miloVadBtn[aria-pressed="true"]{background:var(--accent-soft);color:var(--accent);border-color:var(--accent)}

/* ---------- Karakter baru Milo: rambut merah muda berduri, topi miring, kaos merah (gaya vektor bulat) ---------- */
.mascot .m-face{fill:#C4A391}
.mascot .m-hair{fill:#AE6A6A;stroke:#3b2f2f;stroke-width:2;stroke-linejoin:round}
.mascot .m-hair-back{stroke-width:2.2}
.mascot .m-cap-dome{fill:#C1ABAB;stroke:#3b2f2f;stroke-width:2.2;stroke-linejoin:round}
.mascot .m-cap-brim{fill:#B190AB;stroke:#3b2f2f;stroke-width:2.2;stroke-linejoin:round}
.mascot .m-cap-emblem{fill:#8A4D5B}
.mascot .m-torso{fill:#AA2222}
.mascot .m-arm-l path,.mascot .m-arm-r path{stroke:#C4A391}
.mascot .m-cheek{fill:#B8736F;opacity:.4}
.mascot .m-smile{stroke:#6e3a3a}
.mascot .m-lid{fill:none;stroke:#3b2f2f;stroke-width:2.6;stroke-linecap:round;transition:opacity .2s}
.mascot:is([data-emosi="kaget"],[data-emosi="semangat"],[data-emosi="senang"],[data-emosi="bangga"],[data-emosi="malu"],[data-emosi="ngantuk"]) .m-lid{opacity:0}
.mascot[data-emosi="kesal"] .m-face{fill:#CC9680}
.mascot[data-emosi="marah"] .m-face{fill:#D4806C}
.mascot[data-emosi="sedih"] .m-face{fill:#C9AE9F}
.mascot:is([data-emosi="malu"]) .m-cheek{opacity:.85}
.mascot:is([data-emosi="senang"],[data-emosi="semangat"],[data-emosi="bangga"]) .m-cheek{opacity:.6}
.mascot .m-brow{stroke-width:2.4}
.mascot .m-lid{stroke-width:2.2}

/* Milo diseret */
.milo-mascot{z-index:30}
.milo-box{touch-action:none;cursor:grab;user-select:none}
.milo-mascot.diseret .milo-box{cursor:grabbing}
.milo-box .mascot{transition:rotate .15s,scale .15s}
.milo-mascot.diseret .mascot{rotate:var(--miring,0deg);scale:1.08}
@media (max-width:640px){.milo-mascot{position:relative}}

/* ---------- Beranda: pilihan kegiatan, pengenalan Milo, kartu geser di HP ---------- */
#view-home .hero2{padding-bottom:8px}
.aksi-sec{padding-top:16px}
.aksi-sec h2{margin-bottom:16px}
.aksi{display:flex;flex-direction:column;align-items:flex-start;gap:10px}
.aksi p{color:var(--muted);font-size:.9rem;flex:1}
.aksi .btn{width:100%}
.aksi-ico{font-size:1.6rem;line-height:1}
@media(min-width:760px){#jalurGrid{grid-template-columns:repeat(2,1fr)}}
.intro{display:grid;gap:20px;align-items:center}
@media(min-width:760px){.intro{grid-template-columns:1fr 1fr}}
.intro p,.intro ul{color:var(--muted);font-size:.93rem;margin-bottom:14px}
.intro ul{padding-left:18px}
.intro-stage{background:var(--accent-soft);border-radius:14px;padding:14px;min-width:0}
.intro-say{background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:10px 14px;font-weight:700;font-size:.9rem;min-height:64px}
.intro-row{display:flex;align-items:flex-end;gap:10px;margin-top:14px}
.intro-milo{width:104px;height:122px;flex:0 0 auto}
.intro-board{flex:1;min-width:0;max-width:260px;background:var(--board-bg);border:1px solid var(--board-line);border-radius:10px}
.intro-board text{font:600 24px 'Caveat',cursive;fill:var(--board-hand)}
.intro-board path{fill:none;stroke:var(--board-mark);stroke-width:3;stroke-linecap:round;stroke-dasharray:1;animation:iline 6s infinite}
.intro-board .l2{animation:il2 6s infinite}
.intro-board .l3{animation:il3 6s infinite}
@keyframes il2{0%,20%{opacity:0}30%,100%{opacity:1}}
@keyframes il3{0%,45%{opacity:0}55%,100%{opacity:1}}
@keyframes iline{0%,58%{stroke-dashoffset:1;opacity:0}60%{opacity:1}75%,100%{stroke-dashoffset:0}}
@media(max-width:759px){
  #view-home .hero2 .demo{display:none}
  #view-home .section{padding:24px 0}
  #view-home .aksi-sec{padding-top:12px}
  #view-home .swipe,#view-home .harga-mount .grid{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:min(78%,300px);overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -18px;padding:14px 18px;scroll-padding:0 18px;scrollbar-width:none}
  #view-home .swipe>*,#view-home .harga-mount .grid>*{scroll-snap-align:start;min-width:0}
  #view-home .swipe .card{padding:16px}
}

/* ---------- Navbar seperti bagian bawah buku terbuka: kertas, tumpukan halaman, sampul, pita ---------- */
.nav{background:none;border:0;backdrop-filter:none;-webkit-backdrop-filter:none;padding-bottom:20px}
.nav .wrap{position:relative;width:calc(100% - 24px);background:linear-gradient(90deg,transparent 44%,rgba(0,0,0,.05) 49%,rgba(0,0,0,.14) 50%,rgba(0,0,0,.05) 51%,transparent 56%),var(--bg);border:1px solid var(--border);border-top:0;border-radius:0 0 22px 22px}
.nav .wrap::before{content:"";position:absolute;left:3px;right:3px;top:100%;height:12px;border-radius:0 0 22px 22px;background:repeating-linear-gradient(to bottom,#FBF6EA 0 2px,#CFC5AE 2px 3px);z-index:-1;margin-top:-1px}
.nav .wrap::after{content:"";position:absolute;left:-7px;right:-7px;top:0;bottom:-20px;border-radius:0 0 28px 28px;background:#8E3B3B;box-shadow:0 8px 14px rgba(0,0,0,.18);z-index:-2}
.pita{position:absolute;left:50%;top:100%;width:26px;height:46px;margin-left:-13px;background:linear-gradient(90deg,#A94444,#D46A6A 50%,#A94444);clip-path:polygon(0 0,100% 0,100% 100%,52% 68%,0 100%);transform-origin:top center;transition:left .6s cubic-bezier(.34,1.35,.5,1);pointer-events:none}
.pita.goyang{animation:goyang .9s ease-out}
@keyframes goyang{25%{transform:rotate(14deg) scaleY(1.12)}55%{transform:rotate(-8deg)}80%{transform:rotate(3deg)}}
.nav .theme-btn{font-size:0;gap:0;width:38px;padding:0;justify-content:center}
.foot a{color:var(--accent);font-weight:700}
.menu a[aria-current=page]{color:var(--accent)}
.m-premium a{border:1px solid var(--accent);color:var(--accent);margin-left:10px;border-radius:999px;padding:0 16px}
@media(max-width:860px){
  .nav .wrap{flex-wrap:wrap;height:auto;width:calc(100% - 16px);padding:0 10px 6px}
  .logo{height:52px}
  .burger{display:none}
  .menu{display:block;position:static;order:3;width:100%;margin:0;padding:0;border:0;background:none;overflow:visible}
  .menu>ul{flex-direction:row;gap:0}
  .menu li{flex:1}
  .menu a{width:100%;justify-content:center;padding:0 2px;height:38px;font-size:.82rem}
  .m-premium a{margin:0}
}
/* Milo di hero, di samping judul */
.hero-milo{min-width:0;display:flex;flex-direction:column;gap:10px}
.hero-milo h2{font-size:1.2rem}
.hero2 .hero-milo p{margin:0;font-size:.9rem}
.intro .demo{margin:0 auto}
/* ---------- Tumpukan halaman penuh sampai atas (kiri, kanan, bawah) + menu HP rata ---------- */
.nav .wrap,.nav .wrap.wide{width:calc(100% - 30px)}
.nav .wrap::before{left:-8px;right:-8px;top:0;bottom:-12px;height:auto;margin:0;
  background:repeating-linear-gradient(to right,#FBF6EA 0 2px,#CFC5AE 2px 3px) left top/8px calc(100% - 16px) no-repeat,
    repeating-linear-gradient(to left,#FBF6EA 0 2px,#CFC5AE 2px 3px) right top/8px calc(100% - 16px) no-repeat,
    repeating-linear-gradient(to bottom,#FBF6EA 0 2px,#CFC5AE 2px 3px)}
.nav .wrap::after{left:-13px;right:-13px}
@media(max-width:860px){
  .nav .wrap{width:calc(100% - 30px);padding:0 8px 10px}
  .logo{padding-left:8px}
  .menu>ul{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
  .menu li{display:flex}
  .menu a,.m-premium a{width:100%;height:36px;margin:0;padding:0;justify-content:center;border:1px solid var(--border);border-radius:999px;font-size:clamp(.72rem,3.3vw,.85rem);background:var(--bg)}
  .m-premium a{border-color:var(--accent)}
  .menu a[aria-current=page]{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
}
@media(hover:none){.menu a:not([aria-current=page]):hover{background:var(--bg)}}
/* ---------- Garis halaman tersambung mengikuti lengkung sudut ---------- */
.nav .wrap::before,.nav .wrap::after{content:none}
.nav .wrap{box-shadow:0 0 0 2px #FBF6EA,0 0 0 3px #CFC5AE,0 0 0 5px #FBF6EA,0 0 0 6px #CFC5AE,0 0 0 8px #FBF6EA,0 0 0 9px #CFC5AE,0 0 0 15px #8E3B3B,0 8px 14px 14px rgba(0,0,0,.18)}
/* HP: tanpa garis lipatan di tengah */
@media(max-width:860px){.nav .wrap{background:var(--bg)}}

/* ---------- Menu "Belajar": buku ditarik ke bawah, pilihan bergaya coretan ---------- */
.nav .wrap,.nav .wrap.wide{height:auto;flex-wrap:wrap}
.nav .logo,.nav .nav-r{min-height:60px;display:flex;align-items:center}
.tarik{order:9;flex:0 0 100%;display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .55s cubic-bezier(.34,1.3,.5,1),visibility 0s .55s}
.tarik-in{overflow:hidden;min-height:0}
.ditarik .tarik{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .55s cubic-bezier(.34,1.3,.5,1)}
.tarik-isi{max-height:calc(100vh - 190px);overflow-y:auto;padding:14px 4px 20px;border-top:2px dashed var(--border)}
.tarik-sapa{display:flex;align-items:center;gap:10px}
.tarik-milo{width:56px;height:66px}
.tarik-sapa p{font:600 1.5rem 'Caveat',cursive;transform:rotate(-2deg)}
.tarik-besar{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0 12px}
.tarik-kecil{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
.coret{display:flex;flex-direction:column;gap:2px;padding:12px 14px;background:var(--bg);border:2.5px solid var(--text);border-radius:255px 15px 225px 15px/15px 225px 15px 255px;box-shadow:3px 4px 0 var(--accent);opacity:0;transform:translateY(-14px) rotate(-3deg);transition:opacity .3s,transform .35s cubic-bezier(.34,1.6,.5,1)}
.coret b{font:600 1.45rem/1.1 'Caveat',cursive}
.coret span{font-size:.82rem;color:var(--muted)}
.tarik-besar .coret{background:var(--accent-soft)}
.tarik-kecil .coret{align-items:center;text-align:center;padding:12px 6px}
.coret svg{width:40px;height:40px;fill:none;stroke:var(--accent);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.ditarik .coret{opacity:1;transform:rotate(-.8deg)}
.ditarik .coret:nth-child(even){transform:rotate(1deg)}
.ditarik .coret:nth-child(2){transition-delay:.07s}
.ditarik .coret:nth-child(3){transition-delay:.12s}
.ditarik .coret:nth-child(4){transition-delay:.17s}
.ditarik .coret:nth-child(5){transition-delay:.22s}
.ditarik .coret:hover{transform:rotate(0) translateY(-3px)}
@media(max-width:860px){
  .nav .logo,.nav .nav-r{min-height:52px}
  .tarik{order:10}
  .tarik-isi{padding-top:10px;margin-top:8px}
  .tarik-besar{grid-template-columns:1fr}
  .tarik-kecil{grid-template-columns:repeat(3,1fr);gap:10px}
  .coret b{font-size:1.2rem}
}

/* ---------- Semua tombol navbar bergaya coretan ---------- */
.nav .menu a,.nav .menu .m-premium a,.nav .theme-btn{border:2.5px solid var(--text);border-radius:255px 15px 225px 15px/15px 225px 15px 255px;box-shadow:2px 3px 0 var(--accent);background:var(--bg);color:var(--text);font:600 1.3rem/1 'Caveat',cursive;transform:rotate(-1deg);transition:transform .2s cubic-bezier(.34,1.6,.5,1)}
.nav .theme-btn{font-size:0}
.nav .menu li:nth-child(even) a{transform:rotate(1.2deg)}
.nav .menu li a:hover,.nav .theme-btn:hover{transform:rotate(0) translateY(-2px)}
.nav .menu a:active,.nav .theme-btn:active{transform:translate(2px,3px);box-shadow:none}
.nav .menu a[aria-current=page],.nav .menu a[aria-expanded=true]{background:var(--accent);color:var(--on-accent);box-shadow:2px 3px 0 var(--text)}
.nav .menu .m-premium a{color:var(--accent)}
.nav .menu .m-premium a[aria-current=page]{color:var(--on-accent)}
@media(min-width:861px){.nav .menu>ul{gap:10px}.nav .menu a{padding:0 16px;height:40px}}
.tarik-kecil{grid-template-columns:repeat(4,1fr)}
@media(max-width:860px){
  .nav .menu a,.nav .menu .m-premium a{font-size:clamp(1rem,4.6vw,1.2rem)}
  .tarik-kecil{grid-template-columns:repeat(2,1fr)}
  .tarik-kecil .coret{padding:8px 6px}
  .tarik-kecil .coret svg{width:32px;height:32px}
}
.mahkota{width:18px;height:18px;flex:0 0 auto;margin-right:5px;fill:none;stroke:currentColor;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
@media(max-width:860px){.mahkota{width:14px;height:14px;margin-right:3px}}
@media(max-width:860px){.menu>ul{grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.35fr)}}
@media(max-width:360px){.nav .menu a,.nav .menu .m-premium a{font-size:.95rem}.mahkota{width:12px;height:12px;margin-right:2px}}
@media(max-width:340px){.menu>ul{gap:4px}.nav .menu a,.nav .menu .m-premium a{font-size:.88rem}}

/* ---------- Buku naik saat digulir, pita tetap mengintip ---------- */
.nav{transition:transform .45s cubic-bezier(.34,1.2,.5,1)}
.nav.tutup{transform:translateY(calc(-1 * var(--tutup,90px)));pointer-events:none}
button.pita{display:block;width:32px;margin-left:-16px;padding:0;border:0;cursor:pointer;pointer-events:auto;transition:left .6s cubic-bezier(.34,1.35,.5,1),height .3s}
.nav.tutup .pita{height:64px}
button.pita:focus-visible{filter:brightness(1.3);outline:none}
.nav.tutup .pita{height:48px}
