import {
  ArrowLeft, ArrowRight, Bell, Cpu, Gpu, HardDrive, Headphones, Keyboard, Laptop, MemoryStick, Monitor, Mouse, PcCase, Camera, Check, ChevronLeft, ChevronRight, Flag, Heart, Images,
  LayoutDashboard, MapPin, MessageCircle, Moon, Package, Pause, Play, Receipt, RotateCcw,
  Settings, ShoppingBag, Sun, Trash2, TriangleAlert, UserRound, Wallet, X,
} from 'lucide-react'

const icons = {
  laptop: Laptop,
  pc: PcCase,
  gpu: Gpu,
  cpu: Cpu,
  ram: MemoryStick,
  drive: HardDrive,
  monitor: Monitor,
  keyboard: Keyboard,
  mouse: Mouse,
  headset: Headphones,
  back: ArrowLeft,
  forward: ArrowRight,
  bell: Bell,
  camera: Camera,
  check: Check,
  prev: ChevronLeft,
  next: ChevronRight,
  flag: Flag,
  heart: Heart,
  images: Images,
  dashboard: LayoutDashboard,
  pin: MapPin,
  chat: MessageCircle,
  moon: Moon,
  package: Package,
  pause: Pause,
  play: Play,
  receipt: Receipt,
  redo: RotateCcw,
  settings: Settings,
  bag: ShoppingBag,
  sun: Sun,
  trash: Trash2,
  warn: TriangleAlert,
  user: UserRound,
  wallet: Wallet,
  close: X,
}

export default function Ic({ n, size = 16, only = false, right = false, fill = 'none' }) {
  const Icon = icons[n]
  return <Icon className={only ? 'ico ico-only' : right ? 'ico ico-right' : 'ico'} size={size} strokeWidth={1.75} fill={fill} aria-hidden="true" />
}
