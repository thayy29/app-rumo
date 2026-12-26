import {
  AudioWaveform,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  CircleQuestionMark,
  Download,
  Ellipsis,
  LayoutGrid,
  LifeBuoy,
  ListMusic,
  Lock,
  Map,
  Menu,
  Minus,
  Plus,
  Route,
  SlidersHorizontal,
  Sun,
  TriangleAlert,
  Trophy,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react-native';

// Ícones da Lucide: traço fino e consistente, iguais no iPhone e na web (SVG, sem fonte
// para carregar). Os nomes seguem o que cada ícone significa no app.
const ICONES = {
  checkmark: Check,
  'chevron.left': ChevronLeft,
  'chevron.right': ChevronRight,
  'chevron.down': ChevronDown,
  'chevron.up': ChevronUp,
  ellipsis: Ellipsis,
  plus: Plus,
  minus: Minus,
  xmark: X,
  lock: Lock,
  map: Map,
  'list.bullet': Route,
  'slider.horizontal.3': SlidersHorizontal,
  'music.note.list': ListMusic,
  'questionmark.circle': CircleQuestionMark,
  trophy: Trophy,
  alerta: TriangleAlert,
  waveform: AudioWaveform,
  'line.3.horizontal': Menu,
  lifepreserver: LifeBuoy,
  'wrench.and.screwdriver': Wrench,
  'sun.max': Sun,
  'square.grid.2x2': LayoutGrid,
  'square.and.arrow.down': Download,
  'chevron.up.chevron.down': ChevronsUpDown,
} satisfies Record<string, LucideIcon>;

export type NomeSimbolo = keyof typeof ICONES;

type Peso = 'regular' | 'medium' | 'semibold' | 'bold';
const TRACO: Record<Peso, number> = { regular: 1.75, medium: 2, semibold: 2.25, bold: 2.75 };

export function Simbolo({ name, size, tintColor, weight = 'regular' }: { name: NomeSimbolo; size: number; tintColor: string; weight?: Peso }) {
  const Icone = ICONES[name];
  return <Icone size={size} color={tintColor} strokeWidth={TRACO[weight]} accessibilityElementsHidden importantForAccessibility="no" />;
}
