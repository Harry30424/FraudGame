(() => {
  const PASS_SCORE = 60;
  const POINTS_PER_CORRECT = 10;
  const FLAWS = ['子網域', '錯字', '短網址'];

  // DOM References
  const startScreen = document.getElementById('startScreen');
  const gameScreen = document.getElementById('gameScreen');
  const resultScreen = document.getElementById('resultScreen');

  const hudStats = document.getElementById('hudStats');
  const scoreTrackWrap = document.getElementById('scoreTrackWrap');
  const roundCounter = document.getElementById('roundCounter');
  const scoreValue = document.getElementById('scoreValue');
  const passStatusBadge = document.getElementById('passStatusBadge');
  const timerPill = document.getElementById('timerPill');
  const timerValue = document.getElementById('timerValue');
  const timerBar = document.getElementById('timerBar');

  const maxScoreLabel = document.getElementById('maxScoreLabel');
  const scoreFill = document.getElementById('scoreFill');
  const passLine = document.getElementById('passLine');

  const challengeCard = document.getElementById('challengeCard');
  const categoryBadge = document.getElementById('categoryBadge');
  const roundHint = document.getElementById('roundHint');
  const scenarioTitle = document.getElementById('scenarioTitle');
  const scenarioDesc = document.getElementById('scenarioDesc');
  const itemsGrid = document.getElementById('itemsGrid');
  const selectionSummary = document.getElementById('selectionSummary');

  const startBtn = document.getElementById('startBtn');
  const submitRoundBtn = document.getElementById('submitRoundBtn');
  const nextRoundBtn = document.getElementById('nextRoundBtn');
  const retryBtn = document.getElementById('retryBtn');
  const backHomeBtn = document.getElementById('backHomeBtn');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundToggleIcon = document.getElementById('soundToggleIcon');
  const soundToggleText = document.getElementById('soundToggleText');

  const resultCard = document.getElementById('resultCard');
  const resultEmblem = document.getElementById('resultEmblem');
  const resultStatusTag = document.getElementById('resultStatusTag');
  const resultTitle = document.getElementById('resultTitle');
  const resultSubtitle = document.getElementById('resultSubtitle');
  const finalScore = document.getElementById('finalScore');
  const finalCorrect = document.getElementById('finalCorrect');
  const finalRank = document.getElementById('finalRank');
  const resultBreakdown = document.getElementById('resultBreakdown');

  // Game State
  let rounds = [];
  let currentRoundIdx = 0;
  let score = 0;
  let totalItemsCount = 0;
  let totalCorrectItems = 0;
  let selections = {};
  let roundSubmitted = false;
  let timerId = null;
  let timeLeft = 0;
  let roundHistory = [];

  function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function showScreen(screen) {
    [startScreen, gameScreen, resultScreen].forEach((el) => el.classList.remove('active'));
    screen.classList.add('active');
  }

  /**
   * Generates a crisp, deterministic 21x21 QR-style SVG from a seed string.
   */
  function createQrSvg(seed) {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r, c) => {
      const inTopLeft = r < 7 && c < 7;
      const inTopRight = r < 7 && c >= size - 7;
      const inBottomLeft = r >= size - 7 && c < 7;
      return inTopLeft || inTopRight || inBottomLeft;
    };

    const finderPixel = (r, c) => {
      const lr = r >= size - 7 ? r - (size - 7) : r;
      const lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let filled = false;
        if (isFinder(r, c)) {
          filled = finderPixel(r, c);
        } else if (r === 6 || c === 6) {
          filled = (r + c) % 2 === 0;
        } else {
          hash ^= (r * 31 + c * 17);
          hash = Math.imul(hash, 16777619);
          filled = ((hash >>> 0) % 100) < 48;
        }
        if (filled) {
          rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a"/>`;
        }
      }
    }

    return `<svg class="qr-canvas" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-label="QR Code 預覽">${rects}</svg>`;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDisplayWithHighlight(text, highlightPart, reveal) {
    if (!reveal || !highlightPart) return escapeHtml(text);
    const idx = text.indexOf(highlightPart);
    if (idx === -1) return escapeHtml(text);
    const before = escapeHtml(text.slice(0, idx));
    const mid = escapeHtml(text.slice(idx, idx + highlightPart.length));
    const after = escapeHtml(text.slice(idx + highlightPart.length));
    return `${before}<span class="flaw-highlight">${mid}</span>${after}`;
  }

  function updateHud() {
    const maxScore = totalItemsCount * POINTS_PER_CORRECT;
    roundCounter.textContent = `${Math.min(currentRoundIdx + 1, rounds.length)} / ${rounds.length}`;
    scoreValue.textContent = score;
    maxScoreLabel.textContent = `${maxScore} 分`;

    const pct = maxScore > 0 ? Math.min(100, (score / maxScore) * 100) : 0;
    scoreFill.style.width = `${pct}%`;

    const passPct = maxScore > 0 ? Math.min(100, (PASS_SCORE / maxScore) * 100) : 50;
    passLine.style.left = `${passPct}%`;

    if (score >= PASS_SCORE) {
      passStatusBadge.textContent = '已達 60 分及格！';
      passStatusBadge.classList.add('passed');
    } else {
      passStatusBadge.textContent = `目標 ${PASS_SCORE} 分及格`;
      passStatusBadge.classList.remove('passed');
    }
  }

  function startGame() {
    rounds = GAME_ROUNDS.map((r) => ({
      ...r,
      items: shuffleArray(r.items)
    }));
    currentRoundIdx = 0;
    score = 0;
    totalItemsCount = rounds.reduce((acc, r) => acc + r.items.length, 0);
    totalCorrectItems = 0;
    roundHistory = [];

    hudStats.hidden = false;
    scoreTrackWrap.hidden = false;
    showScreen(gameScreen);
    updateHud();
    renderRound();
  }

  function renderRound() {
    stopTimer();
    roundSubmitted = false;
    selections = {};

    const round = rounds[currentRoundIdx];
    round.items.forEach((item) => {
      selections[item.id] = { verdict: null, flaw: null };
    });

    // Re-trigger card pop-in animation
    challengeCard.style.animation = 'none';
    challengeCard.offsetHeight;
    challengeCard.style.animation = '';

    categoryBadge.textContent = round.categoryLabel;
    roundHint.textContent = `共 ${round.items.length} 組比對項目・每成功標註 +10 分`;
    scenarioTitle.textContent = round.title;
    scenarioDesc.textContent = round.description;

    submitRoundBtn.hidden = false;
    submitRoundBtn.disabled = true;
    nextRoundBtn.hidden = true;

    renderItems(round, false);
    updateSelectionSummary(round);
    updateHud();
    startTimer(round.timeLimit);
  }

  function renderItems(round, reveal) {
    itemsGrid.innerHTML = '';

    round.items.forEach((item, idx) => {
      const sel = selections[item.id];
      const card = document.createElement('div');
      card.className = 'compare-item';
      card.dataset.itemId = item.id;

      let mediaHtml = '';
      const formattedText = formatDisplayWithHighlight(
        item.display,
        item.highlightPart,
        reveal && !item.isSafe
      );

      if (round.type === 'qr') {
        mediaHtml = `
          <div class="qr-preview-box">
            ${createQrSvg(item.qrSeed || item.display)}
            <span class="qr-redirect-label">掃碼轉址預覽</span>
          </div>
          <div class="code-display">${formattedText}</div>
        `;
      } else if (round.type === 'support') {
        mediaHtml = `
          <div class="support-meta">
            <span class="support-name">${escapeHtml(item.supportTitle || '客服資訊')}</span>
            <div class="code-display">${formattedText}</div>
          </div>
        `;
      } else {
        mediaHtml = `<div class="code-display">${formattedText}</div>`;
      }

      const showFlawPicker = sel.verdict === 'suspicious';

      card.innerHTML = `
        <div class="item-header">
          <span class="item-index">選項 ${idx + 1}</span>
          <span class="points-float" hidden></span>
        </div>
        <div class="item-media">${mediaHtml}</div>
        <div class="verdict-row">
          <button type="button" class="verdict-btn ${sel.verdict === 'safe' ? 'active-safe' : ''}" data-action="safe" ${reveal ? 'disabled' : ''}>
            ✓ 安全
          </button>
          <button type="button" class="verdict-btn ${sel.verdict === 'suspicious' ? 'active-suspicious' : ''}" data-action="suspicious" ${reveal ? 'disabled' : ''}>
            ⚠ 可疑
          </button>
        </div>
        <div class="flaw-picker ${showFlawPicker ? 'visible' : ''}">
          <span class="flaw-picker-label">請標註破綻類型：</span>
          <div class="flaw-options">
            ${FLAWS.map(
              (f) => `
              <button type="button" class="flaw-btn ${sel.flaw === f ? 'active' : ''}" data-flaw="${f}" ${reveal ? 'disabled' : ''}>
                ${f}
              </button>
            `
            ).join('')}
          </div>
        </div>
        <div class="item-feedback"></div>
      `;

      // Wire events
      card.querySelectorAll('.verdict-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (roundSubmitted) return;
          const action = btn.dataset.action;
          if (action === 'safe') {
            SoundFX.playSafe();
          } else {
            SoundFX.playSuspicious();
          }
          selections[item.id].verdict = action;
          if (action === 'safe') {
            selections[item.id].flaw = null;
          }
          syncCardUI(card, item.id);
          updateSelectionSummary(round);
        });
      });

      card.querySelectorAll('.flaw-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (roundSubmitted) return;
          SoundFX.playTag();
          selections[item.id].flaw = btn.dataset.flaw;
          syncCardUI(card, item.id);
          updateSelectionSummary(round);
        });
      });

      itemsGrid.appendChild(card);
    });
  }

  function syncCardUI(card, itemId) {
    const sel = selections[itemId];
    const safeBtn = card.querySelector('[data-action="safe"]');
    const suspBtn = card.querySelector('[data-action="suspicious"]');
    const flawPicker = card.querySelector('.flaw-picker');

    safeBtn.classList.toggle('active-safe', sel.verdict === 'safe');
    suspBtn.classList.toggle('active-suspicious', sel.verdict === 'suspicious');
    flawPicker.classList.toggle('visible', sel.verdict === 'suspicious');

    card.querySelectorAll('.flaw-btn').forEach((btn) => {
      btn.classList.toggle('active', sel.flaw === btn.dataset.flaw);
    });
  }

  function isItemComplete(sel) {
    if (sel.verdict === 'safe') return true;
    if (sel.verdict === 'suspicious' && sel.flaw) return true;
    return false;
  }

  function updateSelectionSummary(round) {
    const completed = round.items.filter((item) => isItemComplete(selections[item.id])).length;
    const total = round.items.length;
    selectionSummary.textContent = `已完成 ${completed} / ${total} 組判定`;
    submitRoundBtn.disabled = completed < total;
  }

  function startTimer(seconds) {
    timeLeft = seconds;
    renderTimer(seconds);

    timerId = setInterval(() => {
      timeLeft -= 1;
      renderTimer(seconds);
      if (timeLeft > 0) {
        SoundFX.playClockTick(timeLeft <= 7);
      } else {
        stopTimer();
        SoundFX.playTimeUpBell();
        submitRound(true);
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function renderTimer(totalSeconds) {
    const clamped = Math.max(0, timeLeft);
    timerValue.textContent = `${clamped}s`;
    const pct = totalSeconds > 0 ? (clamped / totalSeconds) * 100 : 0;
    timerBar.style.width = `${pct}%`;

    const isUrgent = clamped <= 7;
    timerPill.classList.toggle('urgent', isUrgent);
    timerBar.classList.toggle('urgent', isUrgent);
  }

  function evaluateItem(item, sel) {
    if (item.isSafe) {
      return sel.verdict === 'safe';
    }
    return sel.verdict === 'suspicious' && sel.flaw === item.flaw;
  }

  function submitRound(isTimeout = false) {
    if (roundSubmitted) return;
    roundSubmitted = true;
    stopTimer();

    const round = rounds[currentRoundIdx];
    let roundPoints = 0;
    let roundCorrectCount = 0;

    // Re-render with flaw highlights revealed
    renderItems(round, true);

    round.items.forEach((item) => {
      const sel = selections[item.id];
      const ok = evaluateItem(item, sel);
      const card = itemsGrid.querySelector(`[data-item-id="${item.id}"]`);
      const floatBadge = card.querySelector('.points-float');
      const feedbackEl = card.querySelector('.item-feedback');

      if (ok) {
        roundPoints += POINTS_PER_CORRECT;
        roundCorrectCount += 1;
        card.classList.add('is-correct');
        floatBadge.textContent = '+10 分';
        floatBadge.classList.add('gain');
        feedbackEl.classList.add('ok');
      } else {
        card.classList.add('is-wrong');
        floatBadge.textContent = '+0 分';
        floatBadge.classList.add('miss');
        feedbackEl.classList.add('err');
      }

      floatBadge.hidden = false;
      feedbackEl.classList.add('visible');
      feedbackEl.textContent = item.explanation;
    });

    score += roundPoints;
    totalCorrectItems += roundCorrectCount;

    roundHistory.push({
      title: round.title,
      category: round.categoryLabel,
      correct: roundCorrectCount,
      total: round.items.length,
      points: roundPoints,
      timedOut: isTimeout
    });

    updateHud();

    selectionSummary.textContent = isTimeout
      ? `時間到自動結算！本題獲得 +${roundPoints} 分`
      : `本題結算完成：答對 ${roundCorrectCount} / ${round.items.length} 組，獲得 +${roundPoints} 分`;

    submitRoundBtn.hidden = true;
    nextRoundBtn.hidden = false;
    nextRoundBtn.textContent =
      currentRoundIdx < rounds.length - 1 ? '下一張卡片 →' : '查看最終成績 →';
  }

  function nextRound() {
    if (currentRoundIdx < rounds.length - 1) {
      currentRoundIdx += 1;
      renderRound();
    } else {
      showResult();
    }
  }

  function getRankTitle(finalPts) {
    if (finalPts >= 120) return '火眼金睛防詐神探';
    if (finalPts >= 90) return '資深防詐警覺者';
    if (finalPts >= PASS_SCORE) return '防詐見習合格員';
    return '仍需加強警覺';
  }

  function showResult() {
    stopTimer();
    const passed = score >= PASS_SCORE;

    resultCard.classList.remove('passed', 'failed');
    resultCard.classList.add(passed ? 'passed' : 'failed');

    if (passed) {
      resultEmblem.textContent = '🏆';
      resultStatusTag.textContent = 'PASS・通過防詐考驗';
      resultTitle.textContent = '恭喜通過防詐遊戲！';
      resultSubtitle.textContent =
        '你成功識破多數高度相似的網址、QR Code 轉址與假客服陷阱，具備優秀的反詐騙警覺力！';
    } else {
      resultEmblem.textContent = '⚠️';
      resultStatusTag.textContent = '未達 60 分及格標準';
      resultTitle.textContent = '差一點就及格了！';
      resultSubtitle.textContent =
        '詐騙集團常利用子網域、形近錯字與短網址混淆視聽，建議再挑戰一次熟悉破綻！';
    }

    finalScore.textContent = `${score} 分`;
    finalCorrect.textContent = `${totalCorrectItems} / ${totalItemsCount}`;
    finalRank.textContent = getRankTitle(score);

    resultBreakdown.innerHTML = roundHistory
      .map(
        (h, i) => `
      <div class="breakdown-row">
        <span><strong>第 ${i + 1} 關｜${escapeHtml(h.category)}</strong> — ${escapeHtml(h.title)}</span>
        <span>答對 ${h.correct}/${h.total} 組（+${h.points} 分）${h.timedOut ? ' ⏱超時' : ''}</span>
      </div>
    `
      )
      .join('');

    showScreen(resultScreen);
  }

  function backToHome() {
    stopTimer();
    hudStats.hidden = true;
    scoreTrackWrap.hidden = true;
    showScreen(startScreen);
  }

  // Event Listeners
  startBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.playStart();
    startGame();
  });
  submitRoundBtn.addEventListener('click', () => {
    SoundFX.playTag();
    submitRound(false);
  });
  nextRoundBtn.addEventListener('click', () => {
    SoundFX.playTag();
    nextRound();
  });
  retryBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.playStart();
    startGame();
  });
  backHomeBtn.addEventListener('click', () => {
    SoundFX.playTag();
    backToHome();
  });
  soundToggleBtn.addEventListener('click', () => {
    const nextMuted = !SoundFX.isMuted();
    SoundFX.setMuted(nextMuted);
    soundToggleBtn.classList.toggle('muted', nextMuted);
    soundToggleBtn.setAttribute('aria-pressed', String(nextMuted));
    soundToggleIcon.textContent = nextMuted ? '🔇' : '🔊';
    soundToggleText.textContent = nextMuted ? '靜音' : '音效開';
    if (!nextMuted) {
      SoundFX.unlock();
      SoundFX.playTag();
    }
  });
})();
