import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BarChart3, Check, Globe2, X } from 'lucide-react';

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
      <div className="relative z-10 flex max-w-3xl flex-col items-center gap-6 text-center sm:gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2.5 text-sm font-semibold text-gold-ink"
        >
          <span className="h-0.5 w-5 rounded-full bg-gold" />
          {eyebrow}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl md:text-6xl"
        >
          {title}{' '}
          <span className="text-primary">{highlight}</span>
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
                className="absolute inset-0 rounded-xl bg-primary shadow-[0_6px_16px_-6px_rgba(10,95,224,0.55)]"
              />
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                exit={{ opacity: 0, scale: 0.8 }}
                type="button"
                onClick={() => setIsExpanded(true)}
                className="relative flex h-14 items-center gap-2 px-8 py-3 text-base font-semibold text-white transition-opacity hover:opacity-90"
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
              className="relative flex h-full w-full overflow-hidden bg-paper"
            >
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                type="button"
                onClick={() => setIsExpanded(false)}
                aria-label="Fechar acesso"
                className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:bg-secondary sm:right-8 sm:top-8"
              >
                <X className="h-5 w-5" />
              </motion.button>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="relative z-10 mx-auto flex h-full w-full flex-col overflow-y-auto lg:flex-row lg:overflow-hidden"
              >
                <div className="flex flex-none flex-col justify-center gap-6 border-line p-6 text-ink sm:gap-8 sm:p-12 lg:flex-[0.9] lg:border-r lg:p-16">
                  <div className="space-y-4">
                    <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl lg:text-5xl">Bem-vindo de volta.</h2>
                    <p className="max-w-md text-lg text-muted">Sua conta deixa o gerenciamento dos seus anúncios simples e seguro.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-moss-light">
                        <BarChart3 className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold">Controle seus anúncios</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">Acompanhe produtos, destaques e negociações em um só lugar.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-moss-light">
                        <Globe2 className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold">Conecte-se localmente</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">Encontre tecnologia perto de você, com uma experiência feita para o Brasil.</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto border-t border-line pt-8">
                    <div className="flex items-center gap-4">
                      <img src="/rolist-logo.png" alt="Rolist" className="h-10 w-auto" />
                      <p className="max-w-sm text-sm leading-relaxed text-muted">Rolist: tecnologia circulando entre pessoas, com mais confiança.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-none items-start justify-center overflow-visible p-4 sm:p-10 lg:min-h-0 lg:flex-[1.1] lg:items-center lg:overflow-y-auto lg:p-12">
                  <div className="my-0 w-full max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-[0_18px_40px_-18px_rgba(6,23,53,0.22)] sm:my-auto sm:p-8">
                    <div className="mb-5 flex items-center gap-2 text-sm font-medium text-gold-ink">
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
