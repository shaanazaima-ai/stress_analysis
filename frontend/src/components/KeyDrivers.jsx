import React from 'react'
import { motion } from 'framer-motion'
import {
  Moon, Dumbbell, Briefcase, Heart, Coffee,
  Activity, Users, Zap, BrainCircuit,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

const FACTOR_META = {
  sleep_hours: {
    title: 'Sleep',
    Icon: Moon,
    color: '#818cf8',
    unit: 'hrs/night',
    describe: (value) => {
      if (value < 6) return 'Lower sleep may be limiting recovery and raising baseline stress.'
      if (value < 7.5) return 'Your sleep is decent, but a bit more consistency could help recovery.'
      return 'Sleep looks supportive overall and may be helping your recovery.'
    },
  },
  work_hours: {
    title: 'Work Hours',
    Icon: Briefcase,
    color: '#f59e0b',
    unit: 'hrs/day',
    describe: (value) => {
      if (value > 9) return 'Longer workdays can add strain and reduce time for recovery.'
      if (value > 7) return 'Workload looks moderate and may be contributing some pressure.'
      return 'Work hours look fairly manageable right now.'
    },
  },
  screen_time: {
    title: 'Screen Time',
    Icon: Coffee,
    color: '#a78bfa',
    unit: 'hrs/day',
    describe: (value) => {
      if (value > 8) return 'Higher screen time can increase fatigue and mental overload.'
      if (value > 5) return 'Screen time is moderate and may be adding some cognitive load.'
      return 'Screen time looks relatively contained.'
    },
  },
  physical_activity: {
    title: 'Physical Activity',
    Icon: Dumbbell,
    color: '#34d399',
    unit: 'hrs/week',
    describe: (value) => {
      if (value < 2) return 'Low movement can reduce stress recovery and overall resilience.'
      if (value < 5) return 'Activity is present, though a little more could improve recovery support.'
      return 'Physical activity looks supportive and may be buffering stress.'
    },
  },
  mood_score: {
    title: 'Mood',
    Icon: Heart,
    color: '#f472b6',
    unit: '/10',
    describe: (value) => {
      if (value <= 4) return 'A lower mood score often travels with higher perceived stress.'
      if (value <= 6) return 'Mood is middling and may be part of the stress picture.'
      return 'Mood looks relatively stable at the moment.'
    },
  },
  anxiety_level: {
    title: 'Anxiety',
    Icon: Activity,
    color: '#60a5fa',
    unit: '/10',
    describe: (value) => {
      if (value >= 7) return 'Elevated anxiety is one of the strongest signals in this prediction.'
      if (value >= 5) return 'Anxiety looks noticeable and may be pushing stress upward.'
      return 'Anxiety looks relatively contained right now.'
    },
  },
  social_interaction: {
    title: 'Social Connection',
    Icon: Users,
    color: '#22c55e',
    unit: 'hrs/week',
    describe: (value) => {
      if (value < 3) return 'Lower social connection can reduce emotional recovery and support.'
      if (value < 6) return 'Social time is moderate and could be strengthened for better recovery.'
      return 'Social interaction looks supportive overall.'
    },
  },
  work_pressure: {
    title: 'Work Pressure',
    Icon: Zap,
    color: '#fb7185',
    unit: '/10',
    describe: (value) => {
      if (value >= 7) return 'High work pressure is likely a major driver of this result.'
      if (value >= 5) return 'Work pressure looks meaningful and may be elevating stress.'
      return 'Work pressure looks fairly manageable at the moment.'
    },
  },
}

function scoreConcern(key, value) {
  switch (key) {
    case 'sleep_hours': return Math.max(0, 7.5 - value) * 1.5
    case 'work_hours': return Math.max(0, value - 8) * 1.3
    case 'screen_time': return Math.max(0, value - 5) * 1.1
    case 'physical_activity': return Math.max(0, 4 - value) * 1.6
    case 'mood_score': return Math.max(0, 6 - value) * 1.4
    case 'anxiety_level': return Math.max(0, value - 4) * 1.8
    case 'social_interaction': return Math.max(0, 5 - value) * 1.1
    case 'work_pressure': return Math.max(0, value - 4) * 1.7
    default: return 0
  }
}

function buildDrivers(result, formData) {
  const explicit = Array.isArray(result?.top_factors) ? result.top_factors : []
  const fallback = Object.entries(formData ?? {})
    .filter(([key]) => FACTOR_META[key])
    .sort((a, b) => scoreConcern(b[0], Number(b[1])) - scoreConcern(a[0], Number(a[1])))
    .map(([key]) => key)

  const orderedKeys = [...explicit, ...fallback]
    .filter((key, index, arr) => FACTOR_META[key] && arr.indexOf(key) === index)
    .slice(0, 3)

  return orderedKeys.map((key, index) => {
    const meta = FACTOR_META[key]
    const rawValue = Number(formData?.[key])
    const hasValue = Number.isFinite(rawValue)

    return {
      key,
      title: meta.title,
      Icon: meta.Icon,
      color: meta.color,
      value: hasValue ? `${rawValue} ${meta.unit}` : 'Important factor',
      text: meta.describe(hasValue ? rawValue : 0),
      rank: index + 1,
    }
  })
}

export default function KeyDrivers({ result, formData }) {
  const { isDark } = useTheme()
  const drivers = buildDrivers(result, formData)

  if (!drivers.length) return null

  return (
    <motion.div
      initial={{ opacity:0, y:18 }}
      animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1] }}
    >
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
        <div style={{
          width:40, height:40, borderRadius:14,
          background:'linear-gradient(135deg,rgba(96,165,250,0.14),rgba(59,130,246,0.12))',
          border:'1px solid rgba(96,165,250,0.24)',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <BrainCircuit size={17} color="#60a5fa" />
        </div>
        <div>
          <p style={{ margin:0, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, color:'var(--text)' }}>
            Key Drivers
          </p>
          <p style={{ margin:0, fontSize:11, color:'var(--muted)' }}>The strongest signals shaping this prediction</p>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {drivers.map((driver, index) => {
          const { Icon } = driver
          return (
            <motion.div
              key={driver.key}
              initial={{ opacity:0, x:-18 }}
              animate={{ opacity:1, x:0 }}
              transition={{ delay:0.06 + index * 0.08, duration:0.45, ease:[0.22,1,0.36,1] }}
              whileHover={{ scale:1.012, transition:{ duration:0.18 } }}
              style={{
                borderRadius:18,
                padding:'15px 16px',
                display:'flex',
                alignItems:'flex-start',
                gap:13,
                background: isDark
                  ? 'linear-gradient(135deg,rgba(26,37,64,0.76),rgba(15,24,41,0.76))'
                  : 'rgba(255,255,255,0.92)',
                border:`1px solid ${isDark ? `${driver.color}28` : `${driver.color}20`}`,
                boxShadow: isDark
                  ? '0 3px 18px rgba(0,0,0,0.22)'
                  : '0 2px 12px rgba(15,23,42,0.05)',
                backdropFilter:'blur(14px)',
              }}
            >
              <div style={{
                width:38, height:38, borderRadius:11, flexShrink:0, marginTop:1,
                background:`${driver.color}18`,
                border:`1px solid ${driver.color}30`,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <Icon size={16} color={driver.color} />
              </div>

              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
                  <p style={{ margin:'0 0 4px', fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:14, color:'var(--text)' }}>
                    {driver.title}
                  </p>
                  <span style={{
                    padding:'4px 8px',
                    borderRadius:999,
                    background:`${driver.color}14`,
                    color:driver.color,
                    fontFamily:'JetBrains Mono,monospace',
                    fontSize:11,
                    fontWeight:700,
                    whiteSpace:'nowrap',
                  }}>
                    {driver.value}
                  </span>
                </div>
                <p style={{ margin:0, fontSize:13, lineHeight:1.6, color:'var(--muted)' }}>
                  {driver.text}
                </p>
              </div>

              <div style={{
                width:24, height:24, borderRadius:8, flexShrink:0,
                background:`${driver.color}18`,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontFamily:'JetBrains Mono,monospace', fontSize:11, fontWeight:700,
                color:driver.color,
              }}>
                {driver.rank}
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
