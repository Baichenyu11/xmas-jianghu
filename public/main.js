(function () {
  'use strict';

  /* ========================================================================
     基础工具
     ======================================================================== */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const prefersReduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const pad2 = (n) => String(n).padStart(2, '0');
  const CN_NUM = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌'];
  const TAU = Math.PI * 2;

  const STORAGE = {
    profile: 'xmas-jianghu-profile-v1',
    state: 'xmas-jianghu-state-v1'
  };

  function readJSON(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* 无痕模式或存储已满时静默降级，不影响体验 */
    }
  }

  function removeKey(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      /* ignore */
    }
  }

  /* ========================================================================
     文案与数据
     ======================================================================== */

  const DEFAULTS = {
    to: '小玉晗',
    from: '小瑾宸',
    place: '汴京',
    letter: [
      '圣诞快乐呀。',
      '写这封信的时候，窗外还没有下雪，但我突然很想把一整个江湖的雪都送给你。于是，有了这个小地方。',
      '谢谢你出现在我的江湖里。愿你接下来的每一天，下本都有好掉落，抽卡都有好运气，抬头都能遇见好风景；也愿你在现实里，被认真对待，被温柔偏爱，平安喜乐，万事胜意。',
      '新的一岁，如果有什么想去的地方、想做的事、想吃的店，记得叫上我。',
      'Merry Christmas，我们雪里见。'
    ].join('\n\n'),
    quote: '愿你三冬暖，春不寒；愿你天黑有灯，下雨有伞。'
  };

  const MEMORIES = [
    { icon: 'i-snow', title: '一起看过一场雪', desc: '不管是在汴京，还是在屏幕这头。' },
    { icon: 'i-sword', title: '一起下过一次本', desc: '翻车也笑，通关更值得记。' },
    { icon: 'i-camera', title: '一起拍过一张照', desc: '风景会旧，照片里的开心不会。' },
    { icon: 'i-cloud', title: '一起发过一阵呆', desc: '什么也不做，也很好。' },
    { icon: 'i-moon', title: '一起熬过一次夜', desc: '第二天的黑眼圈，是快乐的证据。' },
    { icon: 'i-map', title: '一起迷过一次路', desc: '江湖这么大，走错也是风景。' },
    { icon: 'i-chat', title: '一起吐槽过一句', desc: '有些话，只适合讲给懂的人听。' },
    { icon: 'i-calendar', title: '约好下次还要一起', desc: '这一条，留给以后慢慢点亮。' }
  ];

  const FORTUNES = [
    { rank: '上上签', title: '雪夜逢金', poem: '雪落千山白，今朝好运来。', good: '下本 · 抽卡 · 喝热奶茶', bad: '犹豫 · 熬夜 · 空着肚子', lucky: '热奶茶' },
    { rank: '上上签', title: '好事成双', poem: '灯花昨夜报，喜事今朝双。', good: '组队 · 合影 · 分享好消息', bad: '单排 · 想太多', lucky: '红围巾' },
    { rank: '上上签', title: '欧气满格', poem: '金光乍现处，正是得意时。', good: '开箱 · 强化 · 大胆一试', bad: '上头 · 和别人比较', lucky: '平安果' },
    { rank: '上签', title: '良人同行', poem: '江湖路远，有人并肩。', good: '闲聊 · 看风景 · 见想见的人', bad: '独行 · 口是心非', lucky: '小灯笼' },
    { rank: '上签', title: '柳暗花明', poem: '山重水复后，忽见一枝春。', good: '探索 · 尝试 · 换个心情', bad: '钻牛角尖 · 否定自己', lucky: '糖炒栗子' },
    { rank: '上上签', title: '岁岁平安', poem: '一岁一礼，一寸欢喜。', good: '早睡 · 许愿 · 吃顿好的', bad: '焦虑 · 忘记夸自己', lucky: '热可可' }
  ];

  const GIFTS = [
    {
      tag: '01', kicker: 'CHRISTMAS GIFT · No.01', icon: 'i-cup', title: '冬日暖手礼', type: '热饮券',
      desc: '凭此券兑换一杯热饮，口味你选，加料我请。冬天很冷，但你手里得有杯热的。',
      valid: '这个冬天', note: '截图有效，当面兑现。',
      wrap: '#c2483e', wrap2: '#8c252b', wrapHi: '#e06a5a', ribbon: '#f2cf93'
    },
    {
      tag: '02', kicker: 'CHRISTMAS GIFT · No.02', icon: 'i-bolt', title: '江湖救急礼', type: '随叫随到券',
      desc: '缺人打本、拍照、看风景，或者只是想找个人说说话，喊一声就到。',
      valid: '一直有效', note: '不限次数，但请放心麻烦我。',
      wrap: '#2f6252', wrap2: '#183c35', wrapHi: '#4a8570', ribbon: '#f0d29b'
    },
    {
      tag: '03', kicker: 'CHRISTMAS GIFT · No.03', icon: 'i-heart-chat', title: '烦恼清零礼', type: '树洞营业券',
      desc: '想吐槽、想碎碎念的时候，随时营业。不评判、不讲道理，只站你这边。',
      valid: '不限时', note: '秘密进了树洞，就到此为止。',
      wrap: '#2f5d80', wrap2: '#16344d', wrapHi: '#568bb0', ribbon: '#f3d9a8'
    },
    {
      tag: '04', kicker: 'CHRISTMAS GIFT · No.04', icon: 'i-wish', title: '心想事成礼', type: '许愿券',
      desc: '许一个不太离谱的小愿望，我来认真实现。至于多离谱算离谱——你说了算。',
      valid: '圣诞节起一年', note: '许愿时请大声一点，圣诞老人也在听。',
      wrap: '#d3a35e', wrap2: '#956633', wrapHi: '#f2d39c', ribbon: '#b13234'
    },
    {
      tag: '05', kicker: 'CHRISTMAS GIFT · No.05', icon: 'i-sparkle', title: '开心加倍礼', type: '夸夸券',
      desc: '凭此券兑换真诚夸奖十分钟，不带重样，不许反驳。',
      valid: '随时', note: '本券最终解释权归你，夸得不够好可以续杯。',
      wrap: '#7a3b63', wrap2: '#47213d', wrapHi: '#a55b89', ribbon: '#f1cd91'
    },
    {
      tag: '压轴', kicker: 'THE LAST GIFT · FOR YOU', icon: 'i-letter', title: '压轴礼 · 只给你', type: '一封信',
      desc: '这只礼匣里没有券，只有一封想慢慢说给你听的信。它已经在下面等你了。',
      valid: '永久', note: '读完信，还可以生成一张专属雪夜贺卡带走。',
      final: true,
      wrap: '#d9a35f', wrap2: '#9a6937', wrapHi: '#f7d9a4', ribbon: '#b13234'
    }
  ];

  /* ========================================================================
     档案（可定制内容）与进度
     ======================================================================== */

  function cleanLine(value, max, fallback) {
    const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    return text ? text.slice(0, max) : fallback;
  }

  function cleanParagraphs(value, max, fallback) {
    const text = String(value == null ? '' : value)
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (!text) return fallback;
    const clipped = text.slice(0, max).trim();
    return clipped || fallback;
  }

  function normalizeProfile(input) {
    const src = input || {};
    return {
      to: cleanLine(src.to, 12, DEFAULTS.to),
      from: cleanLine(src.from, 16, DEFAULTS.from),
      place: cleanLine(src.place, 8, DEFAULTS.place),
      letter: cleanParagraphs(src.letter, 520, DEFAULTS.letter),
      quote: cleanLine(src.quote, 60, DEFAULTS.quote)
    };
  }

  function encodeProfile(data) {
    try {
      const json = JSON.stringify({
        v: 1,
        to: data.to,
        from: data.from,
        place: data.place,
        letter: data.letter,
        quote: data.quote
      });
      const bytes = new TextEncoder().encode(json);
      let binary = '';
      bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
      });
      return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (err) {
      return '';
    }
  }

  function decodeProfile(token) {
    try {
      if (!token || typeof token !== 'string') return null;
      const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const binary = window.atob(padded);
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
      const data = JSON.parse(new TextDecoder().decode(bytes));
      return data && typeof data === 'object' ? data : null;
    } catch (err) {
      return null;
    }
  }

  let profile = normalizeProfile(Object.assign({}, DEFAULTS, readJSON(STORAGE.profile) || {}));

  // 支持专属链接：?d=...（携带完整定制内容），以及 ?to=小名&from=我的名字 这类简短参数
  let giftLinkApplied = false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has('d')) {
      const shared = decodeProfile(params.get('d'));
      if (shared) {
        profile = normalizeProfile(Object.assign({}, profile, shared));
        giftLinkApplied = true;
      }
    }
    const overrides = {};
    ['to', 'from', 'place', 'quote'].forEach((key) => {
      const value = params.get(key);
      if (value && value.trim()) overrides[key] = value;
    });
    if (Object.keys(overrides).length) {
      profile = normalizeProfile(Object.assign({}, profile, overrides));
      giftLinkApplied = true;
    }
  } catch (err) {
    /* ignore */
  }

  // 专属链接生效时，整页隐藏「为她定制」入口：这是送出去的一份礼物，不该出现编辑按钮
  document.documentElement.classList.toggle('is-gift', giftLinkApplied);
  if (giftLinkApplied) {
    const giftButtons = [$('#customizeBtn'), $('#customizeBtnFooter')];
    giftButtons.forEach((btn) => { if (btn) btn.setAttribute('hidden', ''); });
  }

  function buildShareLink(data) {
    const url = new URL(window.location.href);
    url.hash = '';
    url.search = '';
    const token = encodeProfile(data);
    if (token) url.searchParams.set('d', token);
    return url.toString();
  }

  function freshState() {
    return {
      memories: MEMORIES.map(() => false),
      fortunes: [],
      gifts: GIFTS.map(() => false),
      letterUnlocked: false
    };
  }

  function loadState() {
    const raw = readJSON(STORAGE.state) || {};
    const next = freshState();
    if (Array.isArray(raw.memories)) {
      next.memories = next.memories.map((_, index) => Boolean(raw.memories[index]));
    }
    if (Array.isArray(raw.fortunes)) {
      next.fortunes = Array.from(new Set(raw.fortunes.filter((n) => Number.isInteger(n) && n >= 0 && n < FORTUNES.length)));
    }
    if (Array.isArray(raw.gifts)) {
      next.gifts = next.gifts.map((_, index) => Boolean(raw.gifts[index]));
    }
    next.letterUnlocked = Boolean(raw.letterUnlocked);
    return next;
  }

  let state = loadState();

  function saveState() {
    writeJSON(STORAGE.state, state);
  }

  /* ========================================================================
     原创八音盒配乐（Web Audio，无外部音频文件）
     ======================================================================== */

  const TONES = {
    C2: 65.41, F2: 87.31, G2: 98.0,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, C6: 1046.5
  };

  // Jingle Bells 主旋律（公有领域），八音盒版本
  const MELODY = [
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['G4', 1], ['C4', 1], ['D4', 1],
    ['E4', 4],
    ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1],
    ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 1],
    ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1],
    ['D4', 2], ['G4', 2],
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['G4', 1], ['C4', 1], ['D4', 1],
    ['E4', 4],
    ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1],
    ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 1],
    ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1],
    ['C4', 4]
  ];

  const CHORDS = {
    C: { bass: 'C2', tones: ['C3', 'G3', 'E4'] },
    F: { bass: 'F2', tones: ['F3', 'A3', 'C4'] },
    G: { bass: 'G2', tones: ['G3', 'B3', 'D4'] }
  };

  const BAR_CHORDS = ['C', 'C', 'C', 'C', 'F', 'C', 'G', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C'];
  const LOOP_BEATS = 64;
  const BEAT_SEC = 0.58;
  const STEP_BEAT = 0.5;

  const MELODY_EVENTS = (() => {
    let cursor = 0;
    return MELODY.map(([name, beats]) => {
      const event = { start: cursor, freq: TONES[name], dur: beats };
      cursor += beats;
      return event;
    });
  })();

  const BAR_EVENTS = BAR_CHORDS.map((name, index) => ({ start: index * 4, chord: CHORDS[name] }));

  const Music = (() => {
    let ctx = null;
    let master = null;
    let dry = null;
    let convolver = null;
    let wet = null;
    let sfxBus = null;
    let playing = false;
    let timer = null;
    let nextTime = 0;
    let beatPos = 0;

    function buildImpulse(context) {
      const length = Math.floor(context.sampleRate * 2.2);
      const buffer = context.createBuffer(2, length, context.sampleRate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = buffer.getChannelData(channel);
        for (let i = 0; i < length; i += 1) {
          const ratio = i / length;
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - ratio, 2.8);
        }
      }
      return buffer;
    }

    function ensure() {
      if (ctx) return true;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      try {
        ctx = new AudioCtor();
        master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);

        dry = ctx.createGain();
        dry.gain.value = 0.88;
        dry.connect(master);

        convolver = ctx.createConvolver();
        convolver.buffer = buildImpulse(ctx);
        wet = ctx.createGain();
        wet.gain.value = 0.3;
        convolver.connect(wet);
        wet.connect(master);

        sfxBus = ctx.createGain();
        sfxBus.gain.value = 0.9;
        sfxBus.connect(ctx.destination);
        return true;
      } catch (err) {
        ctx = null;
        return false;
      }
    }

    function playBell(freq, when, durSec) {
      const life = Math.max(1.5, durSec * 2.1);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(0.112, when + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, when + life);
      env.connect(dry);

      const send = ctx.createGain();
      send.gain.value = 0.55;
      env.connect(send);
      send.connect(convolver);

      [[1, 1], [2, 0.24], [3.01, 0.07]].forEach(([mult, amp]) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq * mult;
        const gain = ctx.createGain();
        gain.gain.value = amp;
        osc.connect(gain);
        gain.connect(env);
        osc.start(when);
        osc.stop(when + life + 0.1);
      });
    }

    function playPad(chord, when) {
      const dur = 4 * BEAT_SEC;
      const padEnv = ctx.createGain();
      padEnv.gain.setValueAtTime(0.0001, when);
      padEnv.gain.linearRampToValueAtTime(0.055, when + 0.9);
      padEnv.gain.setValueAtTime(0.055, when + Math.max(1, dur - 0.6));
      padEnv.gain.linearRampToValueAtTime(0.0001, when + dur + 0.4);

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 900;
      lowpass.Q.value = 0.4;
      lowpass.connect(padEnv);
      padEnv.connect(dry);

      const send = ctx.createGain();
      send.gain.value = 0.6;
      padEnv.connect(send);
      send.connect(convolver);

      chord.tones.forEach((name, index) => {
        const osc = ctx.createOscillator();
        osc.type = index === 0 ? 'triangle' : 'sine';
        osc.frequency.value = TONES[name];
        osc.detune.value = index % 2 === 0 ? -4 : 4;
        const gain = ctx.createGain();
        gain.gain.value = 0.34;
        osc.connect(gain);
        gain.connect(lowpass);
        osc.start(when);
        osc.stop(when + dur + 0.5);
      });

      const bass = ctx.createOscillator();
      bass.type = 'sine';
      bass.frequency.value = TONES[chord.bass];
      const bassGain = ctx.createGain();
      bassGain.gain.setValueAtTime(0.0001, when);
      bassGain.gain.linearRampToValueAtTime(0.095, when + 0.05);
      bassGain.gain.exponentialRampToValueAtTime(0.0001, when + 2.2);
      bass.connect(bassGain);
      bassGain.connect(dry);
      bass.start(when);
      bass.stop(when + 2.4);
    }

    function schedule() {
      if (!playing || !ctx) return;
      while (nextTime < ctx.currentTime + 0.55) {
        const beat = beatPos;
        for (let i = 0; i < MELODY_EVENTS.length; i += 1) {
          const event = MELODY_EVENTS[i];
          if (Math.abs(event.start - beat) < 0.001) {
            playBell(event.freq, nextTime, event.dur * BEAT_SEC);
          }
        }
        for (let i = 0; i < BAR_EVENTS.length; i += 1) {
          const bar = BAR_EVENTS[i];
          if (Math.abs(bar.start - beat) < 0.001) {
            playPad(bar.chord, nextTime);
          }
        }
        nextTime += STEP_BEAT * BEAT_SEC;
        beatPos = (beatPos + STEP_BEAT) % LOOP_BEATS;
      }
      timer = window.setTimeout(schedule, 85);
    }

    function start() {
      if (playing) return;
      if (!ensure()) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.82, now + 0.5);
      playing = true;
      beatPos = 0;
      nextTime = now + 0.18;
      window.clearTimeout(timer);
      schedule();
      updateMusicUI();
    }

    function stop() {
      if (!playing) return;
      playing = false;
      window.clearTimeout(timer);
      timer = null;
      if (ctx && master) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0.0001, now, 0.08);
      }
      updateMusicUI();
    }

    function toggle() {
      if (playing) stop();
      else start();
    }

    function chime(notes, spacing) {
      if (!ensure()) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const gap = typeof spacing === 'number' ? spacing : 0.085;
      const base = ctx.currentTime + 0.02;
      notes.forEach((name, index) => {
        const freq = typeof name === 'number' ? name : TONES[name];
        if (!freq) return;
        const when = base + index * gap;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, when);
        env.gain.linearRampToValueAtTime(0.07, when + 0.008);
        env.gain.exponentialRampToValueAtTime(0.0001, when + 1.05);
        env.connect(sfxBus);
        [[1, 1], [2.01, 0.22]].forEach(([mult, amp]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq * mult;
          const gain = ctx.createGain();
          gain.gain.value = amp;
          osc.connect(gain);
          gain.connect(env);
          osc.start(when);
          osc.stop(when + 1.15);
        });
      });
    }

    return {
      start,
      stop,
      toggle,
      chime,
      isPlaying: () => playing
    };
  })();

  /* ========================================================================
     全屏飘雪
     ======================================================================== */

  const Snow = (() => {
    const canvas = $('#snowCanvas');
    const paperSection = document.getElementById('memories');
    if (!canvas) return { refresh() {} };
    const ctx = canvas.getContext('2d');
    if (!ctx) return { refresh() {} };

    let width = 0;
    let height = 0;
    let flakes = [];
    let petals = [];
    let rafId = null;
    let running = false;
    let isPaper = false;
    let resizeTimer = null;

    const rand = (min, max) => min + Math.random() * (max - min);

    function updateTint() {
      if (!paperSection) return;
      const rect = paperSection.getBoundingClientRect();
      const center = height * 0.5;
      isPaper = rect.top < center && rect.bottom > center;
    }

    function build() {
      const base = Math.max(28, Math.min(84, Math.floor(width / 16)));
      const count = prefersReduced ? Math.min(34, base) : base + (height > 800 ? 14 : 0);
      flakes = [];
      petals = [];
      for (let i = 0; i < count; i += 1) {
        const big = Math.random() > 0.86;
        flakes.push({
          x: rand(0, width),
          y: rand(0, height),
          r: big ? rand(2.3, 3.5) : rand(0.8, 2.1),
          vy: big ? rand(0.34, 0.6) : rand(0.22, 0.68),
          vx: rand(-0.16, 0.2),
          wob: rand(0.3, 0.85),
          phase: rand(0, TAU),
          a: big ? rand(0.42, 0.7) : rand(0.26, 0.7)
        });
      }
      const petalCount = prefersReduced ? 0 : Math.max(4, Math.floor(count * 0.085));
      for (let i = 0; i < petalCount; i += 1) {
        petals.push({
          x: rand(0, width),
          y: rand(0, height),
          r: rand(2.1, 3.8),
          vy: rand(0.22, 0.46),
          vx: rand(0.08, 0.32),
          rot: rand(0, TAU),
          vr: rand(-0.012, 0.012),
          phase: rand(0, TAU),
          a: rand(0.42, 0.72)
        });
      }
    }

    function drawFrame(time) {
      ctx.clearRect(0, 0, width, height);
      const rgb = isPaper ? '116,76,46' : '244,249,255';
      const alphaMul = isPaper ? 0.52 : 1;

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        const x = flake.x + Math.sin(time * 0.00055 * flake.wob + flake.phase) * 12;
        ctx.beginPath();
        ctx.arc(x, flake.y, flake.r, 0, TAU);
        ctx.fillStyle = 'rgba(' + rgb + ',' + (flake.a * alphaMul).toFixed(3) + ')';
        ctx.fill();
        if (!isPaper && flake.r > 2.2) {
          ctx.beginPath();
          ctx.arc(x, flake.y, flake.r * 2.2, 0, TAU);
          ctx.fillStyle = 'rgba(200,228,248,' + (flake.a * 0.08).toFixed(3) + ')';
          ctx.fill();
        }
      }

      for (let i = 0; i < petals.length; i += 1) {
        const petal = petals[i];
        const x = petal.x + Math.sin(time * 0.0009 + petal.phase) * 16;
        ctx.save();
        ctx.translate(x, petal.y);
        ctx.rotate(petal.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, petal.r, petal.r * 0.55, 0, 0, TAU);
        ctx.fillStyle = isPaper ? 'rgba(160,60,52,' + (petal.a * 0.5).toFixed(3) + ')' : 'rgba(214,86,74,' + petal.a.toFixed(3) + ')';
        ctx.fill();
        ctx.restore();
      }
    }

    function tick(time) {
      if (!running) return;
      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.vy;
        flake.x += flake.vx + Math.sin(time * 0.0004 + flake.phase) * 0.18;
        if (flake.y > height + 12) {
          flake.y = -12;
          flake.x = rand(0, width);
        }
        if (flake.x < -20) flake.x = width + 20;
        else if (flake.x > width + 20) flake.x = -20;
      }
      for (let i = 0; i < petals.length; i += 1) {
        const petal = petals[i];
        petal.y += petal.vy;
        petal.x += petal.vx + Math.sin(time * 0.0007 + petal.phase) * 0.3;
        petal.rot += petal.vr;
        if (petal.y > height + 14) {
          petal.y = -14;
          petal.x = rand(-40, width);
        }
        if (petal.x > width + 24) petal.x = -24;
      }
      drawFrame(time);
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (running || prefersReduced) return;
      running = true;
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      updateTint();
      if (!running) drawFrame(0);
    }

    function refresh() {
      updateTint();
      if (!running) drawFrame(0);
    }

    resize();
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 140);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    if (prefersReduced) drawFrame(0);
    else start();

    return { refresh };
  })();

  /* ========================================================================
     通用 UI：轻提示 / 弹窗 / 音乐按钮
     ======================================================================== */

  const toastEl = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-show'), 2600);
  }

  const musicBtn = $('#musicBtn');
  const heroMusicBtn = $('#heroMusicBtn');

  function updateMusicUI() {
    const on = Music.isPlaying();
    if (musicBtn) {
      musicBtn.classList.toggle('is-playing', on);
      musicBtn.setAttribute('aria-pressed', String(on));
      musicBtn.setAttribute('aria-label', on ? '关闭背景音乐' : '开启背景音乐');
    }
    if (heroMusicBtn) {
      heroMusicBtn.textContent = on ? '雪夜留声 · 已开启' : '听，雪落的声音';
    }
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      Music.toggle();
      if (Music.isPlaying()) Music.chime(['E5', 'G5'], 0.09);
    });
  }

  if (heroMusicBtn) {
    heroMusicBtn.addEventListener('click', () => {
      Music.toggle();
      if (Music.isPlaying()) Music.chime(['E5', 'G5'], 0.09);
    });
  }

  function openDialog(dialog) {
    if (!dialog) return;
    document.body.classList.add('is-locked');
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    const drawerEl = $('#customDrawer');
    if (!drawerEl || !drawerEl.classList.contains('is-open')) {
      document.body.classList.remove('is-locked');
    }
  }

  const giftModal = $('#giftModal');
  const cardModal = $('#cardModal');
  const drawer = $('#customDrawer');

  $$('dialog.modal').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      if (!drawer.classList.contains('is-open')) {
        document.body.classList.remove('is-locked');
      }
    });
    $$('[data-close-dialog]', dialog).forEach((btn) => {
      btn.addEventListener('click', () => closeDialog(dialog));
    });
  });

  /* ========================================================================
     序 · 启封
     ======================================================================== */

  const intro = $('#intro');
  const enterBtn = $('#enterBtn');
  const openSeal = $('#openSeal');
  const pageRegions = $$('.topbar, #main, .footer');
  let entered = false;

  // 启封前让背景内容暂时不可聚焦、不可点击
  pageRegions.forEach((region) => {
    region.inert = true;
  });

  function enterSite() {
    if (entered) return;
    entered = true;
    Music.start();
    Music.chime(['C5', 'E5', 'G5', 'C6'], 0.085);
    intro.classList.add('is-opening');

    const openDelay = prefersReduced ? 40 : 820;
    const leaveDelay = prefersReduced ? 160 : 1480;

    window.setTimeout(() => {
      intro.classList.add('is-leaving');
      pageRegions.forEach((region) => {
        region.inert = false;
      });
      document.body.classList.remove('is-locked');
      window.scrollTo(0, 0);
      const mainEl = document.getElementById('main');
      if (mainEl) {
        try {
          mainEl.focus({ preventScroll: true });
        } catch (err) {
          mainEl.focus();
        }
      }
    }, openDelay);

    window.setTimeout(() => {
      intro.hidden = true;
    }, leaveDelay);
  }

  if (enterBtn) enterBtn.addEventListener('click', enterSite);
  if (openSeal) openSeal.addEventListener('click', enterSite);

  /* ========================================================================
     档案渲染
     ======================================================================== */

  const letterBodyEl = $('#letterBody');

  function renderLetterBody() {
    if (!letterBodyEl) return;
    letterBodyEl.textContent = '';
    const paragraphs = profile.letter.split(/\n+/).map((part) => part.trim()).filter(Boolean);
    const list = paragraphs.length ? paragraphs : DEFAULTS.letter.split(/\n+/);
    list.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      letterBodyEl.appendChild(p);
    });
  }

  function applyProfile() {
    $$('[data-bind]').forEach((el) => {
      const key = el.getAttribute('data-bind');
      if (key && Object.prototype.hasOwnProperty.call(profile, key)) {
        el.textContent = profile[key];
      }
    });
    renderLetterBody();
    document.title = '圣诞快乐，' + profile.to + ' · 江湖雪夜';
  }

  /* ========================================================================
     水晶球
     ======================================================================== */

  const snowglobe = $('#snowglobe');
  let globeShakeTimer = null;

  function initGlobeSnow() {
    const host = $('#globeSnow');
    if (!host) return;
    for (let i = 0; i < 28; i += 1) {
      const flake = document.createElement('span');
      flake.className = 'globe__flake';
      const size = 1.6 + Math.random() * 3.4;
      flake.style.left = (5 + Math.random() * 90).toFixed(1) + '%';
      flake.style.width = size.toFixed(1) + 'px';
      flake.style.height = size.toFixed(1) + 'px';
      flake.style.setProperty('--dur', (3.6 + Math.random() * 3.4).toFixed(2) + 's');
      flake.style.setProperty('--delay', (-Math.random() * 7).toFixed(2) + 's');
      flake.style.setProperty('--drift', (Math.random() * 34 - 17).toFixed(0) + 'px');
      host.appendChild(flake);
    }
  }

  if (snowglobe) {
    snowglobe.addEventListener('click', () => {
      snowglobe.classList.remove('is-shaking');
      void snowglobe.offsetWidth;
      snowglobe.classList.add('is-shaking');
      window.clearTimeout(globeShakeTimer);
      globeShakeTimer = window.setTimeout(() => snowglobe.classList.remove('is-shaking'), 700);
      Music.chime(['E5', 'A5', 'E5', 'C6'], 0.07);
    });
  }

  /* ========================================================================
     卷一 · 同行录
     ======================================================================== */

  const memoryGrid = $('#memoryGrid');
  const memoryCount = $('#memoryCount');
  const memoryBar = $('#memoryBar');
  const memoryReward = $('#memoryReward');

  function updateMemoryUI(celebrate) {
    const count = state.memories.filter(Boolean).length;
    if (memoryCount) memoryCount.textContent = String(count);
    if (memoryBar) memoryBar.style.width = ((count / MEMORIES.length) * 100).toFixed(1) + '%';
    const all = count === MEMORIES.length;
    if (memoryReward) {
      memoryReward.hidden = !all;
      if (all && celebrate) {
        memoryReward.classList.remove('is-celebrating');
        void memoryReward.offsetWidth;
        memoryReward.classList.add('is-celebrating');
        Music.chime(['G4', 'C5', 'E5', 'G5', 'C6'], 0.09);
      }
    }
  }

  function toggleMemory(index) {
    const cards = $$('.memory-card', memoryGrid);
    const card = cards[index];
    if (!card) return;
    state.memories[index] = !state.memories[index];
    const lit = state.memories[index];
    card.classList.toggle('is-lit', lit);
    card.setAttribute('aria-pressed', String(lit));
    saveState();
    if (lit && !state.memories.every(Boolean)) {
      Music.chime(['E5', 'G5'], 0.075);
    }
    updateMemoryUI(lit);
  }

  function renderMemories() {
    if (!memoryGrid) return;
    memoryGrid.textContent = '';
    MEMORIES.forEach((memory, index) => {
      const lit = Boolean(state.memories[index]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'memory-card' + (lit ? ' is-lit' : '');
      btn.setAttribute('aria-pressed', String(lit));
      btn.innerHTML =
        '<span class="memory-card__no" aria-hidden="true">' + CN_NUM[index] + '</span>' +
        '<span class="memory-card__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#' + memory.icon + '"></use></svg></span>' +
        '<span class="memory-card__title"></span>' +
        '<span class="memory-card__desc"></span>' +
        '<span class="memory-card__stamp" aria-hidden="true">同行</span>';
      $('.memory-card__title', btn).textContent = memory.title;
      $('.memory-card__desc', btn).textContent = memory.desc;
      btn.addEventListener('click', () => toggleMemory(index));
      memoryGrid.appendChild(btn);
    });
    updateMemoryUI(false);
  }

  /* ========================================================================
     卷二 · 奇遇签
     ======================================================================== */

  const tube = $('#fortuneTube');
  const drawBtn = $('#drawBtn');
  const drawBtnText = $('#drawBtnText');
  const fortuneCount = $('#fortuneCount');
  const fortuneCard = $('#fortuneCard');
  const fortuneEmpty = $('#fortuneEmpty');
  const fortuneEmptyText = $('#fortuneEmptyText');
  const fortuneBody = $('#fortuneBody');
  const fortuneDots = $('#fortuneDots');
  const fortuneNo = $('#fortuneNo');
  const fortuneRank = $('#fortuneRank');
  const fortuneTitle = $('#fortuneTitle');
  const fortunePoem = $('#fortunePoem');
  const fortuneGood = $('#fortuneGood');
  const fortuneBad = $('#fortuneBad');
  const fortuneLucky = $('#fortuneLucky');
  let drawing = false;

  function renderFortuneDots() {
    if (!fortuneDots) return;
    fortuneDots.textContent = '';
    FORTUNES.forEach((_, index) => {
      const dot = document.createElement('span');
      dot.className = 'fortune-dot';
      dot.textContent = CN_NUM[index];
      fortuneDots.appendChild(dot);
    });
  }

  function updateFortuneEmptyText() {
    if (!fortuneEmptyText) return;
    const count = state.fortunes.length;
    if (count === 0) {
      fortuneEmptyText.innerHTML = '签筒还静着。<br>今夜的第一支好签，等你来摇。';
    } else if (count < FORTUNES.length) {
      fortuneEmptyText.innerHTML = '签筒里还留着好运。<br>再摇一支，把今晚的运气续上。';
    } else {
      fortuneEmptyText.innerHTML = '六支好签已全部请出。<br>想再摇一次，就重新洗签吧。';
    }
  }

  function updateFortuneUI() {
    const count = state.fortunes.length;
    if (fortuneCount) fortuneCount.textContent = String(count);
    $$('.fortune-dot', fortuneDots).forEach((dot, index) => {
      dot.classList.toggle('is-on', state.fortunes.indexOf(index) !== -1);
    });
    if (drawBtnText) {
      if (count >= FORTUNES.length) drawBtnText.textContent = '六签已满 · 重新洗签';
      else if (count > 0) drawBtnText.textContent = '再摇一支好签';
      else drawBtnText.textContent = '摇一支上上签';
    }
    if (fortuneCard && fortuneCard.classList.contains('is-empty')) {
      updateFortuneEmptyText();
    }
  }

  function renderFortune(index) {
    const item = FORTUNES[index];
    if (!item) return;
    if (fortuneNo) fortuneNo.textContent = '第 ' + pad2(index + 1) + ' 签';
    if (fortuneRank) fortuneRank.textContent = item.rank;
    if (fortuneTitle) fortuneTitle.textContent = item.title;
    if (fortunePoem) fortunePoem.textContent = '“' + item.poem + '”';
    if (fortuneGood) fortuneGood.textContent = item.good;
    if (fortuneBad) fortuneBad.textContent = item.bad;
    if (fortuneLucky) fortuneLucky.textContent = item.lucky;
    if (fortuneEmpty) fortuneEmpty.hidden = true;
    if (fortuneBody) fortuneBody.hidden = false;
    if (fortuneCard) fortuneCard.classList.remove('is-empty');
  }

  function drawFortune() {
    if (drawing) return;
    drawing = true;

    let reshuffled = false;
    if (state.fortunes.length >= FORTUNES.length) {
      state.fortunes = [];
      reshuffled = true;
      saveState();
      updateFortuneUI();
    }

    if (tube) {
      tube.classList.remove('is-shaking');
      void tube.offsetWidth;
      tube.classList.add('is-shaking');
    }
    if (drawBtn) drawBtn.disabled = true;
    if (fortuneCard) fortuneCard.classList.add('is-drawing');
    Music.chime(['C5', 'E5'], 0.06);

    const shakeMs = prefersReduced ? 30 : 640;
    window.setTimeout(() => {
      const pool = FORTUNES.map((_, index) => index).filter((index) => state.fortunes.indexOf(index) === -1);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      state.fortunes.push(pick);
      saveState();
      renderFortune(pick);

      if (fortuneCard) {
        fortuneCard.classList.remove('is-drawing');
        fortuneCard.classList.remove('is-revealed');
        void fortuneCard.offsetWidth;
        fortuneCard.classList.add('is-revealed');
        window.setTimeout(() => fortuneCard.classList.remove('is-revealed'), 680);
      }
      if (tube) tube.classList.remove('is-shaking');
      if (drawBtn) drawBtn.disabled = false;
      updateFortuneUI();
      Music.chime(['E5', 'G5', 'C6'], 0.085);
      if (reshuffled) showToast('已重新洗签，好运重新排队');
      drawing = false;
    }, shakeMs);
  }

  if (drawBtn) drawBtn.addEventListener('click', drawFortune);
  if (tube) tube.addEventListener('click', drawFortune);

  /* ========================================================================
     卷三 · 圣诞礼匣
     ======================================================================== */

  const giftGrid = $('#giftGrid');
  const giftMeterDots = $('#giftMeterDots');
  const giftCount = $('#giftCount');
  const giftHint = $('#giftHint');
  const ticket = $('#ticket');
  const ticketKicker = $('#ticketKicker');
  const ticketIcon = $('#ticketIcon');
  const ticketTitle = $('#ticketTitle');
  const ticketDesc = $('#ticketDesc');
  const ticketValid = $('#ticketValid');
  const ticketNote = $('#ticketNote');
  const ticketClaim = $('#ticketClaim');
  let currentGift = 0;

  function updateGiftUI() {
    const count = state.gifts.filter(Boolean).length;
    if (giftCount) giftCount.textContent = String(count);
    $$('.gift-meter__dot', giftMeterDots).forEach((dot, index) => {
      dot.classList.toggle('is-on', Boolean(state.gifts[index]));
    });
    const all = count === GIFTS.length;
    if (giftHint) {
      giftHint.textContent = all ? '六只礼匣已全部拆开，那封信正在等你。' : '拆完六只礼匣，最后一封信就会为你打开。';
      giftHint.classList.toggle('is-ready', all);
    }
  }

  function updateGiftButton(btn, index) {
    const gift = GIFTS[index];
    const opened = Boolean(state.gifts[index]);
    const stateEl = $('.gift__state', btn);
    if (stateEl) {
      if (opened) stateEl.textContent = gift.final ? '已开启 · 去读信' : '已收进礼袋';
      else stateEl.textContent = gift.final ? '压轴 · 点开有惊喜' : '点击拆开';
    }
    btn.setAttribute('aria-label', gift.title + '，' + (opened ? '已拆开，点击查看' : '未拆开，点击拆开'));
  }

  function fillGiftModal(gift) {
    if (ticket) ticket.classList.toggle('ticket--final', Boolean(gift.final));
    if (ticketKicker) ticketKicker.textContent = gift.kicker;
    if (ticketIcon) ticketIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#' + gift.icon + '"></use></svg>';
    if (ticketTitle) ticketTitle.textContent = gift.final ? '压轴礼 · 一封信' : gift.title + ' · ' + gift.type;
    if (ticketDesc) ticketDesc.textContent = gift.desc;
    if (ticketValid) ticketValid.textContent = gift.valid;
    if (ticketNote) ticketNote.textContent = gift.note;
    if (ticketClaim) ticketClaim.textContent = gift.final ? '去读这封信' : '收进礼袋';
  }

  function openGift(index, btn) {
    const gift = GIFTS[index];
    if (!gift) return;
    currentGift = index;

    if (!state.gifts[index]) {
      state.gifts[index] = true;
      saveState();
      if (btn) {
        btn.classList.add('is-open');
        updateGiftButton(btn, index);
      }
      updateGiftUI();
      Music.chime(gift.final ? ['G4', 'C5', 'E5', 'G5'] : ['E5', 'G5', 'C6'], 0.07);
    } else {
      Music.chime(['E5', 'C6'], 0.07);
    }

    if (gift.final && !state.letterUnlocked) {
      unlockLetter({ animate: false, silent: true });
    }

    fillGiftModal(gift);
    openDialog(giftModal);
  }

  function renderGifts() {
    if (giftMeterDots) {
      giftMeterDots.textContent = '';
      GIFTS.forEach(() => {
        const dot = document.createElement('span');
        dot.className = 'gift-meter__dot';
        giftMeterDots.appendChild(dot);
      });
    }
    if (!giftGrid) return;
    giftGrid.textContent = '';
    GIFTS.forEach((gift, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gift' + (gift.final ? ' gift--final' : '') + (state.gifts[index] ? ' is-open' : '');
      btn.style.setProperty('--wrap', gift.wrap);
      btn.style.setProperty('--wrap-2', gift.wrap2);
      btn.style.setProperty('--wrap-hi', gift.wrapHi);
      btn.style.setProperty('--ribbon', gift.ribbon);
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.innerHTML =
        '<span class="gift__tag" aria-hidden="true"></span>' +
        '<span class="gift__check" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-check"></use></svg></span>' +
        '<span class="gift__stage" aria-hidden="true">' +
          '<span class="gift__box">' +
            '<span class="gift__body"></span>' +
            '<span class="gift__lid"><span class="gift__bow"></span></span>' +
          '</span>' +
        '</span>' +
        '<span class="gift__label"></span>' +
        '<span class="gift__state"></span>';
      $('.gift__tag', btn).textContent = gift.tag;
      $('.gift__label', btn).textContent = gift.title;
      updateGiftButton(btn, index);
      btn.addEventListener('click', () => openGift(index, btn));
      giftGrid.appendChild(btn);
    });
    updateGiftUI();
  }

  if (ticketClaim) {
    ticketClaim.addEventListener('click', () => {
      const gift = GIFTS[currentGift];
      if (gift && gift.final) {
        closeDialog(giftModal);
        if (!state.letterUnlocked) unlockLetter({ scroll: true });
        else scrollToLetter();
        return;
      }
      closeDialog(giftModal);
      const remaining = state.gifts.filter((value) => !value).length;
      if (remaining === 0) {
        if (!state.letterUnlocked) unlockLetter({ animate: false, silent: true });
        showToast('礼匣已全部拆开，那封信已经为你打开');
      } else {
        showToast('已收进礼袋 · 还有 ' + remaining + ' 只礼匣等你拆');
      }
    });
  }

  /* ========================================================================
     卷四 · 心笺
     ======================================================================== */

  const letterLocked = $('#letterLocked');
  const letterPaper = $('#letterPaper');
  const letterActions = $('#letterActions');
  const lockedEnvelope = $('#lockedEnvelope');
  const unlockDirectBtn = $('#unlockDirectBtn');
  let letterBusy = false;

  function scrollToLetter() {
    const target = document.getElementById('letter');
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }

  function showLetterPaper() {
    if (letterLocked) letterLocked.hidden = true;
    if (letterPaper) {
      letterPaper.hidden = false;
      letterPaper.classList.remove('is-revealing');
      void letterPaper.offsetWidth;
      letterPaper.classList.add('is-revealing');
    }
    if (letterActions) letterActions.hidden = false;
  }

  function updateLetterUI() {
    const open = Boolean(state.letterUnlocked);
    if (letterLocked) {
      letterLocked.hidden = open;
      if (!open) letterLocked.classList.remove('is-opening');
    }
    if (letterPaper) letterPaper.hidden = !open;
    if (letterActions) letterActions.hidden = !open;
  }

  function unlockLetter(options) {
    const opts = options || {};
    const shouldScroll = Boolean(opts.scroll);
    const animate = opts.animate !== false;
    const silent = Boolean(opts.silent);

    if (state.letterUnlocked) {
      updateLetterUI();
      if (shouldScroll) window.setTimeout(scrollToLetter, 60);
      return;
    }
    if (letterBusy) return;

    const reveal = () => {
      state.letterUnlocked = true;
      saveState();
      if (letterLocked) letterLocked.classList.remove('is-opening');
      showLetterPaper();
      if (shouldScroll) window.setTimeout(scrollToLetter, 90);
    };

    if (!animate || prefersReduced) {
      letterBusy = true;
      reveal();
      letterBusy = false;
      return;
    }

    letterBusy = true;
    if (letterLocked) {
      letterLocked.classList.remove('is-opening');
      void letterLocked.offsetWidth;
      letterLocked.classList.add('is-opening');
    }
    if (!silent) Music.chime(['G4', 'C5', 'E5', 'G5'], 0.08);
    window.setTimeout(() => {
      reveal();
      letterBusy = false;
    }, 620);
  }

  if (lockedEnvelope) lockedEnvelope.addEventListener('click', () => unlockLetter());
  if (unlockDirectBtn) unlockDirectBtn.addEventListener('click', () => unlockLetter());

  /* ========================================================================
     专属贺卡（Canvas 绘制，可直接保存 / 分享）
     ======================================================================== */

  const cardBtn = $('#cardBtn');
  const cardCanvas = $('#cardCanvas');
  const downloadCardBtn = $('#downloadCard');
  const shareCardBtn = $('#shareCard');

  function fillFittedText(ctx, text, x, y, maxWidth, minSize) {
    const match = ctx.font.match(/(\d+(?:\.\d+)?)px/);
    if (!match) {
      ctx.fillText(text, x, y);
      return;
    }
    let size = parseFloat(match[1]);
    const floor = minSize || 20;
    while (ctx.measureText(text).width > maxWidth && size > floor) {
      size -= 2;
      ctx.font = ctx.font.replace(/(\d+(?:\.\d+)?)px/, size + 'px');
    }
    if (ctx.measureText(text).width > maxWidth) {
      let clipped = text;
      while (clipped.length > 1 && ctx.measureText(clipped + '…').width > maxWidth) {
        clipped = clipped.slice(0, -1);
      }
      text = clipped + '…';
    }
    ctx.fillText(text, x, y);
  }

  function wrapCanvasText(ctx, text, maxWidth, maxLines) {
    const lines = [];
    let line = '';
    for (const ch of String(text)) {
      if (ch === '\n') {
        if (line) {
          lines.push(line);
          line = '';
        }
        continue;
      }
      if (ctx.measureText(line + ch).width > maxWidth && line) {
        lines.push(line);
        line = ch;
      } else {
        line += ch;
      }
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      const kept = lines.slice(0, maxLines);
      let last = kept[maxLines - 1];
      while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) {
        last = last.slice(0, -1);
      }
      kept[maxLines - 1] = last + '…';
      return kept;
    }
    return lines;
  }

  function drawSpacedText(ctx, text, x, y, spacing) {
    let cursor = x;
    for (const ch of text) {
      ctx.fillText(ch, cursor, y);
      cursor += ctx.measureText(ch).width + spacing;
    }
  }

  function roundedPath(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, radius);
      return;
    }
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function drawCard() {
    if (!cardCanvas) return;
    const ctx = cardCanvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1440;
    const SERIF = '"STSong","Songti SC","SimSun","Noto Serif SC",serif';
    const KAI = '"STKaiti","KaiTi","Kaiti SC","STSong","SimSun",serif';
    const SANS = '"PingFang SC","Microsoft YaHei","Arial",sans-serif';

    let seed = 20261225;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // 夜空
    const sky = ctx.createLinearGradient(0, 0, 160, H);
    sky.addColorStop(0, '#04101b');
    sky.addColorStop(0.36, '#0b2436');
    sky.addColorStop(0.62, '#1a3d4d');
    sky.addColorStop(1, '#081824');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 星子
    for (let i = 0; i < 150; i += 1) {
      const x = rnd() * W;
      const y = rnd() * 760;
      const r = rnd() * 1.9 + 0.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = 'rgba(248,238,219,' + (0.2 + rnd() * 0.55).toFixed(3) + ')';
      ctx.fill();
    }

    // 月亮
    const moonGlow = ctx.createRadialGradient(806, 256, 10, 806, 256, 340);
    moonGlow.addColorStop(0, 'rgba(248,226,185,0.6)');
    moonGlow.addColorStop(0.35, 'rgba(240,200,140,0.22)');
    moonGlow.addColorStop(1, 'rgba(240,200,140,0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(420, 0, 660, 650);

    ctx.beginPath();
    ctx.arc(806, 256, 108, 0, TAU);
    ctx.fillStyle = '#f7e3bf';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,232,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(776, 226, 22, 0, TAU);
    ctx.fillStyle = 'rgba(215,184,140,0.22)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(834, 282, 30, 0, TAU);
    ctx.fillStyle = 'rgba(215,184,140,0.16)';
    ctx.fill();

    // 远山
    const farRidge = new Path2D('M0 842 C 90 800 170 790 250 816 C 340 846 400 888 480 862 C 570 832 628 770 716 784 C 806 798 862 872 956 858 C 1014 850 1050 830 1080 820 L1080 1440 L0 1440 Z');
    ctx.fillStyle = '#173d4f';
    ctx.fill(farRidge);

    // 中景山
    const midRidge = new Path2D('M0 954 C 100 918 190 910 290 936 C 380 960 450 994 540 962 C 630 930 692 872 780 884 C 870 896 940 962 1028 954 C 1046 952 1064 948 1080 944 L1080 1440 L0 1440 Z');
    ctx.fillStyle = '#0d2a3b';
    ctx.fill(midRidge);

    // 山间薄雾
    const mist = ctx.createLinearGradient(0, 900, 0, 1040);
    mist.addColorStop(0, 'rgba(207,230,238,0)');
    mist.addColorStop(0.5, 'rgba(207,230,238,0.1)');
    mist.addColorStop(1, 'rgba(207,230,238,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 900, W, 140);

    // 雪中亭
    ctx.save();
    ctx.translate(852, 704);
    ctx.scale(1.55, 1.55);

    const pavilionGlow = ctx.createRadialGradient(0, 62, 2, 0, 62, 50);
    pavilionGlow.addColorStop(0, 'rgba(243,207,149,0.4)');
    pavilionGlow.addColorStop(1, 'rgba(243,207,149,0)');
    ctx.fillStyle = pavilionGlow;
    ctx.beginPath();
    ctx.arc(0, 62, 50, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#061825';
    ctx.beginPath();
    ctx.arc(0, 10, 3.5, 0, TAU);
    ctx.fill();
    ctx.fillRect(-2.5, 10, 5, 16);

    ctx.beginPath();
    ctx.moveTo(-46, 36);
    ctx.quadraticCurveTo(-24, 38, -13, 24);
    ctx.quadraticCurveTo(0, 35, 13, 24);
    ctx.quadraticCurveTo(24, 38, 46, 36);
    ctx.lineTo(37, 43);
    ctx.lineTo(-37, 43);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-30, 43, 60, 30);

    ctx.beginPath();
    ctx.moveTo(-64, 82);
    ctx.quadraticCurveTo(-36, 84, -20, 64);
    ctx.quadraticCurveTo(0, 80, 20, 64);
    ctx.quadraticCurveTo(36, 84, 64, 82);
    ctx.lineTo(52, 91);
    ctx.lineTo(-52, 91);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-44, 91, 88, 30);
    roundedPath(ctx, -52, 121, 104, 8, 2);
    ctx.fill();
    ctx.fillRect(-43, 96, 6, 25);
    ctx.fillRect(37, 96, 6, 25);

    ctx.fillStyle = '#f3cf95';
    ctx.fillRect(-5, 51, 10, 15);
    ctx.fillRect(-9, 100, 18, 20);
    ctx.fillStyle = 'rgba(233,185,119,0.78)';
    ctx.fillRect(-35, 101, 5, 13);
    ctx.fillRect(30, 101, 5, 13);
    ctx.restore();

    // 近山与雪坡
    const nearRidge = new Path2D('M0 1110 C 140 1068 280 1076 420 1104 C 560 1132 690 1136 820 1102 C 910 1078 1000 1070 1080 1086 L1080 1440 L0 1440 Z');
    ctx.fillStyle = '#081c2a';
    ctx.fill(nearRidge);

    const frontHill = new Path2D('M0 1240 C 170 1204 340 1224 520 1252 C 710 1282 880 1232 1080 1196 L1080 1440 L0 1440 Z');
    const frontGrad = ctx.createLinearGradient(0, 1200, 0, H);
    frontGrad.addColorStop(0, '#0a2232');
    frontGrad.addColorStop(1, '#05121d');
    ctx.fillStyle = frontGrad;
    ctx.fill(frontHill);
    ctx.strokeStyle = 'rgba(230,244,250,0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 1240);
    ctx.bezierCurveTo(170, 1204, 340, 1224, 520, 1252);
    ctx.bezierCurveTo(710, 1282, 880, 1232, 1080, 1196);
    ctx.stroke();

    // 底部光斑
    for (let i = 0; i < 16; i += 1) {
      const x = rnd() * W;
      const y = 1160 + rnd() * 260;
      const r = 6 + rnd() * 24;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = 'rgba(226,240,248,' + (0.025 + rnd() * 0.035).toFixed(3) + ')';
      ctx.fill();
    }

    // 标题区文字
    ctx.font = '600 23px ' + SANS;
    ctx.fillStyle = '#e2b26e';
    drawSpacedText(ctx, 'MERRY CHRISTMAS · 2026', 84, 132, 4.5);

    ctx.strokeStyle = 'rgba(226,178,110,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(84, 158);
    ctx.lineTo(142, 158);
    ctx.stroke();

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;

    ctx.font = '700 132px ' + SERIF;
    ctx.fillStyle = '#f9f2e4';
    ctx.fillText('雪落江湖', 78, 310);

    const titleGold = ctx.createLinearGradient(78, 380, 560, 500);
    titleGold.addColorStop(0, '#fff1d6');
    titleGold.addColorStop(0.45, '#f3c988');
    titleGold.addColorStop(0.75, '#d99f58');
    titleGold.addColorStop(1, '#f7dcae');
    ctx.fillStyle = titleGold;
    ctx.fillText('恰逢圣诞', 78, 462);
    ctx.restore();

    ctx.strokeStyle = 'rgba(226,178,110,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(84, 514);
    ctx.lineTo(660, 514);
    ctx.stroke();
    ctx.fillStyle = '#e2b26e';
    ctx.beginPath();
    ctx.arc(674, 514, 4, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;

    ctx.font = '500 44px ' + KAI;
    ctx.fillStyle = '#f4e4c9';
    fillFittedText(ctx, '致 · ' + profile.to, 82, 588, 560, 26);

    ctx.font = '400 34px ' + KAI;
    ctx.fillStyle = '#ead9be';
    const quoteLines = wrapCanvasText(ctx, profile.quote, 640, 3);
    quoteLines.forEach((line, index) => {
      ctx.fillText(line, 84, 658 + index * 52);
    });
    ctx.restore();

    // 灯笼
    function drawLantern(x, stringLength, scale) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.strokeStyle = '#8b603e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, stringLength);
      ctx.stroke();

      const cy = stringLength + 40 * scale;
      ctx.shadowColor = 'rgba(226,86,60,0.55)';
      ctx.shadowBlur = 40;
      const lanternGrad = ctx.createRadialGradient(-10 * scale, cy - 12 * scale, 3, 0, cy, 42 * scale);
      lanternGrad.addColorStop(0, '#ff9a70');
      lanternGrad.addColorStop(0.5, '#d6463c');
      lanternGrad.addColorStop(1, '#8d2027');
      ctx.fillStyle = lanternGrad;
      ctx.beginPath();
      ctx.ellipse(0, cy, 29 * scale, 38 * scale, 0, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#e2b26e';
      ctx.fillRect(-20 * scale, cy - 40 * scale, 40 * scale, 7 * scale);
      ctx.fillRect(-20 * scale, cy + 33 * scale, 40 * scale, 7 * scale);
      ctx.strokeStyle = '#d65347';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.moveTo(0, cy + 40 * scale);
      ctx.lineTo(0, cy + 76 * scale);
      ctx.stroke();
      ctx.restore();
    }

    drawLantern(934, 62, 0.92);
    drawLantern(1002, 138, 0.78);

    // 落雪
    for (let i = 0; i < 170; i += 1) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = 0.7 + rnd() * 3.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = 'rgba(245,250,255,' + (0.2 + rnd() * 0.58).toFixed(3) + ')';
      ctx.fill();
    }

    // 落款
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.font = '500 38px ' + KAI;
    ctx.fillStyle = '#f6ead8';
    fillFittedText(ctx, '—— ' + profile.from, 84, 1288, 700, 24);

    ctx.font = '400 25px ' + SANS;
    ctx.fillStyle = 'rgba(234,217,190,0.7)';
    fillFittedText(ctx, '2026 · 圣诞夜 · 于 ' + profile.place, 84, 1344, 700, 18);
    ctx.restore();

    // 印章
    ctx.save();
    ctx.translate(906, 1282);
    ctx.rotate(-0.09);
    ctx.fillStyle = 'rgba(143,39,44,0.92)';
    roundedPath(ctx, -58, -58, 116, 116, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,207,0.55)';
    ctx.lineWidth = 3;
    roundedPath(ctx, -48, -48, 96, 96, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe9c9';
    ctx.font = '600 42px ' + KAI;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('圣', -24, -23);
    ctx.fillText('诞', 24, -23);
    ctx.fillText('快', -24, 27);
    ctx.fillText('乐', 24, 27);
    ctx.restore();

    // 描金边框
    ctx.strokeStyle = 'rgba(240,201,138,0.34)';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, 1016, 1376);
    ctx.strokeStyle = 'rgba(240,201,138,0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(42, 42, 996, 1356);

    ctx.strokeStyle = 'rgba(240,201,138,0.72)';
    ctx.lineWidth = 3;
    const corners = [[50, 50, 1, 1], [1030, 50, -1, 1], [50, 1390, 1, -1], [1030, 1390, -1, -1]];
    corners.forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * 24, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * 24);
      ctx.stroke();
    });
  }

  function openCardModal() {
    if (!state.letterUnlocked) return;
    drawCard();
    openDialog(cardModal);
    Music.chime(['C5', 'E5', 'G5', 'C6'], 0.08);
  }

  function downloadCard() {
    if (!cardCanvas) return;
    try {
      const link = document.createElement('a');
      link.href = cardCanvas.toDataURL('image/png');
      link.download = '雪夜圣诞贺卡.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast('贺卡已保存到你的下载文件夹');
    } catch (err) {
      showToast('保存失败了，试试长按或右键保存图片');
    }
  }

  async function shareCard() {
    if (!cardCanvas) return;
    try {
      if (navigator.share && typeof cardCanvas.toBlob === 'function') {
        const blob = await new Promise((resolve) => cardCanvas.toBlob(resolve, 'image/png'));
        if (blob) {
          const file = new File([blob], '雪夜圣诞贺卡.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: '雪夜圣诞贺卡',
              text: '圣诞快乐，' + profile.to + '！'
            });
            return;
          }
        }
      }
      downloadCard();
      showToast('当前浏览器不支持直接分享，已为你保存图片');
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      downloadCard();
    }
  }

  if (cardBtn) cardBtn.addEventListener('click', openCardModal);
  if (downloadCardBtn) downloadCardBtn.addEventListener('click', downloadCard);
  if (shareCardBtn) shareCardBtn.addEventListener('click', shareCard);

  /* ========================================================================
     为她定制（侧边面板）
     ======================================================================== */

  const customForm = $('#customForm');
  const fieldTo = $('#fieldTo');
  const fieldFrom = $('#fieldFrom');
  const fieldPlace = $('#fieldPlace');
  const fieldLetter = $('#fieldLetter');
  const fieldQuote = $('#fieldQuote');
  const resetCustom = $('#resetCustom');
  let drawerOpen = false;
  let lastFocusBeforeDrawer = null;

  function syncForm() {
    if (fieldTo) fieldTo.value = profile.to;
    if (fieldFrom) fieldFrom.value = profile.from;
    if (fieldPlace) fieldPlace.value = profile.place;
    if (fieldLetter) fieldLetter.value = profile.letter;
    if (fieldQuote) fieldQuote.value = profile.quote;
  }

  function openDrawer() {
    if (drawerOpen || !drawer) return;
    lastFocusBeforeDrawer = document.activeElement;
    drawerOpen = true;
    syncForm();
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    window.setTimeout(() => {
      if (fieldTo) {
        fieldTo.focus();
        fieldTo.select();
      }
    }, 220);
  }

  function closeDrawer() {
    if (!drawerOpen || !drawer) return;
    drawerOpen = false;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    const openModal = document.querySelector('dialog.modal[open]');
    if (!openModal) document.body.classList.remove('is-locked');
    if (lastFocusBeforeDrawer && typeof lastFocusBeforeDrawer.focus === 'function') {
      window.setTimeout(() => lastFocusBeforeDrawer.focus(), 40);
    }
  }

  [$('#customizeBtn'), $('#customizeBtnFooter')].forEach((btn) => {
    if (btn) btn.addEventListener('click', openDrawer);
  });

  if (drawer) {
    $$('[data-close-drawer]', drawer).forEach((el) => el.addEventListener('click', closeDrawer));
  }

  document.addEventListener('keydown', (event) => {
    if (!drawerOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key === 'Tab') {
      const panel = $('.drawer__panel', drawer);
      if (!panel) return;
      const focusables = $$('button, input, textarea, [href]', panel).filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  if (customForm) {
    customForm.addEventListener('submit', (event) => {
      event.preventDefault();
      profile = normalizeProfile({
        to: fieldTo ? fieldTo.value : '',
        from: fieldFrom ? fieldFrom.value : '',
        place: fieldPlace ? fieldPlace.value : '',
        letter: fieldLetter ? fieldLetter.value : '',
        quote: fieldQuote ? fieldQuote.value : ''
      });
      writeJSON(STORAGE.profile, profile);
      applyProfile();
      closeDrawer();
      showToast('已重新装点好这份惊喜');
    });
  }

  if (resetCustom) {
    resetCustom.addEventListener('click', () => {
      profile = normalizeProfile(DEFAULTS);
      writeJSON(STORAGE.profile, profile);
      applyProfile();
      syncForm();
      closeDrawer();
      showToast('已恢复默认内容');
    });
  }

  const copyLinkBtn = $('#copyLinkBtn');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', () => {
      profile = normalizeProfile({
        to: fieldTo ? fieldTo.value : '',
        from: fieldFrom ? fieldFrom.value : '',
        place: fieldPlace ? fieldPlace.value : '',
        letter: fieldLetter ? fieldLetter.value : '',
        quote: fieldQuote ? fieldQuote.value : ''
      });
      writeJSON(STORAGE.profile, profile);
      applyProfile();
      const link = buildShareLink(profile);
      const fallback = () => {
        closeDrawer();
        window.prompt('复制下面的专属链接发给她：', link);
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(link).then(() => {
          closeDrawer();
          showToast('专属链接已复制，发给她就能带着你的定制打开');
        }).catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* ========================================================================
     重新体验
     ======================================================================== */

  function resetExperience() {
    const ok = window.confirm('要重新体验一次吗？已点亮的印记、签文和拆开的礼匣会复位，定制内容会保留。');
    if (!ok) return;
    removeKey(STORAGE.state);
    try {
      if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    } catch (err) {
      /* ignore */
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
    window.location.reload();
  }

  [$('#replayBtn'), $('#replayBtnFooter')].forEach((btn) => {
    if (btn) btn.addEventListener('click', resetExperience);
  });

  /* ========================================================================
     滚动显现 / 章节高亮 / 顶栏状态
     ======================================================================== */

  function initObservers() {
    const reveals = $$('.reveal');
    if (prefersReduced || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px 8% 0px' });
      reveals.forEach((el) => revealObserver.observe(el));
    }

    const topbar = $('#topbar');
    const navLinks = $$('.nav a');
    const sectionIds = ['memories', 'fortune', 'gifts', 'letter'];

    if ('IntersectionObserver' in window) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) spy.observe(el);
      });
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 24);
        Snow.refresh();
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ========================================================================
     启动
     ======================================================================== */

  function init() {
    applyProfile();
    initGlobeSnow();
    renderMemories();
    renderFortuneDots();
    updateFortuneUI();
    renderGifts();
    updateLetterUI();
    syncForm();
    updateMusicUI();
    initObservers();
  }

  init();
})();
