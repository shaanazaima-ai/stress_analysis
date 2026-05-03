import React from 'react'
import { ThemeProvider } from './context/ThemeContext.jsx'
import Dashboard from './pages/Dashboard.jsx'

export default function App() {
  return (
    <ThemeProvider>
      <Dashboard />
    </ThemeProvider>
  )
}
