import { useEffect, useRef, useState } from 'react'

/**
 * Carrossel de fotos do anúncio.
 * - Com uma foto, exibe só a imagem (sem controles).
 * - Com várias, troca sozinho a cada `interval` ms, pausa com o mouse em cima,
 *   tem setas, bolinhas e aceita arrastar com o dedo no celular.
 * - `showThumbs` exibe miniaturas abaixo (usado na página do anúncio).
 */
export default function ImageCarousel({ images = [], alt = '', interval = 3500, autoPlay = true, showThumbs = false, className = '' }) {
  const photos = images.filter(Boolean)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(null)
  const total = photos.length
  const current = total ? index % total : 0

  useEffect(() => {
    if (index >= total && total > 0) setIndex(0)
  }, [index, total])

  useEffect(() => {
    // Com "reduzir movimento" ativo o carrossel continua trocando as fotos,
    // só sem a animação de transição (tratado no CSS).
    if (!autoPlay || paused || total < 2) return undefined
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % total), interval)
    return () => window.clearInterval(timer)
  }, [autoPlay, paused, total, interval])

  if (!total) return null

  const go = (event, step) => {
    event?.stopPropagation()
    setIndex((value) => (value + step + total) % total)
  }

  return (
    <div
      className={`image-carousel ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; setPaused(true) }}
      onTouchEnd={(event) => {
        const start = touchStartX.current
        touchStartX.current = null
        setPaused(false)
        if (start === null) return
        const delta = event.changedTouches[0].clientX - start
        if (Math.abs(delta) > 40) go(null, delta < 0 ? 1 : -1)
      }}
    >
      <div className="image-carousel-stage">
        {photos.map((src, photoIndex) => (
          <img
            key={`${src}-${photoIndex}`}
            src={src}
            alt={total > 1 ? `${alt} — foto ${photoIndex + 1} de ${total}` : alt}
            className={photoIndex === current ? 'active' : ''}
            aria-hidden={photoIndex !== current}
            loading={photoIndex === 0 ? 'eager' : 'lazy'}
            draggable="false"
          />
        ))}

      {total > 1 && (
        <>
          <button type="button" className="image-carousel-arrow prev" aria-label="Foto anterior" onClick={(event) => go(event, -1)}>‹</button>
          <button type="button" className="image-carousel-arrow next" aria-label="Próxima foto" onClick={(event) => go(event, 1)}>›</button>
          <div className="image-carousel-dots" role="tablist" aria-label="Fotos do produto">
            {photos.map((src, photoIndex) => (
              <button
                key={`dot-${src}-${photoIndex}`}
                type="button"
                role="tab"
                aria-selected={photoIndex === current}
                aria-label={`Ver foto ${photoIndex + 1}`}
                className={photoIndex === current ? 'active' : ''}
                onClick={(event) => { event.stopPropagation(); setIndex(photoIndex) }}
              />
            ))}
          </div>
          <span className="image-carousel-count">{current + 1}/{total}</span>
        </>
      )}
      </div>

      {showThumbs && total > 1 && (
        <div className="image-carousel-thumbs">
          {photos.map((src, photoIndex) => (
            <button
              key={`thumb-${src}-${photoIndex}`}
              type="button"
              className={photoIndex === current ? 'active' : ''}
              aria-label={`Ver foto ${photoIndex + 1}`}
              onClick={() => setIndex(photoIndex)}
            >
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
