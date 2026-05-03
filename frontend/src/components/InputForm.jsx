import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  User, Moon, Dumbbell, Briefcase, Heart,
  Coffee, Activity, ChevronDown, Zap, ArrowRight, Loader2, Minus, Plus,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

/* ─── Slider field config ─────────────────────────────────── */
const SLIDERS = [
  {
    key:   'sleep_hours',
    label: 'Sleep Hours',
    desc:  'Hours of sleep per night',
    icon:  Moon,
    min: 0, max: 24,
    color: '#818cf8',
  },
  {
    key:   'work_hours',
    label: 'Daily Work Hours',
    desc:  'Hours worked per day',
    icon:  Briefcase,
    min: 0, max: 24,
    color: '#f59e0b',
  },
  {
    key:   'screen_time',
    label: 'Screen Time',
    desc:  'Daily screen time in hours',
    icon:  Coffee,
    min: 0, max: 24,
    color: '#a78bfa',
  },
  {
    key:   'physical_activity',
    label: 'Physical Activity',
    desc:  'Hours of physical activity per week',
    icon:  Dumbbell,
    min: 0, max: 24,
    color: '#34d399',
  },
  {
    key:   'mood_score',
    label: 'Mood Score',
    desc:  'Self-reported mood (1–10)',
    icon:  Heart,
    min: 1, max: 10,
    color: '#f472b6',
  },
  {
    key:   'anxiety_level',
    label: 'Anxiety Level',
    desc:  'Self-reported anxiety (1–10)',
    icon:  Activity,
    min: 1, max: 10,
    color: '#60a5fa',
  },
  {
    key:   'social_interaction',
    label: 'Social Interaction',
    desc:  'Hours of weekly social interaction',
    icon:  User,
    min: 0, max: 10,
    color: '#22c55e',
  },
  {
    key:   'work_pressure',
    label: 'Work Pressure',
    desc:  'Perceived work pressure (1–10)',
    icon:  Zap,
    min: 1, max: 10,
    color: '#fb7185',
  },
]

const DEFAULTS = {
  age: 28,
  gender: 'male',
  sleep_hours:     7,
  work_hours:      8,
  screen_time:     5,
  physical_activity: 4,
  mood_score:      6,
  anxiety_level:   4,
  social_interaction: 6,
  work_pressure:   5,
}

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Non-binary / Other' },
]

const AGE_MIN = 10
const AGE_MAX = 100

/* ─── Single slider row ───────────────────────────────────── */
function SliderRow({ cfg, value, onChange, isDark }) {
  const Icon   = cfg.icon
  const pct    = ((value - cfg.min) / (cfg.max - cfg.min)) * 100
  const cssVal = `${pct.toFixed(1)}%`

  return (
    <div>
      {/* Label row */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 8 }}>
        <div style={{ display:'flex', alignItems:'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: `${cfg.color}18`,
            border: `1px solid ${cfg.color}35`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={14} color={cfg.color} />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontFamily: 'Syne, sans-serif', fontWeight: 600, color: 'var(--text)' }}>
              {cfg.label}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: 'var(--muted)' }}>{cfg.desc}</p>
          </div>
        </div>
        {/* Value badge */}
        <div style={{
          minWidth: 40, height: 28, borderRadius: 9,
          background: `${cfg.color}16`,
          border: `1px solid ${cfg.color}32`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 13, fontWeight: 700,
          color: cfg.color,
          padding: '0 8px',
        }}>
          {value}
        </div>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={cfg.min}
        max={cfg.max}
        value={value}
        onChange={e => onChange(cfg.key, Number(e.target.value))}
        style={{
          width: '100%',
          '--val': cssVal,
          '--thumb-color': cfg.color,
          '--border': isDark ? '#1e3055' : '#e2e8f0',
        }}
      />
      <div style={{ display:'flex', justifyContent:'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 10, color: 'var(--muted)' }}>{cfg.min}</span>
        <span style={{ fontSize: 10, color: 'var(--muted)' }}>{cfg.max}</span>
      </div>
    </div>
  )
}

/* ─── Card wrapper ────────────────────────────────────────── */
function Card({ children, isDark, style = {} }) {
  return (
    <div style={{
      position: 'relative',
      overflow: 'visible',
      borderRadius: 24,
      padding: 24,
      background: isDark
        ? 'linear-gradient(135deg,rgba(26,37,64,0.92),rgba(15,24,41,0.92))'
        : 'linear-gradient(135deg,rgba(255,255,255,0.96),rgba(248,250,255,0.94))',
      border: `1px solid ${isDark ? 'rgba(30,48,85,0.8)' : 'rgba(226,232,240,0.8)'}`,
      backdropFilter: 'blur(20px)',
      boxShadow: isDark
        ? '0 4px 32px rgba(0,0,0,0.28)'
        : '0 4px 32px rgba(15,23,42,0.06)',
      ...style,
    }}>
      {children}
    </div>
  )
}

function SectionHeader({ icon: Icon, iconColor, bg, border, title, sub }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap: 10, marginBottom: 20 }}>
      <div style={{
        width: 34, height: 34, borderRadius: 11,
        background: bg, border: `1px solid ${border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={16} color={iconColor} />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: 14, fontFamily: 'Syne, sans-serif', fontWeight: 700, color: 'var(--text)' }}>
          {title}
        </p>
        <p style={{ margin: 0, fontSize: 11, color: 'var(--muted)' }}>{sub}</p>
      </div>
    </div>
  )
}

/* ─── Main component ──────────────────────────────────────── */
export default function InputForm({ onSubmit, loading }) {
  const { isDark } = useTheme()
  const [form, setForm] = useState(DEFAULTS)
  const [isGenderOpen, setIsGenderOpen] = useState(false)
  const genderRef = useRef(null)

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }))
  const clampAge = (value) => Math.min(AGE_MAX, Math.max(AGE_MIN, value))
  const setAge = (value) => {
    if (value === '') {
      set('age', '')
      return
    }

    const parsed = Number(value)
    if (Number.isNaN(parsed)) return
    set('age', clampAge(parsed))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!genderRef.current?.contains(event.target)) {
        setIsGenderOpen(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  const selectedGender = GENDER_OPTIONS.find(option => option.value === form.gender) ?? GENDER_OPTIONS[0]

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 14,
    fontFamily: 'DM Sans, sans-serif',
    fontSize: 14,
    fontWeight: 500,
    outline: 'none',
    color: 'var(--text)',
    background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)',
    border: `1.5px solid ${isDark ? '#1e3055' : '#e2e8f0'}`,
    transition: 'border-color 0.2s, box-shadow 0.2s',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22,1,0.36,1] }}
    >
      <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap: 20 }}>

        {/* ── Personal info ── */}
        <Card isDark={isDark} style={{ zIndex: isGenderOpen ? 30 : 2 }}>
          <SectionHeader
            icon={User} iconColor="#8b5cf6"
            bg="rgba(139,92,246,0.12)" border="rgba(139,92,246,0.25)"
            title="Personal Information" sub="Basic demographic details"
          />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 14 }}>
            {/* Age */}
            <div>
              <label style={{ display:'block', fontSize:10, fontWeight:700, letterSpacing:'0.08em', color:'var(--muted)', marginBottom: 6 }}>
                AGE
              </label>
              <div style={{
                ...inputStyle,
                display:'flex',
                alignItems:'center',
                gap:10,
                height:52,
                padding:'7px 8px',
              }}>
                <button
                  type="button"
                  onClick={() => setAge((Number(form.age) || AGE_MIN) - 1)}
                  aria-label="Decrease age"
                  style={{
                    width:36,
                    height:36,
                    borderRadius:12,
                    border:`1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}`,
                    background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)',
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'center',
                    color:'var(--text)',
                    cursor:'pointer',
                    flexShrink:0,
                  }}
                >
                  <Minus size={14} />
                </button>

                <div style={{ flex:1, minWidth:0 }}>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={form.age}
                    onChange={e => setAge(e.target.value)}
                    onBlur={() => setAge(Number(form.age) || AGE_MIN)}
                    style={{
                      width:'100%',
                      border:'none',
                      outline:'none',
                      background:'transparent',
                      color:'var(--text)',
                      fontFamily:'JetBrains Mono, monospace',
                      fontWeight:700,
                      fontSize:16,
                      lineHeight:1.2,
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setAge((Number(form.age) || AGE_MIN) + 1)}
                  aria-label="Increase age"
                  style={{
                    width:36,
                    height:36,
                    borderRadius:12,
                    border:'none',
                    background:'linear-gradient(135deg,#7c3aed,#2563eb)',
                    boxShadow:'0 8px 20px rgba(124,58,237,0.22)',
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'center',
                    color:'#fff',
                    cursor:'pointer',
                    flexShrink:0,
                  }}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            {/* Gender */}
            <div ref={genderRef} style={{ position:'relative' }}>
              <label style={{ display:'block', fontSize:10, fontWeight:700, letterSpacing:'0.08em', color:'var(--muted)', marginBottom: 6 }}>
                GENDER
              </label>
              <button
                type="button"
                onClick={() => setIsGenderOpen(open => !open)}
                style={{
                  ...inputStyle,
                  display:'flex',
                  alignItems:'center',
                  justifyContent:'space-between',
                  cursor:'pointer',
                  textAlign:'left',
                  height:52,
                  boxShadow: isGenderOpen ? '0 0 0 3px rgba(124,58,237,0.14)' : 'none',
                  borderColor: isGenderOpen ? '#7c3aed' : (isDark ? '#1e3055' : '#e2e8f0'),
                  paddingRight: 42,
                }}
              >
                <span>{selectedGender.label}</span>
                <ChevronDown
                  size={15}
                  color={isGenderOpen ? '#a78bfa' : 'var(--muted)'}
                  style={{
                    position:'absolute',
                    right:14,
                    top:'calc(50% + 10px)',
                    transform:`translateY(-50%) rotate(${isGenderOpen ? 180 : 0}deg)`,
                    pointerEvents:'none',
                    transition:'transform 0.2s ease, color 0.2s ease',
                  }}
                />
              </button>

              <AnimatePresence>
                {isGenderOpen && (
                  <motion.div
                    initial={{ opacity:0, y:-8, scale:0.98 }}
                    animate={{ opacity:1, y:0, scale:1 }}
                    exit={{ opacity:0, y:-6, scale:0.98 }}
                    transition={{ duration:0.18, ease:[0.22,1,0.36,1] }}
                    style={{
                      position:'absolute',
                      top:'calc(100% + 8px)',
                      left:0,
                      right:0,
                      zIndex:20,
                      padding:8,
                      borderRadius:16,
                      background: isDark
                        ? 'linear-gradient(180deg,rgba(21,31,56,0.98),rgba(14,23,41,0.98))'
                        : 'linear-gradient(180deg,rgba(255,255,255,0.99),rgba(245,247,255,0.98))',
                      border:`1px solid ${isDark ? 'rgba(124,58,237,0.34)' : 'rgba(124,58,237,0.2)'}`,
                      boxShadow: isDark
                        ? '0 18px 42px rgba(0,0,0,0.35)'
                        : '0 18px 42px rgba(15,23,42,0.14)',
                      backdropFilter:'blur(18px)',
                    }}
                  >
                    {GENDER_OPTIONS.map((option, index) => {
                      const isSelected = option.value === form.gender
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            set('gender', option.value)
                            setIsGenderOpen(false)
                          }}
                          style={{
                            width:'100%',
                            border:'none',
                            borderRadius:12,
                            padding:'11px 12px',
                            marginBottom: index === GENDER_OPTIONS.length - 1 ? 0 : 4,
                            background: isSelected
                              ? 'linear-gradient(135deg,rgba(124,58,237,0.24),rgba(37,99,235,0.18))'
                              : 'transparent',
                            color: isSelected ? '#f8fafc' : 'var(--text)',
                            cursor:'pointer',
                            textAlign:'left',
                            fontFamily:'DM Sans, sans-serif',
                            fontSize:14,
                            fontWeight:isSelected ? 700 : 500,
                            transition:'background 0.18s ease, color 0.18s ease',
                          }}
                        >
                          {option.label}
                        </button>
                      )
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Card>

        {/* ── Lifestyle sliders ── */}
        <Card isDark={isDark} style={{ zIndex: 1 }}>
          <SectionHeader
            icon={Activity} iconColor="#38bdf8"
            bg="rgba(56,189,248,0.12)" border="rgba(56,189,248,0.25)"
            title="Lifestyle Factors" sub="Rate each factor from its min to max"
          />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px,1fr))', gap:'20px 32px' }}>
            {SLIDERS.map(cfg => (
              <SliderRow
                key={cfg.key}
                cfg={cfg}
                value={form[cfg.key]}
                onChange={set}
                isDark={isDark}
              />
            ))}
          </div>
        </Card>

        {/* ── Submit ── */}
        <motion.button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '15px 0',
            borderRadius: 18,
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            background: 'linear-gradient(135deg,#7c3aed,#2563eb)',
            color: '#fff',
            fontFamily: 'Syne, sans-serif',
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: '0.02em',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: loading ? 'none' : '0 8px 30px rgba(124,58,237,0.38)',
            opacity: loading ? 0.75 : 1,
          }}
          whileHover={!loading ? { scale: 1.012, boxShadow: '0 12px 38px rgba(124,58,237,0.48)' } : {}}
          whileTap={!loading ? { scale: 0.975 } : {}}
        >
          {/* shimmer */}
          {!loading && (
            <motion.div
              style={{
                position:'absolute', inset:0,
                background: 'linear-gradient(100deg,transparent 30%,rgba(255,255,255,0.12) 50%,transparent 70%)',
                transform: 'skewX(-15deg)',
              }}
              animate={{ x: ['-100%','200%'] }}
              transition={{ repeat: Infinity, duration: 2.8, ease:'linear', repeatDelay: 1.2 }}
            />
          )}
          <span style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'center', gap: 10 }}>
            {loading
              ? <><Loader2 size={17} className="animate-spin" /><span>Analysing patterns…</span></>
              : <><Zap size={17} /><span>Predict My Stress Level</span><ArrowRight size={15} /></>
            }
          </span>
        </motion.button>

      </form>
    </motion.div>
  )
}
