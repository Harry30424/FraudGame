/**
 * Web Audio API 音效合成器（無需外部音檔，支援離線播放）
 * 包含：開始遊玩、安全、可疑、標籤點擊、時鐘滴答聲、倒數結束響鈴
 */
const SoundFX = (() => {
  let ctx = null;
  let muted = false;
  let tickToggle = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureContext();
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
  }

  function isMuted() {
    return muted;
  }

  function playTone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    duration = 0.1,
    volume = 0.15,
    delay = 0
  }) {
    const audio = ensureContext();
    if (!audio) return;

    const start = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  /** 開始遊玩按鈕音效：清亮雙音上揚 */
  function playStart() {
    playTone({ freq: 523.25, endFreq: 587.33, type: 'triangle', duration: 0.09, volume: 0.18, delay: 0 });
    playTone({ freq: 659.25, endFreq: 783.99, type: 'triangle', duration: 0.14, volume: 0.2, delay: 0.07 });
  }

  /** 點選「安全」按鈕音效：柔和清脆確認音 */
  function playSafe() {
    playTone({ freq: 587.33, type: 'sine', duration: 0.08, volume: 0.16, delay: 0 });
    playTone({ freq: 880, type: 'sine', duration: 0.11, volume: 0.14, delay: 0.05 });
  }

  /** 點選「可疑」按鈕音效：俐落警示按鍵音 */
  function playSuspicious() {
    playTone({ freq: 420, endFreq: 310, type: 'triangle', duration: 0.1, volume: 0.18, delay: 0 });
    playTone({ freq: 330, type: 'sine', duration: 0.09, volume: 0.12, delay: 0.06 });
  }

  /** 破綻標籤 / 一般按鈕音效 */
  function playTag() {
    playTone({ freq: 640, endFreq: 520, type: 'sine', duration: 0.055, volume: 0.1, delay: 0 });
  }

  /** 倒數計時時鐘滴答音效（tick-tock 交替） */
  function playClockTick(isUrgent = false) {
    const audio = ensureContext();
    if (!audio) return;

    tickToggle = !tickToggle;
    const baseFreq = tickToggle ? (isUrgent ? 1320 : 1080) : (isUrgent ? 1020 : 840);
    const vol = isUrgent ? 0.16 : 0.09;

    // Short percussive click + woody resonance
    playTone({
      freq: baseFreq,
      endFreq: baseFreq * 0.45,
      type: 'triangle',
      duration: 0.032,
      volume: vol
    });
  }

  /** 倒數結束響鈴（清脆金屬雙響鈴聲） */
  function playTimeUpBell() {
    const audio = ensureContext();
    if (!audio) return;

    const ringBurst = (offset) => {
      // Metallic bell partials
      playTone({ freq: 1046.5, type: 'sine', duration: 0.42, volume: 0.2, delay: offset });
      playTone({ freq: 1567.98, type: 'sine', duration: 0.36, volume: 0.12, delay: offset });
      playTone({ freq: 2093.0, type: 'triangle', duration: 0.28, volume: 0.07, delay: offset });
    };

    ringBurst(0);
    ringBurst(0.22);
    ringBurst(0.44);
  }

  return {
    unlock,
    setMuted,
    isMuted,
    playStart,
    playSafe,
    playSuspicious,
    playTag,
    playClockTick,
    playTimeUpBell
  };
})();
