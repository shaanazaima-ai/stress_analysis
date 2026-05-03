import React from 'react'
import { motion } from 'framer-motion'
import {
  Moon, Wind, Users, Dumbbell, Coffee,
  Leaf, BookOpen, Music, Timer, Phone, Sparkles,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

const GRADIENTS = [
  { from:'#818cf8', to:'#6366f1' },
  { from:'#34d399', to:'#10b981' },
  { from:'#f472b6', to:'#ec4899' },
  { from:'#60a5fa', to:'#3b82f6' },
  { from:'#fbbf24', to:'#f59e0b' },
]

function pickIcon(text = '') {
  const t = text.toLowerCase()
  if (t.includes('sleep'))                              return Moon
  if (t.includes('breath') || t.includes('meditat') || t.includes('relax')) return Wind
  if (t.includes('social') || t.includes('friend'))    return Users
  if (t.includes('exercise') || t.includes('walk') || t.includes('physical')) return Dumbbell
  if (t.includes('caffeine') || t.includes('coffee'))  return Coffee
  if (t.includes('mindful') || t.includes('nature'))   return Leaf
  if (t.includes('read') || t.includes('journal'))     return BookOpen
  if (t.includes('music') || t.includes('hobby'))      return Music
  if (t.includes('break') || t.includes('rest'))       return Timer
  if (t.includes('help') || t.includes('professional')) return Phone
  return Sparkles
}

function normalise(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.slice(0,5).map(r => (typeof r === 'string' ? { text:r } : r))
  if (typeof raw === 'string')
    return raw.split(/\n|(?:^|\n)\s*[•\-–]\s*/)
      .map(s => s.trim()).filter(s => s.length > 10)
      .slice(0,5).map(text => ({ text }))
  return []
}

export default function Suggestions({ suggestions }) {
  const { isDark } = useTheme()
  const items = normalise(suggestions)
  if (!items.length) return null

  return (
    <motion.div
      initial={{ opacity:0, y:18 }}
      animate={{ opacity:1, y:0 }}
      transition={{ duration:0.55, ease:[0.22,1,0.36,1] }}
    >
      {/* section header */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
        <div style={{
          width:40, height:40, borderRadius:14,
          background:'linear-gradient(135deg,rgba(124,58,237,0.14),rgba(37,99,235,0.12))',
          border:'1px solid rgba(124,58,237,0.24)',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <Sparkles size={17} color="#a78bfa" />
        </div>
        <div>
          <p style={{ margin:0, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:16, color:'var(--text)' }}>
            Personalised Suggestions
          </p>
          <p style={{ margin:0, fontSize:11, color:'var(--muted)' }}>AI-curated recommendations for your profile</p>
        </div>
      </div>

      {/* cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {items.map((item, i) => {
          const text = item.text || item.suggestion || String(item)
          const title = item.title ?? null
          const Icon  = pickIcon(title || text)
          const grad  = GRADIENTS[i % GRADIENTS.length]

          return (
            <motion.div
              key={i}
              initial={{ opacity:0, x:-18 }}
              animate={{ opacity:1, x:0 }}
              transition={{ delay: 0.08 + i * 0.09, duration:0.45, ease:[0.22,1,0.36,1] }}
              whileHover={{ scale:1.014, transition:{ duration:0.18 } }}
              style={{
                position:'relative',
                borderRadius:18,
                padding:'14px 16px',
                display:'flex', alignItems:'flex-start', gap:13,
                background: isDark
                  ? 'linear-gradient(135deg,rgba(26,37,64,0.75),rgba(15,24,41,0.75))'
                  : 'rgba(255,255,255,0.92)',
                border:`1px solid ${isDark
                  ? `${grad.from}28`
                  : `${grad.from}22`}`,
                backdropFilter:'blur(14px)',
                boxShadow: isDark
                  ? `0 3px 18px rgba(0,0,0,0.22), inset 0 0 0 1px rgba(255,255,255,0.025)`
                  : '0 2px 12px rgba(15,23,42,0.05)',
                cursor:'default',
              }}
            >
              {/* left accent bar */}
              <div style={{
                position:'absolute', left:0, top:12, bottom:12, width:3, borderRadius:999,
                background:`linear-gradient(to bottom,${grad.from},${grad.to})`,
                opacity:0.75,
              }} />

              {/* icon */}
              <div style={{
                width:38, height:38, borderRadius:11, flexShrink:0, marginTop:1,
                background:`linear-gradient(135deg,${grad.from}1e,${grad.to}14)`,
                border:`1px solid ${grad.from}30`,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <Icon size={16} color={grad.from} />
              </div>

              {/* text */}
              <div style={{ flex:1, minWidth:0 }}>
                {title && (
                  <p style={{
                    margin:'0 0 4px',
                    fontFamily:'Syne,sans-serif', fontWeight:600, fontSize:13,
                    color:'var(--text)',
                  }}>{title}</p>
                )}
                <p style={{
                  margin:0, fontSize:13, lineHeight:1.6,
                  color: title ? 'var(--muted)' : 'var(--text)',
                }}>{text}</p>
              </div>

              {/* number badge */}
              <div style={{
                width:24, height:24, borderRadius:8, flexShrink:0,
                background:`${grad.from}18`,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontFamily:'JetBrains Mono,monospace', fontSize:11, fontWeight:700,
                color:grad.from,
              }}>
                {i + 1}
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
