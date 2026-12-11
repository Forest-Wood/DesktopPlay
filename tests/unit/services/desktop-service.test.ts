import { afterEach, describe, expect, it, vi } from 'vitest';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DesktopService } from '../../../src/main/services/desktop-service';
import { DEFAULT_COMPLETION_MESSAGES, DEFAULT_PHRASES_BY_PERSONA } from '../../../src/shared/defaults';
import { EMPTY_PET_NICKNAMES, petNickname, personaNickname } from '../../../src/shared/pet-nicknames';
import { DEFAULT_THEME } from '../../../src/shared/theme';

const secrets = { isEncryptionAvailable: () => true, encryptString: (s: string) => Buffer.from(`encrypted:${s}`), decryptString: (b: Buffer) => { const s = b.toString(); if (!s.startsWith('encrypted:')) throw new Error(); return s.slice(10); } };
function reply(total: string, currency = 'CNY') { return new Response(JSON.stringify({ is_available: true, balance_infos: [{ currency, total_balance: total, granted_balance: '0', topped_up_balance: total }] }), { status: 200 }); }
const services: DesktopService[] = [];
const directories: string[] = [];
afterEach(async () => { services.forEach(s => s.dispose()); services.length = 0; vi.restoreAllMocks(); vi.useRealTimers(); await Promise.all(directories.splice(0).map(dir => fs.rm(dir, { recursive: true, force: true }))); });
async function fixture(responses: string[] = ['100'], options: { dataDir?: string; clock?: () => Date; timeZone?: () => string; adapter?: typeof secrets; fetchFn?: typeof fetch } = {}) {
  const dataDir = options.dataDir ?? await fs.mkdtemp(path.join(os.tmpdir(), 'desktopplay-service-')); if (!options.dataDir) directories.push(dataDir);
  const fetchFn = options.fetchFn ?? vi.fn(async () => reply(responses.shift() ?? '100')) as unknown as typeof fetch;
  const service = new DesktopService({ dataDir, secrets: options.adapter ?? secrets, fetchFn, timeZone: options.timeZone ?? (() => 'Asia/Shanghai'), now: options.clock ?? (() => new Date('2026-10-02T12:00:00Z')) });
  services.push(service); await service.init(); return { service, dataDir, fetchFn };
}
async function configured(values: string[], options: Parameters<typeof fixture>[1] = {}) { const result = await fixture(values, options); await result.service.setApiKey('test-key'); await result.service.refresh(); return result; }

describe('T040 theme storage', () => {
  it('fills missing legacy theme settings, persists customization, and rejects an invalid patch atomically', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ volume: .25 });
    service.dispose();
    const file = path.join(dataDir, 'desktopplay.json');
    const legacy = JSON.parse(await fs.readFile(file, 'utf8'));
    delete legacy.settings.theme;
    await fs.writeFile(file, JSON.stringify(legacy));
    const restored = (await fixture([], { dataDir })).service;
    expect(restored.getState().settings).toMatchObject({ theme: DEFAULT_THEME, volume: .25 });

    const theme = { ...DEFAULT_THEME, preset: 'custom', accent: '#A26C4B', overrides: { sidebar: '#DDCFC5' }, applyToPet: true } as const;
    await restored.updateSettings({ theme });
    const before = await fs.readFile(file, 'utf8');
    await expect(restored.updateSettings({ volume: .9, theme: { ...theme, intensity: .2 } })).rejects.toThrow();
    expect(restored.getState().settings.volume).toBe(.25);
    expect(await fs.readFile(file, 'utf8')).toBe(before);
    restored.dispose();

    const restarted = (await fixture([], { dataDir })).service;
    expect(restarted.getState().settings.theme).toEqual({ ...theme, accent: '#a26c4b', overrides: { sidebar: '#ddcfc5' } });
    expect(JSON.parse(await fs.readFile(file, 'utf8')).version).toBe(1);
  });
});

describe('T038 partner nicknames', () => {
  it('loads pre-nickname settings and saves independent names with default fallback', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ volume: .23 });
    service.dispose();
    const file = path.join(dataDir, 'desktopplay.json');
    const legacy = JSON.parse(await fs.readFile(file, 'utf8'));
    delete legacy.settings.petNicknames;
    await fs.writeFile(file, JSON.stringify(legacy));

    const restored = (await fixture([], { dataDir })).service;
    expect(restored.getState().settings).toMatchObject({ volume: .23, petNicknames: EMPTY_PET_NICKNAMES });
    const nicknames = { whale: '  澄海  ', gpt: '团子', dragon: ' ', gemini: '星星🌟' };
    await restored.updateSettings({ petNicknames: nicknames });
    restored.dispose();

    const restarted = (await fixture([], { dataDir })).service.getState();
    expect(restarted.settings.petNicknames).toEqual({ whale: '澄海', gpt: '团子', dragon: '', gemini: '星星🌟' });
    expect(personaNickname(restarted.settings, 'dragon')).toBe('白龙');
    expect(petNickname({ ...restarted, activePet: 'gpt', gptAppearance: 'custom' })).toBe('团子');
  });

  it('rejects malformed nickname updates without writing the other settings in the patch', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ volume: .23 });
    const file = path.join(dataDir, 'desktopplay.json');
    const before = await fs.readFile(file, 'utf8');
    for (const patch of [{ whale: '澄海' }, { ...EMPTY_PET_NICKNAMES, whale: '鲸'.repeat(25) }, { ...EMPTY_PET_NICKNAMES, whale: '澄\n海' }]) {
      await expect(service.updateSettings({ volume: .7, petNicknames: patch as typeof EMPTY_PET_NICKNAMES })).rejects.toThrow('昵称');
    }
    expect(service.getState().settings).toMatchObject({ volume: .23, petNicknames: EMPTY_PET_NICKNAMES });
    expect(await fs.readFile(file, 'utf8')).toBe(before);
  });
});

describe('persona phrase storage', () => {
  it('restores completion defaults into legacy data and persists independent text, directory and switch', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ volume: 0.2 }); service.dispose();
    const file = path.join(dataDir, 'desktopplay.json'), legacy = JSON.parse(await fs.readFile(file, 'utf8'));
    for (const key of ['codexCompletionEnabled', 'codexCompletionDirectory', 'completionMessagesByPersona']) delete legacy.settings[key];
    await fs.writeFile(file, JSON.stringify(legacy));
    const restored = (await fixture([], { dataDir })).service;
    expect(restored.getState().settings).toMatchObject({ volume: 0.2, codexCompletionEnabled: true, codexCompletionDirectory: null, completionMessagesByPersona: DEFAULT_COMPLETION_MESSAGES });
    const messages = { gemini: 'Gemini 提醒', whale: '鲸鱼提醒', gpt: '<b>纯文本</b>', dragon: '龙'.repeat(200) }, directory = path.resolve('.tmp/fake-codex-home');
    await restored.updateSettings({ completionMessagesByPersona: messages, codexCompletionEnabled: false, codexCompletionDirectory: directory }); restored.dispose();
    const restarted = (await fixture([], { dataDir })).service;
    expect(restarted.getState().settings).toMatchObject({ completionMessagesByPersona: messages, codexCompletionEnabled: false, codexCompletionDirectory: directory });
    expect(restarted.getState().settings.phrasesByPersona).toEqual(DEFAULT_PHRASES_BY_PERSONA);
  });
  it('extends pre-Gemini settings without losing custom phrases, bubbles or disabled sources', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ volume: .23 }); service.dispose();
    const file = path.join(dataDir, 'desktopplay.json'), disk = JSON.parse(await fs.readFile(file, 'utf8'));
    const old = disk.settings;
    for (const key of ['phrasesByPersona','phraseDisplayByPersona','completionMessagesByPersona','bubbleProfilesByPersona']) delete old[key].gemini;
    delete old.attentionEnabledBySource.antigravity; old.attentionEnabledBySource.codex = false;
    for (const profile of Object.values(old.bubbleProfilesByPersona) as {rules: Record<string, unknown>}[]) {
      delete profile.rules['completion-antigravity']; delete profile.rules['attention-antigravity'];
    }
    old.bubbleProfilesByPersona.dragon.rules.retention.message = '旧白龙文案';
    await fs.writeFile(file, JSON.stringify(disk));
    const restored = (await fixture([], {dataDir})).service.getState().settings;
    expect(restored.volume).toBe(.23); expect(restored.attentionEnabledBySource.codex).toBe(false);
    expect(restored.bubbleProfilesByPersona.dragon.rules.retention.message).toBe('旧白龙文案');
    expect(restored.bubbleProfilesByPersona.gemini.rules['completion-antigravity'].message).toContain('Gemini');
  });
  it('rejects malformed completion messages, directories and switches atomically', async () => {
    const { service } = await fixture(); const before = service.getState().settings;
    for (const value of [{ whale: 'missing' }, { ...DEFAULT_COMPLETION_MESSAGES, extra: 'x' }, ...['', '   ', 'x'.repeat(201), null, []].map(gpt => ({ ...DEFAULT_COMPLETION_MESSAGES, gpt })), Object.defineProperty({ ...DEFAULT_COMPLETION_MESSAGES }, 'gpt', { get() { throw new Error('do not execute'); } })]) {
      await expect(service.updateSettings({ volume: 0.7, completionMessagesByPersona: value as typeof DEFAULT_COMPLETION_MESSAGES })).rejects.toThrow();
    }
    for (const codexCompletionDirectory of ['relative', '\\\\server\\share', 'C:\\bad\0path', 5]) await expect(service.updateSettings({ codexCompletionDirectory: codexCompletionDirectory as string })).rejects.toThrow();
    await expect(service.updateSettings({ codexCompletionEnabled: 'yes' as unknown as boolean })).rejects.toThrow();
    expect(service.getState().settings).toEqual(before);
  });
  it('migrates complete legacy custom text to whale and persists independent persona edits', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ phrases: ['  自定义空格保留  ', '原版第二句'] });
    service.dispose();
    const file = path.join(dataDir, 'desktopplay.json');
    const legacy = JSON.parse(await fs.readFile(file, 'utf8'));
    delete legacy.settings.phrasesByPersona;
    await fs.writeFile(file, JSON.stringify(legacy));
    const restored = (await fixture([], { dataDir })).service;
    expect(restored.getState().settings.phrasesByPersona).toEqual({ ...DEFAULT_PHRASES_BY_PERSONA, whale: legacy.settings.phrases });
    const phrases = restored.getState().settings.phrasesByPersona;
    phrases.dragon = ['龙族自定义'];
    await restored.updateSettings({ phrasesByPersona: phrases }); restored.dispose();
    const restarted = (await fixture([], { dataDir })).service;
    expect(restarted.getState().settings.phrasesByPersona).toEqual(phrases);
    expect(restarted.getState().settings.phrases).toEqual(legacy.settings.phrases);
  });
  it('validates every persona and rejects malformed or incomplete maps', async () => {
    const { service } = await fixture();
    for (const phrasesByPersona of [{ whale: ['one'] }, { ...DEFAULT_PHRASES_BY_PERSONA, dragon: [] }, { ...DEFAULT_PHRASES_BY_PERSONA, gpt: [' '] }, { ...DEFAULT_PHRASES_BY_PERSONA, extra: ['x'] }]) {
      await expect(service.updateSettings({ phrasesByPersona: phrasesByPersona as typeof DEFAULT_PHRASES_BY_PERSONA })).rejects.toThrow();
    }
    expect(service.getState().settings.phrasesByPersona).toEqual(DEFAULT_PHRASES_BY_PERSONA);
  });
});

describe('bubble timing settings', () => {
  it('migrates and persists the automatic update switch and rejects non-booleans atomically', async () => {
    const { service, dataDir } = await fixture(); await service.updateSettings({ volume: 0.2 });
    const file = path.join(dataDir, 'desktopplay.json'), legacy = JSON.parse(await fs.readFile(file, 'utf8')); delete legacy.settings.autoCheckUpdates; await fs.writeFile(file, JSON.stringify(legacy));
    const restored = (await fixture([], { dataDir })).service; expect(restored.getState().settings.autoCheckUpdates).toBe(true);
    await restored.updateSettings({ autoCheckUpdates: false });
    const restarted = (await fixture([], { dataDir })).service; expect(restarted.getState().settings.autoCheckUpdates).toBe(false);
    await expect(restarted.updateSettings({ autoCheckUpdates: 'yes' as any, volume: 0.9 })).rejects.toThrow(); expect(restarted.getState().settings.volume).toBe(0.2);
  });
  it('restores legacy profiles with three-second defaults and persists custom times', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ volume: 0.2 }); service.dispose();
    const file = path.join(dataDir, 'desktopplay.json');
    const legacy = JSON.parse(await fs.readFile(file, 'utf8'));
    delete legacy.settings.bubbleDurationSeconds; delete legacy.settings.bubbleHoverDelaySeconds;
    await fs.writeFile(file, JSON.stringify(legacy));
    const restored = (await fixture([], { dataDir })).service;
    expect(restored.getState().settings).toMatchObject({ volume: 0.2, bubbleDurationSeconds: 3, bubbleHoverDelaySeconds: 0 });
    await restored.updateSettings({ bubbleDurationSeconds: 7, bubbleHoverDelaySeconds: 4 }); restored.dispose();
    const restarted = (await fixture([], { dataDir })).service;
    expect(restarted.getState().settings).toMatchObject({ volume: 0.2, bubbleDurationSeconds: 7, bubbleHoverDelaySeconds: 4 });
  });
  it('accepts whole-second bounds and rejects invalid times without changing saved settings', async () => {
    const { service } = await fixture();
    for (const bubbleDurationSeconds of [1, 60]) for (const bubbleHoverDelaySeconds of [0, 60]) await service.updateSettings({ bubbleDurationSeconds, bubbleHoverDelaySeconds });
    const before = service.getState().settings;
    for (const key of ['bubbleDurationSeconds', 'bubbleHoverDelaySeconds'] as const) {
      for (const value of [-1, 61, 1.5, NaN, Infinity, '3', null]) await expect(service.updateSettings({ [key]: value })).rejects.toThrow('气泡时间');
    }
    await expect(service.updateSettings({ bubbleDurationSeconds: 0 })).rejects.toThrow('气泡时间');
    expect(service.getState().settings).toEqual(before);
  });
});

describe('DesktopService ledger', () => {
  it('counts decreases and increases independently with eight decimal places', async () => {
    const { service } = await configured(['100', '99', '101', '100', '100']);
    for (let i = 0; i < 4; i++) await service.refresh();
    expect(service.getState().ledger.today).toMatchObject({ spent: '2.00000000', increased: '2.00000000' });
  });
  it('retains sub-cent precision without floating point drift', async () => {
    const { service } = await configured(['1.00000003', '1.00000001', '1.00000000']); await service.refresh(); await service.refresh();
    expect(service.getState().ledger.today?.spent).toBe('0.00000003');
  });
  it('does not show yesterday on a failed new day and starts a fresh baseline', async () => {
    let now = new Date('2026-10-02T12:00:00Z');
    const fetchFn = vi.fn().mockResolvedValueOnce(reply('100')).mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(reply('90')).mockResolvedValueOnce(reply('89')) as unknown as typeof fetch;
    const { service } = await configured([], { clock: () => now, fetchFn }); now = new Date('2026-10-03T12:00:00Z');
    await service.refresh(); expect(service.getState().ledger.today).toBeNull();
    await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('0.00000000');
    await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('1.00000000');
  });
  it('uses the computer timezone midnight, rather than fixed Beijing midnight', async () => {
    const previousTimezone = process.env.TZ;
    process.env.TZ = 'UTC';
    try {
      let now = new Date('2026-10-02T23:59:00Z');
      const { service } = await configured(['100', '99', '90', '89'], { clock: () => now, timeZone: () => 'UTC' });
      await service.refresh(); expect(service.getState().ledger.today).toMatchObject({ date: '2026-10-02', spent: '1.00000000' });
      now = new Date('2026-10-03T00:00:00Z');
      expect(service.getState().ledger.today).toBeNull();
      await service.refresh(); expect(service.getState().ledger.today).toMatchObject({ date: '2026-10-03', spent: '0.00000000' });
      now = new Date('2026-10-03T00:01:00Z');
      await service.refresh(); expect(service.getState().ledger.today).toMatchObject({ date: '2026-10-03', spent: '1.00000000' });
      expect(service.getState().ledger.history.map(summary => summary.date)).toEqual(['2026-10-02', '2026-10-03']);
    } finally {
      if (previousTimezone === undefined) delete process.env.TZ; else process.env.TZ = previousTimezone;
    }
  });
  it('rejects backward observations without changing balance, totals or reminders', async () => {
    let now = new Date('2026-10-03T00:00:00Z');
    const { service } = await configured(['100', '99', '1', '98', '98'], { clock: () => now });
    await service.updateSettings({ lowBalanceThreshold: '50', dailyBudget: '2' });
    now = new Date('2026-10-03T00:01:00Z'); await service.refresh();
    const before = service.getState();
    now = new Date('2026-10-02T23:59:00Z'); await service.refresh();
    const rejected = service.getState();
    expect(rejected.status).toBe('error'); expect(rejected.error).toContain('校准时间');
    expect(rejected.balance).toEqual(before.balance); expect(rejected.ledger.history).toEqual(before.ledger.history); expect(rejected.alert).toEqual(before.alert);
    now = new Date('2026-10-03T00:02:00Z'); await service.refresh();
    expect(service.getState().ledger.today?.spent).toBe('2.00000000');
    const alert = service.getState().alert;
    // Equal timestamps remain valid; an identical repeated snapshot adds nothing.
    await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('2.00000000'); expect(service.getState().alert).toEqual(alert);
  });
  it('continues the saved baseline after restart', async () => {
    const { service, dataDir } = await configured(['100', '99']); await service.refresh(); service.dispose();
    const restarted = await fixture(['98'], { dataDir }); await restarted.service.refresh();
    expect(restarted.service.getState().ledger.today?.spent).toBe('2.00000000');
  });
  it('isolates accounts and ignores a superseded in-flight request', async () => {
    let finish!: (response: Response) => void;
    const fetchFn = vi.fn().mockImplementationOnce(() => new Promise<Response>(resolve => { finish = resolve; })).mockResolvedValueOnce(reply('20')) as unknown as typeof fetch;
    const { service } = await fixture([], { fetchFn }); await service.setApiKey('old-key'); const old = service.refresh();
    await service.setApiKey('new-key'); await service.refresh(); finish(reply('1')); await old;
    expect(service.getState().balance?.total).toBe('20.00000000'); expect(service.getState().ledger.today?.spent).toBe('0.00000000');
  });
  it('coalesces concurrent refresh requests', async () => {
    let finish!: (response: Response) => void; const fetchFn = vi.fn(() => new Promise<Response>(resolve => { finish = resolve; })) as unknown as typeof fetch;
    const { service } = await fixture([], { fetchFn }); await service.setApiKey('test-key'); const first = service.refresh(); const second = service.refresh();
    expect(first).toBe(second); expect(fetchFn).toHaveBeenCalledTimes(1); finish(reply('100')); await first;
  });
  it('clears the visible account and restores its own ledger on returning to the same key', async () => {
    const { service } = await configured(['100', '99', '20', '98']); await service.refresh();
    await service.clearApiKey(); expect(service.getState()).toMatchObject({ status: 'unconfigured', hasApiKey: false, balance: null });
    await service.setApiKey('second-key'); await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('0.00000000');
    await service.setApiKey('test-key'); await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('2.00000000');
  });
});

describe('DesktopService validation and recovery', () => {
  it.each([401, 429, 500])('sanitizes HTTP %i errors and leaves ledger unchanged', async status => {
    const fetchFn = vi.fn().mockResolvedValueOnce(reply('100')).mockResolvedValueOnce(new Response('test-key SECRET SERVER BODY', { status })) as unknown as typeof fetch;
    const { service } = await configured([], { fetchFn }); await service.refresh();
    expect(service.getState().status).toBe('error'); expect(service.getState().error).not.toMatch(/SECRET|test-key|SERVER/); expect(service.getState().balance?.total).toBe('100.00000000');
  });
  it('rejects malformed and negative balances without moving the baseline', async () => {
    const { service } = await configured(['100', '-1', '99']); await service.refresh(); expect(service.getState().status).toBe('error'); await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('1.00000000');
  });
  it('allows settings without a key and rejects dangerous or invalid patches', async () => {
    const { service } = await fixture(); await service.updateSettings({ scale: 2, dailyBudget: '0.00000001' }); expect(service.getState().hasApiKey).toBe(false);
    for (const patch of [{ scale: NaN }, { phrases: [] }, { dailyBudget: '1e3' }, { volume: 2 }, JSON.parse('{"__proto__":{}}')]) await expect(service.updateSettings(patch)).rejects.toThrow();
    await expect(service.updateSettings({ get scale(): number { throw new Error('must not execute'); } })).rejects.toThrow('危险');
    await expect(service.updateSettings({ [Symbol('hidden')]: true })).rejects.toThrow('未知');
  });
  it('refuses plaintext fallback when encryption is unavailable', async () => {
    const { service, dataDir } = await fixture([], { adapter: { ...secrets, isEncryptionAvailable: () => false } });
    await expect(service.setApiKey('test-key')).rejects.toThrow('安全存储'); expect(service.getState().hasApiKey).toBe(false); expect(await fs.readdir(dataDir)).toEqual([]);
  });
  it('recovers a backup and preserves corrupt originals', async () => {
    const { service, dataDir } = await configured(['100', '99']); await service.refresh(); service.dispose(); await fs.writeFile(path.join(dataDir, 'desktopplay.json'), '{broken');
    const restored = await fixture(['98'], { dataDir }); await restored.service.refresh();
    expect(restored.service.getState().warning).toContain('备份'); expect((await fs.readdir(dataDir)).some(name => name.includes('.corrupt-'))).toBe(true);
    expect(restored.service.getState().balance?.total).toBe('98.00000000');
  });
  it('prefers CNY and validates every currency entry', async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ is_available: true, balance_infos: [{ currency: 'USD', total_balance: '5', granted_balance: '0', topped_up_balance: '5' }, { currency: 'CNY', total_balance: '30', granted_balance: '0', topped_up_balance: '30' }] }))) as unknown as typeof fetch;
    const { service } = await configured([], { fetchFn }); expect(service.getState().balance?.currency).toBe('CNY');
  });
});

describe('DesktopService alerts', () => {
  it('re-arms low balance after recovery and deduplicates daily budget across restart', async () => {
    const { service, dataDir } = await configured(['100', '99', '101', '99']); await service.updateSettings({ lowBalanceThreshold: '100', dailyBudget: '1' });
    await service.refresh(); const first = service.getState().alert; expect(first?.kind).toBe('daily-budget');
    await service.refresh(); await service.refresh(); const next = service.getState().alert; expect(next?.kind).toBe('low-balance'); expect(next?.id).not.toBe(first?.id);
    service.dispose(); const restored = await fixture(['98'], { dataDir }); await restored.service.refresh(); expect(restored.service.getState().alert).toBeNull();
  });
  it('re-evaluates changed settings immediately', async () => {
    const { service } = await configured(['10']); await service.updateSettings({ lowBalanceThreshold: '11' }); const first = service.getState().alert?.id;
    await service.updateSettings({ volume: 0.1 }); expect(service.getState().alert?.id).toBe(first);
    await service.updateSettings({ lowBalanceThreshold: null }); await service.updateSettings({ lowBalanceThreshold: '11' }); expect(service.getState().alert?.id).not.toBe(first);
  });
});

describe('DesktopService persistence transactions', () => {
  it.each(['settings', 'set-key', 'clear-key'] as const)('keeps committed memory and disk when %s saving fails', async operation => {
    const { service, dataDir } = await configured(['100']);
    const before = service.getState(); const file = path.join(dataDir, 'desktopplay.json'); const stored = await fs.readFile(file, 'utf8');
    const failure = vi.spyOn(fs, 'open').mockRejectedValueOnce(new Error('storage unavailable'));
    const pending = operation === 'settings' ? service.updateSettings({ scale: 2 }) : operation === 'set-key' ? service.setApiKey('failed-new-key') : service.clearApiKey();
    await expect(pending).rejects.toThrow('storage unavailable');
    expect(service.getState()).toEqual(before); expect(await fs.readFile(file, 'utf8')).toBe(stored); failure.mockRestore();
    // A later valid mutation cannot accidentally persist a failed candidate.
    await service.updateSettings({ volume: 0.2 }); await service.refresh();
    const after = JSON.parse(await fs.readFile(file, 'utf8'));
    expect(after.settings.scale).toBe(before.settings.scale); expect(after.key).toBe(JSON.parse(stored).key); expect(Object.keys(after.accounts)).toEqual(Object.keys(JSON.parse(stored).accounts));
    expect(service.getState().hasApiKey).toBe(true); expect(service.getState().balance?.total).toBe('100.00000000');
  });
  it('does not advance balance, consumption or alert deduplication when ledger persistence fails', async () => {
    const { service, dataDir } = await configured(['100', '99', '98']); await service.updateSettings({ dailyBudget: '1' });
    const before = service.getState(); const file = path.join(dataDir, 'desktopplay.json'); const stored = await fs.readFile(file, 'utf8');
    const failure = vi.spyOn(fs, 'open').mockRejectedValueOnce(new Error('storage unavailable'));
    await service.refresh(); expect(service.getState().status).toBe('error'); expect(service.getState().balance).toEqual(before.balance); expect(service.getState().ledger).toEqual(before.ledger); expect(service.getState().alert).toBeNull();
    expect(await fs.readFile(file, 'utf8')).toBe(stored); failure.mockRestore();
    await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('2.00000000'); expect(service.getState().alert?.kind).toBe('daily-budget');
  });
});


it('restores disabled idle motion and enables it for older settings', async () => {
  const { service, dataDir } = await fixture();
  await service.updateSettings({ idleMotionEnabled: false });
  await expect(service.updateSettings({ idleMotionEnabled: 'false' as unknown as boolean })).rejects.toThrow('开关');
  service.dispose();
  const restored = await fixture([], { dataDir });
  expect(restored.service.getState().settings.idleMotionEnabled).toBe(false);
  restored.service.dispose();

  const file = path.join(dataDir, 'desktopplay.json');
  const legacy = JSON.parse(await fs.readFile(file, 'utf8'));
  delete legacy.settings.idleMotionEnabled;
  await fs.writeFile(file, JSON.stringify(legacy));
  expect((await fixture([], { dataDir })).service.getState().settings.idleMotionEnabled).toBe(true);
});

describe('T019 modes and local ledger segments', () => {
  it('defaults a missing quick switch pair and rejects unsupported pairs', async () => {
    const { service, dataDir } = await fixture();
    await service.updateSettings({ quickSwitchPair: 'deepseek-gpt' });
    await expect(service.updateSettings({ quickSwitchPair: 'gpt-gpt' as 'gpt-gemini' })).rejects.toThrow('组合');
    expect(service.getState().settings.quickSwitchPair).toBe('deepseek-gpt');
    service.dispose();
    const file = path.join(dataDir, 'desktopplay.json');
    const legacy = JSON.parse(await fs.readFile(file, 'utf8'));
    delete legacy.settings.quickSwitchPair;
    await fs.writeFile(file, JSON.stringify(legacy));
    expect((await fixture([], { dataDir })).service.getState().settings.quickSwitchPair).toBe('gpt-gemini');
  });

  it('defaults legacy settings to full, rejects invalid modes and persists simple without changing profiles', async () => {
    const { service, dataDir } = await fixture();
    const profiles = service.getState().settings.bubbleProfilesByPersona;
    expect(service.getState().settings.petMode).toBe('full');
    await expect(service.updateSettings({ petMode: 'invalid' as 'full' })).rejects.toThrow();
    await service.updateSettings({ petMode: 'simple' }); service.dispose();
    const next = await fixture([], { dataDir });
    expect(next.service.getState().settings.petMode).toBe('simple');
    expect(next.service.getState().settings.bubbleProfilesByPersona).toEqual(profiles);
    next.service.dispose();
    const file = path.join(dataDir, 'desktopplay.json');
    const data = JSON.parse(await fs.readFile(file, 'utf8')); delete data.settings.petMode;
    await fs.writeFile(file, JSON.stringify(data));
    expect((await fixture([], { dataDir })).service.getState().settings.petMode).toBe('full');
  });
  it('starts new segments on zone changes including returning to the same date and zone, and persists them', async () => {
    let zone = 'UTC';
    const { service, dataDir } = await configured(['100', '99', '90', '88', '80', '77'], { timeZone: () => zone });
    await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('1.00000000');
    zone = 'America/New_York'; expect(service.getState().ledger.today).toBeNull();
    await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('0.00000000');
    await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('2.00000000');
    zone = 'UTC'; await service.refresh(); expect(service.getState().ledger.today?.spent).toBe('0.00000000');
    await service.refresh(); expect(service.getState().ledger.history.map(d => d.spent)).toEqual(['1.00000000', '2.00000000', '3.00000000']);
    service.dispose(); const next = await fixture(['76'], { dataDir, timeZone: () => zone }); await next.service.refresh();
    expect(next.service.getState().ledger.today?.spent).toBe('4.00000000');
    expect(next.service.getState().ledger.history).toHaveLength(3);
  });
  it('preserves legacy dates and totals separately even in the same Beijing zone', async () => {
    const { service, dataDir } = await configured(['100', '98']); await service.refresh(); service.dispose();
    const file = path.join(dataDir, 'desktopplay.json'); const data = JSON.parse(await fs.readFile(file, 'utf8'));
    for (const account of Object.values(data.accounts) as any[]) {
      delete account.timeZone; delete account.segmentId;
      for (const day of account.days) { delete day.timeZone; delete day.segmentId; }
    }
    await fs.writeFile(file, JSON.stringify(data));
    const next = await fixture(['90', '89'], { dataDir }); await next.service.refresh();
    expect(next.service.getState().ledger.history[0]).toMatchObject({ date: '2026-10-02', spent: '2.00000000' });
    expect(next.service.getState().ledger.history[0].timeZone).toBeUndefined();
    expect(next.service.getState().ledger.today?.spent).toBe('0.00000000');
    await next.service.refresh(); expect(next.service.getState().ledger.today?.spent).toBe('1.00000000');
  });
  it('does not split a local day on daylight saving fallback', async () => {
    let now = new Date('2026-11-01T05:30:00Z');
    const { service } = await configured(['100', '98'], { clock: () => now, timeZone: () => 'America/New_York' });
    now = new Date('2026-11-01T06:30:00Z'); await service.refresh();
    expect(service.getState().ledger.today).toMatchObject({ date: '2026-11-01', spent: '2.00000000' });
    expect(service.getState().ledger.history).toHaveLength(1);
  });
});
