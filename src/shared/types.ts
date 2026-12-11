import type { QuickSwitchPair } from './quick-switch';

export type PetPersona = 'whale' | 'gpt' | 'dragon' | 'gemini';
export type ThemePresetId = 'sage' | 'mint' | 'sea' | 'starlight' | 'sakura' | 'apricot' | 'ink' | 'persona';
export type ThemeTexture = 'none' | 'dots' | 'grid' | 'stars';
export interface ThemeSettings {
  preset: ThemePresetId | 'custom';
  accent: string;
  overrides: Partial<Record<'sidebar' | 'stage' | 'bubble', string>>;
  texture: ThemeTexture;
  intensity: number;
  applyToSettings: boolean;
  applyToPet: boolean;
}
export type CompletionSource = 'codex' | 'chatgpt-work' | 'deepseek-harness' | 'antigravity';
export type SoundSlot = 'press' | 'release' | `completion-${CompletionSource}`;
export type BubbleScenario = 'usage' | 'summary' | 'phrases' | 'retention' | 'low-balance' | 'daily-budget' | 'update' | `completion-${CompletionSource}` | `attention-${CompletionSource}`;
export interface ConversationNotice { id: string; source: CompletionSource; occurredAt: string; kind: 'completion' | 'question' | 'approval' }
export interface PhraseDisplay { count: number; mode: 'random' | 'sequential'; selectedIndices: number[] }
export interface BubbleStyle {
  background: string; ink: string; border: string; ring: string;
  font: 'system' | 'yahei' | 'dengxian' | 'kaiti'; fontScale: number; backgroundOpacity: number;
}
export interface BubbleTiming { durationSeconds: number; hoverDelaySeconds: number }
export interface BubbleRule {
  dismissal?: { mode: 'click' | 'timed'; seconds: number };
  enabled: boolean; title: string; message: string;
  style: Partial<BubbleStyle>; timing: Partial<BubbleTiming>;
  soundEnabled: boolean; volume: number;
}
export interface BubbleProfile { style: BubbleStyle; timing: BubbleTiming; rules: Record<BubbleScenario, BubbleRule> }
export type BubbleProfiles = Record<PetPersona, BubbleProfile>;
export interface SoundMetadata { name: string; isCustom: boolean; revision: string; warning: string | null }
export type SoundMetadataMap = Record<PetPersona, Record<SoundSlot, SoundMetadata>>;
export interface SoundData { url: string; revision: string; warning: string | null }
export interface UninstallInfo {
  kind: 'installed' | 'portable' | 'unsupported';
  programPath: string | null;
  dataPath: string;
  available: boolean;
  reason: string | null;
}
export interface AppSettings {
  theme: ThemeSettings;
  petMode: 'simple' | 'full';
  quickSwitchPair: QuickSwitchPair;
  petNicknames: Record<PetPersona, string>;
  autoCheckUpdates: boolean;
  alwaysOnTop: boolean;
  launchAtLogin: boolean;
  snapToEdges: boolean;
  idleMotionEnabled: boolean;
  scale: number;
  soundEnabled: boolean;
  volume: number;
  bubbleDurationSeconds: number;
  bubbleHoverDelaySeconds: number;
  codexCompletionEnabled: boolean;
  chatgptCompletionEnabled: boolean;
  deepseekCompletionEnabled: boolean;
  attentionEnabledBySource: Record<CompletionSource, boolean>;
  geminiHookEnabled: boolean;
  geminiCompletionEnabled: boolean;
  codexHookEnabled: boolean;
  deepseekCompletionDirectory: string | null;
  bubbleProfilesByPersona: BubbleProfiles;
  codexCompletionDirectory: string | null;
  completionMessagesByPersona: Record<PetPersona, string>;
  phrases: string[];
  phrasesByPersona: Record<PetPersona, string[]>;
  phraseDisplayByPersona: Record<PetPersona, PhraseDisplay>;
  lowBalanceThreshold: string | null;
  dailyBudget: string | null;
}

export interface BalanceSnapshot {
  currency: 'CNY' | 'USD';
  total: string;
  granted: string;
  toppedUp: string;
  observedAt: string;
  isAvailable: boolean;
}

export interface DaySummary {
  /** Absent on historical Beijing-time records. */
  timeZone?: string;
  segmentId?: string;
  date: string;
  currency: 'CNY' | 'USD';
  spent: string;
  increased: string;
  startedAt: string;
}

export interface LedgerSummary {
  today: DaySummary | null;
  history: DaySummary[];
}

export interface AlertNotice {
  id: string;
  kind: 'low-balance' | 'daily-budget';
  message: string;
}

export interface ServiceState {
  settings: AppSettings;
  hasApiKey: boolean;
  balance: BalanceSnapshot | null;
  ledger: LedgerSummary;
  status: 'unconfigured' | 'loading' | 'ready' | 'error';
  error: string | null;
  warning: string | null;
  alert: AlertNotice | null;
}

export interface PetAsset {
  name: string;
  url: string;
  isCustom: boolean;
  /** Pixel bounds in the original image; right/bottom are exclusive. */
  contentBounds?: { x: number; y: number; width: number; height: number; imageWidth: number; imageHeight: number };
}

export type BuiltinPetId = 'deepseek' | 'gpt' | 'gemini';
export type GeminiAppearance = 'classic' | 'sketch';
export type GeminiBucket = 'gemini-weekly' | 'gemini-5h';
export interface GeminiQuotaState {
  windows: Partial<Record<GeminiBucket, { remainingPercent: number | null; resetsAt: string | null }>>;
  planName?: string;
  status: 'idle' | 'loading' | 'ready' | 'error';
  updatedAt: string | null;
  error: string | null;
}
export type GptAppearance = 'classic' | 'dragon' | 'custom';
export type BubblePlacement = 'above' | 'below';

export interface CodexQuotaWindow {
  usedPercent: number;
  remainingPercent: number;
  windowMinutes: number | null;
  resetsAt: string | null;
}

export interface CodexQuotaBucket {
  id: string;
  name: string;
  planType: string | null;
  primary: CodexQuotaWindow | null;
  secondary: CodexQuotaWindow | null;
  creditsRemaining: string | null;
  unlimitedCredits: boolean;
}

export interface CodexQuotaState {
  resetCredits: CodexResetCredits | null;
  planType: string | null;
  status: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error';
  buckets: CodexQuotaBucket[];
  updatedAt: string | null;
  error: string | null;
  source: 'codex-app-server';
  available: boolean;
}

export interface CodexResetCredit {
  id: string;
  status: 'available' | 'redeeming' | 'redeemed' | 'unknown';
  /** ISO instant; null means no expiry, undefined means not provided or invalid. */
  expiresAt?: string | null;
}
export interface CodexResetCredits {
  availableCount: number;
  /** null means count only; the server may cap the detail rows. */
  credits: CodexResetCredit[] | null;
}

export interface AppState extends ServiceState {
  petVisible: boolean;
  appUpdate: AppUpdateState;
  codexCompletion: CodexCompletionState;
  chatgptCompletion: CodexCompletionState;
  deepseekCompletion: CodexCompletionState;
  codexAttention: CodexCompletionState;
  sounds: SoundMetadataMap;
  pet: PetAsset;
  activePet: BuiltinPetId;
  gptAppearance: GptAppearance;
  geminiAppearance: GeminiAppearance;
  geminiQuota: GeminiQuotaState;
  geminiIntegration: string;
  hasCustomGpt: boolean;
  codex: CodexQuotaState;
  flipped: boolean;
  verticalFlipped: boolean;
  bubblePlacement: BubblePlacement;
  effectiveScale?: number;
}

export interface DesktopApi {
  checkForUpdates(): Promise<AppUpdateState>;
  downloadUpdate(): Promise<AppUpdateState>;
  cancelUpdateDownload(): Promise<AppUpdateState>;
  installUpdate(): Promise<{ started: boolean }>;
  onUpdateAvailable(callback: (notice: { version: string }) => void): () => void;
  onSettingsPage(callback: (page: 'version') => void): () => void;
  chooseCodexCompletionDirectory(): Promise<string | null>;
  chooseDeepseekCompletionDirectory(): Promise<string | null>;
  onCodexCompletion(callback: (notice: CodexCompletionNotice) => void): () => void;
  onConversationNotice(callback: (notice: ConversationNotice) => void): () => void;
  onPetHidden(callback: () => void): () => void;
  getState(): Promise<AppState>;
  updateSettings(patch: Partial<AppSettings>): Promise<AppState>;
  setApiKey(key: string): Promise<AppState>;
  clearApiKey(): Promise<AppState>;
  refreshBalance(): Promise<AppState>;
  choosePet(): Promise<AppState>;
  resetPet(): Promise<AppState>;
  chooseSound(persona: PetPersona, slot: SoundSlot): Promise<AppState>;
  resetSound(persona: PetPersona, slot: SoundSlot): Promise<AppState>;
  getSoundData(persona: PetPersona, slot: SoundSlot): Promise<SoundData>;
  getUninstallInfo(): Promise<UninstallInfo>;
  requestUninstall(removeData: boolean): Promise<{ started: boolean }>;
  selectPet(id: BuiltinPetId): Promise<AppState>;
  selectGeminiAppearance(id: GeminiAppearance): Promise<AppState>;
  refreshGeminiQuota(): Promise<AppState>;
  selectGptAppearance(id: GptAppearance): Promise<AppState>;
  refreshCodexQuota(): Promise<AppState>;
  chooseCodexExecutable(): Promise<AppState>;
  openCodexUsage(): Promise<void>;
  openSettings(page?: 'version'): Promise<void>;
  showMenu(): Promise<void>;
  hidePet(): Promise<void>;
  quit(): Promise<void>;
  startDrag(): void;
  endDrag(): void;
  setInteractive(interactive: boolean): void;
  setBubbleVisible(visible: boolean): void;
  onState(callback: (state: AppState) => void): () => void;
}

declare global { interface Window { desktopPlay: DesktopApi; } }

/** Source is optional for compatibility with existing Codex notices. No conversation text. */
export interface CodexCompletionNotice { id: string; completedAt: string; source?: CompletionSource }
export interface CodexCompletionState {
  status: 'disabled' | 'starting' | 'watching' | 'unavailable' | 'error';
  directory: string;
  error: string | null;
  /** Latest observed question/approval in this listening scope; omitted means none. */
  lastAttentionAt?: string | null;
}

export interface AppUpdateState {
  kind: 'installed' | 'portable' | 'unsupported';
  status: 'idle' | 'checking' | 'current' | 'available' | 'downloading' | 'ready' | 'installing' | 'error' | 'unsupported';
  currentVersion: string;
  latestVersion: string | null;
  releaseNotes: string;
  releaseDate: string | null;
  checkedAt: string | null;
  progress: number;
  transferred: number;
  total: number;
  bytesPerSecond: number | null;
  estimatedRemainingSeconds: number | null;
  error: string | null;
}
