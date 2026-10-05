import { Fragment, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { motion as framerMotion, useInView } from 'framer-motion'
import { AnimatedBorderButton } from './components/ui/button-border'
import Hero from './components/ui/hero-button-expendable'
import AuroraBackground from './components/ui/aurora-background'
import LogoutConfirmationDialog from './components/ui/logout-confirmation-dialog'
import TextEffect from './components/ui/text-effect'
import { MessageCircle } from 'lucide-react'
import { uploadImages } from './services/cloudinary'
import { getCategoryFields, groupCategoryFields, serializeSpecValue, parseSpecValue, formatSpecValue } from './types/categories'
import ImageCarousel from './components/ImageCarousel'
import Ic from './components/Ic'

const categories = [
  'Todos',
  ...[
    'Notebooks',
    'Acessórios',
    'Cabos',
    'Headsets',
    'Mouses',
    'Teclados',
    'Coolers',
    'Gabinetes',
    'Fontes',
    'Placas-mãe',
    'SSDs e HDDs',
    'Computadores',
    'Webcams',
    'Redes e conectividade',
    'Impressoras',
    'Memória RAM',
    'Processadores',
    'Placas de vídeo',
    'Monitores',
  ].sort((a, b) => a.localeCompare(b, 'pt-BR')),
]

const railCategories = [
  ['Notebooks', 'laptop'],
  ['Computadores', 'pc'],
  ['Placas de vídeo', 'gpu'],
  ['Processadores', 'cpu'],
  ['Memória RAM', 'ram'],
  ['SSDs e HDDs', 'drive'],
  ['Monitores', 'monitor'],
  ['Teclados', 'keyboard'],
  ['Mouses', 'mouse'],
  ['Headsets', 'headset'],
]

const plans = [
  {
    name: 'Gold',
    price: '8,99',
    period: '7 dias',
    badge: 'Ouro',
    accent: 'gold',
    description: 'Destaque do anúncio por 7 dias e maior visibilidade no catálogo.',
    features: ['Selo Gold no anúncio', 'Maior visibilidade', 'Destaque para 1 produto à sua escolha'],
    paymentUrl: 'https://nubank.com.br/cobrar/174yn2/6a89a3ca-885d-4343-a86b-9c6cd91e4f1b',
  },
  {
    name: 'Diamond',
    price: '18,99',
    period: '30 dias',
    badge: 'Diamante',
    accent: 'diamond',
    description: 'Prioridade superior aos Gold, destaque premium e maior alcance.',
    features: ['Selo Diamond no anúncio', 'Destaque premium', 'Destaque para 1 produto à sua escolha'],
    paymentUrl: 'https://nubank.com.br/cobrar/174yn2/6a89a41b-0555-4f77-bd92-f99f96e14112',
  },
]

const SUCCESS_MESSAGE_DURATION = 1200
const SESSION_COOKIE = 'rolist_session'
const SESSION_MAX_AGE_SECONDS = 30 * 60
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const categoryIds = {
  'Processadores': 1, 'Placas de vídeo': 2, 'Memória RAM': 3, 'SSDs e HDDs': 4,
  'Placas-mãe': 5, 'Fontes': 6, 'Notebooks': 8, 'Gabinetes': 9, 'Monitores': 10,
  'Cabos': 11, 'Teclados': 12, 'Mouses': 13, 'Headsets': 14, 'Coolers': 15,
  'Computadores': 17, 'Webcams': 18, 'Redes e conectividade': 19,
  'Impressoras': 20, 'Acessórios': 21,
}
const categoryNamesById = Object.fromEntries(Object.entries(categoryIds).map(([name, id]) => [id, name]))

// Todas as fotos do anúncio, na ordem definida pelo vendedor.
const listingImages = (listing, detailPhotos) => {
  const photos = (detailPhotos?.length ? detailPhotos : listing?.fotos) || []
  const clean = photos.filter((photo) => typeof photo === 'string' && photo)
  if (clean.length) return clean
  return listing?.foto_principal ? [listing.foto_principal] : []
}

// Especificações salvas (chave/valor) com o rótulo do campo da categoria.
const describeSpecs = (specs = [], category = '') => {
  const fields = getCategoryFields(category)
  return specs
    .map((spec) => {
      const field = fields.find((item) => item.id === spec.chave)
      const value = formatSpecValue(spec.valor)
      if (!value) return null
      const label = field?.label || spec.chave.replace(/_/g, ' ').replace(/^./, (letter) => letter.toUpperCase())
      return { key: spec.chave, label, value, group: field?.group || 'Outras informações', order: field ? fields.indexOf(field) : 999 }
    })
    .filter(Boolean)
    .sort((first, second) => first.order - second.order)
}

// Converte o formulário de especificações no formato salvo pela API.
const serializeSpecifications = (category, values) => {
  const fields = getCategoryFields(category)
  return Object.fromEntries(Object.entries(values)
    .map(([key, value]) => [key, serializeSpecValue(fields.find((field) => field.id === key), value)])
    .filter(([, value]) => value !== ''))
}
const brandIds = {
  Intel: 1, AMD: 2, NVIDIA: 3, Kingston: 4, Corsair: 5, ASUS: 6, Gigabyte: 7,
  MSI: 8, Samsung: 9, WD: 10, Seagate: 11, Razer: 12, Logitech: 13,
  SteelSeries: 14, Apple: 15, Lenovo: 16, Dell: 17, Acer: 18,
}
const conditionToApi = { Novo: 'novo', Usado: 'usado', 'Semi-novo': 'seminovo' }
const conditionFromApi = { novo: 'Novo', usado: 'Usado', seminovo: 'Semi-novo', para_pecas: 'Para peças' }

const getSessionCookie = () => {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${SESSION_COOKIE}=`))

  if (!cookie) return null

  try {
    const session = JSON.parse(decodeURIComponent(cookie.split('=').slice(1).join('=')))
    if (!session.expiresAt || session.expiresAt <= Date.now()) {
      clearSessionCookie()
      return null
    }
    return session
  } catch {
    return null
  }
}

const setSessionCookie = (user) => {
  const session = { ...user, expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000 }
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(JSON.stringify(session))}; Max-Age=${SESSION_MAX_AGE_SECONDS}; Path=/; SameSite=Lax`
}

const clearSessionCookie = () => {
  document.cookie = `${SESSION_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`
}

// O catálogo exibe somente anúncios reais, carregados da API.
const products = []

const lowercaseNameWords = new Set(['da', 'das', 'de', 'do', 'dos', 'e'])

const capitalizeWords = (value) => value
  .replace(/\s+/g, ' ')
  .split(' ')
  .map((word, index) => {
    if (!word) return ''

    const normalizedWord = word.toLocaleLowerCase('pt-BR')
    if (index > 0 && lowercaseNameWords.has(normalizedWord)) {
      return normalizedWord
    }

    return normalizedWord.charAt(0).toLocaleUpperCase('pt-BR') + normalizedWord.slice(1)
  })
  .join(' ')

const normalizeComparableText = (value) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR')
  .replace(/[^a-z0-9]/g, '')

const locationNames = {
  'campo mourao': 'Campo Mourão',
  'sao paulo': 'São Paulo',
  'sao jose dos campos': 'São José dos Campos',
  'sao jose do rio preto': 'São José do Rio Preto',
  'rio de janeiro': 'Rio de Janeiro',
  'belo horizonte': 'Belo Horizonte',
  'florianopolis': 'Florianópolis',
  'goiania': 'Goiânia',
  'joao pessoa': 'João Pessoa',
  'vitoria': 'Vitória',
  'cuiaba': 'Cuiabá',
  'maceio': 'Maceió',
  'belem': 'Belém',
  'santarem': 'Santarém',
}

const cityStates = {
  'Campo Mourão': 'PR',
  'São Paulo': 'SP',
  'São José dos Campos': 'SP',
  'São José do Rio Preto': 'SP',
  'Rio de Janeiro': 'RJ',
  'Belo Horizonte': 'MG',
  'Florianópolis': 'SC',
  'Goiânia': 'GO',
  'João Pessoa': 'PB',
  'Vitória': 'ES',
  'Cuiabá': 'MT',
  'Maceió': 'AL',
  'Belém': 'PA',
  'Santarém': 'PA',
}

const knownBrands = [
  'AMD', 'Acer', 'ADATA', 'Apple', 'ASUS', 'Corsair', 'Crucial', 'Dell', 'Epson',
  'G.Skill', 'Gigabyte', 'HyperX', 'Intel', 'Intelbras', 'Kingston', 'Lenovo',
  'Logitech', 'MSI', 'Multilaser', 'NVIDIA', 'Noctua', 'Patriot', 'Razer', 'Samsung',
  'Seagate', 'SteelSeries', 'TP-Link', 'WD',
]

const levenshteinDistance = (first, second) => {
  const previous = Array.from({ length: second.length + 1 }, (_, index) => index)

  for (let firstIndex = 1; firstIndex <= first.length; firstIndex += 1) {
    let diagonal = previous[0]
    previous[0] = firstIndex

    for (let secondIndex = 1; secondIndex <= second.length; secondIndex += 1) {
      const saved = previous[secondIndex]
      previous[secondIndex] = Math.min(
        previous[secondIndex] + 1,
        previous[secondIndex - 1] + 1,
        diagonal + (first[firstIndex - 1] === second[secondIndex - 1] ? 0 : 1),
      )
      diagonal = saved
    }
  }

  return previous[second.length]
}

const normalizeBrand = (value) => {
  const trimmed = value.trim().replace(/\s+/g, ' ')
  if (!trimmed) return ''

  const comparable = normalizeComparableText(trimmed)
  const exactBrand = knownBrands.find((brand) => normalizeComparableText(brand) === comparable)
  if (exactBrand) return exactBrand

  const closestBrand = knownBrands
    .map((brand) => ({ brand, distance: levenshteinDistance(comparable, normalizeComparableText(brand)) }))
    .sort((first, second) => first.distance - second.distance)[0]
  const allowedDistance = comparable.length >= 8 ? 2 : 1

  return closestBrand && closestBrand.distance <= allowedDistance
    ? closestBrand.brand
    : capitalizeWords(trimmed)
}

const normalizeLocation = (value) => {
  const [cityPart, ...stateParts] = value.trim().replace(/\s+/g, ' ').split(/\s*-\s*/)
  if (!cityPart) return ''

  const normalizedCity = Object.entries(locationNames).find(
    ([cityName]) => normalizeComparableText(cityName) === normalizeComparableText(cityPart),
  )?.[1] || capitalizeWords(cityPart)
  const state = stateParts.join('-').trim().toLocaleUpperCase('pt-BR') || cityStates[normalizedCity]
  return state ? `${normalizedCity} - ${state}` : normalizedCity
}

const formatPhone = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits ? `(${digits}` : ''
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

const formatCPF = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4')
}

const normalizeAuthField = (field, value) => {
  if (field === 'name' || field === 'city') return capitalizeWords(value)
  if (field === 'phone') return formatPhone(value)
  if (field === 'cpf') return formatCPF(value)
  if (field === 'email') return value.replace(/\s/g, '').toLocaleLowerCase('pt-BR')
  return value
}

const validateCPF = (value) => {
  const digits = value.replace(/\D/g, '')

  if (digits.length !== 11 || /^([0-9])\1+$/.test(digits)) {
    return false
  }

  let sum = 0
  for (let index = 0; index < 9; index += 1) {
    sum += Number(digits[index]) * (10 - index)
  }

  let firstVerifier = (sum * 10) % 11
  if (firstVerifier === 10) {
    firstVerifier = 0
  }

  if (firstVerifier !== Number(digits[9])) {
    return false
  }

  sum = 0
  for (let index = 0; index < 10; index += 1) {
    sum += Number(digits[index]) * (11 - index)
  }

  let secondVerifier = (sum * 10) % 11
  if (secondVerifier === 10) {
    secondVerifier = 0
  }

  return secondVerifier === Number(digits[10])
}

const getPasswordStrength = (password = '') => {
  if (!password) {
    return { score: 0, label: 'Digite uma senha', tone: 'weak' }
  }

  let score = 0

  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) {
    return { score, label: 'Fraca', tone: 'weak' }
  }

  if (score === 2) {
    return { score, label: 'Média', tone: 'medium' }
  }

  if (score === 3) {
    return { score, label: 'Boa', tone: 'good' }
  }

  return { score, label: 'Forte', tone: 'strong' }
}

const getImageDimensions = (file) => new Promise((resolve) => {
  const image = new Image()
  const imageUrl = URL.createObjectURL(file)

  image.onload = () => {
    const dimensions = { width: image.naturalWidth, height: image.naturalHeight }
    URL.revokeObjectURL(imageUrl)
    resolve(dimensions)
  }

  image.onerror = () => {
    URL.revokeObjectURL(imageUrl)
    resolve(null)
  }

  image.src = imageUrl
})

const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
  reader.readAsDataURL(file)
})

const normalizeForSearch = (value) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR')

const timelineVariants = {
  visible: (index) => ({
    y: 0,
    opacity: 1,
    filter: 'blur(0px)',
    transition: { delay: index * 0.4, duration: 0.5 },
  }),
  hidden: { filter: 'blur(10px)', y: -20, opacity: 0 },
}

// Implementação direta do TimelineContent da referência: o índice controla
// exclusivamente o atraso de cada item dentro da mesma linha do tempo.
const TimelineContent = ({ as = 'div', animationNum = 0, timelineRef, className = '', children }) => {
  const elementRef = useRef(null)
  const observedRef = timelineRef || elementRef
  const isInView = useInView(observedRef, { once: true, amount: 0.15 })
  const MotionElement = motion[as] || motion.div

  return <MotionElement ref={timelineRef ? undefined : elementRef} className={className} custom={animationNum} variants={timelineVariants} initial="hidden" animate={isInView ? 'visible' : 'hidden'}>{children}</MotionElement>
}

// Mesmo vertical-cut-reveal da referência: palavras descem do topo com spring.
const VerticalCutReveal = ({ text }) => {
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsAnimating(true))
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return <span className="vertical-cut-reveal" aria-label={text}>
    {text.split(' ').map((word, index, words) => (
      <span className="vertical-cut-word" aria-hidden="true" key={`${word}-${index}`}>
        <framerMotion.span
          className="vertical-cut-word-inner"
          custom={index}
          initial="hidden"
          animate={isAnimating ? 'visible' : 'hidden'}
          variants={{
            hidden: { y: '-100%' },
            visible: (wordIndex) => ({ y: 0, transition: { type: 'spring', stiffness: 250, damping: 40, delay: wordIndex * 0.15 } }),
          }}
        >{word}{index < words.length - 1 ? '\u00a0' : ''}</framerMotion.span>
      </span>
    ))}
  </span>
}

const categoryKeywords = [
  { category: 'Placas de vídeo', terms: ['placa de video', 'placa grafica', 'gpu', 'rtx', 'gtx', 'geforce', 'radeon', 'arc a'] },
  { category: 'Placas-mãe', terms: ['placa mae', 'motherboard', 'z790', 'b760', 'b650', 'x670', 'b550', 'a520'] },
  { category: 'Memória RAM', terms: ['memoria ram', 'ram ddr', 'ddr3', 'ddr4', 'ddr5', 'pente de memoria', 'sodimm'] },
  { category: 'SSDs e HDDs', terms: ['ssd', 'hdd', 'hd externo', 'nvme', 'm.2', 'disco rigido', 'hard disk'] },
  { category: 'Processadores', terms: ['processador', 'cpu', 'ryzen', 'core i3', 'core i5', 'core i7', 'core i9', 'pentium', 'celeron', 'xeon'] },
  { category: 'Computadores', terms: ['pc gamer', 'computador', 'desktop gamer', 'pc montado', 'computador gamer'] },
  { category: 'Notebooks', terms: ['notebook', 'laptop', 'macbook'] },
  { category: 'Monitores', terms: ['monitor', 'display ultrawide'] },
  { category: 'Fontes', terms: ['fonte', 'psu', '80 plus', 'modular'] },
  { category: 'Cabos', terms: ['cabo', 'hdmi', 'displayport', 'rj45', 'ethernet', 'usb-c', 'thunderbolt', 'vga', 'dvi'] },
  { category: 'Teclados', terms: ['teclado', 'keyboard', 'switch'] },
  { category: 'Mouses', terms: ['mouse', 'mouses', 'dpi'] },
  { category: 'Headsets', terms: ['headset', 'fone de ouvido', 'headphone', 'earphone'] },
  { category: 'Coolers', terms: ['cooler', 'water cooler', 'watercooler', 'air cooler', 'dissipador'] },
  { category: 'Gabinetes', terms: ['gabinete', 'case gamer', 'pc case', 'tower'] },
  { category: 'Webcams', terms: ['webcam', 'camera usb', 'camera para pc'] },
  { category: 'Redes e conectividade', terms: ['roteador', 'router', 'switch de rede', 'access point', 'repetidor', 'modem', 'placa de rede', 'adaptador wifi'] },
  { category: 'Impressoras', terms: ['impressora', 'multifuncional', 'toner', 'cartucho'] },
]

const getCategoryFromTitle = (title) => {
  const normalizedTitle = normalizeForSearch(title)
  return categoryKeywords.find(({ terms }) => terms.some((term) => normalizedTitle.includes(term)))?.category || null
}

const WELCOME_SESSION_KEY = 'rolist-welcome-seen'

function WelcomeScreen({ onEnter }) {
  return (
    <AuroraBackground className="welcome-screen">
      <motion.div
        className="welcome-content"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <div className="welcome-logo-wrap">
          <img src="/rolist-logo.png" alt="Rolist — Tecnologia em movimento" />
        </div>
        <span className="welcome-eyebrow">Tecnologia em movimento</span>
        <h1>Bem-vindo ao Rolist</h1>
        <p>Encontre tecnologia, anuncie seus produtos e negocie com mais praticidade.</p>
        <AnimatedBorderButton type="button" className="welcome-enter" onClick={onEnter}>
          Entrar
          <span aria-hidden="true"><Ic n="forward" size={18} only /></span>
        </AnimatedBorderButton>
      </motion.div>
    </AuroraBackground>
  )
}

function App() {
  const plansTimelineRef = useRef(null)
  const listingPlansTimelineRef = useRef(null)
  const publishInFlightRef = useRef(false)
  const paymentSubmitInFlightRef = useRef(false)
  const profileMenuRef = useRef(null)
  const [page, setPage] = useState('home')
  const [showWelcome, setShowWelcome] = useState(() => window.sessionStorage.getItem(WELCOME_SESSION_KEY) !== 'true')
  const isPopStateNavigation = useRef(false)
  const isInitialPageSync = useRef(true)
  // Quantas telas do próprio site existem antes da atual no histórico.
  const historyDepthRef = useRef(0)

  useEffect(() => {
    if (isInitialPageSync.current) {
      isInitialPageSync.current = false
      return
    }

    if (isPopStateNavigation.current) {
      isPopStateNavigation.current = false
      return
    }

    historyDepthRef.current += 1
    window.history.pushState(
      { page, depth: historyDepthRef.current },
      '',
      `${window.location.pathname}${window.location.search}`,
    )
  }, [page])

  useEffect(() => {
    window.history.replaceState(
      { page: 'home' },
      '',
      `${window.location.pathname}${window.location.search}`,
    )

    const handlePopState = (event) => {
      isPopStateNavigation.current = true
      historyDepthRef.current = Number(event.state?.depth) || 0
      setPage(event.state?.page || 'home')
      window.scrollTo({ top: 0 })
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  // Botão "Voltar" padrão das telas internas: volta para a tela anterior do
  // site; se a pessoa chegou direto (link compartilhado), vai para o início.
  const goBack = () => {
    setProfileMenuOpen(false)
    if (historyDepthRef.current > 0) {
      window.history.back()
      return
    }
    setPage('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const [featuredIndex, setFeaturedIndex] = useState(0)
  const [selectedCategory, setSelectedCategory] = useState('Todos')
  const [selectedCondition, setSelectedCondition] = useState('Todos')
  const [maxPrice, setMaxPrice] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('relevance')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [catalogPage, setCatalogPage] = useState(1)
  const [darkMode, setDarkMode] = useState(() => window.localStorage.getItem('rolist-theme') === 'dark')
  const [authMode, setAuthMode] = useState('login')
  const [myProductsStatusFilter, setMyProductsStatusFilter] = useState('todos')
  const [cookieConsent, setCookieConsent] = useState(() => window.localStorage.getItem('rolist-cookie-consent'))
  const inactivityTimerRef = useRef(null)
  const INACTIVITY_LIMIT_MS = 60 * 60 * 1000
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    city: '',
    cpf: '',
    phone: '',
    password: '',
    confirmPassword: '',
    rememberMe: false,
  })
  const [authError, setAuthError] = useState('')
  const [authSuccess, setAuthSuccess] = useState('')
  const [loggedUser, setLoggedUser] = useState(() => getSessionCookie())
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', city: '', currentPassword: '', newPassword: '' })
  const [profileStatus, setProfileStatus] = useState('')

  useEffect(() => {
    if (!profileMenuOpen) return undefined

    const handleOutsidePointer = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) setProfileMenuOpen(false)
    }

    document.addEventListener('pointerdown', handleOutsidePointer)
    return () => document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [profileMenuOpen])
  const [favoriteProducts, setFavoriteProducts] = useState(() => {
    const storedFavorites = window.localStorage.getItem('rolist-favorites')
    return storedFavorites ? JSON.parse(storedFavorites) : [1]
  })
  const [helpQuestion, setHelpQuestion] = useState('')
  const [helpMessages, setHelpMessages] = useState([])
  const [helpLoading, setHelpLoading] = useState(false)
  const [listingForm, setListingForm] = useState({
    title: '',
    brand: '',
    price: '',
    category: 'Notebooks',
    condition: 'Novo',
    location: '',
    description: '',
  })
  const [listingPhotos, setListingPhotos] = useState([])
  const [listingPhotoPreviews, setListingPhotoPreviews] = useState([])
  const [listingPhotoError, setListingPhotoError] = useState('')
  const [listingSpecError, setListingSpecError] = useState('')
  const [listingStepError, setListingStepError] = useState('')
  const [listingSpecifications, setListingSpecifications] = useState({})
  const [customSpecFields, setCustomSpecFields] = useState({})
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false)
  const [listingPublished, setListingPublished] = useState(false)
  const [listingPlanDeclined, setListingPlanDeclined] = useState(false)
  const [editingListingId, setEditingListingId] = useState(null)
  // O formulário de anúncio é dividido em 3 etapas: (1) informações
  // principais, (2) ficha técnica da categoria, (3) fotos e descrição final.
  const [listingStep, setListingStep] = useState(1)
  const [resellingProductId, setResellingProductId] = useState(null)
  const [publishedListings, setPublishedListings] = useState([])
  const [listingsLoading, setListingsLoading] = useState(true)
  const [myListings, setMyListings] = useState([])
  const [myProductsSearch, setMyProductsSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [contactMessage, setContactMessage] = useState('')
  const [contactError, setContactError] = useState('')
  const [reportForm, setReportForm] = useState({ motivo: 'Produto suspeito', descricao: '' })
  const [reportStatus, setReportStatus] = useState('')
  const [saleBuyerEmail, setSaleBuyerEmail] = useState('')
  const [saleAmount, setSaleAmount] = useState('')
  const [saleStatus, setSaleStatus] = useState('')
  const [salesHistory, setSalesHistory] = useState([])
  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [conversationMessages, setConversationMessages] = useState([])
  const [chatText, setChatText] = useState('')
  const [adminSection, setAdminSection] = useState('overview')
  const [adminListingFilter, setAdminListingFilter] = useState('todos')
    const [showBlockedUsers, setShowBlockedUsers] = useState(false)
    const [adminData, setAdminData] = useState({ stats: null, listings: [], pending: [], users: [], reports: [], logs: [], sales: [], planPayments: [] })
    const [adminLoading, setAdminLoading] = useState(false)
    const [adminError, setAdminError] = useState('')
    const [adminNotifications, setAdminNotifications] = useState([])
    const [paymentStatus, setPaymentStatus] = useState('idle')
    const [pendingPlan, setPendingPlan] = useState(null)
    const [selectedPlanListing, setSelectedPlanListing] = useState(null)
    const [remainingPaymentSeconds, setRemainingPaymentSeconds] = useState(7 * 60)
    const [paymentError, setPaymentError] = useState('')
    const [approvedPlanPayments, setApprovedPlanPayments] = useState([])
    const [toasts, setToasts] = useState([])
    const toastIdRef = useRef(0)

    // Mostra mensagens de erro (e confirmações importantes) num alerta fixo no
    // topo da tela, para que o usuário não precise rolar a página pra vê-las.
    const pushToast = (message, type = 'error') => {
      if (!message) return
      const id = ++toastIdRef.current
      setToasts((current) => [...current, { id, message, type }])
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id))
      }, 6000)
    }
    const dismissToast = (id) => setToasts((current) => current.filter((toast) => toast.id !== id))

  useEffect(() => {
    document.body.classList.toggle('theme-dark', darkMode)
    window.localStorage.setItem('rolist-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  // Cada uma dessas mensagens de status já é exibida dentro do formulário
  // correspondente; aqui elas também disparam um toast fixo, pra garantir que
  // o erro apareça sem o usuário ter que subir a tela pra encontrá-lo.
  useEffect(() => { if (authError) pushToast(authError, 'error') }, [authError])
  useEffect(() => { if (contactError) pushToast(contactError, 'error') }, [contactError])
  useEffect(() => { if (listingSpecError) pushToast(listingSpecError, 'error') }, [listingSpecError])
  useEffect(() => { if (listingStepError) pushToast(listingStepError, 'error') }, [listingStepError])
  useEffect(() => { if (listingPhotoError) pushToast(listingPhotoError, 'error') }, [listingPhotoError])
  useEffect(() => { if (adminError) pushToast(adminError, 'error') }, [adminError])
  useEffect(() => {
    if (reportStatus && !reportStatus.startsWith('Denúncia enviada')) pushToast(reportStatus, 'error')
  }, [reportStatus])
  useEffect(() => {
    if (saleStatus && !saleStatus.startsWith('Venda concluída')) pushToast(saleStatus, 'error')
  }, [saleStatus])
  useEffect(() => {
    if (paymentError && !paymentError.startsWith('Plano aplicado')) pushToast(paymentError, 'error')
  }, [paymentError])
  useEffect(() => {
    if (profileStatus && profileStatus !== 'Perfil atualizado com sucesso.') pushToast(profileStatus, 'error')
  }, [profileStatus])

  useEffect(() => {
    if (!loggedUser) return
    const remaining = Math.max(0, (loggedUser.expiresAt || Date.now() + SESSION_MAX_AGE_SECONDS * 1000) - Date.now())
    const timer = window.setTimeout(() => {
      clearSessionCookie()
      setLoggedUser(null)
      setProfileMenuOpen(false)
      setPage('home')
    }, remaining)
    return () => window.clearTimeout(timer)
  }, [loggedUser])

  useEffect(() => {
    if (!loggedUser) return
    const resetTimer = () => {
      if (inactivityTimerRef.current) window.clearTimeout(inactivityTimerRef.current)
      inactivityTimerRef.current = window.setTimeout(() => {
        clearSessionCookie()
        setLoggedUser(null)
        setProfileMenuOpen(false)
        setPage('home')
      }, INACTIVITY_LIMIT_MS)
    }
    const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll']
    events.forEach(e => window.addEventListener(e, resetTimer, { passive: true }))
    resetTimer()
    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer))
      if (inactivityTimerRef.current) window.clearTimeout(inactivityTimerRef.current)
    }
  }, [loggedUser])

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('verify_email')
    if (!token) return

    fetch(`${API_URL}/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Não foi possível confirmar o e-mail.')
        setAuthSuccess('E-mail confirmado com sucesso! Agora faça login para continuar.')
        setAuthError('')
        setAuthMode('login')
        setPage('auth')
      })
      .catch((error) => {
        setAuthError(error.message || 'Não foi possível confirmar o e-mail.')
        setAuthSuccess('')
        setAuthMode('login')
        setPage('auth')
      })
      .finally(() => window.history.replaceState({}, '', window.location.pathname))
  }, [])

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.slice(1))
    const queryParams = new URLSearchParams(window.location.search)
    const token = hashParams.get('google_auth_token') || queryParams.get('google_auth_token')
    const error = hashParams.get('google_auth_error') || queryParams.get('google_auth_error')
    if (!token && !error) return

    queryParams.delete('google_auth_token')
    queryParams.delete('google_auth_error')
    const cleanQuery = queryParams.toString()
    window.history.replaceState({}, '', `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}`)
    if (error) {
      setAuthError(error)
      setAuthMode('login')
      setPage('auth')
      return
    }

    fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Não foi possível concluir o login com Google.')
        const user = { id: data.user.id, name: data.user.nome, email: data.user.email, admin: Boolean(data.user.admin), token }
        setLoggedUser(user)
        setSessionCookie(user)
        setAuthSuccess('Login com Google realizado com sucesso!')
        setAuthError('')
        setPage('home')
      })
      .catch((requestError) => {
        setAuthError(requestError.message || 'Não foi possível concluir o login com Google.')
        setAuthMode('login')
        setPage('auth')
      })
  }, [])

  const allProducts = [...publishedListings, ...products]

  const filteredProducts = allProducts.filter((product) => {
    const matchesCategory = selectedCategory === 'Todos' || product.category === selectedCategory
    const matchesCondition = selectedCondition === 'Todos' || product.condition === selectedCondition
    const matchesPrice = !maxPrice || product.price <= Number(maxPrice)
    const term = searchTerm.trim().toLocaleLowerCase('pt-BR')
    const searchable = `${product.title} ${product.category} ${product.seller || ''}`.toLocaleLowerCase('pt-BR')
    return matchesCategory && matchesCondition && matchesPrice && (!term || searchable.includes(term))
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price
    if (sortBy === 'price-desc') return b.price - a.price
    if (sortBy === 'name') return a.title.localeCompare(b.title, 'pt-BR')
    const priority = { diamond: 0, gold: 1, null: 2 }
    return (priority[a.tier] ?? 2) - (priority[b.tier] ?? 2)
  })
  const catalogPageSize = 9
  const catalogTotalPages = Math.max(1, Math.ceil(sortedProducts.length / catalogPageSize))
  const currentCatalogPage = Math.min(catalogPage, catalogTotalPages)
  const paginatedProducts = sortedProducts.slice((currentCatalogPage - 1) * catalogPageSize, currentCatalogPage * catalogPageSize)

  useEffect(() => { setCatalogPage(1) }, [searchTerm, selectedCategory, selectedCondition, maxPrice, sortBy])

  const carouselProducts = allProducts.filter((product) => product.tier === 'gold' || product.tier === 'diamond')
  const featuredProduct = carouselProducts.length ? carouselProducts[featuredIndex % carouselProducts.length] : null

  useEffect(() => {
    const carouselTimer = window.setInterval(() => {
      if (carouselProducts.length) setFeaturedIndex((current) => (current + 1) % carouselProducts.length)
    }, 4500)

    return () => window.clearInterval(carouselTimer)
  }, [carouselProducts.length])

  useEffect(() => {
    window.localStorage.setItem('rolist-favorites', JSON.stringify(favoriteProducts))
  }, [favoriteProducts])

  useEffect(() => {
    const key = 'rolist-anonymous-visitor'
    let visitorId = window.sessionStorage.getItem(key)
    if (!visitorId) {
      visitorId = crypto.randomUUID().replaceAll('-', '')
      window.sessionStorage.setItem(key, visitorId)
    }
    fetch(`${API_URL}/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitor_id: visitorId }),
    }).catch(() => {})
  }, [])

  // Carrega do PostgreSQL os anúncios já publicados. Só aceitamos registros
  // com foto, evitando que o catálogo mostre imagens de substituição.
  useEffect(() => {
    fetch(`${API_URL}/listings?limit=100`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Não foi possível carregar os anúncios.')
        return response.json()
      })
      .then((response) => {
        const anuncios = (response.data || [])
          .filter((listing) => listing.foto_principal)
          .map((listing) => ({
            id: listing.id,
            title: listing.titulo,
            description: listing.descricao,
            price: Number(listing.preco),
            previousPrice: listing.preco_anterior ? Number(listing.preco_anterior) : null,
            location: listing.localizacao,
            condition: conditionFromApi[listing.condicao] || listing.condicao,
            image: listing.foto_principal,
            images: listingImages(listing),
            badge: listing.destacado ? 'Destaque' : 'Sem plano',
            category: categoryNamesById[listing.categoria_id] || listing.categoria_nome || 'Acessórios',
            // A API fornece o autor do anúncio. Enquanto a instância local da
            // API é atualizada, a própria conta autenticada é uma fonte segura
            // para os anúncios que pertencem a ela (mesmo vendedor_id).
            seller: listing.vendedor_nome || (listing.vendedor_id === loggedUser?.id ? loggedUser.name : undefined),
            sellerId: listing.vendedor_id,
            status: listing.status,
            tier: listing.destacado ? 'gold' : null,
          }))
        setPublishedListings(anuncios)
      })
      .catch(() => {})
      .finally(() => setListingsLoading(false))
  }, [loggedUser?.id, loggedUser?.name])

  useEffect(() => {
    const listingId = new URLSearchParams(window.location.search).get('produto')
    if (!listingId) return

    fetch(`${API_URL}/listings/${listingId}`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Anúncio não encontrado.')
        return response.json()
      })
      .then((detail) => {
        const listing = detail.listing || detail
        setSelectedProduct({
          id: listing.id,
          title: listing.titulo,
          description: listing.descricao,
          price: Number(listing.preco),
          location: listing.localizacao,
          condition: conditionFromApi[listing.condicao] || listing.condicao,
          image: detail.fotos?.[0] || listing.foto_principal,
          images: listingImages(listing, detail.fotos),
          specs: detail.specs || [],
          previousPrice: listing.preco_anterior ? Number(listing.preco_anterior) : null,
          category: categoryNamesById[listing.categoria_id] || listing.categoria_nome || 'Acessórios',
          seller: listing.vendedor_nome,
          sellerId: listing.vendedor_id,
          status: listing.status,
          tier: listing.destacado ? 'gold' : null,
        })
        setPage('product-detail')
        window.history.replaceState({}, '', window.location.pathname)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!['my-products', 'payment', 'plans', 'stored-plans'].includes(page) || !loggedUser?.id) return

    // Esta rota retorna todos os anúncios da própria conta, inclusive os já
    // vendidos, sem depender do catálogo público (que mostra só os ativos).
    fetch(`${API_URL}/listings/mine`, { headers: { Authorization: `Bearer ${loggedUser.token}` } })
      .then(async (response) => {
        if (!response.ok) throw new Error('Não foi possível carregar seus anúncios.')
        return response.json()
      })
      .then((response) => setMyListings((response.data || [])
        .map((listing) => ({
        id: listing.id,
        title: listing.titulo,
        price: Number(listing.preco),
        previousPrice: listing.preco_anterior ? Number(listing.preco_anterior) : null,
        location: listing.localizacao,
        condition: conditionFromApi[listing.condicao] || listing.condicao,
        image: listing.foto_principal,
        images: listingImages(listing),
        category: listing.categoria_nome || 'Sem categoria',
        seller: listing.vendedor_nome,
        sellerId: listing.vendedor_id,
        status: listing.status,
      }))))
      .catch(() => setMyListings([]))
  }, [page, loggedUser?.id, loggedUser?.token])

  useEffect(() => {
    if (!loggedUser?.token) return
    fetch(`${API_URL}/plan-payments/mine`, { headers: { Authorization: `Bearer ${loggedUser.token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setApprovedPlanPayments)
      .catch(() => setApprovedPlanPayments([]))
  }, [loggedUser?.token, page])

  const loadSalesHistory = async () => {
    if (!loggedUser?.token) return
    const response = await fetch(`${API_URL}/sales/mine`, { headers: { Authorization: `Bearer ${loggedUser.token}` } })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Não foi possível carregar seu histórico.')
    setSalesHistory(data.data || [])
  }

  useEffect(() => {
    if (!['purchases', 'sales-history'].includes(page)) return
    loadSalesHistory().catch(() => setSalesHistory([]))
  }, [page, loggedUser?.token])

  const loadConversations = async () => {
    if (!loggedUser?.token) return
    const response = await fetch(`${API_URL}/chat/conversations`, {
      headers: { Authorization: `Bearer ${loggedUser.token}` },
    })
    if (!response.ok) throw new Error('Não foi possível carregar as conversas.')
    setConversations(await response.json())
  }

  useEffect(() => {
      if (!loggedUser?.token) return
      loadConversations().catch(() => {})
      const timer = window.setInterval(() => loadConversations().catch(() => {}), 20000)
      return () => window.clearInterval(timer)
    }, [loggedUser?.token])

    // Carrega notificações do admin (solicitações de plano pendentes)
    useEffect(() => {
      if (!loggedUser?.token || !loggedUser?.admin) return
      const loadAdminNotifications = async () => {
            try {
              const response = await fetch(`${API_URL}/notifications`, {
                headers: { Authorization: `Bearer ${loggedUser.token}` },
              })
              if (response.ok) {
                const data = await response.json()
                // Filtra apenas notificações de solicitação de plano NÃO LIDAS
                const planNotifications = data.filter((n) => n.tipo === 'sistema' && n.titulo === 'Nova solicitação de plano' && !n.lida)
                setAdminNotifications(planNotifications)
              }
            } catch {
              // Falha silenciosa
            }
          }
          loadAdminNotifications()
            const timer = window.setInterval(() => loadAdminNotifications(), 5000)
            return () => window.clearInterval(timer)
          }, [loggedUser?.token, loggedUser?.admin])

        const openAdminNotifications = async () => {
          try {
            const response = await fetch(`${API_URL}/notifications/read-all`, {
              method: 'PUT',
              headers: { Authorization: `Bearer ${loggedUser.token}` },
            })
            if (!response.ok) throw new Error('Não foi possível marcar as notificações como lidas.')
            setAdminNotifications([])
            setPage('admin')
            setAdminSection('payments')
            setProfileMenuOpen(false)
          } catch (error) {
            pushToast(error.message || 'Não foi possível abrir as notificações.', 'error')
          }
        }

  const openProductDetail = async (product) => {
    setSelectedProduct(product)
    setContactError('')
    setContactMessage('')
    setReportStatus('')
    setReportForm({ motivo: 'Produto suspeito', descricao: '' })
    setSaleStatus('')
    setSaleBuyerEmail('')
    setSaleAmount(String(product.price || ''))
    setPage('product-detail')
    try {
      const response = await fetch(`${API_URL}/listings/${product.id}`)
      if (!response.ok) return
      const detail = await response.json()
      const listing = detail.listing || detail
      setSelectedProduct((current) => current && ({
        ...current,
        description: listing.descricao || current.description,
        seller: listing.vendedor_nome || current.seller,
        sellerId: listing.vendedor_id || current.sellerId,
        status: listing.status || current.status,
        images: listingImages({ foto_principal: current.image, fotos: current.images }, detail.fotos),
        specs: detail.specs || [],
      }))
    } catch {
      // Mantém os dados do card quando o carregamento extra falhar.
    }
  }

  const openListingForm = () => {
    setProfileMenuOpen(false)
    if (!loggedUser) {
      setAuthError('Entre na sua conta antes de anunciar um produto.')
      setAuthSuccess('')
      setAuthMode('login')
      setPage('auth')
      return
    }
    // Começa sempre do zero: evita levar pro formulário dados de uma edição
    // ou revenda anterior que o usuário tenha abandonado no meio do caminho.
    setListingForm({
      title: '',
      brand: '',
      price: '',
      category: 'Notebooks',
      condition: 'Novo',
      location: '',
      description: '',
    })
    setListingSpecifications({})
    setCustomSpecFields({})
    setListingSpecError('')
    setListingPhotos([])
    setListingPhotoPreviews([])
    setListingPhotoError('')
    setListingPublished(false)
    setListingPlanDeclined(false)
    setEditingListingId(null)
    setListingStep(1)
    setPage('create-listing')
  }

  const startContact = async (event) => {
    event.preventDefault()
    if (!loggedUser) {
      setPage('auth')
      setAuthMode('login')
      return
    }
    if (!contactMessage.trim() || !selectedProduct?.sellerId) return
    try {
      const response = await fetch(`${API_URL}/chat/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ listing_id: selectedProduct.id, vendedor_id: selectedProduct.sellerId, mensagem: contactMessage.trim() }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível enviar a mensagem.')
      setContactMessage('')
      await loadConversations()
      setActiveConversation(data.conversation)
      setConversationMessages([data.message])
      setPage('conversations')
    } catch (error) {
      setContactError(error.message || 'Não foi possível enviar a mensagem.')
    }
  }

  const submitReport = async (event) => {
    event.preventDefault()
    if (!loggedUser) {
      setPage('auth')
      setAuthMode('login')
      return
    }
    try {
      const response = await fetch(`${API_URL}/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ alvo_tipo: 'anuncio', listing_id: selectedProduct.id, motivo: reportForm.motivo, descricao: reportForm.descricao }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível enviar a denúncia.')
      setReportStatus('Denúncia enviada. Nossa equipe irá analisar o anúncio.')
      setReportForm((current) => ({ ...current, descricao: '' }))
    } catch (error) {
      setReportStatus(error.message || 'Não foi possível enviar a denúncia.')
    }
  }

  const submitSale = async (event) => {
    event.preventDefault()
    if (!loggedUser?.token || !selectedProduct) return
    try {
      const response = await fetch(`${API_URL}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ listing_id: selectedProduct.id, comprador_email: saleBuyerEmail, valor_venda: Number(saleAmount) }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível registrar a venda.')
      setSaleStatus(`Venda concluída. Você receberá R$ ${Number(data.valor_liquido).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} após a comissão.`)
      setSelectedProduct((current) => current && ({ ...current, status: 'vendido' }))
      setMyListings((current) => current.map((item) => item.id === selectedProduct.id ? { ...item, status: 'vendido' } : item))
      setPublishedListings((current) => current.filter((item) => item.id !== selectedProduct.id))
      setSaleBuyerEmail('')
    } catch (error) {
      setSaleStatus(error.message || 'Não foi possível registrar a venda.')
    }
  }

  const openConversation = async (conversation) => {
    try {
      const response = await fetch(`${API_URL}/chat/conversations/${conversation.id}/messages`, {
        headers: { Authorization: `Bearer ${loggedUser.token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setActiveConversation(conversation)
      setConversationMessages(data.messages || [])
      await loadConversations()
    } catch {
      // A lista continua disponível mesmo se uma conversa específica falhar.
    }
  }

  const sendChatMessage = async (event) => {
    event.preventDefault()
    if (!activeConversation || !chatText.trim()) return
    try {
      const response = await fetch(`${API_URL}/chat/conversations/${activeConversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ conteudo: chatText.trim() }),
      })
      const message = await response.json()
      if (!response.ok) throw new Error(message.error)
      setConversationMessages((current) => [...current, message])
      setChatText('')
      await loadConversations()
    } catch {
      // O usuário pode tentar novamente sem perder o texto já digitado.
    }
  }

  const loadAdminData = async () => {
    if (!loggedUser?.token || !loggedUser?.admin) return
    setAdminLoading(true)
    setAdminError('')
    try {
      const headers = { Authorization: `Bearer ${loggedUser.token}` }
      const paths = ['/admin/stats', '/admin/listings', '/admin/listings/pending', '/admin/users', '/admin/reports', '/admin/logs', '/admin/sales', '/admin/plan-payments']
      const responses = await Promise.all(paths.map((path) => fetch(`${API_URL}${path}`, { headers })))
      if (responses.some((response) => !response.ok)) throw new Error('Não foi possível carregar os dados administrativos.')
      const [stats, listings, pending, users, reports, logs, sales, planPayments] = await Promise.all(responses.map((response) => response.json()))
      setAdminData({ stats, listings, pending, users: users.data || [], reports, logs, sales, planPayments })
    } catch (error) {
      setAdminError(error.message || 'Não foi possível carregar os dados administrativos.')
    } finally {
      setAdminLoading(false)
    }
  }

  useEffect(() => {
    if (page === 'admin') loadAdminData()
  }, [page, loggedUser?.token, loggedUser?.admin])

  const runAdminAction = async (path, method = 'PUT', body) => {
    try {
      const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: body ? JSON.stringify(body) : undefined,
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível concluir a ação.')
      await loadAdminData()
    } catch (error) {
      setAdminError(error.message || 'Não foi possível concluir a ação.')
    }
  }

  useEffect(() => {
    if (paymentStatus !== 'pending') return undefined

    const deadline = Date.now() + 7 * 60 * 1000
    const updateCountdown = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemainingPaymentSeconds(seconds)

      if (seconds === 0) {
        window.clearInterval(timer)
        setPaymentStatus('expired')
        setPendingPlan(null)
      }
    }
    const timer = window.setInterval(updateCountdown, 1000)
    updateCountdown()

    return () => window.clearInterval(timer)
  }, [paymentStatus])

  const passwordStrength = getPasswordStrength(authForm.password)

  const handleAuthField = (field, value) => {
    setAuthForm((current) => ({ ...current, [field]: normalizeAuthField(field, value) }))
    setAuthError('')
    setAuthSuccess('')
  }

  const handleLoginSubmit = async (event) => {
    event.preventDefault()

    if (!authForm.email || !authForm.password) {
      setAuthError('Preencha o e-mail e a senha para continuar.')
      return
    }

    const emailIsValid = /[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(authForm.email)
    if (!emailIsValid) {
      setAuthError('Informe um e-mail válido.')
      return
    }

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authForm.email, senha: authForm.password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível entrar agora.')

      const user = { id: data.user.id, name: data.user.nome, email: data.user.email, admin: Boolean(data.user.admin), token: data.token }
      setAuthSuccess('Login realizado com sucesso! Você será direcionado ao início.')
      setAuthError('')
      setLoggedUser(user)
      setSessionCookie(user)
      window.setTimeout(() => setPage('home'), SUCCESS_MESSAGE_DURATION)
    } catch (error) {
      setAuthError(error.message || 'Não foi possível entrar agora.')
    }
  }

  const shareProduct = async (product) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?produto=${encodeURIComponent(product.id)}`
    const text = `Confira este anúncio no Rolist: ${product.title} por R$ ${Number(product.price).toLocaleString('pt-BR')}.`

    if (navigator.share) {
      try {
        await navigator.share({ title: product.title, text, url: shareUrl })
        return
      } catch (error) {
        if (error?.name === 'AbortError') return
      }
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`, '_blank', 'noopener,noreferrer')
  }

  const handleGoogleLogin = () => {
    setAuthError('')
    setAuthSuccess('')
    if (import.meta.env.VITE_GOOGLE_ENABLED !== 'true') {
      setAuthError('Login com Google ainda não está configurado pelo administrador.')
      return
    }
    window.location.replace(`${API_URL}/auth/google`)
  }

  const handleRegisterSubmit = async (event) => {
    event.preventDefault()

    if (!authForm.name || !authForm.email || !authForm.city || !authForm.cpf || !authForm.password) {
      setAuthError('Preencha todos os campos obrigatórios do cadastro.')
      return
    }

    const emailIsValid = /[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(authForm.email)
    if (!emailIsValid) {
      setAuthError('Informe um e-mail válido.')
      return
    }

    if (!validateCPF(authForm.cpf)) {
      setAuthError('CPF inválido. Verifique os números digitados.')
      return
    }

    if (authForm.password.length < 8) {
      setAuthError('A senha deve ter pelo menos 8 caracteres.')
      return
    }

    if (passwordStrength.score < 3) {
      setAuthError('A senha precisa ser mais forte: use maiúsculas, minúsculas, números e símbolo.')
      return
    }

    if (authForm.password !== authForm.confirmPassword) {
      setAuthError('As senhas precisam ser iguais.')
      return
    }

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: authForm.name,
          email: authForm.email,
          cpf: authForm.cpf.replace(/\D/g, ''),
          telefone: authForm.phone,
          cidade: authForm.city,
          senha: authForm.password,
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível criar a conta.')

      setAuthSuccess(data.verification_required
        ? 'Cadastro realizado! Enviamos um link para confirmar seu e-mail antes do login.'
        : 'Cadastro realizado com sucesso! Agora você já pode entrar.')
      setAuthError('')
      window.setTimeout(() => {
        setAuthForm((current) => ({ ...current, password: '', confirmPassword: '' }))
        setAuthMode('login')
      }, SUCCESS_MESSAGE_DURATION)
    } catch (error) {
      setAuthError(error.message || 'Não foi possível criar a conta.')
    }
  }

  const handleResetPassword = () => {
    if (!authForm.email) {
      setAuthError('Digite o seu e-mail para receber o link de recuperação.')
      return
    }

    setAuthSuccess(`Link de recuperação enviado para ${authForm.email}.`)
    setAuthError('')
  }

  const handleToggleFavorite = (productId) => {
    setFavoriteProducts((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId])
  }

  const handleListingField = (field, value) => {
    setListingForm((current) => ({ ...current, [field]: value }))
    setListingPublished(false)
    setListingStepError('')
  }

  const normalizeListingField = (field) => {
    setListingForm((current) => {
      const value = current[field]
      const normalizedValue = field === 'brand'
        ? normalizeBrand(value)
        : field === 'location'
          ? normalizeLocation(value)
          : value

      return normalizedValue === value ? current : { ...current, [field]: normalizedValue }
    })
  }

  const handleListingTitle = (value) => {
    const detectedCategory = getCategoryFromTitle(value)
    // Ao apagar todo o título, não mantenha a categoria detectada anteriormente.
    // Para títulos ainda sem uma palavra-chave reconhecida, a seleção manual é preservada.
    const nextCategory = detectedCategory || (value.trim() ? null : 'Acessórios')
    handleListingField('title', value)

    if (nextCategory && nextCategory !== listingForm.category) {
      setListingForm((current) => ({ ...current, category: nextCategory }))
      setListingSpecifications({})
    }
  }

  const handleListingCategory = (category) => {
    handleListingField('category', category)
    setListingSpecifications({})
    setCustomSpecFields({})
    setListingSpecError('')
  }

  const handleListingSpecification = (field, value) => {
    setListingSpecifications((current) => ({ ...current, [field]: value }))
    setListingSpecError('')
  }

  // Lista com opção "Outro (digitar)": ao escolher essa opção, o campo vira
  // um texto livre para modelos antigos ou valores fora da lista.
  const handleSpecSelect = (field, value) => {
    if (value === '__custom__') {
      setCustomSpecFields((current) => ({ ...current, [field]: true }))
      handleListingSpecification(field, '')
      return
    }
    setCustomSpecFields((current) => ({ ...current, [field]: false }))
    handleListingSpecification(field, value)
  }

  const toggleSpecOption = (field, option) => {
    setListingSpecifications((current) => {
      const selected = Array.isArray(current[field]) ? current[field] : []
      const next = selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]
      return { ...current, [field]: next }
    })
  }

  const renderSpecField = (field) => {
    const value = listingSpecifications[field.id]
    const id = `spec-${field.id}`
    const label = <label htmlFor={id}>{field.label}{field.required && <span className="spec-required" aria-hidden="true"> *</span>}</label>

    if (field.type === 'checkbox') {
      return (
        <div className="field" key={field.id}>
          <span className="spec-label">{field.label}</span>
          <label className="listing-checkbox" htmlFor={id}>
            <input id={id} type="checkbox" checked={value === true || value === 'true' || value === 'Sim'} onChange={(event) => handleListingSpecification(field.id, event.target.checked)} />
            Sim
          </label>
        </div>
      )
    }

    if (field.type === 'multiselect') {
      const selected = Array.isArray(value) ? value : []
      const extras = selected.filter((item) => !field.options?.includes(item))
      return (
        <fieldset className="field field-full spec-multiselect" key={field.id}>
          <legend>{field.label}{field.required && <span className="spec-required" aria-hidden="true"> *</span>} <small>(marque todas que se aplicam)</small></legend>
          <div className="spec-chips">
            {[...(field.options || []), ...extras].map((option) => (
              <label key={option} className={`spec-chip${selected.includes(option) ? ' active' : ''}`}>
                <input type="checkbox" checked={selected.includes(option)} onChange={() => toggleSpecOption(field.id, option)} />
                {option}
              </label>
            ))}
          </div>
          <input
            className="spec-chip-extra"
            type="text"
            placeholder="Outro? Digite e pressione Enter"
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              const option = event.currentTarget.value.trim().replace(/,/g, ' ')
              if (option && !selected.includes(option)) toggleSpecOption(field.id, option)
              event.currentTarget.value = ''
            }}
          />
        </fieldset>
      )
    }

    if (field.type === 'select') {
      const hasValue = value !== undefined && value !== null && value !== ''
      const isCustom = !field.noCustom && (customSpecFields[field.id] || (hasValue && !field.options?.includes(value)))
      return (
        <div className="field" key={field.id}>
          {label}
          <select id={id} value={isCustom ? '__custom__' : (value ?? '')} onChange={(event) => handleSpecSelect(field.id, event.target.value)}>
            <option value="">Selecione</option>
            {field.options?.map((option) => <option value={option} key={option}>{option}</option>)}
            {!field.noCustom && <option value="__custom__">{field.customLabel || 'Outro (digitar)'}</option>}
          </select>
          {isCustom && (
            <input
              className="spec-custom-input"
              type={field.customType === 'number' ? 'number' : 'text'}
              min={field.customType === 'number' ? '0' : undefined}
              value={value ?? ''}
              autoFocus={customSpecFields[field.id] && !hasValue}
              onChange={(event) => handleListingSpecification(field.id, event.target.value)}
              placeholder={field.customPlaceholder || 'Digite o valor'}
              aria-label={`${field.label} (personalizado)`}
            />
          )}
        </div>
      )
    }

    if (field.type === 'textarea') {
      return (
        <div className="field field-full" key={field.id}>
          {label}
          <textarea id={id} rows="3" value={value ?? ''} onChange={(event) => handleListingSpecification(field.id, event.target.value)} placeholder={field.placeholder} />
        </div>
      )
    }

    return (
      <div className="field" key={field.id}>
        {label}
        <input id={id} type={field.type === 'number' ? 'number' : 'text'} step={field.type === 'number' ? 'any' : undefined} min={field.type === 'number' ? '0' : undefined} value={value ?? ''} onChange={(event) => handleListingSpecification(field.id, event.target.value)} placeholder={field.placeholder} />
      </div>
    )
  }

  const findMissingSpecField = () => getCategoryFields(listingForm.category).find((field) => {
    if (!field.required) return false
    const value = listingSpecifications[field.id]
    if (field.type === 'multiselect') return !Array.isArray(value) || value.length === 0
    if (field.type === 'checkbox') return value !== true && value !== 'true' && value !== 'Sim'
    return value === undefined || value === null || String(value).trim() === ''
  })

  // Valida os campos de uma etapa específica do formulário de anúncio antes
  // de deixar o usuário avançar. Retorna a mensagem de erro, ou null se tudo
  // estiver preenchido corretamente.
  const validateListingStep = (step) => {
    if (step === 1) {
      if (!listingForm.title.trim()) return 'Informe o nome do produto.'
      if (!listingForm.price || Number(listingForm.price) <= 0) return 'Informe um preço válido.'
      if (!listingForm.location.trim()) return 'Informe a cidade do anúncio.'
      if (!listingForm.brand.trim()) return 'Informe a marca do produto.'
      return null
    }
    if (step === 2) {
      const missingField = findMissingSpecField()
      return missingField ? `Preencha o campo obrigatório: ${missingField.label}.` : null
    }
    return null
  }

  const goToNextListingStep = () => {
    const error = validateListingStep(listingStep)
    // A etapa 2 (ficha técnica) já tem seu próprio aviso de erro dedicado
    // (listingSpecError); as demais etapas usam o aviso genérico do passo.
    if (listingStep === 2) {
      setListingSpecError(error || '')
      if (error) return
    } else if (error) {
      setListingStepError(error)
      return
    }
    setListingStepError('')
    setListingStep((current) => Math.min(3, current + 1))
  }

  const goToPreviousListingStep = () => {
    setListingStepError('')
    setListingStep((current) => Math.max(1, current - 1))
  }

  const handleListingSubmit = async (event) => {
    event.preventDefault()
    if (!listingForm.title.trim() || !listingForm.price || !listingForm.location.trim() || !listingForm.description.trim()) return

    const missingField = findMissingSpecField()
    if (missingField) {
      setListingSpecError(`Preencha o campo obrigatório: ${missingField.label}.`)
      setListingStep(2)
      return
    }
    setListingSpecError('')

    if (listingPhotoPreviews.length === 0) {
      setListingPhotoError('Adicione pelo menos uma foto real do produto para continuar.')
      return
    }

    setListingPhotoError('')
    if (editingListingId) {
      await saveListingChanges()
      return
    }
    setListingPlanDeclined(false)
    setPaymentStatus('idle')
    setListingPublished(true)
  }

  const publishListingForTest = async (plan = null) => {
    // Esta validação também protege os caminhos de publicação que não passam
    // diretamente pelo formulário (por exemplo, "Não quero nenhum plano").
    if (listingPhotoPreviews.length === 0) {
      setListingPhotoError('Adicione pelo menos uma foto real do produto para publicar o anúncio.')
      setListingPublished(false)
      return
    }

    if (!loggedUser?.token) {
      setListingPhotoError('Entre na sua conta novamente para publicar o anúncio.')
      setListingPublished(false)
      return false
    }

    const brand = normalizeBrand(listingForm.brand)
    const brandId = brandIds[brand]
    if (!brand) {
      setListingPhotoError('Informe a marca do produto para publicar o anúncio.')
      setListingPublished(false)
      return false
    }

    let fotos
    try {
      fotos = await uploadListingPhotos()
      if (fotos.length === 0) throw new Error('Não foi possível enviar as fotos. Tente novamente.')
    } catch (error) {
      setListingPhotoError(error.message || 'Não foi possível enviar as fotos. Tente novamente.')
      setListingPublished(false)
      return false
    }

    try {
      const response = await fetch(`${API_URL}/listings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loggedUser.token}`,
        },
        body: JSON.stringify({
          titulo: listingForm.title.trim(),
          descricao: listingForm.description.trim(),
          preco: Number(listingForm.price),
          condicao: conditionToApi[listingForm.condition],
          categoria_id: categoryIds[listingForm.category],
          categoria_nome: listingForm.category,
          brand_id: brandId,
          brand_name: brand,
          localizacao: normalizeLocation(listingForm.location),
          fotos,
          campos_dinamicos: serializeSpecifications(listingForm.category, listingSpecifications),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível publicar o anúncio.')

      const product = {
      id: data.id,
      title: listingForm.title.trim(),
      price: Number(listingForm.price),
      location: listingForm.location,
      condition: listingForm.condition,
      image: fotos[0],
      images: fotos,
      badge: plan?.name || 'Sem plano',
      category: listingForm.category,
      seller: loggedUser.name,
      tier: plan?.accent || null,
    }

      setPublishedListings((current) => [product, ...current])
      return { id: data.id, product }
    } catch (error) {
      setListingPhotoError(error.message || 'Não foi possível publicar o anúncio.')
      setListingPublished(false)
      return false
    }
  }

  const handlePlanSelectionForTest = (plan) => {
    setPendingPlan(plan)
    setSelectedPlanListing(null)
    setPaymentError('')
    setRemainingPaymentSeconds(7 * 60)
    setPaymentStatus('pending')
    window.open(plan.paymentUrl, '_blank', 'noopener,noreferrer')
  }

  const startPlanPurchase = async (plan) => {
      if (!loggedUser) {
        setAuthError('Entre na sua conta antes de comprar um plano.')
        setAuthMode('login')
        setPage('auth')
        return
      }

      // Cria a solicitação de pagamento no backend (aparece no painel admin + notifica admins)
      try {
        const response = await fetch(`${API_URL}/plan-payments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
          body: JSON.stringify({ plan_name: plan.name }),
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Não foi possível criar a solicitação de pagamento.')
      } catch (error) {
        console.error('Falha ao criar solicitação de pagamento:', error)
        setAuthError(error.message || 'Não foi possível iniciar a compra. Tente novamente.')
        return
      }

      setPendingPlan(plan)
      setSelectedPlanListing(null)
      setPaymentError('')
      setRemainingPaymentSeconds(7 * 60)
      setPaymentStatus('pending')
      setPage('payment')
      window.open(plan.paymentUrl, '_blank', 'noopener,noreferrer')
    }

  const cancelPlanPurchase = async () => {
      if (loggedUser?.token) {
        try {
          await fetch(`${API_URL}/plan-payments`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${loggedUser.token}` },
          })
        } catch {
          // Falha silenciosa
        }
      }
      setPaymentStatus('expired')
      setPendingPlan(null)
    }

  const submitPlanPaymentRequest = async (listingId) => {
    if (!loggedUser?.token || !pendingPlan) return false
    if (paymentSubmitInFlightRef.current) return false
    paymentSubmitInFlightRef.current = true
    try {
      setPaymentError('')
      const response = await fetch(`${API_URL}/plan-payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ plan_name: pendingPlan.name, listing_id: listingId }),
      })
      const data = response.headers.get('content-type')?.includes('application/json')
        ? await response.json()
        : { error: 'O servidor de pagamentos ainda não está atualizado. Tente novamente em alguns minutos.' }
      if (!response.ok) throw new Error(data.error || 'Não foi possível enviar a confirmação.')
      setPaymentStatus('submitted')
      return true
    } catch (error) {
      setPaymentError(error.message || 'Não foi possível enviar a confirmação.')
      return false
    } finally {
      paymentSubmitInFlightRef.current = false
    }
  }

  const submitNewListingPlanPayment = async () => {
    if (publishInFlightRef.current) return
    publishInFlightRef.current = true
    try {
      const published = await publishListingForTest(pendingPlan)
      if (published) await submitPlanPaymentRequest(published.id)
    } finally {
      publishInFlightRef.current = false
    }
  }

  const applyApprovedPlanToListing = async (requestId, listing) => {
    try {
      const response = await fetch(`${API_URL}/plan-payments/${requestId}/listing`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ listing_id: listing.id }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível aplicar o plano.')
      setApprovedPlanPayments((current) => current.filter((item) => item.id !== requestId))
      setPaymentError('Plano aplicado ao seu anúncio com sucesso.')
    } catch (error) {
      setPaymentError(error.message || 'Não foi possível aplicar o plano.')
    }
  }

  const handleNoPlanSelection = async () => {
    if (publishInFlightRef.current) return
    publishInFlightRef.current = true
    try {
      const published = await publishListingForTest()
      if (published) setListingPlanDeclined(true)
    } finally {
      publishInFlightRef.current = false
    }
  }

  const handleEditListing = async (product) => {
    try {
      const response = await fetch(`${API_URL}/listings/${product.id}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível carregar o anúncio.')

      const listing = data.listing || data
      const brand = listing.brand_nome || listing.brand_name || product.brand || Object.entries(brandIds)
        .find(([, id]) => id === listing.brand_id)?.[0] || ''
      const editCategory = listing.categoria_nome || product.category || categoryNamesById[listing.categoria_id] || 'Acessórios'
      const editFields = getCategoryFields(editCategory)
      const specs = Object.fromEntries((data.specs || []).map((spec) => [spec.chave, parseSpecValue(editFields.find((field) => field.id === spec.chave), spec.valor)]))
      const fotos = data.fotos?.length ? data.fotos : (product.image ? [product.image] : [])

      setListingForm({
        title: listing.titulo || product.title,
        brand,
        price: String(listing.preco ?? product.price),
        category: listing.categoria_nome || product.category || categoryNamesById[listing.categoria_id] || 'Acessórios',
        condition: conditionFromApi[listing.condicao] || product.condition || 'Novo',
        location: listing.localizacao || product.location || '',
        description: listing.descricao || '',
      })
      setListingSpecifications(specs)
      setCustomSpecFields({})
      setListingSpecError('')
      setListingPhotos(fotos)
      setListingPhotoPreviews(fotos)
      setListingPhotoError('')
      setListingPublished(false)
      setListingPlanDeclined(false)
      setEditingListingId(product.id)
      setListingStep(1)
      setPage('create-listing')
    } catch (error) {
      pushToast(error.message || 'Não foi possível abrir o anúncio para edição.', 'error')
    }
  }

  // Republica um produto já vendido como um anúncio novo, reaproveitando
  // título, descrição, ficha técnica e fotos do anúncio anterior — sem o
  // vendedor precisar preencher nada de novo. O anúncio vendido original não
  // é alterado, e o novo anúncio é publicado direto (sem plano de destaque),
  // já que o objetivo aqui é agilidade.
  const handleResellListing = async (product) => {
    if (!window.confirm(`Revender "${product.title}"?\n\nVamos publicar um novo anúncio ativo com as mesmas informações e fotos do anúncio anterior, sem precisar preencher tudo de novo.`)) {
      return
    }
    if (!loggedUser?.token) {
      pushToast('Entre na sua conta novamente para revender este produto.', 'error')
      return
    }

    setResellingProductId(product.id)
    try {
      const response = await fetch(`${API_URL}/listings/${product.id}`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível carregar o anúncio.')

      const listing = data.listing || data
      const brand = listing.brand_nome || listing.brand_name || product.brand || Object.entries(brandIds)
        .find(([, id]) => id === listing.brand_id)?.[0] || ''
      const resellCategory = listing.categoria_nome || product.category || categoryNamesById[listing.categoria_id] || 'Acessórios'
      const resellFields = getCategoryFields(resellCategory)
      const specs = Object.fromEntries((data.specs || []).map((spec) => [spec.chave, parseSpecValue(resellFields.find((field) => field.id === spec.chave), spec.valor)]))
      const fotos = data.fotos?.length ? data.fotos : (product.image ? [product.image] : [])
      if (fotos.length === 0) throw new Error('Esse anúncio não tem fotos salvas para reaproveitar. Anuncie manualmente.')

      const createResponse = await fetch(`${API_URL}/listings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({
          titulo: listing.titulo || product.title,
          descricao: listing.descricao || product.description || '',
          preco: Number(listing.preco ?? product.price),
          condicao: listing.condicao || conditionToApi[product.condition] || 'seminovo',
          categoria_id: categoryIds[resellCategory] || listing.categoria_id,
          categoria_nome: resellCategory,
          brand_id: brandIds[brand] || listing.brand_id,
          brand_name: brand,
          localizacao: listing.localizacao || product.location || '',
          fotos,
          campos_dinamicos: serializeSpecifications(resellCategory, specs),
        }),
      })
      const createData = await createResponse.json()
      if (!createResponse.ok) throw new Error(createData.error || 'Não foi possível publicar o anúncio.')

      const newProduct = {
        id: createData.id,
        title: listing.titulo || product.title,
        price: Number(listing.preco ?? product.price),
        location: listing.localizacao || product.location || '',
        condition: conditionFromApi[listing.condicao] || product.condition || 'Novo',
        image: fotos[0],
        images: fotos,
        badge: 'Sem plano',
        category: resellCategory,
        status: 'ativo',
        seller: loggedUser.name,
        sellerId: loggedUser.id,
      }
      setMyListings((current) => [newProduct, ...current])
      setPublishedListings((current) => [newProduct, ...current])
      pushToast('Produto colocado à venda de novo, com as mesmas fotos e informações.', 'success')
    } catch (error) {
      pushToast(error.message || 'Não foi possível revender esse produto.', 'error')
    } finally {
      setResellingProductId(null)
    }
  }

  const openSaleFromMyProducts = (product) => {
    setSelectedProduct({ ...product, sellerId: loggedUser.id, seller: loggedUser.name, description: product.description || '' })
    setContactError('')
    setSaleStatus('')
    setSaleBuyerEmail('')
    setSaleAmount(String(product.price || ''))
    setPage('product-detail')
  }

  const updateMyListingStatus = async (product, status) => {
    try {
      const response = await fetch(`${API_URL}/listings/${product.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível atualizar o anúncio.')
      setMyListings((current) => current.map((item) => item.id === product.id ? { ...item, status: data.status } : item))
      if (status === 'pausado') setPublishedListings((current) => current.filter((item) => item.id !== product.id))
      if (status === 'ativo') setPublishedListings((current) => {
        const existing = current.find((item) => item.id === product.id)
        const reactivated = { ...product, status: 'ativo', seller: loggedUser.name, sellerId: loggedUser.id }
        return existing ? current.map((item) => item.id === product.id ? reactivated : item) : [reactivated, ...current]
      })
      if (status === 'removido') {
        setPublishedListings((current) => current.filter((item) => item.id !== product.id))
      }
    } catch (error) {
      pushToast(error.message || 'Não foi possível atualizar o anúncio.', 'error')
    }
  }

  const removeMyListing = (product) => {
    if (window.confirm(`Excluir o anúncio “${product.title}”? Esta ação não poderá ser desfeita.`)) {
      updateMyListingStatus(product, 'removido')
    }
  }

  const saveListingChanges = async () => {
    try {
      const fotos = await uploadListingPhotos()
      if (!fotos.length) throw new Error('Mantenha ao menos uma foto no anúncio.')
      const response = await fetch(`${API_URL}/listings/${editingListingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loggedUser.token}`,
        },
        body: JSON.stringify({
          titulo: listingForm.title.trim(),
          descricao: listingForm.description.trim(),
          preco: Number(listingForm.price),
          condicao: conditionToApi[listingForm.condition],
          categoria_id: categoryIds[listingForm.category],
          brand_name: normalizeBrand(listingForm.brand),
          localizacao: normalizeLocation(listingForm.location),
          fotos,
          campos_dinamicos: serializeSpecifications(listingForm.category, listingSpecifications),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível salvar as alterações.')
      const updated = {
        title: data.titulo || listingForm.title.trim(),
        price: Number(data.preco || listingForm.price),
        previousPrice: data.preco_anterior ? Number(data.preco_anterior) : null,
        location: data.localizacao || normalizeLocation(listingForm.location),
        condition: conditionFromApi[data.condicao] || listingForm.condition,
        category: categoryNamesById[data.categoria_id] || listingForm.category,
        image: fotos[0],
        images: fotos,
      }
      setMyListings((current) => current.map((item) => item.id === editingListingId ? { ...item, ...updated } : item))
      setPublishedListings((current) => current.map((item) => item.id === editingListingId ? { ...item, ...updated } : item))
      setEditingListingId(null)
      setPage('my-products')
    } catch (error) {
      setListingPhotoError(error.message || 'Não foi possível salvar as alterações.')
    }
  }

  const handleListingPhotos = async (event) => {
    const files = Array.from(event.target.files || [])
    const maxPhotos = 6
    const availableSlots = maxPhotos - listingPhotos.length
    const filesWithDimensions = await Promise.all(
      files.map(async (file) => ({ file, dimensions: await getImageDimensions(file) })),
    )
    const rejectedPhotos = filesWithDimensions.filter(({ dimensions }) => (
      !dimensions || dimensions.width < 500 || dimensions.height < 500
    ))
    const newPhotos = filesWithDimensions
      .filter(({ dimensions }) => dimensions && dimensions.width >= 500 && dimensions.height >= 500)
      .map(({ file }) => file)
      .slice(0, availableSlots)

    setListingPhotoError(
      rejectedPhotos.length
        ? `${rejectedPhotos.length === 1 ? 'Esta imagem não foi adicionada' : `${rejectedPhotos.length} imagens não foram adicionadas`}: envie arquivos com no mínimo 500 × 500 pixels.`
        : '',
    )
    
    if (newPhotos.length > 0) {
      setListingPhotos((current) => [...current, ...newPhotos])
      const newPreviews = newPhotos.map((file) => URL.createObjectURL(file))
      setListingPhotoPreviews((current) => [...current, ...newPreviews])
    }
    
    event.target.value = ''
  }

  const handleRemovePhoto = (index) => {
    setListingPhotos((current) => current.filter((_, i) => i !== index))
    setListingPhotoPreviews((current) => {
      const newPreviews = current.filter((_, i) => i !== index)
      if (String(current[index] || '').startsWith('blob:')) URL.revokeObjectURL(current[index])
      return newPreviews
    })
  }

  const handleMovePhoto = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= listingPhotos.length) return
    const move = (items) => {
      const next = [...items]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    }
    setListingPhotos(move)
    setListingPhotoPreviews(move)
  }

  const uploadListingPhotos = async () => {
    if (listingPhotos.length === 0) return []
    setIsUploadingPhotos(true)
    try {
      const urls = await Promise.all(listingPhotos.map(async (file) => {
        if (typeof file === 'string') return file
        const image = await fileToDataUrl(file)
        const response = await fetch(`${API_URL}/uploads/listing-image`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${loggedUser.token}`,
          },
          body: JSON.stringify({ image }),
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Não foi possível enviar a imagem.')
        return data.url
      }))
      return urls
    } catch (error) {
      console.error('Erro ao fazer upload das fotos:', error)
      throw error
    } finally {
      setIsUploadingPhotos(false)
    }
  }

  const handleProfileMenuAction = (nextPage = page) => {
    setProfileMenuOpen(false)
    setPage(nextPage)
  }

  useEffect(() => {
    if (page !== 'profile' || !loggedUser?.token) return
    fetch(`${API_URL}/profile/me`, { headers: { Authorization: `Bearer ${loggedUser.token}` } })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error)
        setProfileForm({ name: data.nome || '', phone: data.telefone || '', city: data.cidade || '', currentPassword: '', newPassword: '' })
        setProfileStatus('')
      })
      .catch((error) => setProfileStatus(error.message || 'Não foi possível carregar seu perfil.'))
  }, [page, loggedUser?.token])

  const saveProfile = async (event) => {
    event.preventDefault()
    try {
      const response = await fetch(`${API_URL}/profile/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loggedUser.token}` },
        body: JSON.stringify({ nome: profileForm.name, telefone: profileForm.phone, cidade: profileForm.city, senha_atual: profileForm.currentPassword, nova_senha: profileForm.newPassword }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Não foi possível salvar o perfil.')
      const user = { ...loggedUser, name: data.nome, phone: data.telefone || '', city: data.cidade || '' }
      setLoggedUser(user)
      setSessionCookie(user)
      setProfileForm((current) => ({ ...current, name: data.nome, phone: data.telefone || '', city: data.cidade || '', currentPassword: '', newPassword: '' }))
      setProfileStatus('Perfil atualizado com sucesso.')
    } catch (error) {
      setProfileStatus(error.message || 'Não foi possível salvar o perfil.')
    }
  }

  const handleHelpQuestion = async (event) => {
    event.preventDefault()
    if (!helpQuestion.trim()) return

    const question = helpQuestion.trim()
    setHelpQuestion('')
    setHelpLoading(true)
    setHelpMessages((current) => [...current, { role: 'user', text: question }])
    try {
      const response = await fetch('http://localhost:3000/api/ai/help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Nao foi possivel responder agora.')
      setHelpMessages((current) => [...current, { role: 'assistant', text: data.answer }])
    } catch (error) {
      setHelpMessages((current) => [...current, { role: 'assistant', text: error.message || 'Nao foi possivel responder agora.' }])
    } finally {
      setHelpLoading(false)
    }
  }

  const renderHome = () => (
    <main className="content">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Tecnologia em movimento</span>
          <h1><TextEffect preset="blur">Encontre gadgets, PCs e acessórios com o melhor custo-benefício.</TextEffect></h1>
          <p>
            O marketplace que conecta compradores e vendedores de tecnologia em uma experiência
            moderna, rápida e confiável.
          </p>

          <div className="search-bar">
            <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Buscar por produto, vendedor ou categoria" />
            <AnimatedBorderButton type="button" onClick={() => document.querySelector('.catalog-layout')?.scrollIntoView({ behavior: 'smooth' })}>Buscar</AnimatedBorderButton>
          </div>
        </div>

        {featuredProduct && <div className="hero-card">
          <div className="mini-window">
            <span className={`mini-pill ${featuredProduct.tier}`}>{featuredProduct.badge}</span>
            <img
              src={featuredProduct.image}
              alt={featuredProduct.title}
            />
          </div>
          <div className="mini-info">
            <p>Destaque da semana</p>
            <h3>{featuredProduct.title}</h3>
            <div className="mini-meta">
              <span>{featuredProduct.category}</span>
              <div className="listing-price">
                {featuredProduct.previousPrice && featuredProduct.previousPrice !== featuredProduct.price && <span>De R$ {featuredProduct.previousPrice.toLocaleString('pt-BR')} para</span>}
                <strong>R$ {featuredProduct.price.toLocaleString('pt-BR')}</strong>
              </div>
            </div>
          </div>
          <div className="carousel-controls">
            <AnimatedBorderButton
              type="button"
              aria-label="Produto anterior"
              onClick={() => setFeaturedIndex((current) => (current - 1 + carouselProducts.length) % carouselProducts.length)}
            >
              <Ic n="prev" only />
            </AnimatedBorderButton>
            <div className="carousel-dots" aria-label="Produtos em destaque">
              {carouselProducts.map((product, index) => (
                <AnimatedBorderButton
                  key={product.id}
                  type="button"
                  aria-label={`Ver ${product.title}`}
                  className={index === featuredIndex % carouselProducts.length ? 'active' : ''}
                  onClick={() => setFeaturedIndex(index)}
                />
              ))}
            </div>
            <AnimatedBorderButton
              type="button"
              aria-label="Próximo produto"
              onClick={() => setFeaturedIndex((current) => (current + 1) % carouselProducts.length)}
            >
              <Ic n="next" only />
            </AnimatedBorderButton>
          </div>
        </div>}
      </section>

      <nav className="category-rail" aria-label="Categorias principais">
        {railCategories.map(([name, icon]) => (
          <button
            key={name}
            type="button"
            className={selectedCategory === name ? 'active' : ''}
            aria-pressed={selectedCategory === name}
            onClick={() => {
              setSelectedCategory(selectedCategory === name ? 'Todos' : name)
              document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          >
            <span className="category-rail-icon"><Ic n={icon} size={22} only /></span>
            {name}
          </button>
        ))}
      </nav>

      <section id="catalogo" className="section-header">
        <div>
          <span className="eyebrow">Anúncios em destaque</span>
          <h2>Produtos recomendados</h2>
        </div>
        <AnimatedBorderButton
          type="button"
          className="filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="catalog-filters"
          onClick={() => setFiltersOpen((current) => !current)}
        >
          {filtersOpen ? 'Ocultar filtros' : 'Filtrar anúncios'}
        </AnimatedBorderButton>
        <span className="results-count">{sortedProducts.length} anúncios</span>
      </section>

      <section className={`catalog-layout${filtersOpen ? ' filters-open' : ''}`}>
        {filtersOpen && <aside id="catalog-filters" className="filter-panel">
          <div className="filter-heading">
            <h3>Filtrar anúncios</h3>
            <AnimatedBorderButton
              type="button"
              className="clear-filters"
              onClick={() => {
                setSelectedCategory('Todos')
                setSelectedCondition('Todos')
                setMaxPrice('')
                setSearchTerm('')
                setSortBy('relevance')
              }}
            >
              Limpar
            </AnimatedBorderButton>
          </div>

          <fieldset className="filter-group">
            <legend>Categoria</legend>
            {categories.map((category) => (
              <label key={category} className="filter-option">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === category}
                  onChange={() => setSelectedCategory(category)}
                />
                <span>{category}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className="filter-group">
            <legend>Condição</legend>
            {['Todos', 'Novo', 'Usado'].map((condition) => (
              <label key={condition} className="filter-option">
                <input
                  type="radio"
                  name="condition"
                  checked={selectedCondition === condition}
                  onChange={() => setSelectedCondition(condition)}
                />
                <span>{condition}</span>
              </label>
            ))}
          </fieldset>

          <div className="filter-group price-filter">
            <label htmlFor="max-price">Preço máximo</label>
            <div className="price-input">
              <span>R$</span>
              <input
                id="max-price"
                type="number"
                min="0"
                placeholder="Qualquer preço"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              />
            </div>
          </div>
          <div className="filter-group sort-filter">
            <label htmlFor="sort-products">Ordenar por</label>
            <select id="sort-products" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="relevance">Destaques primeiro</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
              <option value="name">Nome: A–Z</option>
            </select>
          </div>
        </aside>}

        <div className="product-grid">
        {listingsLoading && !paginatedProducts.length ? Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="product-card skeleton-card" aria-hidden="true">
            <div className="skeleton-image" />
            <div className="product-body">
              <span className="skeleton-line short" />
              <span className="skeleton-line" />
              <span className="skeleton-line medium" />
            </div>
          </div>
        )) : paginatedProducts.length ? paginatedProducts.map((product) => (
          <article key={product.id} className="product-card">
            <div className="product-image-wrap">
              {product.tier ? <span className={`product-badge ${product.tier}`}>{product.badge}</span> : null}
              <AnimatedBorderButton
                className={`favorite-btn ${favoriteProducts.includes(product.id) ? 'active' : ''}`}
                type="button"
                aria-label={favoriteProducts.includes(product.id) ? `Remover ${product.title} dos favoritos` : `Adicionar ${product.title} aos favoritos`}
                aria-pressed={favoriteProducts.includes(product.id)}
                onClick={() => handleToggleFavorite(product.id)}
              >
                <Ic n="heart" size={17} only fill={favoriteProducts.includes(product.id) ? 'currentColor' : 'none'} />
              </AnimatedBorderButton>
              <AnimatedBorderButton
                className="share-btn"
                type="button"
                aria-label={`Compartilhar ${product.title} no WhatsApp`}
                title="Compartilhar no WhatsApp"
                onClick={() => shareProduct(product)}
              >
                <MessageCircle size={18} aria-hidden="true" />
              </AnimatedBorderButton>
              <ImageCarousel images={product.images?.length ? product.images : [product.image]} alt={product.title} />
            </div>

            <div className="product-body">
              <div className="meta-row">
                <span>{product.category}</span>
                <span>{product.condition}</span>
              </div>
              <h3>{product.title}</h3>
              <div className="location-row"><span><Ic n="pin" />{product.location}</span></div>
              {product.seller && <div className="location-row"><span><Ic n="user" />Vendido por {product.seller}</span></div>}
              <div className="price-row">
                <div className="listing-price">
                  {product.previousPrice && product.previousPrice !== product.price && <span>De R$ {product.previousPrice.toLocaleString('pt-BR')} para</span>}
                  <strong>R$ {product.price.toLocaleString('pt-BR')}</strong>
                </div>
                <AnimatedBorderButton type="button" onClick={() => openProductDetail(product)}>Ver detalhes</AnimatedBorderButton>
              </div>
            </div>
          </article>
        )) : <p className="empty-results">Nenhum anúncio encontrado com esses filtros.</p>}
        </div>
      </section>
      {sortedProducts.length > catalogPageSize && <nav className="catalog-pagination" aria-label="Paginação dos anúncios">
        <AnimatedBorderButton type="button" disabled={currentCatalogPage === 1} onClick={() => setCatalogPage((current) => Math.max(1, current - 1))}><Ic n="prev" />Anterior</AnimatedBorderButton>
        <span>Página {currentCatalogPage} de {catalogTotalPages}</span>
        <AnimatedBorderButton type="button" disabled={currentCatalogPage === catalogTotalPages} onClick={() => setCatalogPage((current) => Math.min(catalogTotalPages, current + 1))}>Próxima<Ic n="next" right /></AnimatedBorderButton>
      </nav>}
    </main>
  )

  const renderProductDetail = () => {
    if (!selectedProduct) return null
    const isOwner = selectedProduct.sellerId === loggedUser?.id
    const specGroups = describeSpecs(selectedProduct.specs, selectedProduct.category).reduce((groups, item) => {
      const existing = groups.find((entry) => entry.group === item.group)
      if (existing) existing.items.push(item)
      else groups.push({ group: item.group, items: [item] })
      return groups
    }, [])
    return (
      <main className="detail-page">
        <section className="detail-card">
          <div className="detail-image">
            <ImageCarousel images={selectedProduct.images?.length ? selectedProduct.images : [selectedProduct.image]} alt={selectedProduct.title} showThumbs interval={4500} />
          </div>
          <div className="detail-content">
            <div className="meta-row"><span>{selectedProduct.category}</span><span>{selectedProduct.condition}</span></div>
            <h1>{selectedProduct.title}</h1>
            <div className="detail-price">
              {selectedProduct.previousPrice && selectedProduct.previousPrice !== selectedProduct.price && <span>De R$ {selectedProduct.previousPrice.toLocaleString('pt-BR')} para</span>}
              <strong>R$ {selectedProduct.price.toLocaleString('pt-BR')}</strong>
            </div>
            <p className="location-row"><Ic n="pin" />{selectedProduct.location}</p>
            {selectedProduct.seller && <p className="detail-seller"><Ic n="user" />Vendido por <strong>{selectedProduct.seller}</strong></p>}
            <section className="detail-description"><h2>Descrição do produto</h2><p>{selectedProduct.description || 'O vendedor não informou uma descrição adicional.'}</p></section>
            {specGroups.length > 0 && <section className="detail-specs">
              <h2>Ficha técnica</h2>
              {specGroups.map(({ group, items }) => (
                <div className="detail-specs-group" key={group}>
                  <h3>{group}</h3>
                  <dl>
                    {items.map((item) => <div key={item.key}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
                  </dl>
                </div>
              ))}
            </section>}
            {!isOwner && <form className="contact-form" onSubmit={startContact}>
              <label htmlFor="contact-message"><Ic n="chat" />Contatar vendedor</label>
              <textarea id="contact-message" rows="3" value={contactMessage} onChange={(event) => setContactMessage(event.target.value)} placeholder="Olá! Tenho interesse neste produto..." required />
              {contactError && <p className="form-message error">{contactError}</p>}
              <AnimatedBorderButton className="primary-btn" type="submit">Enviar mensagem</AnimatedBorderButton>
            </form>}
            {!isOwner && <form className="report-form" onSubmit={submitReport}>
              <label htmlFor="report-reason"><Ic n="flag" />Denunciar anúncio</label>
              <select id="report-reason" value={reportForm.motivo} onChange={(event) => setReportForm((current) => ({ ...current, motivo: event.target.value }))}>
                <option>Produto suspeito</option><option>Informações enganosas</option><option>Produto proibido</option><option>Outro motivo</option>
              </select>
              <textarea rows="2" value={reportForm.descricao} onChange={(event) => setReportForm((current) => ({ ...current, descricao: event.target.value }))} placeholder="Conte rapidamente o que aconteceu (opcional)." />
              {reportStatus && <p className={`form-message ${reportStatus.startsWith('Denúncia enviada') ? 'success' : 'error'}`}>{reportStatus}</p>}
              <AnimatedBorderButton className="text-link" type="submit">Enviar denúncia</AnimatedBorderButton>
            </form>}
            {isOwner && <div className="owner-detail-actions">
              <p className="helper-text">Este anúncio é seu. Você pode editá-lo em Meus produtos.</p>
              {selectedProduct.status === 'ativo' ? <form className="sale-form" onSubmit={submitSale}>
                <strong><Ic n="check" />Marcar como vendido</strong>
                <p>Registre a venda para atualizar seu histórico e remover o anúncio do catálogo.</p>
                <input type="email" value={saleBuyerEmail} onChange={(event) => setSaleBuyerEmail(event.target.value)} placeholder="E-mail do comprador" required />
                <input type="number" min="0.01" step="0.01" value={saleAmount} onChange={(event) => setSaleAmount(event.target.value)} placeholder="Valor final da venda" required />
                {saleStatus && <p className={`form-message ${saleStatus.startsWith('Venda concluída') ? 'success' : 'error'}`}>{saleStatus}</p>}
                <AnimatedBorderButton className="primary-btn" type="submit">Confirmar venda</AnimatedBorderButton>
              </form> : <p className="form-message success">Este anúncio já foi marcado como vendido.</p>}
            </div>}
          </div>
        </section>
      </main>
    )
  }

  const renderConversations = () => (
    <main className="user-page conversations-page">
      <section className="user-page-header"><span className="eyebrow">Mensagens</span><h1>Conversas</h1><p>Fale com compradores e vendedores em um só lugar.</p></section>
      <section className="conversations-layout">
        <aside className="conversation-list">
          {!conversations.length && <p className="chat-empty">Você ainda não tem conversas.</p>}
          {conversations.map((conversation) => <AnimatedBorderButton type="button" key={conversation.id} className={activeConversation?.id === conversation.id ? 'conversation-item active' : 'conversation-item'} onClick={() => openConversation(conversation)}>
            <strong>{conversation.contato_nome || 'Usuário'}</strong>
            <span>{conversation.anuncio_titulo || 'Conversa geral'}</span>
            <small>{conversation.ultima_mensagem || 'Sem mensagens'}</small>
            {Number(conversation.nao_lidas) > 0 && <b>{conversation.nao_lidas}</b>}
          </AnimatedBorderButton>)}
        </aside>
        <section className="conversation-thread">
          {!activeConversation ? <p className="chat-empty">Selecione uma conversa para ler as mensagens.</p> : <>
            <h2>{activeConversation.contato_nome || 'Conversa'}</h2>
            <div className="chat-thread">{conversationMessages.map((message) => <div key={message.id} className={`chat-message ${message.remetente_id === loggedUser?.id ? 'user' : 'assistant'}`}><p>{message.conteudo}</p></div>)}</div>
            <form className="help-chat-input" onSubmit={sendChatMessage}><input value={chatText} onChange={(event) => setChatText(event.target.value)} placeholder="Digite sua mensagem..." /><AnimatedBorderButton className="primary-btn" type="submit">Enviar</AnimatedBorderButton></form>
          </>}
        </section>
      </section>
    </main>
  )

  const renderAdmin = () => {
    if (!loggedUser?.admin) return <main className="user-page"><div className="empty-user-state"><h2>Acesso restrito</h2><p>Esta área é exclusiva para administradores.</p></div></main>
    const stats = adminData.stats || {}
    const visibleAdminUsers = adminData.users.filter((item) => showBlockedUsers || !item.banido)
    const blockedUsersCount = adminData.users.filter((item) => item.banido).length
    const sections = [['overview', 'Visão geral'], ['payments', 'Pagamentos de planos'], ['listings', 'Anúncios'], ['users', 'Usuários'], ['reports', 'Denúncias'], ['sales', 'Vendas'], ['logs', 'Logs']]
    const listingStatusFilters = [['todos', 'Todos'], ['ativo', 'Ativos'], ['pausado', 'Pausados'], ['pendente_aprovacao', 'Pendentes'], ['vendido', 'Vendidos'], ['removido', 'Removidos']]
    const filteredAdminListings = [...adminData.listings]
      .filter((item) => adminListingFilter === 'todos' || item.status === adminListingFilter)
      .sort((a, b) => (a.status === 'removido' ? 1 : 0) - (b.status === 'removido' ? 1 : 0))
    return <main className="admin-page">
      <div className="admin-heading"><div><span className="eyebrow">Administração</span><h1>Painel de controle</h1><p>Modere anúncios, acompanhe a operação e consulte o histórico de ações.</p></div><AnimatedBorderButton className="ghost-btn" type="button" onClick={loadAdminData}>Atualizar dados</AnimatedBorderButton></div>
      <nav className="admin-tabs">{sections.map(([id, label]) => <AnimatedBorderButton type="button" key={id} onClick={() => setAdminSection(id)} className={adminSection === id ? 'active' : ''}>{label}</AnimatedBorderButton>)}</nav>
      {adminError && <p className="form-message error">{adminError}</p>}
      {adminLoading ? <p className="chat-empty">Carregando dados administrativos...</p> : <>
        {adminSection === 'overview' && <section className="admin-stats">
          {[['Visitas hoje', stats.visitas_hoje], ['Visitantes totais', stats.visitas_total], ['Usuários ativos', stats.usuarios_ativos], ['Anúncios ativos', stats.anuncios_ativos], ['Pendentes', stats.anuncios_pendentes], ['Denúncias pendentes', stats.denuncias_pendentes], ['Vendas do mês', stats.vendas_mes_atual], ['Receita de planos', `R$ ${Number(stats.receita_mes_atual || 0).toLocaleString('pt-BR')}`]].map(([label, value]) => <article key={label}><span>{label}</span><strong>{value ?? 0}</strong></article>)}
        </section>}
        {adminSection === 'payments' && <section className="admin-panel"><h2>Pagamentos de planos pendentes</h2>{!adminData.planPayments.length ? <p>Nenhum pagamento aguardando conferência.</p> : adminData.planPayments.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.plano_nome} · R$ {Number(item.preco_reais).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong><span>{item.usuario_nome} ({item.usuario_email}) · {item.anuncio_titulo ? `anúncio: ${item.anuncio_titulo}` : 'produto será escolhido após a aprovação'}</span><small>Solicitado em {new Date(item.criado_em).toLocaleString('pt-BR')}</small></div><div className="admin-actions"><AnimatedBorderButton className="primary-btn" onClick={() => runAdminAction(`/admin/plan-payments/${item.id}/approve`)}>Aprovar pagamento</AnimatedBorderButton><AnimatedBorderButton className="danger-btn" onClick={() => { const motivo = window.prompt('Motivo da recusa (opcional):'); if (motivo !== null) runAdminAction(`/admin/plan-payments/${item.id}/reject`, 'PUT', { motivo }) }}>Recusar</AnimatedBorderButton></div></div>)}</section>}
        {adminSection === 'listings' && <section className="admin-panel"><h2>Todos os anúncios</h2><nav className="admin-tabs">{listingStatusFilters.map(([id, label]) => <AnimatedBorderButton type="button" key={id} onClick={() => setAdminListingFilter(id)} className={adminListingFilter === id ? 'active' : ''}>{label}</AnimatedBorderButton>)}</nav>{!filteredAdminListings.length ? <p>Nenhum anúncio encontrado.</p> : filteredAdminListings.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.titulo}</strong><span>{item.vendedor_nome} · R$ {Number(item.preco).toLocaleString('pt-BR')} · {item.status}</span></div><div className="admin-actions">{item.status === 'pendente_aprovacao' && <><AnimatedBorderButton className="primary-btn" onClick={() => runAdminAction(`/admin/listings/${item.id}/approve`)}>Aprovar</AnimatedBorderButton><AnimatedBorderButton className="danger-btn" onClick={() => { const motivo = window.prompt('Motivo da rejeição:'); if (motivo !== null) runAdminAction(`/admin/listings/${item.id}/reject`, 'PUT', { motivo }) }}>Rejeitar</AnimatedBorderButton></>}{item.status === 'ativo' && <AnimatedBorderButton className="ghost-btn" onClick={() => runAdminAction(`/admin/listings/${item.id}/status`, 'PUT', { status: 'pausado' })}>Pausar</AnimatedBorderButton>}{item.status === 'pausado' && <AnimatedBorderButton className="primary-btn" onClick={() => runAdminAction(`/admin/listings/${item.id}/status`, 'PUT', { status: 'ativo' })}>Reativar</AnimatedBorderButton>}{!['removido', 'vendido'].includes(item.status) && <AnimatedBorderButton className="danger-btn" onClick={() => { if (window.confirm(`Remover o anúncio “${item.titulo}”?`)) runAdminAction(`/admin/listings/${item.id}/status`, 'PUT', { status: 'removido' }) }}>Remover</AnimatedBorderButton>}</div></div>)}</section>}
        {adminSection === 'users' && <section className="admin-panel"><div className="admin-panel-heading"><h2>Usuários cadastrados</h2>{blockedUsersCount > 0 && <AnimatedBorderButton className="link-button" type="button" onClick={() => setShowBlockedUsers((current) => !current)}>{showBlockedUsers ? 'Ocultar bloqueados' : `Ver bloqueados (${blockedUsersCount})`}</AnimatedBorderButton>}</div>{!visibleAdminUsers.length ? <p>Nenhum usuário ativo encontrado.</p> : visibleAdminUsers.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.nome} {item.admin && <em>Admin</em>}</strong><span>{item.email} · {item.email_verificado ? 'E-mail confirmado' : 'E-mail pendente'}</span></div><div className="admin-actions">{item.banido ? <AnimatedBorderButton className="primary-btn" onClick={() => runAdminAction(`/admin/users/${item.id}/unban`)}>Desbanir</AnimatedBorderButton> : <AnimatedBorderButton className="danger-btn" disabled={item.id === loggedUser.id} onClick={() => { const motivo = window.prompt('Motivo do banimento:'); if (motivo !== null) runAdminAction(`/admin/users/${item.id}/ban`, 'PUT', { motivo }) }}>Banir</AnimatedBorderButton>}</div></div>)}</section>}
        {adminSection === 'reports' && <section className="admin-panel"><h2>Denúncias</h2>{!adminData.reports.length ? <p>Nenhuma denúncia registrada.</p> : adminData.reports.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.motivo}</strong><span>Por {item.reportado_por_nome} · {item.status}</span><small>{item.descricao}</small></div><div className="admin-actions"><AnimatedBorderButton className="ghost-btn" onClick={() => runAdminAction(`/admin/reports/${item.id}`, 'PUT', { status: 'em_analise' })}>Analisar</AnimatedBorderButton><AnimatedBorderButton className="primary-btn" onClick={() => runAdminAction(`/admin/reports/${item.id}`, 'PUT', { status: 'resolvido' })}>Resolver</AnimatedBorderButton></div></div>)}</section>}
        {adminSection === 'sales' && <section className="admin-panel"><h2>Vendas registradas</h2>{!adminData.sales.length ? <p>Nenhuma venda registrada ainda.</p> : adminData.sales.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.anuncio_titulo}</strong><span>{item.vendedor_nome} → {item.comprador_nome || item.comprador_email || 'Comprador não informado'}</span></div><strong>R$ {Number(item.valor_venda).toLocaleString('pt-BR')}</strong></div>)}</section>}
        {adminSection === 'logs' && <section className="admin-panel"><h2>Histórico de ações administrativas</h2>{!adminData.logs.length ? <p>Nenhuma ação registrada ainda.</p> : adminData.logs.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.acao.replaceAll('_', ' ')}</strong><span>{item.admin_nome || 'Sistema'} · {item.entidade} {item.entidade_id || ''}</span></div><small>{new Date(item.criado_em).toLocaleString('pt-BR')}</small></div>)}</section>}
      </>}
    </main>
  }

  const renderCreateListing = () => (
    <main className="listing-page">
      <section className="listing-header">
        <span className="eyebrow">{editingListingId ? 'Editar anúncio' : 'Vender na Rolist'}</span>
        <h1>{editingListingId ? 'Edite seu produto' : 'Anuncie seu produto'}</h1>
        <p>{editingListingId ? 'Altere o que quiser e salve as mudanças no seu anúncio.' : 'Preencha os dados abaixo e veja como seu anúncio aparecerá para os compradores.'}</p>
      </section>

      {listingPublished ? (
        paymentStatus === 'pending' ? (
          <section className="payment-waiting">
            <span className="payment-waiting-icon">⌛</span>
            <span className="eyebrow">Pagamento pendente</span>
            <h2>Aguardando o pagamento do plano {pendingPlan?.name}</h2>
            <p>
              Finalize o pagamento na página do Nubank. Seu anúncio não será publicado nem receberá
              destaque até a confirmação do pagamento.
            </p>
            <div className="payment-countdown" aria-label="Tempo restante para pagamento">
              <strong>{String(Math.floor(remainingPaymentSeconds / 60)).padStart(2, '0')}:{String(remainingPaymentSeconds % 60).padStart(2, '0')}</strong>
              <span>tempo restante para concluir o pagamento</span>
            </div>
            <div className="payment-waiting-product">
              <span>PLANO {pendingPlan?.name?.toUpperCase()} PARA</span>
              <strong>{listingForm.title}</strong>
            </div>
            <div className="payment-actions">
              <AnimatedBorderButton className="primary-btn" type="button" onClick={submitNewListingPlanPayment}>
                Já fiz o pagamento
              </AnimatedBorderButton>
              <AnimatedBorderButton className="listing-no-plan" type="button" onClick={cancelPlanPurchase}>
                Sair sem pagar
              </AnimatedBorderButton>
            </div>
            {paymentError && <p className="form-message error">{paymentError}</p>}
          </section>
        ) : paymentStatus === 'submitted' ? (
          <section className="listing-success">
            <span className="success-mark"><Ic n="check" size={22} only /></span>
            <h2>Comprovante de pagamento informado</h2>
            <p>Seu produto continuará vinculado ao plano escolhido quando o pagamento for confirmado.</p>
            <div className="listing-success-actions">
              <AnimatedBorderButton className="primary-btn" type="button" onClick={() => setPage('my-products')}>Ver meus produtos</AnimatedBorderButton>
            </div>
          </section>
        ) : paymentStatus === 'expired' ? (
          <section className="listing-success payment-expired">
            <span className="payment-waiting-icon"><Ic n="close" size={22} only /></span>
            <h2>Solicitação de pagamento encerrada</h2>
            <p>O pagamento não foi concluído a tempo. Este anúncio não foi publicado e não recebeu nenhum destaque.</p>
            <div className="listing-success-actions">
              <AnimatedBorderButton className="primary-btn" type="button" onClick={() => { setPaymentStatus('idle'); setListingPublished(false) }}>Editar anúncio</AnimatedBorderButton>
              <AnimatedBorderButton className="ghost-btn" type="button" onClick={() => setPage('home')}>Voltar para início</AnimatedBorderButton>
            </div>
          </section>
        ) : listingPlanDeclined ? (
          <section className="listing-success">
            <span className="success-mark"><Ic n="check" size={22} only /></span>
            <h2>Anúncio enviado para publicação</h2>
            <p>Seu anúncio será publicado sem destaque. Você poderá contratar um plano depois, se quiser.</p>
            <div className="listing-success-actions">
              <AnimatedBorderButton className="primary-btn" type="button" onClick={() => setPage('home')}>Voltar para início</AnimatedBorderButton>
              <AnimatedBorderButton className="ghost-btn" type="button" onClick={() => setListingPublished(false)}>Editar anúncio</AnimatedBorderButton>
            </div>
          </section>
        ) : (
          <section ref={listingPlansTimelineRef} className="listing-plan-offer">
            <div className="listing-plan-heading">
              <span className="eyebrow">Destaque opcional</span>
              <h2><VerticalCutReveal text="Quer dar mais visibilidade a este anúncio?" /></h2>
              <TimelineContent as="p" timelineRef={listingPlansTimelineRef} animationNum={0}>Escolha um plano para destacar seu produto nas buscas. O plano será aplicado somente ao anúncio abaixo.</TimelineContent>
            </div>

            <TimelineContent timelineRef={listingPlansTimelineRef} animationNum={1} className="listing-plan-context">
              <span>ANÚNCIO QUE RECEBERÁ O DESTAQUE</span>
              <strong>{listingForm.title}</strong>
              <small>{listingForm.category} · R$ {Number(listingForm.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</small>
            </TimelineContent>

            <TimelineContent as="div" timelineRef={listingPlansTimelineRef} animationNum={2} className="listing-plan-grid pricing-showcase">
              {plans.map((plan, index) => (
                <TimelineContent as="article" timelineRef={listingPlansTimelineRef} animationNum={index + 3} key={plan.name} className={`listing-plan-card pricing-card ${plan.accent} ${plan.accent === 'diamond' ? 'featured-plan' : ''}`}>
                  <div className="pricing-card-topline">
                    <span className="plan-badge">{plan.badge}</span>
                    {plan.accent === 'diamond' && <span className="popular-plan">Mais escolhido</span>}
                  </div>
                  <h3>{plan.name}</h3>
                  <div className="plan-price"><strong>R$ {plan.price}</strong><span>/ {plan.period}</span></div>
                  <p>{plan.description}</p>
                  <span className="pricing-includes">Inclui:</span>
                  <ul className="plan-features pricing-features">
                    {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                  <p className="listing-plan-coverage">Este plano destaca somente <strong>{listingForm.title}</strong>.</p>
                  <AnimatedBorderButton className="primary-btn" type="button" onClick={() => handlePlanSelectionForTest(plan)}>Escolher {plan.name}</AnimatedBorderButton>
                </TimelineContent>
              ))}
            </TimelineContent>

            <AnimatedBorderButton className="listing-no-plan" type="button" onClick={handleNoPlanSelection}>
              Não quero nenhum plano
            </AnimatedBorderButton>
          </section>
        )
      ) : (
        <section className="listing-layout">
          <form className="listing-form" onSubmit={handleListingSubmit}>
            <div className="listing-steps">
              {[
                [1, 'Informações'],
                [2, 'Especificações'],
                [3, 'Fotos e descrição'],
              ].map(([step, label], index, all) => (
                <Fragment key={step}>
                  <div className={`listing-step-pill${listingStep === step ? ' active' : ''}${listingStep > step ? ' done' : ''}`}>
                    <span>{listingStep > step ? <Ic n="check" size={14} only /> : step}</span>
                    {label}
                  </div>
                  {index < all.length - 1 && <div className="listing-step-divider" aria-hidden="true" />}
                </Fragment>
              ))}
            </div>

            {listingStepError && <p className="form-message error" role="alert">{listingStepError}</p>}

            {listingStep === 1 && (
              <>
                <div className="listing-section-title"><span>01</span><h2>Informações principais</h2></div>
                <div className="field">
                  <label htmlFor="listing-title">Nome do produto</label>
                  <input id="listing-title" value={listingForm.title} onChange={(event) => handleListingTitle(event.target.value)} placeholder="Ex: Notebook Gamer RTX 4060" required />
                  <small>A categoria e os campos da próxima etapa são sugeridos automaticamente a partir do nome do produto.</small>
                </div>
                <div className="listing-form-grid listing-classification-grid">
                  <div className="field">
                    <label htmlFor="listing-price">Preço</label>
                    <input id="listing-price" type="number" min="0" step="0.01" value={listingForm.price} onChange={(event) => handleListingField('price', event.target.value)} placeholder="R$ 0,00" required />
                  </div>
                  <div className="field">
                    <label htmlFor="listing-location">Cidade</label>
                    <input id="listing-location" value={listingForm.location} onChange={(event) => handleListingField('location', event.target.value)} onBlur={() => normalizeListingField('location')} placeholder="Ex: São Paulo - SP" required />
                  </div>
                  <div className="field">
                    <label htmlFor="listing-brand">Marca</label>
                    <input id="listing-brand" value={listingForm.brand} onChange={(event) => handleListingField('brand', event.target.value)} onBlur={() => normalizeListingField('brand')} placeholder="Ex.: Intel, Logitech, Kingston" required />
                  </div>
                  <div className="field">
                    <label htmlFor="listing-condition">Condição</label>
                    <select id="listing-condition" value={listingForm.condition} onChange={(event) => handleListingField('condition', event.target.value)}><option>Novo</option><option>Usado</option><option>Semi-novo</option></select>
                  </div>
                  <div className="field">
                    <label htmlFor="listing-category">Categoria</label>
                    <select id="listing-category" value={listingForm.category} onChange={(event) => handleListingCategory(event.target.value)}>
                      {categories.filter((category) => category !== 'Todos').map((category) => <option key={category}>{category}</option>)}
                    </select>
                  </div>
                </div>
                <div className="listing-step-nav">
                  <AnimatedBorderButton className="primary-btn" type="button" onClick={goToNextListingStep}>Próximo</AnimatedBorderButton>
                </div>
              </>
            )}

            {listingStep === 2 && (
              <>
                <div className="listing-section-title"><span>02</span><h2>Especificações do produto</h2></div>
                {getCategoryFields(listingForm.category).length > 0 ? (
                  <section className="listing-specifications">
                    <div className="listing-specifications-heading">
                      <h3>Ficha técnica de {listingForm.category}</h3>
                      <span>Quanto mais completo, mais confiança o comprador terá. Campos com * são os mais importantes.</span>
                    </div>
                    {listingSpecError && <p className="form-message error" role="alert">{listingSpecError}</p>}
                    {groupCategoryFields(getCategoryFields(listingForm.category)).map(({ group, fields }) => (
                      <div className="listing-spec-group" key={group}>
                        <h4>{group}</h4>
                        <div className="listing-specifications-grid">
                          {fields.map(renderSpecField)}
                        </div>
                      </div>
                    ))}
                  </section>
                ) : (
                  <p className="empty-results">Esta categoria não tem campos técnicos adicionais. Pode seguir para a próxima etapa.</p>
                )}
                <div className="listing-step-nav">
                  <AnimatedBorderButton className="ghost-btn" type="button" onClick={goToPreviousListingStep}>Voltar</AnimatedBorderButton>
                  <AnimatedBorderButton className="primary-btn" type="button" onClick={goToNextListingStep}>Próximo</AnimatedBorderButton>
                </div>
              </>
            )}

            {listingStep === 3 && (
              <>
                <div className="listing-section-title"><span>03</span><h2>Fotos e descrição final</h2></div>
                <div className="field listing-description-field">
                  <label htmlFor="listing-description">Descrição</label>
                  <textarea id="listing-description" value={listingForm.description} onChange={(event) => handleListingField('description', event.target.value)} placeholder="Conte os detalhes, estado e diferenciais do produto..." rows="4" required />
                </div>
                <div className="field">
                  <label>Fotos do produto (obrigatório, até 6)</label>
                  <div className="listing-upload-container">
                    <div className="listing-photos-grid">
                      {listingPhotoPreviews.map((preview, idx) => (
                        <div key={preview} className="listing-photo-item">
                          <img src={preview} alt={`Foto ${idx + 1}`} />
                          <div className="listing-photo-order">
                            <AnimatedBorderButton type="button" disabled={idx === 0} onClick={() => handleMovePhoto(idx, -1)} aria-label="Mover foto para a esquerda"><Ic n="prev" size={14} only /></AnimatedBorderButton>
                            <AnimatedBorderButton type="button" disabled={idx === listingPhotoPreviews.length - 1} onClick={() => handleMovePhoto(idx, 1)} aria-label="Mover foto para a direita"><Ic n="next" size={14} only /></AnimatedBorderButton>
                          </div>
                          <AnimatedBorderButton type="button" onClick={() => handleRemovePhoto(idx)} className="listing-photo-remove"><Ic n="close" size={14} only /></AnimatedBorderButton>
                        </div>
                      ))}
                      {listingPhotos.length < 6 && (
                        <>
                          <label className="listing-upload listing-upload-camera">
                            <span><Ic n="camera" size={22} only /></span>
                            <div>
                              <strong>Tirar foto</strong>
                              <small>Usa a câmera do celular</small>
                            </div>
                            <input type="file" accept="image/*" capture="environment" onChange={handleListingPhotos} style={{ display: 'none' }} />
                          </label>
                          <label className="listing-upload">
                            <span><Ic n="images" size={22} only /></span>
                            <div>
                              <strong>Da galeria</strong>
                              <small>Adicione pelo menos 1 foto (máximo 6)</small>
                            </div>
                            <input type="file" accept="image/*" multiple onChange={handleListingPhotos} style={{ display: 'none' }} />
                          </label>
                        </>
                      )}
                    </div>
                  </div>
                  {listingPhotoError && <p className="listing-photo-error" role="alert">{listingPhotoError}</p>}
                </div>
                <div className="listing-step-nav">
                  <AnimatedBorderButton className="ghost-btn" type="button" onClick={goToPreviousListingStep}>Voltar</AnimatedBorderButton>
                  <AnimatedBorderButton className="primary-btn listing-submit" type="submit">{editingListingId ? 'Salvar alterações' : 'Revisar anúncio'}</AnimatedBorderButton>
                </div>
              </>
            )}
          </form>

          <aside className="listing-preview">
            <span className="eyebrow">Prévia do anúncio</span>
            <div className={`listing-preview-image${listingPhotoPreviews.length ? ' has-image' : ''}`}>
              {listingPhotoPreviews.length ? (
                <ImageCarousel images={listingPhotoPreviews} alt="Prévia das fotos do anúncio" />
              ) : (
                <span>Imagem do produto</span>
              )}
            </div>
            <div className="meta-row"><span>{listingForm.category}</span><span>{listingForm.condition}</span></div>
            <h2>{listingForm.title || 'Título do seu produto'}</h2>
            <p>{listingForm.description || 'A descrição do seu produto aparecerá aqui.'}</p>
            <div className="listing-preview-footer"><strong>R$ {listingForm.price ? Number(listingForm.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}</strong><span>{listingForm.location || 'Sua localização'}</span></div>
          </aside>
        </section>
      )}
    </main>
  )

  const renderUserPage = () => {
    const favoriteItems = allProducts.filter((product) => favoriteProducts.includes(product.id))

    if (page === 'favorites') {
      return (
        <main className="user-page">
          <section className="user-page-header">
            <span className="eyebrow">Minha conta</span>
            <h1>Produtos favoritos</h1>
            <p>Os produtos que voce guardou para consultar depois.</p>
          </section>
          {favoriteItems.length ? (
            <div className="saved-products-grid">
              {favoriteItems.map((product) => (
                <article key={product.id} className="product-card">
                  <div className="product-image-wrap">
                    {product.tier ? <span className={`product-badge ${product.tier}`}>{product.badge}</span> : null}
                    <AnimatedBorderButton
                      className="favorite-btn active"
                      type="button"
                      aria-label={`Remover ${product.title} dos favoritos`}
                      onClick={() => handleToggleFavorite(product.id)}
                    ><Ic n="heart" size={17} only fill="currentColor" /></AnimatedBorderButton>
                    <AnimatedBorderButton
                      className="share-btn"
                      type="button"
                      aria-label={`Compartilhar ${product.title} no WhatsApp`}
                      title="Compartilhar no WhatsApp"
                      onClick={() => shareProduct(product)}
                    >
                      <MessageCircle size={18} aria-hidden="true" />
                    </AnimatedBorderButton>
                    <ImageCarousel images={product.images?.length ? product.images : [product.image]} alt={product.title} />
                  </div>
                  <div className="product-body">
                    <div className="meta-row"><span>{product.category}</span><span>{product.condition}</span></div>
                    <h3>{product.title}</h3>
                    <div className="location-row"><span>{product.location}</span></div>
                    <div className="price-row"><strong>R$ {product.price.toLocaleString('pt-BR')}</strong><AnimatedBorderButton type="button" onClick={() => openProductDetail(product)}>Ver detalhes</AnimatedBorderButton></div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="empty-user-state"><h2>Nenhum favorito ainda</h2><p>Volte ao inicio e toque no coracao de um produto para salva-lo.</p><AnimatedBorderButton className="primary-btn" type="button" onClick={() => setPage('home')}>Explorar produtos</AnimatedBorderButton></div>}
        </main>
      )
    }

    if (page === 'my-products') {
      const statusFilters = [
        { id: 'todos', label: 'Todos' },
        { id: 'ativo', label: 'Ativos' },
        { id: 'vendido', label: 'Vendidos' },
        { id: 'pausado', label: 'Pausados' },
        { id: 'removido', label: 'Excluídos' },
      ]
      const selectedStatus = myProductsStatusFilter
      const ownProducts = myListings.filter((product) => {
        const term = myProductsSearch.trim().toLocaleLowerCase('pt-BR')
        const matchesStatus = selectedStatus === 'todos' || product.status === selectedStatus
        return matchesStatus && (!term || `${product.title} ${product.category} ${product.status}`.toLocaleLowerCase('pt-BR').includes(term))
      })
      return (
        <main className="user-page">
          <section className="user-page-header">
            <span className="eyebrow">Vender</span>
            <h1>Meus produtos</h1>
            <p>Todos os anúncios vinculados à sua conta.</p>
          </section>
          {myListings.length ? (
            <>
            <div className="my-products-toolbar">
              <div className="my-products-search"><input type="search" value={myProductsSearch} onChange={(event) => setMyProductsSearch(event.target.value)} placeholder="Buscar nos meus produtos..." /><span>{ownProducts.length} anúncio{ownProducts.length === 1 ? '' : 's'}</span></div>
              <div className="listing-status-filters" role="tablist" aria-label="Filtrar anúncios por status">
                {statusFilters.map((filter) => <button key={filter.id} type="button" className={selectedStatus === filter.id ? 'active' : ''} onClick={() => setMyProductsStatusFilter(filter.id)}>{filter.label}<span>{myListings.filter((item) => filter.id === 'todos' || item.status === filter.id).length}</span></button>)}
              </div>
            </div>
            <div className="saved-products-grid">
              {ownProducts.map((product) => (
                <article key={product.id} className="product-card">
                  <div className="product-image-wrap">
                    <AnimatedBorderButton
                      className="share-btn"
                      type="button"
                      aria-label={`Compartilhar ${product.title} no WhatsApp`}
                      title="Compartilhar no WhatsApp"
                      onClick={() => shareProduct(product)}
                    >
                      <MessageCircle size={18} aria-hidden="true" />
                    </AnimatedBorderButton>
                    <ImageCarousel images={product.images?.length ? product.images : [product.image]} alt={product.title} />
                  </div>
                  <div className="product-body">
                    <div className="meta-row"><span>{product.category}</span><span>{product.status}</span></div>
                    <h3>{product.title}</h3>
                    <div className="location-row"><span><Ic n="pin" />{product.location}</span></div>
                    <div className="price-row">
                      <div className="listing-price">
                        {product.previousPrice && product.previousPrice !== product.price && <span>De R$ {product.previousPrice.toLocaleString('pt-BR')} para</span>}
                        <strong>R$ {product.price.toLocaleString('pt-BR')}</strong>
                      </div>
                      <AnimatedBorderButton type="button" onClick={() => handleEditListing(product)}>Editar</AnimatedBorderButton>
                    </div>
                    {product.status === 'ativo' && <AnimatedBorderButton className="sell-from-card" type="button" onClick={() => openSaleFromMyProducts(product)}><Ic n="check" />Confirmar venda</AnimatedBorderButton>}
                    {product.status === 'ativo' && <AnimatedBorderButton className="listing-status-action" type="button" onClick={() => updateMyListingStatus(product, 'pausado')}><Ic n="pause" />Pausar anúncio</AnimatedBorderButton>}
                    {product.status === 'pausado' && <AnimatedBorderButton className="listing-status-action reactivate" type="button" onClick={() => updateMyListingStatus(product, 'ativo')}><Ic n="play" />Reativar anúncio</AnimatedBorderButton>}
                    {product.status === 'removido' && <AnimatedBorderButton className="listing-status-action reactivate" type="button" onClick={() => updateMyListingStatus(product, 'ativo')}><Ic n="redo" />Reativar anúncio</AnimatedBorderButton>}
                    {!['vendido', 'removido'].includes(product.status) && <AnimatedBorderButton className="listing-status-action delete-listing" type="button" onClick={() => removeMyListing(product)}><Ic n="trash" />Excluir anúncio</AnimatedBorderButton>}
                    {product.status === 'vendido' && <p className="listing-status-final"><Ic n="check" />Venda concluída</p>}
                    {product.status === 'vendido' && (
                      <AnimatedBorderButton className="listing-status-action reactivate" type="button" disabled={resellingProductId === product.id} onClick={() => handleResellListing(product)}>
                        {resellingProductId === product.id ? 'Revendendo...' : <><Ic n="redo" />Revender produto</>}
                      </AnimatedBorderButton>
                    )}
                  </div>
                </article>
              ))}
              {!ownProducts.length && <p className="empty-results">Nenhum produto encontrado nesta busca.</p>}
            </div>
            </>
          ) : (
            <div className="empty-user-state">
              <h2>Nenhum produto anunciado</h2>
              <p>Publique seu primeiro produto para ele aparecer aqui.</p>
              <AnimatedBorderButton className="primary-btn" type="button" onClick={openListingForm}>Anunciar produto</AnimatedBorderButton>
            </div>
          )}
        </main>
      )
    }

    if (page === 'purchases' || page === 'sales-history') {
      const isSalesPage = page === 'sales-history'
      const historyItems = salesHistory.filter((item) => item.meu_papel === (isSalesPage ? 'vendedor' : 'comprador'))
      return (
        <main className="user-page">
          <section className="user-page-header">
            <span className="eyebrow">{isSalesPage ? 'Vender' : 'Comprar'}</span>
            <h1>{isSalesPage ? 'Minhas vendas' : 'Minhas compras'}</h1>
            <p>{isSalesPage ? 'Vendas que você registrou no marketplace.' : 'Produtos comprados com sua conta no marketplace.'}</p>
          </section>
          {historyItems.length ? <section className="transaction-list">
            {historyItems.map((item) => <article className="transaction-card" key={item.id}>
              {item.foto_principal && <img src={item.foto_principal} alt={item.anuncio_titulo} />}
              <div><span>{new Date(item.data_venda).toLocaleDateString('pt-BR')}</span><h2>{item.anuncio_titulo}</h2><p>{isSalesPage ? `Comprador: ${item.comprador_nome || item.comprador_email}` : `Vendido por ${item.vendedor_nome}`}</p></div>
              <strong>R$ {Number(item.valor_venda).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </article>)}
          </section> : <div className="empty-user-state"><h2>{isSalesPage ? 'Nenhuma venda registrada' : 'Nenhuma compra registrada'}</h2><p>{isSalesPage ? 'Quando marcar um anúncio como vendido, ele aparecerá aqui.' : 'Quando uma compra for registrada para seu e-mail, ela aparecerá aqui.'}</p><AnimatedBorderButton className="primary-btn" type="button" onClick={() => setPage(isSalesPage ? 'my-products' : 'home')}>{isSalesPage ? 'Ver meus produtos' : 'Explorar produtos'}</AnimatedBorderButton></div>}
        </main>
      )
    }

    if (page === 'profile') {
      return <main className="user-page"><section className="user-page-header"><span className="eyebrow">Minha conta</span><h1>Meu perfil</h1><p>Atualize seus dados de contato e sua senha.</p></section>
        <form className="profile-form" onSubmit={saveProfile}>
          <div className="field"><label htmlFor="profile-name">Nome exibido</label><input id="profile-name" value={profileForm.name} onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))} required /></div>
          <div className="field"><label>E-mail</label><input value={loggedUser?.email || ''} disabled /></div>
          <div className="profile-form-grid"><div className="field"><label htmlFor="profile-phone">Telefone</label><input id="profile-phone" value={profileForm.phone} onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))} placeholder="(44) 99999-9999" /></div><div className="field"><label htmlFor="profile-city">Cidade</label><input id="profile-city" value={profileForm.city} onChange={(event) => setProfileForm((current) => ({ ...current, city: event.target.value }))} placeholder="Campo Mourão - PR" /></div></div>
          <section className="profile-password"><h2>Alterar senha <small>(opcional)</small></h2><div className="profile-form-grid"><div className="field"><label htmlFor="profile-current-password">Senha atual</label><input id="profile-current-password" type="password" value={profileForm.currentPassword} onChange={(event) => setProfileForm((current) => ({ ...current, currentPassword: event.target.value }))} /></div><div className="field"><label htmlFor="profile-new-password">Nova senha</label><input id="profile-new-password" type="password" minLength="8" value={profileForm.newPassword} onChange={(event) => setProfileForm((current) => ({ ...current, newPassword: event.target.value }))} /></div></div></section>
          {profileStatus && <p className={`form-message ${profileStatus === 'Perfil atualizado com sucesso.' ? 'success' : 'error'}`}>{profileStatus}</p>}
          <AnimatedBorderButton className="primary-btn" type="submit">Salvar alterações</AnimatedBorderButton>
        </form></main>
    }

    const pageContent = {
      settings: ['Configuracoes', 'Preferencias da sua conta e notificacoes.', ['Notificacoes de novos produtos', 'Ativadas', 'Privacidade do perfil', 'Visivel para compradores']],
      'my-products': ['Meus produtos', 'Gerencie os produtos que voce colocou a venda.', ['Nenhum produto anunciado', 'Comece anunciando um produto para ele aparecer aqui.']],
      help: ['Central de ajuda', 'Tire suas duvidas sobre anuncios, compras e sua conta.', []],
    }
    const [title, description, rows] = pageContent[page]

    return (
      <main className="user-page">
        <section className="user-page-header">
          <span className="eyebrow">Rolist</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </section>
        {page === 'help' ? (
          <>
            <form className="help-chat" onSubmit={handleHelpQuestion}>
              <label htmlFor="help-question">Como podemos ajudar?</label>
              <div className="help-chat-input">
                <input id="help-question" value={helpQuestion} onChange={(event) => setHelpQuestion(event.target.value)} placeholder="Digite sua duvida..." />
                <AnimatedBorderButton className="primary-btn" type="submit" disabled={helpLoading}>{helpLoading ? 'Pensando...' : 'Perguntar'}</AnimatedBorderButton>
              </div>
              <div className="chat-thread" aria-live="polite">
                {!helpMessages.length && <p className="chat-empty">Envie sua primeira pergunta para iniciar a conversa.</p>}
                {helpMessages.map((message, index) => (
                  <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                    <span className="chat-message-author">{message.role === 'user' ? 'Voce' : 'Rolist IA'}</span>
                    <p>{message.text}</p>
                  </div>
                ))}
                {helpLoading && <div className="chat-message assistant"><span className="chat-message-author">Rolist IA</span><p className="chat-typing">Digitando...</p></div>}
              </div>
            </form>
            <div className="support-box">
              <div><span className="eyebrow">Suporte humano</span><h2>Precisa de uma ajuda mais especifica?</h2><p>Fale diretamente com nossa equipe pelo WhatsApp.</p></div>
              <a className="support-button" href={`https://wa.me/${import.meta.env.VITE_SUPPORT_WHATSAPP || '5511999999999'}?text=Ola%2C%20preciso%20de%20ajuda%20no%20Rolist%20Marketplace`} target="_blank" rel="noreferrer">Contatar suporte</a>
            </div>
          </>
        ) : (
          <section className="user-panel">
            {rows.map((row, index) => (
              <div className="user-panel-row" key={`${row}-${index}`}>
                <span>{row}</span>
                {index % 2 === 1 && <strong>{row}</strong>}
              </div>
            ))}
          </section>
        )}
      </main>
    )
  }

  const renderPaymentPage = () => {
    if (!pendingPlan && paymentStatus !== 'submitted') {
      return (
        <main className="listing-page">
          <section className="payment-waiting payment-expired">
            <span className="payment-waiting-icon"><Ic n="close" size={22} only /></span>
            <h2>Solicitação de pagamento encerrada</h2>
            <p>Você pode voltar aos planos quando quiser.</p>
            <AnimatedBorderButton className="primary-btn" type="button" onClick={() => { setPaymentStatus('idle'); setPage('plans') }}>Ver planos</AnimatedBorderButton>
          </section>
        </main>
      )
    }

    if (paymentStatus === 'submitted') {
      return (
        <main className="listing-page">
          <section className="payment-waiting">
            <span className="success-mark"><Ic n="check" size={22} only /></span>
            <h2>Seu pagamento está sendo analisado</h2>
            <p>Vamos conferir o recebimento no Nubank. Quando for aprovado, você receberá uma notificação para escolher o produto que receberá o destaque.</p>
            <AnimatedBorderButton className="primary-btn" type="button" onClick={() => setPage('home')}>Voltar para início</AnimatedBorderButton>
          </section>
        </main>
      )
    }

    return (
      <main className="listing-page">
        <section className="payment-waiting">
          <span className="payment-waiting-icon">⌛</span>
          <span className="eyebrow">Pagamento pendente</span>
          <h2>Finalize o pagamento do plano {pendingPlan?.name}</h2>
          <p>O Nubank foi aberto em outra aba. Você pode fechar esta solicitação se mudar de ideia.</p>
          <div className="payment-countdown" aria-label="Tempo restante para pagamento">
            <strong>{String(Math.floor(remainingPaymentSeconds / 60)).padStart(2, '0')}:{String(remainingPaymentSeconds % 60).padStart(2, '0')}</strong>
            <span>tempo restante para concluir o pagamento</span>
          </div>
          <div className="payment-actions">
            <AnimatedBorderButton className="primary-btn" type="button" onClick={() => window.open(pendingPlan.paymentUrl, '_blank', 'noopener,noreferrer')}>Abrir Nubank novamente</AnimatedBorderButton>
            <AnimatedBorderButton className="ghost-btn" type="button" onClick={() => submitPlanPaymentRequest()}>Já fiz o pagamento</AnimatedBorderButton>
            <AnimatedBorderButton className="listing-no-plan" type="button" onClick={cancelPlanPurchase}>Sair sem pagar</AnimatedBorderButton>
          </div>
          {paymentError && <p className="form-message error">{paymentError}</p>}
        </section>
      </main>
    )
  }

  const renderPlansPage = () => {
      // Se tem pagamento pendente, redireciona pra tela de pagamento
      if (paymentStatus === 'pending' && pendingPlan) {
        return renderPaymentPage()
      }
      return (
      <main ref={plansTimelineRef} className="plans-page">
      <section className="plans-hero">
        <div className="plans-copy">
          <span className="eyebrow">Planos premium</span>
          <h1><VerticalCutReveal text="Potencialize seus anúncios e venda mais rápido." /></h1>
          <TimelineContent as="p" timelineRef={plansTimelineRef} animationNum={0}>
            O site funciona como meio de anúncio. O vendedor compra o plano e o cliente final
            negocia diretamente com ele. Não há cobrança na venda do produto em si.
          </TimelineContent>
          <TimelineContent timelineRef={plansTimelineRef} animationNum={1} className="plans-trust-row"><span><Ic n="check" />Sem comissão sobre a venda</span><span><Ic n="check" />Destaque aplicado em 1 anúncio</span><span><Ic n="check" />Pagamento seguro</span></TimelineContent>
        </div>

      </section>

      <TimelineContent as="section" timelineRef={plansTimelineRef} animationNum={2} className="plans-grid plans-page-grid pricing-showcase">
        {plans.map((plan, index) => (
          <TimelineContent as="article" timelineRef={plansTimelineRef} animationNum={index + 3} key={plan.name} className={`plan-card pricing-card ${plan.accent} ${plan.accent === 'diamond' ? 'featured-plan' : ''}`}>
            <div className="pricing-card-topline">
              <span className="plan-badge">{plan.badge}</span>
              {plan.accent === 'diamond' && <span className="popular-plan">Mais escolhido</span>}
            </div>
            <h3>{plan.name}</h3>
            <div className="plan-price">
              <strong>R$ {plan.price}</strong>
              <span>/ {plan.period}</span>
            </div>
            <p>{plan.description}</p>

            <span className="pricing-includes">Tudo que você precisa:</span>
            <ul className="plan-features">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <AnimatedBorderButton className="primary-btn" type="button" onClick={() => startPlanPurchase(plan)}>Comprar plano</AnimatedBorderButton>
          </TimelineContent>
        ))}
      </TimelineContent>

      <section className="plans-info">
        <div className="info-box">
          <h3>Um plano, um produto</h3>
          <p>
            Cada compra deixa em destaque somente 1 produto, escolhido por você depois que o
            pagamento for concluído.
          </p>
        </div>
        <div className="info-box">
          <h3>Prioridade</h3>
          <p>
            Anúncios Diamond aparecem antes dos Gold, garantindo maior visibilidade e alcance em
            comparação com os demais anúncios.
          </p>
        </div>
      </section>
    </main>
  )
}

  const renderStoredPlans = () => {
    const eligibleListings = myListings.filter((listing) => !['vendido', 'removido'].includes(listing.status))
    return (
      <main className="user-page">
        <section className="user-page-header">
          <span className="eyebrow">Meus planos</span>
          <h1>Planos armazenados</h1>
          <p>Planos com pagamento aprovado aguardando você escolher o anúncio que receberá o destaque.</p>
        </section>
        {!approvedPlanPayments.length ? (
          <div className="empty-user-state">
            <h2>Nenhum plano armazenado</h2>
            <p>Quando você comprar um plano, ele aparece aqui após a aprovação do pagamento.</p>
            <AnimatedBorderButton className="primary-btn" type="button" onClick={() => { setPage('plans'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Ver planos</AnimatedBorderButton>
          </div>
        ) : (
          <section className="payment-waiting payment-listing-selection">
            {approvedPlanPayments.map((payment) => {
              const approvalDate = payment.analisado_em || payment.criado_em
              return <div key={payment.id} className="payment-listing-options">
                <strong>Plano {payment.plano_nome}</strong>
                {approvalDate && <small>Aprovado em {new Date(approvalDate).toLocaleString('pt-BR')}</small>}
                {eligibleListings.length > 0 ? eligibleListings.map((listing) => <AnimatedBorderButton key={listing.id} type="button" className="payment-listing-option" onClick={() => applyApprovedPlanToListing(payment.id, listing)}><strong>{listing.title}</strong><span>{listing.category} · R$ {listing.price.toLocaleString('pt-BR')}</span></AnimatedBorderButton>) : <div className="payment-empty-state"><p>Você ainda não tem anúncios disponíveis para receber o destaque.</p><AnimatedBorderButton type="button" className="primary-btn" onClick={openListingForm}>＋ Anunciar produto</AnimatedBorderButton></div>}
              </div>
            })}
            {paymentError && <p className={`form-message ${paymentError.startsWith('Plano aplicado') ? 'success' : 'error'}`}>{paymentError}</p>}
          </section>
        )}
      </main>
    )
  }

  const renderPolicyPage = (policy) => {
    const pages = {
      usage: {
        eyebrow: 'Transparência',
        title: 'Política de uso',
        intro: 'Regras para manter a comunidade Rolist segura, clara e útil para compradores e vendedores.',
        sections: [
          ['Como o Rolist funciona', 'O Rolist é uma plataforma de anúncios que aproxima compradores e vendedores de hardware. A negociação, o pagamento, a entrega e a retirada são combinados diretamente entre as partes.'],
          ['Responsabilidades de quem anuncia', 'O vendedor deve informar corretamente o estado do produto, fotos reais, especificações, preço e eventuais defeitos. É proibido publicar itens ilegais, falsificados, roubados ou anúncios enganosos.'],
          ['Responsabilidades de quem compra', 'Antes de pagar, confirme a identidade do vendedor, as condições do produto, a forma de entrega e a existência de nota fiscal ou garantia. Prefira locais seguros para encontros presenciais.'],
          ['Moderação', 'Podemos ocultar ou remover anúncios e contas que descumpram estas regras, apresentem risco à comunidade ou violem a legislação aplicável.'],
        ],
      },
      warranty: {
        eyebrow: 'Compra consciente',
        title: 'Política de garantia',
        intro: 'A garantia deve ser informada de forma clara no anúncio e combinada diretamente entre vendedor e comprador.',
        sections: [
          ['Garantia do produto', 'O vendedor deve indicar se há garantia de fábrica, garantia própria, nota fiscal e o prazo correspondente. Quando houver garantia contratual, suas condições devem ser entregues por escrito ao comprador.'],
          ['Responsabilidade do anúncio', 'O Rolist não vende os produtos anunciados e não substitui a garantia do fabricante ou do vendedor. Cada anunciante é responsável pelas informações e condições que oferece.'],
          ['Antes de concluir', 'Peça número de série quando aplicável, teste o produto e guarde comprovantes da conversa, do pagamento e da entrega. Em itens usados, registre claramente o estado e os defeitos conhecidos.'],
        ],
      },
      returns: {
        eyebrow: 'Compra consciente',
        title: 'Política de devolução',
        intro: 'O processo de devolução é combinado diretamente entre comprador e vendedor, respeitando os direitos previstos em lei.',
        sections: [
          ['Compras à distância', 'Em relações de consumo, compras feitas fora do estabelecimento comercial podem ter direito de arrependimento em até 7 dias a partir da assinatura ou do recebimento, conforme o art. 49 do Código de Defesa do Consumidor.'],
          ['Defeitos ou divergências', 'Se o produto entregue for diferente do anunciado ou apresentar defeito não informado, comunique o vendedor por escrito, reúna provas e busque uma solução antes de escalar a reclamação.'],
          ['Como solicitar', 'Informe o vendedor com objetividade, apresente fotos ou vídeos quando necessário e combine devolução, frete e reembolso por escrito. O Rolist não retém o pagamento nem realiza a logística da transação.'],
        ],
      },
      cookies: {
        eyebrow: 'Privacidade',
        title: 'Política de Cookies',
        intro: 'Explicamos quais cookies e dados de armazenamento local usamos, para que servem e como você pode gerenciá-los, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
        sections: [
          ['O que usamos', 'Cookie de sessão (rolist_session): mantém você logado por até 30 minutos. Armazenamento local do navegador: guarda seu tema (claro/escuro), favoritos e um identificador anônimo de visita para contagem de acessos. Também registramos seu consentimento a esta política.'],
          ['Finalidade e base legal', 'Usamos esses dados para executar o serviço (manter sua sessão e preferências) e para métricas agregadas de uso, com base na execução de contrato e no legítimo interesse, conforme a LGPD.'],
          ['O que não fazemos', 'Não usamos cookies de publicidade de terceiros, não rastreamos sua navegação fora do Rolist e não vendemos seus dados pessoais.'],
          ['Como gerenciar', 'Você pode limpar cookies e dados do site nas configurações do navegador a qualquer momento — isso encerra sua sessão e apaga preferências salvas. Para dúvidas sobre seus dados, fale conosco pelo menu Ajuda.'],
        ],
      },
    }
    const content = pages[policy]
    return (
      <main className="policy-page">
        <section className="policy-header">
          <span className="eyebrow">{content.eyebrow}</span>
          <h1>{content.title}</h1>
          <p>{content.intro}</p>
        </section>
        <div className="policy-content">
          {content.sections.map(([heading, text]) => <section key={heading}><h2>{heading}</h2><p>{text}</p></section>)}
          {policy === 'returns' && <p className="policy-note">Esta página resume regras gerais e não substitui orientação jurídica. Para relações de consumo, consulte o <a href="https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm" target="_blank" rel="noreferrer">Código de Defesa do Consumidor</a>.</p>}
          {policy === 'cookies' && <p className="policy-note">Esta página resume práticas gerais e não substitui orientação jurídica. Para saber mais sobre seus direitos, consulte a <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" target="_blank" rel="noreferrer">Lei Geral de Proteção de Dados</a>.</p>}
        </div>
      </main>
    )
  }

  const renderAuthPage = () => (
    <main className="auth-page">
      <Hero>
        <div className="auth-panel auth-panel-expanded">
          <div className="auth-header">
            <span className="eyebrow">Acesso ao marketplace</span>
            <h2>{authMode === 'login' ? 'Entre na sua conta' : 'Crie a sua conta'}</h2>
            <p>
              {authMode === 'login'
                ? 'Acesse seu perfil e continue negociando com segurança.'
                : 'Cadastre-se com dados completos para vender e comprar com confiança.'}
            </p>
          </div>

          <div className="auth-toggle">
            <AnimatedBorderButton
              type="button"
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => setAuthMode('login')}
            >
              Entrar
            </AnimatedBorderButton>
            <AnimatedBorderButton
              type="button"
              className={authMode === 'register' ? 'active' : ''}
              onClick={() => setAuthMode('register')}
            >
              Cadastrar
            </AnimatedBorderButton>
          </div>

          <div className="oauth-divider" aria-hidden="true"><span />ou<span /></div>
          <AnimatedBorderButton className="google-auth-btn" type="button" onClick={handleGoogleLogin}>
            <span className="google-g" aria-hidden="true">G</span>
            Continuar com Google
          </AnimatedBorderButton>

          <form onSubmit={authMode === 'login' ? handleLoginSubmit : handleRegisterSubmit}>
            {authMode === 'register' && (
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="name">Nome completo</label>
                  <input
                    id="name"
                    type="text"
                    value={authForm.name}
                    onChange={(event) => handleAuthField('name', event.target.value)}
                    placeholder="Seu nome completo"
                  />
                </div>

                <div className="field">
                  <label htmlFor="phone">Telefone</label>
                  <input
                    id="phone"
                    type="tel"
                    value={authForm.phone}
                    onChange={(event) => handleAuthField('phone', event.target.value)}
                    placeholder="(11) 99999-9999"
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                value={authForm.email}
                onChange={(event) => handleAuthField('email', event.target.value)}
                placeholder="seu@email.com"
              />
            </div>

            {authMode === 'register' && (
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="city">Cidade</label>
                  <input
                    id="city"
                    type="text"
                    value={authForm.city}
                    onChange={(event) => handleAuthField('city', event.target.value)}
                    placeholder="Ex: São Paulo"
                  />
                </div>

                <div className="field">
                  <label htmlFor="cpf">CPF</label>
                  <input
                    id="cpf"
                    type="text"
                    value={authForm.cpf}
                    onChange={(event) => handleAuthField('cpf', event.target.value)}
                    placeholder="000.000.000-00"
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                value={authForm.password}
                onChange={(event) => handleAuthField('password', event.target.value)}
                placeholder="Crie uma senha segura"
              />
            </div>

            {authMode === 'register' && (
              <>
                <div className="password-meter" aria-live="polite">
                  <div className={`meter ${passwordStrength.tone}`} style={{ width: `${(passwordStrength.score / 4) * 100}%` }} />
                </div>
                <small className={`password-label ${passwordStrength.tone}`}>
                  Segurança da senha: {passwordStrength.label}
                </small>

                <div className="field">
                  <label htmlFor="confirmPassword">Confirmar senha</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={authForm.confirmPassword}
                    onChange={(event) => handleAuthField('confirmPassword', event.target.value)}
                    placeholder="Repita a senha"
                  />
                </div>
              </>
            )}

            <div className="auth-row">
              {authMode === 'login' ? (
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={authForm.rememberMe}
                    onChange={(event) => handleAuthField('rememberMe', event.target.checked)}
                  />
                  <span>Lembrar-me</span>
                </label>
              ) : (
                <span className="helper-text">Dados pessoais e de contato obrigatórios.</span>
              )}

              <AnimatedBorderButton type="button" className="text-link" onClick={handleResetPassword}>
                Esqueci minha senha
              </AnimatedBorderButton>
            </div>

            {authError && <p className="form-message error">{authError}</p>}
            {authSuccess && <p className="form-message success">{authSuccess}</p>}

            <AnimatedBorderButton type="submit" className="submit-btn">
              {authMode === 'login' ? 'Entrar' : 'Criar conta'}
            </AnimatedBorderButton>
          </form>
        </div>
      </Hero>
    </main>
  )

  if (showWelcome) {
    return <WelcomeScreen onEnter={() => {
      window.sessionStorage.setItem(WELCOME_SESSION_KEY, 'true')
      setShowWelcome(false)
    }} />
  }

  return (
    <div className="marketplace-shell">
      {toasts.length > 0 && (
        <div className="toast-stack" role="alert" aria-live="assertive">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast ${toast.type}`}>
              <span className="toast-icon" aria-hidden="true">{toast.type === 'success' ? <Ic n="check" size={15} only /> : <Ic n="warn" size={15} only />}</span>
              <span className="toast-text">{toast.message}</span>
              <button type="button" className="toast-close" aria-label="Fechar aviso" onClick={() => dismissToast(toast.id)}><Ic n="close" size={14} only /></button>
            </div>
          ))}
        </div>
      )}
      <header className="topbar">
        <div className="brand-wrap">
          <AnimatedBorderButton
            type="button"
            className="brand-mark"
            aria-label="Voltar para a tela inicial"
            onClick={() => {
              setPage('home')
              setProfileMenuOpen(false)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <img src="/rolist-logo.png" alt="Rolist — Tecnologia em movimento" />
          </AnimatedBorderButton>
        </div>

        <nav className="topnav">
          <AnimatedBorderButton className={page === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => { setPage('home'); setProfileMenuOpen(false) }}>
            Início
          </AnimatedBorderButton>
          <AnimatedBorderButton className={page === 'plans' ? 'nav-link active' : 'nav-link'} onClick={() => { setPage('plans'); setProfileMenuOpen(false) }}>
            Planos
          </AnimatedBorderButton>
        </nav>

        <div className="top-actions">
          <AnimatedBorderButton
            className="theme-toggle"
            type="button"
            onClick={() => setDarkMode((current) => !current)}
            aria-label={darkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
            title={darkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {darkMode ? <Ic n="sun" size={18} only /> : <Ic n="moon" size={18} only />}
          </AnimatedBorderButton>
          {loggedUser ? (
                      <div ref={profileMenuRef} className="profile-menu-wrap">
                        <AnimatedBorderButton className="chat-header-button" type="button" aria-label="Abrir conversas" onClick={() => { setPage('conversations'); setProfileMenuOpen(false) }}>
                          <Ic n="chat" size={19} only />
                          {conversations.reduce((total, conversation) => total + Number(conversation.nao_lidas || 0), 0) > 0 && <span>{conversations.reduce((total, conversation) => total + Number(conversation.nao_lidas || 0), 0)}</span>}
                        </AnimatedBorderButton>
                        {loggedUser.admin && adminNotifications.length > 0 && (
                          <AnimatedBorderButton className="chat-header-button" type="button" aria-label="Solicitações de plano pendentes" onClick={openAdminNotifications}>
                            <Ic n="bell" size={19} only />
                            <span>{adminNotifications.length}</span>
                          </AnimatedBorderButton>
                        )}
                        {!loggedUser.admin && approvedPlanPayments.length > 0 && (
                          <AnimatedBorderButton className="chat-header-button" type="button" aria-label="Planos armazenados" onClick={() => { setPage('stored-plans'); setProfileMenuOpen(false) }}>
                            <Ic n="bell" size={19} only />
                            <span>{approvedPlanPayments.length}</span>
                          </AnimatedBorderButton>
                        )}
                        <AnimatedBorderButton
                          className="profile-trigger"
                          type="button"
                          aria-expanded={profileMenuOpen}
                          onClick={() => setProfileMenuOpen((current) => !current)}
                        >
                <span className="profile-avatar">{loggedUser.name.charAt(0).toUpperCase()}</span>
                <span className="profile-name">{loggedUser.name}</span>
                <span className="profile-chevron">⌄</span>
              </AnimatedBorderButton>
              {profileMenuOpen && (
                <div className="profile-menu">
                  <div className="profile-menu-heading">
                    <strong>{loggedUser.name}</strong>
                    <span>{loggedUser.email}</span>
                  </div>
                  <div className="profile-menu-section">
                    <span className="profile-menu-label">Minha conta</span>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('profile')}><Ic n="user" />Meu perfil</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('favorites')}><Ic n="heart" />Favoritos</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('settings')}><Ic n="settings" />Configurações</AnimatedBorderButton>
                  </div>
                  <div className="profile-menu-section">
                    <span className="profile-menu-label">Comprar</span>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('purchases')}><Ic n="bag" />Minhas compras</AnimatedBorderButton>
                  </div>
                  <div className="profile-menu-section">
                    <span className="profile-menu-label">Vender</span>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('my-products')}><Ic n="package" />Meus produtos</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('sales-history')}><Ic n="receipt" />Minhas vendas</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('stored-plans')}><Ic n="wallet" />Planos armazenados{approvedPlanPayments.length > 0 && <span className="admin-notification-badge">{approvedPlanPayments.length}</span>}</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={openListingForm}>＋ Anunciar produto</AnimatedBorderButton>
                  </div>
                  {loggedUser.admin && <div className="profile-menu-section">
                                      <span className="profile-menu-label">Administração</span>
                                      <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('admin')}>
                                        <Ic n="dashboard" />Painel administrativo
                                        {adminNotifications.length > 0 && <span className="admin-notification-badge">{adminNotifications.length}</span>}
                                      </AnimatedBorderButton>
                                    </div>}
                  <div className="profile-menu-section">
                    <span className="profile-menu-label">Suporte</span>
                    <AnimatedBorderButton type="button" onClick={() => handleProfileMenuAction('help')}>? Ajuda</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => { setPage('usage'); setProfileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Política de uso</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => { setPage('warranty'); setProfileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Garantia</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => { setPage('returns'); setProfileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Devolução</AnimatedBorderButton>
                    <AnimatedBorderButton type="button" onClick={() => { setPage('cookies'); setProfileMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Cookies</AnimatedBorderButton>
                  </div>
                  <AnimatedBorderButton type="button" className="profile-logout" onClick={() => setLogoutDialogOpen(true)}>
                    Sair da conta
                  </AnimatedBorderButton>
                </div>
              )}
            </div>
          ) : (
            <AnimatedBorderButton className="ghost-btn" onClick={() => { setPage('auth'); setAuthMode('login') }}>
              Entrar
            </AnimatedBorderButton>
          )}
          <AnimatedBorderButton className="primary-btn" onClick={openListingForm}>
            Anunciar
          </AnimatedBorderButton>
        </div>
      </header>
      <LogoutConfirmationDialog
        open={logoutDialogOpen}
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={() => {
          clearSessionCookie()
          setLoggedUser(null)
          setLogoutDialogOpen(false)
          setProfileMenuOpen(false)
        }}
      />

      {page !== 'home' && (
        <div className="page-back-bar">
          <button type="button" className="page-back-button" onClick={goBack} aria-label="Voltar para a tela anterior">
            <Ic n="back" />Voltar
          </button>
        </div>
      )}

      {page === 'plans'
        ? renderPlansPage()
        : page === 'payment'
          ? renderPaymentPage()
        : page === 'auth'
          ? renderAuthPage()
          : page === 'product-detail'
            ? renderProductDetail()
            : page === 'conversations'
              ? renderConversations()
              : page === 'admin'
                ? renderAdmin()
          : page === 'stored-plans'
            ? renderStoredPlans()
          : page === 'create-listing'
            ? renderCreateListing()
          : ['usage', 'warranty', 'returns', 'cookies'].includes(page)
            ? renderPolicyPage(page)
          : ['favorites', 'profile', 'settings', 'purchases', 'sales-history', 'my-products', 'help'].includes(page)
            ? renderUserPage()
            : renderHome()}
      <footer className="site-footer">
        <div>
          <img src="/rolist-logo-light.png" alt="Rolist" className="footer-logo" />
          <span>Marketplace de hardware entre pessoas.</span>
        </div>
        <nav aria-label="Políticas">
          <AnimatedBorderButton type="button" onClick={() => { setPage('usage'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Política de uso</AnimatedBorderButton>
          <AnimatedBorderButton type="button" onClick={() => { setPage('warranty'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Garantia</AnimatedBorderButton>
          <AnimatedBorderButton type="button" onClick={() => { setPage('returns'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Devolução</AnimatedBorderButton>
          <AnimatedBorderButton type="button" onClick={() => { setPage('cookies'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Cookies</AnimatedBorderButton>
        </nav>
        <small>© {new Date().getFullYear()} Rolist Marketplace</small>
      </footer>
      {!cookieConsent && (
        <div className="cookie-banner" role="dialog" aria-label="Aviso de cookies">
          <p>Usamos cookies e dados locais para manter sua sessão, preferências e métricas de uso. Ao continuar, você concorda com a nossa <AnimatedBorderButton type="button" className="text-link" onClick={() => { setPage('cookies'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Política de Cookies</AnimatedBorderButton>.</p>
          <AnimatedBorderButton className="primary-btn" type="button" onClick={() => { window.localStorage.setItem('rolist-cookie-consent', 'accepted'); setCookieConsent('accepted') }}>Entendi</AnimatedBorderButton>
        </div>
      )}
    </div>
  )
}

export default App
