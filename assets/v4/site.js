/* THOMAS(R) site v4.0. One script for every page. No libraries. */
(function () {
  'use strict';
  window.__thomas = 1;
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- header: theme under the bar, hide on the way down ---------- */
  var hd = $('.hd'), prog = $('.prog');
  var themed = $$('[data-theme]');
  var lastY = window.scrollY, ticking = false;
  function themeAt(y) {
    var hit = null;
    for (var i = 0; i < themed.length; i++) {
      var r = themed[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) hit = themed[i];
    }
    return hit;
  }
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (hd) {
      var el = themeAt(hd.offsetHeight / 2);
      if (el) {
        hd.setAttribute('data-on', el.getAttribute('data-theme'));
        if (el.hasAttribute('data-clear')) hd.setAttribute('data-clear', '1'); else hd.removeAttribute('data-clear');
      }
      var open = d.body.classList.contains('mm-open');
      hd.classList.toggle('is-top', !open && y < 120 && !!d.querySelector('#main > .hero, #main > .ph--media'));
      if (!open && y > 320 && y > lastY + 4) hd.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 320) hd.classList.remove('is-hidden');
    }
    if (prog) {
      var max = root.scrollHeight - window.innerHeight;
      prog.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    }
    lastY = y;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- mobile menu ---------- */
  var mb = $('.menu-btn'), mm = $('.mm');
  function setMenu(open) {
    if (!mb || !mm) return;
    mm.classList.toggle('is-open', open);
    d.body.classList.toggle('mm-open', open);
    d.body.style.overflow = open ? 'hidden' : '';
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mb.firstChild.nodeValue = open ? 'Close ' : 'Menu ';
    if (open && hd) { hd.classList.remove('is-hidden'); hd.setAttribute('data-on', 'ink'); hd.removeAttribute('data-clear'); }
    if (!open) onScroll();
  }
  if (mb && mm) {
    mb.addEventListener('click', function () { setMenu(!mm.classList.contains('is-open')); });
    $$('a', mm).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  /* ---------- reveals ---------- */
  /* cropped pictures need the file that fills their height too, not only their width */
  var fill = function () {
    document.querySelectorAll('img[srcset][width][height]').forEach(function (i) {
      if (!i.offsetWidth) return;
      var cover = getComputedStyle(i).objectFit === 'cover';
      var need = Math.ceil(Math.max(i.offsetWidth, cover ? i.offsetHeight * i.getAttribute('width') / i.getAttribute('height') : 0) * 1.1);
      i.sizes = need + 'px';
    });
  };
  fill(); window.addEventListener('load', fill); window.addEventListener('resize', fill);

  var revealSel = '.rv,.ln,.wipe,.grow,.usmap,.frag,.hero__big,.posts';
  var revealEls = $$(revealSel);
  function show(el) {
    el.classList.add('in');
    if (el.hasAttribute('data-count')) count(el);
    $$('[data-count]', el).forEach(count);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
    $$('[data-count]').forEach(function (el) { if (!el.closest(revealSel)) io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- counters ---------- */
  function fmt(n, dec) {
    var s = n.toFixed(dec), p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return p.join('.');
  }
  function count(el) {
    if (el.__done) return; el.__done = true;
    var to = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    var pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    if (reduce || isNaN(to)) return;
    var t0 = null, dur = 1500;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + fmt(to * e, dec) + suf;
      if (k < 1) requestAnimationFrame(step); else el.textContent = pre + fmt(to, dec) + suf;
    }
    requestAnimationFrame(step);
  }

  /* ---------- chapter index ---------- */
  var chap = $('.chap');
  if (chap && 'IntersectionObserver' in window) {
    var links = $$('a', chap), map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove('on'); });
          map[e.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) cio.observe(s); });
  }

  /* ---------- hero film ---------- */
  var hv = $('.hero__media video');
  if (hv) {
    var small = window.innerWidth < 760;
    var src = hv.getAttribute(small ? 'data-src-s' : 'data-src') || hv.getAttribute('data-src');
    var saver = navigator.connection && navigator.connection.saveData;
    if (src && !reduce && !saver) {
      hv.src = src;
      hv.muted = true;
      var p = hv.play(); if (p && p.catch) p.catch(function () {});
    }
  }

  /* ---------- reels: play only while on screen ---------- */
  var reelVids = $$('video[data-reel]');
  if (reelVids.length && 'IntersectionObserver' in window && !reduce) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.getAttribute('data-reel');
          v.muted = true;
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v.src) { v.pause(); }
      });
    }, { rootMargin: '120px 0px', threshold: 0.2 });
    reelVids.forEach(function (v) { rio.observe(v); });
  }

  /* ---------- film strip: drag, buttons, progress ---------- */
  $$('.strip-wrap').forEach(function (w) {
    var s = $('.strip', w), bar = $('.strip-bar i', w);
    if (!s) return;
    function upd() {
      var max = s.scrollWidth - s.clientWidth;
      var vis = s.clientWidth / s.scrollWidth;
      var k = max > 0 ? s.scrollLeft / max : 0;
      if (bar) bar.style.setProperty('--p', Math.max(.06, vis + (1 - vis) * k).toFixed(4));
    }
    s.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd); upd();
    $$('[data-strip]', w).forEach(function (b) {
      b.addEventListener('click', function () {
        s.scrollBy({ left: (b.getAttribute('data-strip') === 'next' ? 1 : -1) * s.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    var down = false, sx = 0, sl = 0, moved = false;
    s.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = s.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; s.classList.add('is-drag'); }
      s.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () { down = false; s.classList.remove('is-drag'); });
  });

  /* ---------- loop ring ---------- */
  var ring = $('.ring'), steps = $$('.steps--live > li');
  if (ring && steps.length) {
    var nodes = $$('.r-node', ring), arc = $('.r-arc', ring), word = $('.r-word', ring), sub = $('.r-sub', ring);
    var C = 2 * Math.PI * 200;
    function setStep(i) {
      steps.forEach(function (li, k) { li.classList.toggle('on', k === i); });
      nodes.forEach(function (n, k) { n.classList.toggle('on', k <= i); });
      if (arc) arc.style.strokeDasharray = (C * (i + 1) / steps.length).toFixed(1) + ' ' + C.toFixed(1);
      if (word) word.textContent = steps[i].getAttribute('data-word') || '';
      if (sub) sub.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    }
    setStep(0);
    if ('IntersectionObserver' in window) {
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setStep(steps.indexOf(e.target)); });
      }, { rootMargin: '-46% 0px -46% 0px' });
      steps.forEach(function (li) { sio.observe(li); });
    }
  }

  /* ---------- film player ----------
     The films are stored in small parts (video/v4/<film>/): a playlist, one header part and the picture parts.
     Apple browsers play the playlist themselves. Other browsers get the parts handed to the video element
     one after another. If either way fails, the small single-file copy plays instead.
     When the pointer rests on a play button (or it is touched or focused) the first parts are fetched
     ahead of the click, so the film starts sooner. */
  var pre = {};   // files fetched ahead of a click: address -> promise of the file's content
  function preGet(u, asText) {
    if (!pre[u]) {
      pre[u] = fetch(u).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return asText ? r.text() : r.arrayBuffer();
      });
      pre[u].catch(function () {});
    }
    return pre[u];
  }
  function filmWay(codecs) {
    var t = d.createElement('video');
    var apple = /Apple/.test(navigator.vendor || '');
    var hls = !!(t.canPlayType && t.canPlayType('application/vnd.apple.mpegurl'));
    var MS = window.MediaSource;
    var type = 'video/mp4; codecs="' + (codecs || 'avc1.640028,mp4a.40.2') + '"';
    var mse = !!(MS && MS.isTypeSupported && MS.isTypeSupported(type) && window.fetch && window.Promise);
    return { type: type, way: ((apple && hls) || (!mse && hls)) ? 'hls' : (mse ? 'mse' : 'mp4') };
  }
  function playlist(txt) {
    var init = (txt.match(/#EXT-X-MAP:URI="([^"]+)"/) || [])[1], parts = [], total = 0;
    txt.split(/\r?\n/).forEach(function (l) {
      var m = l.match(/^#EXTINF:([0-9.]+)/);
      if (m) total += parseFloat(m[1]);
      else if (l && l.charAt(0) !== '#') parts.push(l);
    });
    return { init: init, parts: parts, total: total };
  }
  function warmFilm(dir, codecs) {
    try {
      if (!dir || dir.slice(-1) !== '/' || pre[dir + 'index.m3u8']) return;
      var c = navigator.connection;
      if (c && c.saveData) return;
      if (filmWay(codecs).way !== 'mse') return;
      preGet(dir + 'index.m3u8', true).then(function (txt) {
        var pl = playlist(txt);
        if (pl.init) preGet(dir + pl.init);
        if (pl.parts.length) preGet(dir + pl.parts[0]);
      }).catch(function () {});
    } catch (e) {}
  }
  function playFilm(v, dir, mp4, codecs) {
    var st = { closed: false, fell: false, ctrl: null, url: null };
    function go() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function fallback() {
      if (st.closed || st.fell) return;
      st.fell = true;
      if (st.ctrl) { try { st.ctrl.abort(); } catch (e) {} }
      if (!mp4) return;
      var t = v.currentTime || 0;
      v.src = mp4; v.load();
      if (t > 1) v.addEventListener('loadedmetadata', function () { try { v.currentTime = t; } catch (e) {} }, { once: true });
      go();
    }
    v._stop = function () {
      st.closed = true;
      if (st.ctrl) { try { st.ctrl.abort(); } catch (e) {} }
      if (st.url) { try { URL.revokeObjectURL(st.url); } catch (e) {} }
    };
    if (!dir || dir.slice(-1) !== '/') { v.src = dir || mp4; return; }
    var fw = filmWay(codecs), type = fw.type;
    if (fw.way === 'hls') {
      v.addEventListener('error', fallback, { once: true });
      v.src = dir + 'master.m3u8';
      return;
    }
    if (fw.way !== 'mse') { fallback(); return; }
    var ms = new window.MediaSource();
    st.ctrl = window.AbortController ? new AbortController() : null;
    st.url = URL.createObjectURL(ms);
    v.src = st.url;
    ms.addEventListener('sourceopen', function () {
      var sb;
      try { sb = ms.addSourceBuffer(type); } catch (e) { fallback(); return; }
      function get(u, tries) {
        return fetch(u, st.ctrl ? { signal: st.ctrl.signal } : {}).then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          return r;
        }).catch(function (e) {
          if (st.closed || (e && e.name === 'AbortError') || tries <= 0) throw e;
          return new Promise(function (ok) { setTimeout(ok, 900); }).then(function () { return get(u, tries - 1); });
        });
      }
      function take(u) {   // content fetched ahead of the click, if any
        var p = pre[u];
        if (!p) return Promise.resolve(null);
        delete pre[u];
        return p.then(function (x) { return x; }, function () { return null; });
      }
      function text(u) { return take(u).then(function (x) { return x != null ? x : get(u, 2).then(function (r) { return r.text(); }); }); }
      function bytes(u) { return take(u).then(function (x) { return x != null ? x : get(u, 2).then(function (r) { return r.arrayBuffer(); }); }); }
      function add(buf) {
        return new Promise(function (ok, no) {
          function off() { sb.removeEventListener('updateend', done); sb.removeEventListener('error', bad); }
          function done() { off(); ok(); }
          function bad() { off(); no(new Error('append')); }
          sb.addEventListener('updateend', done); sb.addEventListener('error', bad);
          try { sb.appendBuffer(buf); } catch (e) { off(); no(e); }
        });
      }
      text(dir + 'index.m3u8').then(function (txt) {
        var pl = playlist(txt), init = pl.init, parts = pl.parts, total = pl.total;
        if (!init || !parts.length) throw new Error('playlist');
        try { if (total > 0) ms.duration = total; } catch (e) {}
        var list = [init].concat(parts), i = 0, started = false;
        var early = bytes(dir + list[1]);   // the first picture part travels alongside the header part
        early.catch(function () {});
        function next() {
          if (st.closed || st.fell) return;
          if (i >= list.length) { try { if (ms.readyState === 'open') ms.endOfStream(); } catch (e) {} return; }
          var k = i++;
          return (k === 1 ? early : bytes(dir + list[k])).then(add).then(function () {
            if (!started && v.buffered.length) {
              started = true;
              var s0 = v.buffered.start(0);
              if (s0 > 0.01 && v.currentTime < s0) { try { v.currentTime = s0; } catch (e) {} }
              go();
            }
            return next();
          });
        }
        return next();
      }).catch(function (e) { if (!st.closed && !(e && e.name === 'AbortError')) fallback(); });
    }, { once: true });
  }

  /* ---------- lightbox: films and pictures ---------- */
  var lb = $('.lb'), lbBody = lb && $('.lb__b', lb), lbCap = lb && $('.lb__c', lb), lastFocus = null;
  function openLb(node, cap) {
    if (!lb) return;
    lastFocus = d.activeElement;
    lbBody.innerHTML = ''; lbBody.appendChild(node);
    lbCap.textContent = cap || '';
    lb.classList.add('is-open'); d.body.style.overflow = 'hidden';
    $('.lb__x', lb).focus();
  }
  function closeLb() {
    if (!lb || !lb.classList.contains('is-open')) return;
    var v = $('video', lbBody); if (v) { if (v._stop) v._stop(); v.pause(); v.removeAttribute('src'); v.load(); }
    lbBody.innerHTML = ''; lb.classList.remove('is-open'); d.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (lb) {
    $$('[data-film]').forEach(function (b) {
      var hov = 0;
      function warm() { warmFilm(b.getAttribute('data-film'), b.getAttribute('data-codecs')); }
      b.addEventListener('pointerenter', function () { clearTimeout(hov); hov = setTimeout(warm, 90); });
      b.addEventListener('pointerleave', function () { clearTimeout(hov); });
      b.addEventListener('focus', warm);
      b.addEventListener('touchstart', warm, { passive: true });
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var v = d.createElement('video');
        v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
        if (b.getAttribute('data-poster')) v.poster = b.getAttribute('data-poster');
        openLb(v, b.getAttribute('data-cap'));
        playFilm(v, b.getAttribute('data-film'), b.getAttribute('data-film-mp4'), b.getAttribute('data-codecs'));
      });
    });
    $$('[data-full]').forEach(function (f) {
      f.addEventListener('click', function () {
        var i = new Image(); i.src = f.getAttribute('data-full'); i.alt = f.getAttribute('data-alt') || '';
        openLb(i, f.getAttribute('data-cap'));
      });
      f.setAttribute('tabindex', '0'); f.setAttribute('role', 'button');
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
    });
    $('.lb__x', lb).addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  }
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeLb(); if (mm && mm.classList.contains('is-open')) setMenu(false); }
  });

  /* ---------- gallery filters ---------- */
  $$('.filters').forEach(function (f) {
    var gal = d.getElementById(f.getAttribute('data-for'));
    if (!gal) return;
    $$('button', f).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k');
        $$('button', f).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $$('figure', gal).forEach(function (fig) { fig.hidden = !(k === 'all' || fig.getAttribute('data-k') === k); });
      });
    });
  });

  /* ---------- inquiry form: opens the visitor's own email, nothing is sent from the page ---------- */
  $$('form[data-mailto]').forEach(function (f) {
    // the form opens on the choice that fits the page it is on
    var role = f.elements.role, where = location.pathname;
    if (role && role.options) {
      if (where.indexOf('/property-managers') > -1) role.selectedIndex = 1;
      else if (where.indexOf('/investment-sales') > -1) role.selectedIndex = 2;
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = function (n) { var el = f.elements[n]; return el ? (el.value || '').trim() : ''; };
      var lines = [];
      if (g('name')) lines.push('Name: ' + g('name'));
      if (g('company')) lines.push('Company: ' + g('company'));
      if (g('role')) lines.push('I am: ' + g('role'));
      if (g('property')) lines.push('Property or market: ' + g('property'));
      if (g('phone')) lines.push('Phone: ' + g('phone'));
      if (g('message')) lines.push('', g('message'));
      var subject = 'New inquiry' + (g('company') ? ' from ' + g('company') : '') + (g('property') ? ': ' + g('property') : '');
      var href = 'mailto:' + f.getAttribute('data-mailto') + '?cc=' + encodeURIComponent(f.getAttribute('data-cc') || '') +
        '&subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      window.location.href = href;
      var note = $('.form__note', f);
      if (note) note.textContent = 'Your email app should open with the note ready to send. If it does not, write to ' + f.getAttribute('data-mailto') + '.';
    });
  });

  /* ---------- year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
/* v6.0: the opening picture moves more slowly than the page */
(function () {
  var p = document.querySelector('.hero__par');
  if (!p || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var t = false;
  window.addEventListener('scroll', function () {
    if (t) return; t = true;
    requestAnimationFrame(function () { t = false; var y = window.scrollY; if (y < window.innerHeight * 1.2) p.style.setProperty('--y', Math.min(y * 0.18, window.innerHeight * 0.04) + 'px'); });
  }, { passive: true });
})();
