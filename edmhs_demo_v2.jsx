import { useState, useEffect, useCallback, useRef } from "react";

// === CONSTANTS ===
const CORAL = "#DC6B4A";
const TEAL = "#2C5F7C";
const DARK = "#0D1117";
const DARK2 = "#161B22";
const DARK3 = "#1C2333";
const GOLD = "#E8A838";
const GREEN = "#3FB950";
const RED = "#F85149";
const GRAY = "#8B949E";
const WHITE = "#E6EDF3";
const BLUE_ACCENT = "#58A6FF";

// Knight's Tour - Warnsdorff's algorithm
const knightMoves = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
function computeKnightTour() {
  const board = Array.from({length:8}, () => Array(8).fill(-1));
  const path = [];
  let r=0, c=0;
  board[r][c] = 0;
  path.push([r,c]);
  for (let step=1; step<64; step++) {
    let best = null, bestDeg = 9;
    for (const [dr,dc] of knightMoves) {
      const nr=r+dr, nc=c+dc;
      if (nr>=0&&nr<8&&nc>=0&&nc<8&&board[nr][nc]===-1) {
        let deg=0;
        for (const [dr2,dc2] of knightMoves) {
          const nr2=nr+dr2,nc2=nc+dc2;
          if (nr2>=0&&nr2<8&&nc2>=0&&nc2<8&&board[nr2][nc2]===-1) deg++;
        }
        if (deg<bestDeg) { bestDeg=deg; best=[nr,nc]; }
      }
    }
    if (!best) break;
    r=best[0]; c=best[1];
    board[r][c]=step;
    path.push([r,c]);
  }
  return path;
}
const TOUR_PATH = computeKnightTour();

// TCM Meridian data
const MERIDIANS = {
  "Lower Back Pain": {
    name: "Bladder (BL) & Governing Vessel (DU)",
    points: ["BL-23 (Shenshu)", "BL-25 (Dachangshu)", "BL-40 (Weizhong)", "DU-4 (Mingmen)", "BL-60 (Kunlun)"],
    path: [[50,15],[50,22],[50,30],[50,38],[50,45],[50,52],[50,60],[50,68],[50,75],[48,82],[45,88]],
    color: BLUE_ACCENT,
    desc: "The Bladder meridian runs bilaterally along the spine. BL-23 and BL-25 address local lumbar qi stagnation; BL-40 is the distal command point for the back; DU-4 tonifies kidney yang and strengthens the lumbar region."
  },
  "Shoulder Injury": {
    name: "Large Intestine (LI) & Small Intestine (SI)",
    points: ["LI-15 (Jianyu)", "SI-9 (Jianzhen)", "SI-11 (Tianzong)", "LI-4 (Hegu)", "SJ-14 (Jianliao)"],
    path: [[28,28],[24,32],[20,36],[18,40],[16,44],[14,50],[13,56],[14,62],[18,68],[22,72]],
    color: GOLD,
    desc: "LI and SI meridians traverse the anterior and posterior shoulder respectively. LI-15 addresses anterior deltoid pathology; SI-9 and SI-11 target posterior capsule and infraspinatus; LI-4 provides distal analgesia via the Four Gates protocol."
  },
  "Knee Pain": {
    name: "Stomach (ST) & Spleen (SP)",
    points: ["ST-35 (Dubi)", "ST-36 (Zusanli)", "SP-9 (Yinlingquan)", "ST-34 (Liangqiu)", "GB-34 (Yanglingquan)"],
    path: [[42,55],[42,60],[42,65],[42,70],[42,75],[42,80],[42,85],[42,90]],
    color: GREEN,
    desc: "ST-35 and extra point Xiyan form the 'Eyes of the Knee' for local deqi. ST-36 is the most important point for strengthening qi and is 3 cun distal. SP-9 addresses medial compartment edema; GB-34 is the influential point for sinews and tendons."
  },
  "Chronic Headache": {
    name: "Gallbladder (GB) & Liver (LR)",
    points: ["GB-20 (Fengchi)", "GB-8 (Shuaigu)", "LR-3 (Taichong)", "GB-41 (Zulinqi)", "GV-20 (Baihui)"],
    path: [[50,8],[48,6],[45,5],[42,4],[50,4],[55,5],[58,6],[52,8]],
    color: "#A371F7",
    desc: "GB-20 is the primary point for occipital and temporal headache, dispersing wind from the head. LR-3 subdues liver yang rising — the most common TCM pattern for chronic headache. GB-41 opens the Dai Mai for migraine with aura."
  }
};

function thermalColor(step, total) {
  const t = step / total;
  if (t < 0.25) return `rgb(${Math.round(30+t*4*70)}, ${Math.round(60+t*4*140)}, ${Math.round(180-t*4*40)})`;
  if (t < 0.5) return `rgb(${Math.round(100+(t-0.25)*4*155)}, ${Math.round(200-(t-0.25)*4*50)}, ${Math.round(140-(t-0.25)*4*100)})`;
  if (t < 0.75) return `rgb(${Math.round(255)}, ${Math.round(150-(t-0.5)*4*80)}, ${Math.round(40-(t-0.5)*4*40)})`;
  return `rgb(255, ${Math.round(70-(t-0.75)*4*70)}, ${Math.round(0)})`;
}

// === PMSG Simulated Data ===
const COHORT_NAMES = ["Cohort A — Lumbar", "Cohort B — Cervical", "Cohort C — Neuropathic", "Cohort D — Post-Surgical", "Cohort E — Fibromyalgia"];
const WEEKS = [1,2,3,4,5,6,7,8];
function genBPI(cohort) {
  const base = [7.2, 6.8, 7.5, 6.5, 8.1][cohort];
  return WEEKS.map((w,i) => Math.max(2, +(base - (i * (0.55 + cohort*0.08)) + (Math.random()*0.4-0.2)).toFixed(1)));
}
function genODI(cohort) {
  const base = [62, 55, 68, 50, 72][cohort];
  return WEEKS.map((w,i) => Math.max(18, Math.round(base - (i * (4.5 + cohort*0.6)) + (Math.random()*3-1.5))));
}
const COHORT_DATA = Array.from({length:5}, (_,i) => ({ name: COHORT_NAMES[i], bpi: genBPI(i), odi: genODI(i) }));

const SESSION_MODULES = [
  { week: "1–2", title: "Pain Neuroscience Education", desc: "Understanding pain pathways, central sensitization, neuroplasticity", sessions: 8, icon: "🧠" },
  { week: "3–4", title: "CBT & Behavioral Activation", desc: "Cognitive restructuring, activity pacing, fear-avoidance reduction", sessions: 8, icon: "💭" },
  { week: "5–6", title: "TCM, Qi Gong & Tai Chi", desc: "Meridian theory, acupoint self-care, movement meditation", sessions: 8, icon: "☯" },
  { week: "7–8", title: "Nutrition & Integration", desc: "Anti-inflammatory protocols, outcome review, maintenance planning", sessions: 8, icon: "🥗" },
];

// === SCENE COMPONENTS ===

function TitleScene() {
  const [show, setShow] = useState(false);
  useEffect(() => { setTimeout(() => setShow(true), 200); }, []);
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",opacity:show?1:0,transition:"opacity 1.5s ease",padding:40}}>
      <div style={{fontSize:14,letterSpacing:6,color:TEAL,marginBottom:24,textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace"}}>EDMHS × EFE Joint Technical Demonstration</div>
      <h1 style={{fontSize:48,fontWeight:800,background:`linear-gradient(135deg, ${CORAL}, ${GOLD})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",textAlign:"center",lineHeight:1.15,margin:0,fontFamily:"'Playfair Display',Georgia,serif"}}>Bridging Clinical Medicine<br/>with Computational Intelligence</h1>
      <div style={{width:80,height:3,background:`linear-gradient(90deg,${CORAL},${TEAL})`,margin:"28px 0"}}/>
      <p style={{fontSize:18,color:GRAY,maxWidth:700,textAlign:"center",lineHeight:1.7,margin:0}}>
        PMSG Curriculum &nbsp;·&nbsp; Knight's Tour Model &nbsp;·&nbsp; NABS Platform &nbsp;·&nbsp; TCM Meridian Predictor &nbsp;·&nbsp; GeoCode Analytics
      </p>
      <div style={{marginTop:40,display:"flex",gap:16,alignItems:"center"}}>
        <div style={{padding:"8px 20px",border:`1px solid ${TEAL}`,borderRadius:6,color:TEAL,fontSize:13,fontFamily:"'JetBrains Mono',monospace"}}>Darrell A. Hall, MD, MSCIS</div>
        <div style={{padding:"8px 20px",border:`1px solid ${CORAL}33`,borderRadius:6,color:CORAL,fontSize:13,fontFamily:"'JetBrains Mono',monospace"}}>Toledo, Ohio — 2026</div>
      </div>
    </div>
  );
}

function PMSGScene() {
  const [activeCohort, setActiveCohort] = useState(0);
  const [activeWeek, setActiveWeek] = useState(7);
  const [showOutcomes, setShowOutcomes] = useState(false);
  useEffect(() => { setTimeout(() => setShowOutcomes(true), 600); }, []);

  const data = COHORT_DATA[activeCohort];
  const maxBPI = 10;
  const maxODI = 80;
  const chartW = 280;
  const chartH = 120;
  const barW = chartW / 8 - 4;

  return (
    <div style={{display:"flex",gap:28,height:"100%",padding:"20px 28px",alignItems:"flex-start",overflow:"auto"}}>
      {/* Left: Curriculum */}
      <div style={{flex:"0 0 340px"}}>
        <h2 style={{fontSize:24,fontWeight:700,color:WHITE,margin:"0 0 4px 0",fontFamily:"'Playfair Display',Georgia,serif"}}>Pain Management Support Group</h2>
        <p style={{fontSize:13,color:GRAY,margin:"0 0 16px 0"}}>8 weeks · 32 sessions · 80 contact hours · 4 sessions/week @ 2.5 hrs</p>

        <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
          {SESSION_MODULES.map((mod, i) => (
            <div key={i} style={{background:DARK2,borderRadius:10,padding:14,border:`1px solid ${CORAL}22`,position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:0,left:0,bottom:0,width:4,background:CORAL,borderRadius:"10px 0 0 10px"}}/>
              <div style={{display:"flex",gap:10,alignItems:"flex-start",marginLeft:8}}>
                <span style={{fontSize:24}}>{mod.icon}</span>
                <div>
                  <div style={{fontSize:11,color:TEAL,fontFamily:"'JetBrains Mono',monospace",marginBottom:2}}>WEEKS {mod.week} · {mod.sessions} SESSIONS</div>
                  <div style={{fontSize:14,fontWeight:600,color:WHITE,marginBottom:3}}>{mod.title}</div>
                  <div style={{fontSize:11,color:GRAY,lineHeight:1.5}}>{mod.desc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{background:DARK2,borderRadius:10,padding:14,border:`1px solid ${TEAL}33`}}>
          <div style={{fontSize:12,color:TEAL,fontFamily:"'JetBrains Mono',monospace",marginBottom:8}}>ASSESSMENT INSTRUMENTS</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,fontSize:12}}>
            <div style={{background:DARK3,borderRadius:6,padding:8}}>
              <div style={{color:CORAL,fontWeight:600}}>BPI</div>
              <div style={{color:GRAY,fontSize:11}}>Brief Pain Inventory — pain severity & interference</div>
            </div>
            <div style={{background:DARK3,borderRadius:6,padding:8}}>
              <div style={{color:GOLD,fontWeight:600}}>ODI</div>
              <div style={{color:GRAY,fontSize:11}}>Oswestry Disability Index — functional limitation</div>
            </div>
            <div style={{background:DARK3,borderRadius:6,padding:8}}>
              <div style={{color:GREEN,fontWeight:600}}>Attendance</div>
              <div style={{color:GRAY,fontSize:11}}>Session compliance & engagement tracking</div>
            </div>
            <div style={{background:DARK3,borderRadius:6,padding:8}}>
              <div style={{color:BLUE_ACCENT,fontWeight:600}}>Opioid Taper</div>
              <div style={{color:GRAY,fontSize:11}}>MME reduction trajectory per cohort</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Outcomes */}
      <div style={{flex:1,minWidth:0,opacity:showOutcomes?1:0,transition:"opacity 0.8s ease"}}>
        <div style={{background:DARK2,borderRadius:10,padding:20,border:`1px solid ${CORAL}33`,marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <h3 style={{fontSize:15,color:CORAL,margin:0,fontFamily:"'JetBrains Mono',monospace"}}>SIMULATED COHORT OUTCOMES</h3>
            <div style={{fontSize:11,color:GRAY}}>100-patient simulator · 5 cohorts · 20 patients each</div>
          </div>

          {/* Cohort tabs */}
          <div style={{display:"flex",gap:4,marginBottom:16,flexWrap:"wrap"}}>
            {COHORT_DATA.map((c, i) => (
              <button key={i} onClick={() => setActiveCohort(i)} style={{
                padding:"6px 12px",background:i===activeCohort?`${CORAL}33`:DARK3,
                border:`1px solid ${i===activeCohort?CORAL:GRAY+"33"}`,borderRadius:6,
                color:i===activeCohort?CORAL:GRAY,cursor:"pointer",fontSize:11,
                fontFamily:"'JetBrains Mono',monospace",transition:"all 0.3s"
              }}>{c.name.split("—")[0].trim()}</button>
            ))}
          </div>

          <div style={{fontSize:13,color:WHITE,marginBottom:12,fontWeight:600}}>{data.name}</div>

          {/* BPI Chart */}
          <div style={{display:"flex",gap:24,flexWrap:"wrap"}}>
            <div>
              <div style={{fontSize:11,color:CORAL,fontFamily:"'JetBrains Mono',monospace",marginBottom:8}}>BPI SCORE (0–10) — Lower is better</div>
              <svg width={chartW} height={chartH+30} style={{overflow:"visible"}}>
                {/* Grid lines */}
                {[0,2.5,5,7.5,10].map((v,i) => (
                  <g key={i}>
                    <line x1={0} y1={chartH - (v/maxBPI)*chartH} x2={chartW} y2={chartH - (v/maxBPI)*chartH} stroke={GRAY+"22"} strokeWidth="0.5"/>
                    <text x={-4} y={chartH - (v/maxBPI)*chartH+4} textAnchor="end" fill={GRAY} fontSize="9" fontFamily="monospace">{v}</text>
                  </g>
                ))}
                {/* Bars */}
                {data.bpi.map((val, i) => {
                  const h = (val/maxBPI)*chartH;
                  const x = i * (chartW/8) + 2;
                  return (
                    <g key={i}>
                      <rect x={x} y={chartH-h} width={barW} height={h} rx={3}
                        fill={val > 6 ? RED : val > 4 ? GOLD : GREEN} opacity={i===activeWeek?1:0.6}
                        style={{transition:"all 0.3s",cursor:"pointer"}}
                        onClick={() => setActiveWeek(i)}/>
                      <text x={x+barW/2} y={chartH+14} textAnchor="middle" fill={GRAY} fontSize="9" fontFamily="monospace">W{i+1}</text>
                      <text x={x+barW/2} y={chartH-h-4} textAnchor="middle" fill={WHITE} fontSize="9" fontFamily="monospace">{val}</text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div>
              <div style={{fontSize:11,color:GOLD,fontFamily:"'JetBrains Mono',monospace",marginBottom:8}}>ODI SCORE (0–100%) — Lower is better</div>
              <svg width={chartW} height={chartH+30} style={{overflow:"visible"}}>
                {[0,20,40,60,80].map((v,i) => (
                  <g key={i}>
                    <line x1={0} y1={chartH - (v/maxODI)*chartH} x2={chartW} y2={chartH - (v/maxODI)*chartH} stroke={GRAY+"22"} strokeWidth="0.5"/>
                    <text x={-4} y={chartH - (v/maxODI)*chartH+4} textAnchor="end" fill={GRAY} fontSize="9" fontFamily="monospace">{v}</text>
                  </g>
                ))}
                {data.odi.map((val, i) => {
                  const h = (val/maxODI)*chartH;
                  const x = i * (chartW/8) + 2;
                  return (
                    <g key={i}>
                      <rect x={x} y={chartH-h} width={barW} height={h} rx={3}
                        fill={val > 50 ? RED : val > 30 ? GOLD : GREEN} opacity={i===activeWeek?1:0.6}
                        style={{transition:"all 0.3s",cursor:"pointer"}}
                        onClick={() => setActiveWeek(i)}/>
                      <text x={x+barW/2} y={chartH+14} textAnchor="middle" fill={GRAY} fontSize="9" fontFamily="monospace">W{i+1}</text>
                      <text x={x+barW/2} y={chartH-h-4} textAnchor="middle" fill={WHITE} fontSize="9" fontFamily="monospace">{val}%</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        {/* Key outcome metrics */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
          {[
            { label: "Avg BPI Reduction", value: `${(data.bpi[0]-data.bpi[7]).toFixed(1)} pts`, sub: `${((data.bpi[0]-data.bpi[7])/data.bpi[0]*100).toFixed(0)}% improvement`, color: CORAL },
            { label: "Avg ODI Reduction", value: `${data.odi[0]-data.odi[7]} pts`, sub: `${((data.odi[0]-data.odi[7])/data.odi[0]*100).toFixed(0)}% improvement`, color: GOLD },
            { label: "Session Compliance", value: `${85 + Math.floor(Math.random()*10)}%`, sub: "≥28 of 32 sessions", color: GREEN },
            { label: "Opioid Taper Rate", value: `${55 + Math.floor(Math.random()*20)}%`, sub: "≥30% MME reduction", color: BLUE_ACCENT },
          ].map((m,i) => (
            <div key={i} style={{background:DARK2,borderRadius:10,padding:14,borderTop:`3px solid ${m.color}`}}>
              <div style={{fontSize:11,color:GRAY,fontFamily:"'JetBrains Mono',monospace",marginBottom:6}}>{m.label}</div>
              <div style={{fontSize:22,fontWeight:700,color:m.color}}>{m.value}</div>
              <div style={{fontSize:11,color:GRAY,marginTop:4}}>{m.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KnightsTourScene() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (playing && step < 63) {
      intervalRef.current = setInterval(() => {
        setStep(s => { if (s >= 63) { setPlaying(false); return 63; } return s + 1; });
      }, 350);
    }
    return () => clearInterval(intervalRef.current);
  }, [playing, step]);

  const visited = {};
  for (let i = 0; i <= step; i++) visited[`${TOUR_PATH[i][0]},${TOUR_PATH[i][1]}`] = i;
  const [kr, kc] = TOUR_PATH[step];
  const cellSize = 52;

  return (
    <div style={{display:"flex",gap:40,height:"100%",padding:"24px 32px",alignItems:"center"}}>
      <div style={{flex:"0 0 auto"}}>
        <div style={{marginBottom:16}}>
          <h2 style={{fontSize:24,fontWeight:700,color:WHITE,margin:"0 0 6px 0",fontFamily:"'Playfair Display',Georgia,serif"}}>Knight's Tour → Thermal Propagation</h2>
          <p style={{fontSize:13,color:GRAY,margin:0}}>Mathematical model for decubitus staging via tissue-plane signal traversal</p>
        </div>
        <div style={{position:"relative",background:DARK2,borderRadius:10,padding:8,border:`1px solid ${TEAL}33`}}>
          <div style={{display:"flex",marginLeft:28,marginBottom:4}}>
            {[..."ABCDEFGH"].map((l,i) => (
              <div key={i} style={{width:cellSize,textAlign:"center",fontSize:11,color:GRAY,fontFamily:"'JetBrains Mono',monospace"}}>{l}</div>
            ))}
          </div>
          {Array.from({length:8}).map((_,r) => (
            <div key={r} style={{display:"flex",alignItems:"center"}}>
              <div style={{width:24,textAlign:"center",fontSize:11,color:GRAY,fontFamily:"'JetBrains Mono',monospace"}}>{8-r}</div>
              {Array.from({length:8}).map((_,c) => {
                const key = `${r},${c}`;
                const isVisited = key in visited;
                const isCurrent = r===kr && c===kc;
                const isDark = (r+c)%2===1;
                let bg = isDark ? "#252D3A" : "#2D3748";
                if (isVisited) bg = thermalColor(visited[key], 63);
                return (
                  <div key={c} style={{
                    width:cellSize, height:cellSize, display:"flex", alignItems:"center", justifyContent:"center",
                    background:bg, position:"relative",
                    border: isCurrent ? `2px solid ${WHITE}` : "1px solid #1a1f2e",
                    borderRadius: 2, transition: "background 0.3s ease",
                  }}>
                    {isCurrent && <span style={{fontSize:28}}>♞</span>}
                    {isVisited && !isCurrent && <span style={{fontSize:10,color:"rgba(255,255,255,0.7)",fontFamily:"'JetBrains Mono',monospace"}}>{visited[key]+1}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:10,marginTop:14,alignItems:"center"}}>
          <button onClick={() => { setStep(0); setPlaying(false); }} style={{padding:"6px 16px",background:DARK3,color:WHITE,border:`1px solid ${GRAY}44`,borderRadius:6,cursor:"pointer",fontSize:12,fontFamily:"'JetBrains Mono',monospace"}}>Reset</button>
          <button onClick={() => setPlaying(!playing)} style={{padding:"6px 16px",background:playing?RED:GREEN,color:DARK,border:"none",borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"'JetBrains Mono',monospace"}}>{playing?"Pause":"Play Tour"}</button>
          <button onClick={() => step<63 && setStep(s=>s+1)} disabled={playing} style={{padding:"6px 16px",background:DARK3,color:WHITE,border:`1px solid ${GRAY}44`,borderRadius:6,cursor:"pointer",fontSize:12,opacity:playing?0.5:1,fontFamily:"'JetBrains Mono',monospace"}}>Step →</button>
          <span style={{fontSize:12,color:GRAY,marginLeft:8,fontFamily:"'JetBrains Mono',monospace"}}>Step {step+1}/64</span>
        </div>
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{background:DARK2,borderRadius:10,padding:24,border:`1px solid ${TEAL}22`,marginBottom:16}}>
          <h3 style={{fontSize:15,color:CORAL,margin:"0 0 12px 0",fontFamily:"'JetBrains Mono',monospace"}}>Clinical Mapping</h3>
          <div style={{fontSize:13,color:WHITE,lineHeight:1.8}}>
            <p style={{margin:"0 0 10px 0"}}>The <b>Knight's Tour</b> is a Hamiltonian path: the knight visits every square exactly once. This maps to thermal sensor propagation across tissue planes:</p>
            <div style={{display:"grid",gridTemplateColumns:"auto 1fr",gap:"6px 14px",fontSize:12,color:GRAY}}>
              <span style={{color:TEAL}}>Board Square</span><span>= Tissue region / dermatome</span>
              <span style={{color:TEAL}}>Knight Position</span><span>= Active thermal sensor location</span>
              <span style={{color:TEAL}}>Visit Order</span><span>= Signal propagation sequence</span>
              <span style={{color:TEAL}}>L-Shaped Move</span><span>= Non-contiguous tissue conduction path</span>
              <span style={{color:TEAL}}>Thermal Gradient</span><span>= Perfusion change → ulcer staging</span>
            </div>
          </div>
        </div>
        <div style={{background:DARK2,borderRadius:10,padding:24,border:`1px solid ${CORAL}22`}}>
          <h3 style={{fontSize:15,color:GOLD,margin:"0 0 12px 0",fontFamily:"'JetBrains Mono',monospace"}}>Thermal Scale</h3>
          <div style={{display:"flex",height:20,borderRadius:4,overflow:"hidden",marginBottom:10}}>
            {Array.from({length:40}).map((_,i) => (
              <div key={i} style={{flex:1,background:thermalColor(i,39)}}/>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:GRAY,fontFamily:"'JetBrains Mono',monospace"}}>
            <span>Normal (cool)</span><span>Stage I</span><span>Stage II–III</span><span>Stage IV (hot)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function NABSScene() {
  const [scanProgress, setScanProgress] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    if (scanning && scanProgress < 100) {
      const t = setTimeout(() => {
        setScanProgress(p => {
          const next = p + 2;
          if (next === 30) setAlerts(a => [...a, { level: "info", msg: "Sacral region scan initiated — baseline thermal map acquired", time: "00:04:12" }]);
          if (next === 56) setAlerts(a => [...a, { level: "warn", msg: "Elevated ΔT detected: Left trochanter +1.8°C above contralateral", time: "00:07:38" }]);
          if (next === 78) setAlerts(a => [...a, { level: "alert", msg: "CNN classification: Stage I pressure injury probability 0.87 — recommend repositioning", time: "00:10:51" }]);
          if (next >= 100) setScanning(false);
          return Math.min(next, 100);
        });
      }, 120);
      return () => clearTimeout(t);
    }
  }, [scanning, scanProgress]);

  const startScan = () => { setScanProgress(0); setAlerts([]); setScanning(true); };

  const thermalGrid = Array.from({length:12}, (_, r) =>
    Array.from({length:8}, (_, c) => {
      const base = 33 + Math.sin(r*0.5)*1.5 + Math.cos(c*0.7)*1.2;
      const hotspot = (r>=4&&r<=7&&c>=2&&c<=4) ? 2.5*(scanProgress/100) : 0;
      return base + hotspot + (Math.random()*0.3);
    })
  );

  return (
    <div style={{display:"flex",gap:32,height:"100%",padding:"24px 32px",alignItems:"flex-start"}}>
      <div style={{flex:"0 0 340px"}}>
        <h2 style={{fontSize:24,fontWeight:700,color:WHITE,margin:"0 0 6px 0",fontFamily:"'Playfair Display',Georgia,serif"}}>NABS Platform</h2>
        <p style={{fontSize:13,color:GRAY,margin:"0 0 20px 0"}}>Non-Ambulatory Bathing System — Thermal Imaging & CNN Analysis</p>
        <div style={{background:DARK2,borderRadius:10,padding:16,border:`1px solid ${TEAL}33`,marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <span style={{fontSize:12,color:TEAL,fontFamily:"'JetBrains Mono',monospace"}}>THERMAL MAP — Posterior</span>
            <span style={{fontSize:11,color:scanProgress>=78?RED:scanProgress>=56?GOLD:GREEN,fontFamily:"'JetBrains Mono',monospace"}}>
              {scanProgress>=78?"⚠ ALERT":scanProgress>=56?"△ ELEVATED":"● NORMAL"}
            </span>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(8,1fr)",gap:2,marginBottom:10}}>
            {thermalGrid.flat().map((temp, i) => {
              const t = (temp - 31) / 7;
              const r = Math.min(255, Math.round(t * 400));
              const g = Math.round(Math.max(0, 180 - t * 250));
              const b = Math.round(Math.max(0, 220 - t * 300));
              return <div key={i} style={{aspectRatio:"1",borderRadius:2,background:`rgb(${r},${g},${b})`,transition:"background 0.3s"}}/>;
            })}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:GRAY,fontFamily:"'JetBrains Mono',monospace"}}>
            <span>31°C</span><span>34°C</span><span>37°C</span><span>38°C+</span>
          </div>
        </div>
        <button onClick={startScan} disabled={scanning} style={{
          width:"100%",padding:"10px",background:scanning?DARK3:`linear-gradient(135deg,${TEAL},${CORAL})`,
          color:WHITE,border:"none",borderRadius:8,cursor:scanning?"default":"pointer",fontSize:13,fontWeight:600,
          fontFamily:"'JetBrains Mono',monospace",opacity:scanning?0.6:1
        }}>{scanning?`Scanning... ${scanProgress}%`:"▶ Start Thermal Scan"}</button>
      </div>

      <div style={{flex:1,minWidth:0}}>
        <div style={{background:DARK2,borderRadius:10,padding:20,border:`1px solid ${TEAL}22`,marginBottom:16}}>
          <h3 style={{fontSize:14,color:CORAL,margin:"0 0 14px 0",fontFamily:"'JetBrains Mono',monospace"}}>CNN Analysis Pipeline</h3>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            {[
              {label:"Thermal\nCapture",icon:"📷",active:scanProgress>0},
              {label:"Pre-\nProcess",icon:"⚙️",active:scanProgress>20},
              {label:"CNN\nInference",icon:"🧠",active:scanProgress>40},
              {label:"Stage\nClassify",icon:"📊",active:scanProgress>60},
              {label:"Clinical\nAlert",icon:"🔔",active:scanProgress>75},
            ].map((s,i) => (
              <div key={i} style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{
                  padding:"10px 14px",borderRadius:8,textAlign:"center",fontSize:11,lineHeight:1.4,
                  background:s.active?`${TEAL}33`:DARK3,border:`1px solid ${s.active?TEAL:GRAY}44`,
                  color:s.active?WHITE:GRAY,transition:"all 0.5s",minWidth:64,
                  fontFamily:"'JetBrains Mono',monospace",whiteSpace:"pre-line"
                }}>
                  <div style={{fontSize:18,marginBottom:4}}>{s.icon}</div>{s.label}
                </div>
                {i<4 && <span style={{color:s.active?TEAL:GRAY+"44",fontSize:16}}>→</span>}
              </div>
            ))}
          </div>
        </div>
        <div style={{background:DARK2,borderRadius:10,padding:20,border:`1px solid ${GOLD}22`,marginBottom:16}}>
          <h3 style={{fontSize:14,color:GOLD,margin:"0 0 12px 0",fontFamily:"'JetBrains Mono',monospace"}}>Decubitus Staging</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
            {[
              {stage:"I",desc:"Non-blanchable erythema",color:"#3FB950",dt:"ΔT +0.5–1.5°C"},
              {stage:"II",desc:"Partial-thickness loss",color:GOLD,dt:"ΔT +1.5–2.5°C"},
              {stage:"III",desc:"Full-thickness tissue loss",color:"#F0883E",dt:"ΔT +2.5–3.5°C"},
              {stage:"IV",desc:"Bone/tendon exposure",color:RED,dt:"ΔT >3.5°C"},
            ].map(s => (
              <div key={s.stage} style={{background:DARK3,borderRadius:8,padding:10,borderLeft:`3px solid ${s.color}`}}>
                <div style={{fontSize:16,fontWeight:800,color:s.color,fontFamily:"'JetBrains Mono',monospace"}}>Stage {s.stage}</div>
                <div style={{fontSize:10,color:GRAY,lineHeight:1.5,margin:"4px 0"}}>{s.desc}</div>
                <div style={{fontSize:10,color:s.color,fontFamily:"'JetBrains Mono',monospace"}}>{s.dt}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{background:DARK2,borderRadius:10,padding:20,border:`1px solid ${GREEN}22`}}>
          <h3 style={{fontSize:14,color:GREEN,margin:"0 0 12px 0",fontFamily:"'JetBrains Mono',monospace"}}>Live Alert Feed</h3>
          <div style={{minHeight:70}}>
            {alerts.length === 0 && <div style={{fontSize:12,color:GRAY,fontStyle:"italic"}}>Awaiting scan data...</div>}
            {alerts.map((a, i) => (
              <div key={i} style={{display:"flex",gap:10,padding:"6px 0",borderBottom:`1px solid ${DARK3}`,fontSize:12,lineHeight:1.5}}>
                <span style={{color:a.level==="alert"?RED:a.level==="warn"?GOLD:BLUE_ACCENT,fontFamily:"'JetBrains Mono',monospace",flexShrink:0}}>[{a.time}]</span>
                <span style={{color:a.level==="alert"?RED:a.level==="warn"?GOLD:WHITE}}>{a.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TCMScene() {
  const [selected, setSelected] = useState(null);
  const data = selected ? MERIDIANS[selected] : null;

  return (
    <div style={{display:"flex",gap:32,height:"100%",padding:"24px 32px",alignItems:"flex-start"}}>
      <div style={{flex:"0 0 320px"}}>
        <h2 style={{fontSize:24,fontWeight:700,color:WHITE,margin:"0 0 6px 0",fontFamily:"'Playfair Display',Georgia,serif"}}>TCM Meridian Predictor</h2>
        <p style={{fontSize:13,color:GRAY,margin:"0 0 20px 0"}}>Injury-to-meridian mapping for integrative pain treatment</p>
        <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
          {Object.keys(MERIDIANS).map(injury => (
            <button key={injury} onClick={() => setSelected(injury)} style={{
              padding:"12px 16px",background:selected===injury?`${MERIDIANS[injury].color}22`:DARK2,
              border:`1px solid ${selected===injury?MERIDIANS[injury].color:GRAY+"33"}`,
              borderRadius:8,color:selected===injury?MERIDIANS[injury].color:WHITE,
              cursor:"pointer",textAlign:"left",fontSize:13,fontFamily:"'JetBrains Mono',monospace",transition:"all 0.3s"
            }}>{injury}</button>
          ))}
        </div>
        {data && (
          <div style={{background:DARK2,borderRadius:10,padding:16,border:`1px solid ${data.color}33`,animation:"fadeIn 0.4s ease"}}>
            <div style={{fontSize:14,fontWeight:700,color:data.color,marginBottom:8,fontFamily:"'JetBrains Mono',monospace"}}>{data.name}</div>
            <div style={{fontSize:12,color:GRAY,lineHeight:1.7,marginBottom:12}}>{data.desc}</div>
            <div style={{fontSize:12,color:WHITE,fontFamily:"'JetBrains Mono',monospace"}}>
              <div style={{color:GRAY,marginBottom:6}}>Recommended Points:</div>
              {data.points.map((pt,i) => (
                <div key={i} style={{padding:"3px 0",borderBottom:`1px solid ${DARK3}`}}>
                  <span style={{color:data.color}}>●</span> {pt}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <div style={{flex:1,display:"flex",justifyContent:"center",alignItems:"center"}}>
        <svg viewBox="0 0 100 100" style={{width:"100%",maxWidth:420,maxHeight:"90%"}}>
          <defs>
            <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={TEAL} stopOpacity="0.3"/>
              <stop offset="100%" stopColor={TEAL} stopOpacity="0.1"/>
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="10" rx="7" ry="8" fill="url(#bodyGrad)" stroke={TEAL} strokeWidth="0.4" opacity="0.8"/>
          <rect x="47" y="17" width="6" height="4" fill="url(#bodyGrad)" stroke={TEAL} strokeWidth="0.3" opacity="0.6"/>
          <path d="M38 21 L62 21 L64 50 L60 55 L40 55 L36 50 Z" fill="url(#bodyGrad)" stroke={TEAL} strokeWidth="0.4" opacity="0.8"/>
          <path d="M38 22 L28 28 L22 45 L20 58 L23 58 L26 46 L32 30 L38 24" fill="url(#bodyGrad)" stroke={TEAL} strokeWidth="0.3" opacity="0.6"/>
          <path d="M62 22 L72 28 L78 45 L80 58 L77 58 L74 46 L68 30 L62 24" fill="url(#bodyGrad)" stroke={TEAL} strokeWidth="0.3" opacity="0.6"/>
          <path d="M42 55 L40 70 L38 85 L36 95 L42 95 L43 85 L44 70 L46 55" fill="url(#bodyGrad)" stroke={TEAL} strokeWidth="0.3" opacity="0.6"/>
          <path d="M54 55 L56 70 L58 85 L60 95 L54 95 L53 85 L52 70 L50 55" fill="url(#bodyGrad)" stroke={TEAL} strokeWidth="0.3" opacity="0.6"/>
          {data && (
            <g>
              <polyline points={data.path.map(([x,y]) => `${x},${y}`).join(" ")}
                fill="none" stroke={data.color} strokeWidth="1" strokeDasharray="2,1" opacity="0.9"/>
              {data.path.filter((_,i) => i % 2 === 0).map(([x,y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="1.8" fill={data.color} opacity="0.9">
                    <animate attributeName="r" values="1.5;2.2;1.5" dur="2s" repeatCount="indefinite"/>
                  </circle>
                  <circle cx={x} cy={y} r="3" fill="none" stroke={data.color} strokeWidth="0.3" opacity="0.4">
                    <animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/>
                    <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"/>
                  </circle>
                </g>
              ))}
            </g>
          )}
          {!data && <text x="50" y="60" textAnchor="middle" fill={GRAY} fontSize="3" fontFamily="monospace">Select an injury type to visualize meridian pathways</text>}
        </svg>
      </div>
    </div>
  );
}

function IntegrationScene() {
  const [activeFlow, setActiveFlow] = useState(null);

  const flows = [
    {
      id: "patient-journey",
      label: "Patient Journey",
      color: CORAL,
      desc: "A chronic pain patient enters PMSG, completes the 8-week curriculum. If non-ambulatory, NABS performs thermal scans during bathing, detecting early-stage pressure injuries. TCM meridian protocols from the Predictor are incorporated into their individualized sessions. All outcome data — BPI, ODI, opioid tapering, thermal scans, attendance — flows to GeoCode for population-level mapping.",
      nodes: ["pmsg","nabs","tcm","geo"],
    },
    {
      id: "early-detection",
      label: "Early Detection Loop",
      color: TEAL,
      desc: "NABS captures thermal data during routine bathing. CNN classifies Stage I pressure injuries before clinical visibility. This thermal telemetry also maps to TCM meridian pathways — elevated thermal signatures along the Bladder meridian correlate with qi stagnation patterns identified by the Meridian Predictor. Treatment recommendations feed back into the patient's PMSG session plan.",
      nodes: ["nabs","tcm","pmsg"],
    },
    {
      id: "relapse-surveillance",
      label: "Relapse Surveillance",
      color: GREEN,
      desc: "GeoCode integrates wearable telemetry — heart rate, galvanic skin response, GPS — with PMSG attendance and outcome data. If a patient's wearable detects elevated physiological stress in a known high-risk census tract, and PMSG attendance has dropped, GeoCode flags a relapse risk. Clinicians receive a proactive alert before crisis presentation. At the population level, this reveals geographic clustering patterns that guide resource deployment across Lucas County.",
      nodes: ["geo","pmsg","nabs"],
    },
    {
      id: "outcome-feedback",
      label: "Outcome Feedback Cycle",
      color: GOLD,
      desc: "PMSG generates BPI/ODI trajectories per cohort. GeoCode maps these outcomes by census tract, revealing which neighborhoods show the strongest response to integrative treatment. NABS contributes wound-prevention metrics. TCM tracks acupoint protocol effectiveness. This closed feedback loop continuously refines the curriculum, the device algorithms, and the geospatial risk models simultaneously.",
      nodes: ["pmsg","geo","nabs","tcm"],
    },
  ];

  const nodePositions = {
    pmsg: { x: 50, y: 12, label: "PMSG", sub: "Pain Management\nSupport Group", color: CORAL },
    nabs: { x: 12, y: 52, label: "NABS", sub: "Non-Ambulatory\nBathing System", color: TEAL },
    tcm: { x: 88, y: 52, label: "TCM", sub: "Meridian\nPredictor", color: GOLD },
    geo: { x: 50, y: 85, label: "GeoCode", sub: "Geospatial\nAnalytics", color: GREEN },
  };

  const activeNodes = activeFlow ? flows.find(f=>f.id===activeFlow)?.nodes || [] : [];

  return (
    <div style={{display:"flex",gap:24,height:"100%",padding:"20px 28px",alignItems:"flex-start"}}>
      <div style={{flex:"0 0 320px"}}>
        <h2 style={{fontSize:22,fontWeight:700,color:WHITE,margin:"0 0 4px 0",fontFamily:"'Playfair Display',Georgia,serif"}}>How It All Connects</h2>
        <p style={{fontSize:13,color:GRAY,margin:"0 0 16px 0"}}>PMSG · NABS · GeoCode · TCM — unified by data flow</p>

        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {flows.map(f => (
            <button key={f.id} onClick={() => setActiveFlow(activeFlow===f.id?null:f.id)} style={{
              padding:"12px 14px",background:activeFlow===f.id?`${f.color}22`:DARK2,textAlign:"left",
              border:`1px solid ${activeFlow===f.id?f.color:GRAY+"33"}`,borderRadius:8,cursor:"pointer",
              color:activeFlow===f.id?f.color:WHITE,fontSize:13,fontFamily:"'JetBrains Mono',monospace",transition:"all 0.3s"
            }}>{f.label}</button>
          ))}
        </div>

        {activeFlow && (
          <div style={{background:DARK2,borderRadius:10,padding:16,marginTop:12,
            border:`1px solid ${flows.find(f=>f.id===activeFlow).color}33`,animation:"fadeIn 0.4s ease"}}>
            <div style={{fontSize:12,color:WHITE,lineHeight:1.8}}>
              {flows.find(f=>f.id===activeFlow).desc}
            </div>
          </div>
        )}
      </div>

      <div style={{flex:1,display:"flex",justifyContent:"center",alignItems:"center"}}>
        <svg viewBox="0 0 100 100" style={{width:"100%",maxWidth:480,maxHeight:"90%"}}>
          {/* Connection lines between all nodes */}
          {[["pmsg","nabs"],["pmsg","tcm"],["pmsg","geo"],["nabs","geo"],["nabs","tcm"],["tcm","geo"]].map(([a,b],i) => {
            const na = nodePositions[a], nb = nodePositions[b];
            const isActive = activeNodes.includes(a) && activeNodes.includes(b);
            return (
              <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y}
                stroke={isActive ? (flows.find(f=>f.id===activeFlow)?.color || GRAY) : GRAY}
                strokeWidth={isActive ? "0.8" : "0.3"}
                strokeDasharray={isActive ? "none" : "2,2"} opacity={isActive ? 0.8 : 0.2}
                style={{transition:"all 0.4s"}}/>
            );
          })}
          {/* Center hub */}
          <circle cx="50" cy="48" r="8" fill={DARK2} stroke={CORAL} strokeWidth="0.4" opacity="0.6"/>
          <text x="50" y="46" textAnchor="middle" fill={CORAL} fontSize="3" fontFamily="monospace" fontWeight="bold">EDMHS</text>
          <text x="50" y="50" textAnchor="middle" fill={GRAY} fontSize="2.2" fontFamily="monospace">× EFE</text>
          {/* Nodes */}
          {Object.entries(nodePositions).map(([id, n]) => {
            const isActive = activeNodes.includes(id);
            return (
              <g key={id}>
                <circle cx={n.x} cy={n.y} r="10" fill={isActive?`${n.color}33`:DARK2}
                  stroke={n.color} strokeWidth={isActive?"1.2":"0.5"} style={{transition:"all 0.4s"}}/>
                {isActive && <circle cx={n.x} cy={n.y} r="12" fill="none" stroke={n.color} strokeWidth="0.3" opacity="0.4">
                  <animate attributeName="r" values="11;14;11" dur="2s" repeatCount="indefinite"/>
                  <animate attributeName="opacity" values="0.4;0;0.4" dur="2s" repeatCount="indefinite"/>
                </circle>}
                <text x={n.x} y={n.y-2} textAnchor="middle" fill={n.color} fontSize="4" fontWeight="bold" fontFamily="monospace">{n.label}</text>
                {n.sub.split("\n").map((line, i) => (
                  <text key={i} x={n.x} y={n.y+2.5+i*3} textAnchor="middle" fill={GRAY} fontSize="2.2" fontFamily="monospace">{line}</text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function ClosingScene() {
  const [show, setShow] = useState(false);
  useEffect(() => { setTimeout(() => setShow(true), 300); }, []);
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",opacity:show?1:0,transition:"opacity 1.5s ease",padding:40}}>
      <div style={{fontSize:42,fontWeight:800,background:`linear-gradient(135deg, ${TEAL}, ${CORAL})`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",textAlign:"center",lineHeight:1.2,margin:0,fontFamily:"'Playfair Display',Georgia,serif"}}>Where Medicine Meets<br/>Human Potential</div>
      <div style={{width:60,height:3,background:`linear-gradient(90deg,${TEAL},${CORAL})`,margin:"28px 0"}}/>
      <p style={{fontSize:16,color:GRAY,maxWidth:600,textAlign:"center",lineHeight:1.8,margin:"0 0 32px 0"}}>
        EDMHS and Empowering For Excellence are building the clinical infrastructure that Northwest Ohio's pain patients — and communities nationwide — have been waiting for.
      </p>
      <div style={{display:"flex",gap:28,marginBottom:32,flexWrap:"wrap",justifyContent:"center"}}>
        {[
          { label: "PMSG", val: "32 Sessions", sub: "8-week curriculum", color: CORAL },
          { label: "NABS", val: "CNN-Powered", sub: "Thermal staging", color: TEAL },
          { label: "TCM", val: "4+ Meridians", sub: "Injury-mapped Rx", color: GOLD },
          { label: "GeoCode", val: "Census-Tract", sub: "Population analytics", color: GREEN },
        ].map(item => (
          <div key={item.label} style={{textAlign:"center",minWidth:100}}>
            <div style={{fontSize:11,color:item.color,fontFamily:"'JetBrains Mono',monospace",marginBottom:4}}>{item.label}</div>
            <div style={{fontSize:18,fontWeight:700,color:WHITE}}>{item.val}</div>
            <div style={{fontSize:11,color:GRAY}}>{item.sub}</div>
          </div>
        ))}
      </div>
      <div style={{padding:"10px 28px",border:`1px solid ${CORAL}`,borderRadius:8,color:CORAL,fontSize:14,fontFamily:"'JetBrains Mono',monospace"}}>
        Darrell A. Hall, MD, MSCIS &nbsp;·&nbsp; EDMHS &nbsp;·&nbsp; Toledo, Ohio
      </div>
    </div>
  );
}

// === MAIN APP ===
const SCENES = [
  { id: "title", label: "Introduction", component: TitleScene },
  { id: "pmsg", label: "PMSG", component: PMSGScene },
  { id: "knight", label: "Knight's Tour", component: KnightsTourScene },
  { id: "nabs", label: "NABS Platform", component: NABSScene },
  { id: "tcm", label: "TCM Meridian", component: TCMScene },
  { id: "integration", label: "Ecosystem", component: IntegrationScene },
  { id: "closing", label: "Closing", component: ClosingScene },
];

export default function App() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const Scene = SCENES[sceneIdx].component;

  return (
    <div style={{width:"100%",height:"100vh",background:DARK,color:WHITE,fontFamily:"'Segoe UI','Helvetica Neue',sans-serif",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Playfair+Display:wght@700;800&display=swap');
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        * { box-sizing: border-box; }
        button:hover { filter: brightness(1.1); }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${DARK}; }
        ::-webkit-scrollbar-thumb { background: ${GRAY}44; border-radius: 3px; }
      `}</style>
      <div style={{display:"flex",alignItems:"center",gap:0,padding:"0 16px",borderBottom:`1px solid ${DARK3}`,flexShrink:0}}>
        {SCENES.map((s, i) => (
          <button key={s.id} onClick={() => setSceneIdx(i)} style={{
            padding:"12px 14px",background:"none",border:"none",borderBottom:`2px solid ${i===sceneIdx?CORAL:"transparent"}`,
            color:i===sceneIdx?WHITE:GRAY,cursor:"pointer",fontSize:11,fontFamily:"'JetBrains Mono',monospace",
            transition:"all 0.3s",letterSpacing:0.5
          }}>
            <span style={{opacity:0.4,marginRight:5}}>{String(i+1).padStart(2,"0")}</span>{s.label}
          </button>
        ))}
        <div style={{flex:1}}/>
        <span style={{fontSize:10,color:GRAY,fontFamily:"'JetBrains Mono',monospace"}}>EDMHS Technical Demo v2.0</span>
      </div>
      <div style={{flex:1,overflow:"auto",position:"relative"}}>
        <div key={sceneIdx} style={{height:"100%",animation:"fadeIn 0.5s ease"}}>
          <Scene />
        </div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 24px",borderTop:`1px solid ${DARK3}`,flexShrink:0}}>
        <button onClick={() => setSceneIdx(Math.max(0,sceneIdx-1))} disabled={sceneIdx===0} style={{
          padding:"8px 20px",background:DARK2,color:sceneIdx===0?GRAY+"44":WHITE,border:`1px solid ${GRAY}33`,
          borderRadius:6,cursor:sceneIdx===0?"default":"pointer",fontSize:12,fontFamily:"'JetBrains Mono',monospace"
        }}>← Previous</button>
        <div style={{display:"flex",gap:6}}>
          {SCENES.map((_, i) => (
            <div key={i} onClick={() => setSceneIdx(i)} style={{
              width:i===sceneIdx?24:8,height:8,borderRadius:4,
              background:i===sceneIdx?CORAL:GRAY+"44",cursor:"pointer",transition:"all 0.3s"
            }}/>
          ))}
        </div>
        <button onClick={() => setSceneIdx(Math.min(SCENES.length-1,sceneIdx+1))} disabled={sceneIdx===SCENES.length-1} style={{
          padding:"8px 20px",background:sceneIdx===SCENES.length-1?DARK2:`linear-gradient(135deg,${TEAL},${CORAL})`,
          color:WHITE,border:"none",borderRadius:6,cursor:sceneIdx===SCENES.length-1?"default":"pointer",
          fontSize:12,fontFamily:"'JetBrains Mono',monospace",opacity:sceneIdx===SCENES.length-1?0.4:1
        }}>Next →</button>
      </div>
    </div>
  );
}
