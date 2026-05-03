import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

export default function ThemeToggle() {
  const { isDark, toggle } = useTheme()

  return (
    <motion.button
      onClick={toggle}
      aria-label="Toggle dark/light mode"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      style={{
        width: 44,
        height: 44,
        borderRadius: 14,
        border: `1px solid ${isDark ? 'rgba(167,139,250,0.3)' : 'rgba(124,58,237,0.18)'}`,
        background: isDark
          ? 'linear-gradient(135deg,rgba(167,139,250,0.13),rgba(96,165,250,0.1))'
          : 'linear-gradient(135deg,rgba(124,58,237,0.08),rgba(37,99,235,0.07))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        flexShrink: 0,
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            initial={{ rotate: -80, opacity: 0, scale: 0.4 }}
            animate={{ rotate: 0,   opacity: 1, scale: 1   }}
            exit={{   rotate:  80, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            style={{ display: 'flex' }}
          >
            <Moon size={17} color="#a78bfa" />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ rotate:  80, opacity: 0, scale: 0.4 }}
            animate={{ rotate:  0,  opacity: 1, scale: 1   }}
            exit={{   rotate: -80, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            style={{ display: 'flex' }}
          >
            <Sun size={17} color="#7c3aed" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
