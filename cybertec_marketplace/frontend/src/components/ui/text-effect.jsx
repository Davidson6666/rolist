import { AnimatePresence, motion } from 'framer-motion'

const presets = {
  blur: {
    hidden: { opacity: 0, filter: 'blur(10px)', y: 8 },
    visible: { opacity: 1, filter: 'blur(0px)', y: 0 },
  },
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  slide: {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
  },
}

export default function TextEffect({ children, className = '', preset = 'blur', delay = 0 }) {
  const words = children.split(' ')
  const itemVariants = presets[preset] || presets.blur

  return (
    <AnimatePresence mode="popLayout">
      <motion.span
        initial="hidden"
        animate="visible"
        className={`text-effect ${className}`}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.055, delayChildren: delay } },
        }}
        aria-label={children}
      >
        {words.map((word, index) => (
          <span key={`${word}-${index}`} aria-hidden="true">
            <motion.span
              className="text-effect-word"
              variants={itemVariants}
              transition={{ duration: 0.48, ease: 'easeOut' }}
            >
              {word}
            </motion.span>
            {index < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </motion.span>
    </AnimatePresence>
  )
}