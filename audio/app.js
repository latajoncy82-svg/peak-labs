import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://orvhvmnvicbljllzubal.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_utv-kGPkHi27G0iUGMGAbA_Me3ktuSp';
const BUCKET = 'peak-audio-media';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

const audio = new Audio();
const blobUrlCache = new Map();
const coverUrlCache = new Map();

let state = {
  tracks: [],
  playlists: [],
};

let cloud = {
  signedIn: false,
  email: null,
  userId: null,
  syncing: false,
  statusMsg: null,
  info: null,
  error: null,
  useOtp: false,
};

let activeTab = 'library';
let platformFilter = '';
let searchQuery = '';
let selectedPlaylistId = null;

let queueIds = [];
let queueIdx = -1;
let isPlaying = false;
let repeatMode = 'ONE'; // ONE | ALL | OFF
let shuffle = false;
let speed = 1.0;

let selectedSwatch = '#38BDF8';
let pendingPickTrackId = null;
let pendingRenameTrackId = null;
let authEmailDraft = '';
let authPassDraft = '';
let authOtpDraft = '';

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 3400);
}

function friendlyAuthError(err) {
  const raw = String(err?.message || err || 'Błąd autoryzacji Supabase');
  const lower = raw.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Nieprawidłowy adres Gmail lub hasło. Możesz też użyć jednorazowego kodu OTP na Gmail.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Konto Gmail wymaga potwierdzenia — kliknij link z wiadomości na Gmailu (sprawdź też folder Spam) albo zaloguj się kodem OTP.';
  }
  if (lower.includes('user already registered')) {
    return 'Ten adres Gmail ma już konto w Peak Audio — kliknij „Zaloguj się” lub użyj jednorazowego kodu OTP.';
  }
  if (lower.includes('password should be at least')) {
    return 'Hasło musi mieć co najmniej 6 znaków.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('security purposes')) {
    return 'Zbyt wiele prób z rzędu. Odczekaj minutę i spróbuj ponownie (sprawdź też folder Spam).';
  }
  return raw;
}

function formatDuration(ms) {
  if (!ms || ms <= 0) return '0:00';
  const sec = Math.floor(ms / 1000);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  const kb = bytes / 1024;
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

function mimeForExt(ext) {
  switch (String(ext || 'mp3').toLowerCase()) {
    case 'm4a':
    case 'aac':
      return 'audio/mp4';
    case 'ogg':
      return 'audio/ogg';
    case 'wav':
      return 'audio/wav';
    case 'flac':
      return 'audio/flac';
    case 'webm':
      return 'audio/webm';
    case 'mp4':
      return 'video/mp4';
    default:
      return 'audio/mpeg';
  }
}

function computeWaveformPeaksFromBuffer(arrayBuffer, bars = 64) {
  const count = Math.max(8, Math.min(128, bars));
  const fallback = () => Array(count).fill(0.35);
  try {
    const bytes = new Uint8Array(arrayBuffer);
    if (bytes.length < 128) return fallback();
    const maxLen = Math.min(bytes.length, 4 * 1024 * 1024);
    const skip = Math.min(Math.floor(bytes.length / 64), 2048);
    const slice = bytes.subarray(skip, maxLen);
    const chunk = Math.max(1, Math.floor(slice.length / count));
    const energies = [];
    for (let i = 0; i < count; i++) {
      const start = i * chunk;
      if (start >= slice.length) {
        energies.push(0.2);
        continue;
      }
      const end = Math.min((i + 1) * chunk, slice.length);
      const step = Math.max(1, Math.floor((end - start) / 64));
      let acc = 0;
      let samples = 0;
      let prev = slice[start];
      for (let pos = start; pos < end; pos += step) {
        const b = slice[pos];
        acc += Math.abs(b - prev) * 2 + Math.abs(b - 128);
        prev = b;
        samples++;
      }
      energies.push(samples > 0 ? acc / samples : 32);
    }
    const minE = Math.min(...energies);
    const maxE = Math.max(...energies);
    const span = Math.max(1, maxE - minE);
    return energies.map((e) => {
      const val = 0.16 + ((e - minE) / span) * 0.84;
      return Math.max(0.16, Math.min(1, Number(val.toFixed(3))));
    });
  } catch {
    return fallback();
  }
}

// Fallback light dismiss when <dialog closedby="any"> is unsupported
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dlg) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dlg of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dlg.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dlg);
    });
    dlg.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dlg)) dlg.close();
    });
  }
}

function currentTrack() {
  const id = queueIds[queueIdx];
  return state.tracks.find((t) => t.id === id) || null;
}

function getFilteredTracks() {
  return state.tracks.filter((t) => {
    if (platformFilter && t.platform !== platformFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hit =
        (t.title || '').toLowerCase().includes(q) ||
        (t.author || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });
}

async function resolveAudioUrl(track) {
  if (!track?.audio_storage_path) return null;
  if (blobUrlCache.has(track.id)) return blobUrlCache.get(track.id);
  const { data, error } = await supabase.storage.from(BUCKET).download(track.audio_storage_path);
  if (error || !data) throw new Error(error?.message || 'Nie udało się pobrać strumienia z chmury.');
  const typedBlob = new Blob([data], { type: mimeForExt(track.format) });
  const url = URL.createObjectURL(typedBlob);
  blobUrlCache.set(track.id, url);
  return url;
}

async function resolveCoverUrl(track) {
  if (!track?.cover_storage_path) return null;
  if (coverUrlCache.has(track.id)) return coverUrlCache.get(track.id);
  const { data, error } = await supabase.storage.from(BUCKET).download(track.cover_storage_path);
  if (error || !data) return null;
  const url = URL.createObjectURL(data);
  coverUrlCache.set(track.id, url);
  return url;
}

async function preloadCovers() {
  for (const tr of state.tracks) {
    if (tr.cover_storage_path && !coverUrlCache.has(tr.id)) {
      resolveCoverUrl(tr).then((url) => {
        if (url) {
          renderTracks();
          if (currentTrack()?.id === tr.id) renderPlayerBar();
        }
      }).catch(() => {});
    }
  }
}

async function refreshCloudData() {
  if (!cloud.signedIn) {
    state = { tracks: [], playlists: [] };
    renderAll();
    return;
  }
  cloud.syncing = true;
  cloud.error = null;
  renderTopCloud();
  try {
    const [{ data: tracks, error: trErr }, { data: playlists, error: plErr }] = await Promise.all([
      supabase.from('tracks').select('*').order('added_at_ms', { ascending: false }),
      supabase.from('playlists').select('*').order('created_at_ms', { ascending: false }),
    ]);
    if (trErr) throw trErr;
    if (plErr) throw plErr;
    state.tracks = Array.isArray(tracks) ? tracks : [];
    state.playlists = Array.isArray(playlists) ? playlists : [];
    cloud.statusMsg = `Załadowano z chmury: ${state.tracks.length} utworów i ${state.playlists.length} playlist.`;
    preloadCovers();
  } catch (e) {
    cloud.error = e.message || 'Błąd pobierania danych z chmury.';
    showToast(cloud.error);
  } finally {
    cloud.syncing = false;
    renderAll();
  }
}

function renderTopCloud() {
  const btn = $('top-cloud-btn');
  const lbl = $('top-cloud-label');
  const banner = $('guest-cta-banner');
  if (cloud.signedIn) {
    btn.classList.add('connected');
    lbl.textContent = cloud.syncing ? 'Synchronizuję…' : cloud.email || 'Chmura aktywna';
    banner?.classList.add('hidden');
  } else {
    btn.classList.remove('connected');
    lbl.textContent = 'Zaloguj Gmailem';
    banner?.classList.remove('hidden');
  }
}

function renderSidebar() {
  const list = $('sidebar-playlists');
  list.innerHTML = '';
  for (const pl of state.playlists) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sidebar-pl-btn';
    const dot = document.createElement('span');
    dot.className = 'pl-dot';
    dot.style.background = pl.accent_hex || '#38BDF8';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'pl-name';
    nameSpan.textContent = pl.name;
    const countSpan = document.createElement('span');
    countSpan.textContent = String((pl.track_ids || []).length);
    btn.append(dot, nameSpan, countSpan);
    btn.addEventListener('click', () => {
      selectedPlaylistId = pl.id;
      switchTab('playlists');
    });
    list.appendChild(btn);
  }
  const totalBytes = state.tracks.reduce((acc, t) => acc + (t.file_size_bytes || 0), 0);
  $('sidebar-stats').textContent = `${state.tracks.length} utworów · ${formatBytes(totalBytes)}`;
}

function renderTracks() {
  const container = $('tracks-list');
  const items = getFilteredTracks();
  const cur = currentTrack();

  if (items.length === 0) {
    container.innerHTML = cloud.signedIn
      ? '<div class="glass-card"><p class="subtitle">Brak utworów w tym widoku. Zsynchronizuj utwory na telefonie lub kliknij „+ Wyślij pliki na telefon”.</p></div>'
      : '<div class="glass-card"><p class="subtitle">Zaloguj się w zakładce <strong>Konto Gmail</strong> (tym samym adresem co na Androidzie), aby odtwarzać swoją bibliotekę z telefonu bezpośrednio na komputerze.</p></div>';
    return;
  }

  container.innerHTML = '';
  for (const tr of items) {
    const active = cur?.id === tr.id;
    const row = document.createElement('div');
    row.className = `track-row ${active ? 'playing' : ''}`;

    const thumb = document.createElement('div');
    thumb.className = 'track-thumb';
    const covUrl = coverUrlCache.get(tr.id);
    if (covUrl) {
      const img = document.createElement('img');
      img.src = covUrl;
      img.alt = '';
      thumb.appendChild(img);
    } else {
      thumb.textContent = active && isPlaying ? '❚❚' : '♫';
    }

    const info = document.createElement('div');
    info.className = 'track-info';
    const titleDiv = document.createElement('div');
    titleDiv.className = 'track-title';
    titleDiv.textContent = tr.title;
    const subDiv = document.createElement('div');
    subDiv.className = 'track-sub';
    const badge = document.createElement('span');
    badge.className = `pill ${tr.platform || 'tiktok'}`;
    badge.textContent =
      tr.platform === 'youtube' ? 'YT' : tr.platform === 'instagram' ? 'IG' : tr.platform === 'local' ? 'PLIK' : 'TT';
    const metaText = document.createElement('span');
    metaText.textContent = `${tr.author || 'Autor'} · ${String(tr.format || 'mp3').toUpperCase()} · ${formatDuration(tr.duration_ms)} · ${formatBytes(tr.file_size_bytes)}`;
    subDiv.append(badge, metaText);
    info.append(titleDiv, subDiv);

    const actions = document.createElement('div');
    actions.className = 'track-actions';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'row-btn';
    playBtn.textContent = active && isPlaying ? 'Pauza' : '⟲ W kółko';
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (active) togglePlay();
      else playTrack(tr.id, items.map((x) => x.id));
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'row-btn';
    saveBtn.textContent = '↓ Plik';
    saveBtn.title = 'Zapisz na dysk';
    saveBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      try {
        const url = await resolveAudioUrl(tr);
        if (!url) return;
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(tr.title || 'peak-audio').replace(/[\\/:*?"<>|]/g, '_')}.${tr.format || 'mp3'}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {
        showToast(err.message);
      }
    });

    const addPlBtn = document.createElement('button');
    addPlBtn.type = 'button';
    addPlBtn.className = 'row-btn';
    addPlBtn.textContent = '+ Lista';
    addPlBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openPickPlaylistDialog(tr.id);
    });

    const renBtn = document.createElement('button');
    renBtn.type = 'button';
    renBtn.className = 'row-btn';
    renBtn.textContent = '✎';
    renBtn.title = 'Zmień tytuł';
    renBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openRenameDialog(tr);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'row-btn danger';
    delBtn.textContent = '✕';
    delBtn.title = 'Usuń z chmury';
    delBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await deleteTrack(tr);
    });

    actions.append(playBtn, saveBtn, addPlBtn, renBtn, delBtn);
    row.append(thumb, info, actions);
    row.addEventListener('click', () => {
      if (active) togglePlay();
      else playTrack(tr.id, items.map((x) => x.id));
    });
    container.appendChild(row);
  }
}

function renderPlaylists() {
  const grid = $('playlists-grid');
  const detail = $('playlist-detail');
  const backBtn = $('pl-back-btn');

  if (selectedPlaylistId) {
    const pl = state.playlists.find((p) => p.id === selectedPlaylistId);
    if (!pl) {
      selectedPlaylistId = null;
    } else {
      grid.classList.add('hidden');
      detail.classList.remove('hidden');
      backBtn.classList.remove('hidden');
      $('pl-heading').textContent = pl.name;
      const trackMap = new Map(state.tracks.map((t) => [t.id, t]));
      const plTracks = (pl.track_ids || []).map((id) => trackMap.get(id)).filter(Boolean);
      $('pl-subheading').textContent = `${plTracks.length} utworów na playliście`;

      detail.innerHTML = '';
      const topActions = document.createElement('div');
      topActions.className = 'header-btns';
      topActions.style.marginBottom = '14px';

      const playAll = document.createElement('button');
      playAll.type = 'button';
      playAll.className = 'btn-primary';
      playAll.textContent = '▶ Odtwarzaj listę w pętli';
      playAll.disabled = plTracks.length === 0;
      playAll.addEventListener('click', () => {
        repeatMode = 'ALL';
        updateRepeatButton();
        playTrack(plTracks[0].id, plTracks.map((x) => x.id));
      });

      const delPl = document.createElement('button');
      delPl.type = 'button';
      delPl.className = 'btn-outline';
      delPl.textContent = 'Usuń playlistę';
      delPl.addEventListener('click', async () => {
        await supabase.from('playlists').delete().eq('id', pl.id);
        state.playlists = state.playlists.filter((p) => p.id !== pl.id);
        selectedPlaylistId = null;
        renderAll();
      });

      topActions.append(playAll, delPl);
      detail.appendChild(topActions);

      const listDiv = document.createElement('div');
      listDiv.className = 'tracks-list';
      for (let idx = 0; idx < plTracks.length; idx++) {
        const tr = plTracks[idx];
        const row = document.createElement('div');
        row.className = 'track-row';
        row.innerHTML = `<div class="track-thumb">${idx + 1}</div><div class="track-info"><div class="track-title"></div><div class="track-sub"></div></div><div class="track-actions"></div>`;
        row.querySelector('.track-title').textContent = tr.title;
        row.querySelector('.track-sub').textContent = `${tr.author || ''} · ${formatDuration(tr.duration_ms)}`;
        const acts = row.querySelector('.track-actions');
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'row-btn danger';
        rmBtn.textContent = 'Usuń z listy';
        rmBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const nextIds = (pl.track_ids || []).filter((id) => id !== tr.id);
          await supabase.from('playlists').update({ track_ids: nextIds }).eq('id', pl.id);
          pl.track_ids = nextIds;
          renderAll();
        });
        acts.appendChild(rmBtn);
        row.addEventListener('click', () => playTrack(tr.id, plTracks.map((x) => x.id)));
        listDiv.appendChild(row);
      }
      detail.appendChild(listDiv);
      return;
    }
  }

  grid.classList.remove('hidden');
  detail.classList.add('hidden');
  backBtn.classList.add('hidden');
  $('pl-heading').textContent = 'Playlisty';
  $('pl-subheading').textContent = 'Kolekcje zsynchronizowane między telefonem Android a komputerem PC.';

  grid.innerHTML = '';
  for (const pl of state.playlists) {
    const card = document.createElement('div');
    card.className = 'pl-card';
    const accent = pl.accent_hex || '#38BDF8';
    card.innerHTML = `<div class="pl-card-art" style="background:${accent}26;border:1px solid ${accent}66;color:${accent}">♫</div><div class="pl-card-title"></div><div class="pl-card-meta">${(pl.track_ids || []).length} utworów</div>`;
    card.querySelector('.pl-card-title').textContent = pl.name;
    card.addEventListener('click', () => {
      selectedPlaylistId = pl.id;
      renderPlaylists();
    });
    grid.appendChild(card);
  }
}

function renderCloudPanel() {
  const panel = $('cloud-panel');
  if (cloud.signedIn) {
    panel.innerHTML = `
      <div class="info-banner">Połączono z chmurą Supabase jako <strong>${cloud.email}</strong></div>
      <p class="subtitle">${cloud.statusMsg || 'Biblioteka jest połączona z Twoim kontem Gmail.'}</p>
      <div class="cloud-row">
        <button id="cloud-sync-btn" class="btn-primary" type="button" ${cloud.syncing ? 'disabled' : ''}>${cloud.syncing ? 'Synchronizuję…' : 'Odśwież bibliotekę z telefonu'}</button>
        <button id="cloud-logout-btn" class="btn-outline" type="button">Wyloguj</button>
      </div>
      ${cloud.error ? `<div class="error-box">${cloud.error}</div>` : ''}
    `;
    $('cloud-sync-btn').addEventListener('click', refreshCloudData);
    $('cloud-logout-btn').addEventListener('click', async () => {
      await supabase.auth.signOut();
      cloud = { ...cloud, signedIn: false, email: null, userId: null, statusMsg: null };
      state = { tracks: [], playlists: [] };
      renderAll();
    });
    return;
  }

  const emailElBefore = $('auth-email');
  if (emailElBefore) authEmailDraft = emailElBefore.value;
  const passElBefore = $('auth-pass');
  if (passElBefore) authPassDraft = passElBefore.value;
  const otpElBefore = $('auth-otp');
  if (otpElBefore) authOtpDraft = otpElBefore.value;

  panel.innerHTML = `
    <p class="subtitle">Wpisz ten sam adres Gmail co w aplikacji na telefonie — od razu uzyskasz dostęp do swoich utworów i playlist na PC.</p>
    <div class="filter-bar">
      <button id="auth-mode-pass" class="chip ${!cloud.useOtp ? 'active' : ''}" type="button">Email (Gmail) + Hasło</button>
      <button id="auth-mode-otp" class="chip ${cloud.useOtp ? 'active' : ''}" type="button">Jednorazowy kod na Gmail</button>
    </div>
    <div>
      <label class="field-label" for="auth-email">Adres Gmail</label>
      <input id="auth-email" type="email" placeholder="twoj.nick@gmail.com" />
    </div>
    ${
      !cloud.useOtp
        ? `
      <div>
        <label class="field-label" for="auth-pass">Hasło (min. 6 znaków)</label>
        <input id="auth-pass" type="password" placeholder="••••••••" />
      </div>
      <div class="cloud-row">
        <button id="auth-login-btn" class="btn-primary" type="button">Zaloguj się</button>
        <button id="auth-signup-btn" class="btn-outline" type="button">Załóż nowe konto</button>
      </div>
    `
        : `
      <div>
        <label class="field-label" for="auth-otp">Kod z Gmaila</label>
        <input id="auth-otp" type="text" placeholder="Wpisz kod otrzymany na maila" />
      </div>
      <div class="cloud-row">
        <button id="auth-send-otp-btn" class="btn-outline" type="button">Wyślij kod na Gmail</button>
        <button id="auth-verify-otp-btn" class="btn-primary" type="button">Potwierdź kod</button>
      </div>
    `
    }
    ${cloud.info ? `<div class="info-banner">${cloud.info}</div>` : ''}
    ${cloud.error ? `<div class="error-box">${cloud.error}</div>` : ''}
  `;

  const emailInput = $('auth-email');
  emailInput.value = authEmailDraft;
  emailInput.addEventListener('input', (e) => { authEmailDraft = e.target.value; });

  $('auth-mode-pass').addEventListener('click', () => {
    cloud.useOtp = false;
    renderCloudPanel();
  });
  $('auth-mode-otp').addEventListener('click', () => {
    cloud.useOtp = true;
    renderCloudPanel();
  });

  const redirectUrl = new URL('./', window.location.href).href;

  if (!cloud.useOtp) {
    const passInput = $('auth-pass');
    passInput.value = authPassDraft;
    passInput.addEventListener('input', (e) => { authPassDraft = e.target.value; });

    $('auth-login-btn').addEventListener('click', async () => {
      try {
        cloud.error = null;
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailInput.value.trim().toLowerCase(),
          password: passInput.value,
        });
        if (error) throw error;
        cloud.signedIn = true;
        cloud.email = data.user?.email || emailInput.value.trim();
        cloud.userId = data.user?.id || null;
        cloud.info = 'Zalogowano pomyślnie!';
        await refreshCloudData();
        switchTab('library');
      } catch (e) {
        cloud.error = friendlyAuthError(e);
        renderCloudPanel();
      }
    });

    $('auth-signup-btn').addEventListener('click', async () => {
      try {
        cloud.error = null;
        const cleanEmail = emailInput.value.trim().toLowerCase();
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: passInput.value,
          options: { emailRedirectTo: redirectUrl },
        });
        if (error) throw error;
        if (data.session) {
          cloud.signedIn = true;
          cloud.email = data.user?.email || cleanEmail;
          cloud.userId = data.user?.id || null;
          await refreshCloudData();
          switchTab('library');
        } else {
          cloud.info = `Wysłano link potwierdzający na ${cleanEmail} (sprawdź też folder Spam). Po kliknięciu wrócisz od razu tutaj.`;
          renderCloudPanel();
        }
      } catch (e) {
        cloud.error = friendlyAuthError(e);
        renderCloudPanel();
      }
    });
  } else {
    const otpInput = $('auth-otp');
    otpInput.value = authOtpDraft;
    otpInput.addEventListener('input', (e) => { authOtpDraft = e.target.value; });

    $('auth-send-otp-btn').addEventListener('click', async () => {
      try {
        cloud.error = null;
        const { error } = await supabase.auth.signInWithOtp({
          email: emailInput.value.trim().toLowerCase(),
          options: { shouldCreateUser: true, emailRedirectTo: redirectUrl },
        });
        if (error) throw error;
        cloud.info = 'Wysłano kod na Twój Gmail!';
        renderCloudPanel();
      } catch (e) {
        cloud.error = friendlyAuthError(e);
        renderCloudPanel();
      }
    });

    $('auth-verify-otp-btn').addEventListener('click', async () => {
      try {
        cloud.error = null;
        const { data, error } = await supabase.auth.verifyOtp({
          email: emailInput.value.trim().toLowerCase(),
          token: otpInput.value.trim(),
          type: 'email',
        });
        if (error) throw error;
        cloud.signedIn = true;
        cloud.email = data.user?.email || emailInput.value.trim();
        cloud.userId = data.user?.id || null;
        await refreshCloudData();
        switchTab('library');
      } catch (e) {
        cloud.error = friendlyAuthError(e);
        renderCloudPanel();
      }
    });
  }
}

function drawWaveform() {
  const canvas = $('waveform-canvas');
  const ctx = canvas.getContext('2d');
  const tr = currentTrack();
  const peaks = tr?.waveform?.length ? tr.waveform : Array(64).fill(0.3);
  const total = audio.duration && isFinite(audio.duration) ? audio.duration : (tr?.duration_ms || 1) / 1000;
  const progress = total > 0 ? Math.min(1, Math.max(0, audio.currentTime / total)) : 0;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const gap = 3;
  const bw = (canvas.width - gap * (peaks.length - 1)) / peaks.length;
  const mid = canvas.height / 2;

  peaks.forEach((amp, i) => {
    const h = Math.max(4, amp * canvas.height * 0.85);
    const x = i * (bw + gap);
    const active = i / peaks.length <= progress;
    ctx.fillStyle = active ? '#38BDF8' : '#223254';
    ctx.beginPath();
    ctx.roundRect(x, mid - h / 2, bw, h, 2);
    ctx.fill();
  });
}

function renderPlayerBar() {
  const tr = currentTrack();
  $('player-title').textContent = tr ? tr.title : 'Wybierz utwór z biblioteki';
  $('player-author').textContent = tr ? `${tr.author || 'Autor'} · ${String(tr.platform || 'audio').toUpperCase()}` : 'Peak Audio Web PC';
  $('btn-play').textContent = isPlaying ? '❚❚' : '▶';
  const cov = $('player-cover');
  const covUrl = tr ? coverUrlCache.get(tr.id) : null;
  if (covUrl) {
    cov.innerHTML = '';
    const img = document.createElement('img');
    img.src = covUrl;
    img.alt = '';
    cov.appendChild(img);
  } else {
    cov.textContent = '♫';
  }
  drawWaveform();
}

async function playTrack(trackId, queueList) {
  queueIds = queueList?.length ? queueList : state.tracks.map((t) => t.id);
  queueIdx = queueIds.indexOf(trackId);
  if (queueIdx < 0) queueIdx = 0;
  const tr = currentTrack();
  if (!tr) return;

  try {
    showToast(`Ładuję z chmury: ${tr.title}…`);
    const url = await resolveAudioUrl(tr);
    if (!url) {
      showToast('Ten utwór nie ma jeszcze wysłanego pliku audio.');
      return;
    }
    audio.src = url;
    audio.playbackRate = speed;
    await audio.play();
    isPlaying = true;
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: tr.title, artist: tr.author || 'Peak Audio' });
    }
  } catch (e) {
    isPlaying = false;
    showToast(`Nie udało się odtworzyć: ${e.message}`);
  }
  renderPlayerBar();
  renderTracks();
}

function togglePlay() {
  if (!currentTrack()) {
    const first = getFilteredTracks()[0];
    if (first) playTrack(first.id);
    return;
  }
  if (!audio.src) return;
  if (audio.paused) {
    audio.play().catch(() => {});
    isPlaying = true;
  } else {
    audio.pause();
    isPlaying = false;
  }
  renderPlayerBar();
  renderTracks();
}

function nextTrack() {
  if (!queueIds.length) return;
  queueIdx = shuffle ? Math.floor(Math.random() * queueIds.length) : (queueIdx + 1) % queueIds.length;
  playTrack(queueIds[queueIdx], queueIds);
}

function prevTrack() {
  if (!queueIds.length) return;
  queueIdx = (queueIdx - 1 + queueIds.length) % queueIds.length;
  playTrack(queueIds[queueIdx], queueIds);
}

function updateRepeatButton() {
  const btn = $('btn-repeat');
  if (repeatMode === 'ONE') {
    btn.textContent = '⟲ 1';
    btn.classList.add('active');
  } else if (repeatMode === 'ALL') {
    btn.textContent = '⟲ Lista';
    btn.classList.add('active');
  } else {
    btn.textContent = '⟲ Wył.';
    btn.classList.remove('active');
  }
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
  renderAll();
}

async function deleteTrack(tr) {
  if (!cloud.signedIn) return;
  await supabase.from('tracks').delete().eq('id', tr.id);
  const paths = [];
  if (tr.audio_storage_path) paths.push(tr.audio_storage_path);
  if (tr.cover_storage_path) paths.push(tr.cover_storage_path);
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
  state.tracks = state.tracks.filter((x) => x.id !== tr.id);
  showToast(`Usunięto z chmury: ${tr.title}`);
  renderAll();
}

function openPickPlaylistDialog(trackId) {
  pendingPickTrackId = trackId;
  const list = $('pick-pl-list');
  list.innerHTML = '';
  if (!state.playlists.length) {
    list.innerHTML = '<p class="subtitle">Nie masz jeszcze playlist. Utwórz pierwszą w zakładce Playlisty.</p>';
  } else {
    for (const pl of state.playlists) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-outline';
      btn.textContent = `${pl.name} (${(pl.track_ids || []).length})`;
      btn.addEventListener('click', async () => {
        if (pendingPickTrackId) {
          const nextIds = [...new Set([...(pl.track_ids || []), pendingPickTrackId])];
          await supabase.from('playlists').update({ track_ids: nextIds }).eq('id', pl.id);
          pl.track_ids = nextIds;
          showToast(`Dodano do: ${pl.name}`);
          renderAll();
        }
        $('pick-playlist-dialog').close();
      });
      list.appendChild(btn);
    }
  }
  $('pick-playlist-dialog').showModal();
}

function openRenameDialog(track) {
  pendingRenameTrackId = track.id;
  $('rename-input').value = track.title;
  $('rename-dialog').showModal();
}

function renderAll() {
  renderTopCloud();
  renderSidebar();
  renderTracks();
  renderPlaylists();
  const panel = $('cloud-panel');
  if (activeTab === 'cloud' && (!panel || !panel.contains(document.activeElement))) {
    renderCloudPanel();
  }
  renderPlayerBar();
}

// Event bindings
$('top-cloud-btn').addEventListener('click', () => (cloud.signedIn ? refreshCloudData() : switchTab('cloud')));
$('banner-login-btn')?.addEventListener('click', () => switchTab('cloud'));
$('sync-now-btn').addEventListener('click', () => (cloud.signedIn ? refreshCloudData() : switchTab('cloud')));

document.querySelectorAll('.nav-item').forEach((b) =>
  b.addEventListener('click', () => {
    if (b.dataset.tab !== 'playlists') selectedPlaylistId = null;
    switchTab(b.dataset.tab);
  }),
);

$('search-input').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderTracks();
});

document.querySelectorAll('#platform-filters .chip').forEach((c) =>
  c.addEventListener('click', () => {
    platformFilter = c.dataset.platform || '';
    document.querySelectorAll('#platform-filters .chip').forEach((x) => x.classList.toggle('active', x === c));
    renderTracks();
  }),
);

$('upload-files-input').addEventListener('change', async (e) => {
  const files = [...(e.target.files || [])];
  e.target.value = '';
  if (!files.length) return;
  if (!cloud.signedIn) {
    showToast('Najpierw zaloguj się kontem Gmail.');
    switchTab('cloud');
    return;
  }
  for (const file of files) {
    try {
      showToast(`Wysyłam do chmury: ${file.name}…`);
      const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
      const trackId = `web_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const storagePath = `${cloud.userId}/audio/${trackId}.${ext}`;
      const ab = await file.arrayBuffer();
      const waveform = computeWaveformPeaksFromBuffer(ab, 64);

      const { error: upErr } = await supabase.storage.from(BUCKET).upload(storagePath, file, {
        contentType: mimeForExt(ext),
        upsert: true,
      });
      if (upErr) throw upErr;

      const cleanTitle = file.name.replace(/\.[^.]+$/, '') || 'Utwór z PC';
      const { error: dbErr } = await supabase.from('tracks').upsert(
        {
          id: trackId,
          user_id: cloud.userId,
          tiktok_id: '',
          platform: 'local',
          title: cleanTitle,
          author: 'Wysłano z PC Web',
          source_url: '',
          format: ext,
          duration_ms: 0,
          file_size_bytes: file.size,
          added_at_ms: Date.now(),
          waveform,
          audio_storage_path: storagePath,
          cover_storage_path: null,
        },
        { onConflict: 'user_id,id' },
      );
      if (dbErr) throw dbErr;
    } catch (err) {
      showToast(`Błąd wysyłania ${file.name}: ${err.message}`);
    }
  }
  await refreshCloudData();
  showToast('Wysłano pliki! Pojawią się też na telefonie po synchronizacji.');
});

$('sidebar-new-pl').addEventListener('click', () => {
  if (!cloud.signedIn) { switchTab('cloud'); return; }
  $('playlist-dialog').showModal();
});
$('pl-create-btn').addEventListener('click', () => {
  if (!cloud.signedIn) { switchTab('cloud'); return; }
  $('playlist-dialog').showModal();
});
$('pl-back-btn').addEventListener('click', () => {
  selectedPlaylistId = null;
  renderPlaylists();
});

document.querySelectorAll('.color-swatch').forEach((sw) =>
  sw.addEventListener('click', () => {
    selectedSwatch = sw.dataset.hex;
    document.querySelectorAll('.color-swatch').forEach((x) => x.classList.toggle('active', x === sw));
  }),
);

$('playlist-dialog').addEventListener('close', async () => {
  const dlg = $('playlist-dialog');
  const rv = dlg.returnValue;
  dlg.returnValue = '';
  if (rv === 'confirm' && cloud.signedIn) {
    const name = $('pl-name-input').value.trim();
    if (name) {
      const id = `pl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const created = {
        id,
        user_id: cloud.userId,
        name,
        accent_hex: selectedSwatch,
        track_ids: [],
        created_at_ms: Date.now(),
      };
      await supabase.from('playlists').upsert(created, { onConflict: 'user_id,id' });
      state.playlists.unshift(created);
      $('pl-name-input').value = '';
      renderAll();
    }
  }
});

$('rename-dialog').addEventListener('close', async () => {
  const dlg = $('rename-dialog');
  const rv = dlg.returnValue;
  dlg.returnValue = '';
  if (rv === 'confirm' && cloud.signedIn && pendingRenameTrackId) {
    const next = $('rename-input').value.trim();
    if (next) {
      await supabase.from('tracks').update({ title: next }).eq('id', pendingRenameTrackId);
      const tr = state.tracks.find((t) => t.id === pendingRenameTrackId);
      if (tr) tr.title = next;
      renderAll();
    }
  }
});

$('btn-play').addEventListener('click', togglePlay);
$('btn-next').addEventListener('click', nextTrack);
$('btn-prev').addEventListener('click', prevTrack);
$('btn-shuffle').addEventListener('click', () => {
  shuffle = !shuffle;
  $('btn-shuffle').classList.toggle('active', shuffle);
});
$('btn-repeat').addEventListener('click', () => {
  repeatMode = repeatMode === 'ONE' ? 'ALL' : repeatMode === 'ALL' ? 'OFF' : 'ONE';
  updateRepeatButton();
});

const speeds = [0.8, 1.0, 1.15, 1.25];
$('btn-speed').addEventListener('click', () => {
  const idx = speeds.findIndex((s) => Math.abs(s - speed) < 0.05);
  speed = speeds[(idx + 1) % speeds.length];
  audio.playbackRate = speed;
  $('btn-speed').textContent = `${speed}x`;
});

$('volume-slider').addEventListener('input', (e) => {
  audio.volume = Number(e.target.value);
});

$('waveform-canvas').addEventListener('click', (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  const frac = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  if (audio.duration && isFinite(audio.duration)) {
    audio.currentTime = frac * audio.duration;
    drawWaveform();
  }
});

audio.addEventListener('timeupdate', () => {
  $('time-current').textContent = formatDuration(audio.currentTime * 1000);
  $('time-total').textContent = formatDuration((audio.duration || 0) * 1000);
  drawWaveform();
});

audio.addEventListener('ended', () => {
  if (repeatMode === 'ONE') {
    audio.currentTime = 0;
    audio.play().catch(() => {});
  } else if (repeatMode === 'ALL' || queueIdx < queueIds.length - 1) {
    nextTrack();
  } else {
    isPlaying = false;
    renderPlayerBar();
  }
});

audio.addEventListener('error', () => {
  isPlaying = false;
  renderPlayerBar();
  renderTracks();
  showToast('Nie udało się zdekodować pliku audio w przeglądarce.');
});

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.code === 'Space') {
    e.preventDefault();
    togglePlay();
  }
});

supabase.auth.onAuthStateChange((_event, session) => {
  const nextSigned = Boolean(session?.user);
  const changed = nextSigned !== cloud.signedIn || (session?.user?.id || null) !== cloud.userId;
  cloud.signedIn = nextSigned;
  cloud.email = session?.user?.email || null;
  cloud.userId = session?.user?.id || null;
  if (changed) {
    if (cloud.signedIn) {
      if (window.location.hash.includes('access_token')) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      refreshCloudData();
    } else {
      state = { tracks: [], playlists: [] };
      renderAll();
    }
  }
});

async function init() {
  const { data } = await supabase.auth.getSession();
  const sess = data?.session;
  cloud.signedIn = Boolean(sess?.user);
  cloud.email = sess?.user?.email || null;
  cloud.userId = sess?.user?.id || null;
  updateRepeatButton();
  if (cloud.signedIn) {
    await refreshCloudData();
  } else {
    renderAll();
  }
}

init();
