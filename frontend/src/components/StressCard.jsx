import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

/* ── count-up hook ─────────────────────────────────────────── */
function useCountUp(target, duration = 1600) {
  const [val, setVal] = useState(0)
  const raf = useRef(null)
  useEffect(() => {
    if (target == null) return
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 4)
      setVal(Math.round(target * eased * 10) / 10)
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [target, duration])
  return val
}

/* ── radial SVG ring ───────────────────────────────────────── */
function Ring({ score, max = 10, color, isDark }) {
  const SIZE = 190
  const SW   = 11
  const R    = (SIZE - SW) / 2
  const CIRC = 2 * Math.PI * R
  const off  = CIRC * (1 - score / max)

  return (
    <div style={{ position:'relative', width:SIZE, height:SIZE, display:'flex', alignItems:'center', justifyContent:'center' }}>
      {/* ambient glow */}
      <motion.div
        style={{
          position:'absolute', inset:0, borderRadius:'50%',
          background:`radial-gradient(circle, ${color}18 0%, transparent 68%)`,
        }}
        animate={{ scale:[1,1.06,1] }}
        transition={{ repeat:Infinity, duration:3, ease:'easeInOut' }}
      />
      <svg width={SIZE} height={SIZE} style={{ transform:'rotate(-90deg)' }}>
        {/* track */}
        <circle cx={SIZE/2} cy={SIZE/2} r={R} fill="none"
          stroke={isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}
          strokeWidth={SW}
        />
        {/* progress */}
        <motion.circle cx={SIZE/2} cy={SIZE/2} r={R} fill="none"
          stroke={color} strokeWidth={SW} strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={{ strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: off }}
          transition={{ duration:1.6, ease:[0.22,1,0.36,1], delay:0.25 }}
          style={{ filter:`drop-shadow(0 0 7px ${color}90)` }}
        />
      </svg>
      {/* inner decorative ring */}
      <div style={{
        position:'absolute',
        width: SIZE - SW*3.2, height: SIZE - SW*3.2,
        borderRadius:'50%',
        border:`1px solid ${color}1a`,
      }} />
    </div>
  )
}

/* ── helpers ───────────────────────────────────────────────── */
function getConfig(score, category, isDark) {
  const categoryLabel = String(category ?? '').toLowerCase()

  if (categoryLabel.includes('low') || score <= 3.3) return {
    color:'#22c55e', grad:'linear-gradient(135deg,#22c55e,#16a34a)',
    glow:'0 0 38px rgba(34,197,94,0.22)',
    border: isDark ? 'rgba(34,197,94,0.22)' : 'rgba(34,197,94,0.18)',
    label:'LOW STRESS', Icon:TrendingDown,
  }
  if (categoryLabel.includes('medium') || categoryLabel.includes('moderate') || score <= 6.6) return {
    color:'#f59e0b', grad:'linear-gradient(135deg,#f59e0b,#d97706)',
    glow:'0 0 38px rgba(245,158,11,0.22)',
    border: isDark ? 'rgba(245,158,11,0.22)' : 'rgba(245,158,11,0.18)',
    label:'MODERATE', Icon:Minus,
  }
  return {
    color:'#ef4444', grad:'linear-gradient(135deg,#ef4444,#dc2626)',
    glow:'0 0 38px rgba(239,68,68,0.22)',
    border: isDark ? 'rgba(239,68,68,0.22)' : 'rgba(239,68,68,0.18)',
    label:'HIGH STRESS', Icon:TrendingUp,
  }
}

/* ── component ─────────────────────────────────────────────── */
export default function StressCard({ result }) {
  const { isDark } = useTheme()
  const rawScore = parseFloat(result?.stress_score ?? result?.stress_level ?? 5)
  const score    = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(rawScore > 10 ? rawScore / 10 : rawScore, 10))
    : 5
  const category = result?.category ?? result?.stress_category ?? 'Moderate'
  const animated = useCountUp(score)
  const cfg      = getConfig(score, category, isDark)
  const StatusIcon = cfg.Icon

  if (!result) return null

  const cardStyle = {
    borderRadius: 28,
    overflow: 'hidden',
    background: isDark
      ? 'linear-gradient(145deg,rgba(26,37,64,0.96),rgba(15,24,41,0.96))'
      : 'linear-gradient(145deg,rgba(255,255,255,0.99),rgba(248,250,255,0.96))',
    border: `1px solid ${cfg.border}`,
    boxShadow: cfg.glow,
  }

  return (
    <motion.div
      style={cardStyle}
      initial={{ opacity:0, scale:0.94, y:18 }}
      animate={{ opacity:1, scale:1,    y:0  }}
      transition={{ duration:0.65, ease:[0.22,1,0.36,1] }}
    >
      {/* gradient top bar */}
      <div style={{ height:3, background:cfg.grad }} />

      <div style={{ padding:'28px 28px 24px' }}>
        {/* header row */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <motion.div
              style={{
                width:44, height:44, borderRadius:14,
                background:`${cfg.color}14`,
                border:`1px solid ${cfg.color}28`,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}
              animate={{ rotate:[0,6,-6,0] }}
              transition={{ repeat:Infinity, duration:4, ease:'easeInOut' }}
            >
              <Brain size={21} color={cfg.color} />
            </motion.div>
            <div>
              <p style={{ margin:0, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, color:'var(--text)' }}>
                Stress Analysis
              </p>
              <p style={{ margin:0, fontSize:11, color:'var(--muted)' }}>Neural pattern result</p>
            </div>
          </div>

          {/* category pill */}
          <motion.div
            initial={{ scale:0, rotate:-12 }}
            animate={{ scale:1, rotate:0 }}
            transition={{ type:'spring', stiffness:300, damping:16, delay:0.45 }}
            style={{
              padding:'6px 14px', borderRadius:999,
              background:cfg.grad,
              boxShadow:`0 4px 16px ${cfg.color}40`,
              color:'#fff',
              fontFamily:'Syne,sans-serif', fontWeight:700,
              fontSize:10, letterSpacing:'0.1em',
              display:'flex', alignItems:'center', gap:5,
            }}
          >
            <StatusIcon size={11} />
            {cfg.label}
          </motion.div>
        </div>

        {/* ring + score */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
          <div style={{ position:'relative' }}>
            <Ring score={score} color={cfg.color} isDark={isDark} />
            {/* overlay text */}
            <div style={{
              position:'absolute', inset:0,
              display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center',
            }}>
              <motion.div
                initial={{ opacity:0 }}
                animate={{ opacity:1 }}
                transition={{ delay:0.3 }}
                style={{ textAlign:'center' }}
              >
                <div style={{
                  fontFamily:'Syne,sans-serif', fontWeight:800,
                  fontSize:46, lineHeight:1,
                  color: cfg.color,
                  textShadow:`0 0 22px ${cfg.color}55`,
                }}>
                  {animated.toFixed(1)}
                </div>
                <div style={{
                  marginTop:4, fontSize:10, fontWeight:700,
                  letterSpacing:'0.12em', color:'var(--muted)',
                }}>
                  OUT OF 10
                </div>
              </motion.div>
            </div>
          </div>

          {/* category text */}
          <motion.div
            initial={{ opacity:0, y:10 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:0.75 }}
            style={{ marginTop:16, textAlign:'center' }}
          >
            <p style={{
              margin:0,
              fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:20,
              color: cfg.color,
              textShadow: `0 0 16px ${cfg.color}22`,
            }}>
              {category}
            </p>
            <p style={{ margin:'4px 0 0', fontSize:12, color:'var(--muted)' }}>
              Predicted stress classification
            </p>
          </motion.div>
        </div>

        {/* stats row */}
        <motion.div
          initial={{ opacity:0, y:10 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:1 }}
          style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginTop:24 }}
        >
          {[
            { label:'Score',    value: score.toFixed(1) },
            { label:'Category', value: (category ?? '').split(' ')[0] },
            { label:'Risk',     value: score > 6.5 ? 'High' : score > 3.5 ? 'Medium' : 'Low' },
          ].map((s,i) => (
            <div key={i} style={{
              borderRadius:14, padding:'10px 8px', textAlign:'center',
              background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)',
              border:`1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'}`,
            }}>
              <p style={{ margin:0, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:15, color:'var(--text)' }}>
                {s.value}
              </p>
              <p style={{ margin:'3px 0 0', fontSize:10, color:'var(--muted)' }}>{s.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}
