(() => {
  const REPOS = {
    browser: 'latajoncy82-svg/peak-browser',
    launcher: 'latajoncy82-svg/peak-launcher',
    audio: 'latajoncy82-svg/peak-audio'
  };

  const GALLERY_SHOTS = [
    {
      id: 'browser-dark',
      project: 'browser',
      mode: 'dark',
      src: './assets/browser-dark.webp?v=2',
      captionKey: 'shot.browserDark'
    },
    {
      id: 'browser-settings',
      project: 'browser',
      mode: 'settings',
      src: './assets/browser-settings.webp?v=2',
      captionKey: 'shot.browserSettings'
    },
    {
      id: 'browser-light',
      project: 'browser',
      mode: 'light',
      src: './assets/browser-light.webp?v=2',
      captionKey: 'shot.browserLight'
    },
    {
      id: 'launcher-dark',
      project: 'launcher',
      mode: 'dark',
      src: './assets/launcher-dark.png?v=2',
      captionKey: 'shot.launcherDark'
    },
    {
      id: 'launcher-hosting',
      project: 'launcher',
      mode: 'hosting',
      src: './assets/launcher-hosting.png?v=2',
      captionKey: 'shot.launcherHosting'
    },
    {
      id: 'launcher-skins',
      project: 'launcher',
      mode: 'skins',
      src: './assets/launcher-skins.png?v=2',
      captionKey: 'shot.launcherSkins'
    },
    {
      id: 'launcher-mods',
      project: 'launcher',
      mode: 'mods',
      src: './assets/launcher-mods.png?v=2',
      captionKey: 'shot.launcherMods'
    },
    {
      id: 'launcher-java',
      project: 'launcher',
      mode: 'java',
      src: './assets/launcher-java.png?v=2',
      captionKey: 'shot.launcherJava'
    },
    {
      id: 'launcher-light',
      project: 'launcher',
      mode: 'light',
      src: './assets/launcher-light.png?v=2',
      captionKey: 'shot.launcherLight'
    },
    {
      id: 'audio-desktop',
      project: 'audio',
      mode: 'desktop',
      src: './assets/audio-desktop.png?v=1',
      captionKey: 'shot.audioDesktop'
    },
    {
      id: 'audio-player',
      project: 'audio',
      mode: 'player',
      src: './assets/audio-player.png?v=2',
      captionKey: 'shot.audioPlayer'
    },
    {
      id: 'audio-tiktok',
      project: 'audio',
      mode: 'tiktok',
      src: './assets/audio-tiktok.png?v=2',
      captionKey: 'shot.audioTiktok'
    },
    {
      id: 'audio-playlists',
      project: 'audio',
      mode: 'playlists',
      src: './assets/audio-playlists.png?v=1',
      captionKey: 'shot.audioPlaylists'
    }
  ];

  const STAGE_META = {
    'launcher-cinema': {
      product: 'launcher',
      name: 'Peak Launcher',
      fallbackTag: 'v1.5.1',
      icon: './assets/launcher-icon-64.png',
      summaryKey: 'stage.launcherCinemaSummary',
      tagKeys: ['stage.launcherCinemaTag1', 'stage.launcherCinemaTag2', 'stage.launcherCinemaTag3'],
      detailsHref: '#projekt-launcher',
      previewSrc: './assets/launcher-dark.png?v=2',
      shotId: 'launcher-dark'
    },
    'launcher-hosting': {
      product: 'launcher',
      name: 'Peak Launcher · Hosting .peak',
      fallbackTag: 'v1.5.1',
      icon: './assets/launcher-icon-64.png',
      summaryKey: 'stage.hostingSummary',
      tagKeys: ['stage.hostingTag1', 'stage.hostingTag2', 'stage.hostingTag3'],
      detailsHref: '#projekt-launcher',
      previewSrc: './assets/launcher-hosting.png?v=2',
      shotId: 'launcher-hosting'
    },
    'launcher-skins': {
      product: 'launcher',
      name: 'Peak Launcher · 3D Skin Studio',
      fallbackTag: 'v1.5.1',
      icon: './assets/launcher-icon-64.png',
      summaryKey: 'stage.skinsSummary',
      tagKeys: ['stage.skinsTag1', 'stage.skinsTag2', 'stage.skinsTag3'],
      detailsHref: '#projekt-launcher',
      previewSrc: './assets/launcher-skins.png?v=2',
      shotId: 'launcher-skins'
    },
    'browser-dark': {
      product: 'browser',
      name: 'Peak Browser',
      fallbackTag: 'v1.2.1',
      icon: './assets/browser-icon-64.png',
      summaryKey: 'stage.browserDarkSummary',
      tagKeys: ['stage.browserDarkTag1', 'stage.browserDarkTag2', 'stage.browserDarkTag3'],
      detailsHref: '#projekt-browser',
      previewSrc: './assets/browser-dark.webp?v=2',
      shotId: 'browser-dark'
    },
    'browser-settings': {
      product: 'browser',
      name: 'Peak Browser · Peak Shield',
      fallbackTag: 'v1.2.1',
      icon: './assets/browser-icon-64.png',
      summaryKey: 'stage.browserSettingsSummary',
      tagKeys: ['stage.browserSettingsTag1', 'stage.browserSettingsTag2', 'stage.browserSettingsTag3'],
      detailsHref: '#projekt-browser',
      previewSrc: './assets/browser-settings.webp?v=2',
      shotId: 'browser-settings'
    },
    'audio-player': {
      product: 'audio',
      name: 'Peak Audio · Windows PC & Android',
      fallbackTag: 'v2.0.1',
      icon: './assets/audio-icon-64.png',
      summaryKey: 'stage.audioPlayerSummary',
      tagKeys: ['stage.audioPlayerTag1', 'stage.audioPlayerTag2', 'stage.audioPlayerTag3'],
      detailsHref: '#projekt-audio',
      previewSrc: './assets/audio-desktop.png?v=1',
      shotId: 'audio-desktop'
    }
  };

  const DEFAULT_RELEASES_LIMIT = 4;

  const state = {
    activeStage: 'launcher-cinema',
    activeFilter: 'all',
    showAllReleases: false,
    browserMode: 'dark',
    launcherMode: 'dark',
    audioMode: 'desktop',
    lightboxIndex: 0,
    releaseRenderSeq: 0,
    products: {
      browser: [],
      launcher: [],
      audio: []
    },
    source: 'fallback'
  };

  const el = {
    themeToggle: document.getElementById('site-theme-toggle'),
    sunIcon: document.getElementById('theme-icon-sun'),
    moonIcon: document.getElementById('theme-icon-moon'),

    mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
    mobileDrawer: document.getElementById('mobile-drawer'),
    mobileDrawerClose: document.getElementById('mobile-drawer-close'),
    mobileNavLinks: Array.from(document.querySelectorAll('.mobile-nav-link')),

    stageTabs: Array.from(document.querySelectorAll('.stage-tab')),
    stagePreviewImg: document.getElementById('stage-preview-img'),
    stageZoomBtn: document.getElementById('stage-zoom-btn'),
    stageProductIcon: document.getElementById('stage-product-icon'),
    stageProductName: document.getElementById('stage-product-name'),
    stageProductVersion: document.getElementById('stage-product-version'),
    stageProductSummary: document.getElementById('stage-product-summary'),
    stageTags: document.getElementById('stage-tags'),
    stageDownloadBtn: document.getElementById('stage-download-btn'),
    stageDownloadLabel: document.getElementById('stage-download-label'),
    stageDownloadSize: document.getElementById('stage-download-size'),
    stagePlatformBadge: document.getElementById('stage-platform-badge'),
    stageDetailsLink: document.getElementById('stage-details-link'),

    heroPillBrowserVer: document.getElementById('hero-pill-browser-ver'),
    heroPillLauncherVer: document.getElementById('hero-pill-launcher-ver'),
    heroPillAudioVer: document.getElementById('hero-pill-audio-ver'),
    heroQuickBrowser: document.getElementById('hero-quick-browser'),
    heroQuickBrowserVer: document.getElementById('hero-quick-browser-ver'),
    heroQuickLauncher: document.getElementById('hero-quick-launcher'),
    heroQuickLauncherVer: document.getElementById('hero-quick-launcher-ver'),
    heroQuickAudio: document.getElementById('hero-quick-audio'),
    heroQuickAudioVer: document.getElementById('hero-quick-audio-ver'),
    heroQuickAudioApk: document.getElementById('hero-quick-audio-apk'),
    heroQuickAudioApkVer: document.getElementById('hero-quick-audio-apk-ver'),
    audioAndroidBtn: document.getElementById('audio-android-btn'),
    metricReleasesCount: document.getElementById('metric-releases-count'),

    projectPreviewTabs: Array.from(document.querySelectorAll('.project-preview-tab')),
    browserPreviewImg: document.getElementById('browser-preview-img'),
    launcherPreviewImg: document.getElementById('launcher-preview-img'),
    audioPreviewImg: document.getElementById('audio-preview-img'),
    browserZoomBtn: document.getElementById('browser-zoom-btn'),
    launcherZoomBtn: document.getElementById('launcher-zoom-btn'),
    audioZoomBtn: document.getElementById('audio-zoom-btn'),

    browserVersionBadge: document.getElementById('browser-version-badge'),
    browserDlWrap: document.getElementById('browser-dl-wrap'),
    browserPrimaryDl: document.getElementById('browser-primary-dl'),
    browserPrimaryMeta: document.getElementById('browser-primary-meta'),
    browserDlToggle: document.getElementById('browser-dl-toggle'),
    browserDlDropdown: document.getElementById('browser-dl-dropdown'),
    browserSetupLink: document.getElementById('browser-setup-link'),
    browserSetupSize: document.getElementById('browser-setup-size'),
    browserPortableLink: document.getElementById('browser-portable-link'),
    browserPortableSize: document.getElementById('browser-portable-size'),

    launcherVersionBadge: document.getElementById('launcher-version-badge'),
    launcherDlWrap: document.getElementById('launcher-dl-wrap'),
    launcherPrimaryDl: document.getElementById('launcher-primary-dl'),
    launcherPrimaryMeta: document.getElementById('launcher-primary-meta'),
    launcherDlToggle: document.getElementById('launcher-dl-toggle'),
    launcherDlDropdown: document.getElementById('launcher-dl-dropdown'),
    launcherSetupLink: document.getElementById('launcher-setup-link'),
    launcherSetupSize: document.getElementById('launcher-setup-size'),
    launcherPortableLink: document.getElementById('launcher-portable-link'),
    launcherPortableSize: document.getElementById('launcher-portable-size'),

    audioVersionBadge: document.getElementById('audio-version-badge'),
    audioDlWrap: document.getElementById('audio-dl-wrap'),
    audioPrimaryDl: document.getElementById('audio-primary-dl'),
    audioPrimaryMeta: document.getElementById('audio-primary-meta'),
    audioDlToggle: document.getElementById('audio-dl-toggle'),
    audioDlDropdown: document.getElementById('audio-dl-dropdown'),
    audioApkLink: document.getElementById('audio-apk-link'),
    audioApkSize: document.getElementById('audio-apk-size'),
    audioSetupLink: document.getElementById('audio-setup-link'),
    audioSetupSize: document.getElementById('audio-setup-size'),
    audioPortableLink: document.getElementById('audio-portable-link'),
    audioPortableSize: document.getElementById('audio-portable-size'),

    releaseFilterBtns: Array.from(document.querySelectorAll('.release-filter-btn')),
    filterCountAll: document.getElementById('filter-count-all'),
    filterCountBrowser: document.getElementById('filter-count-browser'),
    filterCountLauncher: document.getElementById('filter-count-launcher'),
    filterCountAudio: document.getElementById('filter-count-audio'),
    releasesSourceNote: document.getElementById('releases-source-note'),
    releasesList: document.getElementById('releases-list'),
    releasesToggleWrap: document.getElementById('releases-toggle-wrap'),
    releasesToggleBtn: document.getElementById('releases-toggle-btn'),

    lightboxModal: document.getElementById('lightbox-modal'),
    lightboxBackdrop: document.getElementById('lightbox-backdrop'),
    lightboxClose: document.getElementById('lightbox-close'),
    lightboxPrev: document.getElementById('lightbox-prev'),
    lightboxNext: document.getElementById('lightbox-next'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxCaption: document.getElementById('lightbox-caption'),
    lightboxCounter: document.getElementById('lightbox-counter')
  };

  function tr(key) {
    return window.PeakLabsI18n ? window.PeakLabsI18n.t(key) : key;
  }

  function getActiveLang() {
    return window.PeakLabsI18n ? window.PeakLabsI18n.getState().activeLang : 'en';
  }

  function isLocalhostOrFile() {
    return (
      window.location.protocol === 'file:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    );
  }

  function isStaticGithubPages() {
    return window.location.hostname.endsWith('.github.io');
  }

  function formatSize(bytes) {
    if (!bytes || bytes <= 0) return 'Windows x64';
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function formatDate(iso) {
    if (window.PeakLabsI18n) {
      return window.PeakLabsI18n.formatDate(iso);
    }
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function setSiteTheme(theme) {
    document.documentElement.dataset.theme = theme;
    el.sunIcon.classList.toggle('hidden', theme !== 'dark');
    el.moonIcon.classList.toggle('hidden', theme === 'dark');
    if (window.PeakLabsFX) {
      window.PeakLabsFX.setTheme(theme);
    }
    try {
      localStorage.setItem('peak-labs-site-theme', theme);
    } catch {
      // Ignore storage failures
    }
  }

  function setMobileDrawerOpen(open) {
    if (!el.mobileDrawer) return;
    el.mobileDrawer.classList.toggle('hidden', !open);
    el.mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (el.mobileMenuToggle) {
      el.mobileMenuToggle.setAttribute('aria-expanded', String(open));
    }
  }

  function closeAllDropdowns() {
    if (el.browserDlDropdown) {
      el.browserDlDropdown.classList.add('hidden');
      el.browserDlToggle?.setAttribute('aria-expanded', 'false');
    }
    if (el.launcherDlDropdown) {
      el.launcherDlDropdown.classList.add('hidden');
      el.launcherDlToggle?.setAttribute('aria-expanded', 'false');
    }
    if (el.audioDlDropdown) {
      el.audioDlDropdown.classList.add('hidden');
      el.audioDlToggle?.setAttribute('aria-expanded', 'false');
    }
  }

  function switchHeroStage(stageKey) {
    if (!STAGE_META[stageKey]) return;
    state.activeStage = stageKey;
    const meta = STAGE_META[stageKey];
    const productKey = meta.product;
    const latest = state.products[productKey]?.[0] || null;
    const tag = latest?.tag || meta.fallbackTag;
    const primaryAsset = latest?.assets?.installer || latest?.assets?.apk;

    el.stageTabs.forEach((btn) => {
      const active = btn.dataset.stage === stageKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    el.stagePreviewImg.src = meta.previewSrc;
    el.stagePreviewImg.alt = `${tr('stage.previewAltPrefix')} ${meta.name}`;
    el.stageProductIcon.src = meta.icon;
    el.stageProductIcon.alt = meta.name;
    el.stageProductName.textContent = meta.name;
    el.stageProductVersion.textContent = tag;
    el.stageProductSummary.textContent = tr(meta.summaryKey);
    el.stageDetailsLink.href = meta.detailsHref;

    if (el.stagePlatformBadge) {
      el.stagePlatformBadge.textContent =
        productKey === 'audio' ? 'WINDOWS 10/11 · ANDROID · WEB' : 'WINDOWS 10 / 11 · X64';
    }
    if (el.stageDownloadLabel) {
      el.stageDownloadLabel.textContent = tr('hero.stageDownload');
    }

    el.stageTags.replaceChildren(
      ...meta.tagKeys.map((tagKey) => {
        const span = document.createElement('span');
        span.textContent = tr(tagKey);
        return span;
      })
    );

    if (primaryAsset?.downloadUrl) {
      el.stageDownloadBtn.href = primaryAsset.downloadUrl;
      if (primaryAsset.name) el.stageDownloadBtn.setAttribute('download', primaryAsset.name);
      el.stageDownloadSize.textContent = formatSize(primaryAsset.size);
    } else {
      el.stageDownloadBtn.href = `https://github.com/${REPOS[productKey]}/releases`;
      el.stageDownloadBtn.removeAttribute('download');
      el.stageDownloadSize.textContent = tag;
    }
  }

  function switchProjectPreview(projectKey, mode) {
    const shot = GALLERY_SHOTS.find((s) => s.project === projectKey && s.mode === mode);
    if (!shot) return;

    if (projectKey === 'browser') {
      state.browserMode = mode;
      el.browserPreviewImg.src = shot.src;
      el.browserPreviewImg.alt = tr(shot.captionKey);
    } else if (projectKey === 'launcher') {
      state.launcherMode = mode;
      el.launcherPreviewImg.src = shot.src;
      el.launcherPreviewImg.alt = tr(shot.captionKey);
    } else if (projectKey === 'audio' && el.audioPreviewImg) {
      state.audioMode = mode;
      el.audioPreviewImg.src = shot.src;
      el.audioPreviewImg.alt = tr(shot.captionKey);
    }

    el.projectPreviewTabs
      .filter((tab) => tab.dataset.project === projectKey)
      .forEach((tab) => tab.classList.toggle('active', tab.dataset.preview === mode));
  }

  function openLightboxByShotId(shotId) {
    const idx = GALLERY_SHOTS.findIndex((s) => s.id === shotId);
    state.lightboxIndex = idx >= 0 ? idx : 0;
    renderLightboxSlide();
    el.lightboxModal.classList.remove('hidden');
  }

  function closeLightbox() {
    el.lightboxModal.classList.add('hidden');
  }

  function renderLightboxSlide() {
    const shot = GALLERY_SHOTS[state.lightboxIndex];
    if (!shot) return;
    const caption = tr(shot.captionKey);
    el.lightboxImg.src = shot.src;
    el.lightboxImg.alt = caption;
    el.lightboxCaption.textContent = caption;
    el.lightboxCounter.textContent = `${state.lightboxIndex + 1} / ${GALLERY_SHOTS.length}`;
  }

  function stepLightbox(delta) {
    const total = GALLERY_SHOTS.length;
    state.lightboxIndex = (state.lightboxIndex + delta + total) % total;
    renderLightboxSlide();
  }

  function appendInlineCode(parent, text) {
    const codeRegex = /(`[^`]+`)/g;
    let lastIndex = 0;
    let match;

    while ((match = codeRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const code = document.createElement('code');
      code.textContent = match[0].slice(1, -1);
      parent.appendChild(code);
      lastIndex = codeRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function appendFormattedInline(parent, text) {
    const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        const strong = document.createElement('strong');
        appendInlineCode(strong, token.slice(2, -2));
        parent.appendChild(strong);
      } else if (token.startsWith('*') && token.endsWith('*')) {
        const em = document.createElement('em');
        em.textContent = token.slice(1, -1);
        parent.appendChild(em);
      } else if (token.startsWith('`') && token.endsWith('`')) {
        const code = document.createElement('code');
        code.textContent = token.slice(1, -1);
        parent.appendChild(code);
      }
      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderMarkdownNotes(container, markdown) {
    const lines = String(markdown || '').split(/\r?\n/);
    let currentList = null;

    const flushList = () => {
      if (currentList) {
        container.appendChild(currentList);
        currentList = null;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        flushList();
        continue;
      }
      if (/^#{1,4}\s+/.test(line)) {
        flushList();
        const heading = document.createElement('h4');
        heading.textContent = line.replace(/^#{1,4}\s+/, '');
        container.appendChild(heading);
        continue;
      }
      if (/^[-*•]\s+/.test(line)) {
        if (!currentList) currentList = document.createElement('ul');
        const li = document.createElement('li');
        appendFormattedInline(li, line.replace(/^[-*•]\s+/, ''));
        currentList.appendChild(li);
        continue;
      }
      flushList();
      const p = document.createElement('p');
      appendFormattedInline(p, line);
      container.appendChild(p);
    }
    flushList();
  }

  function updateCountsDisplay() {
    const browserCount = state.products.browser.length;
    const launcherCount = state.products.launcher.length;
    const audioCount = state.products.audio.length;
    const totalCount = browserCount + launcherCount + audioCount;

    if (el.filterCountAll) el.filterCountAll.textContent = `(${totalCount})`;
    if (el.filterCountBrowser) el.filterCountBrowser.textContent = `(${browserCount})`;
    if (el.filterCountLauncher) el.filterCountLauncher.textContent = `(${launcherCount})`;
    if (el.filterCountAudio) el.filterCountAudio.textContent = `(${audioCount})`;

    if (totalCount > 0 && el.metricReleasesCount) {
      el.metricReleasesCount.dataset.count = String(totalCount);
      el.metricReleasesCount.textContent = String(totalCount);
    }
  }

  function applyProductDownloadData(productKey) {
    const latest = state.products[productKey]?.[0];
    if (!latest) return;

    const tag =
      latest.tag ||
      (productKey === 'browser' ? 'v1.2.1' : productKey === 'audio' ? 'v1.2.0' : 'v1.5.1');
    const installer = latest.assets?.installer;
    const portable = latest.assets?.portable;
    const apk = latest.assets?.apk;
    const fallbackUrl = latest.htmlUrl || `https://github.com/${REPOS[productKey]}/releases`;

    const installerUrl = installer?.downloadUrl || fallbackUrl;
    const portableUrl = portable?.downloadUrl || fallbackUrl;
    const apkUrl = apk?.downloadUrl || fallbackUrl;

    if (productKey === 'browser') {
      if (el.heroPillBrowserVer) el.heroPillBrowserVer.textContent = tag;
      el.heroQuickBrowser.href = installerUrl;
      if (installer?.name) el.heroQuickBrowser.setAttribute('download', installer.name);
      el.heroQuickBrowserVer.textContent = tag;

      el.browserVersionBadge.textContent = tag;
      el.browserPrimaryDl.href = installerUrl;
      if (installer?.name) el.browserPrimaryDl.setAttribute('download', installer.name);
      el.browserPrimaryMeta.textContent = installer?.size ? `${tag} · ${formatSize(installer.size)}` : tag;

      el.browserSetupLink.href = installerUrl;
      if (installer?.name) el.browserSetupLink.setAttribute('download', installer.name);
      el.browserSetupSize.textContent = formatSize(installer?.size);

      el.browserPortableLink.href = portableUrl;
      if (portable?.name) el.browserPortableLink.setAttribute('download', portable.name);
      el.browserPortableSize.textContent = formatSize(portable?.size);
    } else if (productKey === 'launcher') {
      if (el.heroPillLauncherVer) el.heroPillLauncherVer.textContent = tag;
      el.heroQuickLauncher.href = installerUrl;
      if (installer?.name) el.heroQuickLauncher.setAttribute('download', installer.name);
      el.heroQuickLauncherVer.textContent = tag;

      el.launcherVersionBadge.textContent = tag;
      el.launcherPrimaryDl.href = installerUrl;
      if (installer?.name) el.launcherPrimaryDl.setAttribute('download', installer.name);
      el.launcherPrimaryMeta.textContent = installer?.size ? `${tag} · ${formatSize(installer.size)}` : tag;

      el.launcherSetupLink.href = installerUrl;
      if (installer?.name) el.launcherSetupLink.setAttribute('download', installer.name);
      el.launcherSetupSize.textContent = formatSize(installer?.size);

      el.launcherPortableLink.href = portableUrl;
      if (portable?.name) el.launcherPortableLink.setAttribute('download', portable.name);
      el.launcherPortableSize.textContent = formatSize(portable?.size);
    } else if (productKey === 'audio') {
      const primaryAudio = installer || apk;
      const primaryAudioUrl = primaryAudio?.downloadUrl || fallbackUrl;
      if (el.heroPillAudioVer) el.heroPillAudioVer.textContent = tag;
      if (el.heroQuickAudio) {
        el.heroQuickAudio.href = primaryAudioUrl;
        if (primaryAudio?.name) el.heroQuickAudio.setAttribute('download', primaryAudio.name);
      }
      if (el.heroQuickAudioVer) el.heroQuickAudioVer.textContent = tag;
      if (el.heroQuickAudioApk) {
        el.heroQuickAudioApk.href = apkUrl;
        if (apk?.name) el.heroQuickAudioApk.setAttribute('download', apk.name);
      }
      if (el.heroQuickAudioApkVer) el.heroQuickAudioApkVer.textContent = tag;

      if (el.audioVersionBadge) el.audioVersionBadge.textContent = tag;
      if (el.audioPrimaryDl) {
        el.audioPrimaryDl.href = primaryAudioUrl;
        if (primaryAudio?.name) el.audioPrimaryDl.setAttribute('download', primaryAudio.name);
      }
      if (el.audioPrimaryMeta) {
        el.audioPrimaryMeta.textContent = primaryAudio?.size ? `${tag} · ${formatSize(primaryAudio.size)}` : tag;
      }
      if (el.audioAndroidBtn) {
        el.audioAndroidBtn.href = apkUrl;
        if (apk?.name) el.audioAndroidBtn.setAttribute('download', apk.name);
      }
      if (el.audioApkLink) {
        el.audioApkLink.href = apkUrl;
        if (apk?.name) el.audioApkLink.setAttribute('download', apk.name);
      }
      if (el.audioApkSize) {
        el.audioApkSize.textContent = apk?.size ? formatSize(apk.size) : 'Android APK';
      }
      if (el.audioSetupLink) {
        el.audioSetupLink.href = installerUrl;
        if (installer?.name) el.audioSetupLink.setAttribute('download', installer.name);
      }
      if (el.audioSetupSize) {
        el.audioSetupSize.textContent = installer?.size ? formatSize(installer.size) : 'Windows .exe';
      }
      if (el.audioPortableLink) {
        el.audioPortableLink.href = portableUrl;
        if (portable?.name) el.audioPortableLink.setAttribute('download', portable.name);
      }
      if (el.audioPortableSize) {
        el.audioPortableSize.textContent = portable?.size ? formatSize(portable.size) : 'Portable .exe';
      }
    }
  }

  function resolveLocalizedReleaseBase(rel, lang) {
    const i18n = window.PeakLabsI18n;

    if (lang === 'pl') {
      if (rel.locales?.pl) {
        return { name: rel.locales.pl.name || rel.name, body: rel.locales.pl.body || rel.body, needsTranslate: false };
      }
      const knownPl = i18n?.getKnownReleaseTranslation(rel.productKey, rel.tag, 'pl');
      if (knownPl) {
        return { name: knownPl.name, body: knownPl.body, needsTranslate: false };
      }
      return { name: rel.name || rel.tag, body: rel.body || '', needsTranslate: false };
    }

    const knownEn = i18n?.getKnownReleaseTranslation(rel.productKey, rel.tag, 'en');
    const enName = knownEn?.name || (rel.locales?.pl ? rel.name : null);
    const enBody = knownEn?.body || (rel.locales?.pl ? rel.body : null);

    if (lang === 'en') {
      if (enName && enBody) {
        return { name: enName, body: enBody, needsTranslate: false };
      }
      return {
        name: rel.name || rel.tag,
        body: rel.body || '',
        needsTranslate: true,
        sourceLang: 'auto'
      };
    }

    return {
      name: enName || rel.name || rel.tag,
      body: enBody || rel.body || '',
      needsTranslate: true,
      sourceLang: enName && enBody ? 'en' : 'auto'
    };
  }

  function buildReleaseCardsFragment(items) {
    const frag = document.createDocumentFragment();

    items.forEach((rel) => {
      const card = document.createElement('article');
      card.className = 'release-card spotlight-card';

      const header = document.createElement('div');
      header.className = 'release-header';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'release-title-group';

      const productPill = document.createElement('span');
      productPill.className = `release-product-pill ${rel.productKey} notranslate`;
      productPill.setAttribute('translate', 'no');
      productPill.textContent = rel.productLabel;
      titleGroup.appendChild(productPill);

      const tagSpan = document.createElement('span');
      tagSpan.className = 'release-tag notranslate';
      tagSpan.setAttribute('translate', 'no');
      tagSpan.textContent = rel.tag || 'v1.0.0';
      titleGroup.appendChild(tagSpan);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'release-name';
      nameSpan.textContent = rel.displayName || rel.name || rel.tag;
      titleGroup.appendChild(nameSpan);

      if (rel.isLatestForProduct) {
        const badge = document.createElement('span');
        badge.className = 'release-badge';
        badge.textContent = tr('releases.latestBadge');
        titleGroup.appendChild(badge);
      }

      const dateSpan = document.createElement('span');
      dateSpan.className = 'release-date';
      dateSpan.textContent = formatDate(rel.publishedAt);

      header.append(titleGroup, dateSpan);
      card.appendChild(header);

      const notesDiv = document.createElement('div');
      notesDiv.className = 'release-notes';
      renderMarkdownNotes(notesDiv, rel.displayBody ?? rel.body ?? '');
      card.appendChild(notesDiv);

      const downloadsRow = document.createElement('div');
      downloadsRow.className = 'release-downloads';

      const installer = rel.assets?.installer;
      const portable = rel.assets?.portable;
      const apk = rel.assets?.apk;

      if (installer?.downloadUrl) {
        const link = document.createElement('a');
        link.className = 'dl-chip primary';
        link.href = installer.downloadUrl;
        if (installer.name) link.setAttribute('download', installer.name);
        const label = document.createElement('span');
        label.textContent = tr('releases.dlSetup');
        const size = document.createElement('span');
        size.className = 'dl-chip-size notranslate';
        size.setAttribute('translate', 'no');
        size.textContent = formatSize(installer.size);
        link.append(label, size);
        downloadsRow.appendChild(link);
      }

      if (portable?.downloadUrl) {
        const link = document.createElement('a');
        link.className = 'dl-chip';
        link.href = portable.downloadUrl;
        if (portable.name) link.setAttribute('download', portable.name);
        const label = document.createElement('span');
        label.textContent = tr('releases.dlPortable');
        const size = document.createElement('span');
        size.className = 'dl-chip-size notranslate';
        size.setAttribute('translate', 'no');
        size.textContent = formatSize(portable.size);
        link.append(label, size);
        downloadsRow.appendChild(link);
      }

      if (apk?.downloadUrl) {
        const link = document.createElement('a');
        link.className = installer?.downloadUrl ? 'dl-chip' : 'dl-chip primary';
        link.href = apk.downloadUrl;
        if (apk.name) link.setAttribute('download', apk.name);
        const label = document.createElement('span');
        label.textContent = tr('releases.dlApk');
        const size = document.createElement('span');
        size.className = 'dl-chip-size notranslate';
        size.setAttribute('translate', 'no');
        size.textContent = formatSize(apk.size);
        link.append(label, size);
        downloadsRow.appendChild(link);
      }

      const ghLink = document.createElement('a');
      ghLink.className = 'dl-chip';
      ghLink.href = rel.htmlUrl || `https://github.com/${REPOS[rel.productKey]}/releases`;
      ghLink.target = '_blank';
      ghLink.rel = 'noopener noreferrer';
      ghLink.textContent = tr('releases.viewGithub');
      downloadsRow.appendChild(ghLink);

      card.appendChild(downloadsRow);
      frag.appendChild(card);
    });

    return frag;
  }

  async function renderReleasesList() {
    const seq = ++state.releaseRenderSeq;
    const lang = getActiveLang();
    const combined = [];
    const latestBrowserTag = state.products.browser[0]?.tag;
    const latestLauncherTag = state.products.launcher[0]?.tag;
    const latestAudioTag = state.products.audio[0]?.tag;

    updateCountsDisplay();

    if (state.activeFilter === 'all' || state.activeFilter === 'browser') {
      state.products.browser.forEach((rel) => {
        combined.push({
          ...rel,
          productKey: 'browser',
          productLabel: 'Peak Browser',
          isLatestForProduct: rel.tag === latestBrowserTag
        });
      });
    }

    if (state.activeFilter === 'all' || state.activeFilter === 'launcher') {
      state.products.launcher.forEach((rel) => {
        combined.push({
          ...rel,
          productKey: 'launcher',
          productLabel: 'Peak Launcher',
          isLatestForProduct: rel.tag === latestLauncherTag
        });
      });
    }

    if (state.activeFilter === 'all' || state.activeFilter === 'audio') {
      state.products.audio.forEach((rel) => {
        combined.push({
          ...rel,
          productKey: 'audio',
          productLabel: 'Peak Audio',
          isLatestForProduct: rel.tag === latestAudioTag
        });
      });
    }

    combined.sort((a, b) => {
      const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return tb - ta;
    });

    el.releasesSourceNote.textContent =
      state.source === 'github' ? tr('releases.synced') : tr('releases.catalog');

    if (combined.length === 0) {
      el.releasesToggleWrap?.classList.add('hidden');
      const emptyCard = document.createElement('div');
      emptyCard.className = 'release-card';
      const p = document.createElement('p');
      p.textContent = tr('releases.empty');
      emptyCard.appendChild(p);
      el.releasesList.replaceChildren(emptyCard);
      return;
    }

    const visibleItems = state.showAllReleases
      ? combined
      : combined.slice(0, DEFAULT_RELEASES_LIMIT);

    if (el.releasesToggleWrap && el.releasesToggleBtn) {
      if (combined.length > DEFAULT_RELEASES_LIMIT) {
        el.releasesToggleWrap.classList.remove('hidden');
        el.releasesToggleBtn.textContent = state.showAllReleases
          ? tr('releases.showFewer')
          : tr('releases.showAll').replace('{n}', String(combined.length));
        el.releasesToggleBtn.setAttribute('aria-expanded', String(state.showAllReleases));
      } else {
        el.releasesToggleWrap.classList.add('hidden');
      }
    }

    const toTranslateEn = [];
    const toTranslateAuto = [];

    const prepared = visibleItems.map((rel) => {
      const resolved = resolveLocalizedReleaseBase(rel, lang);
      const entry = {
        ...rel,
        displayName: resolved.name,
        displayBody: resolved.body
      };
      if (resolved.needsTranslate) {
        const targetBucket = resolved.sourceLang === 'auto' ? toTranslateAuto : toTranslateEn;
        targetBucket.push(entry);
      }
      return entry;
    });

    // Immediate render first so there is zero blank flash
    el.releasesList.replaceChildren(buildReleaseCardsFragment(prepared));

    if ((toTranslateEn.length > 0 || toTranslateAuto.length > 0) && window.PeakLabsI18n) {
      if (toTranslateEn.length > 0) {
        const inputs = toTranslateEn.flatMap((item) => [item.displayName, item.displayBody]);
        const outputs = await window.PeakLabsI18n.translateDynamicTexts(inputs, 'en');
        if (seq !== state.releaseRenderSeq) return;
        for (let i = 0; i < toTranslateEn.length; i++) {
          toTranslateEn[i].displayName = outputs[i * 2] || toTranslateEn[i].displayName;
          toTranslateEn[i].displayBody = outputs[i * 2 + 1] || toTranslateEn[i].displayBody;
        }
      }

      if (toTranslateAuto.length > 0) {
        const inputs = toTranslateAuto.flatMap((item) => [item.displayName, item.displayBody]);
        const outputs = await window.PeakLabsI18n.translateDynamicTexts(inputs, 'auto');
        if (seq !== state.releaseRenderSeq) return;
        for (let i = 0; i < toTranslateAuto.length; i++) {
          toTranslateAuto[i].displayName = outputs[i * 2] || toTranslateAuto[i].displayName;
          toTranslateAuto[i].displayBody = outputs[i * 2 + 1] || toTranslateAuto[i].displayBody;
        }
      }

      if (seq === state.releaseRenderSeq) {
        el.releasesList.replaceChildren(buildReleaseCardsFragment(prepared));
      }
    }
  }

  function mapGithubRelease(repo, release) {
    const rawAssets = Array.isArray(release.assets)
      ? release.assets.map((asset) => ({
          name: asset.name,
          size: typeof asset.size === 'number' ? asset.size : 0,
          downloadUrl: asset.browser_download_url,
          downloadCount: typeof asset.download_count === 'number' ? asset.download_count : 0
        }))
      : [];
    const exeAssets = rawAssets.filter((a) => /\.exe$/i.test(a.name));
    const installer =
      exeAssets.find((a) => /setup/i.test(a.name)) ||
      exeAssets.find((a) => !/portable/i.test(a.name)) ||
      null;
    const portable = exeAssets.find((a) => /portable/i.test(a.name)) || null;
    const apk = rawAssets.find((a) => /\.apk$/i.test(a.name)) || null;

    return {
      tag: release.tag_name,
      name: release.name || release.tag_name,
      publishedAt: release.published_at || release.created_at || null,
      body: release.body || '',
      htmlUrl:
        release.html_url ||
        `https://github.com/${repo}/releases/tag/${encodeURIComponent(release.tag_name)}`,
      prerelease: Boolean(release.prerelease),
      assets: {
        installer,
        portable,
        apk,
        all: rawAssets
      }
    };
  }

  async function fetchGithubDirect(repo) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=30`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: controller.signal
      });
      if (!res.ok) return null;
      const list = await res.json();
      if (!Array.isArray(list)) return null;
      const published = list.filter((r) => r && !r.draft).map((r) => mapGithubRelease(repo, r));
      return published.length > 0 ? published : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function loadReleases() {
    let loaded = false;

    if (!isLocalhostOrFile() && !isStaticGithubPages()) {
      try {
        const res = await fetch('/api/releases');
        if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
          const json = await res.json();
          if (json?.products) {
            state.products.browser = json.products.browser?.releases || [];
            state.products.launcher = json.products.launcher?.releases || [];
            state.products.audio = json.products.audio?.releases || [];
            state.source = json.source || 'github';
            loaded =
              state.products.browser.length > 0 ||
              state.products.launcher.length > 0 ||
              state.products.audio.length > 0;
          }
        }
      } catch {
        // Fallback below
      }
    }

    if (!loaded && window.location.protocol !== 'file:') {
      try {
        const localRes = await fetch('./data/releases.json');
        if (localRes.ok) {
          const json = await localRes.json();
          state.products.browser = Array.isArray(json.browser) ? json.browser : [];
          state.products.launcher = Array.isArray(json.launcher) ? json.launcher : [];
          state.products.audio = Array.isArray(json.audio) ? json.audio : [];
          state.source = 'fallback';
          loaded = true;
        }
      } catch {
        // Ignore
      }
    }

    if (!isLocalhostOrFile() && state.source !== 'github') {
      const [ghBrowser, ghLauncher, ghAudio] = await Promise.all([
        fetchGithubDirect(REPOS.browser),
        fetchGithubDirect(REPOS.launcher),
        fetchGithubDirect(REPOS.audio)
      ]);
      if (ghBrowser || ghLauncher || ghAudio) {
        if (ghBrowser) state.products.browser = ghBrowser;
        if (ghLauncher) state.products.launcher = ghLauncher;
        if (ghAudio) state.products.audio = ghAudio;
        state.source = 'github';
      }
    }

    applyProductDownloadData('browser');
    applyProductDownloadData('launcher');
    applyProductDownloadData('audio');
    switchHeroStage(state.activeStage);
    renderReleasesList();
  }

  function refreshLocalizedDynamicSections() {
    switchHeroStage(state.activeStage);
    switchProjectPreview('browser', state.browserMode);
    switchProjectPreview('launcher', state.launcherMode);
    switchProjectPreview('audio', state.audioMode);
    if (!el.lightboxModal.classList.contains('hidden')) {
      renderLightboxSlide();
    }
    if (
      state.products.browser.length > 0 ||
      state.products.launcher.length > 0 ||
      state.products.audio.length > 0
    ) {
      renderReleasesList();
    }
  }

  function bindEvents() {
    el.themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      setSiteTheme(next);
    });

    el.mobileMenuToggle?.addEventListener('click', () => setMobileDrawerOpen(true));
    el.mobileDrawerClose?.addEventListener('click', () => setMobileDrawerOpen(false));
    el.mobileDrawer?.addEventListener('click', (e) => {
      if (e.target === el.mobileDrawer) setMobileDrawerOpen(false);
    });
    el.mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileDrawerOpen(false));
    });

    el.stageTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchHeroStage(tab.dataset.stage));
    });

    el.stageZoomBtn?.addEventListener('click', () => {
      const shotId = STAGE_META[state.activeStage]?.shotId || 'launcher-dark';
      openLightboxByShotId(shotId);
    });

    el.projectPreviewTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        switchProjectPreview(tab.dataset.project, tab.dataset.preview);
      });
    });

    el.browserZoomBtn?.addEventListener('click', () => {
      openLightboxByShotId(`browser-${state.browserMode}`);
    });

    el.launcherZoomBtn?.addEventListener('click', () => {
      openLightboxByShotId(`launcher-${state.launcherMode}`);
    });

    el.audioZoomBtn?.addEventListener('click', () => {
      openLightboxByShotId(`audio-${state.audioMode}`);
    });

    el.browserDlToggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.browserDlDropdown.classList.contains('hidden');
      closeAllDropdowns();
      el.browserDlDropdown.classList.toggle('hidden', !willOpen);
      el.browserDlToggle.setAttribute('aria-expanded', String(willOpen));
    });

    el.launcherDlToggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.launcherDlDropdown.classList.contains('hidden');
      closeAllDropdowns();
      el.launcherDlDropdown.classList.toggle('hidden', !willOpen);
      el.launcherDlToggle.setAttribute('aria-expanded', String(willOpen));
    });

    el.audioDlToggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.audioDlDropdown.classList.contains('hidden');
      closeAllDropdowns();
      el.audioDlDropdown.classList.toggle('hidden', !willOpen);
      el.audioDlToggle.setAttribute('aria-expanded', String(willOpen));
    });

    el.releaseFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeFilter = btn.dataset.filter || 'all';
        state.showAllReleases = false;
        el.releaseFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderReleasesList();
      });
    });

    el.releasesToggleBtn?.addEventListener('click', () => {
      state.showAllReleases = !state.showAllReleases;
      renderReleasesList();
    });

    el.lightboxBackdrop?.addEventListener('click', closeLightbox);
    el.lightboxClose?.addEventListener('click', closeLightbox);
    el.lightboxPrev?.addEventListener('click', () => stepLightbox(-1));
    el.lightboxNext?.addEventListener('click', () => stepLightbox(1));

    document.addEventListener('click', (e) => {
      const insideBrowser = el.browserDlWrap?.contains(e.target);
      const insideLauncher = el.launcherDlWrap?.contains(e.target);
      const insideAudio = el.audioDlWrap?.contains(e.target);
      if (!insideBrowser && !insideLauncher && !insideAudio) {
        closeAllDropdowns();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        setMobileDrawerOpen(false);
        closeLightbox();
      } else if (!el.lightboxModal.classList.contains('hidden')) {
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
      }
    });
  }

  function init() {
    try {
      const saved = localStorage.getItem('peak-labs-site-theme');
      if (saved === 'dark' || saved === 'light') {
        setSiteTheme(saved);
      }
    } catch {
      // Ignore storage errors
    }

    if (window.PeakLabsI18n) {
      window.PeakLabsI18n.init(refreshLocalizedDynamicSections);
    }

    if (window.PeakLabsFX) {
      window.PeakLabsFX.init('aurora-fx');
    }

    bindEvents();
    refreshLocalizedDynamicSections();
    loadReleases();
  }

  init();
})();
