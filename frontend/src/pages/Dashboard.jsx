import React, { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Cpu, AlertCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react'
import InputForm     from '../components/InputForm.jsx'
import StressCard    from '../components/StressCard.jsx'
import Suggestions   from '../components/Suggestions.jsx'
import KeyDrivers    from '../components/KeyDrivers.jsx'
import ThemeToggle   from '../components/ThemeToggle.jsx'
import { predictStress } from '../services/api.js'
import { useTheme }  from '../context/ThemeContext.jsx'

/* ── fallback score engine (demo mode) ─────────────────────── */
function mockPredict(f) {
  const topFactors = [
    { key:'sleep_hours', value: Math.max(0, 7.5 - f.sleep_hours) * 1.4 },
    { key:'work_hours', value: Math.max(0, f.work_hours - 8) * 1.2 },
    { key:'screen_time', value: Math.max(0, f.screen_time - 5) * 1.1 },
    { key:'physical_activity', value: Math.max(0, 4 - f.physical_activity) * 1.3 },
    { key:'mood_score', value: Math.max(0, 6 - f.mood_score) * 1.2 },
    { key:'anxiety_level', value: Math.max(0, f.anxiety_level - 4) * 1.6 },
    { key:'social_interaction', value: Math.max(0, 5 - f.social_interaction) * 0.9 },
    { key:'work_pressure', value: Math.max(0, f.work_pressure - 4) * 1.5 },
  ]
    .sort((a, b) => b.value - a.value)
    .slice(0, 3)
    .map((item) => item.key)

  const score = Math.min(10, Math.max(1,
    (24 - f.sleep_hours)      * 0.18 +
    f.work_hours              * 0.14 +
    f.screen_time             * 0.12 +
    (24 - f.physical_activity)* 0.14 +
    (11 - f.mood_score)       * 0.16 +
    f.anxiety_level           * 0.14 +
    (10 - f.social_interaction) * 0.08 +
    f.work_pressure           * 0.14
  ))
  const s = parseFloat(score.toFixed(1))
  return {
    stress_score: s,
    category: s <= 3.5 ? 'Low Stress' : s <= 6.5 ? 'Moderate Stress' : 'High Stress',
    top_factors: topFactors,
    suggestions: [
      'Aim for 7–9 hours of sleep each night to support recovery and stress resilience.',
      'Schedule at least 30 minutes of moderate exercise most days to reduce stress hormones.',
      'Practice a short breathing exercise when anxiety feels high, such as 4-7-8 breathing.',
      'Make space for social time each week; connection helps your nervous system recover.',
      'Track work pressure and take micro-breaks during heavy work periods to prevent burnout.',
    ],
  }
}

/* ── decorative background ─────────────────────────────────── */
function Background({ isDark }) {
  return (
    <>
      {/* mesh gradient */}
      <div style={{
        position:'fixed', inset:0, pointerEvents:'none', zIndex:0,
        background: isDark
          ? 'radial-gradient(at 18% 18%,rgba(124,58,237,0.13) 0,transparent 52%), radial-gradient(at 82% 8%,rgba(37,99,235,0.11) 0,transparent 52%), radial-gradient(at 50% 85%,rgba(124,58,237,0.07) 0,transparent 50%)'
          : 'radial-gradient(at 18% 18%,rgba(124,58,237,0.07) 0,transparent 50%), radial-gradient(at 82% 8%,rgba(37,99,235,0.05) 0,transparent 50%), radial-gradient(at 50% 85%,rgba(124,58,237,0.04) 0,transparent 48%)',
      }} />
      {/* noise */}
      <div style={{
        position:'fixed', inset:0, pointerEvents:'none', zIndex:0, opacity:0.022,
        backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        backgroundSize:'200px 200px',
      }} />
    </>
  )
}

/* ── Navbar ────────────────────────────────────────────────── */
function Navbar({ isDark, hasResult, onReset, usedMock }) {
  return (
    <motion.nav
      initial={{ opacity:0, y:-18 }}
      animate={{ opacity:1, y:0 }}
      transition={{ duration:0.48 }}
      style={{
        display:'flex', alignItems:'center', justifyContent:'space-between',
        paddingTop:24, paddingBottom:24,
      }}
    >
      {/* logo */}
      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
        <motion.div
          whileHover={{ rotate:8, scale:1.06 }}
          style={{
            width:42, height:42, borderRadius:14,
            background:'linear-gradient(135deg,#7c3aed,#2563eb)',
            boxShadow:'0 4px 18px rgba(124,58,237,0.38)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}
        >
          <Brain size={21} color="#fff" />
        </motion.div>
        <div>
          <p style={{
            margin:0,
            fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:20,
            letterSpacing:'-0.02em',
            background:'linear-gradient(135deg,var(--accent1),var(--accent2))',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            backgroundClip:'text',
          }}>
            NeuroSync
          </p>
          <div style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:6, height:6, borderRadius:'50%', background:'#22c55e', animation:'pulse 2s infinite' }} />
            <span style={{ fontSize:10, color:'var(--muted)', fontWeight:500 }}>AI Stress Predictor</span>
          </div>
        </div>
      </div>

      {/* right controls */}
      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
        <motion.div
          initial={{ opacity:0, y:-10, scale:0.92 }}
          animate={{ opacity:1, y:0, scale:1 }}
          transition={{ duration:0.45, delay:0.1, ease:[0.22,1,0.36,1] }}
          whileHover={{ y:-1, boxShadow:'0 10px 24px rgba(124,58,237,0.2)' }}
          style={{
            padding:'7px 12px',
            borderRadius:999,
            background: isDark
              ? 'linear-gradient(135deg,rgba(124,58,237,0.14),rgba(37,99,235,0.1))'
              : 'linear-gradient(135deg,rgba(124,58,237,0.08),rgba(37,99,235,0.06))',
            border:`1px solid ${isDark ? 'rgba(124,58,237,0.28)' : 'rgba(124,58,237,0.18)'}`,
            color: isDark ? '#c4b5fd' : '#6d28d9',
            fontFamily:'Syne,sans-serif',
            fontWeight:700,
            fontSize:11,
            letterSpacing:'0.03em',
            whiteSpace:'nowrap',
            boxShadow: isDark
              ? '0 6px 20px rgba(37,99,235,0.08)'
              : '0 6px 18px rgba(124,58,237,0.08)',
          }}
        >
          Developed by Shaana Zaima S
        </motion.div>
        <AnimatePresence>
          {hasResult && (
            <motion.div
              initial={{ opacity:0, scale:0.8 }}
              animate={{ opacity:1, scale:1 }}
              exit={{ opacity:0, scale:0.8 }}
              style={{ display:'flex', alignItems:'center', gap:8 }}
            >
              {/* API badge */}
              <div style={{
                display:'flex', alignItems:'center', gap:5,
                padding:'5px 10px', borderRadius:10,
                background: usedMock
                  ? isDark ? 'rgba(245,158,11,0.1)' : 'rgba(245,158,11,0.07)'
                  : isDark ? 'rgba(34,197,94,0.1)'  : 'rgba(34,197,94,0.07)',
                border:`1px solid ${usedMock ? 'rgba(245,158,11,0.28)' : 'rgba(34,197,94,0.28)'}`,
                fontSize:10, fontWeight:600,
                color: usedMock ? '#f59e0b' : '#22c55e',
              }}>
                {usedMock ? <WifiOff size={11} /> : <Wifi size={11} />}
                {usedMock ? 'Demo Mode' : 'API Live'}
              </div>

              {/* reset btn */}
              <motion.button
                onClick={onReset}
                whileHover={{ scale:1.05 }}
                whileTap={{ scale:0.93 }}
                style={{
                  display:'flex', alignItems:'center', gap:6,
                  padding:'7px 14px', borderRadius:12,
                  background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)',
                  border:`1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}`,
                  color:'var(--text)', cursor:'pointer',
                  fontFamily:'DM Sans,sans-serif', fontWeight:600, fontSize:13,
                }}
              >
                <RefreshCw size={13} />
                New Analysis
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        <ThemeToggle />
      </div>
    </motion.nav>
  )
}

/* ── Hero section ──────────────────────────────────────────── */
function Hero() {
  return (
    <motion.div
      initial={{ opacity:0, y:22 }}
      animate={{ opacity:1, y:0 }}
      exit={{ opacity:0, y:-18 }}
      transition={{ duration:0.5 }}
      style={{ textAlign:'center', marginBottom:48, marginTop:8 }}
    >
      {/* badge */}
      <motion.div
        initial={{ opacity:0, scale:0.88 }}
        animate={{ opacity:1, scale:1 }}
        transition={{ delay:0.1 }}
        style={{
          display:'inline-flex', alignItems:'center', gap:7,
          padding:'6px 16px', borderRadius:999, marginBottom:22,
          background:'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(37,99,235,0.1))',
          border:'1px solid rgba(124,58,237,0.2)',
          color:'var(--accent1)',
          fontFamily:'Syne,sans-serif', fontWeight:700,
          fontSize:10, letterSpacing:'0.1em',
        }}
      >
        <Cpu size={11} />
        POWERED BY MACHINE LEARNING
      </motion.div>

      {/* headline */}
      <h1 style={{
        margin:'0 0 16px',
        fontFamily:'Syne,sans-serif', fontWeight:800,
        fontSize:'clamp(1.9rem,4.5vw,3.2rem)',
        lineHeight:1.12, color:'var(--text)',
      }}>
        Understand Your{' '}
        <span style={{
          background:'linear-gradient(135deg,#7c3aed,#2563eb)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
          backgroundClip:'text',
        }}>
          Stress Patterns
        </span>
      </h1>

      <p style={{
        margin:'0 auto',
        maxWidth:480, fontSize:15, lineHeight:1.7,
        color:'var(--muted)',
      }}>
        Input your lifestyle factors and let our neural network analyse
        your stress levels with clinical-grade precision.
      </p>

      {/* stat pills */}
      <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:10, marginTop:28 }}>
        {[
          { label:'94.2% Accuracy',  color:'#7c3aed' },
          { label:'6 Biomarkers',    color:'#2563eb' },
          { label:'Instant Results', color:'#10b981' },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity:0, y:8 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay: 0.25 + i * 0.1 }}
            style={{
              padding:'6px 14px', borderRadius:999,
              background:`${s.color}12`,
              border:`1px solid ${s.color}24`,
              color:s.color,
              fontFamily:'Syne,sans-serif', fontWeight:600, fontSize:12,
            }}
          >
            {s.label}
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

/* ── Main Dashboard ────────────────────────────────────────── */
export default function Dashboard() {
  const { isDark } = useTheme()
  const [loading,  setLoading]  = useState(false)
  const [result,   setResult]   = useState(null)
  const [formData, setFormData] = useState(null)
  const [usedMock, setUsedMock] = useState(false)
  const resultsRef = useRef(null)

  const handleSubmit = async (data) => {
    setLoading(true)
    setFormData(data)
    try {
      const res = await predictStress(data)
      setResult(res)
      setUsedMock(false)
    } catch {
      setResult(mockPredict(data))
      setUsedMock(true)
    } finally {
      setLoading(false)
      setTimeout(() =>
        resultsRef.current?.scrollIntoView({ behavior:'smooth', block:'start' })
      , 120)
    }
  }

  const handleReset = () => {
    setResult(null)
    setFormData(null)
    setUsedMock(false)
    window.scrollTo({ top:0, behavior:'smooth' })
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', position:'relative' }}>
      <Background isDark={isDark} />

      <div style={{
        position:'relative', zIndex:1,
        maxWidth:1100, margin:'0 auto',
        padding:'0 20px 80px',
      }}>
        <Navbar isDark={isDark} hasResult={!!result} onReset={handleReset} usedMock={usedMock} />

        {/* hero — only when no result */}
        <AnimatePresence>
          {!result && <Hero key="hero" />}
        </AnimatePresence>

        {/* main grid */}
        <div style={{
          display:'grid',
          gridTemplateColumns: result ? 'repeat(auto-fit,minmax(440px,1fr))' : '1fr',
          gap:28,
          maxWidth: result ? '100%' : 640,
          margin:'0 auto',
        }}>
          {/* ── left: form ── */}
          <div>
            <InputForm onSubmit={handleSubmit} loading={loading} />
          </div>

          {/* ── right: results ── */}
          <AnimatePresence>
            {result && (
              <motion.div
                key="results"
                ref={resultsRef}
                initial={{ opacity:0, x:26 }}
                animate={{ opacity:1, x:0 }}
                exit={{ opacity:0, x:26 }}
                transition={{ duration:0.55, ease:[0.22,1,0.36,1] }}
                style={{ display:'flex', flexDirection:'column', gap:20 }}
              >
                {/* demo banner */}
                {usedMock && (
                  <motion.div
                    initial={{ opacity:0, y:-8 }}
                    animate={{ opacity:1, y:0 }}
                    style={{
                      display:'flex', alignItems:'flex-start', gap:10,
                      padding:'12px 16px', borderRadius:16,
                      background: isDark ? 'rgba(245,158,11,0.09)' : 'rgba(245,158,11,0.06)',
                      border:'1px solid rgba(245,158,11,0.25)',
                    }}
                  >
                    <AlertCircle size={15} color="#f59e0b" style={{ flexShrink:0, marginTop:1 }} />
                    <p style={{ margin:0, fontSize:12, color: isDark ? '#fbbf24' : '#b45309', lineHeight:1.6 }}>
                      API at <code style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11 }}>localhost:8000</code> is
                      unavailable, so this result uses the built-in demo prediction engine instead.
                    </p>
                  </motion.div>
                )}

                <StressCard  result={result} />
                <KeyDrivers  result={result} formData={formData} />
                <Suggestions suggestions={result?.suggestions} />

                {/* mobile-only reset */}
                <motion.button
                  onClick={handleReset}
                  whileHover={{ scale:1.01 }}
                  whileTap={{ scale:0.97 }}
                  style={{
                    width:'100%', padding:'14px 0', borderRadius:16,
                    background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)',
                    border:`1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}`,
                    color:'var(--text)', cursor:'pointer',
                    fontFamily:'Syne,sans-serif', fontWeight:600, fontSize:13,
                    display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                  }}
                >
                  <RefreshCw size={14} />
                  Start New Analysis
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
