import React from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from 'recharts'
import { BarChart2 } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

const LABELS = {
  sleep_hours:      'Sleep',
  work_hours:       'Work Hrs',
  screen_time:      'Screen',
  physical_activity:'Exercise',
  mood_score:       'Mood',
  anxiety_level:    'Anxiety',
  social_interaction:'Social',
  work_pressure:    'Pressure',
}

const COLORS = ['#818cf8','#34d399','#f59e0b','#f472b6','#60a5fa','#a78bfa']

function ChartCard({ title, isDark, children }) {
  return (
    <div style={{
      borderRadius:22,
      padding:'22px 20px',
      background: isDark
        ? 'linear-gradient(135deg,rgba(26,37,64,0.82),rgba(15,24,41,0.82))'
        : 'linear-gradient(135deg,rgba(255,255,255,0.96),rgba(248,250,255,0.92))',
      border:`1px solid ${isDark ? 'rgba(30,48,85,0.75)' : 'rgba(226,232,240,0.75)'}`,
      boxShadow: isDark ? '0 4px 22px rgba(0,0,0,0.22)' : '0 4px 22px rgba(15,23,42,0.05)',
    }}>
      <p style={{
        margin:'0 0 16px',
        fontFamily:'Syne,sans-serif', fontWeight:700,
        fontSize:11, letterSpacing:'0.1em',
        color:'var(--muted)',
      }}>{title}</p>
      {children}
    </div>
  )
}

function CustomTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      padding:'8px 12px', borderRadius:12,
      background: isDark ? 'rgba(26,37,64,0.96)' : 'rgba(255,255,255,0.97)',
      border:`1px solid ${isDark ? '#1e3055' : '#e2e8f0'}`,
      boxShadow:'0 8px 24px rgba(0,0,0,0.15)',
      backdropFilter:'blur(12px)',
    }}>
      <p style={{ margin:'0 0 4px', fontFamily:'Syne,sans-serif', fontWeight:600, fontSize:12, color:'var(--text)' }}>
        {label}
      </p>
      {payload.map((p,i) => (
        <p key={i} style={{ margin:0, fontFamily:'JetBrains Mono,monospace', fontSize:11, color:p.color }}>
          value: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function Charts({ formData }) {
  const { isDark } = useTheme()
  if (!formData) return null

  const barData = Object.entries(formData)
    .filter(([k]) => LABELS[k])
    .map(([k, v], i) => ({
      name:  LABELS[k],
      value: typeof v === 'number' ? v : 5,
      color: COLORS[i % COLORS.length],
    }))

  const radarData = barData.map(d => ({
    subject:  d.name,
    value:    d.value,
    fullMark: 10,
  }))

  const axisClr = isDark ? 'rgba(136,153,180,0.65)' : 'rgba(100,116,139,0.55)'
  const gridClr = isDark ? 'rgba(30,48,85,0.55)'    : 'rgba(226,232,240,0.75)'

  return (
    <motion.div
      initial={{ opacity:0, y:18 }}
      animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, delay:0.15, ease:[0.22,1,0.36,1] }}
    >
      {/* section header */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
        <div style={{
          width:40, height:40, borderRadius:14,
          background:'linear-gradient(135deg,rgba(96,165,250,0.14),rgba(59,130,246,0.12))',
          border:'1px solid rgba(96,165,250,0.24)',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <BarChart2 size={17} color="#60a5fa" />
        </div>
        <div>
          <p style={{ margin:0, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, color:'var(--text)' }}>
            Factor Analysis
          </p>
          <p style={{ margin:0, fontSize:11, color:'var(--muted)' }}>Visual breakdown of your lifestyle inputs</p>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {/* Bar chart */}
        <ChartCard title="INPUT FACTORS — BAR VIEW" isDark={isDark}>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={barData} barSize={26} margin={{ top:4, right:4, left:-22, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridClr} vertical={false} />
              <XAxis dataKey="name" tick={{ fill:axisClr, fontSize:11, fontFamily:'DM Sans' }}
                axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:axisClr, fontSize:11, fontFamily:'JetBrains Mono' }}
                axisLine={false} tickLine={false} domain={[0,12]} />
              <Tooltip content={<CustomTooltip isDark={isDark} />} cursor={false} />
              <Bar dataKey="value" radius={[6,6,0,0]}
                isAnimationActive animationDuration={1200} animationEasing="ease-out">
                {barData.map((d,i) => (
                  <Cell key={i} fill={d.color} fillOpacity={0.82} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Radar chart */}
        <ChartCard title="RADAR OVERVIEW" isDark={isDark}>
          <ResponsiveContainer width="100%" height={210}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={gridClr} />
              <PolarAngleAxis dataKey="subject"
                tick={{ fill:axisClr, fontSize:10, fontFamily:'DM Sans' }} />
              <Radar name="Value" dataKey="value"
                stroke="#7c3aed" fill="#7c3aed"
                fillOpacity={isDark ? 0.22 : 0.13}
                strokeWidth={2}
                isAnimationActive animationDuration={1200}
              />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </motion.div>
  )
}
