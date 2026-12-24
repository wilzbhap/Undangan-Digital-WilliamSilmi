/**
 * Java Serenity — William & Silmi Digital Wedding Invitation
 * Seluruh fitur interaktif berjalan tanpa build step / tanpa backend.
 */
(function () {
  "use strict";

  const CFG = window.WEDDING_CONFIG;
  const STORAGE_KEYS = {
    rsvp: "ws_serenity_rsvp_v1",
    wishes: "ws_serenity_wishes_v1",
    likes: "ws_serenity_likes_v1",
    sway: "ws_serenity_sway_v1",
  };

  /* ----------------------------------------------------------------------
   * Helper Sinkronisasi Google Apps Script (Code.gs + Setup.gs)
   * Otomatis aktif saat CFG.gasUrl diisi URL Web App (.../exec).
   * ---------------------------------------------------------------------- */
  const hasGasApi = () => Boolean(CFG.gasUrl && String(CFG.gasUrl).trim().startsWith("http"));

  async function gasGet(action = "all") {
    if (!hasGasApi()) return null;
    const sep = CFG.gasUrl.includes("?") ? "&" : "?";
    const res = await fetch(`${CFG.gasUrl}${sep}action=${encodeURIComponent(action)}`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function gasPost(payload) {
    if (!hasGasApi()) return null;
    // Pakai text/plain agar browser tidak mengirim preflight OPTIONS ke Google Apps Script
    const res = await fetch(CFG.gasUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  let applyRemoteRsvpStats = null;
  let applyRemoteWishes = null;

  async function syncFromGoogleSheets() {
    if (!hasGasApi()) return;
    try {
      const data = await gasGet("all");
      if (data && data.ok) {
        if (data.rsvpStats && applyRemoteRsvpStats) {
          applyRemoteRsvpStats(data.rsvpStats);
        }
        if (Array.isArray(data.wishes) && applyRemoteWishes) {
          applyRemoteWishes(data.wishes);
        }
      }
    } catch {
      // Fallback halus ke localStorage jika sedang offline / URL belum aktif
    }
  }

  /* ----------------------------------------------------------------------
   * Helper Utilities
   * ---------------------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function safeStorageGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Abaikan jika storage diblokir
    }
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(successMsg || "Berhasil disalin ke clipboard");
    } catch {
      showToast("Gagal menyalin, silakan salin manual.");
    }
  }

  function getInitials(name) {
    const parts = (name || "T")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "T";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function formatRelativeTime(ts) {
    if (!ts || typeof ts === "string") return ts || "Baru saja";
    const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diff < 60) return "Baru saja";
    if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
    return `${Math.floor(diff / 86400)} hari lalu`;
  }

  /* ----------------------------------------------------------------------
   * 1. Personalisasi Nama Tamu (?to= / ?tamu= / ?nama= / ?guest=)
   * ---------------------------------------------------------------------- */
  function readGuestName() {
    const params = new URLSearchParams(window.location.search);
    const raw =
      params.get("to") ||
      params.get("tamu") ||
      params.get("nama") ||
      params.get("guest") ||
      "";
    const cleaned = raw.replace(/\+/g, " ").trim().slice(0, 80);
    return cleaned || "Tamu Undangan";
  }

  const currentGuestName = readGuestName();

  function applyConfigContent() {
    const c = CFG.couple;
    $("#coverDateText").textContent = CFG.eventDateDisplay;
    $("#coverGuestName").textContent = currentGuestName;
    $("#heroInitials").textContent = c.initials;
    $("#heroQuoteText").textContent = CFG.quote.text;
    $("#heroQuoteSource").textContent = CFG.quote.source;

    // Bride
    $("#bridePhoto").src = c.bride.photo;
    $("#brideNickname").textContent = c.bride.nickname;
    $("#brideFullName").textContent = c.bride.fullName;
    $("#brideParents").textContent = "";
    $("#brideParents").append(
      document.createTextNode(c.bride.childOrder),
      document.createElement("br"),
      document.createTextNode(c.bride.parents)
    );
    $("#brideIg").href = c.bride.instagram;
    $("#brideIg span").textContent = c.bride.instagramHandle;

    // Groom
    $("#groomPhoto").src = c.groom.photo;
    $("#groomNickname").textContent = c.groom.nickname;
    $("#groomFullName").textContent = c.groom.fullName;
    $("#groomParents").textContent = "";
    $("#groomParents").append(
      document.createTextNode(c.groom.childOrder),
      document.createElement("br"),
      document.createTextNode(c.groom.parents)
    );
    $("#groomIg").href = c.groom.instagram;
    $("#groomIg span").textContent = c.groom.instagramHandle;

    // Auto-fill guest name into forms if personalized
    if (currentGuestName !== "Tamu Undangan") {
      $("#rsvpName").value = currentGuestName;
      $("#wishName").value = currentGuestName;
      $("#giftSender").value = currentGuestName;
    }

    // Map & Video Card
    $("#venueMapFrame").src = CFG.mapEmbedUrl;
    $("#btnOpenMaps").href = CFG.googleMapsUrl;
    $("#btnDirections").href = CFG.directionsUrl;
    $("#videoThumb").src = CFG.video.thumbnail || c.bride.photo;
    $("#videoCardTitle").textContent = CFG.video.title;
    $("#videoCardSub").textContent = CFG.video.subtitle;
  }

  /* ----------------------------------------------------------------------
   * 2. Musik Latar (Autoplay + Web Audio API Nuansa Jawa Pentatonik)
   * ---------------------------------------------------------------------- */
  const MusicEngine = {
    ctx: null,
    masterGain: null,
    timerId: null,
    isPlaying: false,
    step: 0,
    audioEl: null,
    useCustomFile: false,

    // Skala Pelog/Slendro lembut dalam D Mayor Pentatonik (Hz)
    scale: [
      293.66, // D4
      329.63, // E4
      369.99, // F#4
      440.0,  // A4
      493.88, // B4
      587.33, // D5
      659.25, // E5
      739.99, // F#5
      880.0,  // A5
    ],
    melody: [
      0, 2, 3, 5, 3, 2, 1, -1,
      2, 3, 4, 6, 5, 3, 2, -1,
      5, 6, 7, 5, 3, 5, 4, -1,
      3, 2, 1, 2, 0, -1, 0, -1,
    ],
    chords: [
      [146.83, 220.0, 293.66], // D
      [123.47, 185.0, 246.94], // Bm
      [196.0,  246.94, 293.66], // G
      [110.0,  164.81, 220.0], // A
    ],

    init() {
      this.audioEl = $("#customAudio");
      if (CFG.music && CFG.music.useCustomAudioFile && CFG.music.audioFile) {
        this.audioEl.src = CFG.music.audioFile;
        this.useCustomFile = true;
        this.audioEl.addEventListener("error", () => {
          this.useCustomFile = false;
        });
      }
    },

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    },

    playBell(freq, duration = 2.6, volume = 0.14) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      // Overtones lembut menyerupai saron / gender / music box
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2.005, now);

      const g2 = this.ctx.createGain();
      g2.gain.value = 0.16;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    },

    playPad(freqs, duration = 5.2) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.06 : 0.035, now + 1.2);
        gain.gain.linearRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + duration + 0.1);
      });
    },

    playGong() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(73.42, now); // D2 gong lembut
      osc.frequency.exponentialRampToValueAtTime(71.8, now + 4.5);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 5.4);
    },

    startSynth() {
      if (!this.ensureContext()) return false;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.55, now + 1.1);

      const tick = () => {
        if (!this.isPlaying) return;
        const idx = this.step % this.melody.length;
        const noteIdx = this.melody[idx];

        if (idx % 8 === 0) {
          const chordIdx = Math.floor(idx / 8) % this.chords.length;
          this.playPad(this.chords[chordIdx], 5.4);
        }
        if (idx === 0) {
          this.playGong();
        }
        if (noteIdx >= 0) {
          this.playBell(this.scale[noteIdx], 2.5, 0.14);
          // Harmoni lembut sesekali
          if (idx % 4 === 0 && noteIdx + 2 < this.scale.length) {
            setTimeout(() => {
              if (this.isPlaying) this.playBell(this.scale[noteIdx + 2], 1.8, 0.06);
            }, 260);
          }
        }
        this.step += 1;
      };

      tick();
      clearInterval(this.timerId);
      this.timerId = setInterval(tick, 680);
      return true;
    },

    async play(silent = false) {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.updateButton();

      if (this.useCustomFile && this.audioEl) {
        try {
          await this.audioEl.play();
          if (!silent) showToast(`♫ ${CFG.music.title}`);
          return;
        } catch {
          this.useCustomFile = false;
        }
      }
      const ok = this.startSynth();
      if (ok && !silent) showToast(`♫ ${CFG.music.title}`);
    },

    pause() {
      this.isPlaying = false;
      clearInterval(this.timerId);
      if (this.audioEl && !this.audioEl.paused) {
        this.audioEl.pause();
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      }
      this.updateButton();
    },

    toggle() {
      if (this.isPlaying) {
        this.pause();
        showToast("Musik dijeda");
      } else {
        this.play(false);
      }
    },

    updateButton() {
      const btn = $("#musicToggleBtn");
      if (!btn) return;
      btn.classList.toggle("playing", this.isPlaying);
      btn.classList.toggle("paused", !this.isPlaying);
    },
  };

  /* ----------------------------------------------------------------------
   * 3. Cover Gate & Pembukaan Undangan
   * ---------------------------------------------------------------------- */
  function setupCoverGate() {
    const gate = $("#coverGate");
    const btn = $("#openInvitationBtn");

    btn.addEventListener("click", () => {
      gate.classList.add("is-opened");
      document.body.classList.remove("cover-locked");
      MusicEngine.play(false);
      setTimeout(() => {
        const first = $("#sectionQuote");
        if (first) first.scrollIntoView({ behavior: "smooth" });
      }, 150);
    });

    $("#musicToggleBtn").addEventListener("click", () => MusicEngine.toggle());
  }

  /* ----------------------------------------------------------------------
   * 4. Efek Goyang-Goyang (Sway Toggle + Tap-to-Wiggle)
   * ---------------------------------------------------------------------- */
  function setupSwayControls() {
    const savedCalm = safeStorageGet(STORAGE_KEYS.sway, false);
    const applySwayState = (isCalm) => {
      document.body.classList.toggle("sway-calm", isCalm);
      $("#swayToggleFab").classList.toggle("calm", isCalm);
      $("#swayHintLabel").textContent = isCalm ? "Efek Goyang: Tenang" : "Efek Goyang: Aktif";
    };

    applySwayState(savedCalm);

    const toggleSway = () => {
      const nextCalm = !document.body.classList.contains("sway-calm");
      applySwayState(nextCalm);
      safeStorageSet(STORAGE_KEYS.sway, nextCalm);
      showToast(nextCalm ? "Efek goyang ditenangkan" : "Efek goyang-goyang diaktifkan!");
    };

    $("#swayToggleFab").addEventListener("click", toggleSway);
    $("#swayHintBtn").addEventListener("click", toggleSway);

    // Tap/Click untuk goyang ceria pada ornamen & foto
    document.addEventListener("click", (e) => {
      const target = e.target.closest(".js-wiggle-tap");
      if (!target) return;
      target.classList.remove("is-wiggling");
      void target.offsetWidth; // trigger reflow
      target.classList.add("is-wiggling");
      setTimeout(() => target.classList.remove("is-wiggling"), 700);
    });
  }

  /* ----------------------------------------------------------------------
   * 5. Floating Petals Canvas
   * ---------------------------------------------------------------------- */
  function initPetals() {
    const canvas = $("#petalCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const resize = () => {
      canvas.width = Math.min(window.innerWidth, 440);
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = [
      "rgba(249, 240, 224, 0.72)",
      "rgba(164, 62, 58, 0.34)",
      "rgba(202, 168, 106, 0.45)",
      "rgba(232, 180, 152, 0.48)",
    ];

    const petals = Array.from({ length: 18 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 3 + Math.random() * 4.5,
      vy: 0.45 + Math.random() * 0.75,
      vx: -0.35 + Math.random() * 0.7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      swayPhase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isCalm = document.body.classList.contains("sway-calm");

      if (!isCalm) {
        petals.forEach((p) => {
          p.swayPhase += 0.025;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.55;
          p.y += p.vy;
          p.rot += p.vrot;

          if (p.y > canvas.height + 16) {
            p.y = -14;
            p.x = Math.random() * canvas.width;
          }
          if (p.x > canvas.width + 16) p.x = -12;
          if (p.x < -16) p.x = canvas.width + 12;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }
      requestAnimationFrame(draw);
    }

    draw();
  }

  /* ----------------------------------------------------------------------
   * 6. Love Story Timeline
   * ---------------------------------------------------------------------- */
  function renderLoveStory() {
    const mount = $("#storyTimeline");
    const icons = {
      flower: `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="5.5" r="3" opacity="0.65"/><circle cx="18" cy="12" r="3" opacity="0.65"/><circle cx="12" cy="18.5" r="3" opacity="0.65"/><circle cx="6" cy="12" r="3" opacity="0.65"/></svg>`,
      heart: `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
      ring: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="14" r="6"/><path d="m9 6 3-3 3 3-3 2z"/></svg>`,
      infinity: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>`,
    };

    mount.innerHTML = "";
    CFG.loveStory.forEach((item, idx) => {
      const row = document.createElement("article");
      row.className = "story-item";

      const node = document.createElement("div");
      node.className = `story-node ${idx % 2 === 0 ? "sway-floral-corner" : "sway-gunungan"}`;
      node.innerHTML = icons[item.icon] || icons.heart;

      const card = document.createElement("div");
      card.className = "story-card js-wiggle-tap";

      const year = document.createElement("span");
      year.className = "story-year";
      year.textContent = item.year;

      const title = document.createElement("h3");
      title.className = "story-title";
      title.textContent = item.title;

      const desc = document.createElement("p");
      desc.className = "story-desc";
      desc.textContent = item.desc;

      card.append(year, title, desc);
      row.append(node, card);
      mount.appendChild(row);
    });
  }

  /* ----------------------------------------------------------------------
   * 7. Countdown Timer, Jadwal Acara, & Kalender (.ics / Google Calendar)
   * ---------------------------------------------------------------------- */
  function startCountdown() {
    const target = new Date(CFG.eventDateISO).getTime();
    const box = $("#countdownBox");
    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

    const update = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        box.innerHTML = `<div class="countdown-finished">Alhamdulillah, Hari Bahagia Telah Tiba ✨</div>`;
        return false;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      $("#cdDays").textContent = pad(days);
      $("#cdHours").textContent = pad(hours);
      $("#cdMins").textContent = pad(mins);
      $("#cdSecs").textContent = pad(secs);
      return true;
    };

    if (update()) {
      const iv = setInterval(() => {
        if (!update()) clearInterval(iv);
      }, 1000);
    }
  }

  function buildGoogleCalUrl(ev) {
    const text = encodeURIComponent(`${ev.title} — ${CFG.couple.shortTitle}`);
    const details = encodeURIComponent(`Undangan Pernikahan ${CFG.couple.shortTitle} (${ev.time}).`);
    const location = encodeURIComponent(`${ev.venue}, ${ev.address}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${ev.startICS}/${ev.endICS}&details=${details}&location=${location}`;
  }

  function downloadICS() {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//JavaSerenity//WilliamSilmi//ID",
      "CALSCALE:GREGORIAN",
      ...CFG.events.flatMap((ev) => [
        "BEGIN:VEVENT",
        `UID:${ev.id}-${ev.startICS}@william-silmi`,
        `DTSTAMP:20261225T000000Z`,
        `DTSTART:${ev.startICS}`,
        `DTEND:${ev.endICS}`,
        `SUMMARY:${ev.title} - ${CFG.couple.shortTitle}`,
        `LOCATION:${ev.venue}, ${ev.address}`,
        `DESCRIPTION:Undangan Pernikahan ${CFG.couple.shortTitle} (${ev.time}).`,
        "END:VEVENT",
      ]),
      "END:VCALENDAR",
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Pernikahan-William-Silmi.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("File kalender (.ics) berhasil diunduh");
  }

  function renderEvents() {
    const mount = $("#eventCardsContainer");
    mount.innerHTML = "";
    CFG.events.forEach((ev, idx) => {
      const card = document.createElement("article");
      card.className = "event-card";

      const iconSvg =
        idx === 0
          ? `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M12 5 9.5 8.5h5L12 5z"/></svg>`
          : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11h18M5 11v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7M12 3c2 2 4 4.2 4 6a4 4 0 0 1-8 0c0-1.8 2-4 4-6z"/></svg>`;

      card.innerHTML = `
        <div class="event-icon-circle">${iconSvg}</div>
        <h3 class="event-card-title"></h3>
        <p class="event-card-date"></p>
        <p class="event-card-time"></p>
        <p class="event-card-venue"></p>
        <p class="event-card-addr"></p>
        <div class="event-actions">
          <a class="btn-primary btn-sm" target="_blank" rel="noopener noreferrer" href="${ev.mapUrl}">Lihat Peta</a>
          <a class="btn-outline btn-sm" target="_blank" rel="noopener noreferrer" href="${buildGoogleCalUrl(ev)}">+ Google Calendar</a>
        </div>
      `;

      card.querySelector(".event-card-title").textContent = ev.title;
      card.querySelector(".event-card-date").textContent = `${ev.day}, ${ev.date}`;
      card.querySelector(".event-card-time").textContent = ev.time;
      card.querySelector(".event-card-venue").textContent = ev.venue;
      card.querySelector(".event-card-addr").textContent = ev.address;
      mount.appendChild(card);
    });

    const dc = $("#dresscodeStrip");
    dc.innerHTML = `<p class="dresscode-title">Dress Code</p><p class="dresscode-text"></p><div class="swatch-row"></div>`;
    dc.querySelector(".dresscode-text").textContent = CFG.dressCode.label;
    const row = dc.querySelector(".swatch-row");
    CFG.dressCode.swatches.forEach((hex) => {
      const dot = document.createElement("span");
      dot.className = "swatch-dot";
      dot.style.backgroundColor = hex;
      row.appendChild(dot);
    });

    $("#btnDownloadICS").addEventListener("click", downloadICS);
  }

  /* ----------------------------------------------------------------------
   * 8. Galeri Foto (Goyang-Goyang), Lightbox, & Cinematic Video Player
   * ---------------------------------------------------------------------- */
  let currentLightboxIdx = 0;

  function renderGallery() {
    const grid = $("#galleryGrid");
    grid.innerHTML = "";
    CFG.gallery.forEach((item, idx) => {
      const swayCls = idx % 2 === 0 ? "sway-photo-a" : "sway-photo-b";
      const card = document.createElement("figure");
      card.className = `gallery-card ${item.span === "wide" ? "wide" : ""} ${swayCls} js-wiggle-tap`;
      card.style.animationDelay = `${-idx * 0.8}s`;
      card.style.margin = "0";

      const box = document.createElement("div");
      box.className = "gallery-img-box";

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.title;
      img.loading = "lazy";
      if (item.objectPosition) img.style.objectPosition = item.objectPosition;
      if (item.blendPaper) img.classList.add("blend-multiply");

      const cap = document.createElement("figcaption");
      cap.className = "gallery-caption";
      cap.textContent = item.title;

      box.appendChild(img);
      card.append(box, cap);
      card.addEventListener("click", () => openLightbox(idx));
      grid.appendChild(card);
    });

    // Filter tabs
    $$(".filter-tab[data-filter]").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$(".filter-tab[data-filter]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const mode = tab.dataset.filter;
        $("#videoFeatureCard").classList.toggle("hidden", mode === "photo");
        $("#galleryGrid").classList.toggle("hidden", mode === "video");
      });
    });
  }

  function openLightbox(index) {
    currentLightboxIdx = (index + CFG.gallery.length) % CFG.gallery.length;
    const item = CFG.gallery[currentLightboxIdx];
    $("#lightboxImg").src = item.src;
    $("#lightboxImg").alt = item.title;
    $("#lightboxCaption").textContent = `${item.title} — ${item.caption}`;
    $("#lightboxModal").classList.add("open");
  }

  function setupLightbox() {
    $("#lightboxPrev").addEventListener("click", () => openLightbox(currentLightboxIdx - 1));
    $("#lightboxNext").addEventListener("click", () => openLightbox(currentLightboxIdx + 1));

    // Touch swipe support
    let startX = 0;
    const box = $("#lightboxModal");
    box.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) {
        openLightbox(dx < 0 ? currentLightboxIdx + 1 : currentLightboxIdx - 1);
      }
    });
  }

  // Cinematic Film Player
  let filmTimer = null;
  let filmProgressTimer = null;
  let filmIdx = 0;
  let filmPaused = false;
  let filmElapsed = 0;
  const SLIDE_MS = 4800;

  function openVideoModal() {
    const mount = $("#videoPlayerMount");
    const controls = $("#filmControlsBar");
    mount.innerHTML = "";

    const customUrl = (CFG.video.videoUrl || "").trim();
    if (customUrl) {
      controls.classList.add("hidden");
      if (customUrl.includes("youtube.com") || customUrl.includes("youtu.be")) {
        const iframe = document.createElement("iframe");
        iframe.src = customUrl;
        iframe.style.width = "100%";
        iframe.style.height = "100%";
        iframe.style.border = "0";
        iframe.allow = "autoplay; encrypted-media; picture-in-picture";
        iframe.allowFullscreen = true;
        mount.appendChild(iframe);
      } else {
        const vid = document.createElement("video");
        vid.src = customUrl;
        vid.controls = true;
        vid.autoplay = true;
        vid.playsInline = true;
        vid.style.width = "100%";
        vid.style.height = "100%";
        vid.style.objectFit = "cover";
        mount.appendChild(vid);
      }
    } else {
      controls.classList.remove("hidden");
      const slides = CFG.video.slides || [];
      slides.forEach((s, i) => {
        const div = document.createElement("div");
        div.className = `film-slide ${i === 0 ? "active" : ""}`;
        const img = document.createElement("img");
        img.src = s.src;
        img.alt = s.title;
        if (s.objectPosition) img.style.objectPosition = s.objectPosition;
        if (s.blend) {
          img.style.objectFit = "contain";
          img.classList.add("blend-multiply");
        }
        const bar = document.createElement("div");
        bar.className = "film-caption-bar";
        bar.innerHTML = `<h4 class="film-caption-title"></h4><p class="film-caption-text"></p>`;
        bar.querySelector(".film-caption-title").textContent = s.title;
        bar.querySelector(".film-caption-text").textContent = s.text;
        div.append(img, bar);
        mount.appendChild(div);
      });

      filmIdx = 0;
      filmPaused = false;
      filmElapsed = 0;
      $("#filmPlayToggle").textContent = "Jeda";
      activateFilmSlide(0);
      startFilmLoop();

      // Pastikan musik latar juga menyala jika belum aktif
      if (!MusicEngine.isPlaying) {
        MusicEngine.play(true);
      }
    }

    $("#videoModal").classList.add("open");
  }

  function activateFilmSlide(idx) {
    const slides = $$("#videoPlayerMount .film-slide");
    slides.forEach((el, i) => {
      el.classList.toggle("active", i === idx);
      const img = el.querySelector("img");
      if (img) {
        img.classList.remove("zoom-in");
        if (i === idx) {
          void img.offsetWidth;
          img.classList.add("zoom-in");
        }
      }
    });
    $("#filmSlideCounter").textContent = `${idx + 1} / ${slides.length}`;
  }

  function startFilmLoop() {
    stopFilmLoop();
    const totalSlides = (CFG.video.slides || []).length;
    if (totalSlides === 0) return;

    filmProgressTimer = setInterval(() => {
      if (filmPaused) return;
      filmElapsed += 120;
      const pct = ((filmIdx + Math.min(1, filmElapsed / SLIDE_MS)) / totalSlides) * 100;
      $("#filmProgressFill").style.width = `${pct}%`;

      if (filmElapsed >= SLIDE_MS) {
        filmElapsed = 0;
        filmIdx = (filmIdx + 1) % totalSlides;
        activateFilmSlide(filmIdx);
      }
    }, 120);
  }

  function stopFilmLoop() {
    clearTimeout(filmTimer);
    clearInterval(filmProgressTimer);
  }

  function setupVideoPlayer() {
    const card = $("#videoFeatureCard");
    card.addEventListener("click", openVideoModal);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openVideoModal();
      }
    });

    $("#filmPlayToggle").addEventListener("click", () => {
      filmPaused = !filmPaused;
      $("#filmPlayToggle").textContent = filmPaused ? "Putar" : "Jeda";
    });
  }

  /* ----------------------------------------------------------------------
   * 9. RSVP Online (localStorage + Live Counters + WhatsApp Shortcut)
   * ---------------------------------------------------------------------- */
  function setupRSVP() {
    const seed = [
      { status: "Hadir", guests: 2 },
      { status: "Hadir", guests: 2 },
      { status: "Hadir", guests: 1 },
      { status: "Masih Ragu", guests: 2 },
      { status: "Tidak Hadir", guests: 0 },
    ];

    const getRsvps = () => safeStorageGet(STORAGE_KEYS.rsvp, seed);

    const renderStats = (remoteStats = null) => {
      if (remoteStats) {
        $("#statHadir").textContent = remoteStats.hadir || 0;
        $("#statRagu").textContent = remoteStats.ragu || 0;
        $("#statTidak").textContent = remoteStats.tidak || 0;
        $("#statKursi").textContent = remoteStats.kursi || 0;
        return;
      }
      const list = getRsvps();
      let hadir = 0, ragu = 0, tidak = 0, kursi = 0;
      list.forEach((r) => {
        if (r.status === "Hadir") {
          hadir += 1;
          kursi += Number(r.guests || 1);
        } else if (r.status === "Masih Ragu") {
          ragu += 1;
        } else {
          tidak += 1;
        }
      });
      $("#statHadir").textContent = hadir;
      $("#statRagu").textContent = ragu;
      $("#statTidak").textContent = tidak;
      $("#statKursi").textContent = kursi;
    };

    applyRemoteRsvpStats = (stats) => renderStats(stats);
    renderStats();

    $("#rsvpForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#rsvpName").value.trim();
      if (!name) return;

      const phone = $("#rsvpPhone").value.trim();
      const status = ($("input[name='rsvpStatus']:checked") || {}).value || "Hadir";
      const session = $("#rsvpSession").value;
      const guests = status === "Tidak Hadir" ? 0 : Number($("#rsvpGuests").value || 1);
      const note = $("#rsvpNote").value.trim();

      const submitBtn = $("#rsvpForm button[type='submit']");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Menyimpan...";
      }

      const list = getRsvps();
      list.unshift({ name, phone, status, session, guests, note, ts: Date.now() });
      safeStorageSet(STORAGE_KEYS.rsvp, list);
      renderStats();

      let syncedToSheets = false;
      if (hasGasApi()) {
        try {
          const resp = await gasPost({
            action: "rsvp",
            name,
            phone,
            status,
            session,
            guests,
            note,
            source: currentGuestName !== "Tamu Undangan" ? "Link Personal" : "Web Undangan",
          });
          if (resp && resp.ok && resp.rsvpStats) {
            renderStats(resp.rsvpStats);
            syncedToSheets = true;
          }
        } catch {
          // Tetap tersimpan secara lokal
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Kirim Konfirmasi Kehadiran";
      }

      const msg = encodeURIComponent(
        `Halo William & Silmi, saya *${name}* mengonfirmasi RSVP pernikahan:\n` +
        `• Status: ${status}\n` +
        `• Sesi: ${session}\n` +
        `• Jumlah Tamu: ${guests || "-"} orang` +
        (note ? `\n• Catatan: ${note}` : "")
      );
      $("#rsvpWaLink").href = `https://wa.me/${CFG.whatsappNumber}?text=${msg}`;
      $("#rsvpSuccess").classList.add("show");
      showToast(syncedToSheets ? "RSVP tersimpan ke Google Sheets!" : "Konfirmasi RSVP berhasil tersimpan!");
    });
  }

  /* ----------------------------------------------------------------------
   * 10. Buku Tamu Digital (Wishes & Doa + Filter + Amin/Heart Likes)
   * ---------------------------------------------------------------------- */
  function setupWishes() {
    let activeFilter = "all";

    const getWishes = () => {
      const stored = safeStorageGet(STORAGE_KEYS.wishes, null);
      if (stored && Array.isArray(stored)) return stored;
      safeStorageSet(STORAGE_KEYS.wishes, CFG.initialWishes);
      return CFG.initialWishes.slice();
    };

    const getLikedMap = () => safeStorageGet(STORAGE_KEYS.likes, {});

    const renderList = () => {
      const mount = $("#wishesList");
      const all = getWishes();
      const liked = getLikedMap();
      const filtered = activeFilter === "all" ? all : all.filter((w) => w.status === activeFilter);

      mount.innerHTML = "";
      if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.style.cssText = "text-align:center;color:var(--ink-muted);font-size:0.84rem;padding:18px;";
        empty.textContent = "Belum ada ucapan pada kategori ini.";
        mount.appendChild(empty);
        return;
      }

      filtered.forEach((w) => {
        const card = document.createElement("article");
        card.className = "wish-card";

        const avatar = document.createElement("div");
        avatar.className = "wish-avatar";
        avatar.textContent = getInitials(w.name);

        const content = document.createElement("div");
        content.className = "wish-content";

        const top = document.createElement("div");
        top.className = "wish-top";

        const nameEl = document.createElement("span");
        nameEl.className = "wish-name";
        nameEl.textContent = w.name;

        const badge = document.createElement("span");
        const bCls = w.status === "Hadir" ? "hadir" : w.status === "Masih Ragu" ? "ragu" : "doa";
        badge.className = `wish-badge ${bCls}`;
        badge.textContent = w.status;

        top.append(nameEl, badge);

        const msg = document.createElement("p");
        msg.className = "wish-msg";
        msg.textContent = w.message;

        const meta = document.createElement("div");
        meta.className = "wish-meta";

        const time = document.createElement("span");
        time.textContent = formatRelativeTime(w.ts || w.time);

        const likeBtn = document.createElement("button");
        likeBtn.type = "button";
        likeBtn.className = `wish-like-btn ${liked[w.id] ? "liked" : ""}`;
        likeBtn.innerHTML = `<span>${liked[w.id] ? "♥" : "♡"}</span> <span>${w.likes || 0} Amin</span>`;
        likeBtn.addEventListener("click", () => {
          const likes = getLikedMap();
          const list = getWishes();
          const idx = list.findIndex((item) => item.id === w.id);
          if (idx === -1) return;
          let delta = 1;
          if (likes[w.id]) {
            delete likes[w.id];
            delta = -1;
            list[idx].likes = Math.max(0, (list[idx].likes || 1) - 1);
          } else {
            likes[w.id] = true;
            list[idx].likes = (list[idx].likes || 0) + 1;
          }
          safeStorageSet(STORAGE_KEYS.likes, likes);
          safeStorageSet(STORAGE_KEYS.wishes, list);
          renderList();

          if (hasGasApi()) {
            gasPost({ action: "like", id: w.id, delta }).catch(() => {});
          }
        });

        meta.append(time, likeBtn);
        content.append(top, msg, meta);
        card.append(avatar, content);
        mount.appendChild(card);
      });
    };

    applyRemoteWishes = (remoteWishes) => {
      safeStorageSet(STORAGE_KEYS.wishes, remoteWishes);
      renderList();
    };

    renderList();

    $("#wishForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#wishName").value.trim();
      const status = $("#wishStatus").value;
      const message = $("#wishMessage").value.trim();
      if (!name || !message) return;

      const submitBtn = $("#wishForm button[type='submit']");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Mengirim...";
      }

      const newWish = {
        id: `w_${Date.now()}`,
        name,
        status,
        message,
        ts: Date.now(),
        likes: 0,
      };

      let syncedToSheets = false;
      if (hasGasApi()) {
        try {
          const resp = await gasPost({ action: "wish", name, status, message });
          if (resp && resp.ok && resp.wish) {
            newWish.id = resp.wish.id;
            newWish.ts = resp.wish.ts;
            syncedToSheets = true;
          }
        } catch {
          // Tetap tersimpan lokal
        }
      }

      const list = getWishes();
      list.unshift(newWish);
      safeStorageSet(STORAGE_KEYS.wishes, list);
      $("#wishMessage").value = "";
      renderList();

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Kirim Ucapan & Doa";
      }
      showToast(syncedToSheets ? "Ucapan tersimpan ke Google Sheets!" : "Terima kasih atas ucapan & doanya!");
    });

    $$("[data-wish-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("[data-wish-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeFilter = btn.dataset.wishFilter;
        renderList();
      });
    });
  }

  /* ----------------------------------------------------------------------
   * 11. Amplop / Kado Digital (Bank, QRIS SVG, Alamat, WA Confirm)
   * ---------------------------------------------------------------------- */
  function buildStylizedQRSVG() {
    // QR emblem bergaya estetika Java Serenity (ganti dengan gambar QRIS asli di config.js)
    const pattern = [
      "1111111010101111111",
      "1000001001001000001",
      "1011101011101011101",
      "1011101000101011101",
      "1011101010101011101",
      "1000001011001000001",
      "1111111010101111111",
      "0000000011000000000",
      "1011011101011101011",
      "0110100010100101100",
      "1101101111011010111",
      "0000000010110100101",
      "1111111001101011010",
      "1000001010010100101",
      "1011101011101110110",
      "1011101001010011001",
      "1011101011011101101",
      "1000001000101010011",
      "1111111011010110101",
    ];
    let rects = "";
    pattern.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === "1") {
          rects += `<rect x="${x}" y="${y}" width="0.92" height="0.92" rx="0.16" fill="#4e1514"/>`;
        }
      }
    });
    return `<svg viewBox="-1 -1 21 21" xmlns="http://www.w3.org/2000/svg" aria-label="QRIS William dan Silmi">${rects}<rect x="7.5" y="7.5" width="4" height="4" rx="0.6" fill="#fbf8f3" stroke="#a68247" stroke-width="0.4"/><text x="9.5" y="10.2" font-size="2.2" font-family="serif" font-weight="bold" text-anchor="middle" fill="#6e211f">WS</text></svg>`;
  }

  function setupGifts() {
    const toggleBtn = $("#toggleGiftBtn");
    const drawer = $("#giftDrawer");
    const toggleText = $("#toggleGiftText");

    toggleBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      toggleText.textContent = open ? "Sembunyikan Amplop Digital" : "Buka Amplop / Kado Digital";
    });

    const bankMount = $("#bankCardsContainer");
    bankMount.innerHTML = "";
    CFG.gifts.accounts.forEach((acc, idx) => {
      const card = document.createElement("div");
      card.className = `bank-card ${idx % 2 === 1 ? "gold-variant" : ""}`;
      card.innerHTML = `
        <div class="bank-top">
          <div class="bank-chip"></div>
          <span class="bank-name"></span>
        </div>
        <p class="bank-number"></p>
        <p class="bank-holder"></p>
        <button type="button" class="btn-copy-light">Salin No. Rekening</button>
      `;
      card.querySelector(".bank-name").textContent = acc.bank;
      card.querySelector(".bank-number").textContent = acc.displayNumber;
      card.querySelector(".bank-holder").textContent = `a.n. ${acc.holder}`;
      card.querySelector(".btn-copy-light").addEventListener("click", () => {
        copyText(acc.number, `No. rekening ${acc.bank} disalin!`);
      });
      bankMount.appendChild(card);
    });

    // QRIS
    const qrisContent = CFG.gifts.qris.qrisImage
      ? `<img src="${CFG.gifts.qris.qrisImage}" alt="QRIS ${CFG.gifts.qris.merchantName}" />`
      : buildStylizedQRSVG();
    $("#qrisBox").innerHTML = qrisContent;
    $("#qrisZoomMount").innerHTML = qrisContent;
    const metaText = `${CFG.gifts.qris.merchantName} • NMID: ${CFG.gifts.qris.nmid}`;
    $("#qrisMeta").textContent = metaText;
    $("#qrisZoomMeta").textContent = metaText;

    const openQris = () => $("#qrisModal").classList.add("open");
    $("#qrisBox").addEventListener("click", openQris);
    $("#qrisBox").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openQris();
      }
    });

    // Physical Gift
    const phys = CFG.gifts.physical;
    $("#physicalGiftText").textContent = `Penerima: ${phys.receiver} (${phys.phone}) — ${phys.address}`;
    $("#copyAddressBtn").addEventListener("click", () => {
      copyText(`${phys.receiver} (${phys.phone}), ${phys.address}`, "Alamat kado berhasil disalin!");
    });

    // Konfirmasi Kado via Google Sheets & WhatsApp
    $("#giftConfirmForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const sender = $("#giftSender").value.trim();
      if (!sender) return;
      const method = $("#giftMethod").value;
      const amount = $("#giftAmount").value.trim();

      if (hasGasApi()) {
        gasPost({
          action: "gift",
          sender,
          method,
          amount,
          message: "",
        }).catch(() => {});
      }

      const text = encodeURIComponent(
        `Halo William & Silmi, saya *${sender}* telah mengirimkan tanda kasih:\n` +
        `• Tujuan: ${method}` +
        (amount ? `\n• Keterangan/Nominal: ${amount}` : "") +
        `\nSemoga berkah dan lancar acaranya ya!`
      );
      window.open(`https://wa.me/${CFG.whatsappNumber}?text=${text}`, "_blank", "noopener");
      showToast("Konfirmasi dicatat & membuka WhatsApp...");
    });
  }

  /* ----------------------------------------------------------------------
   * 12. Generator Link Personalisasi Nama Tamu
   * ---------------------------------------------------------------------- */
  function setupLinkGenerator() {
    const input = $("#genGuestInput");
    const output = $("#genResultUrl");
    const waBtn = $("#genWaBtn");

    const buildUrl = (name) => {
      const base = window.location.origin === "null"
        ? window.location.href.split("?")[0]
        : `${window.location.origin}${window.location.pathname}`;
      const clean = (name || "").trim();
      return clean ? `${base}?to=${encodeURIComponent(clean)}` : base;
    };

    const sync = () => {
      const guest = input.value.trim() || "Budi Santoso & Keluarga";
      const link = buildUrl(guest);
      output.value = link;
      const message = encodeURIComponent(
        `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\n` +
        `Kepada Yth. *${guest}*,\n\n` +
        `Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami:\n` +
        `*William & Silmi*\n${CFG.eventDayFull}\n\n` +
        `Silakan buka undangan digital melalui tautan berikut:\n${link}\n\n` +
        `Wassalamu'alaikum Warahmatullahi Wabarakatuh`
      );
      waBtn.href = `https://wa.me/?text=${message}`;
    };

    input.addEventListener("input", sync);
    $("#genCopyBtn").addEventListener("click", () => copyText(output.value, "Tautan personalisasi disalin!"));

    $$(".js-open-link-modal").forEach((btn) => {
      btn.addEventListener("click", () => {
        sync();
        $("#linkModal").classList.add("open");
      });
    });
  }

  /* ----------------------------------------------------------------------
   * 13. Modals, Scroll Reveal & Bottom Dock Scroll-Spy
   * ---------------------------------------------------------------------- */
  function setupModals() {
    const closeModal = (id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove("open");
      if (id === "videoModal") {
        stopFilmLoop();
        $("#videoPlayerMount").innerHTML = "";
      }
    };

    $$("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    $$(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) closeModal(bd.id);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        ["lightboxModal", "videoModal", "qrisModal", "linkModal"].forEach(closeModal);
      } else if ($("#lightboxModal").classList.contains("open")) {
        if (e.key === "ArrowLeft") openLightbox(currentLightboxIdx - 1);
        if (e.key === "ArrowRight") openLightbox(currentLightboxIdx + 1);
      }
    });
  }

  function setupScrollEffects() {
    const revealEls = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => obs.observe(el));

      // Scroll-spy for bottom dock
      const dockItems = $$(".dock-item");
      const sectionObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              dockItems.forEach((a) => a.classList.toggle("active", a.dataset.section === id));
            }
          });
        },
        { rootMargin: "-35% 0px -50% 0px" }
      );
      ["sectionCouple", "sectionEvent", "sectionGallery", "sectionRsvp", "sectionGift"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) sectionObs.observe(el);
      });
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ----------------------------------------------------------------------
   * Boot Application
   * ---------------------------------------------------------------------- */
  function init() {
    applyConfigContent();
    MusicEngine.init();
    setupCoverGate();
    setupSwayControls();
    initPetals();
    renderLoveStory();
    startCountdown();
    renderEvents();
    renderGallery();
    setupLightbox();
    setupVideoPlayer();
    setupRSVP();
    setupWishes();
    setupGifts();
    setupLinkGenerator();
    setupModals();
    setupScrollEffects();
    syncFromGoogleSheets();

    // Upaya autoplay halus bila browser mengizinkan
    setTimeout(() => {
      if (!MusicEngine.isPlaying && CFG.music.useCustomAudioFile) {
        MusicEngine.play(true);
      }
    }, 800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
