/* Workbench DS · shyamgole.com — shared behaviors */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-drop, .reveal-l, .reveal-r, .thread-svg, .picker-fan');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.18 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Stagger indexes ---------- */
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--i', i);
    });
  });

  /* ---------- Hero scatter-settle (once per session) ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    if (!reduced && !sessionStorage.getItem('heroPlayed')) {
      hero.classList.add('play');
      sessionStorage.setItem('heroPlayed', '1');
    } else {
      hero.classList.add('settled');
    }
  }

  /* ---------- Skill sticky-note pad (hero) ---------- */
  var pad = document.querySelector('.skill-pad');
  if (pad) {
    var PAD_SKILLS = [
      { color: 'y', title: 'AI Builder', desc: 'I ship AI that does real work', proof: 'QUINN · 20+ CUSTOMERS · MO 1',
        icon: '<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/><path d="M10 2.5v4M14 2.5v4M10 17.5v4M14 17.5v4M2.5 10h4M2.5 14h4M17.5 10h4M17.5 14h4"/><circle cx="12" cy="12" r="2"/></svg>' },
      { color: 'g', title: '0 → 1 Builder', desc: 'blank whiteboard to shipped product', proof: 'LAUNCHED IN 6 MONTHS',
        icon: '<svg viewBox="0 0 24 24"><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0"/><path d="M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/></svg>' },
      { color: 'p', title: 'Customer Obsessed', desc: 'decisions start with real users', proof: '15+ INTERVIEWS',
        icon: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>' },
      { color: 'y', title: 'Storyteller', desc: 'one narrative, whole team aligned', proof: 'ENG · DESIGN · SALES',
        icon: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 8.5h8M8 12h5"/></svg>' },
      { color: 'g', title: 'Data + Intuition', desc: 'numbers first, gut close behind', proof: 'TOP 3 = 30% OF USAGE',
        icon: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M6.5 17v-5M11.5 17V7M16.5 17v-8"/><path d="M4 8c3-1.5 5-4 7-4s4 2 9 1"/></svg>' }
    ];

    var noteEls = PAD_SKILLS.map(function (s) {
      var n = document.createElement('div');
      n.dataset.color = s.color;
      n.innerHTML =
        '<span class="sn-ico">' + s.icon + '</span>' +
        '<h4>' + s.title + '</h4>' +
        '<p class="sn-desc">' + s.desc + '</p>';
      pad.appendChild(n);
      return n;
    });

    var order = [0, 1, 2, 3, 4];
    var padRunning = false, padVisible = false;

    var assignSlots = function () {
      order.forEach(function (idx, slot) {
        noteEls[idx].className = 'snote ' + noteEls[idx].dataset.color + ' s' + slot;
      });
    };
    assignSlots();

    var padCycle = function () {
      if (!padVisible) { padRunning = false; return; }
      padRunning = true;
      setTimeout(function () {                          // 1 · let it be read
        if (!padVisible) { padRunning = false; return; }
        var topNote = noteEls[order[0]];
        topNote.classList.add('peel');                  // 2 · tear it off the pad
        setTimeout(function () {                        // 3 · promote the stack
          order.push(order.shift());
          assignSlots();
          padCycle();
        }, 1180);
      }, 2100);
    };

    if (reduced) {
      /* static pad — top note stays put */
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        padVisible = entries[0].isIntersecting;
        if (padVisible && !padRunning) padCycle();
      }, { threshold: 0.2 }).observe(pad);
    } else {
      padVisible = true; padCycle();
    }
  }

  /* ---------- Header scenes — looped one-shot animations ---------- */
  var sceneLoop = function (el, period) {
    if (!el) return;
    if (reduced) { el.classList.add('play'); return; } // instant final state, no loop
    var vis = false, timer = null;
    var loop = function () {
      el.classList.remove('play');
      void el.offsetWidth;
      el.classList.add('play');
      timer = setTimeout(function () { if (vis) loop(); }, period);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        vis = entries[0].isIntersecting;
        if (vis && !timer) { loop(); }
        else if (!vis && timer) { clearTimeout(timer); timer = null; }
      }, { threshold: 0.3 }).observe(el);
    } else {
      vis = true; loop();
    }
  };
  sceneLoop(document.querySelector('.ra'), 6800);   // resume: printer prints the one-pager

  /* AI header co-pilot scene is pure SVG/CSS — no JS needed */

  sceneLoop(document.querySelector('.pact'), 8000); // contact: the builder's pact signs itself

  /* ---------- Typed line ---------- */
  var typed = document.querySelector('[data-typed]');
  if (typed) {
    var phrases = JSON.parse(typed.getAttribute('data-typed'));
    var textEl = typed.querySelector('.t-text');
    if (reduced) {
      textEl.textContent = phrases[0];
    } else {
      var pi = 0, ci = 0, deleting = false;
      (function tick() {
        var full = phrases[pi];
        ci += deleting ? -1 : 1;
        textEl.textContent = full.slice(0, ci);
        var delay = deleting ? 32 : 62;
        if (!deleting && ci === full.length) { delay = 2200; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
        setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- Journey — the red thread between pinned notes ---------- */
  var jz = document.querySelector('.jz');
  if (jz) {
    var jzSvg = jz.querySelector('.jz-thread');
    var jzPath = jzSvg.querySelector('path');
    var jzItems = jz.querySelectorAll('.jz-item');
    var jzLen = 0;

    var jzUpdate = function () {
      var jr = jz.getBoundingClientRect();
      var anchor = window.innerHeight * 0.7;
      var prog = Math.min(Math.max((anchor - jr.top) / jr.height, 0), 1);
      if (reduced) prog = 1;
      jzPath.style.strokeDashoffset = jzLen * (1 - prog);
      jzItems.forEach(function (it) {
        var nr = it.querySelector('.jz-note').getBoundingClientRect();
        it.classList.toggle('lit', reduced || nr.top - jr.top <= prog * jr.height + 4);
      });
    };

    var jzBuild = function () {
      jzSvg.setAttribute('viewBox', '0 0 ' + jz.offsetWidth + ' ' + jz.offsetHeight);
      var pts = [];
      jzItems.forEach(function (it) {
        var n = it.querySelector('.jz-note');
        // layout offsets ignore the reveal/rotate transforms, unlike bounding rects
        pts.push([it.offsetLeft + n.offsetLeft + n.offsetWidth / 2,
                  it.offsetTop + n.offsetTop + 1]);
      });
      var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (var i = 1; i < pts.length; i++) {
        var p = pts[i - 1], q = pts[i], sag = (q[1] - p[1]) * 0.55;
        d += ' C' + p[0].toFixed(1) + ' ' + (p[1] + sag).toFixed(1) +
             ', ' + q[0].toFixed(1) + ' ' + (q[1] - sag).toFixed(1) +
             ', ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
      }
      jzPath.setAttribute('d', d);
      jzLen = jzPath.getTotalLength();
      jzPath.style.strokeDasharray = jzLen;
      jzUpdate();
    };

    window.addEventListener('scroll', jzUpdate, { passive: true });
    window.addEventListener('resize', jzBuild);
    window.addEventListener('load', jzBuild);
    jzBuild();
  }

  /* ---------- Copy chips ---------- */
  document.querySelectorAll('.chip[data-copy]').forEach(function (c) {
    var label = c.querySelector('.chip-label');
    var orig = label.textContent;
    c.addEventListener('click', function () {
      try { navigator.clipboard.writeText(c.dataset.copy); } catch (e) {}
      c.classList.add('copied');
      label.textContent = 'Copied ✓';
      setTimeout(function () { c.classList.remove('copied'); label.textContent = orig; }, 1500);
    });
  });

  /* ---------- Mobile menu ---------- */
  var burger = document.querySelector('.nav-burger');
  var mobileMenu = document.querySelector('.mobile-menu');
  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('open');
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        document.body.classList.remove('menu-open');
      });
    });
  }

  /* ---------- Tabs (AI page) ---------- */
  var tabs = document.querySelectorAll('.tab');
  if (tabs.length) {
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        document.querySelectorAll('.tab').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-selected','false'); });
        document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('on'); });
        t.classList.add('on');
        t.setAttribute('aria-selected','true');
        document.getElementById(t.dataset.panel).classList.add('on');
      });
    });
    /* deep link: ai.html#blogs / #prompts / #learning opens that tab */
    var hashTab = location.hash && document.querySelector('.tab[data-panel="panel-' + location.hash.slice(1) + '"]');
    if (hashTab) hashTab.click();
  }

  /* ---------- Download dropdown (Resume page) ---------- */
  var dl = document.querySelector('.dl-wrap');
  if (dl) {
    var dlBtn = dl.querySelector('.btn');
    dlBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      dl.classList.toggle('open');
      dlBtn.setAttribute('aria-expanded', dl.classList.contains('open') ? 'true' : 'false');
    });
    document.addEventListener('click', function () { dl.classList.remove('open'); });
  }

  /* ---------- Toolkit wall drag (Contact page easter egg) ---------- */
  var wall = document.querySelector('.toolkit-wall');
  if (wall) {
    wall.querySelectorAll('.note').forEach(function (n) {
      var drag = false, dx = 0, dy = 0;
      n.addEventListener('pointerdown', function (e) {
        drag = true; n.setPointerCapture(e.pointerId);
        var r = n.getBoundingClientRect();
        dx = e.clientX - r.left; dy = e.clientY - r.top;
        n.style.zIndex = 5; n.style.transform = 'rotate(0deg) scale(1.06)';
      });
      n.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var br = wall.getBoundingClientRect();
        var x = Math.min(Math.max(0, e.clientX - br.left - dx), br.width - n.offsetWidth);
        var y = Math.min(Math.max(0, e.clientY - br.top - dy), br.height - n.offsetHeight);
        n.style.left = Math.round(x) + 'px';
        n.style.top = Math.round(y) + 'px';
      });
      n.addEventListener('pointerup', function () {
        drag = false; n.style.zIndex = 3;
        n.style.transform = 'rotate(' + n.dataset.rot + ')';
      });
    });
  }
})();
