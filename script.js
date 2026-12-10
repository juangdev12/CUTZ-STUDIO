document.addEventListener('DOMContentLoaded', function() {
  const SUPABASE_URL = 'https://turklfcpoaqzaouzesms.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_23pXoL6f2kdizx2iaJvoeQ_XzSmzaJH';
  const supabaseClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
  const TZ_ARG = 'America/Argentina/Buenos_Aires';

  function $(s) { return document.querySelector(s); }
  function $$(s) { return document.querySelectorAll(s); }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getTodayArgStr() {
    return new Date().toLocaleDateString('en-CA', { timeZone: TZ_ARG });
  }

  function addDaysToYmd(ymd, days) {
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
    return dt.toISOString().slice(0, 10);
  }

  function formatReadableDate(ymd) {
    if (!ymd || !ymd.includes('-')) return '';
    const [y, m, d] = ymd.split('-').map(Number);
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    const formatted = dt.toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  /* ==========================================
     PROGRESO DE SCROLL Y HEADER
     ========================================== */
  const siteHeader = $('#site-header');
  const scrollProgress = $('#scroll-progress');
  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 16);
    }
    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      scrollProgress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
  }

  window.addEventListener('scroll', function() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  /* ==========================================
     REVELADOS PROGRESIVOS
     ========================================== */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = Array.from($$('[data-reveal]'));

  function revealPassedItems() {
    const thresholdY = window.innerHeight + 90;
    for (let i = revealItems.length - 1; i >= 0; i--) {
      const el = revealItems[i];
      if (el.classList.contains('is-visible')) {
        revealItems.splice(i, 1);
        continue;
      }
      if (el.getBoundingClientRect().top < thresholdY) {
        el.classList.add('is-visible');
        revealItems.splice(i, 1);
      }
    }
  }

  if (!prefersReduced && 'IntersectionObserver' in window && revealItems.length > 0) {
    document.documentElement.classList.add('has-motion');
    const revealObserver = new IntersectionObserver(function(entries, obs) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.01,
      rootMargin: '0px 0px 90px 0px'
    });

    revealPassedItems();
    revealItems.forEach(function(el) {
      revealObserver.observe(el);
    });
    window.addEventListener('scroll', revealPassedItems, { passive: true });
  } else {
    revealItems.forEach(function(el) {
      el.classList.add('is-visible');
    });
  }

  /* ==========================================
     DOCK MÓVIL CONTEXTUAL
     ========================================== */
  const mobileDock = $('#mobile-dock');
  const heroActions = $('#hero-actions');
  const reservasSection = $('#reservas');

  if (mobileDock && heroActions && reservasSection && 'IntersectionObserver' in window) {
    let heroPassed = false;
    let bookingInView = false;

    function syncMobileDock() {
      const show = heroPassed && !bookingInView;
      mobileDock.classList.toggle('is-visible', show);
    }

    const heroObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        heroPassed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        syncMobileDock();
      });
    }, { threshold: 0 });

    const bookingObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        bookingInView = entry.isIntersecting;
        syncMobileDock();
      });
    }, { threshold: 0.12 });

    heroObserver.observe(heroActions);
    bookingObserver.observe(reservasSection);
  }

  /* ==========================================
     MENÚ MÓVIL
     ========================================== */
  const toggleBtn = $('#bg');
  const mobileMenu = $('#menu');

  function setMenuOpen(open) {
    if (!toggleBtn || !mobileMenu) return;
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
  }

  if (toggleBtn && mobileMenu) {
    toggleBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.addEventListener('click', function(e) {
      if (e.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('click', function(e) {
      if (!mobileMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    });

    window.addEventListener('resize', function() {
      if (window.innerWidth >= 860) setMenuOpen(false);
    });
  }

  /* ==========================================
     CARRUSEL AUTOMÁTICO Y TÁCTIL DE TRABAJOS
     ========================================== */
  const carruselViewport = $('#carrusel-viewport');
  const carruselTrack = $('#autoCarrusel');
  const carruselPrev = $('#carrusel-prev');
  const carruselNext = $('#carrusel-next');
  let autoScrollTimer = null;
  let resumeScrollTimer = null;

  function getCarouselStep() {
    if (!carruselTrack) return 320;
    const firstItem = carruselTrack.querySelector('.carrusel-item');
    return firstItem ? firstItem.offsetWidth + 16 : 320;
  }

  function advanceCarousel(direction) {
    if (!carruselViewport) return;
    const step = getCarouselStep();
    const maxScroll = carruselViewport.scrollWidth - carruselViewport.clientWidth;
    if (direction > 0) {
      if (carruselViewport.scrollLeft >= maxScroll - 8) {
        carruselViewport.scrollTo({ left: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      } else {
        carruselViewport.scrollBy({ left: step, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    } else {
      if (carruselViewport.scrollLeft <= 8) {
        carruselViewport.scrollTo({ left: maxScroll, behavior: prefersReduced ? 'auto' : 'smooth' });
      } else {
        carruselViewport.scrollBy({ left: -step, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }
  }

  function stopAutoCarousel() {
    clearInterval(autoScrollTimer);
    clearTimeout(resumeScrollTimer);
    autoScrollTimer = null;
  }

  function startAutoCarousel() {
    if (!carruselViewport || prefersReduced || autoScrollTimer) return;
    autoScrollTimer = setInterval(function() {
      if (lightbox && lightbox.open) return;
      advanceCarousel(1);
    }, 3000);
  }

  function scheduleResumeCarousel() {
    stopAutoCarousel();
    if (prefersReduced) return;
    resumeScrollTimer = setTimeout(startAutoCarousel, 3500);
  }

  if (carruselViewport) {
    carruselViewport.addEventListener('touchstart', stopAutoCarousel, { passive: true });
    carruselViewport.addEventListener('pointerdown', stopAutoCarousel, { passive: true });
    carruselViewport.addEventListener('mouseenter', stopAutoCarousel);
    carruselViewport.addEventListener('focusin', stopAutoCarousel);

    carruselViewport.addEventListener('touchend', scheduleResumeCarousel, { passive: true });
    carruselViewport.addEventListener('pointerup', scheduleResumeCarousel, { passive: true });
    carruselViewport.addEventListener('mouseleave', scheduleResumeCarousel);
    carruselViewport.addEventListener('focusout', scheduleResumeCarousel);

    if (carruselPrev) {
      carruselPrev.addEventListener('click', function() {
        stopAutoCarousel();
        advanceCarousel(-1);
        scheduleResumeCarousel();
      });
    }

    if (carruselNext) {
      carruselNext.addEventListener('click', function() {
        stopAutoCarousel();
        advanceCarousel(1);
        scheduleResumeCarousel();
      });
    }

    startAutoCarousel();
  }

  /* ==========================================
     LIGHTBOX DE GALERÍA
     ========================================== */
  const lightbox = $('#photo-lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxCounter = $('#lightbox-counter');
  const galleryTriggers = Array.from($$('.gallery-trigger'));
  let currentPhotoIdx = 0;

  if (lightbox && lightboxImg && galleryTriggers.length > 0) {
    const photos = galleryTriggers.map(function(btn) {
      const img = btn.querySelector('img');
      const figure = btn.closest('figure');
      const capEl = figure ? figure.querySelector('figcaption') : null;
      return {
        src: img ? img.getAttribute('src') : '',
        alt: img ? img.getAttribute('alt') : '',
        caption: capEl ? capEl.textContent.trim() : ''
      };
    });

    function showPhoto(index) {
      currentPhotoIdx = (index + photos.length) % photos.length;
      const item = photos[currentPhotoIdx];
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      if (lightboxCaption) {
        lightboxCaption.textContent = item.caption || item.alt;
      }
      if (lightboxCounter) {
        lightboxCounter.textContent = (currentPhotoIdx + 1) + ' / ' + photos.length;
      }
    }

    galleryTriggers.forEach(function(btn, idx) {
      btn.addEventListener('click', function() {
        stopAutoCarousel();
        showPhoto(idx);
        if (typeof lightbox.showModal === 'function') {
          lightbox.showModal();
        }
      });
    });

    const prevBtn = $('#lightbox-prev');
    const nextBtn = $('#lightbox-next');
    const closeBtn = $('#lightbox-close');

    if (prevBtn) prevBtn.addEventListener('click', function() { showPhoto(currentPhotoIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function() { showPhoto(currentPhotoIdx + 1); });
    if (closeBtn) closeBtn.addEventListener('click', function() { lightbox.close(); });

    lightbox.addEventListener('close', scheduleResumeCarousel);

    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowLeft') showPhoto(currentPhotoIdx - 1);
      if (e.key === 'ArrowRight') showPhoto(currentPhotoIdx + 1);
    });

    let touchStartX = 0;
    lightbox.addEventListener('touchstart', function(e) {
      if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function(e) {
      if (e.changedTouches.length !== 1) return;
      const diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 45) {
        showPhoto(diff > 0 ? currentPhotoIdx - 1 : currentPhotoIdx + 1);
      }
    }, { passive: true });
  }

  /* ==========================================
     SELECTOR DE SERVICIO Y ENLACE DESDE CARTA
     ========================================== */
  const serviceSelect = $('#s');
  const serviceOptions = $$('.service-option');

  function selectService(serviceName) {
    if (!serviceName) return;
    if (serviceSelect) {
      serviceSelect.value = serviceName;
    }
    serviceOptions.forEach(function(btn) {
      const isMatch = btn.dataset.service === serviceName;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
  }

  serviceOptions.forEach(function(btn) {
    btn.addEventListener('click', function() {
      selectService(btn.dataset.service);
    });
  });

  $$('[data-select-service]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      const chosen = btn.getAttribute('data-select-service');
      selectService(chosen);
      if (reservasSection) {
        reservasSection.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  /* ==========================================
     SISTEMA DE RESERVAS (FRANJAS DE 30 MIN)
     ========================================== */
  const fechaInput = $('#fecha-input');
  const fechaLegible = $('#fecha-legible');
  const chipHoy = $('#chip-hoy');
  const chipManana = $('#chip-manana');
  const grillaHorarios = $('#grilla-horarios');
  const horaSeleccionadaInput = $('#hora-seleccionada');
  const bookingForm = $('#f');
  const feedbackEl = $('#booking-feedback');
  const submitBtn = $('#btn-submit-booking');
  const confirmationEl = $('#booking-confirmation');

  const HORARIOS_PREDETERMINADOS = [
    '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
    '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'
  ];

  function showFeedback(message, isInfo) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.classList.toggle('is-info', Boolean(isInfo));
    feedbackEl.hidden = false;
  }

  function clearFeedback() {
    if (!feedbackEl) return;
    feedbackEl.textContent = '';
    feedbackEl.hidden = true;
    feedbackEl.classList.remove('is-info');
  }

  const hoyArg = getTodayArgStr();
  let nextOpenDay = addDaysToYmd(hoyArg, 1);
  const [ny, nm, nd] = nextOpenDay.split('-').map(Number);
  const nextIsSunday = new Date(ny, nm - 1, nd).getDay() === 0;
  if (nextIsSunday) {
    nextOpenDay = addDaysToYmd(hoyArg, 2);
  }

  if (chipManana) {
    chipManana.textContent = nextIsSunday ? 'Lunes' : 'Mañana';
  }

  function syncDateUI(selectedYmd) {
    if (fechaLegible) {
      fechaLegible.textContent = formatReadableDate(selectedYmd);
    }
    if (chipHoy) {
      chipHoy.classList.toggle('active', selectedYmd === hoyArg);
    }
    if (chipManana) {
      chipManana.classList.toggle('active', selectedYmd === nextOpenDay);
    }
  }

  if (fechaInput) {
    fechaInput.min = hoyArg;
    fechaInput.value = hoyArg;
    syncDateUI(hoyArg);

    fechaInput.addEventListener('change', function() {
      clearFeedback();
      syncDateUI(this.value);
      cargarHorariosDisponibles(this.value);
    });

    if (chipHoy) {
      chipHoy.addEventListener('click', function() {
        clearFeedback();
        fechaInput.value = hoyArg;
        syncDateUI(hoyArg);
        cargarHorariosDisponibles(hoyArg);
      });
    }

    if (chipManana) {
      chipManana.addEventListener('click', function() {
        clearFeedback();
        fechaInput.value = nextOpenDay;
        syncDateUI(nextOpenDay);
        cargarHorariosDisponibles(nextOpenDay);
      });
    }

    cargarHorariosDisponibles(hoyArg);
  }

  async function cargarHorariosDisponibles(fechaSeleccionada) {
    if (!grillaHorarios || !fechaSeleccionada) return;

    grillaHorarios.innerHTML = '<p class="slots-status">Cargando horarios...</p>';
    if (horaSeleccionadaInput) horaSeleccionadaInput.value = '';

    const [anio, mes, dia] = fechaSeleccionada.split('-').map(Number);
    const fechaObj = new Date(anio, mes - 1, dia);
    const diaSemana = fechaObj.getDay();

    if (diaSemana === 0) {
      grillaHorarios.innerHTML = '<p class="slots-status is-closed">Los domingos el estudio permanece cerrado. Elegí otro día.</p>';
      return;
    }

    let franjasHorarias = [];

    if (supabaseClient) {
      try {
        const { data: configDia } = await supabaseClient
          .from('horarios_atencion')
          .select('turnos_json, activo')
          .eq('dia_semana', diaSemana)
          .maybeSingle();

        if (configDia && configDia.activo && configDia.turnos_json) {
          franjasHorarias = configDia.turnos_json;
        }
      } catch (e) {
        console.warn('No se pudo obtener la configuración de horarios, usando estándar.', e);
      }
    }

    if (franjasHorarias.length === 0) {
      franjasHorarias = HORARIOS_PREDETERMINADOS;
    }

    const hoyArgStr = getTodayArgStr();
    const esHoy = fechaSeleccionada === hoyArgStr;

    let horaActualMinutos = 0;
    if (esHoy) {
      const horaArgStr = new Date().toLocaleTimeString('en-GB', {
        timeZone: TZ_ARG,
        hour: '2-digit',
        minute: '2-digit'
      });
      const [hNow, mNow] = horaArgStr.split(':').map(Number);
      horaActualMinutos = hNow * 60 + mNow;
    }

    let turnosOcupados = [];

    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('turnos')
          .select('fecha_hora')
          .in('estado', ['confirmado', 'pendiente']);

        if (!error && data) {
          turnosOcupados = data.map(function(t) {
            const dateObj = new Date(t.fecha_hora);
            const dStr = dateObj.toLocaleDateString('en-CA', { timeZone: TZ_ARG });
            const hStr = dateObj.toLocaleTimeString('es-AR', {
              timeZone: TZ_ARG,
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            });
            return { fecha: dStr, hora: hStr };
          }).filter(function(t) {
            return t.fecha === fechaSeleccionada;
          }).map(function(t) {
            return t.hora;
          });
        }
      } catch (err) {
        console.error('Error al consultar turnos ocupados:', err);
      }
    }

    grillaHorarios.innerHTML = '';

    franjasHorarias.forEach(function(hora) {
      const btnHora = document.createElement('button');
      btnHora.type = 'button';
      btnHora.textContent = hora;
      btnHora.className = 'time-slot-btn';

      const [hSlot, mSlot] = hora.split(':').map(Number);
      const slotMinutos = hSlot * 60 + mSlot;
      const yaPasoElHorario = esHoy && slotMinutos <= horaActualMinutos;
      const estaOcupado = turnosOcupados.includes(hora);

      if (yaPasoElHorario || estaOcupado) {
        btnHora.disabled = true;
        btnHora.setAttribute('aria-disabled', 'true');
        btnHora.title = yaPasoElHorario ? 'Horario expirado' : 'Horario ocupado';
        btnHora.setAttribute('aria-label', hora + (yaPasoElHorario ? ' expirado' : ' ocupado'));
      } else {
        btnHora.setAttribute('aria-pressed', 'false');
        btnHora.setAttribute('aria-label', hora + ' disponible');
        btnHora.addEventListener('click', function() {
          $$('.time-slot-btn').forEach(function(b) {
            b.classList.remove('selected');
            if (!b.disabled) b.setAttribute('aria-pressed', 'false');
          });
          btnHora.classList.add('selected');
          btnHora.setAttribute('aria-pressed', 'true');
          if (horaSeleccionadaInput) horaSeleccionadaInput.value = hora;
          clearFeedback();
        });
      }

      grillaHorarios.appendChild(btnHora);
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      clearFeedback();

      const ultimaReserva = localStorage.getItem('cutz_last_booking');
      const ahora = Date.now();
      if (ultimaReserva && (ahora - Number(ultimaReserva) < 120000)) {
        showFeedback('Aguardá unos minutos antes de realizar otra reserva desde este dispositivo.', false);
        return;
      }

      const servicio = serviceSelect ? serviceSelect.value : '';
      const fecha = fechaInput ? fechaInput.value : '';
      const hora = horaSeleccionadaInput ? horaSeleccionadaInput.value : '';
      const nombreRaw = $('#n') ? $('#n').value.trim() : '';
      const telefonoRaw = $('#t') ? $('#t').value.trim() : '';

      if (!fecha) {
        showFeedback('Seleccioná una fecha para tu turno.', false);
        if (fechaInput) fechaInput.focus();
        return;
      }

      if (!hora) {
        showFeedback('Elegí una franja horaria disponible antes de confirmar.', false);
        return;
      }

      if (!nombreRaw) {
        showFeedback('Ingresá tu nombre y apellido para registrar el turno.', false);
        if ($('#n')) $('#n').focus();
        return;
      }

      if (!telefonoRaw || telefonoRaw.replace(/\D/g, '').length < 6) {
        showFeedback('Ingresá un número de teléfono o WhatsApp válido.', false);
        if ($('#t')) $('#t').focus();
        return;
      }

      const nombre = escapeHTML(nombreRaw);
      const telefono = escapeHTML(telefonoRaw);
      const fechaLocalObj = new Date(fecha + 'T' + hora + ':00-03:00');
      const isoString = fechaLocalObj.toISOString();
      const submitSpan = submitBtn ? submitBtn.querySelector('span') : null;

      if (submitBtn) {
        submitBtn.disabled = true;
        if (submitSpan) submitSpan.textContent = 'Confirmando turno...';
      }

      try {
        if (supabaseClient) {
          const { data: turnosExistentes } = await supabaseClient
            .from('turnos')
            .select('fecha_hora, estado')
            .in('estado', ['confirmado', 'pendiente']);

          const yaOcupado = (turnosExistentes || []).some(function(t) {
            const dateObj = new Date(t.fecha_hora);
            const dStr = dateObj.toLocaleDateString('en-CA', { timeZone: TZ_ARG });
            const hStr = dateObj.toLocaleTimeString('es-AR', {
              timeZone: TZ_ARG,
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            });
            return dStr === fecha && hStr === hora;
          });

          if (yaOcupado) {
            showFeedback('Ese horario acaba de ser reservado por otra persona. Elegí otra franja disponible.', false);
            await cargarHorariosDisponibles(fecha);
            return;
          }

          const { error } = await supabaseClient
            .from('turnos')
            .insert([{
              nombre: nombre,
              telefono: telefono,
              servicio: servicio,
              fecha_hora: isoString,
              estado: 'confirmado'
            }]);

          if (error) {
            showFeedback('No pudimos registrar el turno: ' + error.message, false);
            return;
          }
        }

        localStorage.setItem('cutz_last_booking', String(Date.now()));

        const fechaFormateada = formatReadableDate(fecha);
        const mensaje = encodeURIComponent(
          'Hola! Reservé un turno en Cutz Studio.\n\n' +
          'Nombre: ' + nombreRaw + '\n' +
          'Servicio: ' + servicio + '\n' +
          'Fecha: ' + fechaFormateada + '\n' +
          'Hora: ' + hora + ' hs'
        );
        const waUrl = 'https://wa.me/5492478516972?text=' + mensaje;

        if ($('#conf-nombre')) $('#conf-nombre').textContent = nombreRaw;
        if ($('#conf-servicio')) $('#conf-servicio').textContent = servicio;
        if ($('#conf-fecha')) $('#conf-fecha').textContent = fechaFormateada;
        if ($('#conf-hora')) $('#conf-hora').textContent = hora + ' hs';
        if ($('#conf-wa-link')) $('#conf-wa-link').href = waUrl;

        bookingForm.hidden = true;
        if (confirmationEl) confirmationEl.hidden = false;

        window.open(waUrl, '_blank', 'noopener');
        await cargarHorariosDisponibles(fecha);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          if (submitSpan) submitSpan.textContent = 'Confirmar y enviar por WhatsApp';
        }
      }
    });
  }

  const confNuevoBtn = $('#conf-nuevo');
  if (confNuevoBtn && bookingForm && confirmationEl) {
    confNuevoBtn.addEventListener('click', function() {
      confirmationEl.hidden = true;
      bookingForm.hidden = false;
      bookingForm.reset();
      selectService('Corte Degradado');
      if (fechaInput) {
        const hoyActual = getTodayArgStr();
        fechaInput.value = hoyActual;
        syncDateUI(hoyActual);
        cargarHorariosDisponibles(hoyActual);
      }
      clearFeedback();
    });
  }
});
