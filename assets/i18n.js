/**
 * Client-side translation of the landing page.
 *
 * The English text in the HTML is the source of truth (and what crawlers / no-JS visitors see). Every visible text node and
 * the alt / aria-label / title attributes are looked up by their English text in `assets/i18n/<lang>.js`; a string without a
 * translation simply stays English. Language order: ?lang=xx, the saved choice, the browser languages, then English.
 * Legal pages (privacy-policy.html, terms.html) are intentionally English only.
 */
(function () {
  'use strict';

  var SUPPORTED = ['en', 'uk', 'de', 'es', 'fr', 'it', 'pl', 'pt', 'tr', 'hi', 'ro', 'nl', 'ja', 'cs', 'sv', 'hu', 'sk', 'fi', 'da', 'nb'];
  var STORAGE_KEY = 'fc_lang';
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1, TEXTAREA: 1, OPTION: 1 };
  var ATTRS = ['alt', 'aria-label', 'title'];
  var META_SELECTORS = [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:image:alt"]',
    'meta[name="twitter:title"]',
    'meta[name="twitter:description"]',
  ];

  var norm = function (s) {
    return s.replace(/\s+/g, ' ').trim();
  };

  function fromBrowser() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase().split('-')[0];
      if (code === 'no' || code === 'nn') code = 'nb';
      if (SUPPORTED.indexOf(code) !== -1) return code;
    }
    return 'en';
  }

  function detect() {
    var fromUrl = new URLSearchParams(location.search).get('lang');
    if (fromUrl && SUPPORTED.indexOf(fromUrl) !== -1) return fromUrl;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {
      /* storage may be blocked */
    }
    return fromBrowser();
  }

  var dictionaries = {};
  var current = 'en';
  var missing = [];
  var textEntries = [];
  var attrEntries = [];

  function collect() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || SKIP_TAGS[parent.tagName.toUpperCase()] || parent.closest('svg')) continue;
      var key = norm(node.nodeValue);
      if (!/[A-Za-z]{2}/.test(key)) continue;
      textEntries.push({ node: node, orig: node.nodeValue, key: key });
    }
    var titleNode = document.querySelector('title');
    if (titleNode && titleNode.firstChild) {
      textEntries.push({ node: titleNode.firstChild, orig: titleNode.firstChild.nodeValue, key: norm(titleNode.firstChild.nodeValue) });
    }
    document.querySelectorAll('[alt],[aria-label],[title]').forEach(function (el) {
      ATTRS.forEach(function (attr) {
        // Gallery dots and slide images are labelled by the gallery script (it needs the slide title / the slide number)
        if (!el.hasAttribute(attr) || el.closest('#gallery-dots') || (attr === 'alt' && el.hasAttribute('data-shot'))) return;
        attrEntries.push({ el: el, attr: attr, orig: el.getAttribute(attr), key: norm(el.getAttribute(attr)) });
      });
    });
    document.querySelectorAll(META_SELECTORS.join(',')).forEach(function (el) {
      attrEntries.push({ el: el, attr: 'content', orig: el.getAttribute('content'), key: norm(el.getAttribute('content')) });
    });
  }

  function load(lang) {
    if (lang === 'en' || dictionaries[lang]) return Promise.resolve();
    return new Promise(function (resolve) {
      var script = document.createElement('script');
      script.src = 'assets/i18n/' + lang + '.js';
      script.onload = function () {
        dictionaries[lang] = (window.FC_I18N || {})[lang] || {};
        resolve();
      };
      // A missing dictionary must never break the page: it just stays English
      script.onerror = function () {
        dictionaries[lang] = {};
        resolve();
      };
      document.head.appendChild(script);
    });
  }

  function translate(key, dict) {
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    if (dict && missing.indexOf(key) === -1) missing.push(key);
    return null;
  }

  function apply(lang) {
    var dict = lang === 'en' ? null : dictionaries[lang];
    missing.length = 0;
    textEntries.forEach(function (entry) {
      var text = dict ? translate(entry.key, dict) : null;
      if (text === null) {
        entry.node.nodeValue = entry.orig;
        return;
      }
      var lead = /^\s*/.exec(entry.orig)[0];
      var trail = /\s*$/.exec(entry.orig)[0];
      entry.node.nodeValue = lead + text + trail;
    });
    attrEntries.forEach(function (entry) {
      var text = dict ? translate(entry.key, dict) : null;
      entry.el.setAttribute(entry.attr, text === null ? entry.orig : text);
    });
    document.querySelectorAll('img[data-shot]').forEach(function (img) {
      img.src = 'assets/screenshots/' + lang + '/' + img.getAttribute('data-shot') + '.png';
    });
    document.documentElement.lang = lang;
    var select = document.getElementById('lang-select');
    if (select) select.value = lang;
    current = lang;
    document.dispatchEvent(new CustomEvent('fc:langchange', { detail: { lang: lang } }));
  }

  function setLanguage(lang, remember) {
    if (SUPPORTED.indexOf(lang) === -1) lang = 'en';
    if (remember) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) {
        /* storage may be blocked */
      }
    }
    return load(lang).then(function () {
      apply(lang);
    });
  }

  /** Translates a string at runtime; `{name}` placeholders are filled from `params`. */
  function t(text, params) {
    var dict = current === 'en' ? null : dictionaries[current];
    var out = dict && Object.prototype.hasOwnProperty.call(dict, text) ? dict[text] : text;
    return out.replace(/\{(\w+)\}/g, function (m, name) {
      return params && name in params ? params[name] : m;
    });
  }

  window.fcI18n = {
    supported: SUPPORTED,
    t: t,
    get lang() {
      return current;
    },
    get missing() {
      return missing.slice();
    },
    setLanguage: setLanguage,
  };

  var initial = detect();
  // Avoid a flash of English text for visitors who will get another language
  if (initial !== 'en') document.documentElement.style.visibility = 'hidden';
  var reveal = function () {
    document.documentElement.style.visibility = '';
  };
  setTimeout(reveal, 2500);

  document.addEventListener('DOMContentLoaded', function () {
    collect();
    var select = document.getElementById('lang-select');
    if (select) {
      select.addEventListener('change', function () {
        setLanguage(select.value, true);
      });
    }
    setLanguage(initial, false).then(reveal, reveal);
  });
})();
