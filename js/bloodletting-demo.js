/* Bloodletting velocity demo (scoped to #bl-demo) */
(function () {
  'use strict';

  function initBloodlettingDemo() {
    var root = document.getElementById('bl-demo');
    if (!root) return;

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var velocityEl = root.querySelector('#velocity-counter');
    var replayBtn = root.querySelector('#replay-incision');
    var velocityRaf = 0;

    function formatInt(n) {
      return Math.round(n).toLocaleString('en-US');
    }

    function animateVelocity() {
      if (!velocityEl) return;
      var target = Number(velocityEl.getAttribute('data-target') || 2125);
      if (velocityRaf) window.cancelAnimationFrame(velocityRaf);
      if (prefersReduced) {
        velocityEl.textContent = formatInt(target);
        return;
      }
      var startTime = performance.now();
      var duration = 950;
      function tick(now) {
        var t = Math.min(1, (now - startTime) / duration);
        var eased = 1 - Math.pow(1 - t, 3);
        velocityEl.textContent = formatInt(target * eased);
        if (t < 1) {
          velocityRaf = window.requestAnimationFrame(tick);
        } else {
          velocityEl.textContent = formatInt(target);
          velocityRaf = 0;
        }
      }
      velocityRaf = window.requestAnimationFrame(tick);
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', animateVelocity);
    }

    if (!velocityEl) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      velocityEl.textContent = formatInt(Number(velocityEl.getAttribute('data-target') || 2125));
      return;
    }

    var played = false;
    var velObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !played) {
          played = true;
          animateVelocity();
          velObs.disconnect();
        }
      });
    }, { threshold: 0.25 });
    velObs.observe(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBloodlettingDemo);
  } else {
    initBloodlettingDemo();
  }
})();
