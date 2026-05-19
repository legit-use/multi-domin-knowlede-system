import React, { useState, useRef, useEffect, useCallback } from 'react';
import DomainOrchestrator from './DomainOrchestrator';
import prompts from './prompts.json';
import {
  HologramRobot, StarfieldBackground, NeonGrid, ParticleBackground,
  RobotTypingIndicator, HolographicButton, CircuitPattern,
  DomainSwitchAnimation, HudFrame,
} from './RobotAnimation';
import './RobotAnimation.css';

/* ══════════════════════════════════════════════════════════════
   VOICE CONFIG — robotic pitch/rate per domain
══════════════════════════════════════════════════════════════ */
const VOICE_CONFIG = {
  coding:   { pitch: 0.6,  rate: 0.95, volume: 1 },
  cooking:  { pitch: 1.1,  rate: 0.90, volume: 1 },
  business: { pitch: 0.5,  rate: 1.05, volume: 1 },
  science:  { pitch: 0.75, rate: 1.00, volume: 1 },
};

/* ── Pick best matching voice from available system voices ── */
function pickVoice(voices, domain) {
  if (!voices || voices.length === 0) return null;
  const prefs = {
    coding:   ['Google UK English Male','Microsoft David','en-GB','en-US'],
    cooking:  ['Google US English','Microsoft Zira','en-AU','en-US'],
    business: ['Microsoft Mark','Google UK English Male','en-GB','en-US'],
    science:  ['Google US English','Microsoft David','en-US','en-GB'],
  };
  const list = prefs[domain] || prefs.coding;
  for (const pref of list) {
    const v = voices.find(v => v.name.includes(pref) || v.lang.startsWith(pref));
    if (v) return v;
  }
  return voices.find(v => v.lang.startsWith('en')) || voices[0];
}

/* ── Futuristic sci-fi domain switch sound ── */
function playDomainSwitchSound(domain) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;

    // ── 1. Power-up whoosh (filtered noise sweep) ──
    const noiseLen = ctx.sampleRate * 0.6;
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) nd[i] = (Math.random() * 2 - 1);
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(200, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(4000, now + 0.5);
    noiseFilter.Q.value = 1.5;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0, now);
    noiseGain.gain.linearRampToValueAtTime(0.12, now + 0.05);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    noiseSrc.connect(noiseFilter); noiseFilter.connect(noiseGain); noiseGain.connect(ctx.destination);
    noiseSrc.start(now); noiseSrc.stop(now + 0.6);

    // ── 2. Sci-fi tonal sequence per domain ──
    const sequences = {
      coding: [
        // Digital boot-up: rapid ascending blips
        { f: 440, t: 0.0, d: 0.06, type: 'square', vol: 0.10 },
        { f: 660, t: 0.07, d: 0.06, type: 'square', vol: 0.10 },
        { f: 880, t: 0.14, d: 0.06, type: 'square', vol: 0.10 },
        { f: 1320, t: 0.21, d: 0.10, type: 'square', vol: 0.08 },
        { f: 1760, t: 0.32, d: 0.18, type: 'sine', vol: 0.12 },
      ],
      cooking: [
        // Warm hologram chime
        { f: 528, t: 0.0, d: 0.25, type: 'sine', vol: 0.12 },
        { f: 792, t: 0.1, d: 0.25, type: 'sine', vol: 0.10 },
        { f: 1056, t: 0.22, d: 0.30, type: 'sine', vol: 0.09 },
        { f: 1320, t: 0.38, d: 0.20, type: 'sine', vol: 0.07 },
      ],
      business: [
        // Deep authoritative power-on
        { f: 80,  t: 0.0,  d: 0.30, type: 'sawtooth', vol: 0.08 },
        { f: 160, t: 0.05, d: 0.25, type: 'sawtooth', vol: 0.07 },
        { f: 320, t: 0.15, d: 0.20, type: 'triangle', vol: 0.09 },
        { f: 640, t: 0.28, d: 0.18, type: 'sine',     vol: 0.10 },
        { f: 1280,t: 0.42, d: 0.15, type: 'sine',     vol: 0.08 },
      ],
      science: [
        // Alien frequency scan
        { f: 200,  t: 0.0,  d: 0.08, type: 'sine', vol: 0.09 },
        { f: 400,  t: 0.06, d: 0.08, type: 'sine', vol: 0.09 },
        { f: 800,  t: 0.12, d: 0.08, type: 'sine', vol: 0.09 },
        { f: 1600, t: 0.18, d: 0.08, type: 'sine', vol: 0.09 },
        { f: 3200, t: 0.24, d: 0.08, type: 'sine', vol: 0.07 },
        { f: 1600, t: 0.30, d: 0.08, type: 'sine', vol: 0.07 },
        { f: 800,  t: 0.36, d: 0.12, type: 'sine', vol: 0.09 },
      ],
    };

    const seq = sequences[domain] || sequences.coding;
    seq.forEach(({ f, t, d, type, vol }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      // Add slight reverb via delay
      const delay = ctx.createDelay(0.1);
      delay.delayTime.value = 0.04;
      const delayGain = ctx.createGain();
      delayGain.gain.value = 0.25;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.connect(delay); delay.connect(delayGain); delayGain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.0, now + t);
      gain.gain.linearRampToValueAtTime(vol, now + t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.start(now + t);
      osc.stop(now + t + d + 0.05);
    });

    // ── 3. Final confirmation ping ──
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.connect(pingGain); pingGain.connect(ctx.destination);
    ping.type = 'sine';
    ping.frequency.setValueAtTime(2200, now + 0.5);
    ping.frequency.exponentialRampToValueAtTime(1100, now + 0.75);
    pingGain.gain.setValueAtTime(0.0, now + 0.5);
    pingGain.gain.linearRampToValueAtTime(0.14, now + 0.52);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    ping.start(now + 0.5); ping.stop(now + 0.8);

  } catch (e) { /* audio not supported */ }
}

/* ── Domain-specific tone played before robot speaks ── */
function playDomainTone(domain) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    const tones = {
      // Coding: robotic digital blip-bloop
      coding: [
        { f:1200, t:0.00, d:0.06, type:'square',   vol:0.10 },
        { f:900,  t:0.07, d:0.06, type:'square',   vol:0.10 },
        { f:1500, t:0.14, d:0.10, type:'square',   vol:0.08 },
      ],
      // Cooking: warm pleasant chime
      cooking: [
        { f:660,  t:0.00, d:0.18, type:'sine',     vol:0.10 },
        { f:880,  t:0.12, d:0.18, type:'sine',     vol:0.09 },
        { f:1100, t:0.26, d:0.14, type:'sine',     vol:0.07 },
      ],
      // Business: deep authoritative two-tone
      business: [
        { f:180,  t:0.00, d:0.22, type:'sawtooth', vol:0.08 },
        { f:360,  t:0.18, d:0.18, type:'triangle', vol:0.09 },
      ],
      // Science: alien sweep
      science: [
        { f:300,  t:0.00, d:0.07, type:'sine',     vol:0.09 },
        { f:600,  t:0.06, d:0.07, type:'sine',     vol:0.09 },
        { f:1200, t:0.12, d:0.07, type:'sine',     vol:0.09 },
        { f:600,  t:0.18, d:0.10, type:'sine',     vol:0.07 },
      ],
    };
    const seq = tones[domain] || tones.coding;
    seq.forEach(({ f, t, d, type, vol }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0, now + t);
      gain.gain.linearRampToValueAtTime(vol, now + t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.start(now + t); osc.stop(now + t + d + 0.05);
    });
  } catch(e) {}
}

const DC = {
  coding:   { bg:'#00ffff', dark:'#008899', glow:'0,255,255'   },
  cooking:  { bg:'#ffb400', dark:'#cc8800', glow:'255,180,0'   },
  business: { bg:'#00ff96', dark:'#00aa66', glow:'0,255,150'   },
  science:  { bg:'#b464ff', dark:'#7a00cc', glow:'180,100,255' },
};

/* ── Voice INPUT hook (speech-to-text) ──────────────────────── */
function useVoice({ onResult, onError }) {
  const [listening, setListening] = useState(false);
  const [supported] = useState(() => 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  const ref = useRef(null);
  const start = useCallback(() => {
    if (!supported) { onError('Needs Chrome or Edge.'); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR(); r.lang='en-US'; r.interimResults=false; r.maxAlternatives=1;
    r.onstart  = () => setListening(true);
    r.onresult = e => { onResult(e.results[0][0].transcript); setListening(false); };
    r.onerror  = e => { onError(`Voice: ${e.error}`); setListening(false); };
    r.onend    = () => setListening(false);
    ref.current = r; r.start();
  }, [supported, onResult, onError]);
  const stop = useCallback(() => { ref.current?.stop(); setListening(false); }, []);
  return { listening, supported, start, stop };
}

/* ── Voice OUTPUT hook (text-to-speech) ─────────────────────── */
function useSpeaker() {
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const uttRef = useRef(null);

  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const speak = useCallback((text, domain) => {
    window.speechSynthesis.cancel();
    // Strip markdown for clean speech
    const clean = text
      .replace(/#{1,3}\s/g,'').replace(/\*\*/g,'').replace(/`{1,3}/g,'')
      .replace(/\n/g,' ').replace(/\s+/g,' ').trim()
      .slice(0, 600);
    const utt = new SpeechSynthesisUtterance(clean);
    const cfg = VOICE_CONFIG[domain] || VOICE_CONFIG.coding;
    utt.pitch  = cfg.pitch;
    utt.rate   = cfg.rate;
    utt.volume = cfg.volume;
    const v = pickVoice(voices, domain);
    if (v) utt.voice = v;
    utt.onstart = () => setSpeaking(true);
    utt.onend   = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    uttRef.current = utt;
    // Play domain tone before speaking
    playDomainTone(domain);
    setTimeout(() => { window.speechSynthesis.speak(utt); }, 320);
  }, [voices]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  return { speaking, speak, stopSpeaking: stop };
}

/* ── Message content ────────────────────────────────────────── */
function MsgContent({ content, isUser }) {
  const base = { fontFamily:"'Exo 2',sans-serif", fontSize:'14px', fontWeight:400, lineHeight:'1.7', color: isUser ? '#fff' : '#e2e8f0' };
  return (
    <div style={base}>
      {content.split('\n').map((line, i) => {
        if (line.startsWith('## '))
          return <h2 key={i} style={{ fontFamily:"'Orbitron',monospace", fontSize:'13px', fontWeight:700, letterSpacing:'0.12em', margin:'12px 0 6px', color: isUser?'#fff':'#e2e8f0' }}>{line.slice(3)}</h2>;
        if (/^\*\*(.+)\*\*$/.test(line))
          return <p key={i} style={{ fontWeight:700, margin:'4px 0' }}>{line.replace(/\*\*/g,'')}</p>;
        if (line.startsWith('- '))
          return <li key={i} style={{ marginLeft:'18px', listStyleType:'disc', margin:'3px 0 3px 18px' }}>{line.slice(2)}</li>;
        if (/^\d+\./.test(line))
          return <li key={i} style={{ marginLeft:'18px', listStyleType:'decimal', margin:'3px 0 3px 18px' }}>{line.replace(/^\d+\.\s/,'')}</li>;
        if (line.startsWith('```')) return null;
        if (line.trim()==='') return <br key={i}/>;
        if (line.includes('**')) {
          const parts = line.split(/\*\*(.*?)\*\*/g);
          return <p key={i} style={{ margin:'4px 0' }}>{parts.map((p,j)=>j%2===1?<strong key={j}>{p}</strong>:p)}</p>;
        }
        return <p key={i} style={{ margin:'4px 0' }}>{line}</p>;
      })}
    </div>
  );
}

/* ── Chat message bubble ────────────────────────────────────── */
function Bubble({ msg, domainConfig, colors, onTrigger }) {
  const isUser = msg.role === 'user';
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(()=>setVis(true),30); return ()=>clearTimeout(t); }, []);

  return (
    <div className="msg-enter" style={{
      display:'flex', alignItems:'flex-end', gap:'10px',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      opacity: vis ? 1 : 0,
    }}>
      <div style={{
        maxWidth:'520px', borderRadius:'16px', padding:'12px 16px',
        position:'relative', overflow:'hidden',
        ...(isUser
          ? { background:`linear-gradient(135deg,${colors.bg},${colors.dark})`, color:'#fff',
              boxShadow:`0 4px 20px rgba(${colors.glow},0.45),0 0 0 1px rgba(${colors.glow},0.3)` }
          : { background:'rgba(5,13,26,0.9)', color:'#e2e8f0',
              border:`1px solid rgba(${colors.glow},0.25)`,
              boxShadow:`0 4px 20px rgba(0,0,0,0.5),0 0 0 1px rgba(${colors.glow},0.08)` }),
      }}>
        {!isUser && <CircuitPattern domain={msg.domain}/>}
        <div style={{ position:'relative', zIndex:1 }}>
          {!isUser && (
            <div style={{ display:'flex', alignItems:'center', gap:'6px', marginBottom:'8px',
              fontFamily:"'Share Tech Mono',monospace", fontSize:'10px', fontWeight:400,
              letterSpacing:'0.18em', textTransform:'uppercase', color:colors.bg }}>
              <span style={{ fontSize:'13px' }}>{domainConfig.icon}</span>
              {domainConfig.name}
              <span style={{ marginLeft:'auto', width:'6px', height:'6px', borderRadius:'50%',
                backgroundColor:colors.bg, boxShadow:`0 0 8px ${colors.bg}`,
                animation:'pulse 2s ease-in-out infinite' }}/>
            </div>
          )}
          <MsgContent content={msg.content} isUser={isUser}/>
          {msg.interactiveTrigger && !msg.isGreeting && (
            <button onClick={()=>onTrigger(msg.interactiveTrigger)} className="trigger-btn"
              style={{ marginTop:'10px', padding:'5px 12px', borderRadius:'8px', fontSize:'11px',
                fontWeight:600, border:`1px solid rgba(${colors.glow},0.5)`, color:colors.bg,
                background:`rgba(${colors.glow},0.08)`, cursor:'pointer', '--glow-rgb':colors.glow }}>
              💡 {msg.interactiveTrigger}
            </button>
          )}
        </div>
      </div>
      {isUser && (
        <div style={{ flexShrink:0, width:'32px', height:'32px', borderRadius:'50%',
          background:`linear-gradient(135deg,${colors.bg},${colors.dark})`,
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'#fff', fontSize:'12px', fontWeight:700, fontFamily:"'Orbitron',monospace",
          boxShadow:`0 0 12px rgba(${colors.glow},0.5)` }}>U</div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   APP
══════════════════════════════════════════════════════════════ */
export default function App() {
  const [orch]         = useState(() => new DomainOrchestrator());
  const [domain, setDomain]   = useState('coding');
  const [messages, setMsgs]   = useState([]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceErr, setVErr]   = useState('');
  const [showSwitch, setSwitch] = useState(false);
  const endRef = useRef(null);

  const cfg    = prompts[domain];
  const colors = DC[domain];

  // TTS
  const { speaking, speak, stopSpeaking } = useSpeaker();

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  useEffect(() => {
    stopSpeaking();
    setMsgs([{ role:'assistant', content:cfg.greeting, domain, isGreeting:true }]);
    orch.clearHistory();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain]);

  const onVR = useCallback(t => { setInput(t); setVErr(''); }, []);
  const onVE = useCallback(m => { setVErr(m); setTimeout(()=>setVErr(''),4000); }, []);
  const { listening, supported, start:startV, stop:stopV } = useVoice({ onResult:onVR, onError:onVE });

  const switchDomain = d => {
    if (d===domain) return;
    stopSpeaking();
    playDomainSwitchSound(d);
    setSwitch(true); setTimeout(()=>setSwitch(false),1400);
    orch.switchDomain(d); setDomain(d);
  };

  const send = async (msg=input, action=null) => {
    const text = typeof msg==='string' ? msg : input;
    if (!text.trim() && !action) return;
    stopSpeaking();
    setMsgs(p=>[...p,{ role:'user', content:text, domain }]);
    setInput(''); setLoading(true);
    try {
      await new Promise(r=>setTimeout(r,800));
      const res = await orch.processMessage(text, action);
      setMsgs(p=>[...p,{ role:'assistant', content:res.message, interactiveTrigger:res.interactiveTrigger, domain }]);
      speak(res.message, domain);
    } catch(e) {
      setMsgs(p=>[...p,{ role:'assistant', content:'Error. Please try again.', domain }]);
    } finally { setLoading(false); }
  };

  const quick = action => {
    const last = [...messages].reverse().find(m=>m.role==='user');
    send(last?.content || `Tell me about ${domain}`, action);
  };

  return (
    <div style={{
      height:'100vh', overflow:'hidden', position:'relative',
      background:'radial-gradient(ellipse at 20% 20%,#030a18 0%,#010508 40%,#000 100%)',
      '--glow-rgb': colors.glow,
    }}>
      <StarfieldBackground/>
      <NeonGrid domain={domain}/>
      <ParticleBackground domain={domain}/>
      <div className="scanlines"/>
      {showSwitch && <DomainSwitchAnimation domain={domain}/>}

      {/* Ambient orbs */}
      {[{top:'8%',right:'4%',size:'280px',op:0.05},{bottom:'12%',left:'2%',size:'200px',op:0.04}].map((o,i)=>(
        <div key={i} style={{ position:'fixed', borderRadius:'50%', width:o.size, height:o.size,
          backgroundColor:colors.bg, filter:'blur(80px)', opacity:o.op,
          top:o.top, right:o.right, bottom:o.bottom, left:o.left,
          pointerEvents:'none', zIndex:0, transition:'background-color 1s ease' }}/>
      ))}

      {/* ════ HEADER ════ */}
      <header style={{
        position:'relative', zIndex:10,
        background:'rgba(1,5,10,0.92)', backdropFilter:'blur(20px)',
        borderBottom:`1px solid rgba(${colors.glow},0.25)`,
        boxShadow:`0 0 40px rgba(${colors.glow},0.08)`,
        transition:'all 0.5s ease',
      }}>
        <div style={{ height:'2px', background:`linear-gradient(90deg,transparent,${colors.bg},transparent)`,
          animation:'shine-sweep 3s ease-in-out infinite' }}/>
        <div style={{ maxWidth:'1400px', margin:'0 auto', padding:'12px 24px',
          display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'12px' }}>
          <div>
            <h1 className="glitch-title" data-text="Multi Domain Knowledge System"
              style={{ fontSize:'22px', '--glow-rgb':colors.glow, color:'#ffffff', margin:0, lineHeight:1.2 }}>
              Multi Domain Knowledge System
            </h1>
            <div className="typewriter-text" style={{ '--glow-rgb':colors.glow, marginTop:'5px' }}>
              Holographic AI Knowledge Engine v4.0
            </div>
          </div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
            {Object.keys(prompts).map(d => {
              const c = DC[d]; const active = d===domain;
              return (
                <button key={d} onClick={()=>switchDomain(d)}
                  className={`domain-btn ${active?'active':''}`}
                  style={{
                    padding:'8px 16px', borderRadius:'10px', fontSize:'13px',
                    display:'flex', alignItems:'center', gap:'8px',
                    '--btn-glow': c.glow,
                    ...(active
                      ? { background:`linear-gradient(135deg,${c.bg},${c.dark})`, color:'#000',
                          boxShadow:`0 0 20px rgba(${c.glow},0.5),0 4px 16px rgba(0,0,0,0.4)`, transform:'scale(1.05)' }
                      : { background:'rgba(255,255,255,0.04)', color:'#64748b', border:'1px solid rgba(255,255,255,0.08)' }),
                  }}>
                  <span style={{ fontSize:'16px' }}>{prompts[d].icon}</span>
                  <span style={{ fontFamily:"'Rajdhani',sans-serif", fontWeight:600, letterSpacing:'0.05em' }}>
                    {prompts[d].name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════
          MAIN — two-column layout
      ════════════════════════════════════ */}
      <div style={{
        display:'flex', height:'calc(100vh - 80px)',
        maxWidth:'1400px', margin:'0 auto', padding:'16px 24px', gap:'20px',
        position:'relative', zIndex:5,
      }}>

        {/* ── LEFT: HUD Orb Panel ── */}
        <div style={{
          width:'320px', flexShrink:0,
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
          gap:'14px', position:'relative',
        }}>
          {/* The HUD orb */}
          <HologramRobot domain={domain} isTyping={loading} isSpeaking={speaking} size={270}/>

          {/* Domain badge */}
          <div style={{
            fontFamily:"'Share Tech Mono',monospace", fontSize:'11px',
            letterSpacing:'0.2em', textTransform:'uppercase', color:colors.bg,
            textShadow:`0 0 12px rgba(${colors.glow},0.8)`,
            display:'flex', alignItems:'center', gap:'8px',
          }}>
            <span style={{ width:'8px', height:'8px', borderRadius:'50%', backgroundColor:colors.bg,
              boxShadow:`0 0 10px ${colors.bg}`, animation:'pulse 2s ease-in-out infinite' }}/>
            {cfg.icon} {cfg.name}
          </div>

          {/* Status */}
          <div style={{
            fontFamily:"'Share Tech Mono',monospace", fontSize:'10px', letterSpacing:'0.1em',
            color:`rgba(${colors.glow},0.5)`, textAlign:'center', lineHeight:'1.9',
          }}>
            {loading ? (
              <span style={{ color:colors.bg, animation:'pulse 0.8s ease-in-out infinite' }}>⚙ PROCESSING…</span>
            ) : speaking ? (
              <span style={{ color:colors.bg, animation:'pulse 0.4s ease-in-out infinite' }}>🔊 SPEAKING…</span>
            ) : (
              <>STATUS: ONLINE<br/>MODE: {domain.toUpperCase()}<br/>VOICE: {supported?'READY':'N/A'}</>
            )}
          </div>

          {/* Controls */}
          <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
            {supported && (
              <button onClick={listening?stopV:startV} disabled={loading}
                className={listening?'voice-listening':''}
                title={listening ? 'Stop listening' : 'Speak to robot'}
                style={{
                  width:'52px', height:'52px', borderRadius:'50%', border:'none',
                  cursor:loading?'not-allowed':'pointer', fontSize:'20px',
                  background: listening
                    ? 'radial-gradient(circle,#ef4444,#b91c1c)'
                    : `radial-gradient(circle,${colors.bg},${colors.dark})`,
                  boxShadow: listening
                    ? '0 0 30px rgba(239,68,68,0.7)'
                    : `0 0 20px rgba(${colors.glow},0.5)`,
                  opacity: loading ? 0.4 : 1,
                  transition:'all 0.3s', color:'#000',
                }}>
                {listening ? '⏹' : '🎤'}
              </button>
            )}
            {speaking && (
              <button onClick={stopSpeaking} title="Stop speaking"
                style={{
                  width:'52px', height:'52px', borderRadius:'50%', border:'none',
                  cursor:'pointer', fontSize:'20px',
                  background:'radial-gradient(circle,#f59e0b,#b45309)',
                  boxShadow:'0 0 20px rgba(245,158,11,0.5)',
                  transition:'all 0.3s',
                }}>
                🔇
              </button>
            )}
          </div>
        </div>

        {/* ── RIGHT: Chat Panel ── */}
        <HudFrame domain={domain} style={{ flex:1, borderRadius:'16px', minWidth:0 }}>
          <div style={{
            flex:1, borderRadius:'16px', overflow:'hidden',
            display:'flex', flexDirection:'column', height:'100%',
            background:'rgba(5,13,26,0.8)', backdropFilter:'blur(20px)',
            border:`1px solid rgba(${colors.glow},0.2)`,
            boxShadow:`0 8px 60px rgba(0,0,0,0.6),inset 0 1px 0 rgba(${colors.glow},0.1)`,
            transition:'border-color 0.5s,box-shadow 0.5s',
          }}>

            {/* Status bar */}
            <div style={{
              padding:'7px 18px', display:'flex', alignItems:'center', gap:'10px', flexShrink:0,
              background:`linear-gradient(90deg,rgba(${colors.glow},0.12),transparent 60%)`,
              borderBottom:`1px solid rgba(${colors.glow},0.15)`,
            }}>
              <span style={{ width:'7px', height:'7px', borderRadius:'50%', backgroundColor:colors.bg,
                boxShadow:`0 0 10px ${colors.bg}`, animation:'pulse 2s ease-in-out infinite', flexShrink:0 }}/>
              <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:'10px', fontWeight:400,
                letterSpacing:'0.2em', textTransform:'uppercase', color:colors.bg }}>
                {cfg.icon} {cfg.name} — ONLINE
              </span>
              <div className="status-ticker" style={{ marginLeft:'auto', flex:1, maxWidth:'260px' }}>
                <span className="status-ticker-inner" style={{ color:`rgba(${colors.glow},0.4)` }}>
                  SYS:OK &nbsp;|&nbsp; AI:READY &nbsp;|&nbsp; VOICE:{supported?'ON':'OFF'} &nbsp;|&nbsp; TTS:ON &nbsp;|&nbsp; DOMAINS:4
                </span>
              </div>
              {listening && (
                <span style={{ display:'flex', alignItems:'center', gap:'5px', color:'#f87171',
                  fontSize:'10px', fontFamily:"'Rajdhani',sans-serif", fontWeight:600, letterSpacing:'0.1em' }}>
                  <span style={{ width:'7px', height:'7px', borderRadius:'50%', backgroundColor:'#ef4444',
                    animation:'pulse 0.5s ease-in-out infinite' }}/>REC
                </span>
              )}
              {speaking && (
                <span style={{ display:'flex', alignItems:'center', gap:'5px', color:colors.bg,
                  fontSize:'10px', fontFamily:"'Rajdhani',sans-serif", fontWeight:600, letterSpacing:'0.1em' }}>
                  <span style={{ width:'7px', height:'7px', borderRadius:'50%', backgroundColor:colors.bg,
                    animation:'pulse 0.3s ease-in-out infinite' }}/>SPK
                </span>
              )}
            </div>

            {/* Messages */}
            <div className="custom-scroll" style={{
              flex:1, overflowY:'auto', padding:'20px 18px',
              display:'flex', flexDirection:'column', gap:'16px',
              '--glow-rgb': colors.glow,
            }}>
              {messages.map((msg,idx) => (
                <Bubble key={idx} msg={msg} domainConfig={cfg} colors={colors} onTrigger={send}/>
              ))}

              {loading && (
                <div style={{ display:'flex', alignItems:'flex-end', gap:'10px', animation:'msg-slide-in 0.3s ease' }}>
                  <div style={{ borderRadius:'16px', padding:'10px 14px',
                    background:'rgba(15,23,42,0.9)', border:`1px solid rgba(${colors.glow},0.2)` }}>
                    <RobotTypingIndicator domain={domain}/>
                  </div>
                </div>
              )}
              <div ref={endRef}/>
            </div>

            {/* Input area */}
            <div style={{ padding:'14px 18px', background:'rgba(5,13,26,0.95)',
              borderTop:`1px solid rgba(${colors.glow},0.15)`, flexShrink:0 }}>

              {/* Quick actions */}
              <div style={{ display:'flex', gap:'8px', marginBottom:'10px', flexWrap:'wrap' }}>
                {[
                  { label:'⚡ Simplify',     action:'simplify', bg:'#7c3aed', glow:'124,58,237' },
                  { label:'🔬 Give Example', action:'example',  bg:'#059669', glow:'5,150,105'  },
                  { label:'🎯 Quiz Me',      action:'quiz',     bg:'#d97706', glow:'217,119,6'  },
                ].map(({ label, action, bg, glow }) => (
                  <HolographicButton key={action} onClick={()=>quick(action)} disabled={loading}
                    style={{ padding:'7px 14px', borderRadius:'8px', fontSize:'12px', color:'#fff',
                      background:`linear-gradient(135deg,${bg},${bg}cc)`,
                      boxShadow:`0 2px 12px rgba(${glow},0.3)`,
                      opacity:loading?0.4:1, cursor:loading?'not-allowed':'pointer' }}>
                    {label}
                  </HolographicButton>
                ))}
              </div>

              {voiceErr && (
                <p style={{ color:'#f87171', fontSize:'11px', marginBottom:'8px',
                  fontFamily:"'Rajdhani',sans-serif", animation:'pulse 1s ease-in-out infinite' }}>
                  ⚠ {voiceErr}
                </p>
              )}

              <div style={{ display:'flex', gap:'8px' }}>
                <input type="text" value={input}
                  onChange={e=>setInput(e.target.value)}
                  onKeyPress={e=>e.key==='Enter'&&!loading&&send()}
                  placeholder={`Ask your ${cfg.name}… or use 🎤`}
                  disabled={loading}
                  className="neon-input"
                  style={{
                    flex:1, padding:'11px 15px', borderRadius:'10px',
                    background:'rgba(255,255,255,0.04)',
                    border:`1px solid rgba(${colors.glow},0.3)`,
                    color:'#e2e8f0', '--glow-rgb':colors.glow,
                    boxShadow:input?`0 0 16px rgba(${colors.glow},0.15)`:'none',
                    transition:'all 0.3s', opacity:loading?0.6:1,
                  }}/>

                <button onClick={()=>send()} disabled={loading||!input.trim()}
                  className={input.trim()&&!loading?'send-btn-active':''}
                  style={{
                    padding:'11px 22px', borderRadius:'10px', border:'none',
                    cursor:loading||!input.trim()?'not-allowed':'pointer',
                    color:'#fff', fontFamily:"'Exo 2',sans-serif", fontSize:'13px',
                    fontWeight:800, letterSpacing:'0.12em',
                    background:`linear-gradient(135deg,${colors.bg},${colors.dark})`,
                    opacity:loading||!input.trim()?0.4:1,
                    transition:'all 0.3s', '--glow-rgb':colors.glow,
                  }}>
                  SEND ➤
                </button>
              </div>
            </div>
          </div>
        </HudFrame>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes pulse-ring { 0%,100%{opacity:0.6;transform:translate(-50%,-58%) scale(1)} 50%{opacity:1;transform:translate(-50%,-58%) scale(1.04)} }
        @keyframes shine-sweep { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes msg-slide-in { from{opacity:0;transform:translateY(12px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        body { margin:0; overflow:hidden; }
        ::placeholder { color:#475569; }
      `}</style>
    </div>
  );
}
