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
    profile: 'xmas-jianghu-profile-v2',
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
    place: '杭州',
    letter: [
      '见字如面，圣诞快乐呀。',
      '写这封信的时候，窗外还没有下雪。我忽然很想把一整个冬天的雪都送给你——杭州的断桥残雪也好，西湖边零零星星飘下的几片也好，只要落在你肩头，就算数。',
      '认识你以后，江湖好像换了一副模样。从前打本只想着通关，现在会记得停下来：看你在河坊街的灯下挑小玩意，看你在三潭印月旁边发呆，看一朵云走得慢，也跟着你一起慢下来。',
      '其实我最想谢你的，是那些地图上找不到的地方——我话只说了一半你就懂了，副本翻车我们一起笑到停不下来，还有每次我喊『打本吗』，你都会来。',
      '江湖很大，杭州很小，小到一条苏堤就能走到头。可我最想去的地方，从来不是哪个坐标，而是有你在的那一格。',
      '新的一岁，愿你下本都有好掉落，抽卡都有好运气，熬夜之后依然精神，难过从来不过夜；也愿现实里的你，被认真对待，被温柔偏爱，平安喜乐，万事胜意。',
      '等雪落下来，我们就去西湖边走一走。',
      'Merry Christmas，我们雪里见。'
    ].join('\n\n'),
    quote: '愿断桥的雪落在你肩头，都是温柔；愿你被这世界，认真偏爱。'
  };

  const MEMORIES = [
    { icon: 'i-snow', title: '一起等过断桥的雪', desc: '雪落西湖无声，落在心上却有回音。' },
    { icon: 'i-sword', title: '并肩闯过的江湖', desc: '翻车也笑场，通关那刻连风都在喝彩。' },
    { icon: 'i-camera', title: '镜头里的杭州', desc: '河坊街的灯、三潭的月，都输给你回头那一眼。' },
    { icon: 'i-cloud', title: '曲院风荷的茶烟', desc: '一盏龙井，坐一下午，什么也不做也很好。' },
    { icon: 'i-moon', title: '西湖夜里的明月', desc: '熬最深的夜，看最圆的月，聊最久的闲话。' },
    { icon: 'i-map', title: '苏堤白堤上迷过路', desc: '走错也没关系，身边有人就不算冤枉路。' },
    { icon: 'i-chat', title: '深夜里的碎碎念', desc: '有些话只讲给懂的人听，你一开口我都在。' },
    { icon: 'i-calendar', title: '约好把杭州走遍', desc: '这一条先空着，留给下一场雪慢慢点亮。' }
  ];

  const FORTUNES = [
    { rank: '上上签', title: '雪夜逢金', poem: '断桥雪初落，好事正敲门。', good: '打本 · 拍照 · 喝一碗热酒酿', bad: '熬夜 · 犹豫 · 空着肚子', lucky: '酒酿圆子' },
    { rank: '上上签', title: '好事成双', poem: '西湖灯影里，喜事一双双。', good: '组队 · 合影 · 分享好消息', bad: '单排 · 想太多', lucky: '红灯笼' },
    { rank: '上上签', title: '欧气满格', poem: '金光落衣袂，欧气正当时。', good: '开箱 · 强化 · 大胆一试', bad: '上头 · 和别人比较', lucky: '糖炒栗子' },
    { rank: '上签', title: '良人同行', poem: '苏堤杨柳岸，有人并肩行。', good: '逛西湖 · 看晚霞 · 见想见的人', bad: '独行 · 口是心非', lucky: '小灯笼' },
    { rank: '上签', title: '柳暗花明', poem: '山重水复处，忽见一枝春。', good: '探索 · 尝试 · 换个心情', bad: '钻牛角尖 · 否定自己', lucky: '定胜糕' },
    { rank: '上上签', title: '岁岁平安', poem: '灵隐钟声远，岁岁皆平安。', good: '早睡 · 许愿 · 吃顿好的', bad: '焦虑 · 忘记夸自己', lucky: '热可可' }
  ];

  const GIFTS = [
    {
      tag: '01', kicker: 'CHRISTMAS GIFT · No.01', icon: 'i-cup', title: '冬日暖手礼', type: '热饮券',
      desc: '凭此券兑换一杯热饮，口味你选，加料我请。西湖边的风再冷，你手里也得捧着一杯热的。',
      valid: '这个冬天', note: '截图有效，当面兑现。',
      wrap: '#c2483e', wrap2: '#8c252b', wrapHi: '#e06a5a', ribbon: '#f2cf93'
    },
    {
      tag: '02', kicker: 'CHRISTMAS GIFT · No.02', icon: 'i-bolt', title: '江湖救急礼', type: '随叫随到券',
      desc: '缺人打本、逛西湖、拍照，或者只是想找个人说说话，喊一声就到。',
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
      desc: '许一个不太离谱的小愿望，我来认真实现。要是许愿「一起去看一场杭州的雪」，那就更好了。',
      valid: '圣诞节起一年', note: '许愿时请大声一点，西湖的雪也在听。',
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

  /* 卷一 · 杭州四景：每张卡片一幅手绘 SVG 景窗，点亮后灯火层（.hz-art__glow）渐显 */
  const SCENES = [
    {
      key: 'bridge',
      label: '西湖 · 白堤',
      title: '断桥残雪',
      line: '积雪初融，像断未断。',
      wish: '听说雪天一起走过断桥的人，会一直走到白头。',
      toast: '断桥的灯亮了',
      art: '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
        '<defs>' +
        '<linearGradient id="hzB-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061627"/><stop offset=".55" stop-color="#0f3147"/><stop offset="1" stop-color="#1c4a5d"/></linearGradient>' +
        '<linearGradient id="hzB-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#123449"/><stop offset="1" stop-color="#04121d"/></linearGradient>' +
        '<linearGradient id="hzB-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6fbfd"/><stop offset="1" stop-color="#b4cedb"/></linearGradient>' +
        '<radialGradient id="hzB-moon" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9be" stop-opacity=".9"/><stop offset=".4" stop-color="#f3c98a" stop-opacity=".26"/><stop offset="1" stop-color="#f3c98a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="hzB-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe1a6" stop-opacity=".95"/><stop offset=".45" stop-color="#f7b866" stop-opacity=".5"/><stop offset="1" stop-color="#f7b866" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<rect width="320" height="200" fill="url(#hzB-sky)"/>' +
        '<g fill="#f8eedb"><circle cx="30" cy="28" r="1.1" opacity=".6"/><circle cx="86" cy="18" r=".9" opacity=".45"/><circle cx="130" cy="44" r="1.2" opacity=".5"/><circle cx="176" cy="22" r=".9" opacity=".4"/><circle cx="300" cy="30" r="1.1" opacity=".55"/><circle cx="210" cy="62" r=".8" opacity=".35"/></g>' +
        '<circle cx="250" cy="46" r="48" fill="url(#hzB-moon)"/>' +
        '<circle cx="250" cy="46" r="15" fill="#f6e3c0"/>' +
        '<path d="M0 112 C 34 92 66 94 98 108 C 132 122 164 100 204 94 C 238 89 272 100 320 96 L320 132 L0 132 Z" fill="#0c2839"/>' +
        '<g transform="translate(60 88)" fill="#08202f"><path d="M-1.4 -18 H1.4 V18 H-1.4 Z"/><path d="M-8 6 L0 -3 L8 6 Z"/><path d="M-6 11 L0 4 L6 11 Z"/><rect x="-3.6" y="11" width="7.2" height="14"/></g>' +
        '<rect y="126" width="320" height="74" fill="url(#hzB-lake)"/>' +
        '<g stroke="#9fc6d6" stroke-opacity=".18" stroke-width="1.2" stroke-linecap="round" fill="none"><path d="M24 172 h34"/><path d="M94 180 h22"/><path d="M214 174 h38"/><path d="M268 186 h24"/><path d="M140 190 h30"/></g>' +
        '<path d="M20 140 Q160 72 300 140 L300 150 Q160 84 20 150 Z" fill="url(#hzB-snow)"/>' +
        '<path d="M20 150 Q160 84 300 150" fill="none" stroke="#5d8093" stroke-opacity=".55" stroke-width="1.6"/>' +
        '<g fill="#3f6275" opacity=".55"><path d="M84 116 q10 -6 20 -8 q-2 5 -12 9 z"/><path d="M150 100 q8 -4 16 -5 q-2 4 -10 6 z"/><path d="M208 112 q10 5 18 9 q-8 1 -17 -5 z"/><path d="M108 128 q8 4 16 6 q-8 1 -15 -4 z"/></g>' +
        '<g fill="#0f2b3d"><rect x="57" y="113" width="3.6" height="12" rx="1"/><rect x="102" y="101" width="3.6" height="12" rx="1"/><rect x="158.2" y="96" width="3.6" height="12" rx="1"/><rect x="214.4" y="101" width="3.6" height="12" rx="1"/><rect x="259.4" y="113" width="3.6" height="12" rx="1"/></g>' +
        '<g fill="#f4fafd"><circle cx="58.8" cy="112" r="2.8"/><circle cx="103.8" cy="100" r="2.8"/><circle cx="160" cy="95" r="2.8"/><circle cx="216.2" cy="100" r="2.8"/><circle cx="261.2" cy="112" r="2.8"/></g>' +
        '<g fill="#12293a"><rect x="42" y="120" width="3" height="18" rx="1"/><rect x="275" y="120" width="3" height="18" rx="1"/></g>' +
        '<g fill="#7c3a30"><circle cx="43.5" cy="119" r="4.2"/><circle cx="276.5" cy="119" r="4.2"/></g>' +
        '<g class="hz-art__glow">' +
        '<circle cx="43.5" cy="119" r="22" fill="url(#hzB-glow)"/><circle cx="276.5" cy="119" r="22" fill="url(#hzB-glow)"/>' +
        '<circle cx="43.5" cy="119" r="4.6" fill="#ffe2a8"/><circle cx="276.5" cy="119" r="4.6" fill="#ffe2a8"/>' +
        '<ellipse cx="43.5" cy="156" rx="7" ry="2.4" fill="#f7c079" opacity=".55"/><ellipse cx="276.5" cy="156" rx="7" ry="2.4" fill="#f7c079" opacity=".55"/>' +
        '</g>' +
        '<g fill="#f5fafe"><circle cx="44" cy="22" r="1.6" opacity=".8"/><circle cx="112" cy="58" r="1.4" opacity=".7"/><circle cx="166" cy="34" r="1.8" opacity=".75"/><circle cx="228" cy="76" r="1.5" opacity=".7"/><circle cx="286" cy="60" r="1.3" opacity=".65"/><circle cx="68" cy="78" r="1.2" opacity=".6"/><circle cx="196" cy="140" r="1.3" opacity=".5"/><circle cx="132" cy="166" r="1.2" opacity=".45"/><circle cx="260" cy="160" r="1.4" opacity=".5"/><circle cx="16" cy="96" r="1.3" opacity=".6"/><circle cx="80" cy="146" r="1.1" opacity=".45"/><circle cx="296" cy="108" r="1.2" opacity=".55"/></g>' +
        '</svg>'
    },
    {
      key: 'moon',
      label: '西湖 · 小瀛洲',
      title: '三潭印月',
      line: '三座石塔，各捧一轮月。',
      wish: '石塔里点的是烛火，我心里点的是你。',
      toast: '三潭的灯亮了',
      art: '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
        '<defs>' +
        '<linearGradient id="hzT-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#051525"/><stop offset=".55" stop-color="#0f2d44"/><stop offset="1" stop-color="#1a4152"/></linearGradient>' +
        '<linearGradient id="hzT-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#103145"/><stop offset="1" stop-color="#05131f"/></linearGradient>' +
        '<radialGradient id="hzT-moon" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9be" stop-opacity=".85"/><stop offset=".42" stop-color="#f3c98a" stop-opacity=".24"/><stop offset="1" stop-color="#f3c98a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="hzT-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe1a6" stop-opacity=".9"/><stop offset=".5" stop-color="#f7b866" stop-opacity=".42"/><stop offset="1" stop-color="#f7b866" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<rect width="320" height="200" fill="url(#hzT-sky)"/>' +
        '<g fill="#f8eedb"><circle cx="34" cy="30" r="1.1" opacity=".55"/><circle cx="78" cy="50" r=".9" opacity=".4"/><circle cx="118" cy="22" r="1.2" opacity=".5"/><circle cx="216" cy="26" r="1" opacity=".45"/><circle cx="262" cy="48" r="1.1" opacity=".5"/><circle cx="296" cy="22" r=".9" opacity=".4"/></g>' +
        '<circle cx="160" cy="52" r="72" fill="url(#hzT-moon)"/>' +
        '<circle cx="160" cy="52" r="24" fill="#f7e5c4"/>' +
        '<circle cx="152" cy="45" r="5" fill="#d9bb8c" opacity=".3"/><circle cx="168" cy="59" r="6.5" fill="#d9bb8c" opacity=".22"/>' +
        '<path d="M0 110 C 36 94 70 96 102 106 L102 124 L0 124 Z" fill="#0b2638"/>' +
        '<path d="M198 106 C 232 92 270 96 320 104 L320 124 L198 124 Z" fill="#0b2638"/>' +
        '<g transform="translate(268 74)" fill="#071d2c"><path d="M-1 -14 H1 V18 H-1 Z"/><path d="M-7 0 L0 -7 L7 0 Z"/><path d="M-6 6 L0 0 L6 6 Z"/><path d="M-5 12 L0 6 L5 12 Z"/><rect x="-3" y="12" width="6" height="8"/></g>' +
        '<rect y="120" width="320" height="80" fill="url(#hzT-lake)"/>' +
        '<ellipse cx="160" cy="130" rx="24" ry="3" fill="#f6d9a6" opacity=".32"/><ellipse cx="160" cy="140" rx="13" ry="2" fill="#f6d9a6" opacity=".2"/>' +
        '<g stroke="#9fc6d6" stroke-opacity=".2" stroke-width="1.2" stroke-linecap="round" fill="none"><path d="M22 136 h30"/><path d="M96 190 h26"/><path d="M206 188 h30"/><path d="M280 140 h24"/><path d="M36 182 h18"/></g>' +
        '<g fill="#04101a" opacity=".75"><ellipse cx="82" cy="155" rx="17" ry="4"/><ellipse cx="160" cy="155" rx="17" ry="4"/><ellipse cx="238" cy="155" rx="17" ry="4"/></g>' +
        '<g fill="#0a2233">' +
        '<g transform="translate(82 152)"><circle cy="-14" r="13"/><rect x="-9" y="-28" width="18" height="4" rx="2"/><rect x="-3.5" y="-37" width="7" height="9"/><path d="M-13 -36 L0 -47 L13 -36 Z" fill="#081c2b"/><circle cy="-49" r="2.2" fill="#081c2b"/></g>' +
        '<g transform="translate(160 152)"><circle cy="-14" r="13"/><rect x="-9" y="-28" width="18" height="4" rx="2"/><rect x="-3.5" y="-37" width="7" height="9"/><path d="M-13 -36 L0 -47 L13 -36 Z" fill="#081c2b"/><circle cy="-49" r="2.2" fill="#081c2b"/></g>' +
        '<g transform="translate(238 152)"><circle cy="-14" r="13"/><rect x="-9" y="-28" width="18" height="4" rx="2"/><rect x="-3.5" y="-37" width="7" height="9"/><path d="M-13 -36 L0 -47 L13 -36 Z" fill="#081c2b"/><circle cy="-49" r="2.2" fill="#081c2b"/></g>' +
        '</g>' +
        '<g class="hz-art__glow">' +
        '<g transform="translate(82 152)"><circle cy="-14" r="27" fill="url(#hzT-glow)"/><g fill="#ffe3ab"><circle cy="-14" r="3.4"/><circle cx="-6.5" cy="-19" r="2.1"/><circle cx="6.5" cy="-19" r="2.1"/><circle cx="-6.5" cy="-9" r="2.1"/><circle cx="6.5" cy="-9" r="2.1"/></g><ellipse cy="22" rx="5" ry="13" fill="#f7c079" opacity=".38"/><circle cy="34" r="2.6" fill="#ffd88f"/></g>' +
        '<g transform="translate(160 152)"><circle cy="-14" r="27" fill="url(#hzT-glow)"/><g fill="#ffe3ab"><circle cy="-14" r="3.4"/><circle cx="-6.5" cy="-19" r="2.1"/><circle cx="6.5" cy="-19" r="2.1"/><circle cx="-6.5" cy="-9" r="2.1"/><circle cx="6.5" cy="-9" r="2.1"/></g><ellipse cy="22" rx="5" ry="13" fill="#f7c079" opacity=".38"/><circle cy="34" r="2.6" fill="#ffd88f"/></g>' +
        '<g transform="translate(238 152)"><circle cy="-14" r="27" fill="url(#hzT-glow)"/><g fill="#ffe3ab"><circle cy="-14" r="3.4"/><circle cx="-6.5" cy="-19" r="2.1"/><circle cx="6.5" cy="-19" r="2.1"/><circle cx="-6.5" cy="-9" r="2.1"/><circle cx="6.5" cy="-9" r="2.1"/></g><ellipse cy="22" rx="5" ry="13" fill="#f7c079" opacity=".38"/><circle cy="34" r="2.6" fill="#ffd88f"/></g>' +
        '</g>' +
        '<g fill="#f5fafe"><circle cx="40" cy="72" r="1.5" opacity=".75"/><circle cx="104" cy="38" r="1.3" opacity=".65"/><circle cx="206" cy="84" r="1.6" opacity=".7"/><circle cx="286" cy="78" r="1.3" opacity=".6"/><circle cx="236" cy="36" r="1.2" opacity=".6"/><circle cx="128" cy="96" r="1.2" opacity=".55"/><circle cx="58" cy="166" r="1.3" opacity=".45"/><circle cx="124" cy="174" r="1.1" opacity=".4"/><circle cx="204" cy="170" r="1.2" opacity=".4"/><circle cx="288" cy="160" r="1.4" opacity=".5"/><circle cx="16" cy="52" r="1.2" opacity=".55"/></g>' +
        '</svg>'
    },
    {
      key: 'bell',
      label: '灵隐 · 飞来峰',
      title: '灵隐晚钟',
      line: '钟声一响，烦恼都轻了。',
      wish: '我在钟声里许了个愿：愿你岁岁平安，事事顺遂。',
      toast: '灵隐的灯亮了',
      art: '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
        '<defs>' +
        '<linearGradient id="hzL-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07182a"/><stop offset=".6" stop-color="#143548"/><stop offset="1" stop-color="#1d4252"/></linearGradient>' +
        '<linearGradient id="hzL-bell" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2a17"/><stop offset=".45" stop-color="#8a663a"/><stop offset="1" stop-color="#3d2c19"/></linearGradient>' +
        '<linearGradient id="hzL-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef6f9"/><stop offset="1" stop-color="#9fbccb"/></linearGradient>' +
        '<radialGradient id="hzL-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe1a6" stop-opacity=".92"/><stop offset=".45" stop-color="#f7b866" stop-opacity=".46"/><stop offset="1" stop-color="#f7b866" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<rect width="320" height="200" fill="url(#hzL-sky)"/>' +
        '<path d="M0 136 L0 66 L26 54 L50 70 L76 60 L104 84 L132 112 L156 136 Z" fill="#0a2131"/>' +
        '<path d="M0 66 L26 54 L50 70 L76 60 L104 84 L132 112" fill="none" stroke="#cfe3ea" stroke-opacity=".28" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M118 136 L150 86 L188 70 L232 78 L266 64 L320 92 L320 136 Z" fill="#0a2232" opacity=".9"/>' +
        '<path d="M150 86 L188 70 L232 78 L266 64" fill="none" stroke="#cfe3ea" stroke-opacity=".2" stroke-width="2" stroke-linejoin="round"/>' +
        '<g fill="#f8eedb"><circle cx="150" cy="30" r="1.1" opacity=".55"/><circle cx="196" cy="18" r=".9" opacity=".45"/><circle cx="242" cy="40" r="1.2" opacity=".5"/><circle cx="300" cy="24" r="1" opacity=".45"/><circle cx="40" cy="24" r="1" opacity=".4"/></g>' +
        '<circle cx="262" cy="40" r="30" fill="url(#hzL-glow)" opacity=".35"/>' +
        '<circle cx="262" cy="40" r="11" fill="#d9c7a4" opacity=".5"/>' +
        '<rect y="150" width="320" height="50" fill="#071a27"/>' +
        '<path d="M0 152 C 60 142 120 146 180 152 C 240 158 280 150 320 146 L320 162 L0 162 Z" fill="#dbe8ee" opacity=".1"/>' +
        '<g fill="#08202f">' +
        '<rect x="0" y="118" width="10" height="52"/><path d="M-4 118 Q 4 108 16 110 L 8 124 Z"/>' +
        '</g>' +
        '<path d="M-8 96 C 14 102 24 118 22 140" fill="none" stroke="#0a2536" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M-6 84 C 18 90 40 98 56 112" fill="none" stroke="#0a2536" stroke-width="4" stroke-linecap="round"/>' +
        '<g fill="#0a2536"><path d="M14 108 q10 -8 22 -6 q-10 4 -16 12 z"/><path d="M34 98 q12 -6 24 -2 q-12 2 -18 10 z"/><path d="M6 120 q12 -4 22 2 q-12 0 -18 8 z"/><path d="M46 112 q10 -4 20 2 q-10 0 -14 8 z"/></g>' +
        '<g fill="#e9f3f7" opacity=".75"><path d="M14 108 q10 -8 22 -6 q-4 3 -8 5 q-8 0 -14 1 z"/><path d="M34 98 q12 -6 24 -2 q-6 2 -10 3 q-8 -2 -14 -1 z"/><path d="M6 120 q12 -4 22 2 q-6 -1 -10 0 q-6 0 -12 -2 z"/></g>' +
        '<g>' +
        '<path d="M18 86 Q 60 68 84 50 Q 108 68 150 86 L 143 92 H 25 Z" fill="#071a28"/>' +
        '<path d="M25 85 Q 60 68 84 50 Q 108 68 143 85" fill="none" stroke="#e6f1f5" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>' +
        '<rect x="30" y="92" width="108" height="7" rx="1.5" fill="#0a1f2e"/>' +
        '<rect x="40" y="99" width="5" height="42" fill="#0a1f2e"/><rect x="123" y="99" width="5" height="42" fill="#0a1f2e"/>' +
        '<rect x="83" y="99" width="3" height="14" fill="#3b2c1b"/>' +
        '<path d="M66 116 H100 Q 103 116 103 120 L 107 150 Q 107 158 99 158 H 67 Q 59 158 59 150 L 63 120 Q 63 116 66 116 Z" fill="url(#hzL-bell)"/>' +
        '<rect x="57" y="155" width="52" height="6" rx="3" fill="#3a2a18"/>' +
        '<ellipse cx="105" cy="134" rx="4" ry="9" fill="#3a2a18"/>' +
        '<path d="M66 116 H100" fill="none" stroke="#d9c08c" stroke-opacity=".5" stroke-width="1.6"/>' +
        '<rect x="66" y="110" width="34" height="6" rx="3" fill="#dfe9ee" opacity=".85"/>' +
        '<g fill="#0a1f2e"><rect x="138" y="136" width="4" height="34"/></g>' +
        '<rect x="112" y="132" width="48" height="7" rx="3.5" fill="#5a3b22"/>' +
        '<rect x="122" y="112" width="2" height="20" fill="#3a2a18"/><rect x="146" y="112" width="2" height="20" fill="#3a2a18"/>' +
        '<rect x="116" y="104" width="40" height="5" rx="2" fill="#0a1f2e"/>' +
        '</g>' +
        '<g>' +
        '<path d="M180 92 Q 204 82 218 68 H 244 Q 258 82 284 92 L 278 97 H 186 Z" fill="#081c2a"/>' +
        '<path d="M186 91 Q 204 82 218 68 H 244 Q 258 82 278 91" fill="none" stroke="#e6f1f5" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="192" y="97" width="80" height="6" fill="#0a2030"/>' +
        '<rect x="196" y="103" width="72" height="4" fill="#0a2030"/>' +
        '<path d="M190 156 V 122 L 214 112 H 250 L 274 122 V 156 Z" fill="#081c2a"/>' +
        '<rect x="190" y="112" width="84" height="5" fill="#0a2131"/>' +
        '<rect x="200" y="120" width="6" height="36" fill="#0c2537"/><rect x="226" y="120" width="6" height="36" fill="#0c2537"/><rect x="252" y="120" width="6" height="36" fill="#0c2537"/>' +
        '<rect x="186" y="156" width="92" height="6" fill="#0a1e2d"/><rect x="180" y="162" width="104" height="6" fill="#0b2131"/>' +
        '</g>' +
        '<g fill="#7c3a30"><circle cx="196" cy="112" r="3.4"/><circle cx="266" cy="112" r="3.4"/></g>' +
        '<g fill="#081c2a"><rect x="206" y="172" width="4" height="4"/></g>' +
        '<g fill="#becfd8" opacity=".35"><path d="M203 170 q-6 -10 2 -16 q8 -6 0 -14 q-6 -8 2 -12" fill="none" stroke="#becfd8" stroke-width="1.6" stroke-linecap="round"/><path d="M216 168 q6 -10 -1 -18 q-6 -8 3 -14" fill="none" stroke="#becfd8" stroke-width="1.4" stroke-linecap="round"/></g>' +
        '<g class="hz-art__glow">' +
        '<circle cx="84" cy="150" r="34" fill="url(#hzL-glow)" opacity=".9"/>' +
        '<path d="M67 150 Q 84 160 101 150 L 100 155 Q 84 165 68 155 Z" fill="#ffe0a2" opacity=".8"/>' +
        '<ellipse cx="84" cy="176" rx="30" ry="8" fill="url(#hzL-glow)" opacity=".8"/>' +
        '<g fill="#ffdc9a"><rect x="203" y="126" width="18" height="22" rx="2"/><rect x="235" y="126" width="18" height="22" rx="2"/><rect x="260" y="126" width="10" height="22" rx="2"/></g>' +
        '<g stroke="#8a5a24" stroke-opacity=".55" stroke-width="1.2"><path d="M212 126 v22 M206 137 h12 M244 126 v22 M238 137 h12"/></g>' +
        '<circle cx="196" cy="112" r="14" fill="url(#hzL-glow)"/><circle cx="266" cy="112" r="14" fill="url(#hzL-glow)"/>' +
        '<circle cx="196" cy="112" r="3.6" fill="#ffe2a8"/><circle cx="266" cy="112" r="3.6" fill="#ffe2a8"/>' +
        '<circle cx="206" cy="172" r="10" fill="url(#hzL-glow)" opacity=".7"/><circle cx="208" cy="170" r="1.8" fill="#ffd88f"/>' +
        '</g>' +
        '<g fill="#f5fafe"><circle cx="60" cy="34" r="1.5" opacity=".7"/><circle cx="108" cy="54" r="1.3" opacity=".65"/><circle cx="172" cy="48" r="1.6" opacity=".7"/><circle cx="290" cy="70" r="1.4" opacity=".6"/><circle cx="18" cy="60" r="1.2" opacity=".55"/><circle cx="130" cy="140" r="1.3" opacity=".5"/><circle cx="176" cy="172" r="1.2" opacity=".45"/><circle cx="156" cy="120" r="1.1" opacity=".5"/><circle cx="302" cy="130" r="1.3" opacity=".5"/><circle cx="46" cy="150" r="1.2" opacity=".5"/></g>' +
        '</svg>'
    },
    {
      key: 'street',
      label: '河坊街 · 夜市',
      title: '河坊灯火',
      line: '灯亮起来，热闹都归你。',
      wish: '等哪天你来了杭州，这整条街的灯火，我都陪你逛一遍。',
      toast: '河坊街的灯亮了',
      art: '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
        '<defs>' +
        '<linearGradient id="hzH-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071827"/><stop offset=".6" stop-color="#153649"/><stop offset="1" stop-color="#1c4152"/></linearGradient>' +
        '<linearGradient id="hzH-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2537"/><stop offset="1" stop-color="#04101a"/></linearGradient>' +
        '<linearGradient id="hzH-lan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset="1" stop-color="#e2533f"/></linearGradient>' +
        '<radialGradient id="hzH-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd08a" stop-opacity=".95"/><stop offset=".45" stop-color="#f79c54" stop-opacity=".48"/><stop offset="1" stop-color="#f79c54" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<rect width="320" height="200" fill="url(#hzH-sky)"/>' +
        '<g fill="#f8eedb"><circle cx="60" cy="22" r="1.1" opacity=".5"/><circle cx="140" cy="16" r=".9" opacity=".4"/><circle cx="236" cy="20" r="1.1" opacity=".5"/><circle cx="292" cy="34" r=".9" opacity=".4"/><circle cx="24" cy="44" r=".9" opacity=".4"/><circle cx="190" cy="40" r=".8" opacity=".35"/></g>' +
        '<path d="M110 128 V 92 Q 124 82 134 70 L 186 70 Q 196 82 210 92 V 128 Z" fill="#0a2131"/>' +
        '<path d="M102 92 Q 124 84 134 70 L 186 70 Q 196 84 218 92 L 212 97 H 108 Z" fill="#081c2b"/>' +
        '<path d="M108 91 Q 124 84 134 70 L 186 70 Q 196 84 212 91" fill="none" stroke="#e6f1f5" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M0 128 V 96 L 78 108 V 172 H 0 Z" fill="#0a2030"/>' +
        '<path d="M-4 96 L 84 108 L 84 114 L -4 102 Z" fill="#071a28"/>' +
        '<path d="M-4 96 L 84 108" fill="none" stroke="#e6f1f5" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M320 124 V 92 L 242 106 V 170 H 320 Z" fill="#0a2030"/>' +
        '<path d="M324 92 L 236 106 L 236 112 L 324 98 Z" fill="#071a28"/>' +
        '<path d="M324 92 L 236 106" fill="none" stroke="#e6f1f5" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>' +
        '<g fill="#0c2537"><rect x="10" y="114" width="20" height="58"/><rect x="64" y="118" width="8" height="54"/><rect x="286" y="112" width="20" height="60"/><rect x="250" y="118" width="8" height="54"/></g>' +
        '<g fill="#0d2434"><rect x="16" y="126" width="24" height="30" rx="1"/><rect x="280" y="124" width="24" height="32" rx="1"/><rect x="140" y="100" width="20" height="26" rx="1"/></g>' +
        '<rect y="166" width="320" height="34" fill="url(#hzH-ground)"/>' +
        '<g stroke="#9fc6d6" stroke-opacity=".14" stroke-width="1.2" fill="none"><path d="M108 172 H 212"/><path d="M84 182 H 236"/><path d="M56 193 H 264"/><path d="M160 166 V 200"/></g>' +
        '<path d="M0 64 Q 160 112 320 60" fill="none" stroke="#3d4a46" stroke-width="1.6"/>' +
        '<g fill="#6e2428"><ellipse cx="32" cy="80" rx="6" ry="8"/><ellipse cx="82" cy="93" rx="6" ry="8"/><ellipse cx="130" cy="100" rx="6" ry="8"/><ellipse cx="178" cy="100" rx="6" ry="8"/><ellipse cx="226" cy="94" rx="6" ry="8"/><ellipse cx="274" cy="82" rx="6" ry="8"/></g>' +
        '<g fill="#3d2a1c"><rect x="27" y="70" width="10" height="3" rx="1"/><rect x="77" y="83" width="10" height="3" rx="1"/><rect x="125" y="90" width="10" height="3" rx="1"/><rect x="173" y="90" width="10" height="3" rx="1"/><rect x="221" y="84" width="10" height="3" rx="1"/><rect x="269" y="72" width="10" height="3" rx="1"/></g>' +
        '<g>' +
        '<path d="M114 164 Q 128 138 144 164 Z" fill="#7e322d"/>' +
        '<path d="M114 164 Q 128 138 144 164" fill="none" stroke="#e6f1f5" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M129 162 V 180" stroke="#2b1c12" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="129" cy="170" r="5" fill="#0a1e2d"/><rect x="124" y="175" width="10" height="17" rx="4" fill="#0a1e2d"/>' +
        '</g>' +
        '<g class="hz-art__glow">' +
        '<g>' +
        '<circle cx="32" cy="80" r="22" fill="url(#hzH-glow)"/><circle cx="82" cy="93" r="22" fill="url(#hzH-glow)"/><circle cx="130" cy="100" r="22" fill="url(#hzH-glow)"/><circle cx="178" cy="100" r="22" fill="url(#hzH-glow)"/><circle cx="226" cy="94" r="22" fill="url(#hzH-glow)"/><circle cx="274" cy="82" r="22" fill="url(#hzH-glow)"/>' +
        '</g>' +
        '<g fill="url(#hzH-lan)"><ellipse cx="32" cy="80" rx="6" ry="8"/><ellipse cx="82" cy="93" rx="6" ry="8"/><ellipse cx="130" cy="100" rx="6" ry="8"/><ellipse cx="178" cy="100" rx="6" ry="8"/><ellipse cx="226" cy="94" rx="6" ry="8"/><ellipse cx="274" cy="82" rx="6" ry="8"/></g>' +
        '<g stroke="#f7b866" stroke-width="1.4" stroke-linecap="round"><path d="M32 88 v7"/><path d="M82 101 v7"/><path d="M130 108 v7"/><path d="M178 108 v7"/><path d="M226 102 v7"/><path d="M274 90 v7"/></g>' +
        '<g fill="#ffd88f"><rect x="16" y="126" width="24" height="30" rx="1"/><rect x="280" y="124" width="24" height="32" rx="1"/><rect x="140" y="100" width="20" height="26" rx="1"/></g>' +
        '<g stroke="#8a5a24" stroke-opacity=".6" stroke-width="1.2"><path d="M28 126 v30 M22 136 h12 M22 146 h12 M292 124 v32 M286 134 h12 M286 146 h12 M150 100 v26 M145 112 h10"/></g>' +
        '<g fill="#f7b866" opacity=".32"><ellipse cx="32" cy="176" rx="16" ry="3.4"/><ellipse cx="130" cy="180" rx="18" ry="3.6"/><ellipse cx="178" cy="180" rx="18" ry="3.6"/><ellipse cx="274" cy="176" rx="16" ry="3.4"/><ellipse cx="292" cy="168" rx="18" ry="4"/><ellipse cx="28" cy="168" rx="18" ry="4"/></g>' +
        '</g>' +
        '<g fill="#f5fafe"><circle cx="50" cy="42" r="1.5" opacity=".7"/><circle cx="106" cy="58" r="1.3" opacity=".65"/><circle cx="212" cy="52" r="1.6" opacity=".7"/><circle cx="252" cy="36" r="1.3" opacity=".6"/><circle cx="292" cy="56" r="1.4" opacity=".6"/><circle cx="156" cy="60" r="1.2" opacity=".55"/><circle cx="72" cy="140" r="1.2" opacity=".45"/><circle cx="238" cy="148" r="1.3" opacity=".45"/><circle cx="190" cy="158" r="1.1" opacity=".4"/><circle cx="102" cy="176" r="1.2" opacity=".4"/></g>' +
        '</svg>'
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

  const DEFAULT_PROFILE = normalizeProfile(DEFAULTS);

  /* ------------------------------------------------------------------------
     迷你 raw DEFLATE：专属链接里大部分是中文长文本，先压缩再 base64url，
     链接能短掉四分之一，二维码也随之更疏朗、更好扫。
     编码只输出 fixed Huffman 块（LZ77 + lazy 匹配）；解码支持 stored / fixed 块。
     ------------------------------------------------------------------------ */
  const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];

  function reverseBits(code, len) {
    let r = 0;
    for (let i = 0; i < len; i++) r = (r << 1) | ((code >>> i) & 1);
    return r;
  }

  function deflateRaw(data) {
    const n = data.length;
    const out = [];
    let acc = 0;
    let nbits = 0;

    function putBits(value, count) {
      acc |= value << nbits;
      nbits += count;
      while (nbits >= 8) {
        out.push(acc & 0xff);
        acc >>>= 8;
        nbits -= 8;
      }
    }

    function putLitSym(sym) {
      if (sym <= 143) putBits(reverseBits(0x30 + sym, 8), 8);
      else putBits(reverseBits(0x190 + sym - 144, 9), 9);
    }

    function putLenSym(sym) {
      if (sym <= 279) putBits(reverseBits(sym - 256, 7), 7);
      else putBits(reverseBits(0xc0 + sym - 280, 8), 8);
    }

    function putMatch(len, dist) {
      let li = 0;
      if (len === 258) {
        li = LEN_BASE.length - 1;
      } else {
        for (let k = 1; k < LEN_BASE.length - 1 && LEN_BASE[k] <= len; k++) li = k;
      }
      putLenSym(257 + li);
      if (LEN_EXTRA[li]) putBits(len - LEN_BASE[li], LEN_EXTRA[li]);

      let di = DIST_BASE.length - 1;
      for (let k = 0; k < DIST_BASE.length; k++) {
        if (dist < DIST_BASE[k]) { di = k - 1; break; }
      }
      putBits(reverseBits(di, 5), 5);
      if (DIST_EXTRA[di]) putBits(dist - DIST_BASE[di], DIST_EXTRA[di]);
    }

    putBits(1, 1); // BFINAL
    putBits(1, 2); // BTYPE = 01（fixed Huffman）

    const HASH_BITS = 15;
    const HASH_SIZE = 1 << HASH_BITS;
    const MAX_CHAIN = 48;
    const head = new Int32Array(HASH_SIZE).fill(-1);
    const prev = new Int32Array(n).fill(-1);

    function hashAt(pos) {
      const h = Math.imul(data[pos], 0x1e35a7bd) ^ Math.imul(data[pos + 1], 0x2c1b3c6d) ^ Math.imul(data[pos + 2], 0x297a2d39);
      return (h >>> (32 - HASH_BITS)) & (HASH_SIZE - 1);
    }

    function insert(pos) {
      if (pos + 3 > n) return;
      const h = hashAt(pos);
      prev[pos] = head[h];
      head[h] = pos;
    }

    function findMatch(pos) {
      let bestLen = 0;
      let bestDist = 0;
      if (pos + 3 > n) return { len: 0, dist: 0 };
      const maxLen = Math.min(258, n - pos);
      let cand = head[hashAt(pos)];
      let chain = MAX_CHAIN;
      while (cand >= 0 && chain > 0) {
        const dist = pos - cand;
        if (dist > 32768) break;
        if (data[cand + bestLen] === data[pos + bestLen]) {
          let len = 0;
          while (len < maxLen && data[cand + len] === data[pos + len]) len++;
          if (len > bestLen) {
            bestLen = len;
            bestDist = dist;
            if (len >= maxLen) break;
          }
        }
        cand = prev[cand];
        chain--;
      }
      return { len: bestLen, dist: bestDist };
    }

    let i = 0;
    while (i < n) {
      const m1 = findMatch(i);
      if (m1.len >= 3) {
        insert(i);
        const m2 = i + 1 < n ? findMatch(i + 1) : { len: 0, dist: 0 };
        if (m2.len > m1.len) {
          putLitSym(data[i]);
          i++;
          continue;
        }
        putMatch(m1.len, m1.dist);
        for (let k = 1; k < m1.len; k++) insert(i + k);
        i += m1.len;
      } else {
        insert(i);
        putLitSym(data[i]);
        i++;
      }
    }

    putLenSym(256);
    if (nbits > 0) out.push(acc & 0xff);
    return Uint8Array.from(out);
  }

  function inflateRaw(src) {
    let bytePos = 0;
    let bitPos = 0;

    function readBit() {
      const b = (src[bytePos] >>> bitPos) & 1;
      bitPos++;
      if (bitPos === 8) { bitPos = 0; bytePos++; }
      return b;
    }

    function readBits(count) {
      let v = 0;
      for (let i = 0; i < count; i++) v |= readBit() << i;
      return v;
    }

    function decodeLit() {
      let code = 0;
      for (let len = 1; len <= 9; len++) {
        code = (code << 1) | readBit();
        if (len === 7) {
          if (code <= 0x17) return 256 + code;
        } else if (len === 8) {
          if (code >= 0x30 && code <= 0xbf) return code - 0x30;
          if (code >= 0xc0 && code <= 0xc7) return 280 + (code - 0xc0);
        } else if (code >= 0x190) {
          return 144 + (code - 0x190);
        }
      }
      throw new Error('bad huffman code');
    }

    const out = [];
    let bfinal = 0;
    do {
      bfinal = readBit();
      const btype = readBits(2);
      if (btype === 0) {
        if (bitPos > 0) { bitPos = 0; bytePos++; }
        const len = src[bytePos] | (src[bytePos + 1] << 8);
        const nlen = src[bytePos + 2] | (src[bytePos + 3] << 8);
        if ((len ^ 0xffff) !== nlen) throw new Error('bad stored block');
        bytePos += 4;
        for (let k = 0; k < len; k++) out.push(src[bytePos++]);
      } else if (btype === 1) {
        for (;;) {
          const sym = decodeLit();
          if (sym < 256) {
            out.push(sym);
            continue;
          }
          if (sym === 256) break;
          const li = sym - 257;
          const len = LEN_BASE[li] + readBits(LEN_EXTRA[li]);
          let dcode = 0;
          for (let k = 0; k < 5; k++) dcode = (dcode << 1) | readBit();
          const dist = DIST_BASE[dcode] + readBits(DIST_EXTRA[dcode]);
          const start = out.length - dist;
          if (start < 0) throw new Error('bad distance');
          for (let k = 0; k < len; k++) out.push(out[start + k]);
          if (out.length > 1048576) throw new Error('too large');
        }
      } else {
        throw new Error('bad block type');
      }
    } while (!bfinal);
    return Uint8Array.from(out);
  }

  function bytesToBase64Url(bytes) {
    let binary = '';
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(token) {
    const base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = window.atob(padded);
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  }

  // 与站点默认内容完全一致时，用一个极短令牌（g = gift）：链接和二维码都会非常干净
  // 旧版令牌都是 JSON 的 base64，必以 eyJ 开头，不会和它冲突
  const SHORT_TOKEN = 'g';

  // 中文一字在 UTF-8 里要 3 个字节，在 UTF-16 里只要 2 个：压缩前先换成 UTF-16LE 更省
  function utf16Bytes(text) {
    const bytes = new Uint8Array(text.length * 2);
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      bytes[i * 2] = code & 0xff;
      bytes[i * 2 + 1] = code >>> 8;
    }
    return bytes;
  }

  function stringFromUtf16(bytes) {
    let out = '';
    for (let i = 0; i + 1 < bytes.length; i += 2) {
      out += String.fromCharCode(bytes[i] | (bytes[i + 1] << 8));
    }
    return out;
  }

  function encodeProfile(data) {
    try {
      if (JSON.stringify(data) === JSON.stringify(DEFAULT_PROFILE)) return SHORT_TOKEN;
      const json = JSON.stringify({
        v: 1,
        to: data.to,
        from: data.from,
        place: data.place,
        letter: data.letter,
        quote: data.quote
      });
      const plain = bytesToBase64Url(new TextEncoder().encode(json));
      const packed = bytesToBase64Url(deflateRaw(utf16Bytes(json)));
      return packed.length + 2 < plain.length ? 'z.' + packed : plain;
    } catch (err) {
      return '';
    }
  }

  function decodeProfile(token) {
    try {
      if (!token || typeof token !== 'string') return null;
      if (token === SHORT_TOKEN) return { v: 1 };
      const bytes = base64UrlToBytes(token.indexOf('z.') === 0 ? token.slice(2) : token);
      const json = token.indexOf('z.') === 0
        ? stringFromUtf16(inflateRaw(bytes))
        : new TextDecoder().decode(bytes);
      const data = JSON.parse(json);
      return data && typeof data === 'object' ? data : null;
    } catch (err) {
      return null;
    }
  }

  let profile = normalizeProfile(Object.assign({}, DEFAULTS, readJSON(STORAGE.profile) || {}));

  /* ========================================================================
     访问模式：gift（收到专属链接的人）/ waiting（专属链接已生效但未到启封时间）
     / editor（寄信人，带编辑口令）/ gate（其余人）
     源码里只放口令的 SHA-256，不放明文，光看页面源码猜不出口令
     ======================================================================== */

  const EDIT_KEY_HASH = 'b581a4c5245399489bd443f52b3b77a7d16e8941986434a8404583f8c59ee6e9';
  // 启封时间：北京时间 2026-12-25 00:00:00（UTC 2026-12-24 16:00），此前专属链接只看到倒计时页
  const UNLOCK_AT = Date.parse('2026-12-24T16:00:00Z');

  function isBeforeUnlock() {
    return Date.now() < UNLOCK_AT;
  }

  function sha256Hex(text) {
    try {
      if (!window.crypto || !window.crypto.subtle) return Promise.resolve('');
      return window.crypto.subtle
        .digest('SHA-256', new TextEncoder().encode(text))
        .then((buffer) => {
          let hex = '';
          new Uint8Array(buffer).forEach((byte) => { hex += byte.toString(16).padStart(2, '0'); });
          return hex;
        })
        .catch(() => '');
    } catch (err) {
      return Promise.resolve('');
    }
  }

  // 支持专属链接：?d=...（携带完整定制内容），以及 ?to=小名&from=我的名字 这类简短参数
  let giftLinkApplied = false;
  let editKey = '';
  try {
    const params = new URLSearchParams(window.location.search);
    editKey = params.get('edit') || '';
    if (params.has('d')) {
      const rawToken = params.get('d');
      const shared = decodeProfile(rawToken);
      if (shared) {
        // 极短令牌代表「站点默认内容 + 专属模式」，不受本机缓存影响
        profile = rawToken === SHORT_TOKEN
          ? normalizeProfile(DEFAULTS)
          : normalizeProfile(Object.assign({}, profile, shared));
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

  let accessMode = 'gate';
  const rootEl = document.documentElement;

  function applyAccessMode(nextMode) {
    accessMode = nextMode;
    rootEl.classList.toggle('is-gift', accessMode === 'gift');
    rootEl.classList.toggle('is-waiting', accessMode === 'waiting');
    rootEl.classList.toggle('is-editor', accessMode === 'editor');
    rootEl.classList.toggle('is-gate', accessMode === 'gate');
    rootEl.classList.remove('is-pending');
    // 专属链接（gift）下整页不出现任何编辑入口；只有寄信人的编辑模式才显示
    const giftButtons = [$('#customizeBtn'), $('#customizeBtnFooter')];
    giftButtons.forEach((btn) => {
      if (!btn) return;
      if (accessMode === 'editor') btn.removeAttribute('hidden');
      else btn.setAttribute('hidden', '');
    });
    if (accessMode === 'gate' || accessMode === 'waiting') {
      document.title = '雪夜奇遇 · 江湖雪夜';
      document.body.classList.add('is-locked');
    }
  }

  function resolveAccessMode() {
    const giftMode = () => (isBeforeUnlock() ? 'waiting' : 'gift');
    if (editKey) {
      return sha256Hex(editKey).then((hex) => {
        if (hex && hex === EDIT_KEY_HASH) return 'editor';
        return giftLinkApplied ? giftMode() : 'gate';
      });
    }
    if (giftLinkApplied) return Promise.resolve(giftMode());
    return Promise.resolve('gate');
  }

  /* 启封倒计时：未到 UNLOCK_AT 时每秒刷新，到点自动进入礼物页 */
  let countdownTimer = null;

  function renderCountdown() {
    const remain = Math.max(0, UNLOCK_AT - Date.now());
    const total = Math.floor(remain / 1000);
    const parts = {
      cdDays: Math.floor(total / 86400),
      cdHours: Math.floor((total % 86400) / 3600),
      cdMins: Math.floor((total % 3600) / 60),
      cdSecs: total % 60,
    };
    Object.keys(parts).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(parts[id]).padStart(2, '0');
    });
    return remain;
  }

  function startWaiting() {
    const tick = () => {
      if (renderCountdown() > 0) return;
      window.clearInterval(countdownTimer);
      countdownTimer = null;
      applyAccessMode('gift');
      window.scrollTo(0, 0);
      init();
    };
    tick();
    if (countdownTimer === null && accessMode === 'waiting') {
      countdownTimer = window.setInterval(tick, 1000);
    }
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
      scenes: SCENES.map(() => false),
      memories: MEMORIES.map(() => false),
      fortunes: [],
      gifts: GIFTS.map(() => false),
      letterUnlocked: false
    };
  }

  function loadState() {
    const raw = readJSON(STORAGE.state) || {};
    const next = freshState();
    if (Array.isArray(raw.scenes)) {
      next.scenes = next.scenes.map((_, index) => Boolean(raw.scenes[index]));
    }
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
     卷一 · 杭州四景
     ======================================================================== */

  const sceneGrid = $('#sceneGrid');
  const sceneCount = $('#sceneCount');
  const sceneDots = $('#sceneDots');
  const sceneReward = $('#sceneReward');

  function updateSceneUI(celebrate) {
    const count = state.scenes.filter(Boolean).length;
    if (sceneCount) sceneCount.textContent = String(count);
    if (sceneDots) {
      $$('.scene-dots__dot', sceneDots).forEach((dot, index) => {
        dot.classList.toggle('is-lit', Boolean(state.scenes[index]));
      });
    }
    const all = count === SCENES.length;
    if (sceneReward) {
      sceneReward.hidden = !all;
      if (all && celebrate) {
        sceneReward.classList.remove('is-celebrating');
        void sceneReward.offsetWidth;
        sceneReward.classList.add('is-celebrating');
        Music.chime(['G4', 'C5', 'E5', 'G5', 'B5', 'D6'], 0.1);
      }
    }
  }

  function toggleScene(index) {
    const cards = $$('.scene-card', sceneGrid);
    const card = cards[index];
    const scene = SCENES[index];
    if (!card || !scene || state.scenes[index]) return;
    state.scenes[index] = true;
    card.classList.add('is-lit');
    card.setAttribute('aria-pressed', 'true');
    card.setAttribute('aria-label', scene.title + '：已点亮');
    const stateEl = $('.scene-card__state', card);
    if (stateEl) stateEl.textContent = '灯火已亮';
    const wishEl = $('.scene-card__wish', card);
    if (wishEl) wishEl.textContent = scene.wish;
    saveState();
    Music.chime(['E5', 'G5'], 0.085);
    showToast(scene.toast);
    updateSceneUI(state.scenes.every(Boolean));
  }

  function renderScenes() {
    if (!sceneGrid) return;
    sceneGrid.textContent = '';
    if (sceneDots) {
      sceneDots.textContent = '';
      SCENES.forEach((scene, index) => {
        const dot = document.createElement('span');
        dot.className = 'scene-dots__dot' + (state.scenes[index] ? ' is-lit' : '');
        dot.title = scene.title;
        sceneDots.appendChild(dot);
      });
    }
    SCENES.forEach((scene, index) => {
      const lit = Boolean(state.scenes[index]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-card reveal' + (lit ? ' is-lit' : '');
      btn.setAttribute('aria-pressed', String(lit));
      btn.setAttribute('aria-label', scene.title + '，' + (lit ? '已点亮' : '点一下，点亮这盏灯'));
      btn.innerHTML =
        '<span class="scene-card__art">' + scene.art +
          '<span class="scene-card__lamp" aria-hidden="true"></span>' +
        '</span>' +
        '<span class="scene-card__body">' +
          '<span class="scene-card__label"></span>' +
          '<span class="scene-card__title"></span>' +
          '<span class="scene-card__line"></span>' +
          '<span class="scene-card__wish" aria-hidden="true"></span>' +
          '<span class="scene-card__foot">' +
            '<span class="scene-card__state"></span>' +
            '<span class="scene-card__no" aria-hidden="true"></span>' +
          '</span>' +
        '</span>';
      $('.scene-card__label', btn).textContent = scene.label;
      $('.scene-card__title', btn).textContent = scene.title;
      $('.scene-card__line', btn).textContent = scene.line;
      $('.scene-card__wish', btn).textContent = lit ? scene.wish : '灯亮之后，这里会有一句悄悄话。';
      $('.scene-card__state', btn).textContent = lit ? '灯火已亮' : '点亮这盏灯';
      $('.scene-card__no', btn).textContent = '景 ' + CN_NUM[index];
      btn.addEventListener('click', () => toggleScene(index));
      sceneGrid.appendChild(btn);
    });
    updateSceneUI(false);
  }

  /* ========================================================================
     卷二 · 同行录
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
     卷三 · 奇遇签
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
     卷四 · 圣诞礼匣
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
     卷五 · 心笺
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

    // 远山塔影：西湖边的保俶塔
    ctx.save();
    ctx.translate(176, 700);
    ctx.scale(1.6, 1.6);
    ctx.fillStyle = '#0e2c3d';
    ctx.fillRect(-1.4, -18, 2.8, 72);
    [[-9, 2], [-8, 11], [-7, 21], [-6, 31], [-5, 42]].forEach(([w, y]) => {
      ctx.beginPath();
      ctx.moveTo(-w, y + 6);
      ctx.lineTo(0, y - 4);
      ctx.lineTo(w, y + 6);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillRect(-4, 48, 8, 20);
    ctx.fillStyle = 'rgba(243,207,149,0.6)';
    ctx.fillRect(-1.3, 53, 2.6, 5);
    ctx.restore();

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

  function readFormProfile() {
    return normalizeProfile({
      to: fieldTo ? fieldTo.value : '',
      from: fieldFrom ? fieldFrom.value : '',
      place: fieldPlace ? fieldPlace.value : '',
      letter: fieldLetter ? fieldLetter.value : '',
      quote: fieldQuote ? fieldQuote.value : ''
    });
  }

  // 把面板里写好的内容存进本地并立刻生效
  function commitFormProfile() {
    profile = readFormProfile();
    writeJSON(STORAGE.profile, profile);
    applyProfile();
  }

  function copyText(text, onDone, onFail) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(onDone).catch(onFail);
    } else {
      onFail();
    }
  }

  if (customForm) {
    customForm.addEventListener('submit', (event) => {
      event.preventDefault();
      commitFormProfile();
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
      commitFormProfile();
      const link = buildShareLink(profile);
      const fallback = () => {
        closeDrawer();
        window.prompt('复制下面的专属链接发给她：', link);
      };
      copyText(link, () => {
        closeDrawer();
        showToast('专属链接已复制，发给她就能带着你的定制打开');
      }, fallback);
    });
  }

  /* ========================================================================
     专属二维码：把专属链接画成二维码，扫一扫直接打开
     ======================================================================== */

  const qrModal = $('#qrModal');
  const qrCodeEl = $('#qrCode');
  const qrHintEl = $('#qrHint');
  let qrPayload = null;

  function buildQrMatrix(text) {
    if (typeof window.qrcode !== 'function') return null;
    try {
      // 识别等级 L：内容较多时版本更低、模块更大，屏幕扫描更稳
      const qr = window.qrcode(0, 'L');
      qr.addData(text, 'Byte');
      qr.make();
      const count = qr.getModuleCount();
      const modules = [];
      for (let r = 0; r < count; r++) {
        const row = new Uint8Array(count);
        for (let c = 0; c < count; c++) row[c] = qr.isDark(r, c) ? 1 : 0;
        modules.push(row);
      }
      return { count, modules };
    } catch (err) {
      return null;
    }
  }

  const QR_QUIET = 4;
  const QR_DARK = '#0b1220';
  const QR_LIGHT = '#ffffff';

  function qrSvgMarkup(qr) {
    const size = qr.count + QR_QUIET * 2;
    let d = '';
    for (let r = 0; r < qr.count; r++) {
      let c = 0;
      while (c < qr.count) {
        if (!qr.modules[r][c]) { c++; continue; }
        let run = 1;
        while (c + run < qr.count && qr.modules[r][c + run]) run++;
        d += 'M' + (c + QR_QUIET) + ' ' + (r + QR_QUIET) + 'h' + run + 'v1h-' + run + 'z';
        c += run;
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges" focusable="false" aria-hidden="true">' +
      '<rect width="' + size + '" height="' + size + '" fill="' + QR_LIGHT + '"/>' +
      '<path d="' + d + '" fill="' + QR_DARK + '"/></svg>';
  }

  function drawQrCanvas(qr, scale) {
    const size = qr.count + QR_QUIET * 2;
    const canvas = document.createElement('canvas');
    canvas.width = size * scale;
    canvas.height = size * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = QR_LIGHT;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = QR_DARK;
    for (let r = 0; r < qr.count; r++) {
      for (let c = 0; c < qr.count; c++) {
        if (qr.modules[r][c]) ctx.fillRect((c + QR_QUIET) * scale, (r + QR_QUIET) * scale, scale, scale);
      }
    }
    return canvas;
  }

  function openQrModal() {
    if (!qrModal) return;
    const link = buildShareLink(profile);
    const qr = buildQrMatrix(link);
    if (!qr) {
      showToast('内容有点长，二维码没生成出来，先用「复制专属链接」发给她吧');
      return;
    }
    qrPayload = { link, qr };
    qrModal.classList.remove('is-zoom');
    // 码点较密时允许点一下二维码放大，方便对方用相机直接对着屏幕扫
    qrModal.classList.toggle('is-dense', qr.count >= 89);
    if (qrCodeEl) qrCodeEl.innerHTML = qrSvgMarkup(qr);
    const toEl = $('#qrCaptionTo');
    const fromEl = $('#qrCaptionFrom');
    if (toEl) toEl.textContent = '致 · ' + profile.to;
    if (fromEl) fromEl.textContent = profile.from + ' 留';
    if (qrHintEl) {
      qrHintEl.textContent = qr.count >= 89
        ? '内容写得比较满，码点略密：点一下二维码可以放大来扫；也可以点「保存二维码图片」发给她，在微信里长按识别。'
        : '用手机相机或微信扫一扫，就能直接打开这份只属于她的惊喜。';
    }
    openDialog(qrModal);
    Music.chime(['E5', 'G5', 'C6'], 0.08);
  }

  if (qrCodeEl) {
    qrCodeEl.addEventListener('click', () => {
      if (!qrModal || !qrModal.classList.contains('is-dense')) return;
      qrModal.classList.toggle('is-zoom');
    });
  }

  const qrCodeBtn = $('#qrCodeBtn');
  if (qrCodeBtn) {
    qrCodeBtn.addEventListener('click', () => {
      commitFormProfile();
      closeDrawer();
      openQrModal();
    });
  }

  const downloadQrBtn = $('#downloadQr');
  if (downloadQrBtn) {
    downloadQrBtn.addEventListener('click', () => {
      if (!qrPayload) return;
      try {
        const qr = qrPayload.qr;
        const scale = Math.max(8, Math.min(24, Math.ceil(1500 / (qr.count + QR_QUIET * 2))));
        const canvas = drawQrCanvas(qr, scale);
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = '雪夜惊喜二维码.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast('二维码已保存，发给她长按就能识别');
      } catch (err) {
        showToast('保存失败了，试试直接扫屏幕上的二维码');
      }
    });
  }

  const copyQrLinkBtn = $('#copyQrLink');
  if (copyQrLinkBtn) {
    copyQrLinkBtn.addEventListener('click', () => {
      if (!qrPayload) return;
      copyText(qrPayload.link, () => {
        showToast('专属链接已复制，发给她就能带着你的定制打开');
      }, () => {
        window.prompt('复制下面的专属链接发给她：', qrPayload.link);
      });
    });
  }

  /* ========================================================================
     重新体验
     ======================================================================== */

  function resetExperience() {
    const ok = window.confirm('要重新体验一次吗？已点亮的灯、印记、签文和拆开的礼匣会复位，定制内容会保留。');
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
    const sectionIds = ['hangzhou', 'memories', 'fortune', 'gifts', 'letter'];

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

  let pageInited = false;

  function init() {
    if (pageInited) return;
    pageInited = true;
    applyProfile();
    initGlobeSnow();
    renderScenes();
    renderMemories();
    renderFortuneDots();
    updateFortuneUI();
    renderGifts();
    updateLetterUI();
    syncForm();
    updateMusicUI();
    initObservers();
  }

  // 先判定访问模式：门页/启封前倒计时页不初始化正页内容，专属链接（到点后）与编辑模式才进入完整站点
  resolveAccessMode().then((nextMode) => {
    applyAccessMode(nextMode);
    if (nextMode === 'gate') return;
    if (nextMode === 'waiting') {
      startWaiting();
      return;
    }
    init();
  });
})();
