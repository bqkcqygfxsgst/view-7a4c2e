(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const film = $('film');
  const freeze = $('freeze-frame');
  const range = $('time');
  const reader = $('reader');
  const stage = document.querySelector('.viewer');
  const gallery = $('film-grid');
  const pad = n => String(n).padStart(2, '0');
  const clock = t => '00:' + (t || 0).toFixed(2).padStart(5, '0');
  const asset = (n, ext) => './assets/showreel/' + pad(n) + '.' + ext;
  let item, index, version, active, targetTime, preview;
  let copyTimer;
  const currentPrompt = () => item.prompts[active];
  const currentTime = () => targetTime ?? film.currentTime;
  const titlePair = () => item.key === 'worlds' || item.key === 'rose';

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  }

  function button(label, fn) {
    const b = node('button', label);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }

  function describe(el, text) {
    el.setAttribute('aria-label', text);
    el.title = text;
  }

  function drawGallery() {
    vokooFilms.forEach((entry, i) => {
      const tile = node('a', '', 'film-tile');
      tile.href = '#' + entry.key;
      const cover = node('span', '', 'tile-cover');
      const img = node('img');
      // For the paired clips show a different moment from the opening titles.
      const imageId = ['worlds', 'rose'].includes(entry.key) ? entry.versions[1][0] : entry.versions[0][0];
      img.src = asset(imageId, 'jpg');
      img.loading = 'lazy';
      img.alt = '';
      img.dataset.cover = entry.key;
      const watch = node('span', '', 'watch');
      watch.append(icon('play'));
      cover.append(img, watch);
      const detail = node('span', '', 'tile-detail');
      detail.append(node('span', pad(i + 1) + '　' + entry.theme), node('span', entry.duration.toFixed(1) + ' s'));
      tile.append(cover, detail, node('h3', entry.title));
      tile.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(i);
      });
      gallery.append(tile);
    });
  }

  function updateClock() {
    const t = currentTime();
    range.value = t;
    range.style.setProperty('--played', 100 * t / Number(range.max) + '%');
    range.setAttribute('aria-valuetext', t.toFixed(2) + ' 秒');
    $('elapsed').textContent = clock(t);
  }

  function updatePlay() {
    const paused = film.paused;
    describe($('play'), paused ? (preview || film.ended ? '从头播放' : '播放') : '暂停');
    $('play').querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
  }

  function updateSound() {
    $('sound').querySelector('use').setAttribute('href', film.muted ? '#i-muted' : '#i-sound');
    describe($('sound'), film.muted ? '开启声音' : '静音');
  }

  function togglePlay() {
    if (!film.paused) {
      film.pause();
      return;
    }
    if (preview || film.ended) {
      preview = false;
      seek(0);
      if (currentPrompt().kind === 'scene') matchScene(0);
    }
    film.play().catch(e => {
      if (e.name !== 'AbortError') film.controls = true;
    });
  }

  // A seek made before metadata arrives stays pending, including during fast version switches.
  function seek(t) {
    if (film.readyState >= 1) {
      targetTime = null;
      film.currentTime = Math.min(t, film.duration);
    } else {
      targetTime = t;
    }
    updateClock();
  }

  function pauseAt(t) {
    preview = false;
    film.pause();
    seek(t);
    updatePlay();
  }

  function loadVersion(v, t, resume, compare = true) {
    // Keep the exact outgoing frame visible until the alternate edit reaches that time.
    if (!compare) freeze.hidden = true;
    else if (film.readyState >= 2 && freeze.hidden) {
      freeze.width = film.videoWidth;
      freeze.height = film.videoHeight;
      const ctx = freeze.getContext('2d');
      if (ctx) {
        ctx.drawImage(film, 0, 0);
        freeze.hidden = false;
      }
    }
    version = v;
    const [id, label] = item.versions[version];
    film.pause();
    targetTime = t;
    $('media-error').hidden = true;
    $('media-error').querySelector('a').href = asset(id, 'mp4');
    const poster = item.key === 'worlds' && v === 0 && preview ? asset('cover', 'jpg') : asset(id, 'jpg');
    film.poster = poster;
    film.parentElement.dataset.ratio = item.ratio;
    film.parentElement.style.setProperty('--backdrop', item.ratio === '16:9' ? 'none' : 'url("' + poster + '")');
    film.setAttribute('aria-label', item.title + ' · ' + label);
    film.src = asset(id, 'mp4');
    Array.from($('versions').querySelectorAll('button')).forEach((b, i) => b.setAttribute('aria-pressed', i === v));
    updateClock();
    updatePlay();
    if (resume) film.play().catch(e => {
      if (e.name !== 'AbortError') updatePlay();
    });
  }

  function matchScene(t) {
    const match = item.prompts.findIndex(p => p.kind === 'scene' && t + .001 >= p.at && t < p.end);
    if (match >= 0 && match !== active) showPrompt(match);
  }

  function goToPrompt(i) {
    const p = item.prompts[i];
    if (titlePair() && version !== 0 && ['logo', 'effect'].includes(p.kind)) {
      loadVersion(0, p.at, false);
    }
    pauseAt(p.at);
    showPrompt(i);
    if (film.getBoundingClientRect().bottom < 105) stage.scrollIntoView({block:'start'});
  }

  function renderVersions() {
    const options = $('versions');
    options.replaceChildren();
    if (item.versions.length > 1) {
      item.versions.forEach(([, name], v) => {
        const opt = button(name, () => {
          if (v !== version) loadVersion(v, currentTime(), !film.paused);
        });
        opt.title = '保留当前时间，切换至' + name;
        options.append(opt);
      });
    } else {
      options.append(node('span', item.ratio + '　/　' + item.versions[0][1]));
    }
    $('still').querySelector('span').textContent = titlePair() ? '定格片头字标' : '回到定帧';
    $('still').title = '回到 ' + item.still.toFixed(2) + ' 秒';
  }

  function renderCues() {
    const cues = $('cues');
    cues.replaceChildren();
    cues.classList.toggle('select-mode', item.prompts.length > 5);
    if (item.prompts.length > 5) {
      const select = node('select');
      select.id = 'scene-list';
      const label = node('label', '11 段分镜');
      label.htmlFor = select.id;
      item.prompts.forEach((p, i) => select.append(new Option(p.label + '　' + p.name, i)));
      select.onchange = () => goToPrompt(Number(select.value));
      cues.append(label, select);
    } else {
      item.prompts.forEach((p, i) => {
        const cue = button(p.label, () => {
          if (p.kind === 'dance') showPrompt(i);
          else goToPrompt(i);
        });
        cue.title = p.name + (p.kind === 'dance' ? '' : ' · 定位至 ' + p.at.toFixed(2) + ' 秒');
        cues.append(cue);
      });
    }
  }

  function sourceNote(prompt) {
    if (prompt.kind === 'dance') return active === 1
      ? '英文按画面转录，[…] 表示画面截断处。'
      : '中文根据画面中的英文改写。';
    if (prompt.kind === 'effect') return '成片特效由其他同事完成，我在复盘时按画面重构了提示词。';
    if (prompt.kind === 'logo') return '字标提示词按成片重构。';
    return '分镜提示词按成片重构，段内时间从 0 秒起算。';
  }

  // Generated-shot timings restart at zero. Anchor each cue to its scene in the finished edit.
  function fillPrompt(container, prompt) {
    container.lang = prompt.kind === 'dance' && active === 1 ? 'en' : 'zh-CN';
    container.replaceChildren();
    let end = 0;
    if (prompt.end) {
      for (const part of prompt.text.matchAll(/^(?:— )?(\d+(?:\.\d+)?)–\d+(?:\.\d+)?(?: 秒|s)/gm)) {
        const at = prompt.at + Number(part[1]);
        if (at >= prompt.end) continue;
        container.append(prompt.text.slice(end, part.index));
        const cue = button(part[0], () => {
          if (reader.open) reader.close();
          pauseAt(at);
          if (film.getBoundingClientRect().bottom < 100) stage.scrollIntoView({block:'start'});
        });
        describe(cue, part[0] + '，定位至成片 ' + at.toFixed(2) + ' 秒');
        container.append(cue);
        end = part.index + part[0].length;
      }
    }
    container.append(prompt.text.slice(end));
    container.scrollTop = 0;
  }

  function resetCopy() {
    clearTimeout(copyTimer);
    document.querySelectorAll('.copy span').forEach(el => {
      el.textContent = item.key === 'dance' && active === 1 ? '复制转录' : '复制提示词';
    });
  }

  function showPrompt(i) {
    active = i;
    const p = currentPrompt();
    if ($('scene-list')) $('scene-list').value = i;
    else Array.from($('cues').children).forEach((btn, idx) => btn.setAttribute('aria-pressed', idx === i));
    $('prompt-name').textContent = p.name;
    $('source').textContent = sourceNote(p);
    const at = $('cue-time');
    const timeLabel = p.end ? p.at + '–' + p.end + ' s' : p.at.toFixed(2) + ' s';
    at.replaceChildren(icon('frame'), timeLabel);
    describe(at, '定位到 ' + p.at.toFixed(2) + ' 秒');
    fillPrompt($('film-prompt'), p);
    requestAnimationFrame(updateOverflow);
    resetCopy();
  }

  function updateOverflow() {
    const el = $('film-prompt');
    el.classList.toggle('more-text', el.scrollHeight - el.clientHeight - el.scrollTop > 3);
  }

  function openReader() {
    film.pause();
    const p = currentPrompt();
    $('reader-film').textContent = item.title + '　/　' + p.source;
    $('reader-title').textContent = p.name;
    $('reader-source').textContent = sourceNote(p);
    fillPrompt($('reader-text'), p);
    reader.showModal();
    $('reader-text').scrollTop = 0;
  }

  async function copyText(b) {
    const value = currentPrompt().text;
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      const source = reader.open ? $('reader-text') : $('film-prompt');
      const sel = window.getSelection();
      const span = document.createRange();
      span.selectNodeContents(source);
      sel.removeAllRanges();
      sel.addRange(span);
      try { copied = document.execCommand('copy'); } catch { /* keep selected for manual copying */ }
      if (copied) sel.removeAllRanges();
    }
    resetCopy();
    b.querySelector('span').textContent = copied ? '已复制' : '已选中，请复制';
    copyTimer = setTimeout(resetCopy, 2200);
  }

  function choose(i) {
    if (reader.open) reader.close();
    index = i;
    item = vokooFilms[index];
    preview = true;
    film.muted = true;
    updateSound();
    document.title = item.title + '｜VOKOO 投放素材展映 · 高启立';
    $('film-index').textContent = pad(i + 1) + '　/　' + pad(vokooFilms.length) + '　·　' + item.theme;
    $('film-title').textContent = item.title;
    $('summary').textContent = item.summary;
    range.max = item.duration;
    $('length').textContent = clock(item.duration);
    Array.from(gallery.children).forEach((tile, j) => {
      if (j === i) tile.setAttribute('aria-current', 'true');
      else tile.removeAttribute('aria-current');
    });
    renderVersions();
    renderCues();
    showPrompt(0);
    loadVersion(0, item.still, false, false);
    if (currentPrompt().kind === 'scene') matchScene(item.still);
  }

  function navigate(i) {
    const next = (i + vokooFilms.length) % vokooFilms.length;
    const hash = '#' + vokooFilms[next].key;
    if (location.hash !== hash) location.hash = hash;
    else visit(next);
  }

  function visit(i) {
    choose(i);
    if (stage.getBoundingClientRect().top < 66) {
      stage.focus({preventScroll:true});
      stage.scrollIntoView({block:'start'});
    }
  }

  function fromHash() {
    return vokooFilms.findIndex(entry => '#' + entry.key === location.hash);
  }

  film.controls = false;
  film.addEventListener('loadedmetadata', () => {
    range.max = film.duration;
    $('length').textContent = clock(film.duration);
    if (targetTime !== null) seek(targetTime);
  });
  film.addEventListener('seeked', () => { freeze.hidden = true; });
  film.addEventListener('loadeddata', () => {
    if (!film.seeking) freeze.hidden = true;
  });
  film.addEventListener('error', () => {
    freeze.hidden = true;
    $('media-error').hidden = false;
  });
  film.addEventListener('timeupdate', () => {
    updateClock();
    if (preview || film.paused || targetTime !== null) return;
    const t = film.currentTime;
    if ((titlePair() && t < 4 && currentPrompt().kind !== 'scene') || item.key === 'dance') return;
    matchScene(t);
  });
  film.addEventListener('volumechange', updateSound);
  film.addEventListener('play', updatePlay);
  film.addEventListener('pause', updatePlay);
  film.addEventListener('ended', updatePlay);
  film.addEventListener('click', () => {
    if (!film.controls) togglePlay();
  });
  $('play').onclick = togglePlay;
  $('sound').onclick = () => { film.muted = !film.muted; };
  document.addEventListener('fullscreenchange', () => { film.controls = document.fullscreenElement === film; });
  $('fullscreen').onclick = async () => {
    try {
      if (film.requestFullscreen) await film.requestFullscreen();
      else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen();
      else if (film.webkitRequestFullscreen) film.webkitRequestFullscreen();
      else window.open(film.src, '_blank', 'noopener');
    } catch { film.controls = true; }
  };
  range.oninput = () => {
    preview = false;
    const t = Number(range.value);
    seek(t);
    updatePlay();
    if (titlePair() && t < 4 && !version) showPrompt(0);
    else matchScene(t);
  };
  $('cue-time').onclick = () => goToPrompt(active);
  $('still').onclick = () => {
    if (titlePair()) goToPrompt(0);
    else {
      pauseAt(item.still);
      if (item.key === 'cat') showPrompt(0);
      else matchScene(item.still);
    }
  };
  $('previous').onclick = () => navigate(index - 1);
  $('next').onclick = () => navigate(index + 1);
  $('expand').onclick = openReader;
  $('film-prompt').addEventListener('scroll', updateOverflow, {passive:true});
  if (typeof ResizeObserver === 'function') new ResizeObserver(updateOverflow).observe($('film-prompt'));
  document.querySelectorAll('.copy').forEach(b => b.onclick = () => copyText(b));
  reader.addEventListener('click', e => {
    if (e.target !== reader) return;
    const r = reader.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) reader.close();
  });
  window.addEventListener('hashchange', () => {
    const i = fromHash();
    if (i >= 0) visit(i);
    else if (!location.hash) visit(0);
  });
  document.querySelectorAll('a[href="#gallery"],a[href="#main"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      film.pause();
      const destination = document.querySelector(link.hash);
      destination.tabIndex = -1;
      destination.focus({preventScroll:true});
      destination.scrollIntoView({block:'start'});
    });
  });
  drawGallery();
  choose(Math.max(0, fromHash()));
})();
