import { motion } from 'framer-motion'

export default function AuroraBackground({ children, className = '' }) {
  return (
    <main className={`aurora-background ${className}`}>
      <div className="aurora-background-glow" aria-hidden="true" />
      <motion.div
        className="aurora-background-orbit aurora-background-orbit-blue"
        animate={{ x: ['-8%', '12%', '-8%'], y: ['4%', '-5%', '4%'] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />
      <motion.div
        className="aurora-background-orbit aurora-background-orbit-green"
        animate={{ x: ['8%', '-10%', '8%'], y: ['-3%', '8%', '-3%'] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      />
      {children}
    </main>
  )
}