export type PresetInstallPhase = 'setup' | 'upgrade';

export type PresetInstallItemKind = 'skill' | 'plugin';
/**
 * Preset install modes.
 * - `dir` / `tgz`: local bundled artifacts (current production path).
 * - `market`: reserved for a future self-hosted admin registry.
 *   LawHub / JurisHub package import is disabled in production.
 */
export type PresetInstallMode = 'dir' | 'tgz' | 'market';
/** @deprecated Prefer local dir/tgz. Market id kept for future admin registry. */
export type PresetInstallSkillMarket = 'jurismindhub' | 'admin';

export interface PresetInstallSkillItem {
  kind: 'skill';
  id: string;
  displayName?: string;
  targetVersion: string;
  market?: PresetInstallSkillMarket;
  artifactPath: string;
  sha256: string;
  installMode?: 'dir' | 'tgz';
}

/**
 * Remote market expansion item.
 * Not used by the production preset (local skills only). Kept for tests and
 * a future admin backend gap: skills / MCP / model distribution.
 */
export interface PresetInstallRemoteSkillItem {
  kind: 'skill';
  id: string;
  displayName?: string;
  targetVersion: string;
  installMode: 'market';
  market: PresetInstallSkillMarket;
  selection?: 'official-highlighted';
}

export interface PresetInstallPluginItem {
  kind: 'plugin';
  id: string;
  displayName?: string;
  targetVersion: string;
  artifactPath: string;
  sha256: string;
  installMode?: 'dir' | 'tgz';
}

export type PresetInstallItem =
  | PresetInstallSkillItem
  | PresetInstallRemoteSkillItem
  | PresetInstallPluginItem;

export interface PresetInstallManifest {
  schemaVersion: number;
  presetVersion: string;
  items: PresetInstallItem[];
}

export type PresetInstallItemStatus =
  | 'pending'
  | 'verifying'
  | 'installing'
  | 'completed'
  | 'skipped'
  | 'failed';

export interface PresetInstallProgressEvent {
  runId: string;
  phase: PresetInstallPhase;
  itemId: string;
  kind: PresetInstallItemKind;
  displayName: string;
  targetVersion: string;
  status: PresetInstallItemStatus;
  progress: number;
  message?: string;
}

export interface PresetInstallStatusResult {
  pending: boolean;
  running: boolean;
  forceSync: boolean;
  manifestHash: string;
  presetVersion: string;
  hasState: boolean;
  blockedReason?: 'needs-run' | 'last-failed';
  plannedItems: Array<{
    id: string;
    kind: PresetInstallItemKind;
    displayName: string;
    targetVersion: string;
  }>;
  lastResult?: {
    status: 'success' | 'failed' | 'skipped';
    manifestHash: string;
    message?: string;
    updatedAt: string;
  };
}

export interface PresetInstallRunParams {
  phase: PresetInstallPhase;
}

export interface PresetInstallRunResult {
  success: boolean;
  skipped?: boolean;
  message?: string;
  installed: string[];
  skippedItems: string[];
  failedItem?: string;
  error?: string;
}
