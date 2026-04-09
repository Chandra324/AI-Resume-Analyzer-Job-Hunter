import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:8080/api/v1/resume';

/* ─── Global styles ──────────────────────────────────────────────────────── */
const S = `
@import url('https://fonts.googleapis.com/css2?family=Cabinet+Grotesk:wght@400;500;700;800&family=Instrument+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --purple:#8b6cf7;--teal:#6ee7b7;--amber:#f6a35c;--red:#e05c7a;
  --bg:#06080f;--card:rgba(255,255,255,0.025);--border:rgba(255,255,255,0.07);
}
html{-webkit-text-size-adjust:100%;}
body{background:var(--bg);color:#e2e0f0;font-family:'Instrument Sans',sans-serif;min-height:100vh;overflow-x:hidden;}
.app{min-height:100vh;background:var(--bg);
  background-image:
    radial-gradient(ellipse 55% 40% at 5% 0%,rgba(88,50,200,0.11) 0%,transparent 60%),
    radial-gradient(ellipse 45% 30% at 95% 95%,rgba(20,100,190,0.08) 0%,transparent 60%);
  display:flex;}

/* ── Sidebar (desktop) ───────────────────────────────────────────── */
.sb{position:fixed;top:0;left:0;width:214px;height:100vh;
  background:rgba(255,255,255,0.018);border-right:1px solid var(--border);
  padding:24px 12px;display:flex;flex-direction:column;gap:3px;z-index:20;}
.sb-logo{font-family:'Cabinet Grotesk',sans-serif;font-size:16px;font-weight:800;
  color:#fff;padding:2px 10px 22px;letter-spacing:-0.4px;}
.sb-logo em{color:var(--purple);font-style:normal;}
.sb-item{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;
  cursor:pointer;font-size:13px;font-weight:500;color:#5e5a72;transition:all 0.15s;
  border:none;background:none;width:100%;text-align:left;}
.sb-item:hover{background:rgba(255,255,255,0.04);color:#c4c0d8;}
.sb-item.on{background:rgba(139,108,247,0.11);color:#b09af8;border:1px solid rgba(139,108,247,0.18);}
.sb-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0;}
.sb-foot{margin-top:auto;padding:14px 0 0;border-top:1px solid var(--border);}
.sb-user{display:flex;align-items:center;gap:9px;padding:9px 10px;border-radius:9px;
  background:rgba(255,255,255,0.025);}
.sb-avatar{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--purple),#4e8fd4);
  display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;
  color:#fff;flex-shrink:0;}
.sb-uname{font-size:12px;color:#8080a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}

/* ── Mobile top bar ──────────────────────────────────────────────── */
.mob-topbar{display:none;position:fixed;top:0;left:0;right:0;height:56px;z-index:30;
  background:rgba(6,8,15,0.95);backdrop-filter:blur(12px);
  border-bottom:1px solid var(--border);
  padding:0 16px;align-items:center;justify-content:space-between;}
.mob-logo{font-family:'Cabinet Grotesk',sans-serif;font-size:15px;font-weight:800;
  color:#fff;letter-spacing:-0.4px;}
.mob-logo em{color:var(--purple);font-style:normal;}
.mob-hamburger{background:none;border:none;cursor:pointer;padding:8px;
  display:flex;flex-direction:column;gap:4px;border-radius:8px;
  transition:background 0.15s;}
.mob-hamburger:hover{background:rgba(255,255,255,0.06);}
.mob-hamburger span{display:block;width:20px;height:2px;background:#8080a0;
  border-radius:2px;transition:all 0.25s;}
.mob-hamburger.open span:nth-child(1){transform:translateY(6px) rotate(45deg);}
.mob-hamburger.open span:nth-child(2){opacity:0;}
.mob-hamburger.open span:nth-child(3){transform:translateY(-6px) rotate(-45deg);}

/* ── Slide-in drawer (mobile) ────────────────────────────────────── */
.mob-drawer-overlay{display:none;position:fixed;inset:0;z-index:25;
  background:rgba(0,0,0,0.55);backdrop-filter:blur(2px);}
.mob-drawer-overlay.visible{display:block;}
.mob-drawer{position:fixed;top:0;left:0;width:260px;height:100vh;z-index:26;
  background:#0d0f1a;border-right:1px solid var(--border);
  padding:72px 12px 24px;display:flex;flex-direction:column;gap:3px;
  transform:translateX(-100%);transition:transform 0.28s cubic-bezier(0.22,1,0.36,1);}
.mob-drawer.open{transform:translateX(0);}
.mob-drawer .sb-item{font-size:14px;padding:11px 12px;}
.mob-drawer .sb-foot{margin-top:auto;}

/* ── Bottom nav bar (mobile) ─────────────────────────────────────── */
.mob-bottom-nav{display:none;position:fixed;bottom:0;left:0;right:0;z-index:20;
  background:rgba(6,8,15,0.97);backdrop-filter:blur(16px);
  border-top:1px solid var(--border);
  padding:0 4px env(safe-area-inset-bottom,0px);
  height:calc(60px + env(safe-area-inset-bottom,0px));}
.mob-bottom-nav-inner{display:flex;height:60px;align-items:stretch;}
.mob-nav-item{flex:1;display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:3px;cursor:pointer;
  border:none;background:none;padding:4px 2px;
  color:#3e3a52;transition:color 0.15s;-webkit-tap-highlight-color:transparent;}
.mob-nav-item.on{color:var(--purple);}
.mob-nav-ico{font-size:18px;line-height:1;}
.mob-nav-label{font-size:10px;font-weight:600;font-family:'Cabinet Grotesk',sans-serif;
  letter-spacing:0.2px;}

/* ── Main ────────────────────────────────────────────────────────── */
.main{margin-left:214px;padding:36px 40px 80px;min-height:100vh;flex:1;}
.pg-title{font-family:'Cabinet Grotesk',sans-serif;font-size:24px;font-weight:800;
  color:#fff;letter-spacing:-0.4px;margin-bottom:3px;}
.pg-sub{color:#5e5a72;font-size:13px;margin-bottom:28px;line-height:1.5;}

/* ── Cards / containers ──────────────────────────────────────────── */
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:22px 24px;}
.card+.card{margin-top:14px;}

/* ── Upload zone ─────────────────────────────────────────────────── */
.drop{border:1.5px dashed rgba(139,108,247,0.22);border-radius:12px;padding:38px 22px;
  text-align:center;cursor:pointer;transition:all 0.2s;background:rgba(139,108,247,0.025);}
.drop:hover,.drop.on{border-color:rgba(139,108,247,0.5);background:rgba(139,108,247,0.065);}
.drop-ico{width:46px;height:46px;margin:0 auto 12px;background:rgba(139,108,247,0.1);
  border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:20px;}
.drop-title{font-family:'Cabinet Grotesk',sans-serif;font-size:15px;font-weight:700;color:#d0cce6;margin-bottom:3px;}
.drop-sub{font-size:12px;color:#5e5a72;}
.file-chip{display:flex;align-items:center;gap:9px;background:rgba(139,108,247,0.09);
  border:1px solid rgba(139,108,247,0.22);border-radius:9px;padding:9px 13px;margin-top:11px;}
.fc-ico{width:28px;height:28px;background:rgba(139,108,247,0.18);border-radius:7px;
  display:flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0;}
.fc-name{font-size:12px;color:#c0bcd8;font-weight:500;flex:1;overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap;}
.fc-rm{background:none;border:none;color:#4a4860;cursor:pointer;font-size:13px;transition:color 0.15s;}
.fc-rm:hover{color:var(--red);}

/* ── Profile card ────────────────────────────────────────────────── */
.prof-card{background:rgba(139,108,247,0.06);border:1px solid rgba(139,108,247,0.16);
  border-radius:14px;padding:18px 22px;margin-bottom:22px;max-width:560px;}
.prof-row{display:flex;align-items:center;gap:12px;margin-bottom:10px;}
.prof-av{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,var(--purple),#4e8fd4);
  display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;color:#fff;flex-shrink:0;}
.prof-name{font-family:'Cabinet Grotesk',sans-serif;font-size:15px;font-weight:700;color:#fff;}
.prof-role{font-size:12px;color:var(--purple);}
.prof-summary{font-size:12px;color:#7a7090;margin-bottom:10px;line-height:1.55;}
.tags{display:flex;flex-wrap:wrap;gap:5px;}
.tag{padding:3px 9px;border-radius:20px;font-size:11px;font-weight:500;}
.tag-p{background:rgba(139,108,247,0.1);color:#b09af8;border:1px solid rgba(139,108,247,0.18);}
.tag-g{background:rgba(110,231,183,0.08);color:var(--teal);border:1px solid rgba(110,231,183,0.17);}
.tag-a{background:rgba(246,163,92,0.08);color:var(--amber);border:1px solid rgba(246,163,92,0.17);}

/* ── Buttons ─────────────────────────────────────────────────────── */
.btn{display:inline-flex;align-items:center;gap:7px;padding:10px 20px;border:none;
  border-radius:9px;font-family:'Cabinet Grotesk',sans-serif;font-size:13px;
  font-weight:700;cursor:pointer;transition:all 0.15s;letter-spacing:0.1px;
  -webkit-tap-highlight-color:transparent;}
.btn-pr{background:linear-gradient(135deg,#7a52e0,#4a8cd0);color:#fff;}
.btn-pr:hover:not(:disabled){opacity:0.86;transform:translateY(-1px);}
.btn-pr:disabled{opacity:0.4;cursor:not-allowed;transform:none;}
.btn-gh{background:rgba(110,231,183,0.1);border:1px solid rgba(110,231,183,0.22);color:var(--teal);font-size:12px;padding:7px 14px;}
.btn-gh:hover{background:rgba(110,231,183,0.18);}
.btn-ol{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);color:#c0bcd8;font-size:12px;padding:7px 14px;}
.btn-ol:hover{background:rgba(255,255,255,0.07);}
.spin{width:13px;height:13px;border:2px solid rgba(255,255,255,0.22);
  border-top-color:#fff;border-radius:50%;animation:sp 0.7s linear infinite;flex-shrink:0;}
@keyframes sp{to{transform:rotate(360deg);}}
.stat{font-size:12px;color:#5e5a72;margin-top:9px;}
.pulse{animation:pl 1.5s ease-in-out infinite;}
@keyframes pl{0%,100%{opacity:1}50%{opacity:0.35}}

/* ── Job cards ───────────────────────────────────────────────────── */
.jlist{display:flex;flex-direction:column;gap:12px;margin-top:6px;}
.jcard{background:var(--card);border:1px solid var(--border);border-radius:14px;
  padding:18px 22px;transition:border-color 0.2s;}
.jcard:hover{border-color:rgba(139,108,247,0.22);}
.jcard-top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;}
.jcard-left{flex:1;min-width:0;}
.jtitle{font-family:'Cabinet Grotesk',sans-serif;font-size:14px;font-weight:700;
  color:#e2e0f0;margin-bottom:2px;}
.jmeta{font-size:11px;color:#5e5a72;}
.src-badge{padding:2px 7px;border-radius:20px;font-size:10px;font-weight:600;margin-left:7px;}
.src-n{background:rgba(78,196,120,0.1);color:#4ec478;}
.src-l{background:rgba(10,102,194,0.11);color:#5eadf7;}
.src-i{background:rgba(246,163,92,0.12);color:#f6a35c;}
.jcard-btns{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px;}
.score-ring{position:relative;flex-shrink:0;}
.score-ring svg{display:block;transform:rotate(-90deg);}
.score-mid{position:absolute;inset:0;display:flex;flex-direction:column;
  align-items:center;justify-content:center;}
.score-n{font-family:'Cabinet Grotesk',sans-serif;font-size:13px;font-weight:800;color:#fff;line-height:1;}
.score-p{font-size:9px;color:#5e5a72;}
.cl-box{margin-top:12px;background:rgba(255,255,255,0.025);border:1px solid var(--border);
  border-radius:10px;padding:14px;font-size:13px;line-height:1.75;color:#b0acc8;white-space:pre-wrap;}

/* ── Empty / error states ────────────────────────────────────────── */
.empty{text-align:center;padding:56px 20px;color:#3e3a52;}
.empty-ico{font-size:38px;margin-bottom:11px;}
.err{background:rgba(224,92,122,0.07);border:1px solid rgba(224,92,122,0.18);
  border-radius:9px;padding:12px 16px;color:var(--red);font-size:13px;margin-bottom:16px;}

/* ── Analyze textarea ────────────────────────────────────────────── */
.jd-area{width:100%;max-width:680px;height:190px;background:rgba(255,255,255,0.025);
  border:1.5px solid var(--border);border-radius:12px;padding:13px 15px;color:#d0cce6;
  font-family:'Instrument Sans',sans-serif;font-size:13px;line-height:1.65;
  resize:none;outline:none;transition:border-color 0.2s;display:block;margin-bottom:14px;}
.jd-area:focus{border-color:rgba(139,108,247,0.38);}
.jd-area::placeholder{color:#383550;}
.result-box{margin-top:22px;background:var(--card);border:1px solid var(--border);
  border-radius:14px;padding:20px 24px;max-width:680px;font-size:13px;
  line-height:1.8;color:#b0acc8;white-space:pre-wrap;}

/* ── Search progress bar ─────────────────────────────────────────── */
.prog-wrap{max-width:480px;margin:24px 0;}
.prog-label{font-size:12px;color:#5e5a72;margin-bottom:7px;}
.prog-bar{height:4px;background:rgba(255,255,255,0.05);border-radius:4px;overflow:hidden;}
.prog-fill{height:100%;background:linear-gradient(90deg,var(--purple),#4e8fd4);
  border-radius:4px;animation:prog 2.5s ease-in-out infinite alternate;}
@keyframes prog{0%{width:10%}100%{width:90%}}

/* ═══════════════════════════════════════════════
   MOBILE RESPONSIVE  (≤ 760px)
   ═══════════════════════════════════════════════ */
@media(max-width:760px){
  /* Hide desktop sidebar, show mobile chrome */
  .sb{display:none;}
  .mob-topbar{display:flex;}
  .mob-bottom-nav{display:block;}

  /* Main content — account for topbar + bottom nav */
  .main{
    margin-left:0;
    padding:72px 16px calc(76px + env(safe-area-inset-bottom,0px));
    min-height:100vh;
  }

  /* Page titles */
  .pg-title{font-size:20px;}
  .pg-sub{font-size:12px;margin-bottom:20px;}

  /* Cards */
  .card{padding:16px 16px;}

  /* Upload drop zone */
  .drop{padding:28px 16px;}
  .drop-ico{width:40px;height:40px;font-size:18px;}
  .drop-title{font-size:14px;}

  /* Profile card full width */
  .prof-card{max-width:100%;padding:14px 16px;}

  /* Buttons — full-width primary on mobile */
  .btn-pr-full{width:100%;justify-content:center;}

  /* Job cards — tighter */
  .jcard{padding:14px 14px;}
  .jtitle{font-size:13px;}
  .jmeta{font-size:10px;}

  /* Job card buttons wrap nicely */
  .jcard-btns{gap:6px;}
  .jcard-btns .btn{font-size:11px;padding:7px 11px;}

  /* Score ring smaller on mobile */
  .score-ring-mob .score-n{font-size:11px;}

  /* Analyze textarea full width */
  .jd-area{max-width:100%;height:160px;font-size:14px;}
  .result-box{max-width:100%;font-size:12px;padding:14px 16px;}

  /* Progress bar */
  .prog-wrap{max-width:100%;}

  /* Tags */
  .tag{font-size:10px;padding:2px 7px;}

  /* Cover letter box */
  .cl-box{font-size:12px;padding:11px;}

  /* Empty states */
  .empty{padding:40px 20px;}
  .empty-ico{font-size:32px;}
}

/* Very small screens */
@media(max-width:380px){
  .main{padding:68px 12px calc(72px + env(safe-area-inset-bottom,0px));}
  .pg-title{font-size:18px;}
  .jcard-btns{flex-direction:column;}
  .jcard-btns .btn{width:100%;justify-content:center;}
}
`;

/* ─── Mini score ring ──────────────────────────────────────────────────── */
function Ring({ score, small }) {
  const sz = small ? 44 : 52;
  const r  = small ? 17 : 21;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const col = score >= 75 ? '#6ee7b7' : score >= 50 ? '#8b6cf7' : '#f6a35c';
  return (
    <div className="score-ring" style={{ width: sz, height: sz, flexShrink: 0 }}>
      <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
        <circle fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" cx={sz/2} cy={sz/2} r={r}/>
        <circle fill="none" stroke={col} strokeWidth="4" strokeLinecap="round"
          cx={sz/2} cy={sz/2} r={r} strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease' }}/>
      </svg>
      <div className="score-mid">
        <div className="score-n" style={small ? { fontSize: 11 } : {}}>{score}</div>
        <div className="score-p">%</div>
      </div>
    </div>
  );
}

/* ─── PDF text extractor ───────────────────────────────────────────────── */
async function pdfToText(file) {
  if (!window.pdfjsLib) {
    await new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
  const buf = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
  let out = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const pg = await pdf.getPage(i);
    const c = await pg.getTextContent();
    out += c.items.map(x => x.str).join(' ') + '\n';
  }
  return out.trim();
}

/* ─── Nav items config ─────────────────────────────────────────────────── */
const NAV = [
  { id: 'upload',   label: 'Upload',         icon: '📄', dot: '#8b6cf7' },
  { id: 'search',   label: 'Jobs',           icon: '🔍', dot: '#6ee7b7' },
  { id: 'portals',  label: 'Company Portals',icon: '🏢', dot: '#5eadf7' },
  { id: 'analyze',  label: 'Analyze',        icon: '📊', dot: '#f6a35c' },
];

/* ─── Main component ───────────────────────────────────────────────────── */
export default function App() {
  const [page, setPage]         = useState('upload');
  const [pdf, setPdf]           = useState(null);
  const [drag, setDrag]         = useState(false);
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [status, setStatus]     = useState('');
  const [err, setErr]           = useState('');

  const [jobs, setJobs]           = useState([]);
  const [searching, setSearching] = useState(false);
  const [expanded, setExpanded]   = useState(null);
  const [cls, setCls]             = useState({});
  const [genCL, setGenCL]         = useState(null);

  const [jd, setJd]               = useState('');
  const [result, setResult]       = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  // Company portals state
  const [portalJobs, setPortalJobs]       = useState([]);
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalExpanded, setPortalExpanded] = useState(null);
  const [portalCls, setPortalCls]         = useState({});

  /* Mobile drawer state */
  const [drawerOpen, setDrawerOpen] = useState(false);

  const ref = useRef();

  const isMobile = () => window.innerWidth <= 760;

  const errMsg = (e, fallback) => {
    const d = e?.response?.data;
    if (!d) return fallback;
    if (typeof d === 'string') return d;
    if (typeof d === 'object') return d.message || d.error || fallback;
    return fallback;
  };

  useEffect(() => {
    axios.get(`${API}/profile`).then(r => setProfile(r.data)).catch(() => {});
  }, []);

  /* Close drawer on page change */
  const navigate = (p) => { setPage(p); setDrawerOpen(false); };

  const handleFile = f => {
    if (f?.type === 'application/pdf') { setPdf(f); setErr(''); }
    else setErr('Please upload a PDF file.');
  };

  /* ── Upload → build profile ── */
  const doUpload = async () => {
    if (!pdf) { setErr('Please select your resume PDF first.'); return; }
    setErr(''); setLoading(true);
    try {
      setStatus('Reading PDF...');
      const text = await pdfToText(pdf);
      if (!text || text.length < 50) {
        setErr('Could not extract text. Ensure the PDF is not a scanned image.');
        setLoading(false); return;
      }
      setStatus('AI is building your profile...');
      const res = await axios.post(`${API}/upload`, { resumeText: text });
      const data = res.data;
      if (!data || typeof data !== 'object' || data.status) {
        setErr(typeof data?.message === 'string' ? data.message : 'Upload failed. Try again.');
        setLoading(false); return;
      }
      data.resumeText = text;
      setProfile(data);
      setStatus('');
      setPage('search');
      setTimeout(() => doSearch(), 300);
    } catch (e) {
      setErr(errMsg(e, 'Cannot connect to backend on port 8080. Is Spring Boot running?'));
    }
    setLoading(false);
  };

  /* ── Auto-search ── */
  const doSearch = async () => {
    setSearching(true); setErr(''); setJobs([]);
    try {
      const res = await axios.post(`${API}/search`, { platform: 'both' });
      const data = res.data;
      if (Array.isArray(data)) {
        setJobs(data);

        const AUTO_APPLY_MIN = 50;
        const AUTO_APPLY_MODE = process.env.REACT_APP_AUTO_APPLY_MODE || 'open';
        const AUTO_APPLY_MAX_JOBS = Number(process.env.REACT_APP_AUTO_APPLY_MAX_JOBS || '999');
        const AUTO_APPLY_DELAY_MS = Number(process.env.REACT_APP_AUTO_APPLY_DELAY_MS || '20000');
        const sleep = (ms) => new Promise(res => setTimeout(res, ms));

        const eligible = data
          .filter(j => j && typeof j === 'object')
          .filter(j => Number(j.matchScore) > AUTO_APPLY_MIN && j.applyUrl);

        const sorted = [...eligible].sort((a, b) => {
          const aDate = a.postedDate ? Date.parse(a.postedDate) : NaN;
          const bDate = b.postedDate ? Date.parse(b.postedDate) : NaN;
          const aTime = Number.isFinite(aDate) ? aDate : 0;
          const bTime = Number.isFinite(bDate) ? bDate : 0;
          if (bTime !== aTime) return bTime - aTime;
          return Number(b.matchScore || 0) - Number(a.matchScore || 0);
        });

        const toProcess = sorted.slice(0, AUTO_APPLY_MAX_JOBS);

        if (AUTO_APPLY_MODE === 'open') {
          for (const j of toProcess) {
            window.open(j.applyUrl, '_blank', 'noopener,noreferrer');
            if (AUTO_APPLY_DELAY_MS > 0) await sleep(AUTO_APPLY_DELAY_MS);
          }
        }
      } else {
        setErr(typeof data === 'string' ? data : 'Search failed. Please try again.');
      }
    } catch (e) {
      setErr(errMsg(e, 'Search failed. Is the backend running?'));
    }
    setSearching(false);
  };

  /* ── Analyze ── */
  const doAnalyze = async () => {
    if (!jd.trim()) { setErr('Paste a job description first.'); return; }
    const resumeText = profile?.resumeText || '';
    if (!resumeText) { setErr('Upload your resume first.'); return; }
    setErr(''); setAnalyzing(true); setResult('');
    try {
      const res = await axios.post(`${API}/analyze`, { resumeText, jobDescription: jd });
      setResult(res.data);
    } catch (e) {
      setErr(errMsg(e, 'Analysis failed.'));
    }
    setAnalyzing(false);
  };

  /* ── Company portal search ── */
  const doPortals = async () => {
    if (!profile) { setErr('Upload your resume first.'); return; }
    setPortalLoading(true); setErr(''); setPortalJobs([]);
    try {
      const res = await axios.post(`${API}/career-portals`);
      const data = res.data;
      if (Array.isArray(data)) setPortalJobs(data);
      else setErr(typeof data === 'string' ? data : 'Portal search failed.');
    } catch (e) {
      setErr(errMsg(e, 'Career portal search failed. Is the backend running?'));
    }
    setPortalLoading(false);
  };

  /* ── Cover letter ── */
  const doCoverLetter = async (job, idx) => {
    setGenCL(idx);
    try {
      const res = await axios.post(`${API}/cover-letter`, job);
      setCls(prev => ({ ...prev, [idx]: res.data.coverLetter }));
    } catch (e) {
      setCls(prev => ({ ...prev, [idx]: 'Error generating cover letter. Check backend.' }));
    }
    setGenCL(null);
  };

  const initials = profile?.fullName
    ? profile.fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <>
      <style>{S}</style>

      {/* ── Mobile top bar ── */}
      <div className="mob-topbar">
        <div className="mob-logo">Resume<em>AI</em></div>
        <button
          className={`mob-hamburger${drawerOpen ? ' open' : ''}`}
          onClick={() => setDrawerOpen(v => !v)}
          aria-label="Menu"
        >
          <span/><span/><span/>
        </button>
      </div>

      {/* ── Mobile slide-in drawer ── */}
      <div
        className={`mob-drawer-overlay${drawerOpen ? ' visible' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />
      <nav className={`mob-drawer${drawerOpen ? ' open' : ''}`}>
        <div style={{ padding: '0 4px 16px', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
          <div className="sb-logo" style={{ paddingBottom: 0 }}>Resume<em>AI</em></div>
        </div>
        {NAV.map(n => (
          <button key={n.id} className={`sb-item${page === n.id ? ' on' : ''}`}
            onClick={() => navigate(n.id)}>
            <span className="sb-dot" style={{ background: n.dot }}/>
            {n.icon} {n.label}
          </button>
        ))}
        <div className="sb-foot">
          <div className="sb-user">
            <div className="sb-avatar">{initials}</div>
            <div className="sb-uname">
              {profile?.fullName || 'Not logged in'}
            </div>
          </div>
        </div>
      </nav>

      <div className="app">
        {/* ── Desktop Sidebar ── */}
        <nav className="sb">
          <div className="sb-logo">Resume<em>AI</em></div>
          {NAV.map(n => (
            <button key={n.id} className={`sb-item${page === n.id ? ' on' : ''}`}
              onClick={() => setPage(n.id)}>
              <span className="sb-dot" style={{ background: n.dot }}/>
              {n.label}
            </button>
          ))}
          <div className="sb-foot">
            <div className="sb-user">
              <div className="sb-avatar">{initials}</div>
              <div className="sb-uname">
                {profile?.fullName || 'Not logged in'}
              </div>
            </div>
          </div>
        </nav>

        {/* ── Main Content ── */}
        <main className="main">
          {err && <div className="err">{err}</div>}

          {/* ══════════════ UPLOAD PAGE ══════════════ */}
          {page === 'upload' && (
            <>
              <div className="pg-title">Upload Resume</div>
              <div className="pg-sub">Drop your PDF resume — AI will build your profile and start searching.</div>

              {profile && (
                <div className="prof-card">
                  <div className="prof-row">
                    <div className="prof-av">{initials}</div>
                    <div>
                      <div className="prof-name">{profile.fullName || '—'}</div>
                      <div className="prof-role">{profile.currentRole || profile.experienceLevel}</div>
                    </div>
                  </div>
                  {profile.summary && (
                    <div className="prof-summary">{profile.summary}</div>
                  )}
                  <div className="tags">
                    {(profile.skills || []).slice(0, 8).map((s, i) =>
                      <span key={i} className="tag tag-p">{s}</span>)}
                    {(profile.targetRoles || []).slice(0, 2).map((r, i) =>
                      <span key={i} className="tag tag-g">{r}</span>)}
                    {profile.location &&
                      <span className="tag tag-a">{profile.location}</span>}
                  </div>
                </div>
              )}

              <div className="card">
                <div
                  className={`drop${drag ? ' on' : ''}`}
                  onClick={() => ref.current?.click()}
                  onDragOver={e => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
                >
                  <div className="drop-ico">📄</div>
                  <div className="drop-title">{pdf ? 'Resume selected' : 'Drop your PDF resume'}</div>
                  <div className="drop-sub">
                    {pdf ? 'Click to choose a different file' : 'or click to browse · PDF only'}
                  </div>
                  {pdf && (
                    <div className="file-chip" onClick={e => e.stopPropagation()}>
                      <div className="fc-ico">📎</div>
                      <div className="fc-name">{pdf.name}</div>
                      <button className="fc-rm" onClick={() => setPdf(null)}>✕</button>
                    </div>
                  )}
                </div>
                <input ref={ref} type="file" accept=".pdf" style={{ display: 'none' }}
                  onChange={e => handleFile(e.target.files[0])}/>

                <div style={{ marginTop: 16 }}>
                  <button
                    className="btn btn-pr btn-pr-full"
                    onClick={doUpload}
                    disabled={loading || !pdf}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {loading ? <><span className="spin"/>&nbsp;Building profile...</> : 'Upload & Start Job Search'}
                  </button>
                </div>
                {status && <div className="stat pulse">{status}</div>}
              </div>
            </>
          )}

          {/* ══════════════ SEARCH PAGE ══════════════ */}
          {page === 'search' && (
            <>
              <div className="pg-title">Find Jobs</div>
              <div className="pg-sub">
                {profile
                  ? `Searching for "${(profile.targetRoles || ['Full Stack Developer'])[0]}" · ${profile.location} · Junior`
                  : 'Upload your resume first to enable auto-search.'}
              </div>

              {!profile ? (
                <div className="empty">
                  <div className="empty-ico">📄</div>
                  <div style={{ marginBottom: 14 }}>Upload your resume first.</div>
                  <button className="btn btn-pr" onClick={() => navigate('upload')}>
                    Go to Upload
                  </button>
                </div>
              ) : (
                <>
                  <button
                    className="btn btn-pr"
                    onClick={doSearch}
                    disabled={searching}
                    style={{ marginBottom: 20, width: '100%', justifyContent: 'center' }}
                  >
                    {searching
                      ? <><span className="spin"/>&nbsp;Searching & Scoring...</>
                      : 'Search & Rank Jobs'}
                  </button>

                  {searching && (
                    <div className="prog-wrap">
                      <div className="prog-label pulse">
                        Searching Naukri + LinkedIn → fetching job details → AI scoring each job...
                      </div>
                      <div className="prog-bar"><div className="prog-fill"/></div>
                    </div>
                  )}

                  {!searching && jobs.length === 0 && (
                    <div className="empty">
                      <div className="empty-ico">🔍</div>
                      <div>Click "Search & Rank Jobs" to find matches automatically.</div>
                      <div style={{ fontSize: 11, color: '#3e3a52', marginTop: 6 }}>
                        No login required · public listings only · zero account risk
                      </div>
                    </div>
                  )}

                  <div className="jlist">
                    {jobs.filter(job => job && typeof job === 'object').map((job, idx) => (
                      <div key={idx} className="jcard">
                        <div className="jcard-top">
                          <div className="jcard-left">
                            <div className="jtitle">
                              {String(job.title || 'Untitled Role')}
                              <span className={`src-badge ${job.source === 'naukri' ? 'src-n' : job.source === 'indeed' ? 'src-i' : 'src-l'}`}>
                                {job.source || 'job'}
                              </span>
                            </div>
                            <div className="jmeta">
                              {String(job.company || 'Company')}&nbsp;·&nbsp;{String(job.location || '')}
                              {job.salaryRange && job.salaryRange !== 'Not disclosed'
                                ? <>&nbsp;·&nbsp;{String(job.salaryRange)}</> : ''}
                            </div>
                            <div className="tags" style={{ marginTop: 8 }}>
                              {(Array.isArray(job.matchedSkills) ? job.matchedSkills : []).slice(0, isMobile() ? 3 : 4).map((s, i) =>
                                <span key={i} className="tag tag-g">{String(s)}</span>)}
                              {(Array.isArray(job.missingSkills) ? job.missingSkills : []).slice(0, isMobile() ? 2 : 3).map((s, i) =>
                                <span key={i} className="tag tag-a">{String(s)}</span>)}
                            </div>
                          </div>
                          <Ring score={job.matchScore || 50} small={true}/>
                        </div>

                        <div className="jcard-btns">
                          {job.applyUrl && (
                            <a className="btn btn-gh" href={job.applyUrl}
                              target="_blank" rel="noopener noreferrer">
                              Apply Now →
                            </a>
                          )}
                          <button className="btn btn-ol"
                            onClick={() => setExpanded(expanded === idx ? null : idx)}>
                            {expanded === idx ? 'Hide Letter' : 'Cover Letter'}
                          </button>
                        </div>

                        {expanded === idx && (
                          <div style={{ marginTop: 10 }}>
                            {!cls[idx] ? (
                              <button className="btn btn-ol"
                                onClick={() => doCoverLetter(job, idx)}
                                disabled={genCL === idx}
                                style={{ width: '100%', justifyContent: 'center' }}
                              >
                                {genCL === idx
                                  ? <><span className="spin"/>&nbsp;Writing...</>
                                  : 'Generate Cover Letter'}
                              </button>
                            ) : (
                              <div className="cl-box">{cls[idx]}</div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {/* ══════════════ COMPANY PORTALS PAGE ══════════════ */}
          {page === 'portals' && (
            <>
              <div className="pg-title">Company Portals</div>
              <div className="pg-sub">
                Scan 20 major company career pages directly — jobs here are often not on LinkedIn or Naukri.
              </div>

              {!profile ? (
                <div className="empty">
                  <div className="empty-ico">📄</div>
                  <div style={{ marginBottom: 14 }}>Upload your resume first.</div>
                  <button className="btn btn-pr" onClick={() => navigate('upload')}>Go to Upload</button>
                </div>
              ) : (
                <>
                  <button className="btn btn-pr" onClick={doPortals} disabled={portalLoading}
                    style={{ marginBottom: 20, width: '100%', justifyContent: 'center' }}>
                    {portalLoading
                      ? <><span className="spin"/>&nbsp;Scanning 20 company portals...</>
                      : 'Scan Company Career Pages'}
                  </button>

                  {portalLoading && (
                    <div className="prog-wrap">
                      <div className="prog-label pulse">
                        Scanning Google, Microsoft, Amazon, Flipkart, Swiggy, Razorpay and more...
                      </div>
                      <div className="prog-bar"><div className="prog-fill"/></div>
                    </div>
                  )}

                  {!portalLoading && portalJobs.length === 0 && (
                    <div className="empty">
                      <div className="empty-ico">🏢</div>
                      <div>Click above to scan 20 company career portals.</div>
                      <div style={{ fontSize: 11, color: '#3e3a52', marginTop: 6 }}>
                        Covers Google · Microsoft · Amazon · Flipkart · Swiggy · Razorpay · Freshworks · Infosys · TCS · and more
                      </div>
                    </div>
                  )}

                  <div className="jlist">
                    {portalJobs.filter(j => j && typeof j === 'object').map((job, idx) => (
                      <div key={idx} className="jcard">
                        <div className="jcard-top">
                          <div className="jcard-left">
                            <div className="jtitle">
                              {String(job.title || 'Opening')}
                              <span className="src-badge" style={{ background:'rgba(94,173,247,0.12)', color:'#5eadf7' }}>
                                {job.company}
                              </span>
                            </div>
                            <div className="jmeta">{String(job.location || 'India')}</div>
                            <div className="tags" style={{ marginTop: 8 }}>
                              {(Array.isArray(job.matchedSkills) ? job.matchedSkills : []).slice(0, 4).map((s, i) =>
                                <span key={i} className="tag tag-g">{String(s)}</span>)}
                              {(Array.isArray(job.missingSkills) ? job.missingSkills : []).slice(0, 3).map((s, i) =>
                                <span key={i} className="tag tag-a">{String(s)}</span>)}
                            </div>
                          </div>
                          <Ring score={job.matchScore || 50}/>
                        </div>
                        <div className="jcard-btns">
                          {job.applyUrl && (
                            <a className="btn btn-gh" href={job.applyUrl}
                              target="_blank" rel="noopener noreferrer">
                              View Opening →
                            </a>
                          )}
                          <button className="btn btn-ol"
                            onClick={() => setPortalExpanded(portalExpanded === idx ? null : idx)}>
                            {portalExpanded === idx ? 'Hide Letter' : 'Cover Letter'}
                          </button>
                        </div>
                        {portalExpanded === idx && (
                          <div style={{ marginTop: 10 }}>
                            {!portalCls[idx] ? (
                              <button className="btn btn-ol"
                                onClick={async () => {
                                  try {
                                    const r = await axios.post(`${API}/cover-letter`, job);
                                    setPortalCls(prev => ({ ...prev, [idx]: r.data.coverLetter }));
                                  } catch {
                                    setPortalCls(prev => ({ ...prev, [idx]: 'Failed. Try again.' }));
                                  }
                                }}>
                                Generate Cover Letter
                              </button>
                            ) : (
                              <div className="cl-box">{portalCls[idx]}</div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {/* ══════════════ ANALYZE PAGE ══════════════ */}
          {page === 'analyze' && (
            <>
              <div className="pg-title">Analyze a JD</div>
              <div className="pg-sub">
                Paste any job description and get an instant match score against your resume.
              </div>
              <textarea className="jd-area" value={jd} onChange={e => setJd(e.target.value)}
                placeholder="Paste the full job description here..."/>
              <button
                className="btn btn-pr"
                onClick={doAnalyze}
                disabled={analyzing}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {analyzing ? <><span className="spin"/>&nbsp;Analyzing...</> : 'Analyze Match'}
              </button>
              {result && <div className="result-box">{result}</div>}
            </>
          )}

        </main>
      </div>

      {/* ── Mobile bottom navigation ── */}
      <div className="mob-bottom-nav">
        <div className="mob-bottom-nav-inner">
          {NAV.map(n => (
            <button
              key={n.id}
              className={`mob-nav-item${page === n.id ? ' on' : ''}`}
              onClick={() => navigate(n.id)}
            >
              <span className="mob-nav-ico">{n.icon}</span>
              <span className="mob-nav-label">{n.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}