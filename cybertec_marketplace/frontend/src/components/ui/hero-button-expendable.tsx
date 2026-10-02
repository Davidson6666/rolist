import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BarChart3, Check, Globe2, X } from 'lucide-react';
import { GodRays, MeshGradient } from '@paper-design/shaders-react';
import rolistLogo from '../../../logo/favicon.svg';

type HeroProps = {
  children: ReactNode;
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
  triggerLabel?: string;
};

export default function Hero({
  children,
  eyebrow = 'Acesso seguro ao marketplace',
  title = 'Encontre seu próximo',
  highlight = 'equipamento tech',
  description = 'Entre na sua conta para anunciar, destacar e gerenciar seus produtos com praticidade.',
  triggerLabel = 'Entrar na sua conta',
}: HeroProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isExpanded ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isExpanded]);

  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-6 sm:py-20">
      <div className="pointer-events-none absolute inset-0 opacity-80">
        <GodRays
          colorBack="#00000000"
          colors={['#1685f540', '#36d51b30', '#4ba2ff35', '#0b234940']}
          colorBloom="#1685f5"
          offsetX={0.85}
          offsetY={-1}
          intensity={0.42}
          spotty={0.45}
          midSize={10}
          midIntensity={0}
          density={0.38}
          bloom={0.3}
          speed={0.5}
          scale={1.6}
          frame={3332042.8159981333}
          style={{ height: '100%', width: '100%', position: 'absolute', inset: 0 }}
        />
      </div>

      <div className="relative z-10 flex max-w-3xl flex-col items-center gap-6 text-center sm:gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center rounded-full border border-line bg-white/60 px-3 py-1 text-sm font-medium text-ink shadow-sm backdrop-blur-sm"
        >
          <span className="mr-2 flex h-2 w-2 rounded-full bg-moss" />
          {eyebrow}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-5xl md:text-6xl"
        >
          {title}{' '}
          <span className="bg-gradient-to-br from-rust to-gold bg-clip-text text-transparent">{highlight}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl px-4 text-base leading-relaxed text-muted sm:text-lg"
        >
          {description}
        </motion.p>

        <AnimatePresence initial={false}>
          {!isExpanded && (
            <motion.div className="relative mt-4 inline-block">
              <motion.div
                layout
                layoutId="cta-card"
                className="absolute inset-0 rounded-full bg-rust shadow-lg shadow-rust/20"
              />
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                exit={{ opacity: 0, scale: 0.8 }}
                type="button"
                onClick={() => setIsExpanded(true)}
                className="relative flex h-14 items-center gap-2 px-8 py-3 text-lg font-medium tracking-wide text-white transition-opacity hover:opacity-90"
              >
                {triggerLabel}
                <ArrowRight className="h-5 w-5" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-0">
            <motion.div
              layout
              layoutId="cta-card"
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="relative flex h-full w-full overflow-hidden bg-[#061735] shadow-2xl"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute inset-0"
              >
                <MeshGradient
                  speed={0.6}
                  colors={['#1685f5', '#0b2349', '#061735', '#102d59']}
                  distortion={0.8}
                  swirl={0.1}
                  grainMixer={0.15}
                  grainOverlay={0}
                  style={{ height: '100%', width: '100%' }}
                />
              </motion.div>

              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                type="button"
                onClick={() => setIsExpanded(false)}
                aria-label="Fechar acesso"
                className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 sm:right-8 sm:top-8"
              >
                <X className="h-5 w-5" />
              </motion.button>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="relative z-10 mx-auto flex h-full w-full flex-col overflow-y-auto lg:flex-row lg:overflow-hidden"
              >
                <div className="flex flex-none flex-col justify-center gap-6 p-6 text-white sm:gap-8 sm:p-12 lg:flex-[0.9] lg:p-16">
                  <div className="space-y-4">
                    <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Bem-vindo de volta.</h2>
                    <p className="max-w-md text-lg text-blue-100">Sua conta deixa o gerenciamento dos seus anúncios simples e seguro.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 backdrop-blur-sm">
                        <BarChart3 className="h-6 w-6 text-blue-200" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">Controle seus anúncios</h3>
                        <p className="mt-1 text-sm leading-relaxed text-blue-100/80">Acompanhe produtos, destaques e negociações em um só lugar.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 backdrop-blur-sm">
                        <Globe2 className="h-6 w-6 text-blue-200" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">Conecte-se localmente</h3>
                        <p className="mt-1 text-sm leading-relaxed text-blue-100/80">Encontre tecnologia perto de você, com uma experiência feita para o Brasil.</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto border-t border-white/20 pt-8">
                    <div className="flex items-center gap-4">
                      <img src={rolistLogo} alt="Rolist" className="h-12 w-12 rounded-xl object-cover" />
                      <p className="max-w-sm text-sm leading-relaxed text-blue-100">Rolist: tecnologia circulando entre pessoas, com mais confiança.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-none items-start justify-center overflow-visible bg-black/10 p-4 backdrop-blur-sm sm:p-10 lg:min-h-0 lg:flex-[1.1] lg:items-center lg:overflow-y-auto lg:bg-transparent lg:p-12 lg:backdrop-blur-none">
                  <div className="my-0 w-full max-w-lg rounded-2xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-md sm:my-auto sm:p-8">
                    <div className="mb-5 flex items-center gap-2 text-sm text-blue-100">
                      <Check className="h-4 w-4" />
                      Acesso seguro à sua conta
                    </div>
                    {children}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
