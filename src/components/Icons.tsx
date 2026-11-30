import type { LucideIcon, LucideProps } from "lucide-react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  AudioLines,
  Brain,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  CodeXml,
  Copy,
  Ellipsis,
  FileText,
  FolderPlus,
  Ghost,
  Globe,
  ImageIcon,
  Library,
  List,
  LogOut,
  MessageSquare,
  Mic,
  Moon,
  PanelLeft,
  Paperclip,
  Pencil,
  Plus,
  RotateCw,
  Search,
  Settings,
  Share,
  SlidersHorizontal,
  Sparkles,
  Square,
  SquarePen,
  Sun,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  X,
  Zap,
} from "lucide-react";

/**
 * Thin wrapper so every icon shares ChatGPT-like metrics by default:
 * 20px box, 1.8 stroke. Individual call sites can still override anything.
 */
function make(Icon: LucideIcon, overrides: LucideProps = {}) {
  const Wrapped = ({ size = 20, strokeWidth = 1.8, ...rest }: LucideProps) => (
    <Icon size={size} strokeWidth={strokeWidth} {...overrides} {...rest} />
  );
  Wrapped.displayName = Icon.displayName ?? Icon.name;
  return Wrapped;
}

/* ---- navigation / chrome ---- */
export const IconSidebar = make(PanelLeft);
export const IconPencil = make(Pencil);
export const IconNewChat = make(SquarePen);
export const IconSearch = make(Search);
export const IconLibrary = make(Library);
export const IconChats = make(MessageSquare);
export const IconFolderPlus = make(FolderPlus);
export const IconChevronDown = make(ChevronDown);
export const IconChevronRight = make(ChevronRight);
export const IconChevronUp = make(ChevronUp);
export const IconDots = make(Ellipsis, { fill: "currentColor", strokeWidth: 1.4 });
export const IconPlus = make(Plus);
export const IconPaperclip = make(Paperclip);
export const IconX = make(X);
export const IconScrollDown = make(ArrowDown);

/* ---- composer ---- */
export const IconTools = make(SlidersHorizontal);
export const IconMic = make(Mic);
export const IconWaveform = make(AudioLines);
export const IconArrowUp = make(ArrowUp, { strokeWidth: 2.4 });
export const IconStop = make(Square, { fill: "currentColor", strokeWidth: 0 });

/* ---- message actions ---- */
export const IconCopy = make(Copy);
export const IconCheck = make(Check, { strokeWidth: 2.2 });
export const IconThumbUp = make(ThumbsUp);
export const IconThumbDown = make(ThumbsDown);
export const IconSpeaker = make(Volume2);
export const IconRefresh = make(RotateCw);
export const IconShare = make(Share);
export const IconGhost = make(Ghost);

/* ---- theme / user menu ---- */
export const IconSun = make(Sun);
export const IconMoon = make(Moon);
export const IconSettings = make(Settings);
export const IconHelp = make(CircleHelp);
export const IconLogout = make(LogOut);
export const IconTrash = make(Trash2);
export const IconAlert = make(AlertTriangle);

/* ---- models + suggestion chips ---- */
export const IconBrain = make(Brain);
export const IconBolt = make(Zap);
export const IconSparkles = make(Sparkles);
export const IconImage = make(ImageIcon);
export const IconChart = make(ChartColumn);
export const IconList = make(List);
export const IconDoc = make(FileText);
export const IconCode = make(CodeXml);
export const IconGlobe = make(Globe);

/** Neutral abstract brand mark (original artwork — not a third-party logo). */
export const BrandMark = ({ size = 24, ...p }: LucideProps & { size?: number }) => (
  <svg
    viewBox="0 0 32 32"
    width={size}
    height={size}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...p}
  >
    <rect width="32" height="32" rx="9" fill="currentColor" />
    <path
      d="M9.5 21.5v-11l6.5 7.5 6.5-7.5v11"
      stroke="var(--color-token-main)"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
