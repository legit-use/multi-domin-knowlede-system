import React from 'react';
import './RobotAnimation.css';

export const GLOW  = { coding:'0,200,255', cooking:'255,160,0', business:'0,255,140', science:'200,80,255' };
export const COLOR = { coding:'#00c8ff',   cooking:'#ffa000',   business:'#00ff8c',   science:'#c850ff'   };

/* ══════════════════════════════════════════════════════════════
   HUD ORB — glowing blue tech circle with rings, tick marks,
   arc segments, lens flares, bright white core.
   Pulses and expands when talking.
══════════════════════════════════════════════════════════════ */
export function HologramRobot({ domain, isTyping = false, isSpeaking = false, size = 280 }) {
  const color = COLOR[domain] || '#00c8ff';
  const glow  = GLOW[domain]  || '0,200,255';
  const talking = isTyping || isSpeaking;
  const cx = size / 2;
  const cy = size / 2;

  // Generate tick marks around outer ring
  const ticks = [];
  for (let i = 0; i < 72; i++) {
    const angle = (i * 5 * Math.PI) / 180;
    const isMajor = i % 9 === 0;
    const r1 = cx * 0.88;
    const r2 = cx * (isMajor ? 0.78 : 0.82);
    ticks.push({
      x1: cx + r1 * Math.cos(angle), y1: cy + r1 * Math.sin(angle),
      x2: cx + r2 * Math.cos(angle), y2: cy + r2 * Math.sin(angle),
      major: isMajor,
    });
  }

  // Arc segment positions (like the bracket arcs in the image)
  const arcSegs = [
    { start: -10, end: 80,  r: cx * 0.91 },
    { start: 95,  end: 175, r: cx * 0.91 },
    { start: 190, end: 260, r: cx * 0.91 },
    { start: 275, end: 350, r: cx * 0.91 },
  ];

  function describeArc(cx, cy, r, startDeg, endDeg) {
    const s = (startDeg * Math.PI) / 180;
    const e = (endDeg   * Math.PI) / 180;
    const x1 = cx + r * Math.cos(s); const y1 = cy + r * Math.sin(s);
    const x2 = cx + r * Math.cos(e); const y2 = cy + r * Math.sin(e);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  }

  return (
    <div
      className={`hud-orb-wrap ${talking ? 'hud-orb-talking' : 'hud-orb-idle'}`}
      style={{ '--glow-rgb': glow, '--orb-color': color, width: size, height: size, position: 'relative' }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible', display: 'block' }}>
        <defs>
          {/* Core radial gradient — white hot center */}
          <radialGradient id={`core-${domain}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#ffffff" stopOpacity="1"/>
            <stop offset="25%"  stopColor={color}   stopOpacity="0.9"/>
            <stop offset="60%"  stopColor={`rgba(${glow},0.4)`} stopOpacity="0.5"/>
            <stop offset="100%" stopColor="transparent" stopOpacity="0"/>
          </radialGradient>
          {/* Outer ring gradient */}
          <radialGradient id={`ring-${domain}`} cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="transparent"/>
            <stop offset="85%" stopColor={`rgba(${glow},0.15)`}/>
            <stop offset="100%" stopColor="transparent"/>
          </radialGradient>
          {/* Glow filter */}
          <filter id={`orb-glow-${domain}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id={`orb-glow-strong-${domain}`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id={`core-glow-${domain}`} x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="14" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* ── Outermost faint halo ── */}
        <circle cx={cx} cy={cy} r={cx * 0.97} fill="none"
          stroke={`rgba(${glow},0.12)`} strokeWidth="1"/>

        {/* ── Outer glow ring (background fill) ── */}
        <circle cx={cx} cy={cy} r={cx * 0.88} fill={`url(#ring-${domain})`}/>

        {/* ── Tick marks ── */}
        {ticks.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
            stroke={color} strokeWidth={t.major ? 2 : 0.8}
            opacity={t.major ? 0.9 : 0.45}/>
        ))}

        {/* ── Arc bracket segments ── */}
        {arcSegs.map((seg, i) => (
          <path key={i} d={describeArc(cx, cy, seg.r, seg.start, seg.end)}
            fill="none" stroke={color} strokeWidth="3.5"
            strokeLinecap="round" opacity="0.9"
            filter={`url(#orb-glow-${domain})`}
            className="arc-seg"/>
        ))}

        {/* ── Rotating outer dashed ring ── */}
        <circle cx={cx} cy={cy} r={cx * 0.84}
          fill="none" stroke={`rgba(${glow},0.35)`} strokeWidth="1"
          strokeDasharray="4 6"
          className="ring-spin-slow"/>

        {/* ── Middle ring ── */}
        <circle cx={cx} cy={cy} r={cx * 0.72}
          fill="none" stroke={color} strokeWidth="2.5" opacity="0.8"
          filter={`url(#orb-glow-${domain})`}
          className="ring-pulse"/>

        {/* ── Inner ring ── */}
        <circle cx={cx} cy={cy} r={cx * 0.60}
          fill="none" stroke={color} strokeWidth="1.5" opacity="0.6"
          strokeDasharray="8 4"
          className="ring-spin-rev"/>

        {/* ── Horizontal lens flare lines ── */}
        <line x1={cx - cx * 0.95} y1={cy} x2={cx - cx * 0.75} y2={cy}
          stroke={color} strokeWidth="1.5" opacity="0.7"
          filter={`url(#orb-glow-${domain})`}/>
        <line x1={cx + cx * 0.75} y1={cy} x2={cx + cx * 0.95} y2={cy}
          stroke={color} strokeWidth="1.5" opacity="0.7"
          filter={`url(#orb-glow-${domain})`}/>
        {/* Thin extended flare */}
        <line x1={cx - cx * 1.1} y1={cy} x2={cx - cx * 0.96} y2={cy}
          stroke={color} strokeWidth="0.6" opacity="0.4"/>
        <line x1={cx + cx * 0.96} y1={cy} x2={cx + cx * 1.1} y2={cy}
          stroke={color} strokeWidth="0.6" opacity="0.4"/>

        {/* ── Diagonal cross flares ── */}
        {[45, 135].map((deg, i) => {
          const rad = (deg * Math.PI) / 180;
          const len = cx * 0.18;
          return (
            <g key={i}>
              <line x1={cx - len * Math.cos(rad)} y1={cy - len * Math.sin(rad)}
                    x2={cx + len * Math.cos(rad)} y2={cy + len * Math.sin(rad)}
                stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" opacity="0.5"/>
            </g>
          );
        })}

        {/* ── Core glow blob ── */}
        <circle cx={cx} cy={cy} r={cx * 0.42}
          fill={`rgba(${glow},0.18)`}
          filter={`url(#core-glow-${domain})`}
          className="core-breathe"/>

        {/* ── Inner bright core ── */}
        <circle cx={cx} cy={cy} r={cx * 0.38}
          fill={`url(#core-${domain})`}
          filter={`url(#orb-glow-strong-${domain})`}
          className="core-breathe"/>

        {/* ── White hot center ── */}
        <circle cx={cx} cy={cy} r={cx * 0.14}
          fill="#ffffff" opacity="0.95"
          filter={`url(#orb-glow-strong-${domain})`}
          className="core-hot"/>

        {/* ── Talking waveform bars (visible when talking) ── */}
        {talking && [-40,-28,-16,-4,8,20,32,44].map((offset, i) => {
          const h = 10 + Math.sin(i * 1.3) * 18;
          return (
            <rect key={i}
              x={cx + offset - 3} y={cy - h / 2}
              width="5" height={h} rx="2.5"
              fill={color} opacity="0.85"
              className={`wave-bar wave-bar-${i}`}
              filter={`url(#orb-glow-${domain})`}/>
          );
        })}

        {/* ── Corner bracket marks (like HUD UI) ── */}
        {[
          { x: cx - cx*0.62, y: cy - cx*0.62, rot: 0   },
          { x: cx + cx*0.62, y: cy - cx*0.62, rot: 90  },
          { x: cx + cx*0.62, y: cy + cx*0.62, rot: 180 },
          { x: cx - cx*0.62, y: cy + cx*0.62, rot: 270 },
        ].map((b, i) => (
          <g key={i} transform={`rotate(${b.rot},${cx},${cy})`}>
            <line x1={b.x} y1={b.y} x2={b.x + 14} y2={b.y}
              stroke={color} strokeWidth="2" opacity="0.7"/>
            <line x1={b.x} y1={b.y} x2={b.x} y2={b.y + 14}
              stroke={color} strokeWidth="2" opacity="0.7"/>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ── Starfield ── */
export function StarfieldBackground() {
  return (
    <div className="starfield">
      {[...Array(100)].map((_,i) => {
        const s = Math.random()*2.5+0.4;
        return <div key={i} className="star" style={{
          left:`${Math.random()*100}%`, top:`${Math.random()*100}%`,
          width:`${s}px`, height:`${s}px`,
          animationDuration:`${2+Math.random()*5}s`, animationDelay:`${Math.random()*7}s`,
        }}/>;
      })}
    </div>
  );
}

/* ── Neon Grid ── */
export function NeonGrid({ domain }) {
  return (
    <div className="neon-grid">
      <div className="neon-grid-inner" style={{ '--grid-color': GLOW[domain]||'0,200,255' }}/>
    </div>
  );
}

/* ── Particles ── */
export function ParticleBackground({ domain }) {
  const shades = {
    coding:['#00c8ff','#40d8ff','#80e8ff'],
    cooking:['#ffa000','#ffc040','#ffe080'],
    business:['#00ff8c','#40ffb0','#80ffc8'],
    science:['#c850ff','#d870ff','#e8a0ff'],
  };
  const colors = shades[domain]||shades.coding;
  return (
    <div className="particle-container">
      {[...Array(22)].map((_,i) => (
        <div key={i} className="particle" style={{
          left:`${Math.random()*100}%`, animationDelay:`${Math.random()*8}s`,
          animationDuration:`${6+Math.random()*10}s`,
          backgroundColor:colors[Math.floor(Math.random()*colors.length)],
          width:`${3+Math.random()*5}px`, height:`${3+Math.random()*5}px`,
        }}/>
      ))}
    </div>
  );
}

/* ── Gear Typing Indicator ── */
export function RobotTypingIndicator({ domain }) {
  const color = COLOR[domain]||'#00c8ff';
  return (
    <div className="robot-typing">
      <div className="typing-gears">
        <div className="gear gear-1" style={{ borderColor:color }}>
          {[...Array(4)].map((_,i)=><div key={i} className="gear-tooth" style={{ backgroundColor:color }}/>)}
        </div>
        <div className="gear gear-2" style={{ borderColor:color }}>
          {[...Array(3)].map((_,i)=><div key={i} className="gear-tooth" style={{ backgroundColor:color }}/>)}
        </div>
      </div>
      <span className="typing-text" style={{ color }}>Processing…</span>
    </div>
  );
}

/* ── Holographic Button ── */
export function HolographicButton({ children, onClick, disabled, style, className }) {
  return (
    <button onClick={onClick} disabled={disabled} className={`holographic-button ${className||''}`} style={style}>
      <span style={{ position:'relative', zIndex:1 }}>{children}</span>
      <span className="holographic-shine"/>
    </button>
  );
}

/* ── Circuit SVG ── */
export function CircuitPattern({ domain }) {
  const color = COLOR[domain]||'#00c8ff';
  return (
    <svg className="circuit-pattern" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id={`c-${domain}`} x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="2" fill={color}/><circle cx="72" cy="72" r="2" fill={color}/>
          <circle cx="40" cy="40" r="2" fill={color}/><circle cx="8" cy="72" r="1.5" fill={color}/>
          <circle cx="72" cy="8" r="1.5" fill={color}/>
          <line x1="8" y1="8" x2="40" y2="40" stroke={color} strokeWidth="0.6"/>
          <line x1="40" y1="40" x2="72" y2="72" stroke={color} strokeWidth="0.6"/>
          <line x1="8" y1="72" x2="40" y2="40" stroke={color} strokeWidth="0.6"/>
          <line x1="72" y1="8" x2="40" y2="40" stroke={color} strokeWidth="0.6"/>
          <rect x="36" y="36" width="8" height="8" fill="none" stroke={color} strokeWidth="0.6"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#c-${domain})`}/>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   CINEMATIC DOMAIN SWITCH OVERLAY
══════════════════════════════════════════════════════════════ */
export function DomainSwitchAnimation({ domain }) {
  const color = COLOR[domain]||'#00c8ff';
  const glow  = GLOW[domain]||'0,200,255';
  const cfg = {
    coding:{name:'CODING MODE',icon:'💻'}, cooking:{name:'CULINARY MODE',icon:'👨‍🍳'},
    business:{name:'STRATEGY MODE',icon:'💼'}, science:{name:'SCIENCE MODE',icon:'🔬'},
  };
  const info = cfg[domain]||cfg.coding;
  const dataLines = ['0xA3F2','INIT...','LOAD AI','SYS OK','0xFF1C','BOOT...','NEURAL','ACTIVE','0x9B4E','SYNC..'];
  return (
    <div className="domain-switch-overlay" style={{ '--glow-rgb':glow }}>
      <div className="switch-wipe-lines">
        {[...Array(12)].map((_,i)=><div key={i} className="switch-wipe-line" style={{ animationDelay:`${i*0.04}s` }}/>)}
      </div>
      {['tl','tr','bl','br'].map((pos,i)=>(
        <div key={pos} className={`switch-bracket ${pos}`} style={{ borderColor:color, animationDelay:`${i*0.05}s` }}/>
      ))}
      <div className="switch-data-stream left">
        {dataLines.map((l,i)=><div key={i} className="switch-data-line" style={{ animationDelay:`${i*0.1}s`, color:`rgba(${glow},0.5)` }}>{l}</div>)}
      </div>
      <div className="switch-center">
        <div className="switch-hex-wrap">
          {[1,2,3].map(i=><div key={i} className="switch-hex" style={{ borderColor:`rgba(${glow},${1-i*0.2})` }}/>)}
          <div className="switch-domain-icon">{info.icon}</div>
        </div>
        <div className="switch-label" style={{ '--glow-rgb':glow }}>{info.name}</div>
        <div className="switch-sublabel" style={{ color:`rgba(${glow},0.7)` }}>INITIALIZING NEURAL MATRIX…</div>
        <div style={{ width:'200px', height:'3px', background:`rgba(${glow},0.15)`, borderRadius:'2px', overflow:'hidden' }}>
          <div style={{ height:'100%', borderRadius:'2px', background:`linear-gradient(90deg,${color},rgba(${glow},0.5))`, animation:'progress-fill 1.2s ease forwards', boxShadow:`0 0 10px rgba(${glow},0.8)` }}/>
        </div>
      </div>
      <div className="switch-data-stream right">
        {dataLines.slice().reverse().map((l,i)=><div key={i} className="switch-data-line" style={{ animationDelay:`${i*0.1}s`, color:`rgba(${glow},0.5)` }}>{l}</div>)}
      </div>
      <style>{`@keyframes progress-fill{from{width:0%}to{width:100%}}`}</style>
    </div>
  );
}

/* ── HUD Frame ── */
export function HudFrame({ children, domain, className='' }) {
  return (
    <div className={`hud-frame ${className}`} style={{ '--glow-rgb':GLOW[domain]||'0,200,255' }}>
      <div className="hud-corner-tr"/>
      <div className="hud-corner-bl"/>
      {children}
    </div>
  );
}
