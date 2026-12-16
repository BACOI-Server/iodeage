/* 영덕대게.kr — 다국어 전환기 (language switcher)
   - 헤더·히어로의 언어 버튼으로 전환, 방문자 브라우저 언어 자동 감지(ko/en/ja/zh-Hans/zh-Hant/vi/th/id/ms/tl/ru)
   - 선택은 localStorage에 저장되고 주소의 ?lang= 로도 지정할 수 있습니다.
   - 번역 사전은 i18n/{lang}.js 파일을 필요할 때만 불러옵니다(한국어 방문자는 추가 로딩 없음).
*/
(function () {
  'use strict';

  var LANGS = [
    { code: 'ko', label: '한국어', short: 'KO', htmlLang: 'ko', ogLocale: 'ko_KR' },
    { code: 'en', label: 'English', short: 'EN', htmlLang: 'en', ogLocale: 'en_US' },
    { code: 'ja', label: '日本語', short: 'JA', htmlLang: 'ja', ogLocale: 'ja_JP' },
    { code: 'zh-Hans', label: '简体中文', short: '简', htmlLang: 'zh-Hans', ogLocale: 'zh_CN' },
    { code: 'zh-Hant', label: '繁體中文', short: '繁', htmlLang: 'zh-Hant', ogLocale: 'zh_TW' },
    { code: 'vi', label: 'Tiếng Việt', short: 'VI', htmlLang: 'vi', ogLocale: 'vi_VN' },
    { code: 'th', label: 'ไทย', short: 'TH', htmlLang: 'th', ogLocale: 'th_TH' },
    { code: 'id', label: 'Bahasa Indonesia', short: 'ID', htmlLang: 'id', ogLocale: 'id_ID' },
    { code: 'ms', label: 'Bahasa Melayu', short: 'MS', htmlLang: 'ms', ogLocale: 'ms_MY' },
    { code: 'tl', label: 'Filipino', short: 'TL', htmlLang: 'tl', ogLocale: 'tl_PH' },
    { code: 'ru', label: 'Русский', short: 'RU', htmlLang: 'ru', ogLocale: 'ru_RU' }
  ];
  var STORE = 'iodeage-lang';
  var BOT = /bot|crawl|spider|slurp|googlebot|bingbot|yandex|duckduck|baiduspider|lighthouse/i;

  function infoOf(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
    return LANGS[0];
  }
  function isCode(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return true;
    return false;
  }
  function resolve(tag) {
    if (!tag) return null;
    tag = String(tag).toLowerCase().replace(/_/g, '-');
    if (tag === 'ko' || tag.indexOf('ko-') === 0) return 'ko';
    if (tag === 'en' || tag.indexOf('en-') === 0) return 'en';
    if (tag === 'ja' || tag.indexOf('ja-') === 0) return 'ja';
    if (tag.indexOf('zh') === 0) return /(hant|tw|hk|mo)/.test(tag) ? 'zh-Hant' : 'zh-Hans';
    if (tag === 'vi' || tag.indexOf('vi-') === 0) return 'vi';
    if (tag === 'th' || tag.indexOf('th-') === 0) return 'th';
    if (tag === 'id' || tag.indexOf('id-') === 0 || tag === 'in' || tag.indexOf('in-') === 0) return 'id';
    if (tag === 'ms' || tag.indexOf('ms-') === 0) return 'ms';
    if (tag === 'tl' || tag.indexOf('tl-') === 0 || tag === 'fil' || tag.indexOf('fil-') === 0) return 'tl';
    if (tag === 'ru' || tag.indexOf('ru-') === 0) return 'ru';
    return null;
  }
  function fromNavigator() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var c = resolve(list[i]);
      if (c) return c;
    }
    var first = String(list[0] || '');
    if (first) return 'en'; // 지원하지 않는 언어권 방문자는 영어로 안내
    return null;
  }
  function savedLang() {
    try { return localStorage.getItem(STORE); } catch (e) { return null; }
  }
  function pickInitial() {
    var q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (q && isCode(q)) return q;
    var saved = savedLang();
    if (saved && isCode(saved)) return saved;
    if (BOT.test(navigator.userAgent || '')) return 'ko'; // 검색 로봇에는 한국어 원문을 그대로 보여 줌
    var nav = fromNavigator();
    return nav || 'ko';
  }

  var dictCache = {};
  function loadDict(code, cb) {
    if (dictCache[code]) { cb(null, dictCache[code]); return; }
    if (window.__IODAEGE_I18N__ && window.__IODAEGE_I18N__[code]) { dictCache[code] = window.__IODAEGE_I18N__[code]; cb(null, dictCache[code]); return; }
    var s = document.createElement('script');
    s.src = 'i18n/' + code + '.js';
    s.async = true;
    s.onload = function () {
      var d = window.__IODAEGE_I18N__ && window.__IODAEGE_I18N__[code];
      if (d) { dictCache[code] = d; cb(null, d); } else { cb(new Error('no dictionary')); }
    };
    s.onerror = function () { cb(new Error('load failed')); };
    document.head.appendChild(s);
  }

  function boot() {
    var root = document.documentElement;
    var units = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
    var koHtml = units.map(function (el) { return el.innerHTML; });
    var ATTRS = ['alt', 'aria-label', 'title'];
    var attrEls = {}, koAttr = {};
    ATTRS.forEach(function (a) {
      attrEls[a] = Array.prototype.slice.call(document.querySelectorAll('[data-i18n-' + a + ']'));
      koAttr[a] = attrEls[a].map(function (el) { return el.getAttribute(a) || ''; });
    });
    var metaDesc = document.querySelector('meta[name="description"]');
    var ogTitle = document.querySelector('meta[property="og:title"]');
    var ogDesc = document.querySelector('meta[property="og:description"]');
    var ogLocale = document.querySelector('meta[property="og:locale"]');
    var headKo = {
      title: document.title,
      desc: metaDesc ? metaDesc.getAttribute('content') || '' : '',
      ogTitle: ogTitle ? ogTitle.getAttribute('content') || '' : '',
      ogDesc: ogDesc ? ogDesc.getAttribute('content') || '' : '',
      ogLocale: ogLocale ? ogLocale.getAttribute('content') || 'ko_KR' : 'ko_KR'
    };
    var current = 'ko';

    function setMeta(el, v) { if (el && v) el.setAttribute('content', v); }

    function updateUI(code) {
      var info = infoOf(code);
      Array.prototype.forEach.call(document.querySelectorAll('.lang-code'), function (el) { el.textContent = info.short; });
      Array.prototype.forEach.call(document.querySelectorAll('.lang-switch-label'), function (el) { el.textContent = info.label; });
      Array.prototype.forEach.call(document.querySelectorAll('.lang-bar [data-lang], .lang-menu [data-lang]'), function (b) {
        var on = b.getAttribute('data-lang') === code;
        if (b.hasAttribute('role') && b.getAttribute('role') === 'option') b.setAttribute('aria-selected', on ? 'true' : 'false');
        else b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function (btn) {
        btn.setAttribute('aria-label', 'Language: ' + info.label);
      });
      root.setAttribute('lang', info.htmlLang);
    }

    function applyKo() {
      for (var i = 0; i < units.length; i++) units[i].innerHTML = koHtml[i];
      ATTRS.forEach(function (a) { for (var j = 0; j < attrEls[a].length; j++) attrEls[a][j].setAttribute(a, koAttr[a][j]); });
      document.title = headKo.title;
      setMeta(metaDesc, headKo.desc); setMeta(ogTitle, headKo.ogTitle); setMeta(ogDesc, headKo.ogDesc); setMeta(ogLocale, headKo.ogLocale);
    }

    function finish(code) {
      root.classList.remove('i18n-pending');
      updateUI(code);
      try { document.dispatchEvent(new CustomEvent('iodeage:lang', { detail: { lang: code } })); } catch (e) {}
    }

    function applyLang(code) {
      if (!isCode(code)) code = 'ko';
      current = code;
      if (code === 'ko') { applyKo(); finish('ko'); return; }
      loadDict(code, function (err, dict) {
        if (current !== code) return; // 그사이 다른 언어를 선택함
        if (err || !dict) { current = 'ko'; applyKo(); finish('ko'); return; }
        for (var i = 0; i < units.length; i++) {
          var id = units[i].getAttribute('data-i18n');
          var v = dict[id];
          units[i].innerHTML = (v !== undefined && v !== null && v !== '') ? v : koHtml[i];
        }
        ATTRS.forEach(function (a) {
          for (var j = 0; j < attrEls[a].length; j++) {
            var aid = attrEls[a][j].getAttribute('data-i18n-' + a);
            var av = dict[aid];
            attrEls[a][j].setAttribute(a, (av !== undefined && av !== null && av !== '') ? av : koAttr[a][j]);
          }
        });
        if (dict.__doc_title) document.title = dict.__doc_title;
        setMeta(metaDesc, dict.__meta_desc); setMeta(ogTitle, dict.__og_title); setMeta(ogDesc, dict.__og_desc); setMeta(ogLocale, infoOf(code).ogLocale);
        finish(code);
      });
    }

    function choose(code, manual) {
      if (!isCode(code)) return;
      if (manual) {
        try { localStorage.setItem(STORE, code); } catch (e) {}
        try {
          var u = new URL(location.href);
          if (code === 'ko') u.searchParams.delete('lang'); else u.searchParams.set('lang', code);
          history.replaceState(null, '', u.toString());
        } catch (e) {}
      }
      applyLang(code);
    }

    function closeMenu() {
      Array.prototype.forEach.call(document.querySelectorAll('.lang-picker.open'), function (p) {
        p.classList.remove('open');
        var b = p.querySelector('.lang-btn'); if (b) b.setAttribute('aria-expanded', 'false');
      });
    }

    document.addEventListener('click', function (e) {
      var t = e.target;
      var btn = t.closest ? t.closest('.lang-btn') : null;
      if (btn) {
        var picker = btn.closest('.lang-picker');
        var open = !picker.classList.contains('open');
        closeMenu();
        if (open) { picker.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
        return;
      }
      var opt = t.closest ? t.closest('.lang-bar button[data-lang], .lang-menu button[data-lang]') : null;
      if (opt) {
        var code = opt.getAttribute('data-lang');
        if (isCode(code)) { choose(code, true); closeMenu(); }
        return;
      }
      if (!(t.closest && t.closest('.lang-picker'))) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeMenu(); }
    });

    applyLang(pickInitial());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
