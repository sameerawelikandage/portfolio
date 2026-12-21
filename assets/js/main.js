/* ==========================================================================
   WSL // Portfolio — main.js
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------- loader ---------------- */
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => { loader.classList.add('hide'); document.body.classList.add('ready'); }, 500);
  });

  /* ---------------- theme toggle (dark / light) ---------------- */
  const root = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const savedTheme = sessionStorage.getItem('wsl-theme');
  if (savedTheme) {
    root.setAttribute('data-theme', savedTheme);
    themeIcon.className = savedTheme === 'light' ? 'fa-solid fa-sun text-sm' : 'fa-solid fa-moon text-sm';
  }
  themeToggle?.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', current === 'dark' ? '' : 'light');
    if (current === 'dark') root.removeAttribute('data-theme');
    themeIcon.className = current === 'light' ? 'fa-solid fa-sun text-sm' : 'fa-solid fa-moon text-sm';
    sessionStorage.setItem('wsl-theme', current);
  });

  /* ---------------- mobile menu ---------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  menuToggle?.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    mobileMenu.classList.toggle('flex');
  });
  mobileMenu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.add('hidden');
    mobileMenu.classList.remove('flex');
  }));

  /* ---------------- navbar scroll state + active link + progress bar ---------------- */
  const navbar = document.getElementById('navbar');
  const progress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = [...document.querySelectorAll('section[id]')];

  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 30);
    backToTop.classList.toggle('show', y > 500);

    const docH = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = docH > 0 ? `${(y / docH) * 100}%` : '0%';

    let currentId = sections[0]?.id;
    for (const sec of sections) {
      if (y >= sec.offsetTop - 140) currentId = sec.id;
    }
    navLinks.forEach(l => {
      const ids = (l.dataset.sections || l.getAttribute('href').slice(1)).split(' ');
      l.classList.toggle('active', ids.includes(currentId));
    });
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------------- hero: live network background + Colombo clock ---------------- */
  (function () {
    const clock = document.getElementById('hero-clock');
    if (clock && window.Intl) {
      const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Colombo' });
      const tick = () => { clock.textContent = fmt.format(new Date()); };
      tick(); setInterval(tick, 15000);
    }

    const canvas = document.getElementById('hero-net');
    const hero = document.getElementById('home');
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const LINK = 150;
    let w = 0, h = 0, nodes = [], pulses = [], raf = 0, visible = true, lastPulse = 0, rgb = '58,217,195';
    const mouse = { x: -9999, y: -9999 };

    function readColor() {
      const c = getComputedStyle(document.documentElement).getPropertyValue('--signal').trim();
      const m = /^#([0-9a-f]{6})$/i.exec(c);
      if (m) { const n = parseInt(m[1], 16); rgb = ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }
    }
    function resize() {
      const r = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(26, Math.min(90, Math.round((w * h) / 15000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24, vy: (Math.random() - 0.5) * 0.24,
        r: Math.random() * 1.3 + 0.8
      }));
      pulses = [];
      if (reduce.matches) draw(0);
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        if (dt) {
          n.x += n.vx * dt; n.y += n.vy * dt;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
          if (d < LINK) {
            ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - d / LINK) * 0.32).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 190) {
          ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - md / 190) * 0.5).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(' + rgb + ',0.12)';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 3.2, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(' + rgb + ',0.85)';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.2832); ctx.fill();
      }
      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k]; p.t += (dt * 16.67) / 900;
        if (p.t >= 1) { pulses.splice(k, 1); continue; }
        const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = 'rgba(' + rgb + ',0.25)'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.2832); ctx.fill();
      }
    }
    function spawnPulse(now) {
      if (now - lastPulse < 650 || pulses.length > 6) return;
      lastPulse = now;
      const a = nodes[(Math.random() * nodes.length) | 0];
      const near = nodes.filter(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < LINK);
      if (near.length) pulses.push({ a, b: near[(Math.random() * near.length) | 0], t: 0 });
    }
    let prev = 0;
    function loop(now) {
      raf = 0;
      if (!visible || reduce.matches || document.hidden) return;
      const dt = Math.min(now - (prev || now), 50) / 16.67;
      prev = now;
      spawnPulse(now);
      draw(dt);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && visible && !reduce.matches && !document.hidden) { prev = 0; raf = requestAnimationFrame(loop); } }

    readColor(); resize(); start();
    let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(resize, 150); }).observe(hero);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(hero);
    document.addEventListener('visibilitychange', start);
    reduce.addEventListener('change', () => { reduce.matches ? draw(0) : start(); });
    new MutationObserver(readColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    hero.addEventListener('mousemove', (e) => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
  })();

  /* ---------------- typed.js rotating titles ---------------- */
  if (window.Typed) {
    new Typed('#typed', {
      strings: ['IT Infrastructure Engineer', 'Network Administrator', 'System Administrator', 'Cybersecurity Enthusiast'],
      typeSpeed: 55,
      backSpeed: 30,
      backDelay: 1400,
      loop: true,
      showCursor: false,
      smartBackspace: true
    });
  }

  /* ---------------- animated counters ---------------- */
  const counters = document.querySelectorAll('[data-count]');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(p * target).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(step);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  /* ---------------- skill percentage fill bars ---------------- */
  const skillRows = document.querySelectorAll('.skill-row');
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const pct = parseInt(entry.target.dataset.percent, 10) || 0;
        const fill = entry.target.querySelector('.skill-fill');
        requestAnimationFrame(() => { if (fill) fill.style.width = pct + '%'; });
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  skillRows.forEach(r => skillObserver.observe(r));

  /* ---------------- certification filter ---------------- */
  const certFilters = document.querySelectorAll('#cert-filters .filter-pill');
  const certCards = document.querySelectorAll('#cert-grid .cert-card');
  certFilters.forEach(pill => {
    pill.addEventListener('click', () => {
      certFilters.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      const seeMore = document.getElementById('cert-see-more');
      certCards.forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        // when a category is picked, show every match (even ones behind "See more")
        card.style.display = match ? (filter === 'all' ? '' : 'flex') : 'none';
      });
      if (seeMore && certCards.length > 9) seeMore.style.display = filter === 'all' ? '' : 'none';
    });
  });

  /* ---------------- gallery filter ---------------- */
  const galFilters = document.querySelectorAll('#gallery-filters .filter-pill');
  const galItems = document.querySelectorAll('#gallery-grid .gallery-item');
  galFilters.forEach(pill => {
    pill.addEventListener('click', () => {
      galFilters.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      galItems.forEach(item => {
        const match = filter === 'all' || item.dataset.cat === filter;
        item.style.display = match ? '' : 'none';
      });
    });
  });

  /* ---------------- project detail modal ---------------- */
  const PROJECTS = {
    p1: {
      icon: 'fa-video',
      title: 'Data Network, CCTV & PABX System',
      client: 'Engineers Office, Mathugama',
      image: 'assets/images/cctv/zonal-3.jpg',
      status: 'Completed',
      description: 'Full-scope data network deployment integrated with a CCTV surveillance system and PABX telephony for a government engineers office.',
      challenge: 'Aging cable infrastructure and no centralised surveillance or internal calling system across the office.',
      solution: 'Designed and installed a structured LAN, mounted a CCTV network with centralised recording, and deployed a PABX system for internal extensions.',
      outcome: 'Unified network, surveillance, and telephony under one maintainable system with documented configurations.',
      tech: ['LAN/WLAN', 'CCTV', 'PABX'],
      map: 'assets/documents/projects/p1-site-map.pdf',
      handover: 'assets/documents/projects/p1-handover-document.pdf'
    },
    p2: {
      icon: 'fa-video',
      title: 'Multi-Site CCTV Installation',
      client: 'Craft Lanka — 10 Shops & Stores',
      image: 'assets/images/cctv/zonal-1.jpg',
      status: 'Completed',
      description: 'Coordinated CCTV rollout across 10 retail locations, standardising camera placement, cabling and remote monitoring access.',
      challenge: 'Ten separate retail sites with no consistent camera coverage, cabling standard, or way to monitor them remotely from one place.',
      solution: 'Standardised a camera placement plan and cabling method per store, then configured centralised remote monitoring access for management.',
      outcome: 'Consistent CCTV coverage across all 10 stores, monitored remotely, with a repeatable rollout template for future sites.',
      tech: ['Multi-site', 'CCTV', 'Remote Monitoring'],
      map: 'assets/documents/projects/p2-site-map.pdf',
      handover: 'assets/documents/projects/p2-handover-document.pdf'
    },
    p3: {
      icon: 'fa-network-wired',
      title: 'Data Network & PABX Integration',
      client: 'Department of Revenue, Kalutara',
      image: 'https://picsum.photos/seed/wslproj3/800/500',
      status: 'Completed',
      description: 'Integrated structured data cabling with a unified PABX telephony system for a government revenue office.',
      challenge: 'Disconnected data cabling and telephony with no unified extension system across departments.',
      solution: 'Rolled out structured data cabling alongside a unified PABX system, mapping extensions to each department.',
      outcome: 'A single maintainable network and phone system, with documented extension mapping for staff handover.',
      tech: ['Structured Cabling', 'PABX'],
      map: 'assets/documents/projects/p3-site-map.pdf',
      handover: 'assets/documents/projects/p3-handover-document.pdf'
    },
    p4: {
      icon: 'fa-phone-volume',
      title: 'PABX System Deployment',
      client: 'COOP Head Office (Colombo) & Waste Management Authority, Karadiyana',
      image: 'https://picsum.photos/seed/wslproj4/800/500',
      status: 'Completed',
      description: 'Deployed enterprise PABX telephony systems across two organisations, covering configuration, extension mapping and staff handover.',
      challenge: 'Two separate organisations needed reliable internal telephony with minimal disruption to daily operations during rollout.',
      solution: 'Configured and deployed enterprise PABX hardware at both sites, mapped extensions per department, and trained staff on handover.',
      outcome: 'Both organisations running on a stable internal telephony system with documented extensions and a smooth staff handover.',
      tech: ['PABX', 'Telephony'],
      map: 'assets/documents/projects/p4-site-map.pdf',
      handover: 'assets/documents/projects/p4-handover-document.pdf'
    },
    p5: {
      icon: 'fa-database',
      title: 'Data Storage & Backup System',
      client: 'Information Technology Resources Development Authority — W.P',
      image: 'https://picsum.photos/seed/wslproj5/800/500',
      status: 'Completed',
      description: 'Implemented a structured data storage and backup system to safeguard operational data across the authority\'s IT infrastructure.',
      challenge: 'No centralised backup strategy, leaving critical operational data exposed to loss from hardware failure or human error.',
      solution: 'Set up structured data storage with a scheduled backup and disaster recovery routine, plus documentation for ongoing operation.',
      outcome: 'Reliable, documented backup coverage for critical systems, reducing data-loss risk and giving a repeatable recovery process.',
      tech: ['Data Storage', 'Backup & DR'],
      map: 'assets/documents/projects/p5-site-map.pdf',
      handover: 'assets/documents/projects/p5-handover-document.pdf'
    },
    p6: {
      icon: 'fa-wifi',
      title: 'Multi-Institution LAN/WLAN Rollout',
      client: 'Information Technology Resources Development Authority — Multiple Government Sites',
      image: 'https://picsum.photos/seed/wslproj6/800/500',
      status: 'Completed',
      description: 'Planned, designed and maintained LAN/WLAN networks across multiple government institutions under ITRDA.',
      challenge: 'Several separate government sites each needed reliable, consistently configured wired and wireless network coverage.',
      solution: 'Standardised a LAN/WLAN design and rollout process, deploying and documenting it across each site for consistent performance.',
      outcome: 'Multiple government sites running on a consistent, documented network standard, easier to maintain and support long-term.',
      tech: ['LAN/WLAN', 'Multi-Site'],
      map: 'assets/documents/projects/p6-site-map.pdf',
      handover: 'assets/documents/projects/p6-handover-document.pdf'
    },
    p7: {
      icon: 'fa-server',
      title: 'Data Center',
      client: 'Western Province Building',
      status: 'Completed',
      description: 'Data center implementation for the Western Province Building.',
      tech: ['Data Center'],
      gallery: false
    },
    p8: {
      icon: 'fa-tower-cell',
      title: 'MSAN & Telecommunication System',
      client: 'Western Province Building',
      status: 'Completed',
      description: 'MSAN and telecommunication system implementation for the Western Province Building.',
      tech: ['MSAN', 'Telecommunication'],
      gallery: false
    },
    p9: {
      icon: 'fa-shield-halved',
      title: 'System Administration & Firewall',
      client: 'Western Province Building',
      status: 'Completed',
      description: 'System administration and firewall implementation for the Western Province Building.',
      tech: ['System Administration', 'Firewall'],
      gallery: false
    },
    p10: {
      icon: 'fa-sitemap',
      title: 'LAN Implementation',
      client: 'Zonal Education Office, Gampaha',
      status: 'Completed',
      description: 'Local area network (LAN) implementation for the Zonal Education Office, Gampaha.',
      tech: ['LAN'],
      gallery: false
    }
  };

  window.openProject = function (id) {
    const p = PROJECTS[id];
    if (!p) return;
    const pmImg = document.getElementById('pm-image');
    const pmBanner = document.getElementById('pm-banner');
    pmBanner.querySelector('i').className = 'fa-solid ' + (p.icon || 'fa-diagram-project');
    const showBanner = () => { pmImg.style.display = 'none'; pmBanner.style.display = 'flex'; };
    pmImg.onerror = showBanner;
    if (p.image && !/picsum\.photos/.test(p.image)) {
      pmBanner.style.display = 'none'; pmImg.style.display = '';
      pmImg.src = p.image; pmImg.alt = p.title;
    } else { showBanner(); }
    document.getElementById('pm-status').textContent = p.status;
    document.getElementById('pm-title').textContent = p.title;
    document.getElementById('pm-client').textContent = p.client;
    const setField = (elId, val) => {
      const el = document.getElementById(elId);
      el.textContent = val || '';
      el.parentElement.style.display = val ? '' : 'none';   // hide sections that have no content
    };
    setField('pm-desc', p.description);
    setField('pm-challenge', p.challenge);
    setField('pm-solution', p.solution);
    setField('pm-outcome', p.outcome);
    const techWrap = document.getElementById('pm-tech');
    techWrap.innerHTML = '';
    p.tech.forEach(t => {
      const span = document.createElement('span');
      span.className = 'font-mono text-[.65rem] px-2 py-1 rounded';
      span.style.background = 'var(--panel-2)';
      span.style.color = 'var(--text-muted)';
      span.textContent = t;
      techWrap.appendChild(span);
    });
    const gBtn = document.getElementById('pm-gallery-btn');
    const mBtn = document.getElementById('pm-map-btn');
    const hBtn = document.getElementById('pm-handover-btn');
    gBtn.onclick = () => window.openProjectGallery(id);
    if (p.map) mBtn.href = p.map;
    if (p.handover) hBtn.href = p.handover;
    gBtn.style.display = p.gallery === false ? 'none' : '';
    mBtn.style.display = p.map ? '' : 'none';
    hBtn.style.display = p.handover ? '' : 'none';
    const anyAction = p.gallery !== false || p.map || p.handover;
    gBtn.parentElement.style.display = anyAction ? '' : 'none';
    const hl = document.querySelector('#project-modal .hairline');
    if (hl) hl.style.display = anyAction ? '' : 'none';
    const modal = document.getElementById('project-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  window.closeProject = function () {
    const modal = document.getElementById('project-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { window.closeProject(); window.closeProjectGallery(); window.closePhotoLightbox(); window.closeCertLightbox(); }
  });

  /* ---------------- project photo gallery (tile + raw lightbox) — reached only via a project's Gallery button ---------------- */
  window.openProjectGallery = function (id) {
    const p = PROJECTS[id];
    if (!p) return;
    const imgs = [...document.querySelectorAll(`.gallery-item[data-project="${id}"] img`)];
    const grid = document.getElementById('glb-grid');
    const rawView = document.getElementById('glb-raw');
    const gridView = document.getElementById('glb-grid');
    grid.innerHTML = '';
    imgs.forEach(img => {
      const tile = document.createElement('div');
      tile.className = 'glb-tile';
      tile.innerHTML = `<img src="${img.src}" alt="${img.alt}" loading="lazy">`;
      tile.addEventListener('click', () => {
        document.getElementById('glb-raw-img').src = img.src;
        document.getElementById('glb-raw-img').alt = img.alt;
        rawView.classList.remove('hidden');
        gridView.classList.add('hidden');
      });
      grid.appendChild(tile);
    });
    document.getElementById('glb-title').textContent = p.title + ' — Site Photos';
    rawView.classList.add('hidden');
    gridView.classList.remove('hidden');

    const modal = document.getElementById('gallery-lightbox');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  window.closeProjectGallery = function () {
    const modal = document.getElementById('gallery-lightbox');
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  };

  window.glbBackToGrid = function () {
    document.getElementById('glb-raw').classList.add('hidden');
    document.getElementById('glb-grid').classList.remove('hidden');
  };

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });

  /* ---------------- single photo lightbox (Photo Gallery section) ---------------- */
  window.openPhotoLightbox = function (src, alt) {
    document.getElementById('pl-img').src = src;
    document.getElementById('pl-img').alt = alt || '';
    const modal = document.getElementById('photo-lightbox');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  window.closePhotoLightbox = function () {
    const modal = document.getElementById('photo-lightbox');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  };

  /* every Photo Gallery thumbnail just enlarges itself — project cards have their own dedicated gallery */
  document.querySelectorAll('#gallery-grid .gallery-item').forEach(item => {
    const img = item.querySelector('img');
    if (!img) return;
    item.addEventListener('click', () => window.openPhotoLightbox(img.src, img.alt));
    if (item.dataset.project) {
      const mark = item.querySelector('.gallery-project-mark');
      if (mark) {
        mark.addEventListener('click', (e) => {
          e.stopPropagation();
          window.openProject(item.dataset.project);
        });
      }
    }
  });

  /* ---------------- skills "see more" toggle ---------------- */
  const skillsHidden = document.querySelectorAll('#skills-grid-wrap .skills-hidden');
  const skillsSeeMoreBtn = document.getElementById('skills-see-more');
  if (skillsHidden.length && skillsSeeMoreBtn) {
    let skillsExpanded = false;
    skillsSeeMoreBtn.addEventListener('click', () => {
      skillsExpanded = !skillsExpanded;
      skillsHidden.forEach(el => {
        el.classList.toggle('skills-hidden', !skillsExpanded);
        if (skillsExpanded) {
          el.querySelectorAll('.skill-row').forEach(r => skillObserver.observe(r));
        }
      });
      skillsSeeMoreBtn.innerHTML = skillsExpanded
        ? '<i class="fa-solid fa-chevron-up"></i> Show less'
        : '<i class="fa-solid fa-chevron-down"></i> See more';
    });
  }

  /* ---------------- services "see more" toggle ---------------- */
  const svcHidden = document.querySelectorAll('#services-grid .svc-hidden');
  const svcSeeMoreBtn = document.getElementById('services-see-more');
  if (svcHidden.length && svcSeeMoreBtn) {
    let svcExpanded = false;
    svcSeeMoreBtn.addEventListener('click', () => {
      svcExpanded = !svcExpanded;
      svcHidden.forEach(el => el.classList.toggle('svc-hidden', !svcExpanded));
      svcSeeMoreBtn.innerHTML = svcExpanded
        ? '<i class="fa-solid fa-chevron-up"></i> Show less'
        : '<i class="fa-solid fa-chevron-down"></i> See more';
    });
  }

  /* ---------------- certificate viewer popup (Certifications + Professional Training) ---------------- */
  window.closeCertLightbox = function () {
    const modal = document.getElementById('cert-lightbox');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  };

  let certPages = [], certLabels = [], certIdx = 0, certTitle = '';
  function showCertPage() {
    const src = certPages[certIdx];
    const img = document.getElementById('cl-img');
    const msg = document.getElementById('cl-msg');
    img.style.visibility = 'hidden';
    if (msg) msg.textContent = 'Loading…';
    img.onload = () => { img.style.visibility = 'visible'; if (msg) msg.textContent = ''; };
    img.onerror = () => { if (msg) msg.textContent = 'Could not load this file. Try “Open original in new tab” below.'; };
    img.src = src;
    img.alt = certTitle;
    document.getElementById('cl-open-new').href = src;
    const nav = document.getElementById('cl-nav');
    if (nav) {
      const multi = certPages.length > 1;
      nav.classList.toggle('hidden', !multi);
      nav.classList.toggle('flex', multi);
      document.getElementById('cl-count').textContent = (certIdx + 1) + ' / ' + certPages.length + (certLabels[certIdx] ? ' · ' + certLabels[certIdx] : '');
    }
  }
  window.stepCert = function (d) {
    certIdx = (certIdx + d + certPages.length) % certPages.length;
    showCertPage();
  };
  document.addEventListener('keydown', (e) => {
    const m = document.getElementById('cert-lightbox');
    if (m && m.classList.contains('flex') && certPages.length > 1) {
      if (e.key === 'ArrowRight') window.stepCert(1);
      if (e.key === 'ArrowLeft') window.stepCert(-1);
    }
  });

  document.querySelectorAll('.cert-verify').forEach(link => {
    if (link.id === 'cl-open-new') return; // fallback link inside the popup itself — leave it as a real link
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      const card = link.closest('.cert-card, .panel');
      const titleEl = card ? card.querySelector('h3') : null;
      const title = link.dataset.title || (titleEl ? titleEl.textContent.trim() : 'Certificate');
      document.getElementById('cl-title').textContent = title;
      certTitle = title;
      certPages = link.dataset.pages ? link.dataset.pages.split('|') : [href];
      certLabels = link.dataset.labels ? link.dataset.labels.split('|') : [];
      certIdx = 0;
      showCertPage();
      const modal = document.getElementById('cert-lightbox');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
    });
  });

  /* ---------------- certifications "see more" toggle ---------------- */
  const certCardsAll = document.querySelectorAll('#cert-grid .cert-card');
  const CERT_VISIBLE_COUNT = 9;
  const certSeeMoreBtn = document.getElementById('cert-see-more');
  if (certCardsAll.length > CERT_VISIBLE_COUNT && certSeeMoreBtn) {
    certCardsAll.forEach((card, i) => { if (i >= CERT_VISIBLE_COUNT) card.classList.add('cert-hidden'); });
    let expanded = false;
    certSeeMoreBtn.addEventListener('click', () => {
      expanded = !expanded;
      certCardsAll.forEach((card, i) => {
        if (i >= CERT_VISIBLE_COUNT) card.classList.toggle('cert-hidden', !expanded);
      });
      certSeeMoreBtn.innerHTML = expanded
        ? '<i class="fa-solid fa-chevron-up"></i> Show less'
        : '<i class="fa-solid fa-chevron-down"></i> See more';
    });
  } else if (certSeeMoreBtn) {
    certSeeMoreBtn.style.display = 'none';
  }

  /* ---------------- contact form (static site — no backend) ---------------- */
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const subject = encodeURIComponent(`Portfolio enquiry: ${data.get('subject')}`);
    const body = encodeURIComponent(
      `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`
    );
    window.location.href = `mailto:wslakmal@gmail.com?subject=${subject}&body=${body}`;
    status.textContent = '✓ Opening your email client…';
    status.classList.remove('hidden');
    status.style.color = 'var(--signal)';
  });

  /* ---------------- footer year ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
