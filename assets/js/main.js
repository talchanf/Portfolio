// =========================================================
// Chantal Furnon, Portfolio, script partagé
// =========================================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---- menu mobile ---- */
  const toggle = document.querySelector('.nav-toggle');
  const sommaire = document.querySelector('.sommaire');
  if (toggle && sommaire) {
    toggle.addEventListener('click', () => {
      sommaire.classList.toggle('open');
      toggle.setAttribute('aria-expanded', sommaire.classList.contains('open'));
    });
    sommaire.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => sommaire.classList.remove('open'))
    );
  }

  /* ---- placeholders d'images manquantes ----
     Toute balise <img data-fallback-label="nom-fichier.jpg"> qui ne charge pas
     (car tu n'as pas encore ajouté le fichier) devient un joli encart
     indiquant quel fichier déposer, avec le même style que le reste du site. */
  document.querySelectorAll('img[data-fallback-label]').forEach(img => {
    const showPlaceholder = () => {
      if (img.dataset.placeholderApplied) return;
      img.dataset.placeholderApplied = '1';
      const div = document.createElement('div');
      div.className = 'img-placeholder ' + (img.getAttribute('data-placeholder-class') || '');
      div.innerHTML = `<span>${img.dataset.fallbackLabel}</span>`;
      img.replaceWith(div);
    };
    if (img.complete && img.naturalWidth === 0) showPlaceholder();
    img.addEventListener('error', showPlaceholder);
  });

  /* ---- fonds flous (posters ciné / anime) : on pousse l'URL de la cover
     en style inline sur .bg-blur pour que le flou reprenne la même image ---- */
  document.querySelectorAll('.hover-card').forEach(card => {
    const img = card.querySelector('.cover img');
    const bg = card.querySelector('.bg-blur');
    if (img && bg) {
      const apply = () => { if (img.naturalWidth) bg.style.backgroundImage = `url(${img.src})`; };
      if (img.complete) apply(); else img.addEventListener('load', apply);
    }
  });

  /* ---- cartes musique : lecture au survol ---- */
  document.querySelectorAll('.music-card').forEach(card => {
    const audio = card.querySelector('audio');
    if (!audio) return;

    const play = () => {
      document.querySelectorAll('.music-card.playing').forEach(other => {
        if (other !== card) {
          other.classList.remove('playing');
          const a = other.querySelector('audio');
          if (a) a.pause();
        }
      });
      audio.currentTime = 0;
      audio.play().catch(() => {}); // le fichier audio n'existe pas encore : on ignore
      card.classList.add('playing');
    };
    const stop = () => {
      audio.pause();
      card.classList.remove('playing');
    };

    card.addEventListener('mouseenter', play);
    card.addEventListener('mouseleave', stop);
    card.addEventListener('focus', play);
    card.addEventListener('blur', stop);
    card.addEventListener('click', () => {
      card.classList.contains('playing') ? stop() : play();
    });
  });

  /* ---- diplômes et certificats : un clic force le téléchargement ----
     On récupère le fichier puis on le télécharge via un lien temporaire, ce qui
     fonctionne même quand Chrome ignorerait l'attribut download et ouvrirait l'image. */
  document.querySelectorAll('a.cert-card[download]').forEach(link => {
    link.addEventListener('click', async (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      const filename = href.split('/').pop();
      try {
        const response = await fetch(href);
        if (!response.ok) throw new Error('fichier introuvable');
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const tmp = document.createElement('a');
        tmp.href = url;
        tmp.download = filename;
        document.body.appendChild(tmp);
        tmp.click();
        tmp.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      } catch (err) {
        // repli : comportement normal du navigateur
        const tmp = document.createElement('a');
        tmp.href = href;
        tmp.download = filename;
        document.body.appendChild(tmp);
        tmp.click();
        tmp.remove();
      }
    });
  });

  /* ---- cartes musique : titre/artiste qui défile au survol si le texte dépasse ---- */
  const setupMarquee = () => {
    document.querySelectorAll('.music-card .track, .music-card .artist').forEach(el => {
      const span = el.querySelector('span');
      if (!span) return;
      const overflow = span.scrollWidth - el.clientWidth;
      if (overflow > 2) {
        el.classList.add('overflowing');
        el.style.setProperty('--marquee-distance', overflow + 'px');
      } else {
        el.classList.remove('overflowing');
        el.style.removeProperty('--marquee-distance');
      }
    });
  };
  setupMarquee();
  window.addEventListener('resize', setupMarquee);
  window.addEventListener('load', setupMarquee); // recalcule une fois la police web chargée

  /* ---- champ d'étoiles discret (canvas, très léger) ---- */
  const canvas = document.getElementById('starfield');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.floor((canvas.width * canvas.height) / 9000);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.3 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.005,
      }));
    }

    function draw(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        const twinkle = reduceMotion ? 0.6 : 0.5 + 0.5 * Math.sin(s.phase + t * s.speed);
        ctx.globalAlpha = 0.15 + twinkle * 0.5;
        ctx.fillStyle = '#F4F6FB';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
    if (reduceMotion) draw(0);
  }
});
