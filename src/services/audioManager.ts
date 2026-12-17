import {
  getAssetPack,
  resolveAudioSrc,
  resolvePublicUrl,
  type AudioSlotKey,
} from './assetStore';

export type BgmTrackKey =
  | 'main_theme'
  | 'map_dong_son'
  | 'battle_dong_son'
  | 'boss_phase1'
  | 'boss_phase2'
  | 'noi_mach';

const BGM_TRACK_PATHS: Record<BgmTrackKey, string> = {
  main_theme: '/assets/final/audio/music/hm_music_main_theme.mp3',
  map_dong_son: '/assets/final/audio/music/hm_music_map_dong_son.mp3',
  battle_dong_son: '/assets/final/audio/music/hm_music_battle_dong_son.mp3',
  boss_phase1: '/assets/final/audio/music/hm_music_boss_phase1.mp3',
  boss_phase2: '/assets/final/audio/music/hm_music_boss_phase2.mp3',
  noi_mach: '/assets/final/audio/music/hm_music_noi_mach.mp3',
};

const SFX_PATHS = {
  drawStart: '/assets/final/audio/sfx/ve-an/hm_draw_start.mp3',
  castX1: '/assets/final/audio/sfx/ve-an/hm_cast_correct_x1.mp3',
  castX2: '/assets/final/audio/sfx/ve-an/hm_cast_correct_x2.mp3',
  castX3: '/assets/final/audio/sfx/ve-an/hm_cast_correct_x3.mp3',
  castX4: '/assets/final/audio/sfx/ve-an/hm_cast_correct_x4.mp3',
  castX5: '/assets/final/audio/sfx/ve-an/hm_cast_correct_x5.mp3',
  castNoTarget: '/assets/final/audio/sfx/ve-an/hm_cast_no_target.mp3',
  runeBurn: '/assets/final/audio/sfx/ve-an/hm_rune_burn.mp3',
  enemyDeath: '/assets/final/audio/sfx/yeu-quai/hm_enemy_death.mp3',
  multiKill: '/assets/final/audio/sfx/yeu-quai/hm_multikill.mp3',
  feverReady: '/assets/final/audio/sfx/phap-khi/hm_fever_ready.mp3',
  itemIT01: '/assets/final/audio/sfx/phap-khi/hm_item_ho_menh_phu.mp3',
  itemIT02: '/assets/final/audio/sfx/phap-khi/hm_item_tran_yeu_linh.mp3',
  itemIT03: '/assets/final/audio/sfx/phap-khi/hm_item_diet_yeu_an.mp3',
  itemIT04: '/assets/final/audio/sfx/phap-khi/hm_item_hoi_mach_ngoc.mp3',
  bossSummon: '/assets/final/audio/sfx/boss/hm_boss_summon.mp3',
  bossLacVuBird: '/assets/final/audio/sfx/boss/hm_boss_lac_vu_bird.mp3',
  bossRootImpact: '/assets/final/audio/sfx/boss/hm_boss_root_impact.mp3',
  bossInterruptSuccess: '/assets/final/audio/sfx/boss/hm_boss_interrupt_success.mp3',
  bossSealUnlock: '/assets/final/audio/sfx/boss/hm_boss_seal_unlock.mp3',
  bossHurt: '/assets/final/audio/sfx/boss/hm_boss_hurt.mp3',
  bossPhaseTransition: '/assets/final/audio/sfx/boss/hm_boss_phase_transition.mp3',
  bossFinisher: '/assets/final/audio/sfx/boss/hm_boss_finisher.mp3',
  uiClick: '/assets/final/audio/sfx/giao-dien/hm_ui_click.mp3',
  uiPanelOpen: '/assets/final/audio/sfx/giao-dien/hm_ui_panel_open.mp3',
  uiPanelClose: '/assets/final/audio/sfx/giao-dien/hm_ui_panel_close.mp3',
  uiDialogueCue: '/assets/final/audio/sfx/giao-dien/hm_ui_dialogue_cue.mp3',
  uiPurchase: '/assets/final/audio/sfx/giao-dien/hm_ui_purchase.mp3',
  uiError: '/assets/final/audio/sfx/giao-dien/hm_ui_error.mp3',
  uiEquip: '/assets/final/audio/sfx/giao-dien/hm_ui_equip.mp3',
  uiStar1: '/assets/final/audio/sfx/giao-dien/hm_ui_star_1.mp3',
  uiStar2: '/assets/final/audio/sfx/giao-dien/hm_ui_star_2.mp3',
  uiStar3: '/assets/final/audio/sfx/giao-dien/hm_ui_star_3.mp3',
  tileRotate: '/assets/final/audio/sfx/noi-mach/hm_tile_rotate.mp3',
  tileConnect: '/assets/final/audio/sfx/noi-mach/hm_tile_connect.mp3',
  restorationComplete: '/assets/final/audio/sfx/noi-mach/hm_restoration_complete.mp3',
} as const;

const AUDIO_SETTINGS_KEY = 'ho_mach_audio_settings_v1';
const BGM_BASE_GAIN = 0.52;

export interface AudioVolumeSettings {
  masterVolume: number; // 0..100
  bgmVolume: number; // 0..100
  sfxVolume: number; // 0..100
}

const DEFAULT_AUDIO_SETTINGS: AudioVolumeSettings = {
  masterVolume: 80,
  bgmVolume: 70,
  sfxVolume: 90,
};

function clampPercent(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(100, Math.round(val)));
}

function loadAudioSettings(): AudioVolumeSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_AUDIO_SETTINGS };
  try {
    const raw = window.localStorage.getItem(AUDIO_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioVolumeSettings>;
    return {
      masterVolume: clampPercent(parsed.masterVolume, DEFAULT_AUDIO_SETTINGS.masterVolume),
      bgmVolume: clampPercent(parsed.bgmVolume, DEFAULT_AUDIO_SETTINGS.bgmVolume),
      sfxVolume: clampPercent(parsed.sfxVolume, DEFAULT_AUDIO_SETTINGS.sfxVolume),
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private masterVolume = DEFAULT_AUDIO_SETTINGS.masterVolume;
  private bgmVolume = DEFAULT_AUDIO_SETTINGS.bgmVolume;
  private sfxVolume = DEFAULT_AUDIO_SETTINGS.sfxVolume;
  private bufferCache = new Map<string, AudioBuffer>();
  private loadingBuffers = new Map<string, Promise<AudioBuffer | null>>();

  private bgmAudio: HTMLAudioElement | null = null;
  private currentBgm: BgmTrackKey | null = null;
  private pendingBgmUnlock = false;
  private listenersAttached = false;
  private scheduledTimers = new Set<number>();

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = loadAudioSettings();
      this.masterVolume = saved.masterVolume;
      this.bgmVolume = saved.bgmVolume;
      this.sfxVolume = saved.sfxVolume;
      this.attachLifecycleListeners();
    }
  }

  private attachLifecycleListeners() {
    if (this.listenersAttached) return;
    this.listenersAttached = true;

    const unlockAndResume = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (this.pendingBgmUnlock && this.currentBgm && !this.muted) {
        this.pendingBgmUnlock = false;
        void this.bgmAudio?.play().catch(() => {
          this.pendingBgmUnlock = true;
        });
      }
    };

    window.addEventListener('pointerdown', unlockAndResume, { passive: true });
    window.addEventListener('keydown', unlockAndResume, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (!this.bgmAudio) return;
      if (document.visibilityState === 'hidden') {
        this.bgmAudio.pause();
      } else if (!this.muted && this.currentBgm) {
        void this.bgmAudio.play().catch(() => {
          this.pendingBgmUnlock = true;
        });
      }
    });
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private saveVolumeSettings() {
    if (typeof window === 'undefined') return;
    try {
      const payload: AudioVolumeSettings = {
        masterVolume: this.masterVolume,
        bgmVolume: this.bgmVolume,
        sfxVolume: this.sfxVolume,
      };
      window.localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }

  private getEffectiveBgmGain(): number {
    if (this.muted) return 0;
    return Math.max(
      0,
      Math.min(1, BGM_BASE_GAIN * (this.masterVolume / 100) * (this.bgmVolume / 100))
    );
  }

  private getEffectiveSfxScale(): number {
    if (this.muted) return 0;
    return Math.max(
      0,
      Math.min(1, (this.masterVolume / 100) * (this.sfxVolume / 100))
    );
  }

  private syncBgmPlayback() {
    if (!this.bgmAudio) return;
    const gain = this.getEffectiveBgmGain();
    this.bgmAudio.volume = gain;
    if (gain <= 0) {
      this.bgmAudio.pause();
    } else if (this.currentBgm && document.visibilityState !== 'hidden') {
      void this.bgmAudio.play().catch(() => {
        this.pendingBgmUnlock = true;
      });
    }
  }

  public getVolumeSettings(): AudioVolumeSettings {
    return {
      masterVolume: this.masterVolume,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
    };
  }

  public setMasterVolume(percent: number) {
    this.masterVolume = clampPercent(percent, this.masterVolume);
    this.saveVolumeSettings();
    this.syncBgmPlayback();
  }

  public setBgmVolume(percent: number) {
    this.bgmVolume = clampPercent(percent, this.bgmVolume);
    this.saveVolumeSettings();
    this.syncBgmPlayback();
  }

  public setSfxVolume(percent: number) {
    this.sfxVolume = clampPercent(percent, this.sfxVolume);
    this.saveVolumeSettings();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    this.syncBgmPlayback();
    if (muted) {
      for (const id of this.scheduledTimers) {
        window.clearTimeout(id);
      }
      this.scheduledTimers.clear();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  // ============================================================
  // Background Music (6 seamless looping tracks)
  // ============================================================
  public playBgm(track: BgmTrackKey | null) {
    if (typeof window === 'undefined') return;
    if (track === null) {
      this.stopBgm();
      return;
    }

    if (this.currentBgm === track && this.bgmAudio) {
      this.bgmAudio.volume = this.getEffectiveBgmGain();
      if (
        this.getEffectiveBgmGain() > 0 &&
        this.bgmAudio.paused &&
        document.visibilityState !== 'hidden'
      ) {
        void this.bgmAudio.play().catch(() => {
          this.pendingBgmUnlock = true;
        });
      }
      return;
    }

    const src = resolvePublicUrl(BGM_TRACK_PATHS[track]);
    this.currentBgm = track;

    if (!this.bgmAudio) {
      this.bgmAudio = new Audio();
      this.bgmAudio.loop = true;
      this.bgmAudio.preload = 'auto';
    }

    this.bgmAudio.pause();
    this.bgmAudio.src = src;
    this.bgmAudio.currentTime = 0;
    const gain = this.getEffectiveBgmGain();
    this.bgmAudio.volume = gain;

    if (gain > 0 && document.visibilityState !== 'hidden') {
      void this.bgmAudio.play().catch(() => {
        this.pendingBgmUnlock = true;
      });
    }
  }

  public stopBgm() {
    this.currentBgm = null;
    this.pendingBgmUnlock = false;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.currentTime = 0;
    }
  }

  // ============================================================
  // Low-latency MP3 buffer decoding & playback
  // ============================================================
  private async loadAudioBuffer(url: string): Promise<AudioBuffer | null> {
    const existing = this.bufferCache.get(url);
    if (existing) return existing;
    const inflight = this.loadingBuffers.get(url);
    if (inflight) return inflight;

    const task = (async () => {
      try {
        const ctx = this.ensureContext();
        if (!ctx) return null;
        const res = await fetch(url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingBuffers.delete(url);
      }
    })();

    this.loadingBuffers.set(url, task);
    return task;
  }

  private playUrl(rawUrl: string, volume = 0.78): boolean {
    const scaledVolume = Math.max(0, Math.min(1, volume * this.getEffectiveSfxScale()));
    if (scaledVolume <= 0 || !rawUrl) return true;
    const url = resolvePublicUrl(rawUrl);

    const ctx = this.ensureContext();
    if (ctx) {
      const cached = this.bufferCache.get(url);
      if (cached) {
        try {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = cached;
          gain.gain.value = scaledVolume;
          source.connect(gain);
          gain.connect(ctx.destination);
          source.start(0);
          return true;
        } catch {
          // Fall through to HTMLAudioElement
        }
      } else {
        // Trigger decode so subsequent hits are <5ms; play immediate HTMLAudio for this first call
        void this.loadAudioBuffer(url);
      }
    }

    try {
      const audio = new Audio(url);
      audio.volume = scaledVolume;
      void audio.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  private playCustomOrPath(slot: AudioSlotKey, fallbackPath: string, volume = 0.8): boolean {
    if (this.muted) return true;
    const hasOverride = Boolean(getAssetPack().audio[slot]);
    const src = hasOverride ? resolveAudioSrc(slot) : resolvePublicUrl(fallbackPath);
    if (!src) return false;
    return this.playUrl(src, volume);
  }

  private scheduleDelayed(delayMs: number, fn: () => void) {
    if (this.muted || typeof window === 'undefined') return;
    const timerId = window.setTimeout(() => {
      this.scheduledTimers.delete(timerId);
      if (!this.muted) fn();
    }, delayMs);
    this.scheduledTimers.add(timerId);
  }

  public preloadCommonSfx() {
    if (typeof window === 'undefined') return;
    const core = [
      SFX_PATHS.drawStart,
      SFX_PATHS.castX1,
      SFX_PATHS.castX2,
      SFX_PATHS.castX3,
      SFX_PATHS.castNoTarget,
      SFX_PATHS.runeBurn,
      SFX_PATHS.enemyDeath,
      SFX_PATHS.multiKill,
      SFX_PATHS.uiClick,
      SFX_PATHS.tileRotate,
    ];
    for (const p of core) {
      void this.loadAudioBuffer(resolvePublicUrl(p));
    }
  }

  // ============================================================
  // 1. Vẽ ấn (10 files)
  // ============================================================
  public playDrawStart() {
    this.playUrl(SFX_PATHS.drawStart, 0.55);
  }

  public playCorrectCast(killCount: number) {
    if (getAssetPack().audio.sfx_correct) {
      this.playCustomOrPath('sfx_correct', SFX_PATHS.castX1, 0.82);
      return;
    }
    const path =
      killCount >= 5
        ? SFX_PATHS.castX5
        : killCount === 4
        ? SFX_PATHS.castX4
        : killCount === 3
        ? SFX_PATHS.castX3
        : killCount === 2
        ? SFX_PATHS.castX2
        : SFX_PATHS.castX1;
    this.playUrl(path, 0.82);
  }

  public playNoTargetCast() {
    this.playUrl(SFX_PATHS.castNoTarget, 0.68);
  }

  public playWrongGesture() {
    this.playCustomOrPath('sfx_wrong', '/assets/final/audio/sfx/ve-an/sfx_wrong.mp3', 0.72);
  }

  public playRuneBurn() {
    this.playUrl(SFX_PATHS.runeBurn, 0.68);
  }

  // ============================================================
  // 2. Yêu quái (3 files)
  // ============================================================
  public playEnemyDeath() {
    this.playUrl(SFX_PATHS.enemyDeath, 0.74);
  }

  public playMultiKill() {
    // Played after a short beat so it doesn't mask cast_correct_xN
    this.scheduleDelayed(115, () => {
      this.playUrl(SFX_PATHS.multiKill, 0.84);
    });
  }

  public playDrumHit() {
    this.playCustomOrPath('sfx_drumHit', '/assets/final/audio/sfx/yeu-quai/sfx_drumHit.mp3', 0.88);
  }

  // ============================================================
  // 3. Tụ khí & Pháp khí (6 files)
  // ============================================================
  public playFeverReady() {
    this.playUrl(SFX_PATHS.feverReady, 0.8);
  }

  public playItemActivate(itemId?: string) {
    if (getAssetPack().audio.sfx_item) {
      this.playCustomOrPath('sfx_item', '/assets/final/audio/sfx/phap-khi/sfx_item.mp3', 0.85);
      return;
    }
    const path =
      itemId === 'IT01'
        ? SFX_PATHS.itemIT01
        : itemId === 'IT02'
        ? SFX_PATHS.itemIT02
        : itemId === 'IT03'
        ? SFX_PATHS.itemIT03
        : itemId === 'IT04'
        ? SFX_PATHS.itemIT04
        : '/assets/final/audio/sfx/phap-khi/sfx_item.mp3';
    this.playUrl(path, 0.85);
  }

  // ============================================================
  // 4. Boss Xương Cuồng (9 files)
  // ============================================================
  public playBossSummon() {
    this.playUrl(SFX_PATHS.bossSummon, 0.78);
  }

  public playBossTelegraph() {
    this.playCustomOrPath('sfx_telegraph', '/assets/final/audio/sfx/boss/sfx_telegraph.mp3', 0.85);
  }

  public playBossLacVuBird() {
    this.playUrl(SFX_PATHS.bossLacVuBird, 0.78);
  }

  public playBossRootImpact() {
    this.playUrl(SFX_PATHS.bossRootImpact, 0.88);
  }

  public playInterruptSuccess() {
    this.playUrl(SFX_PATHS.bossInterruptSuccess, 0.86);
  }

  public playBossSealUnlock() {
    this.playUrl(SFX_PATHS.bossSealUnlock, 0.78);
  }

  public playBossHurt() {
    this.playUrl(SFX_PATHS.bossHurt, 0.78);
  }

  public playBossPhaseTransition() {
    this.playUrl(SFX_PATHS.bossPhaseTransition, 0.84);
  }

  public playBossFinisher() {
    this.playUrl(SFX_PATHS.bossFinisher, 0.88);
  }

  // ============================================================
  // 5. Giao diện & Kết quả (12 files)
  // ============================================================
  public playUiClick() {
    this.playUrl(SFX_PATHS.uiClick, 0.65);
  }

  public playPanelOpen() {
    this.playUrl(SFX_PATHS.uiPanelOpen, 0.7);
  }

  public playPanelClose() {
    this.playUrl(SFX_PATHS.uiPanelClose, 0.68);
  }

  public playTutorialCue() {
    this.playUrl(SFX_PATHS.uiDialogueCue, 0.72);
  }

  public playUiPurchase() {
    this.playUrl(SFX_PATHS.uiPurchase, 0.82);
  }

  public playUiError() {
    this.playUrl(SFX_PATHS.uiError, 0.72);
  }

  public playUiEquip() {
    this.playUrl(SFX_PATHS.uiEquip, 0.75);
  }

  public playVictoryStar(starIndex: 1 | 2 | 3) {
    const path =
      starIndex === 1
        ? SFX_PATHS.uiStar1
        : starIndex === 2
        ? SFX_PATHS.uiStar2
        : SFX_PATHS.uiStar3;
    this.playUrl(path, 0.82);
  }

  public playVictory() {
    this.playCustomOrPath('sfx_victory', '/assets/final/audio/sfx/giao-dien/sfx_victory.mp3', 0.84);
  }

  public playDefeat() {
    this.playCustomOrPath('sfx_defeat', '/assets/final/audio/sfx/giao-dien/sfx_defeat.mp3', 0.84);
  }

  // ============================================================
  // 6. Minigame Nối Mạch (3 files)
  // ============================================================
  public playTileRotate() {
    this.playUrl(SFX_PATHS.tileRotate, 0.72);
  }

  public playTileConnect() {
    this.playUrl(SFX_PATHS.tileConnect, 0.78);
  }

  public playRestorationComplete() {
    this.playUrl(SFX_PATHS.restorationComplete, 0.86);
  }
}

export const audioManager = new AudioEngine();
