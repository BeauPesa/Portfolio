// Beau.1 · v1.7.4
// Site-wide helpers.
// 1. Horizontal breaks: one dash rhythm (the pinstripes') stretched to fill the break exactly, so the line always ends on the
//    pinstripe it is stretched to (pinstripe 2 -> 4).
// 2. Phones: a thin progress bar beside the card (lime on Creative Endeavors, the No. button's color on a case study).
// 3. Every page: cards fade in, and every element rises into place as it enters (and as you scroll to it).
// 4. Case-study pages: from the homepage the card keeps going where the homepage card left off. On desktop it unrolls
//    into one long sheet; on phones it expands around its content into a fixed frame that its content scrolls inside.
//    "Back to home" rolls it back up to the homepage card's size first.
(function(){
  window.__siteReady = 2;   // the page's <head> script checks this; without it everything is simply shown
  var root = document.documentElement;

  /* ---------------- Versioning: which release is this page really running? ----------------
     In the console, siteVersion() compares the page, this script, the stylesheet (and gallery.js where it is used) and
     names any part that is not on the same version: an old copy being served from a cache, or a file that wasn't uploaded.
     On a phone, add ?version to any page's address and the same verdict appears as a small pill. */
  var SITE = { release: 'Beau.1', version: '1.7.4' };
  window.__siteVersion = SITE.version;
  function versionReport(){
    var meta = document.querySelector('meta[name="site-version"]');
    var css = String(window.getComputedStyle(root).getPropertyValue('--site-version') || '').replace(/["'\s]/g, '');
    var parts = { 'this page (html)': meta ? meta.getAttribute('content') : '(missing)', 'site.js': SITE.version, 'stylesheet': css || '(missing)' };
    if (document.querySelector('script[src^="gallery.js"]')) parts['gallery.js'] = window.__galleryVersion || '(missing)';
    var bad = Object.keys(parts).filter(function(k){ return parts[k] !== SITE.version; });
    var said = Object.keys(parts).map(function(k){ return k + ' ' + parts[k]; }).join(', ');   // each part's own claim: whichever differs is the one that is behind
    return { parts: parts, bad: bad, text: SITE.release + ' v' + SITE.version + (bad.length ? ' - MISMATCH: ' + said + ' (an old copy is being served, or a file was not uploaded)' : ' - every part matches') };
  }
  window.siteVersion = function(){ var r = versionReport(); if (window.console && console.table) console.table(r.parts); return r.text; };
  if (window.console && console.info) console.info('%c' + SITE.release + '%c v' + SITE.version + '  (siteVersion() checks this page)', 'font-weight:700;color:#4F7A10', 'color:inherit');
  if (/[?&]version(=|&|$)/.test(window.location.search)){
    var pill = document.createElement('div'), vr = versionReport();
    pill.textContent = vr.text;
    pill.style.cssText = 'position:fixed; top:6px; left:50%; transform:translateX(-50%); z-index:99999; max-width:92vw; padding:6px 14px; border-radius:999px; font:600 12px/1.3 "IBM Plex Sans", sans-serif; text-align:center; color:#fff; background:#101114; border:2px solid ' + (vr.bad.length ? '#E62600' : '#ADD944') + '; box-shadow:0 4px 16px rgba(0,0,0,0.35);';
    pill.addEventListener('click', function(){ pill.remove(); });
    setTimeout(function(){ if (pill.parentNode) pill.parentNode.removeChild(pill); }, 9000);
    (document.body || root).appendChild(pill);
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isPhone = window.matchMedia('(max-width: 720px)');
  // The left nav sits at one height on every page (desktop and tablet): the homepage works out where the cap-top of the hero's
  // "I" falls and keeps it, and every other page reads the same number, so the rail never jumps between pages.
  try {
    var navTop = parseFloat(localStorage.getItem('navTop')), navEl = document.getElementById('icon-nav');
    if (navEl && navTop > 0 && window.innerWidth > 720) navEl.style.top = navTop + 'px';
  } catch (e) {}
  // The phone card height, read from CSS (--card-h: the small viewport height less the room for the dots and the nav),
  // so it holds steady while a phone's address bar slides in and out during a scroll (reading the window's height
  // instead made the cards resize mid-scroll, which showed as a card stopping and then jumping into place).
  window.__cardH = function(){
    var pr = document.getElementById('card-h-probe');
    if (!pr){ pr = document.createElement('div'); pr.id = 'card-h-probe'; pr.setAttribute('aria-hidden', 'true');
      pr.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:var(--card-h);visibility:hidden;pointer-events:none;';
      document.body.appendChild(pr); }
    return pr.offsetHeight;
  };
  // Phones: while a text field has focus (the password on an NDA page), the keyboard shrinks the window; the layout is
  // frozen as it was (html.is-typing) instead of squeezing to fit, and the floating nav steps out of the way.
  document.addEventListener('focusin', function(e){ if (isPhone.matches && e.target.matches && e.target.matches('input, textarea')) document.documentElement.classList.add('is-typing'); });
  document.addEventListener('focusout', function(e){ if (e.target.matches && e.target.matches('input, textarea')) setTimeout(function(){
    if (!(document.activeElement && document.activeElement.matches && document.activeElement.matches('input, textarea'))){ document.documentElement.classList.remove('is-typing'); window.dispatchEvent(new Event('resize')); }
  }, 250); });

  /* Horizontal breaks: the pinstripes' own rhythm, 3px on and 2px off at 1px, laid on its side. The verticals are the hush (white at 55%);
     the horizontals are the same dash at full colour, because they mark a break. The run always ends on a dash. */
  function drawThread(el){
    var W = el.getBoundingClientRect().width;
    if (W < 40) return;
    var n = Math.round((W + 2) / 5), L = 5 * n - 2;
    el.innerHTML = '<svg width="' + W.toFixed(1) + '" height="6" viewBox="0 0 ' + L + ' 6" preserveAspectRatio="none" aria-hidden="true">' +
      '<line x1="0" y1="3.5" x2="' + L + '" y2="3.5" stroke="currentColor" stroke-width="1" stroke-dasharray="3,2"/></svg>';
  }
  function drawAll(){
    var t = document.querySelectorAll('.thread');
    for (var i = 0; i < t.length; i++) drawThread(t[i]);
  }
  var drawRaf;
  function queueDraw(){ cancelAnimationFrame(drawRaf); drawRaf = requestAnimationFrame(drawAll); }
  drawAll();
  window.addEventListener('load', drawAll);
  window.addEventListener('resize', queueDraw);


  /* ---------------- 3. Cards and the reveal engine ---------------- */
  var caseCard = document.querySelector('.case-page-card');
  var pageCard = document.querySelector('.page-card');
  var cardEl = caseCard || pageCard;
  var flight = root.classList.contains('flight') && !!cardEl;   // arriving with the card already on screen: from the homepage card, or by a swipe
  if (flight){ try { sessionStorage.removeItem('cardFlight'); } catch (e) {} }
  var bar = null;                    // the progress bar (section 2)
  var framed = false, homeRect = null, frameInfo = null, pendingFrameAnim = null;
  // NDA case studies (section 12): until the password is in, the card stays rolled up at the homepage card's size and
  // the page doesn't scroll. window.__ndaRelease (called by section 12 on a good password) lets the unroll play.
  var ndaHold = !!(caseCard && caseCard.querySelector('.case-text[data-locked]'));
  try { if (ndaHold && sessionStorage.getItem('bp-case-pass')) ndaHold = false; } catch (e) {}
  if (ndaHold) root.classList.add('nda-held');
  window.__ndaRelease = function(){
    if (!root.classList.contains('nda-held')) return;
    root.classList.remove('nda-held');                        // desktop: the sheet's own unroll animation now plays from the top
    if (isPhone.matches && caseCard && !framed) revealBar(enterFrame());   // phones: the card expands into its frame now
  };

  function whenFontsReady(cb){   // wait for the web fonts (0.8s at most) so text never visibly swaps typefaces
    var done = false;
    function go(){ if (!done){ done = true; cb(); } }
    if (document.fonts && document.fonts.load){
      var loads = ['800 1em "Big Shoulders Display"', '400 1em "IBM Plex Sans"', '600 1em "IBM Plex Sans"', '700 1em "Playfair Display"']
        .map(function(f){ return document.fonts.load(f); });
      Promise.race([Promise.all(loads), new Promise(function(r){ setTimeout(r, 800); })]).then(go, go);
    } else go();
  }

  // What takes part: everything directly inside a page's container, the tiles inside a grid, and [data-reveal].
  var GRIDS = '.gallery-grid, .card-grid';
  var targets = [];
  function addTarget(el){ if (targets.indexOf(el) < 0) targets.push(el); }
  Array.prototype.forEach.call(document.querySelectorAll('.page-hero > div, .bookend > div'), function(c){
    Array.prototype.forEach.call(c.children, function(ch){ if (!ch.matches(GRIDS)) addTarget(ch); });
  });
  Array.prototype.forEach.call(document.querySelectorAll(GRIDS), function(g){ Array.prototype.forEach.call(g.children, addTarget); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-reveal]'), addTarget);

  var firstBatch = true, baseDelay = 0.1;
  function show(el, order, delay, instant){
    el.classList.remove('rv-hide');
    el.style.setProperty('--d', order);
    el.style.setProperty('--b', delay + 's');
    if (instant) el.classList.add('rv-static');
    el.classList.add('is-shown');
  }
  function watch(list, scroller){
    if (!('IntersectionObserver' in window)){ list.forEach(function(el){ show(el, 0, 0, true); }); return; }
    var io = new IntersectionObserver(function(entries){
      var batch = entries.filter(function(e){ return e.isIntersecting; })
        .sort(function(a, b){ return a.boundingClientRect.top - b.boundingClientRect.top; });
      batch.forEach(function(e, i){
        show(e.target, i, firstBatch ? baseDelay : 0, false);   // the first screen waits for the card; later ones don't
        io.unobserve(e.target);
      });
      if (batch.length) firstBatch = false;
    }, { root: scroller || null, rootMargin: scroller ? '0px' : '0px 0px -8% 0px' });   // a card that scrolls inside itself: its own edge is the boundary, so a button at its foot is revealed at once
    list.forEach(function(el){ io.observe(el); });
  }

  /* ---- phones: the case-study card becomes a fixed frame ---- */
  var FRAME_EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';
  function makeSwipeHint(label, colour){   // a finger between a left and a right arrow (the hand is Lucide's "pointer" icon, ISC licence)
    var hint = document.createElement('div');
    hint.className = 'swipe-hint is-shown rv-static';   // shown at once: it is added after the reveal engine has made its list
    hint.setAttribute('role', 'img');
    hint.setAttribute('aria-label', label);
    if (colour) hint.style.color = colour;
    hint.innerHTML = '<svg class="sh-arrow sh-left" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>' +
      '<svg class="sh-hand" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 14a8 8 0 0 1-8 8"/><path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"/><path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>' +
      '<svg class="sh-arrow sh-right" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    return hint;
  }
  window.makeSwipeHint = makeSwipeHint;   // gallery.js uses the same clue inside the photo viewer
  function enterFrame(){
    if (framed || !caseCard || !isPhone.matches) return null;
    var circle = document.querySelector('#icon-nav a'), pill = document.getElementById('case-dots');
    if (!circle || !pill) return null;
    var vh = window.innerHeight, r = caseCard.getBoundingClientRect(), cr = circle.getBoundingClientRect(), pr = pill.getBoundingClientRect();
    var up = cr.top < pr.top ? cr : pr, down = up === cr ? pr : cr;   // whichever row is on top (the dots, these days) and whichever is below
    var T = up.bottom + up.top;                          // as far below the top row as it is from the top of the screen
    var B = 2 * (vh - down.bottom) + down.height;        // as far above the bottom row as it is from the bottom of the screen
    var basePad = parseFloat(window.getComputedStyle(caseCard).paddingTop);
    var finalPad = Math.max(0, basePad + (r.top - T));   // the paper grows above the content, so the content stays where it is
    homeRect = { top: r.top, bottom: vh - r.bottom };    // where the homepage card is, for the roll-up
    frameInfo = { T: T, B: B, basePad: basePad, finalPad: finalPad };
    root.style.setProperty('--frame-top', T + 'px');
    root.style.setProperty('--frame-bottom', B + 'px');
    caseCard.style.paddingTop = finalPad + 'px';
    root.classList.add('frame');
    framed = true;
    if (!caseCard.querySelector('.swipe-hint')){
      var ctaStyle = (caseCard.querySelector('.case-page-cta') || {}).style;
      caseCard.appendChild(makeSwipeHint('Swipe left or right for the previous or next case study', ctaStyle && ctaStyle.getPropertyValue('--cta-rest')));   // the case study's own colour
    }
    if (reduce || !caseCard.animate) return null;
    return caseCard.animate([
      { top: r.top + 'px', bottom: homeRect.bottom + 'px', paddingTop: basePad + 'px' },
      { top: T + 'px', bottom: B + 'px', paddingTop: finalPad + 'px' }
    ], { duration: 750, easing: FRAME_EASE, delay: 80, fill: 'backwards' });
  }
  function rollUpFrame(done){
    if (bar) bar.classList.remove('is-in');
    if (Math.abs(frameInfo.T - homeRect.top) < 1 && Math.abs(frameInfo.B - homeRect.bottom) < 1 && Math.abs(frameInfo.finalPad - frameInfo.basePad) < 1){
      setTimeout(done, 200);   // already exactly the homepage's card: nothing to roll up
      return;
    }
    caseCard.animate([
      { top: frameInfo.T + 'px', bottom: frameInfo.B + 'px', paddingTop: frameInfo.finalPad + 'px' },
      { top: homeRect.top + 'px', bottom: homeRect.bottom + 'px', paddingTop: frameInfo.basePad + 'px' }
    ], { duration: 700, easing: FRAME_EASE, fill: 'forwards' });
    if (bar) bar.classList.remove('is-in');
    setTimeout(done, 750);
  }
  function revealBar(anim){   // the bar arrives once the card has settled into its frame
    var go = function(){ if (bar){ bar.classList.add('is-in'); layoutBar(); } };
    if (anim && anim.finished){
      (function tick(){ layoutBar(); if (anim.playState === 'running' || anim.playState === 'pending') requestAnimationFrame(tick); })();
      anim.finished.then(go, go);
    } else go();
  }

  if (flight){
    // The homepage card was on screen a moment ago and must not vanish: everything on the first screen is simply
    // there, the card expands from where it is, and only what is further down arrives as you scroll.
    var vh0 = window.innerHeight, below = [], scroller0 = null;
    targets.forEach(function(el){
      var r = el.getBoundingClientRect();
      if (r.top < vh0 * 0.92 && r.bottom > 0) show(el, 0, 0, true);
      else { el.classList.add('rv-hide'); below.push(el); }
    });
    if (isPhone.matches){
      pendingFrameAnim = ndaHold ? null : enterFrame();   // (case studies only; it does nothing without a case-study card)
      scroller0 = cardEl;
      var arrived = null;   // arrived by a swipe: slide in from the side it came from
      try { arrived = JSON.parse(sessionStorage.getItem('caseSwipe') || 'null'); sessionStorage.removeItem('caseSwipe'); } catch (e) {}
      if (arrived && arrived.dir && Date.now() - arrived.t < 5000 && !reduce && cardEl.animate){
        var inAnim = cardEl.animate([{ transform: 'translateX(' + (arrived.dir === 'next' ? '110vw' : '-110vw') + ')' }, { transform: 'none' }],
          { duration: 400, easing: FRAME_EASE, fill: 'both' });
        inAnim.finished.then(function(){ inAnim.cancel(); }, function(){});
      }
    } else if (caseCard){
      var cr0 = caseCard.getBoundingClientRect();
      caseCard.style.setProperty('--roll-stop', Math.max(60, vh0 - cr0.bottom + 12) + 'px');
      caseCard.classList.add('is-unrolling');
    }
    watch(below, scroller0);
  } else {
    whenFontsReady(function(){
      requestAnimationFrame(function(){
        if (cardEl) cardEl.classList.add('is-in');
        baseDelay = cardEl ? 0.35 : 0.1;                     // with a card, wait for it to appear first
        var anim = (caseCard && !ndaHold) ? enterFrame() : null;   // measured after the fonts, since the card's height depends on them
        var scroller = (cardEl && window.getComputedStyle(cardEl).overflowY === 'auto') ? cardEl : null;   // phones: the card scrolls
        watch(targets, scroller);
        if (framed) revealBar(anim);
      });
    });
  }

  /* ---------------- 5. The "Back to home" / "Back to Endeavors" button docks into a circle ----------------
     On the case studies and on every Creative Endeavors page. (The heading below says desktop because that is where it began; phones dock too.) */
  // When the button scrolls up to the height of the Home nav circle it stops there and morphs: it shrinks to a circle
  // the size of the nav buttons (the label gives way to an arrow) while travelling to the column that pinstripes 6 and 7
  // make, and stays fixed there. Scrolling back up reverses it into the button's own place in the card.
  var DOCK_COLUMN = 'pinstripes';   // 'pinstripes': the middle of the column pinstripes 6 and 7 make (the card's right edge)
                                    // 'gutter': the middle of the space beyond the card, between its edge and pinstripe 7
  var dock = null, dockLabel = null, dockArrow = null, dockState = 'idle', dockMix = 0, dockRaf = 0, dockBrand = [27, 28, 30], dockInk = '#F2F1EC', dockRest = null;
  var dockCard = caseCard || pageCard;   // the card whose button docks: a case study, or a Creative Endeavors page
  var cta = dockCard ? dockCard.querySelector('.case-page-cta') : null;
  var ctaName = cta ? cta.textContent.replace(/\s*\u2190\s*$/, '').trim() : '';   // "Back to home" or "Back to Endeavors": the button's own words, without its arrow
  if (cta){
    dock = document.createElement('a');
    dock.className = 'case-page-cta back-dock';
    dock.href = cta.getAttribute('href');
    dock.setAttribute('aria-label', ctaName);
    dock.setAttribute('style', cta.getAttribute('style') || '');   // carries the case study's colors (--cta-rest, --cta-fill)
    dock.innerHTML = '<span class="dock-label">' + cta.innerHTML + '</span>' +
      '<svg class="dock-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' +
      '<span class="tooltip tip-right"></span>';   // the same bubble as the right-hand nav buttons: on the left of the button, arrow pointing at it
    dock.querySelector('.tooltip').textContent = ctaName;
    dock.style.display = 'none';
    document.body.appendChild(dock);   // created before the click handlers below are attached, so it gets the roll-up too
    dockLabel = dock.querySelector('.dock-label');
    dockArrow = dock.querySelector('.dock-arrow');
    var hexBrand = /^#([0-9a-f]{6})$/i.exec((cta.style.getPropertyValue('--dock-bg') || cta.style.getPropertyValue('--cta-rest') || '').trim());   // the circle's fill: --dock-bg if the page sets one (Creative Endeavors: lime), else the case study's own colour (the No. button's)
    dockInk = (cta.style.getPropertyValue('--dock-fg') || '').trim() || dockInk;
    var hexRest = /^#([0-9a-f]{6})$/i.exec((cta.style.getPropertyValue('--cta-rest') || '').trim());   // the button's outline, which blends into the circle's fill as it morphs
    dockRest = hexRest ? [0, 2, 4].map(function(i){ return parseInt(hexRest[1].substr(i, 2), 16); }) : dockBrand;   // the arrow's colour on that fill
    if (hexBrand) dockBrand = [0, 2, 4].map(function(i){ return parseInt(hexBrand[1].substr(i, 2), 16); });
  }
  function homeCircle(){ return document.querySelector('#icon-nav a').getBoundingClientRect(); }
  // Phones: the gap between the card's top and the row of controls above it (the dots; the nav lives at the bottom now).
  // With nothing above the card, the frame's own 0.9rem.
  function frameGap(pc){
    var row = document.getElementById('case-dots'), rr = row && row.getBoundingClientRect(), h = homeCircle();
    if (rr && rr.height && rr.bottom < pc.top) return pc.top - rr.bottom;
    if (h.bottom < pc.top) return pc.top - h.bottom;
    return 0.9 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
  }
  function circleRect(){
    var h = homeCircle(), size = h.width;
    if (isPhone.matches){   // phones: on the card's left edge, as far below the card's top as the card's top is below the row above it
      var pc = dockCard.getBoundingClientRect();   // on a phone both kinds of card are a fixed frame that scrolls inside itself
      // with the No. badge straddling the card's corner, the circle docks just below it, on the same edge
      var bd = dockCard.querySelector(':scope > .badge-link') || document.querySelector('body > .badge-link.badge-floating');
      if (bd && /absolute|fixed/.test(getComputedStyle(bd).position)) return { left: pc.left - size / 2, top: bd.getBoundingClientRect().bottom + 10, width: size, height: size };
      return { left: pc.left - size / 2, top: pc.top + frameGap(pc), width: size, height: size };
    }
    var lines = Array.prototype.map.call(document.querySelectorAll('#grid-lines-global span'), function(e){ return e.getBoundingClientRect().x; });
    var cx = DOCK_COLUMN === 'gutter' ? (dockCard.getBoundingClientRect().right + lines[6]) / 2 : (lines[5] + lines[6]) / 2;
    return { left: cx - size / 2, top: (h.top + h.bottom) / 2 - size / 2, width: size, height: size };
  }
  function ctaRect(){ var r = cta.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; }
  function dockRect(){ return { left: parseFloat(dock.style.left), top: parseFloat(dock.style.top), width: parseFloat(dock.style.width), height: parseFloat(dock.style.height) }; }
  function paintDock(rc, mix){   // mix: 0 = the button, 1 = the circle
    dockMix = mix;
    dock.style.left = rc.left + 'px';
    dock.style.top = rc.top + 'px';
    dock.style.width = rc.width + 'px';
    dock.style.height = rc.height + 'px';
    dockLabel.style.opacity = String(Math.max(0, 1 - mix / 0.4));                      // the label gives way to the arrow with a short
    dockArrow.style.opacity = String(Math.max(0, Math.min(1, (mix - 0.25) / 0.45)));   // overlap, so the outline is never empty
    dock.style.borderColor = (mix > 0 && dockRest) ? 'rgb(' + dockRest.map(function(v, i){ return Math.round(v + (dockBrand[i] - v) * mix); }).join(',') + ')' : '';   // outline to fill colour: no ring left on the circle
    dock.style.backgroundColor = mix > 0 ? 'rgba(' + dockBrand.join(',') + ',' + mix.toFixed(3) + ')' : '';   // the fill grows into the case study's colour...
    dockArrow.style.color = (mix < 1 || dockState === 'idle') ? dockInk : '';                                 // ...and the arrow is paper-coloured while it does (the CSS takes over once it is a circle)
  }
  function morphDock(to, mix1, ms, done){   // `to` can be a function, so the target is followed live (the button keeps scrolling)
    cancelAnimationFrame(dockRaf);
    var from = dockRect(), mix0 = dockMix, t0 = null;
    dock.style.transition = 'color 0.25s var(--ease), border-color 0.25s var(--ease)';   // the fill follows the morph frame by frame, not 0.25s late
    (function step(now){
      if (t0 === null) t0 = now;
      var p = Math.max(0, Math.min(1, (now - t0) / ms)), e = 1 - Math.pow(1 - p, 3), tg = typeof to === 'function' ? to() : to;
      paintDock({ left: from.left + (tg.left - from.left) * e, top: from.top + (tg.top - from.top) * e,
                  width: from.width + (tg.width - from.width) * e, height: from.height + (tg.height - from.height) * e }, mix0 + (mix1 - mix0) * e);
      if (p < 1) dockRaf = requestAnimationFrame(step); else { dock.style.transition = ''; if (done) done(); }
    })(performance.now());
  }
  function settleCircle(){ dock.classList.add('is-circle'); dock.style.backgroundColor = ''; dock.style.borderColor = ''; dockArrow.style.color = ''; }
  function dockIn(instant){
    if (dockState === 'docked') return;
    dockState = 'docked';
    if (dock.style.display === 'none'){ dock.style.display = 'flex'; paintDock(ctaRect(), 0); }   // it appears exactly over the button...
    cta.style.visibility = 'hidden';                                                               // ...which steps aside
    dock.classList.remove('is-circle');
    if (instant || reduce){ paintDock(circleRect(), 1); settleCircle(); return; }
    morphDock(circleRect, 1, 650, settleCircle);
  }
  function dockOut(){
    if (dockState !== 'docked') return;
    dockState = 'idle';
    dock.classList.remove('is-circle');
    var finish = function(){ dock.style.display = 'none'; cta.style.visibility = ''; };
    if (reduce){ finish(); return; }
    morphDock(ctaRect, 0, 450, finish);
  }
  function checkDock(){
    if (!dock || leaving) return;
    var r = cta.getBoundingClientRect(), cy = r.top + r.height / 2, hr = homeCircle(), hy = (hr.top + hr.bottom) / 2;
    // The button is always on screen: full size where it sits, or docked as the circle when it has scrolled past the top
    // OR is still below what's visible (e.g. on arrival, before the visitor has scrolled down to it).
    if (isPhone.matches){   // phones: when the button's top is as far below the card's top as the card's top is below the row above it
      if (caseCard && !framed) return;   // (a Creative Endeavors card is always a frame on a phone; a case study only once it has settled into one)
      var fr = dockCard.getBoundingClientRect(), gap = frameGap(fr), off = r.top - fr.top;
      var want = off <= gap || r.bottom > fr.bottom, release = off > gap + 8 && r.bottom < fr.bottom - 8;
      if (dockState === 'idle' && want) dockIn(false);
      else if (dockState === 'docked' && release) dockOut();
      return;
    }
    var vb = window.innerHeight;
    if (dockState === 'idle' && (cy <= hy || r.bottom > vb)) dockIn(false);
    else if (dockState === 'docked' && cy > hy + 8 && r.bottom < vb - 8) dockOut();   // a little slack, so it can't flicker at the threshold
  }
  if (dock){
    window.addEventListener('scroll', checkDock, { passive: true });
    dockCard.addEventListener('scroll', checkDock, { passive: true });   // phones, on a case study: the card scrolls, not the page
    window.addEventListener('resize', function(){
      if (isPhone.matches && caseCard && !framed){ dock.style.display = 'none'; cta.style.visibility = ''; dockState = 'idle'; return; }
      if (dockState === 'docked' && dockMix === 1) paintDock(circleRect(), 1);
      checkDock();
    });
    if (!isPhone.matches) (function(){   // arrived already scrolled down (e.g. a reload), or the button starts out below the fold: dock straight away
      var r = cta.getBoundingClientRect(), hr = homeCircle();
      if (r.top + r.height / 2 <= (hr.top + hr.bottom) / 2 || r.bottom > window.innerHeight) dockIn(true);
    })();
    [700, 1500, 2600].forEach(function(t){ setTimeout(checkDock, t); });   // and again once the arrival (and the phone frame) has settled
  }

  root.classList.remove('swipe-next', 'swipe-prev');   // the animation (or nothing, for a normal arrival) takes over from here

  /* ---------------- 6. Phones: swipe between case studies ---------------- */
  // Swipe left for the next case study and right for the previous one (the order of the dots and of the desktop
  // arrows). The card follows the finger while the background color blends toward the next case study's; let go
  // past a quarter of the screen (or flick) and the card slides away and the next one slides in. Let go early and it
  // springs back. The outer 24px of the screen are left to the browser's own back/forward swipe.
  var CASE_BG = { liteload: '#C2C2C2', walgreens: '#AFBFFD', ebay: '#B1CC72', cisco: '#80CCEC', urban: '#14161A' };
  var swipeEl = caseCard || (document.getElementById('case-dots') ? pageCard : null);   // the case studies, and the Creative Endeavors pages that have the dots (not the hub)
  if (swipeEl){
    var dotLinks = Array.prototype.slice.call(document.querySelectorAll('#case-dots a'));   // the order of the dots is the order of the loop
    var hereIdx = -1; dotLinks.forEach(function(d, i){ if (d.classList.contains('active')) hereIdx = i; });
    var prevLink = hereIdx < 0 ? null : dotLinks[(hereIdx - 1 + dotLinks.length) % dotLinks.length];
    var nextLink = hereIdx < 0 ? null : dotLinks[(hereIdx + 1) % dotLinks.length];
    var canSwipe = function(){ return caseCard ? (framed || (isPhone.matches && root.classList.contains('nda-held'))) : isPhone.matches; };   // a locked case study can still be swiped past
    if (!caseCard && isPhone.matches && !swipeEl.querySelector('.swipe-hint')) swipeEl.appendChild(makeSwipeHint('Swipe left or right for the previous or next page'));   // Creative Endeavors: the hint ends the card
    var origBg = document.body.style.backgroundColor, gesture = null, swallowClick = false;
    var hexRgb = function(h){ return [1, 3, 5].map(function(i){ return parseInt(h.substr(i, 2), 16); }); };
    var mixBg = function(a, b, t){
      var x = hexRgb(a), y = hexRgb(b);
      return 'rgb(' + x.map(function(v, i){ return Math.round(v + (y[i] - v) * t); }).join(',') + ')';
    };
    var pageIdOf = function(link){ return link.getAttribute('href').split('/').pop().replace(/\.html.*$/, ''); };
    var hereId = window.location.pathname.split('/').pop().replace(/\.html$/, '');
    var hereBg = CASE_BG[hereId];
    var targetFor = function(dx){ var l = dx < 0 ? nextLink : prevLink; return l ? CASE_BG[pageIdOf(l)] : null; };
    var drag = function(dx){
      var w = window.innerWidth, p = Math.min(1, Math.abs(dx) / w), tgt = targetFor(dx);
      swipeEl.style.transform = 'translateX(' + dx + 'px)';
      swipeEl.style.opacity = String(1 - p * 0.35);
      if (tgt && hereBg) document.body.style.backgroundColor = mixBg(hereBg, tgt, Math.min(1, p / 0.6));
    };
    var springBack = function(dx){
      document.body.style.transition = 'background-color 0.26s ease';
      document.body.style.backgroundColor = origBg;
      if (reduce || !swipeEl.animate){ swipeEl.style.transform = ''; swipeEl.style.opacity = ''; return; }
      var a = swipeEl.animate([{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }], { duration: 280, easing: FRAME_EASE });
      swipeEl.style.transform = ''; swipeEl.style.opacity = '';
      a.finished.then(function(){ document.body.style.transition = ''; }, function(){});
    };
    var commit = function(dx, link, dir){
      leaving = true;
      if (dock) dock.style.display = 'none';
      if (bar) bar.classList.remove('is-in');
      try {
        sessionStorage.setItem('cardFlight', JSON.stringify({ id: pageIdOf(link), t: Date.now() }));   // the next page arrives with its card already on screen
        sessionStorage.setItem('caseSwipe', JSON.stringify({ dir: dir, t: Date.now() }));
      } catch (e) {}
      var go = function(){ window.location.href = link.href; };
      var tgt = CASE_BG[pageIdOf(link)];
      document.body.style.transition = 'background-color 0.24s linear';
      if (tgt) document.body.style.backgroundColor = tgt;
      if (reduce || !swipeEl.animate){ go(); return; }
      var off = (dx < 0 ? -1 : 1) * window.innerWidth * 1.1;
      var a = swipeEl.animate([{ transform: 'translateX(' + dx + 'px)', opacity: swipeEl.style.opacity || 1 }, { transform: 'translateX(' + off + 'px)', opacity: 0.4 }],
        { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
      a.finished.then(go, go);
      setTimeout(go, 400);   // belt and braces
    };
    document.addEventListener('pointerdown', function(e){
      if (!canSwipe() || leaving || e.pointerType !== 'touch' || !e.isPrimary) return;
      if (e.clientX < 24 || e.clientX > window.innerWidth - 24) return;
      if (e.target.closest && e.target.closest('[data-no-swipe], input, textarea, select')) return;   // e.g. a future carousel inside the card
      gesture = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, dx: 0, axis: null };
    }, { passive: true });
    document.addEventListener('pointermove', function(e){
      if (!gesture || e.pointerId !== gesture.id) return;
      var dx = e.clientX - gesture.x0, dy = e.clientY - gesture.y0;
      if (gesture.axis === null){
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        gesture.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';   // decided once, in the first few pixels
        if (gesture.axis === 'x'){ document.body.style.transition = ''; if (swipeEl.getAnimations) swipeEl.getAnimations().forEach(function(an){ an.cancel(); }); }
      }
      if (gesture.axis !== 'x') return;
      gesture.dx = dx;
      drag(dx);
    }, { passive: true });
    var finish = function(e){
      if (!gesture || e.pointerId !== gesture.id) return;
      var g = gesture; gesture = null;
      if (g.axis !== 'x') return;
      swallowClick = true; setTimeout(function(){ swallowClick = false; }, 400);   // a drag that ends on a link is not a tap on it
      var v = g.dx / Math.max(1, e.timeStamp - g.t0);
      var go = Math.abs(g.dx) > window.innerWidth * 0.25 || (Math.abs(v) > 0.5 && Math.abs(g.dx) > 40);
      var link = g.dx < 0 ? nextLink : prevLink;
      if (e.type === 'pointerup' && go && link) commit(g.dx, link, g.dx < 0 ? 'next' : 'prev'); else springBack(g.dx);
    };
    document.addEventListener('pointerup', finish);
    document.addEventListener('pointercancel', finish);
    window.addEventListener('pageshow', function(ev){ if (ev.persisted){ swipeEl.style.transform = ''; swipeEl.style.opacity = ''; document.body.style.transition = ''; document.body.style.backgroundColor = origBg; } });
    document.addEventListener('click', function(e){ if (swallowClick){ e.preventDefault(); e.stopPropagation(); } }, true);
  }

  /* ---------------- 4. Case-study pages: heading back home ---------------- */
  if (caseCard){
    var nav = document.getElementById('case-nav'), leaving = false;
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="index.html"]'), function(a){
      a.addEventListener('click', function(e){
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (reduce) return;
        var here = window.location.pathname.split('/').pop().replace(/\.html$/, '');
        var rollUp = a.getAttribute('href') === 'index.html#to-' + here;   // "Back to home" returns to this card; the Home icon and the contact dot don't
        if (!rollUp && (!nav || isPhone.matches)) return;
        e.preventDefault();
        if (leaving) return;
        leaving = true;
        caseCard.classList.add('is-leaving');   // (from here on nothing re-measures the card: section 14)
        if (dock){ cancelAnimationFrame(dockRaf); dock.style.transition = 'opacity 0.3s ease'; dock.style.opacity = '0'; }
        var href = a.href;
        if (nav && !isPhone.matches) nav.classList.remove('collapsed');   // the nav plays its animation in reverse
        if (!rollUp){ setTimeout(function(){ window.location.href = href; }, 950); return; }
        // (Stepping back through history to a frozen homepage was tried for phones and didn't reliably happen on real
        // phones; the colour bridge below replaced it. cameFromHome is kept, switched off, in case it's wanted again.)
        // (The homepage marks this as it sends someone here, and also tucks #to-<case> into its own address, so even a
        // browser that redraws it lands on this card.)
        var cameFromHome = false;
        try {
          var hb = sessionStorage.getItem('homeBack'), ref = document.referrer ? new URL(document.referrer) : null;
          cameFromHome = false && hb === here && ref && ref.origin === location.origin && /(\/|index\.html)$/.test(ref.pathname) && history.length > 1;
        } catch (err) {}
        // Phones: the case study fades to the homepage section's own colour before leaving, and the homepage fades in from
        // that same colour once it's ready (index.html), so whatever a phone browser draws in between is hidden behind
        // one calm colour bridge instead of flashing.
        var go = function(){
          if (isPhone.matches){
            var col = { liteload:'rgb(194,194,194)', walgreens:'rgb(175,191,253)', ebay:'rgb(177,204,114)', cisco:'rgb(128,204,236)', urban:'rgb(20,22,26)' }[here];
            if (col){
              var veilC = document.createElement('div');
              veilC.setAttribute('style', 'position:fixed;inset:0;z-index:2147483646;pointer-events:none;opacity:0;transition:opacity 0.18s ease;background:' + col);
              document.documentElement.classList.add('bridge');   // (the pinstripes stay above the colour: shared.css)
              document.body.appendChild(veilC); void veilC.offsetWidth; veilC.style.opacity = '1';
              setTimeout(function(){ window.location.href = href; }, 190);
              return;
            }
          }
          if (cameFromHome){ try { sessionStorage.removeItem('homeBack'); } catch (err) {} history.back(); } else window.location.href = href;
        };
        var roll = function(){
          if (framed){ rollUpFrame(go); return; }
          var r = caseCard.getBoundingClientRect();
          caseCard.style.setProperty('--roll-stop', Math.max(60, window.innerHeight - r.bottom + 4) + 'px');
          caseCard.classList.remove('is-unrolling');
          caseCard.classList.add('is-rolling-up');
          setTimeout(go, 950);
        };
        var y = framed ? caseCard.scrollTop : window.scrollY;
        if (y > 4){   // back to the top first, so the roll-up happens where you can see it
          (framed ? caseCard : window).scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(roll, Math.min(900, 250 + y * 0.3));
        } else roll();
      });
    });
    window.addEventListener('pageshow', function(ev){
      if (ev.persisted){
        leaving = false;
        if (dock){ dock.style.opacity = ''; }
        caseCard.style.transform = ''; caseCard.style.opacity = '';
        document.body.style.transition = ''; if (typeof origBg !== 'undefined') document.body.style.backgroundColor = origBg;
        caseCard.classList.remove('is-rolling-up', 'is-leaving');
        if (framed) caseCard.getAnimations().forEach(function(an){ an.cancel(); });
        if (nav) nav.classList.add('collapsed');
        if (bar) bar.classList.add('is-in');
      }
    });
  }

  /* ---------------- 2. Phones: a scroll progress bar beside the card ---------------- */
  // Creative Endeavors, and the case studies on phones: the card scrolls inside its frame. On a desktop-sized
  // case study the page scrolls. Either way a thin bar to the right of the card shows how far through you are:
  // lime on Creative Endeavors, and the color of the case study's No. button on a case study.
  var barHost = pageCard || caseCard;
  function layoutBar(){
    if (!bar) return;
    var scroller = pageCard || (framed ? caseCard : null);
    var r = barHost.getBoundingClientRect(), vh = window.innerHeight, top, h, p, max, scrollable;
    if (scroller){
      max = scroller.scrollHeight - scroller.clientHeight;
      scrollable = isPhone.matches && max > 1;
      top = r.top;
      p = max > 0 ? scroller.scrollTop / max : 0;
      h = r.height * scroller.clientHeight / scroller.scrollHeight;
    } else {
      var docH = document.documentElement.scrollHeight;
      max = docH - vh;
      scrollable = isPhone.matches && max > 4;
      top = r.top + window.scrollY;                       // the bar stays where the card's first screen is
      p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      h = r.height * vh / docH;
    }
    bar.style.display = scrollable ? 'block' : 'none';
    if (!scrollable) return;
    h = Math.max(28, h);
    bar.style.top = top + 'px';
    bar.style.height = r.height + 'px';
    bar.style.left = (r.right + 10) + 'px';
    var thumb = bar.firstChild;
    thumb.style.height = h + 'px';
    thumb.style.transform = 'translateY(' + ((r.height - h) * Math.max(0, Math.min(1, p))) + 'px)';
  }
  if (barHost){
    bar = document.createElement('div');
    bar.className = 'card-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="card-progress-thumb"></div>';
    document.body.appendChild(bar);
    if (caseCard){
      var badge = caseCard.querySelector('.badge-link');
      var barPick = badge && badge.style.getPropertyValue('--bar-color').trim();   // a page may pick a lighter colour for the bar when it sits on a dark ground
      if (badge) bar.style.setProperty('--bar', barPick || window.getComputedStyle(badge).backgroundColor);
    }
    (pageCard || window).addEventListener('scroll', layoutBar, { passive: true });
    if (caseCard) caseCard.addEventListener('scroll', layoutBar, { passive: true });
    window.addEventListener('resize', layoutBar);
    window.addEventListener('load', layoutBar);
    if (window.ResizeObserver){
      var ro = new ResizeObserver(layoutBar);
      ro.observe(barHost);
      if (pageCard) Array.prototype.forEach.call(pageCard.children, function(c){ ro.observe(c); });
    }
    if (framed) revealBar(pendingFrameAnim);                         // arrived from the homepage: the frame is already set
    else if (flight || barHost.classList.contains('is-in')) revealBar(null);
    else {
      var barWatch = new MutationObserver(function(){ if (barHost.classList.contains('is-in')){ barWatch.disconnect(); if (!caseCard || !isPhone.matches) revealBar(null); } });
      barWatch.observe(barHost, { attributes: true, attributeFilter: ['class'] });
    }
    layoutBar();
  }
})();


/* ---------------- 9. Phones: the fade under the nav on pages without a card ----------------
   A band in the page's background color sits between the scrolling content and the nav, solid to the bottom
   of the icons, then fading out over two icon diameters (sizes in shared.css). On the homepage the background
   changes color from section to section, so the band reads the live color of #bg-layer every frame. The
   pinstripes would vanish under the band, so a copy of them sits on top of it: same padding, same dashed
   border, offset by the scroll position so its dashes line up exactly with the real lines below. */
(function(){
  if (document.querySelector('.page-card, .case-page-card')) return;   // card pages clip their own content
  var lines = document.getElementById('grid-lines-global');
  if (!lines) return;
  var hasTopRow = !!document.getElementById('progress-nav');          // only the homepage has a row of controls up top now
  makeBand('bottom');
  if (!hasTopRow) return;
  function makeBand(side){   // the band and pinstripe copy under the bottom nav: the top band below, mirrored
    var phoneQ = window.matchMedia('(max-width: 720px)');
    var b = document.createElement('div'); b.id = side + '-fade'; b.setAttribute('aria-hidden', 'true');
    var t = document.createElement('div'); t.id = side + '-fade-lines'; t.setAttribute('aria-hidden', 'true');
    var inn = document.createElement('div'); t.appendChild(inn);
    t.style.webkitMaskImage = t.style.maskImage = 'linear-gradient(to top, #000 0, #000 calc(100% - 8px), transparent 100%)';
    var sp = Array.prototype.map.call(lines.children, function(){ var x = document.createElement('span'); inn.appendChild(x); return x; });
    document.body.appendChild(b); document.body.appendChild(t);
    var bg = document.getElementById('bg-layer'), lastC = '', lastY = -1, lastH = -1, lastV = -1, lastW2 = -1;
    function copy(){
      var ls = getComputedStyle(lines);
      inn.style.paddingLeft = ls.paddingLeft; inn.style.paddingRight = ls.paddingRight;
      Array.prototype.forEach.call(lines.children, function(src, i){
        var cs = getComputedStyle(src);
        sp[i].style.display = cs.display;
        sp[i].style.borderLeft = cs.borderLeftWidth + ' ' + cs.borderLeftStyle + ' ' + cs.borderLeftColor;
        sp[i].style.mixBlendMode = cs.mixBlendMode;
      });
    }
    function tick(){
      if (phoneQ.matches){
        var c = getComputedStyle(bg || document.body).backgroundColor;
        if (window.innerWidth !== lastW2){ lastW2 = window.innerWidth; copy(); }   // a resized window moves the pinstripes: follow them
        if (c !== lastC){
          lastC = c;
          var m = c.match(/\d+(\.\d+)?/g) || [16, 17, 20];
          b.style.background = 'linear-gradient(to top, ' + c + ' 0, ' + c + ' calc(100% - 8px), rgba(' + m[0] + ',' + m[1] + ',' + m[2] + ',0) 100%)';   // content fades over a few pixels at the circles' top edge, then is hidden behind the nav
          copy();
        }
        var y = window.scrollY, h = lines.offsetHeight, v = window.innerHeight - t.offsetHeight;
        if (y !== lastY || h !== lastH || v !== lastV){ inn.style.top = (lines.offsetTop - y - v) + 'px'; inn.style.height = h + 'px'; lastY = y; lastH = h; lastV = v; }
      }
      requestAnimationFrame(tick);
    }
    copy(); requestAnimationFrame(tick);
  }
  var phone = window.matchMedia('(max-width: 720px)');
  var band = document.createElement('div'); band.id = 'top-fade'; band.setAttribute('aria-hidden', 'true');
  var top = document.createElement('div'); top.id = 'top-fade-lines'; top.setAttribute('aria-hidden', 'true');
  var inner = document.createElement('div'); top.appendChild(inner);
  top.style.webkitMaskImage = top.style.maskImage = 'linear-gradient(to bottom, #000 0, #000 calc(100% - 8px), transparent 100%)';   // the copy fades with the band, so the real lines and the copy never double up
  var spans = Array.prototype.map.call(lines.children, function(){ var s = document.createElement('span'); inner.appendChild(s); return s; });
  document.body.appendChild(band); document.body.appendChild(top);
  var bgLayer = document.getElementById('bg-layer');
  var lastColor = '', lastY = -1, lastH = -1, lastWidth = -1;
  function copyLines(){
    var ls = getComputedStyle(lines);
    inner.style.paddingLeft = ls.paddingLeft; inner.style.paddingRight = ls.paddingRight;
    Array.prototype.forEach.call(lines.children, function(src, i){
      var cs = getComputedStyle(src), s = spans[i];
      s.style.display = cs.display;
      s.style.borderLeft = cs.borderLeftWidth + ' ' + cs.borderLeftStyle + ' ' + cs.borderLeftColor;
      s.style.mixBlendMode = cs.mixBlendMode;
    });
  }
  function frame(){
    if (phone.matches){
      var c = getComputedStyle(bgLayer || document.body).backgroundColor;
      if (window.innerWidth !== lastWidth){ lastWidth = window.innerWidth; copyLines(); }   // a resized window moves the pinstripes: follow them
      if (c !== lastColor){
        lastColor = c;
        var m = c.match(/\d+(\.\d+)?/g) || [16, 17, 20];
        var clear = 'rgba(' + m[0] + ',' + m[1] + ',' + m[2] + ',0)';
        band.style.background = 'linear-gradient(to bottom, ' + c + ' 0, ' + c + ' calc(100% - 8px), ' + clear + ' 100%)';   // content is hidden behind the dots pill and fades out over its last few pixels
        copyLines();   // the homepage recolors its lines with the background, so follow along
      }
      var y = window.scrollY, h = lines.offsetHeight;
      if (y !== lastY || h !== lastH){ inner.style.top = (lines.offsetTop - y) + 'px'; inner.style.height = h + 'px'; lastY = y; lastH = h; }
    }
    requestAnimationFrame(frame);
  }
  copyLines();
  requestAnimationFrame(frame);
})();

/* ---------------- 11. Phones: Endeavors watermarks sized to the No. badge ----------------
   Measures each tilted icon's actual drawn extent, then scales and places it: as tall as the tile's No. badge and
   level with it, its rightmost point as far in from the tile's right edge as the badge is from the left. A wide icon
   (the roller and its long handle) is held to under half the tile's width instead, centred on the badge's height.
   The tilt is applied in the maths here, not read back from the browser: Safari leaves CSS transforms out of
   getScreenCTM. Desktop and tablet are untouched. */
(function(){
  var marks = document.querySelectorAll('.page-card .card .card-mark');
  if (!marks.length) return;
  var phone = window.matchMedia('(max-width: 720px)');
  var S = Math.SQRT1_2;   // sin and cos of 45 degrees
  function extent(svg){   // [top, bottom, left, right] in px from the icon's centre, after the -45 degree tilt
    var w = parseFloat(getComputedStyle(svg).width) || 44, h = parseFloat(getComputedStyle(svg).height) || w;
    var e = [Infinity, -Infinity, Infinity, -Infinity];
    svg.querySelectorAll('path, rect, circle, line, polyline').forEach(function(el){
      if (el.closest('defs') || !el.getTotalLength) return;
      var m = el.getCTM(), len, n, i, p, x, y, ty, tx;
      if (!m) return;
      try { len = el.getTotalLength(); } catch (err){ return; }
      n = Math.max(8, Math.ceil(len * 2));
      for (i = 0; i <= n; i++){
        p = el.getPointAtLength(len * i / n);
        x = m.a * p.x + m.c * p.y + m.e - w / 2;
        y = m.b * p.x + m.d * p.y + m.f - h / 2;
        ty = S * (y - x); tx = S * (x + y);     // after rotate(-45deg)
        if (ty < e[0]) e[0] = ty; if (ty > e[1]) e[1] = ty;
        if (tx < e[2]) e[2] = tx; if (tx > e[3]) e[3] = tx;
      }
    });
    return e;
  }
  function fit(){
    marks.forEach(function(svg){
      ['--mk-k', '--mk-dy', '--mk-dx'].forEach(function(v){ svg.style.removeProperty(v); });
      if (!phone.matches) return;
      var card = svg.parentNode, badge = card.querySelector('.badge-link'); if (!badge) return;
      var b = badge.getBoundingClientRect(), cr = card.getBoundingClientRect(), e = extent(svg);
      if (!(e[1] > e[0]) || !(e[3] > e[2])) return;
      var box = svg.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;   // the tilt turns about the centre
      var k = Math.min(b.height / (e[1] - e[0]), (cr.width * 0.45) / (e[3] - e[2]));
      var dy = (b.top + b.height / 2) - (cy + k * (e[0] + e[1]) / 2);       // level with the badge
      var dx = (cr.right - (b.left - cr.left)) - (cx + k * e[3]) + 5;       // mirrored inset from the right edge, nudged 5px further right
      svg.style.setProperty('--mk-k', k.toFixed(4));
      svg.style.setProperty('--mk-dy', dy.toFixed(2) + 'px');
      svg.style.setProperty('--mk-dx', dx.toFixed(2) + 'px');
    });
  }
  var t; function soon(){ clearTimeout(t); t = setTimeout(fit, 120); }
  window.addEventListener('load', fit); window.addEventListener('resize', soon);
  if (document.readyState === 'complete') fit();
})();

/* ---------------- 12. NDA case studies: the password veil ----------------
   Walgreens, eBay and Cisco are under NDA. Their homepage teasers stay open to everyone; their own pages hold only
   ciphertext (tools/lock.mjs writes it). This veils the page's card and decrypts with Web Crypto once the right password is entered (PBKDF2-SHA256 key, AES-256-GCM, so a
   wrong password simply fails to open). The homepage checks a small sealed token in <meta name="case-lock">. A good
   password is kept for the rest of the browser session, so it's typed once. */
(function(){
  var homeCards = document.querySelectorAll('.case-card[data-nda]');
  var sealed = document.querySelector('.case-text[data-locked]');
  // While locked, the card shows the same public description as its homepage card (data-teaser), so the card behind the
  // veil is exactly the homepage card; the password swaps in the full text.
  if (sealed && !sealed.textContent.trim()){
    var teaserCard = sealed.closest('.case-page-card'), teaser = teaserCard && teaserCard.getAttribute('data-teaser');
    if (teaser){ var tp = document.createElement('p'); tp.className = 'nda-teaser'; tp.textContent = teaser; sealed.appendChild(tp); }
  }
  var token = document.querySelector('meta[name="case-lock"]');
  if (!homeCards.length && !sealed) return;
  var KEY = 'bp-case-pass', te = new TextEncoder(), td = new TextDecoder();
  function b64(s){ var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function open(blob, pass){   // resolves to the plain text, or rejects if the password is wrong
    var p = blob.split('.'), rounds = parseInt(p[0], 10);
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('no-crypto'));
    return crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveKey'])
      .then(function(base){ return crypto.subtle.deriveKey({ name:'PBKDF2', salt:b64(p[1]), iterations:rounds, hash:'SHA-256' }, base, { name:'AES-GCM', length:256 }, false, ['decrypt']); })
      .then(function(key){ return crypto.subtle.decrypt({ name:'AES-GCM', iv:b64(p[2]) }, key, b64(p[3])); })
      .then(function(buf){ return td.decode(buf); });
  }
  function check(pass){ return open(sealed ? sealed.getAttribute('data-locked') : token.getAttribute('content'), pass); }
  function reveal(pass, text){
    try { sessionStorage.setItem(KEY, pass); } catch (e){}
    if (sealed && typeof text === 'string'){ sealed.innerHTML = text; sealed.removeAttribute('data-locked'); }
    document.querySelectorAll('.lock-veil').forEach(function(v){ v.classList.add('is-open'); v.setAttribute('aria-hidden', 'true'); });
    if (window.__ndaRelease) window.__ndaRelease();
  }
  function colours(card){
    var badge = card.querySelector('.badge-link'), thread = card.querySelector('.thread');
    var ink = (badge && badge.style.getPropertyValue('--badge-color').trim()) || '#1B1C1E';
    var accent = thread ? getComputedStyle(thread).color : ink;
    if (card.getAttribute('data-lock-rule') === 'page') accent = getComputedStyle(document.body).backgroundColor;   // Walgreens, Cisco: the page's own light colour
    return [ink, accent];
  }
  function veil(card, name, onPage){
    var c = colours(card), v = document.createElement('div');
    v.className = 'lock-veil is-shown rv-static';   // added after the reveal engine has made its list, so it shows at once
    v.style.setProperty('--lock-ink', c[0]); v.style.setProperty('--lock-accent', c[1]);
    var hx = /^#([0-9a-f]{6})$/i.exec(c[0]);   // the badge's hover ring: its colour at 30%, as on the No. badges
    v.style.setProperty('--lock-ink-30', hx ? 'rgba(' + [0, 2, 4].map(function(i){ return parseInt(hx[1].substr(i, 2), 16); }).join(',') + ',0.3)' : 'rgba(0,0,0,0.3)');
    var id = 'lock-' + Math.random().toString(36).slice(2, 8);
    v.innerHTML = '<form class="lock-form" novalidate>' +
      '<span class="lock-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>' +
      '<svg class="lock-rule" viewBox="0 0 118 6" width="118" height="6" aria-hidden="true"><line x1="0" y1="3.5" x2="118" y2="3.5" stroke="currentColor" stroke-width="1" stroke-dasharray="3,2"/></svg>' +   // seven dashes, unevenly
      '<p class="lock-title">' + name + ' is under NDA</p>' +
      '<p class="lock-note">Enter the password to see the work, or <a href="about.html">get in touch</a> for access.</p>' +
      '<div class="lock-row"><label class="sr-only" for="' + id + '">Password</label>' +
      '<input id="' + id + '" type="password" autocomplete="current-password" placeholder="Password" required>' +
      '<button type="submit">Unlock</button></div>' +
      '<p class="lock-error" role="status" aria-live="polite"></p>' +
      '<svg class="lock-rule lock-rule-end" viewBox="0 0 118 6" width="118" height="6" aria-hidden="true"><line x1="0" y1="3.5" x2="118" y2="3.5" stroke="currentColor" stroke-width="1" stroke-dasharray="3,2"/></svg>' +   // a closing rule, as the card's own
      (onPage ? '<a class="lock-back" href="index.html#to-' + location.pathname.split('/').pop().replace(/\.html$/, '') + '">Back to home ←</a>' : '') +
      '</form>';
    v.classList.add('is-arriving');
    card.appendChild(v);
    setTimeout(function(){ requestAnimationFrame(function(){ v.classList.remove('is-arriving'); }); }, onPage ? 350 : 0);   // fade in once the card has landed
    var back = v.querySelector('.lock-back');
    if (back) back.addEventListener('click', function(e){   // back to this card on the homepage, exactly as the page's own button goes:
      var cta = card.querySelector('.case-page-card > .case-page-cta, .case-page-cta:not(.back-dock)');
      if (!cta || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      v.classList.add('is-open');                                   // the veil fades off the card first
      setTimeout(function(){ cta.click(); }, 480);                  // then the usual hand-off (the button slides back to the card's own first)
    });
    var form = v.querySelector('form'), input = v.querySelector('input'), err = v.querySelector('.lock-error');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var pass = input.value; if (!pass) { input.focus(); return; }
      form.querySelector('button').disabled = true; err.textContent = '';
      check(pass).then(function(text){ reveal(pass, text); })
        .catch(function(x){
          err.textContent = (x && x.message === 'no-crypto') ? 'This browser can’t unlock it. Try a recent Chrome, Safari or Firefox.' : 'That’s not it. Try again.';
          form.classList.remove('is-wrong'); void form.offsetWidth; form.classList.add('is-wrong');
          input.select();
        })
        .then(function(){ form.querySelector('button').disabled = false; });
    });
    if (onPage && window.makeSwipeHint){   // phones: the same swipe clue as at the end of an open case study, in white, so a visitor can move on without going home
      var sh = window.makeSwipeHint('Swipe left or right for the previous or next case study', c[1]);   // in the same colour as the veil's dashed rule
      sh.classList.add('lock-hint'); v.appendChild(sh);
    }
    return v;
  }
  homeCards.forEach(function(card){ var h = card.querySelector('h2'); veil(card, h ? h.textContent.trim() : 'This case study', false); });
  if (sealed){
    var card = sealed.closest('.case-page-card'); card.classList.add('is-nda');
    var h = card.querySelector('h2'), pv = veil(card, h ? h.textContent.trim() : 'This case study', true);

  }
  var saved = null; try { saved = sessionStorage.getItem(KEY); } catch (e){}
  if (saved) check(saved).then(function(text){ reveal(saved, text); }).catch(function(){ try { sessionStorage.removeItem(KEY); } catch (e){} });
})();

/* ---------------- 13. Tooltip accent on case-study pages: the case study's own colour ---------------- */
(function(){
  var card = document.querySelector('.case-page-card'), th = card && card.querySelector('.thread'), bd = card && card.querySelector('.badge-link');
  var tip = (card && card.getAttribute('data-tip-accent') === 'badge' && bd) ? bd.style.getPropertyValue('--badge-color').trim() : (th ? getComputedStyle(th).color : '');
  if (tip) document.documentElement.style.setProperty('--tip-accent', tip);
})();

/* ---------------- 14. The LiteLoad card: tablet placement and spacing (homepage and case study) ----------------
   Every measurement is of the letters themselves (capitals, x-height, baselines), not their boxes.
   Desktop and tablet:
     - the tablet's body (not its shadow) runs from pinstripe 4 to pinstripe 6, its top on the first dashed rule;
     - one even gap runs down the left column (first rule to title, title to role line, role line to second rule,
       second rule to description) and from the tablet's bottom to the button;
     - the description is set in five lines (its type steps down if it would need a sixth), and its leading and that
       gap are solved together so the baseline of its last line lands on the tablet's bottom edge.
   Phones (tablet stacked above): the exact spacing of Beau's mockup (see the phone branch below); the homepage card takes
   the case study's frame height, and the button sits midway between the description and the card's bottom. */
(function(){
  var cards = document.querySelectorAll('.ll-card');
  if (!cards.length) return;
  var BL = 0.0486, BR = 0.9514, BT = 0.0139, BB = 0.8898, AR = 1007 / 1400;
  var phone = window.matchMedia('(max-width: 720px)');
  var ctx = document.createElement('canvas').getContext('2d');
  function font(el){ var cs = getComputedStyle(el); return cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; }
  // Card-relative positions from layout (offsetTop), so the parts' float-in animations never skew a measurement.
  function topIn(card, el){ var y = 0; while (el && el !== card){ y += el.offsetTop; el = el.offsetParent; } return y; }
  function lines(card, el){   // the element's lines: baseline, capital top and x-height top, in card px
    var r = document.createRange(); r.selectNodeContents(el);
    ctx.font = font(el);
    var m = ctx.measureText(el.textContent.trim() || 'x'), x = ctx.measureText('x').actualBoundingBoxAscent;
    var own = el.getBoundingClientRect().top, at = topIn(card, el), seen = [], out = [];
    Array.prototype.forEach.call(r.getClientRects(), function(rc){
      var key = Math.round(rc.top); if (seen.indexOf(key) > -1 || rc.width < 1) return; seen.push(key);
      var base = at + (rc.top - own) + m.fontBoundingBoxAscent;
      out.push({ base: base, cap: base - m.actualBoundingBoxAscent, xtop: base - x });
    });
    return out;
  }
  function edges(card, el){ var t = topIn(card, el); return { top: t, bottom: t + el.offsetHeight }; }
  function px(el, prop, v){ el.style.setProperty(prop, v + 'px', 'important'); }
  function nudge(el, by){ px(el, 'margin-top', (parseFloat(el.style.getPropertyValue('margin-top')) || 0) + by); }
  function reset(card){
    var cache = document.getElementById('ll-cache'); if (cache) cache.remove();   // measuring now: the remembered layout steps aside (same frame, so nothing is drawn in between)
    card.querySelectorAll('h2, .role, .thread, .case-text, .cta, .case-page-cta, .badge-link, .ll-tablet').forEach(function(el){ el.style.removeProperty('margin-top'); });
    card.querySelectorAll('.case-text p').forEach(function(p){ p.style.removeProperty('line-height'); p.style.removeProperty('font-size'); });
    if (!card.hasAttribute('data-phone-fit')){ card.style.removeProperty('min-height'); card.style.removeProperty('height'); }   // (section 16 owns a phone card's height)
    card.style.removeProperty('padding-top');
    var fig = card.querySelector('.ll-tablet'); if (fig){ ['width', 'left', 'top', 'margin-left', 'margin-right', 'align-self'].forEach(function(k){ fig.style.removeProperty(k); }); }
    card.querySelectorAll('.ll-extra').forEach(function(ex){ ['width', 'left', 'top', '--dx', '--dy'].forEach(function(k){ ex.style.removeProperty(k); }); });
  }
  function visible(card){ return Array.prototype.filter.call(card.querySelectorAll('.case-text p'), function(p){ return p.offsetHeight > 0; })[0]; }
  function device(fig){   // this card's device image: where its body sits in the image, and its proportions
    var b = (fig && fig.getAttribute('data-body') || '0.0486 0.0139 0.9514 0.8898').split(/\s+/).map(Number);
    BL = b[0]; BT = b[1]; BR = b[2]; BB = b[3];
    AR = fig && fig.getAttribute('data-ar') ? Number(fig.getAttribute('data-ar')) : 1007 / 1400;
  }
  function place(card){
    reset(card);
    device(card.querySelector('.ll-tablet'));
    var rule = card.querySelector('.thread'), rule2 = card.querySelectorAll('.thread')[1], h2 = card.querySelector('h2'), role = card.querySelector('.role');
    var btn = card.querySelector('.cta, .case-page-cta:not(.back-dock)'), fig = card.querySelector('.ll-tablet'), p = visible(card);
    if (fig && !p){   // a locked case study: its text (and so its layout) arrives with the password
      fig.style.visibility = 'hidden';
      if (!phone.matches){   // ...but the card keeps the homepage card's height, down to the GitHub icon, so nothing jumps
        var ghL = document.querySelectorAll('#social-nav a')[1], homeL = document.querySelector('#icon-nav a');
        if (ghL && homeL){ var mh = ghL.getBoundingClientRect().bottom - homeL.getBoundingClientRect().bottom; if (mh > 0) px(card, 'min-height', mh); }
      }
      return;
    }
    if (fig) fig.style.removeProperty('visibility');
    if (!rule || !rule2 || !h2 || !role || !p || !fig){ if (!card.classList.contains('ll-placed')) card.classList.add('ll-placed'); return; }
    var t, r, first, last, gapTo;
    if (phone.matches){
      // Phones: the spacing from Beau's mockup, in CSS px, measured letter to letter: card top to badge 32, badge to
      // tablet 32, tablet to first rule 38, rule to title capitals 19, title baseline to role x-height 13, role baseline
      // to second rule 18, second rule to the description's capitals 36.5; the button then sits midway below.
      // (The headline group, rule to rule, sits 5px higher than the mockup; everything else is where the mockup has it.)
      var badge = card.querySelector('.badge-link'), img = fig.querySelector('img');
      var imgH = img ? img.offsetHeight : fig.offsetHeight;
      // the phone title is set large (liteload-card.css); a longer name steps down until it fits on its one line
      h2.style.removeProperty('font-size');
      var tfs = parseFloat(getComputedStyle(h2).fontSize);
      while (h2.scrollWidth > h2.clientWidth + 1 && tfs > 24){ tfs -= 1; px(h2, 'font-size', tfs); }
      var badgeOut = !badge || /absolute|fixed/.test(getComputedStyle(badge).position);   // straddling the card's corner (or lifted out of it, on a case study)
      if (badgeOut){
        nudge(fig, 32 - (topIn(card, fig) + BT * imgH));   // the device leads the card
      } else if (badge){
        nudge(badge, 32 - topIn(card, badge));
        nudge(fig, 32 - ((topIn(card, fig) + BT * imgH) - (topIn(card, badge) + badge.offsetHeight)));
      }
      nudge(rule, 38 - (topIn(card, rule) - (topIn(card, fig) + BB * imgH)));
      t = lines(card, h2); nudge(h2, 19 - (t[0].cap - edges(card, rule).bottom));
      t = lines(card, h2); r = lines(card, role); nudge(role, 13 - (r[0].xtop - t[t.length - 1].base));
      r = lines(card, role); nudge(rule2, 18 - (edges(card, rule2).top - r[r.length - 1].base));
      last = lines(card, p); nudge(p.parentNode, 36.5 - (last[0].cap - edges(card, rule2).bottom));
      if (!card.classList.contains('case-page-card')){
        var up = document.getElementById('progress-nav'), down = document.querySelector('#icon-nav a');
        if (up && down){
          var ur = up.getBoundingClientRect(), dr = down.getBoundingClientRect(), vh = window.innerHeight;
          var frameH = window.__cardH ? window.__cardH() : vh - (ur.bottom + ur.top) - (2 * (vh - dr.bottom) + dr.height);
          if (frameH > 200){ px(card, 'height', frameH); px(card, 'min-height', frameH); }
        }
      }
      // On shorter phones that would leave the button squeezed: if it would get less than 20px above and below, the four
      // larger gaps (32, 32, 38, 36.5) give up the difference in proportion, so the rhythm stays the mockup's.
      if (btn){
        last = lines(card, p);
        // (the bottom of the card is kept for the swipe hint: its own height plus its offset from the edge, plus 12px)
        var uPx = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 26, hintRoom = 2 * uPx + 12;
        var spare = card.offsetHeight - hintRoom - last[last.length - 1].base - btn.offsetHeight, short = 40 - spare;
        if (short > 0){
          var k = Math.min(0.85, short / 138.5);
          if (badge && !badgeOut) nudge(badge, -32 * k);
          nudge(fig, -32 * k); nudge(rule, -38 * k); nudge(p.parentNode, -36.5 * k);
          // still short (a long description on a small phone): the device gives up the rest of the room, down to 55% of
          // its size, rather than the button being pushed off the card
          last = lines(card, p);
          spare = card.offsetHeight - hintRoom - last[last.length - 1].base - btn.offsetHeight; short = 40 - spare;
          if (short > 0 && img){
            var ih = img.offsetHeight, nh = Math.max(ih * 0.55, ih - short), fw = fig.getBoundingClientRect().width * nh / ih;
            fig.style.setProperty('width', fw + 'px', 'important');
            fig.style.setProperty('margin-left', 'auto', 'important'); fig.style.setProperty('margin-right', 'auto', 'important'); fig.style.setProperty('align-self', 'center', 'important');
          }
        }
      }
      if (btn){
        last = lines(card, p);
        var uPx2 = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 26;
        var lb = last[last.length - 1].base, room = card.offsetHeight - (2 * uPx2 + 12) - lb - btn.offsetHeight;   // midway, above the swipe hint's space
        nudge(btn, (lb + room / 2) - topIn(card, btn));
      }
      if (!card.classList.contains('ll-placed')) card.classList.add('ll-placed');
      return;
    }
    var cr = card.getBoundingClientRect();
    var stripes = Array.prototype.map.call(document.querySelectorAll('#grid-lines-global > *'), function(e){ return e.getBoundingClientRect().left - cr.left; });
    // A phone-shaped device ("fit: height") is sized to the left column's height instead of the column grid's width.
    var fitH = fig.getAttribute('data-fit') === 'height';
    if (stripes.length < 6){ if (!card.classList.contains('ll-placed')) card.classList.add('ll-placed'); return; }
    // Tablet-sized windows (721-1099px) are "compact": the left column is wider (to pinstripe 4's left gutter), and the
    // spacing is a steady 22px instead of being solved against the tablet.
    var compact = window.innerWidth < 1100, gcol = stripes[4] - stripes[3];
    var tl = stripes[3];   // (the device starts on pinstripe 4 at every width, lined up with the button below it)
    var w = (stripes[5] - tl) / (BR - BL), h = w * AR;
    fig.style.width = w + 'px'; fig.style.left = (tl - BL * w) + 'px'; fig.style.top = (topIn(card, rule) - BT * h) + 'px';
    var tabletBottom = topIn(card, rule) + (BB - BT) * h;    // card px: the device's lower edge, not its shadow
    if (fitH){
      // A phone stands centred between pinstripes 4 and 6 at a phone's size: on desktop its body is 1.55 columns tall
      // (the text is then spaced to it, as with the tablet); on tablet-sized windows it's sized to the text instead.
      if (compact) tabletBottom = 1e9;
      else {
        var phH = 1.55 * gcol, phW = phH * (BR - BL) / ((BB - BT) * AR);
        w = phW / (BR - BL); h = w * AR;
        fig.style.width = w + 'px'; fig.style.left = ((stripes[3] + stripes[5]) / 2 - phW / 2 - BL * w) + 'px'; fig.style.top = (topIn(card, rule) - BT * h) + 'px';
        tabletBottom = topIn(card, rule) + (BB - BT) * h;
      }
    }
    // the description: five lines, its type stepping down (to 12px at most) if it would need a sixth
    var fs = parseFloat(getComputedStyle(p).fontSize);
    while (!compact && lines(card, p).length > 5 && fs > 13){ fs -= 0.25; px(p, 'font-size', fs); }
    // One gap, G, everywhere: first rule to the title's capitals, title baseline to the role line's x-height, role
    // baseline to the second rule, second rule to the description's capitals, and tablet to button. G and the
    // description's leading are solved together so its last baseline lands on the tablet's bottom edge: leading
    // aims for 1.6 x the type size, and gives way (between 1.3 and 2.1) only to keep G between 16 and 48 px.
    var H = lines(card, h2), R = lines(card, role), P = lines(card, p), n = P.length;
    var lh0 = parseFloat(getComputedStyle(p).lineHeight);
    var fixed = (H[H.length - 1].base - H[0].cap) + (R[R.length - 1].base - R[0].xtop) + rule2.offsetHeight + (P[0].base - P[0].cap);
    var K = (tabletBottom - edges(card, rule).bottom) - fixed;   // what the four gaps and the leading share
    var lh = fs * 1.6, G = (K - (n - 1) * lh) / 4;
    if (G < 16){ lh = Math.max(fs * 1.3, (K - 4 * 16) / Math.max(1, n - 1)); G = (K - (n - 1) * lh) / 4; }
    if (G > 48){ lh = Math.min(fs * 2.1, (K - 4 * 48) / Math.max(1, n - 1)); G = (K - (n - 1) * lh) / 4; }
    G = Math.max(16, G);   // never closer than 16px: on narrow screens the description may then run past the tablet instead
    if (compact){ G = 22; lh = fs * 1.55; }
    px(p, 'line-height', lh);
    H = lines(card, h2); nudge(h2, G - (H[0].cap - edges(card, rule).bottom));
    H = lines(card, h2); R = lines(card, role); nudge(role, G - (R[0].xtop - H[H.length - 1].base));
    R = lines(card, role); nudge(rule2, G - (edges(card, rule2).top - R[R.length - 1].base));
    P = lines(card, p); nudge(p.parentNode, G - (P[0].cap - edges(card, rule2).bottom));
    P = lines(card, p);
    if (fitH && compact){
      // (tablet-sized windows) The phone stands between pinstripes 4 and 6 (centred), its top on the first rule and its
      // foot level with the description's last baseline.
      var bodyH = P[P.length - 1].base - topIn(card, rule), bodyW = bodyH * (BR - BL) / ((BB - BT) * AR);
      w = bodyW / (BR - BL); h = w * AR;
      fig.style.width = w + 'px'; fig.style.left = ((tl + stripes[5]) / 2 - bodyW / 2 - BL * w) + 'px'; fig.style.top = (topIn(card, rule) - BT * h) + 'px';
      tabletBottom = topIn(card, rule) + (BB - BT) * h;
    }
    var off = tabletBottom - P[P.length - 1].base;
    if (off > 0) nudge(p.parentNode, off);                          // rounding, or a gap held at its limit (never pulled up into the rule)
    P = lines(card, p);
    var under = Math.max(tabletBottom, P[P.length - 1].base);         // whichever ends lower: normally they're level
    // the button's top sits exactly one nav button's diameter (--u) below the device's bottom edge, at every width
    var navD = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 30;
    if (btn) nudge(btn, (tabletBottom + navD) - topIn(card, btn));
    // the card reaches down to the bottom of the GitHub icon in the left rail
    // (cards settle with their top level with the bottom of the Home nav button, so the height is the distance between)
    var gh = document.querySelectorAll('#social-nav a')[1], home = document.querySelector('#icon-nav a');
    if (gh && home){
      var minH = gh.getBoundingClientRect().bottom - home.getBoundingClientRect().bottom;
      if (minH > 0) px(card, 'min-height', minH);
    }
    // The whole composition (badge, rules, title, description, button, tablet and both hover devices) moves as one so the
    // second dashed rule sits halfway down the card; it never rides closer than 24px to the card's top or bottom.
    var shiftD = card.offsetHeight / 2 - (topIn(card, rule2) + rule2.offsetHeight / 2);
    var badgeEl = card.querySelector('.badge-link');
    if (badgeEl){
      var lowest = btn ? topIn(card, btn) + btn.offsetHeight : topIn(card, rule2);
      shiftD = Math.max(24 - topIn(card, badgeEl), Math.min(card.offsetHeight - 24 - lowest, shiftD));
      nudge(badgeEl, shiftD);
      fig.style.top = (parseFloat(fig.style.top) + shiftD) + 'px';
    } else shiftD = 0;
    // The homepage hover extras (liteload-card.css): a portrait tablet above the landscape tablet's top-left and a phone
    // at its right side, both in front of it; each grows out of the tablet's middle.
    var g = stripes[4] - stripes[3], T = topIn(card, rule), tcx = (stripes[3] + stripes[5]) / 2, tcy = T + (BB - BT) * h / 2;
    // The phone never rises past 16px below the top of the screen (cards settle with their top at the Home button's
    // bottom).
    var homeB = document.querySelector('#icon-nav a'), minTop = homeB ? 16 - homeB.getBoundingClientRect().bottom : -9999;
        // ...and its foot stays 16px above the bottom of the screen: it narrows (to no less than 0.8 of a column) to fit
    var maxBottom = homeB ? window.innerHeight - homeB.getBoundingClientRect().bottom - 16 : 99999;
    // Sizes stay true to life: the portrait tablet (0.88 of a column wide) rises above the landscape tablet's top-left,
    // centred just right of pinstripe 4 so it clears the end of the first dashed rule; the phone (0.45 of a column)
    // stands at the landscape tablet's right side,
    // overlapping it by a sliver, its right edge clearly inside the card's edge (never on it), and its foot 0.12 of a
    // column above the button, so the button's row is never covered.
    var btnTopNow = btn ? topIn(card, btn) : T + (BB - BT) * h + 0.2 * g;
    var phoneW = 0.45, phoneTop = btnTopNow - 0.12 * g - phoneW * g * 2.067;
    [['.ll-port', 0.88, stripes[3] + 0.04 * g, Math.max(minTop, T - 0.92 * g), 0.0547, 0.9453, 0.0087, 900 / 707],
     ['.ll-phone', phoneW, stripes[5] - 0.12 * g + phoneW * g / 2, phoneTop, 0.0974, 0.9026, 0.0106, 900 / 485]].forEach(function(d){
      var ex = card.querySelector(d[0]); if (!ex || getComputedStyle(ex).display === 'none') return;
      var bw = d[1] * g, iw = bw / (d[5] - d[4]), ih = iw * d[7], l = d[2] - bw / 2 - d[4] * iw, tp = d[3] - d[6] * ih;
      ex.style.width = iw + 'px'; ex.style.left = l + 'px'; ex.style.top = tp + 'px';
      ex.style.setProperty('--dx', (tcx - (l + iw / 2)) + 'px'); ex.style.setProperty('--dy', (tcy - (tp + ih / 2)) + 'px');
    });
    if (!card.classList.contains('ll-placed')) card.classList.add('ll-placed');
  }
  var FACES = ['800 1em "Big Shoulders Display"', '400 1em "IBM Plex Sans"', '400 1em "Space Grotesk"'];
  function fontsIn(){ try { return FACES.every(function(f){ return document.fonts.check(f); }); } catch (e){ return true; } }
  // On the homepage card, three things open the case study: "See the work", the No. badge, and (on desktop with a mouse)
  // the tablet itself, which is what the hover draws the eye to. The rest of the card isn't a link.
  cards.forEach(function(card){
    if (card.classList.contains('case-page-card')) return;
    var fig = card.querySelector('.ll-tablet');
    if (fig) fig.addEventListener('click', function(){
      if (!window.matchMedia('(min-width: 1100px) and (hover: hover)').matches) return;
      var cta = card.querySelector('.cta'); if (cta) cta.click();
    });
  });
  // The surprise is triggered by the tablet itself: pointing at it brings them out at once (.ll-hover), and they start
  // tucking back in the moment the pointer leaves the tablet. Heading to the case study (See the work, the No. badge or the
  // tablet) pops them out if they aren't already and holds them (.ll-hold) and hands their exact places to the case study, which draws them in
  // the same spots from its very first frame (its <head> reads llHeld), so following the card has no blink.
  var HELD = 'llHeld';
  cards.forEach(function(card){
    var extras = card.querySelectorAll('.ll-extra');
    if (!extras.length) return;
    var fig = card.querySelector('.ll-tablet');
    if (card.classList.contains('case-page-card')){
      // On the case study all three devices are out, and nothing changes on hover. All three work as a back button, like
      // "Back to home".
      var back = card.querySelector('.case-page-cta');
      if (back) Array.prototype.forEach.call(card.querySelectorAll('.ll-tablet, .ll-extra'), function(el){ el.addEventListener('click', function(){ back.click(); }); });
      return;
    }
    if (fig){   // (the tablet's hit area is its body only, not its shadow: liteload-card.css)
      fig.addEventListener('pointerenter', function(e){ if (e.pointerType === 'touch') return; card.classList.add('ll-hover'); });
      fig.addEventListener('pointerleave', function(){ card.classList.remove('ll-hover'); });   // the moment the pointer leaves the tablet
    }
    card.addEventListener('click', function(e){
      // Heading to the case study ("See the work", the No. badge or the tablet): the devices pop out if they aren't
      // already, and hold.
      if (!e.target.closest('.cta, .badge-link, .ll-tablet') || getComputedStyle(extras[0]).display === 'none') return;
      card.setAttribute('data-ll-were-out', card.classList.contains('ll-hover') && card.classList.contains('ll-ready') ? '1' : '0');   // (the homepage times its hand-off by this)
      card.classList.add('ll-ready', 'll-hover', 'll-hold');
      try {
        var css = '', ver = (document.querySelector('meta[name="site-version"]') || {}).content || '';
        Array.prototype.forEach.call(extras, function(ex){
          var cls = ex.classList.contains('ll-phone') ? '.ll-phone' : '.ll-port';
          css += '.case-page-card.ll-card ' + cls + '{width:' + ex.style.width + ';left:' + ex.style.left + ';top:' + ex.style.top + ';}';
        });
        sessionStorage.setItem(HELD, JSON.stringify({ v: ver, w: window.innerWidth, h: window.innerHeight, t: Date.now(), css: css }));
      } catch (e) {}
    }, true);   // (capture: noted before the click is turned into "See the work")
  });
  // The hover is armed once the tablet has landed: on the homepage when the card's float-in has finished (or straight
  // away if the card is already in place, as on a return); on the case study at once.
  cards.forEach(function(card){
    if (!card.querySelector('.ll-extra')) return;
    if (card.classList.contains('case-page-card')){
      card.classList.add('ll-ready');
      var ex0 = card.querySelector('.ll-extra');
      if (ex0 && getComputedStyle(ex0).display !== 'none'){
        // All three are out on the case study: already in place if they came out on the homepage (html.ll-held, drawn
        // from the first frame), otherwise they pop out of the tablet as soon as it's placed.
        if (document.documentElement.classList.contains('ll-held')) card.classList.add('ll-hold');
        else requestAnimationFrame(function(){ requestAnimationFrame(function(){ card.classList.add('ll-hold'); }); });
        // They stay out until "Back to home" (the button, or a click on any of the three): then they tuck back into the
        // tablet, the homepage's animation in reverse, and the tablet settles, while the card rolls up.
        // (the card's own button, or the circle it docks into as the page scrolls: both are a .case-page-cta)
        document.addEventListener('click', function(e){
          if (!e.target.closest || !e.target.closest('.case-page-cta')) return;
          // From the docked circle the page first scrolls back up to the card; the tuck waits until the card is back in view,
          // so it's seen rather than happening off screen.
          var tuck = function(){ document.documentElement.classList.remove('ll-held'); card.classList.remove('ll-hold', 'll-hover'); };
          if (window.scrollY > 4 && !phone.matches){
            var t0 = performance.now();
            (function wait(){ if (window.scrollY <= 4 || performance.now() - t0 > 1500) tuck(); else requestAnimationFrame(wait); })();
          } else tuck();
        }, true);
      }
      return;
    }
    var started = false, fig = card.querySelector('.ll-tablet');
    function ready(){ card.classList.add('ll-ready'); }
    function start(){
      if (started) return; started = true;
      if (card.classList.contains('is-in') && fig && fig.getAnimations && fig.getAnimations().length){
        fig.addEventListener('animationend', ready, { once: true });
        setTimeout(ready, 2200);   // whatever happens
      } else setTimeout(ready, 150);
    }
    if ('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting && e.intersectionRatio >= 0.6){ setTimeout(start, 60); io.disconnect(); } }); }, { threshold: [0.6] });
      io.observe(card);
    } else start();
  });
  // If the homepage comes back from the browser's back/forward cache (the browser's own Back button), its LiteLoad card
  // is put back to rest at once, without transitions. (It isn't reset as the visitor leaves: the browser can keep showing
  // the outgoing page for a moment after that, and the devices would vanish in the gap before the case study appears.)
  window.addEventListener('pageshow', function(ev){
    if (!ev.persisted) return;
    cards.forEach(function(card){
      if (card.classList.contains('case-page-card')) return;
      card.classList.add('ll-still'); card.classList.remove('ll-hold', 'll-hover');
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ card.classList.remove('ll-still'); }); });
    });
  });
  function all(){
    if (document.documentElement.classList.contains('is-typing')) return;   // (the keyboard is up: hold the layout as it was)
    // With a remembered layout already applied (the <head> script), don't re-measure until the real fonts are in:
    // measuring a fallback font would nudge things away from the remembered layout and back again.
    if (document.getElementById('ll-cache') && document.fonts && !fontsIn()) return;
    // a card on its way out (rolling up for "Back to home") is left exactly as it is: re-measuring it mid-exit would reset its
    // height for a moment, which showed as the page shortening and growing again
    cards.forEach(function(c){ if (!c.classList.contains('is-rolling-up') && !c.classList.contains('is-leaving')) place(c); }); remember();
  }
  // Remember the finished layout (per page and window size) so the next visit to this page can apply it in the <head>,
  // before anything is drawn: without it the page paints once with default spacing, then again in place (a blink).
  function remember(){
    // a phone case study is only in its resting state as a frame (not while it expands on arrival or rolls back up to leave)
    // Only the homepage card is remembered: a phone case study arrives mid-expansion (a different width) before it becomes
    // a frame, so a remembered layout would be wrong for its first frames; it lays itself out live instead.
    if (document.querySelector('.case-page-card.ll-card')) return;
    try {
      var css = '';
      cards.forEach(function(card){
        var sec = card.closest('section'), sel = card.classList.contains('case-page-card') ? '.case-page-card.ll-card' : '#' + (sec ? sec.id : 'liteload') + ' .ll-card';
        var KEEP = /^(margin-top|padding-top|height|min-height|line-height|font-size|width|left|top)$/;   // layout only: never colours, visibility or animation state
        var rule = function(target, el){
          var out = '';
          for (var i = 0; i < el.style.length; i++){ var k = el.style[i]; if (KEEP.test(k)) out += k + ':' + el.style.getPropertyValue(k) + ';'; }
          if (out) css += target + '{' + out + '}';
        };
        rule(sel, card);
        Array.prototype.forEach.call(card.children, function(el, k){
          rule(sel + ' > :nth-child(' + (k + 1) + ')', el);
          Array.prototype.forEach.call(el.querySelectorAll('p'), function(p, n){ rule(sel + ' > :nth-child(' + (k + 1) + ') p:nth-of-type(' + (n + 1) + ')', p); });
        });
      });
      var ver = (document.querySelector('meta[name="site-version"]') || {}).content || '';
      sessionStorage.setItem('llLayout:' + ver + ':' + location.pathname, JSON.stringify({ w: window.innerWidth, h: window.innerHeight, css: css }));   // keyed by version, so an update never replays an old layout
    } catch (e) {}
  }
  var q = 0; function soon(){ cancelAnimationFrame(q); q = requestAnimationFrame(all); }
  all(); window.addEventListener('resize', soon); window.addEventListener('load', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', soon);
  // the case study's arrival changes classes on the page and the card; measure again once it has settled
  if (window.MutationObserver){
    var mo = new MutationObserver(soon);
    cards.forEach(function(c){ var t = c.querySelector('.case-text'); if (t) mo.observe(t, { childList:true, subtree:true }); });   // (a case study's text appearing when it's unlocked)
    mo.observe(document.documentElement, { attributes:true, attributeFilter:['class'] });
    cards.forEach(function(c){ mo.observe(c, { attributes:true, attributeFilter:['class'] }); });
  }
  [400, 1200, 2400].forEach(function(t){ setTimeout(soon, t); });
})();

/* ---------------- 15. Page to page: the dots pill and the nav highlight carry over ----------------
   On the way out, a page notes its dots pill's width and which nav button is lit. The next page, if it arrives within
   a few seconds, starts from those: on phones the pill eases from the old width to its own while its dots cross-fade
   (seven dots to five, and back); everywhere, the highlight fades from the old nav button to the new one. */
(function(){
  var KEY = 'bpCarry', nav = document.querySelectorAll('#icon-nav a');
  var pill = document.getElementById('progress-nav') || document.getElementById('case-dots');
  function lit(){ for (var i = 0; i < nav.length; i++) if (nav[i].classList.contains('active')) return i; return -1; }
  window.addEventListener('pagehide', function(){
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), page: location.pathname, w: pill ? pill.offsetWidth : 0, lit: lit() })); } catch (e) {}
  });
  function arrive(){
    var prev = null;
    try { prev = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (e) {}
    if (!prev || Date.now() - prev.t > 6000 || prev.page === location.pathname) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    // the nav highlight: start lit where the last page was lit, then fade across
    var cur = lit(), navEl = document.getElementById('icon-nav');
    if (navEl && prev.lit !== cur){
      navEl.classList.add('nav-swap-init');
      if (cur > -1) nav[cur].classList.remove('active');
      if (prev.lit > -1 && nav[prev.lit]) nav[prev.lit].classList.add('active');
      void navEl.offsetWidth;
      requestAnimationFrame(function(){ requestAnimationFrame(function(){
        navEl.classList.remove('nav-swap-init'); navEl.classList.add('nav-swap');
        if (prev.lit > -1 && nav[prev.lit]) nav[prev.lit].classList.remove('active');
        if (cur > -1){ nav[cur].classList.add('active'); nav[cur].style.removeProperty('background-color'); }   // the homepage tints unlit buttons inline; this one is lit again
        setTimeout(function(){ navEl.classList.remove('nav-swap'); }, 650);
      }); });
    }
    // the dots pill (phones): from the old width to this page's, its dots fading in
    if (pill && prev.w && window.matchMedia('(max-width: 720px)').matches){
      var to = pill.offsetWidth;
      if (to && Math.abs(to - prev.w) > 1){
        pill.style.transition = 'none'; pill.style.width = prev.w + 'px'; pill.classList.add('pill-morph');
        void pill.offsetWidth;
        requestAnimationFrame(function(){ requestAnimationFrame(function(){
          pill.style.transition = ''; pill.style.width = to + 'px'; pill.classList.add('pill-in');
          setTimeout(function(){ pill.classList.remove('pill-morph', 'pill-in'); pill.style.width = ''; }, 700);
        }); });
      }
    }
  }
  arrive();
  // (a page brought back from the browser's back/forward cache doesn't run its scripts again, so do it here)
  window.addEventListener('pageshow', function(ev){ if (ev.persisted) arrive(); });
})();

/* ---------------- 16. Phones: every case card is the same size, on the homepage and on its own page ----------------
   A case study on a phone settles into a frame between the dots above and the nav below. Every homepage case card takes
   exactly that height too, as does a case study's card while it's locked (and so not yet a frame), so a card never
   changes size between the two pages and every homepage card scrolls into place the same way. If a card's content
   would need more room than that, the gaps between its parts tighten (down to 10px) rather than the card growing.
   (The LiteLoad-style cards on the homepage get the same height from section 14.) */
(function(){
  var phone = window.matchMedia('(max-width: 720px)');
  function frameH(){ return window.__cardH ? window.__cardH() : 0; }   // (steady through the address bar's comings and goings)
  function cards(){
    var home = Array.prototype.slice.call(document.querySelectorAll('.case > .case-card:not(.ll-card)'));
    var page = Array.prototype.slice.call(document.querySelectorAll('.case-page-card'));
    return home.concat(page);
  }
  var last = '';
  function fit(){
    if (document.documentElement.classList.contains('is-typing')) return;   // (the keyboard is up: hold the cards' size)
    var H = phone.matches ? frameH() : 0, changed = false;
    cards().forEach(function(c){
      var framed = c.classList.contains('case-page-card') && document.documentElement.classList.contains('frame');
      var unlockedLL = c.classList.contains('case-page-card') && c.classList.contains('ll-card') && !c.querySelector('.case-text[data-locked]');   // (a locked one is sized here)
      // (only ever undo what this section set itself: on desktop the LiteLoad-style cards get their height from section 14)
      if (!H || H < 200 || framed || unlockedLL){
        if (c.hasAttribute('data-phone-fit')){ ['height', 'min-height', 'row-gap'].forEach(function(k){ c.style.removeProperty(k); }); c.removeAttribute('data-phone-fit'); }
        return;
      }
      c.setAttribute('data-phone-fit', '');
      c.style.removeProperty('row-gap');
      c.style.setProperty('height', H + 'px', 'important'); c.style.setProperty('min-height', H + 'px', 'important');
      var need = c.scrollHeight;
      if (need > H + 1){
        var kids = Array.prototype.filter.call(c.children, function(k){ return k.offsetHeight > 0 && getComputedStyle(k).position !== 'absolute'; });
        var gap = parseFloat(getComputedStyle(c).rowGap) || 0, n = Math.max(1, kids.length - 1);
        c.style.setProperty('row-gap', Math.max(10, gap - (need - H) / n) + 'px', 'important');
      }
      changed = true;
    });
    var sig = H + ':' + window.innerWidth;
    if (changed && sig !== last){
      last = sig; window.dispatchEvent(new Event('resize'));   // let the homepage re-centre its sections on the new heights
      // arriving back from a case study (#to-<case>): the cards only took their final heights just now, so settle the card
      // onto the line again (the browser placed it by the old heights)
      if (location.hash.indexOf('#to-') === 0 && performance.now() < 5000){
        var tgt = document.getElementById(location.hash.slice(1)), root = document.documentElement, pb = root.style.scrollBehavior;
        if (tgt){ root.classList.add('no-snap'); root.style.scrollBehavior = 'auto'; tgt.scrollIntoView({ block: 'start' }); root.style.scrollBehavior = pb; requestAnimationFrame(function(){ root.classList.remove('no-snap'); }); }
      }
    }
  }
  fit();
  var q = 0; window.addEventListener('resize', function(){ cancelAnimationFrame(q); q = requestAnimationFrame(fit); });
  window.addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if (window.MutationObserver) new MutationObserver(function(){ cancelAnimationFrame(q); q = requestAnimationFrame(fit); }).observe(document.documentElement, { attributes:true, attributeFilter:['class'] });
})();

/* ---------------- 17. Phones: the No. badge straddles the case study card's top-left corner ----------------
   On a phone the case study's badge is lifted out of the card into the page itself and kept on the card's corner every
   frame. Inside the card it would be clipped by the card's scrolling frame (iPhone browsers clip even pinned elements
   there) and sit under the NDA veil; out here it rides above both, and follows the card through every move (settling
   into the frame, sliding on a swipe, rolling up on the way home). On wider screens it goes back into the card. */
(function(){
  var card = document.querySelector('.case-page-card'), phone = window.matchMedia('(max-width: 720px)');
  var badge = card && card.querySelector(':scope > .badge-link');
  if (!badge) return;
  var home = { parent: card, next: badge.nextSibling };
  function lift(){
    if (badge.parentNode !== document.body){ document.body.appendChild(badge); badge.classList.add('badge-floating', 'is-shown'); badge.style.removeProperty('margin-top'); }
    var r = card.getBoundingClientRect(), bw = badge.offsetWidth, bh = badge.offsetHeight;
    badge.style.left = (r.left - bw / 2) + 'px'; badge.style.top = (r.top - bh / 2) + 'px';
    badge.style.opacity = getComputedStyle(card).opacity;
  }
  function settle(){
    if (badge.parentNode === document.body){
      home.parent.insertBefore(badge, home.next && home.next.parentNode === home.parent ? home.next : home.parent.firstChild);
      badge.classList.remove('badge-floating'); ['left', 'top', 'opacity'].forEach(function(k){ badge.style.removeProperty(k); });
    }
  }
  (function tick(){ if (phone.matches) lift(); else settle(); requestAnimationFrame(tick); })();
})();

/* ---------------- 18. The veil's "Back to home" sits on the card's own button ----------------
   On a locked case study the veil's Back to home starts exactly over the card's Back to home (where See the work sat on
   the homepage card), same size and type. On desktop it then slides left to centre under the password form as the veil
   fades in, and slides back as the veil fades away; on phones it simply stays put. */
(function(){
  var veil = document.querySelector('.case-page-card .lock-veil'), phoneQ = window.matchMedia('(max-width: 720px)');
  if (!veil) return;
  (function tick(){
    var card = veil.closest('.case-page-card'), back = veil.querySelector('.lock-back'), cta = card && card.querySelector(':scope > .case-page-cta');
    if (back && cta){
      if (back.parentNode !== veil) veil.appendChild(back);
      var vr = veil.getBoundingClientRect(), r = cta.getBoundingClientRect(), cs = getComputedStyle(cta);
      var atCard = r.left - vr.left, centred = vr.width / 2 - r.width / 2;
      // desktop: centred under the form (on the card's centre line) while the veil is up, sliding in from the card's own
      // button as the veil fades in and back out to it as the veil fades away; phones: on the card's button throughout
      var showing = !veil.classList.contains('is-arriving') && !veil.classList.contains('is-open') && !phoneQ.matches;
      back.style.left = (showing ? centred : atCard) + 'px'; back.style.top = (r.top - vr.top) + 'px';
      back.style.width = r.width + 'px'; back.style.height = r.height + 'px';
      back.style.fontSize = cs.fontSize; back.style.fontFamily = cs.fontFamily;
    }
    // The lock badge: on desktop its top lines up with the No. badge's (the form hangs from that line, with more room
    // between its parts), and on every screen it slides out of the No. badge into its own place as the veil fades in,
    // and back into it as the veil fades away, the way the button slides between its two spots.
    var lb = veil.querySelector('.lock-badge'), form = veil.querySelector('.lock-form');
    var nb = (card && card.querySelector(':scope > .badge-link')) || document.querySelector('body > .badge-link.badge-floating');
    if (lb && form && nb){
      var vr2 = veil.getBoundingClientRect(), nr = nb.getBoundingClientRect();
      // The form hangs from a fixed line: on desktop the No. badge's top; on phones two nav buttons down the veil.
      var uP = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 30;
      veil.classList.add('is-aligned');
      var hang = phoneQ.matches ? 2 * uP : Math.max(0, nr.top - vr2.top);
      form.style.marginTop = hang + 'px';
      // The text block (title, note, password row) sits exactly midway between the lock badge and Back to home, and each
      // dashed rule sits midway in the gap on its side.
      var r1 = form.querySelector('.lock-rule:not(.lock-rule-end)'), r2 = form.querySelector('.lock-rule-end');
      var tt = form.querySelector('.lock-title'), row = form.querySelector('.lock-row'), bk = veil.querySelector('.lock-back');
      if (r1 && r2 && tt && row && bk){
        var blockH = (row.getBoundingClientRect().bottom - tt.getBoundingClientRect().top);
        var backTop = bk.getBoundingClientRect().top - vr2.top, badgeBottom = hang + lb.offsetHeight;
        var gapV = (backTop - badgeBottom - blockH) / 2, rh = r1.getBoundingClientRect().height || 6;
        var m = Math.max(6, (gapV - rh) / 2);
        [r1, tt, r2].forEach(function(el){ el.style.setProperty('margin-top', m + 'px', 'important'); });
        var er = form.querySelector('.lock-error');
        if (er){
          er.style.top = (row.offsetTop + row.offsetHeight) + 'px';   // just under the row
          // where the gap is tight, a "wrong password" message would run into the rule below it: the rule steps aside
          var clash = er.textContent.trim() && er.getBoundingClientRect().bottom > r2.getBoundingClientRect().top - 4;
          r2.style.opacity = clash ? '0' : ''; r2.style.transition = 'opacity 0.2s ease';
        }
      }
      var lx = 0, ly = 0, el = lb;   // its own place within the veil (offsets ignore the slide)
      while (el && el !== veil){ lx += el.offsetLeft; ly += el.offsetTop; el = el.offsetParent; }
      if (el !== veil){ var cr0 = lb.getBoundingClientRect(); lx = cr0.left - vr2.left; ly = cr0.top - vr2.top; }
      var out = veil.classList.contains('is-arriving') || veil.classList.contains('is-open');
      var tr = out ? (nr.left - vr2.left - lx) + 'px ' + (nr.top - vr2.top - ly) + 'px' : '0px 0px';
      if (!lb.hasAttribute('data-placed')){   // the first time, it starts on the No. badge without sliding there
        lb.style.transition = 'none'; lb.style.translate = (nr.left - vr2.left - lx) + 'px ' + (nr.top - vr2.top - ly) + 'px';
        void lb.offsetWidth; lb.style.removeProperty('transition'); lb.setAttribute('data-placed', '');
      }
      lb.style.translate = tr;
    }
    requestAnimationFrame(tick);
  })();
})();
