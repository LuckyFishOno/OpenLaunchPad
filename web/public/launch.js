/* OpenLaunchPad website: launcher assembly and the clip deck.
   Without JS the page shows a screenshot and plain video players instead. */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value, minimum = 0, maximum = 1) => Math.min(maximum, Math.max(minimum, value));
  const lerp = (start, end, progress) => start + (end - start) * progress;
  const easeOut = (progress) => 1 - (1 - progress) ** 3;
  const smooth = (progress) => progress * progress * (3 - 2 * progress);
  const createElement = (tag, className, attributes = {}) => {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  };
  const random = (index, seed) => {
    const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const hasFloatingSpace = (positions, x, y, radius) => positions.every(
    (point) => Math.hypot(point.x - x, point.y - y) > point.radius + radius + 14,
  );

  // Icons beside the headline fly into the grid as you scroll.
  function initializeLauncher(root) {
    const isChinese = document.documentElement.lang.startsWith('zh');
    // Made-up sample apps: names, two gradient colors, glyph path, and optional dark ink.
    const appDefinitions = [
      ['Canvas', '畫布', '#ff8a5c', '#f0417a', 'M4 20l1-4L16 5l3 3L8 19zM13 8l3 3'],
      ['Orbit', '軌道', '#6d7bff', '#3a2fd0', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M3.5 16.5c1.6 2.2 6.800 1 11.500-2.200s7-7.400 5.500-9.300'],
      ['Tempo', '節拍', '#ff5d8f', '#c4267e', 'M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0'],
      ['Harbor', '港灣', '#36c5f0', '#1779d4', 'M12 7v14M12 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 11h8M4 14c0 4 4 7 8 7s8-3 8-7'],
      ['Ledger', '帳本', '#4fd18b', '#14935a', 'M6 4h12v16H6zM9 8h6M9 12h6M9 16h3'],
      ['Relay', '接力', '#5ac8fa', '#2d6df6', 'M4 12l16-7-6 15-3-6z'],
      ['Compass', '羅盤', '#f7f8fb', '#c6ccda', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15.500 8.500l-2 5-5 2 2-5z', 1],
      ['Quill', '羽筆', '#ffd257', '#f39a1e', 'M5 20c0-8 5-14 14-15-1 8-5 12-11 12M5 20l7-8'],
      ['Prism', '稜鏡', '#a78bfa', '#6d3be0', 'M12 4l9 16H3zM12 4v16'],
      ['Beacon', '燈塔', '#ff6b57', '#d92f3d', 'M10 10h4l1 11H9zM10 10V6h4v4M3 6l4 1M17 7l4-1'],
      ['Ember', '餘燼', '#ffb14a', '#ee5a24', 'M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3 2-4 .500 2 1.500 2.500 2 2.500 0-3-1-5 1-9'],
      ['Fern', '蕨葉', '#7ddc6f', '#2b9a48', 'M6 20C6 10 11 5 19 4c0 9-4 13-11 13M6 20l8-9'],
      ['Echo', '迴聲', '#38e0cf', '#0f94a3', 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4'],
      ['Kite', '風箏', '#ff9ecb', '#e34fa0', 'M13 3l7 7-9 8-4-4zM13 3l-2 15M7 14l-4 7'],
      ['Lumen', '流明', '#fff3c4', '#ffc93d', 'M12 3v2M4 11H2M22 11h-2M6 5L5 4M18 5l1-1M9 17h6M10 20h4M12 7a5 5 0 0 0-3 9h6a5 5 0 0 0-3-9', 1],
      ['Mosaic', '拼貼', '#61a8ff', '#2451c9', 'M4 4h7v10H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 16h7v4H4z'],
      ['Nova', '新星', '#8d6bff', '#e0479e', 'M12 3l2.500 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z'],
      ['Pulse', '脈動', '#ff7a7a', '#d81e4a', 'M3 12h4l2.500-6 4 12 2.500-6h5'],
      ['Ripple', '漣漪', '#4bd6ff', '#0f86d6', 'M3 9c3-3 6 3 9 0s6 3 9 0M3 15c3-3 6 3 9 0s6 3 9 0'],
      ['Sprout', '新芽', '#b5e655', '#5ba324', 'M12 21v-9M12 12c0-4-3-6-8-6 0 4 3 6 8 6M12 14c0-4 3-6 8-6 0 4-3 6-8 6'],
      ['Trail', '步道', '#66d19e', '#1c7f86', 'M3 19l6-11 4 7 3-4 5 8z'],
      ['Vault', '金庫', '#7a8499', '#39415a', 'M4 5h16v14H4zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M7 19v2M17 19v2'],
      ['Frame', '相框', '#ff8fb1', '#8a4bf0', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01'],
      ['Parcel', '包裹', '#e0b27a', '#a8703a', 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9'],
      ['Dial', '刻度', '#f4f5f8', '#b9c0cf', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 3', 1],
      ['Cloudlet', '小雲', '#8fd0ff', '#4b8df8', 'M7 18a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1A3.500 3.500 0 0 1 17 18z'],
      ['Chess Hour', '棋局', '#5b6072', '#1f2330', 'M8 20h8M9 20c0-5 1-6 1-9H8l4-7 4 7h-2c0 3 1 4 1 9'],
      ['Draft', '草稿', '#ffffff', '#d5dae6', 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', 1],
      ['Shutter', '快門', '#4a5068', '#14161f', 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7'],
      ['Courier', '信差', '#4aa8ff', '#1d5cf0', 'M3 6h18v12H3zM3 7l9 7 9-7'],
      ['Signal', '訊號', '#58e08a', '#12a150', 'M5 19v-4M10 19v-8M15 19V8M20 19V4'],
      ['Puzzle', '謎題', '#c58bff', '#7437d8', 'M4 9h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v3H4z'],
      ['Garden', '庭園', '#ff9f7a', '#35a86b', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 9V4M12 20v-5M9 12H4M20 12h-5'],
      ['Terminal', '終端', '#3a3f52', '#0f1119', 'M5 8l4 4-4 4M12 17h7'],
      ['Gauge', '儀表', '#47cfe0', '#2566c9', 'M4 18a9 9 0 1 1 16 0M12 15l4-6'],
      ['Wrench', '扳手', '#9aa3b8', '#545d75', 'M14 7a4 4 0 0 1 5-3l-2 3 2 2 3-2a4 4 0 0 1-6 4L8 20l-3-3 8.500-8.500'],
      ['Palette', '調色', '#ffd36b', '#f2557a', 'M12 3a9 9 0 1 0 0 18c2 0 1-3 2-4s7 1 7-5-4-9-9-9M8 10h.01M12 7.500h.01M16 10h.01'],
    ];
    const folderDefinitions = appDefinitions.slice(33);
    const items = appDefinitions.slice(0, 33);
    items.splice(19, 0, ['Utilities', '工具', '', '', null]);

    root.querySelector('noscript')?.remove();
    const search = createElement('span', 'lp-search');
    const searchLabel = isChinese ? '搜尋' : 'Search';
    search.innerHTML = `<svg class="icon"><use href="#i-search"/></svg>${searchLabel}`;
    const pad = createElement('span', 'lp-pad');
    const dots = createElement('span', 'lp-dots');
    dots.innerHTML = '<i class="on"></i><i></i>';
    root.append(search, pad, dots);

    const tiles = items.map(([name, chineseName, colorA, colorB, path, darkInk], index) => {
      const node = createElement('span', `lp-app${path ? '' : ' is-folder'}${darkInk ? ' ink' : ''}`);
      const icon = createElement('span', 'lp-ico');
      const label = createElement('span', 'lp-name');
      label.textContent = isChinese ? chineseName : name;
      icon.style.setProperty('--dl', `${-(index * 0.73) % 6}s`);
      if (path) {
        icon.style.setProperty('--a', colorA);
        icon.style.setProperty('--b', colorB);
        icon.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;
      } else {
        icon.innerHTML = folderDefinitions.map(
          (definition) => `<i style="--a:${definition[2]};--b:${definition[3]}"></i>`,
        ).join('');
      }
      node.append(icon, label);
      pad.append(node);
      return { node, label };
    });

    let width = 0;
    let height = 0;
    let columns = 7;
    let capacity = 28;
    let cellWidth = 0;
    let cellHeight = 0;
    let topInset = 0;
    let sideInset = 0;

    function measureLayout() {
      width = root.clientWidth;
      height = root.clientHeight;
      if (width >= 820) {
        columns = 7;
      } else if (width >= 560) {
        columns = 6;
      } else {
        columns = 4;
      }
      const rows = width >= 560 ? 4 : 5;
      capacity = columns * rows;
      topInset = clamp(height * 0.13, 58, 92);
      sideInset = width * 0.035;
      cellWidth = (width - sideInset * 2) / columns;
      cellHeight = (height - topInset - clamp(height * 0.07, 34, 48)) / rows;
      const iconSize = Math.round(Math.min(cellWidth * 0.62, (cellHeight - 22) * 0.8, 78));
      root.style.setProperty('--ico', `${iconSize}px`);
      root.style.setProperty('--cw', `${cellWidth}px`);
      root.style.setProperty('--ch', `${cellHeight}px`);
      tiles.forEach(({ node }, index) => {
        node.style.setProperty('visibility', index < capacity ? '' : 'hidden');
        const wave = ((index % columns) + Math.floor(index / columns)) * 55;
        node.style.setProperty('--wave', `${wave}ms`);
      });
    }

    const cell = (index) => ({
      x: sideInset + (index % columns) * cellWidth,
      y: topInset + Math.floor(index / columns) * cellHeight,
    });
    const hero = document.querySelector('.hero');
    const copy = document.querySelector('.hero-copy');
    let spread = [];
    let startY = 0;
    let endY = 1;

    // Where each icon floats before it joins the grid.
    function measureSpread() {
      const rootBounds = root.getBoundingClientRect();
      const heroBounds = hero.getBoundingClientRect();
      const copyBounds = copy.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const isWide = viewportWidth >= 900;
      const placed = [[], []];
      const originY = rootBounds.top + window.scrollY;
      startY = isWide ? 0 : Math.max(0, originY - window.innerHeight * 0.95);
      endY = Math.max(
        startY + (isWide ? 120 : 80),
        originY - window.innerHeight * (isWide ? 0.34 : 0.4),
      );
      spread = tiles.slice(0, capacity).map((_, index) => {
        const groupIndex = Math.floor(index / 2);
        const depth = 0.45 + random(index, 3) * 0.75;
        if (isWide) {
          // Eight icons on the left and nine on the right; the rest appear in flight.
          const isVisible = groupIndex < 8 + (index % 2);
          const gap = Math.max(76, (viewportWidth - copyBounds.width) / 2 - 24);
          const scale = 0.24 + random(index, 3) ** 1.6 * 0.42;
          const radius = (parseFloat(root.style.getPropertyValue('--ico')) * scale) / 2;
          let x = 0;
          let y = 0;
          for (let attempt = 0; attempt < 40; attempt += 1) {
            x = radius + 8 + (gap - radius * 2 - 16) * random(index, 11 + attempt * 2);
            const verticalProgress = groupIndex % 5 === 3
              ? 0.8 + random(index, 12 + attempt * 2) * 0.2 : random(index, 12 + attempt * 2);
            y = heroBounds.top + radius + 6
              + (heroBounds.height - radius * 2 - 34) * verticalProgress;
            if (!isVisible || hasFloatingSpace(placed[index % 2], x, y, radius)) {
              break;
            }
          }
          if (isVisible) {
            placed[index % 2].push({ x, y, radius });
          }
          const positionX = index % 2 ? viewportWidth - x : x;
          return {
            x: positionX - rootBounds.left - cellWidth / 2,
            y: y - rootBounds.top - cellHeight / 2,
            scale,
            rotation: (random(index, 4) - 0.5) * 80,
            depth: 0.25 + scale,
            opacity: isVisible ? 0.4 + random(index, 5) * 0.45 : 0,
          };
        }
        const grid = cell(index);
        const angle = Math.atan2(
          grid.y + cellHeight / 2 - height / 2,
          grid.x + cellWidth / 2 - width / 2,
        ) + (random(index, 1) - 0.5) * 0.8;
        const distance = Math.max(width, height) * (0.5 + random(index, 2) * 0.5);
        return {
          x: grid.x + Math.cos(angle) * distance,
          y: grid.y + Math.sin(angle) * distance * 0.7,
          scale: 0.3 + depth,
          rotation: (random(index, 4) - 0.5) * 160,
          depth,
          opacity: 0,
        };
      });
    }

    let progress = 1;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let animationFrame = 0;
    const goal = () => (reducedMotion ? 1 : clamp((window.scrollY - startY) / (endY - startY)));

    function render() {
      spread.forEach((position, index) => {
        const grid = cell(index);
        const eased = easeOut(clamp(progress * 1.55 - (index / capacity) * 0.55));
        const remaining = 1 - eased;
        const { node, label } = tiles[index];
        const x = lerp(position.x, grid.x, eased) + mouseX * 34 * position.depth * remaining;
        const y = lerp(position.y, grid.y, eased) + mouseY * 24 * position.depth * remaining;
        const rotation = position.rotation * remaining;
        const scale = lerp(position.scale, 1, eased);
        node.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`
          + ` rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        node.style.opacity = lerp(position.opacity, 1, eased).toFixed(3);
        label.style.opacity = clamp(eased * 3 - 2).toFixed(3);
      });
      root.style.setProperty('--p', progress.toFixed(3));
      root.classList.toggle('ready', progress >= 0.995);
    }

    function frame() {
      animationFrame = 0;
      const target = goal();
      const delta = target - progress;
      const deltaX = targetX - mouseX;
      const deltaY = targetY - mouseY;
      progress = Math.abs(delta) < 0.0015 ? target : progress + delta * 0.16;
      mouseX += deltaX * 0.09;
      mouseY += deltaY * 0.09;
      render();
      if (progress !== target || (progress < 1 && Math.abs(deltaX) + Math.abs(deltaY) > 0.004)) {
        scheduleFrame();
      }
    }

    function scheduleFrame() {
      if (!animationFrame && !reducedMotion) {
        animationFrame = window.requestAnimationFrame(frame);
      }
    }

    function remeasure() {
      measureLayout();
      measureSpread();
      render();
      scheduleFrame();
    }

    new ResizeObserver(remeasure).observe(root);
    new ResizeObserver(remeasure).observe(copy);
    window.addEventListener('scroll', () => {
      if (progress !== goal()) {
        scheduleFrame();
      }
    }, { passive: true });
    if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
      window.addEventListener('pointermove', (event) => {
        targetX = event.clientX / window.innerWidth - 0.5;
        targetY = event.clientY / window.innerHeight - 0.5;
        if (progress < 1) {
          scheduleFrame();
        }
      }, { passive: true });
    }
    measureLayout();
    measureSpread();
    progress = goal();
    render();
  }

  // Clips play in turn; tabs and swipes select clips without holding the page scroll.
  function initializeClipDeck(deck) {
    const slabs = [...deck.querySelectorAll('.slab')];
    const videos = slabs.map((slab) => slab.querySelector('video'));
    const captions = slabs.map((slab) => slab.querySelector('figcaption'));
    const media = slabs.map((slab) => slab.querySelector('.slab-media'));
    const rail = deck.querySelector('.deck-rail');
    const toggle = deck.querySelector('.deck-toggle');
    const count = slabs.length;
    const wrap = (value) => ((value % count) + count) % count;
    // Position runs without wrapping, so the deck cycles; its card is wrap(position).
    let isVisible = false;
    let isPaused = false;
    let position = 0;
    let animationFrame = 0;
    let move = null;
    let target = 0;
    const active = () => wrap(target);
    deck.classList.add('live');
    const tabs = slabs.map((slab, index) => {
      const button = createElement('button', '', { type: 'button' });
      button.textContent = slab.querySelector('h3').textContent;
      button.addEventListener('click', () => {
        const step = wrap(index - active());
        go(step > count / 2 ? step - count : step);
      });
      rail.append(button);
      return button;
    });
    videos.forEach((video, index) => {
      video.removeAttribute('controls');
      video.removeAttribute('loop');
      video.setAttribute('tabindex', '-1');
      video.addEventListener('ended', () => {
        if (index === active() && !isPaused) {
          go(1);
        }
      });
    });

    function setPaused(paused) {
      isPaused = paused;
      toggle.classList.toggle('is-paused', isPaused);
      toggle.setAttribute('aria-label', isPaused ? toggle.dataset.play : toggle.dataset.pause);
      syncPlayback();
    }

    function syncPlayback() {
      videos.forEach((video, index) => {
        if (index !== active() || !isVisible || isPaused) {
          video.pause();
          return;
        }
        video.play().catch((error) => {
          if (error.name === 'NotAllowedError') {
            setPaused(true);
          }
        });
      });
      scheduleFrame();
    }

    function go(step) {
      target += step;
      videos[active()].currentTime = 0;
      tabs.forEach((button, index) => button.setAttribute('aria-current', String(index === active())));
      if (step) {
        move = {
          from: position,
          at: performance.now(),
          ms: 760 + (Math.abs(target - position) - 1) * 160,
        };
      }
      syncPlayback();
    }

    function draw() {
      slabs.forEach((slab, index) => {
        let distance = wrap(index - position);
        if (distance > count - 1) {
          distance -= count;
        }
        slab.style.setProperty('z-index', Math.round((count - distance) * 10));
        if (distance >= 0) {
          media[index].style.transform = `translate3d(0,${(-distance * 34).toFixed(1)}px,`
            + `${(-distance * 150).toFixed(1)}px) rotateX(${(-Math.min(distance, 1) * 4).toFixed(2)}deg)`;
          media[index].style.opacity = clamp(3 - distance).toFixed(3);
        } else {
          const progress = -distance;
          const direction = index % 2 ? 1 : -1;
          media[index].style.transform = `translate3d(${(progress * 46 * direction).toFixed(1)}%,`
            + `${(-progress * 30).toFixed(1)}%,${(progress * 160).toFixed(1)}px)`
            + ` rotateX(${(progress * 20).toFixed(1)}deg)`
            + ` rotateZ(${(progress * 12 * direction).toFixed(1)}deg)`;
          media[index].style.opacity = clamp(1.15 - progress * 1.5).toFixed(3);
        }
        media[index].style.setProperty('--shade', clamp(distance * 0.42, 0, 0.8).toFixed(3));
        captions[index].style.opacity = clamp(1 - Math.abs(distance) * 2.1).toFixed(3);
        captions[index].style.transform = `translate3d(0,${(distance * 70).toFixed(1)}px,0)`;
        const video = videos[index];
        const fill = index === active() && video.duration
          ? clamp(video.currentTime / video.duration).toFixed(3) : '0';
        tabs[index].style.setProperty('--fill', fill);
      });
    }

    function frame(now) {
      animationFrame = 0;
      if (move) {
        const progress = clamp((now - move.at) / move.ms);
        position = lerp(move.from, target, smooth(progress));
        if (progress === 1) {
          move = null;
        }
      }
      draw();
      if (move || (isVisible && !isPaused)) {
        scheduleFrame();
      }
    }

    function scheduleFrame() {
      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(frame);
      }
    }

    let pointerDown = null;
    deck.addEventListener('pointerdown', (event) => {
      pointerDown = event.pointerType !== 'mouse' && event.isPrimary ? event : null;
    });
    deck.addEventListener('pointerup', (event) => {
      if (!pointerDown || event.pointerId !== pointerDown.pointerId) {
        return;
      }
      const deltaX = event.clientX - pointerDown.clientX;
      const deltaY = event.clientY - pointerDown.clientY;
      pointerDown = null;
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
        go(deltaX < 0 ? 1 : -1);
      }
    });
    deck.addEventListener('pointercancel', () => {
      pointerDown = null;
    });
    new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.3 }).observe(deck);
    new IntersectionObserver(([entry], observer) => {
      if (entry.isIntersecting) {
        videos.forEach((video) => video.setAttribute('preload', 'auto'));
        observer.disconnect();
      }
    }, { rootMargin: '900px 0px' }).observe(deck);
    toggle.hidden = false;
    toggle.addEventListener('click', () => setPaused(!isPaused));
    go(0);
    draw();
  }

  const launchpad = document.querySelector('[data-launchpad]');
  if (launchpad) {
    initializeLauncher(launchpad);
  }
  const deck = document.querySelector('[data-deck]');
  if (deck && !reducedMotion && 'IntersectionObserver' in window) {
    initializeClipDeck(deck);
  }
})();
