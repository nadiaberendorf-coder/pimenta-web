/* Si alguien entra por http://, lo mandamos a https:// (el candado) */
if (location.protocol === "http:" && /(^|\.)pimentaestudios\.com$/.test(location.hostname)) {
  location.replace("https://" + location.host + location.pathname + location.search + location.hash);
}
(function () {
  var d = window.PIMENTA || {};

  // 5491124845148 -> +54 9 11 2484-5148
  function lindoTel(n) {
    var x = n.match(/^549(11)(\d{4})(\d{4})$/);
    return x ? "+54 9 " + x[1] + " " + x[2] + "-" + x[3] : "+" + n;
  }

  /* --- Datos de contacto (vienen de js/datos.js) --- */
  var links = {
    whatsapp: d.whatsapp ? "https://wa.me/" + d.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(d.mensajeWhatsapp || "") : "",
    instagram: d.instagram ? "https://www.instagram.com/" + d.instagram.replace(/^@/, "") + "/" : "",
    mail: d.mail ? "mailto:" + d.mail : "",
    tour360: d.tour360 || "",
    visita: d.visita || "",
    reunion: d.reunion || "",
    google: d.google || ""
  };
  var textos = {
    whatsapp: d.whatsapp ? lindoTel(d.whatsapp.replace(/\D/g, "")) : "",
    instagram: d.instagram ? "@" + d.instagram.replace(/^@/, "") : "",
    mail: d.mail || "",
    sena: d.sena || "",
    googlePuntaje: d.googlePuntaje || "",
    googleResenas: d.googleResenas || ""
  };

  // Links: si el dato está cargado, el link apunta ahí; si no, lleva a Contacto
  document.querySelectorAll("[data-link]").forEach(function (el) {
    var url = links[el.getAttribute("data-link")];
    // mensaje de WhatsApp distinto según desde dónde escriben; con data-evento va el pedido de presupuesto para completar
    var evento = el.hasAttribute("data-evento") && d.mensajeEvento;
    // data-evento="Taller o clase" deja escrito el tipo de evento
    if (evento && el.getAttribute("data-evento")) evento = evento.replace("Tipo de evento: ", "Tipo de evento: " + el.getAttribute("data-evento"));
    var msg = evento || el.getAttribute("data-msg");
    if (url && el.getAttribute("data-link") === "whatsapp" && msg) {
      url = "https://wa.me/" + d.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(msg);
    }
    if (url && el.getAttribute("data-link") === "mail" && evento) {
      url += "?subject=" + encodeURIComponent("Presupuesto para un evento") + "&body=" + encodeURIComponent(evento.replace(/\n/g, "\r\n"));
    }
    if (url) {
      el.href = url;
      if (url.indexOf("http") === 0) { el.target = "_blank"; el.rel = "noopener"; }
    }
  });
  // Textos visibles: reemplazan el [completar]
  document.querySelectorAll("[data-texto]").forEach(function (el) {
    var t = textos[el.getAttribute("data-texto")];
    if (t) { el.textContent = t; el.classList.remove("completar"); }
  });
  // Avisos que se ocultan cuando el dato ya está cargado
  document.querySelectorAll("[data-si-falta]").forEach(function (el) {
    if (links[el.getAttribute("data-si-falta")]) el.remove();
  });

  /* --- Tabla de precios (la arma js/precios.js; en index.html ya viene escrita) --- */
  var precios = window.PIMENTA_PRECIOS && window.PIMENTA_PRECIOS(d);
  var cuerpo = document.getElementById("tabla-precios");
  if (precios && cuerpo && precios.filas.length) cuerpo.innerHTML = precios.filas.join("");
  if (precios && precios.desde) document.querySelectorAll(".hero-desde").forEach(function (el) { el.textContent = precios.desde; });

  // Cuenta regresiva del precio web (solo si se cargó una fecha)
  var cuenta = document.getElementById("cuenta");
  if (cuenta && d.precioWebHasta) {
    var fin = new Date(d.precioWebHasta + "T23:59:59-03:00");
    var dias = Math.ceil((fin - new Date()) / 86400000);
    if (dias > 0) {
      cuenta.textContent = dias === 1 ? "El precio web termina hoy" : "El precio web termina en " + dias + " días";
      cuenta.hidden = false;
    }
  }

  // Cantidad de reseñas de Google: solo si está cargada
  var cant = document.querySelector(".google-cant");
  if (cant && d.googleResenas) cant.hidden = false;

  /* --- Calendly: el calendario se abre encima de la página, sin salir de la web --- */
  var turnos = d.calendlyTurnos || {};
  var rangoDeHoras = function (h) { h = Number(h); return h >= 9 ? "9-12" : h >= 5 ? "5-8" : "1-4"; };
  var elegir = document.getElementById("elegir-horas");
  // Si el calendario no aparece, ofrecemos WhatsApp. El aviso se va solo cuando Calendly avisa que cargó.
  var aviso, avisoTimer;
  var sacarAviso = function () { clearTimeout(avisoTimer); if (aviso) { aviso.remove(); aviso = null; } };
  var esperarCalendario = function (ms) {
    sacarAviso();
    if (!d.whatsapp) return;
    avisoTimer = setTimeout(function () {
      // Va adentro de la ventana de Calendly: mientras está abierta, todo lo de afuera no se puede tocar
      var ventana = document.querySelector(".calendly-overlay");
      if (ms && !ventana) return; // ya la cerraron
      aviso = document.createElement("div");
      aviso.className = "aviso"; aviso.setAttribute("role", "status");
      aviso.innerHTML = '<p>¿No se abrió el calendario? <a target="_blank" rel="noopener">Escribinos por WhatsApp</a></p><button type="button" aria-label="Cerrar este aviso">×</button>';
      aviso.querySelector("a").href = "https://wa.me/" + d.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent("Hola PIMENTA, quiero reservar y no se me abre el calendario. Día y horas: ");
      aviso.querySelector("button").addEventListener("click", sacarAviso);
      // antes de la × de Calendly, para que también se llegue con el teclado
      if (ventana) ventana.insertBefore(aviso, ventana.querySelector(".calendly-popup-close"));
      else document.body.appendChild(aviso);
    }, ms);
  };
  window.addEventListener("message", function (e) {
    if (e.origin === "https://calendly.com" && e.data && String(e.data.event).indexOf("calendly.") === 0) sacarAviso();
  });
  var abrirUrl = function (url, directo) {
    url = url + (url.indexOf("?") > -1 ? "&" : "?") + "hide_gdpr_banner=1";
    if (!directo && !window.PIMENTA_VISTA_PREVIA && window.Calendly && window.Calendly.initPopupWidget) { window.Calendly.initPopupWidget({ url: url }); esperarCalendario(12000); return; }
    // sin "noopener" para saber si la pestaña se abrió (con esa opción el navegador no lo dice)
    var pestana = window.open(url, "_blank");
    if (pestana) pestana.opener = null;
    else if (!window.PIMENTA_VISTA_PREVIA) esperarCalendario(0);
  };
  var abrirCalendly = function (e) {
    if (!d.calendly) return;
    var directo = e.currentTarget.getAttribute("data-calendly") === "directo";
    var horas = e.currentTarget.getAttribute("data-horas");
    // Si el botón ya sabe cuántas horas (tabla de tarifas), abre el turno correcto con esas horas ya marcadas
    if (horas && turnos[rangoDeHoras(horas)]) { e.preventDefault(); abrirUrl(turnos[rangoDeHoras(horas)] + "?duration=" + Number(horas) * 60, directo); return; }
    // Si hay turnos por horas y existe el cuadro "¿Cuántas horas?", pregunta primero
    if (elegir && turnos["1-4"] && turnos["5-8"] && turnos["9-12"]) {
      e.preventDefault(); elegir.setAttribute("data-directo", directo ? "1" : "");
      if (typeof elegir.showModal === "function") elegir.showModal(); else elegir.setAttribute("open", "");
      return;
    }
    var url = d.calendly + (d.calendly.indexOf("?") > -1 ? "&" : "?") + "hide_gdpr_banner=1";
    if (window.Calendly && window.Calendly.initPopupWidget) { e.preventDefault(); window.Calendly.initPopupWidget({ url: url }); return; }
    // si el widget no cargó (o estamos en la vista previa), se abre en una pestaña nueva
    if (window.PIMENTA_VISTA_PREVIA || e.currentTarget.getAttribute("data-calendly") === "directo") { e.preventDefault(); window.open(url, "_blank", "noopener"); }
  };
  document.querySelectorAll("[data-calendly]").forEach(function (a) { a.addEventListener("click", abrirCalendly); });
  if (elegir) {
    elegir.querySelectorAll("[data-rango]").forEach(function (b) {
      b.addEventListener("click", function () { var directo = elegir.getAttribute("data-directo") === "1"; elegir.close ? elegir.close() : elegir.removeAttribute("open"); abrirUrl(turnos[b.getAttribute("data-rango")], directo); });
    });
    var cerrarElegir = elegir.querySelector(".elegir-cerrar");
    if (cerrarElegir) cerrarElegir.addEventListener("click", function () { elegir.close ? elegir.close() : elegir.removeAttribute("open"); });
    elegir.addEventListener("click", function (e) { if (e.target === elegir) { elegir.close ? elegir.close() : elegir.removeAttribute("open"); } });
  }

  /* --- Tour 360°: se carga recién cuando lo piden, para que la web sea rápida --- */
  var tourBoton = document.getElementById("tour-boton");
  var tourAbierto = false;
  // URL del tour, opcionalmente en una parada (kuula.co/share/<parada>/collection/<id>)
  function urlTour(parada) {
    var u = d.tour360 || "";
    return parada ? u.replace("share/collection/", "share/" + parada + "/collection/") : u;
  }
  function abrirTour(parada) {
    if (typeof parada !== "string") parada = "";
    if (!d.tour360) return;
    var url = urlTour(parada);
    if (window.PIMENTA_VISTA_PREVIA) { window.open(url, "_blank"); return; }
    var marco = document.getElementById("tour-marco");
    if (tourAbierto) {
      var f0 = marco.querySelector("iframe");
      if (f0 && parada) { f0.src = url; enfocarTour(marco); return; }
      window.open(url, "_blank"); return;
    }
    var f = document.createElement("iframe");
    f.src = url;
    f.title = "Tour virtual 360° de PIMENTA Estudios";
    f.allow = "xr-spatial-tracking; gyroscope; accelerometer; fullscreen";
    f.allowFullscreen = true;
    marco.innerHTML = "";
    marco.classList.add("tour-marco--activo");
    marco.appendChild(f);
    tourAbierto = true;
    enfocarTour(marco);
    if (tourBoton) tourBoton.textContent = "Abrir en pantalla completa ↗";
  }
  // con teclado, el foco sigue desde el tour (no desde donde se tocó)
  function enfocarTour(marco) {
    marco.tabIndex = -1; marco.focus({ preventScroll: true });
    if (matchMedia("(max-width: 759px)").matches) marco.scrollIntoView({ behavior: "smooth", block: "center" }); // en el celular se ve el tour entero
  }
  // baja hasta el tour y lo abre (en una parada si se la pasan)
  var irTimer;
  function irAlTour(parada) {
    parada = parada || "";
    if (window.PIMENTA_VISTA_PREVIA) { abrirTour(parada); return; }
    document.getElementById("tour").scrollIntoView({ behavior: "smooth", block: "start" });
    if (tourAbierto && !parada) return; // ya está abierto: alcanza con bajar
    clearTimeout(irTimer);
    irTimer = setTimeout(function () { abrirTour(parada); }, 600);
  }
  if (tourBoton && d.tour360) {
    tourBoton.addEventListener("click", abrirTour);
    // si llegan desde otra página con #tour, se abre solo
    if (location.hash === "#tour" && !window.PIMENTA_VISTA_PREVIA) setTimeout(abrirTour, 900);
    // cada parada entra al tour en ese lugar
    document.querySelectorAll("[data-parada]").forEach(function (b) {
      b.addEventListener("click", function () { abrirTour(b.getAttribute("data-parada")); });
    });
    // accesos al tour desde otras partes de la web (links; la foto principal de la portada se maneja con el visor)
    document.querySelectorAll("a[data-tour]").forEach(function (a) {
      var parada = a.getAttribute("data-tour") || "";
      if (window.PIMENTA_VISTA_PREVIA) { a.href = urlTour(parada); a.target = "_blank"; a.rel = "noopener"; return; }
      a.addEventListener("click", function (e) { e.preventDefault(); irAlTour(parada); });
    });
  } else if (tourBoton) {
    document.getElementById("tour").hidden = true;
    document.querySelectorAll("a[data-tour]").forEach(function (a) { a.remove(); });
    document.querySelectorAll(".hero-nota b").forEach(function (b) { b.remove(); });
    document.querySelectorAll(".hf-360").forEach(function (s) { s.remove(); });
    document.querySelectorAll(".hf[data-tour]").forEach(function (f) { f.removeAttribute("data-tour"); });
  }

  /* --- Pestañas de "Todo incluido" --- */
  var tabs = document.querySelectorAll('.pestanas [role="tab"]');
  tabs.forEach(function (tab, i) {
    tab.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var j = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
      tabs[j].focus(); tabs[j].click();
    });
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        var activo = t === tab;
        t.setAttribute("aria-selected", activo);
        t.tabIndex = activo ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !activo;
      });
    });
  });

  /* --- Galería: ver foto grande --- */
  var visor = document.getElementById("visor");
  var visorImg = document.getElementById("visor-img");
  var hayVisor = !!(visor && visor.showModal);
  if (hayVisor) {
    // cada galería es una serie: con el visor abierto se pasa de foto deslizando o con las flechas
    var pista = document.getElementById("visor-pista");
    var serie = [], actual = 0, tacto = null;
    var mostrar = function (i) {
      actual = (i + serie.length) % serie.length;
      var img = serie[actual];
      visorImg.src = img.currentSrc || img.src;
      visorImg.alt = img.alt;
    };
    document.querySelectorAll(".galeria, .destacados, .ev-fotos, .ev-tipos").forEach(function (g) {
      var imgs = Array.prototype.slice.call(g.querySelectorAll("button img"));
      g.querySelectorAll("button").forEach(function (b, i) {
        b.addEventListener("click", function () {
          serie = imgs; mostrar(i);
          if (pista) pista.textContent = "Deslizá para ver otra · tocá para cerrar";
          visor.showModal();
        });
      });
    });
    visor.addEventListener("touchstart", function (e) { tacto = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    visor.addEventListener("touchend", function (e) {
      if (!tacto) return;
      var dx = e.changedTouches[0].clientX - tacto.x, dy = e.changedTouches[0].clientY - tacto.y; tacto = null;
      if (Math.abs(dx) > 40 && serie.length > 1) { e.preventDefault(); mostrar(actual + (dx < 0 ? 1 : -1)); }
      // el toque cierra acá mismo: después de deslizar, el navegador puede no mandar el "click"
      else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { e.preventDefault(); visor.close(); }
    });
    visor.addEventListener("keydown", function (e) {
      if (serie.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); mostrar(actual + (e.key === "ArrowRight" ? 1 : -1)); }
    });
    visor.addEventListener("click", function () { visor.close(); });
    visor.addEventListener("close", function () { serie = []; if (pista) pista.textContent = "Tocá en cualquier lado para cerrar"; });
  }
  // las fotos de la portada: la principal abre el tour, las demás se ven en grande
  document.querySelectorAll(".hf").forEach(function (f) {
      var esTour = f.hasAttribute("data-tour") && d.tour360;
      if (!esTour && !hayVisor) return;
      f.setAttribute("role", "button"); f.tabIndex = 0; f.setAttribute("aria-label", esTour ? "Recorrer el estudio en 360°" : "Ver la foto en grande");
      var abrir = function () {
        if (esTour) { irAlTour(f.getAttribute("data-tour") || ""); return; }
        var img = f.querySelector("img"); visorImg.src = img.currentSrc || img.src; visorImg.alt = img.alt; visor.showModal();
      };
      f.addEventListener("click", abrir);
      f.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); } });
  });

  /* --- Plano en grande: el mismo dibujo, para recorrer con el dedo --- */
  var planoGrande = document.getElementById("plano-grande");
  var planoAbrir = document.getElementById("plano-abrir");
  if (planoGrande && planoGrande.showModal && planoAbrir) {
    var lienzo = planoGrande.querySelector(".plano-lienzo");
    var abrirPlano = function () {
      if (!lienzo.firstChild) {
        var copia = document.querySelector(".plano svg").cloneNode(true);
        copia.removeAttribute("aria-labelledby"); copia.setAttribute("aria-label", "Plano de PIMENTA Estudios");
        copia.querySelectorAll("[id]").forEach(function (n) { n.removeAttribute("id"); });
        lienzo.appendChild(copia);
      }
      planoGrande.showModal();
      lienzo.scrollLeft = (lienzo.scrollWidth - lienzo.clientWidth) / 2;
    };
    planoAbrir.addEventListener("click", abrirPlano);
    document.querySelector(".plano svg").addEventListener("click", function () { if (planoAbrir.offsetParent) abrirPlano(); });
    planoGrande.querySelector("button").addEventListener("click", function () { planoGrande.close(); });
    planoGrande.addEventListener("click", function (e) { if (e.target === planoGrande) planoGrande.close(); });
  } else if (planoAbrir) { planoAbrir.hidden = true; }

  /* --- En el celular, el botón de WhatsApp se corre mientras pasa sobre los precios --- */
  var flotante = document.querySelector(".whatsapp");
  var tablaPrecios = document.querySelector(".tabla-precios");
  if (flotante && tablaPrecios && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      flotante.classList.toggle("whatsapp--corrido", es[es.length - 1].isIntersecting);
    }, { rootMargin: "-80% 0px 0px 0px" }).observe(tablaPrecios);
  }

  /* --- Menú del celular --- */
  var boton = document.getElementById("menu-boton");
  var menu = document.getElementById("menu");
  function cerrarMenu() {
    menu.classList.remove("abierto");
    boton.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    boton.textContent = "Menú";
  }
  if (boton) {
    boton.addEventListener("click", function () {
      var abierto = menu.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", abierto);
      boton.textContent = abierto ? "Cerrar" : "Menú";
      document.body.style.overflow = abierto ? "hidden" : "";
    });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", cerrarMenu); });
  }

  /* --- Aparición suave al hacer scroll (solo lo que está más abajo de la primera pantalla) --- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revelables = document.querySelectorAll(".cab, .presenta-texto, .presenta-acciones, .specs, .ficha, .plano-bloque > *, .tour, .luz, .panel, .pestanas, .tarifas > *, .condiciones, .evento, .galeria figure, .ev-tipo, .pasos li, .calendly, .visita, .faq, .ubicacion > *, .contacto");
  if ("IntersectionObserver" in window && !reduce) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    revelables.forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("pre"); obs.observe(el); }
    });
  }

  /* --- Portada: entra despacio cuando cargaron las tipografías --- */
  var entrar = function () { requestAnimationFrame(function () { document.documentElement.classList.add("in"); }); };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(entrar, entrar); }
  else { window.addEventListener("load", entrar); }
  setTimeout(entrar, 900);
  var fecha = document.getElementById("hero-fecha");
  if (fecha) { var hoy = new Date(); fecha.textContent = hoy.getFullYear() + "/" + ("0" + (hoy.getMonth() + 1)).slice(-2); }

  /* --- Barra: toma fondo al bajar, y se aclara cuando pasa por encima del bloque oscuro de contacto --- */
  var barra = document.querySelector(".barra");
  var oscuras = document.querySelectorAll(".oscura");
  if (barra) {
    var ocupado = false;
    var pintarBarra = function () {
      var clara = false;
      oscuras.forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.top <= 40 && r.bottom >= 40) clara = true;
      });
      barra.classList.toggle("barra--clara", clara);
      barra.classList.toggle("barra--fondo", window.scrollY > 24);
      ocupado = false;
    };
    window.addEventListener("scroll", function () {
      if (ocupado) return;
      ocupado = true;
      requestAnimationFrame(pintarBarra);
    }, { passive: true });
    pintarBarra();
  }

  /* --- Flechas de botones y links: se separan en un span para moverse al pasar el mouse --- */
  document.querySelectorAll(".btn, .link, .hero-cta, .pie-datos a, .hero-pie .p4, .menu a").forEach(function (el) {
    if (el.querySelector(".fl")) return;
    var n = el.lastChild;
    if (!n || n.nodeType !== 3) return;
    var m = n.nodeValue.match(/^([\s\S]*?)\s*([→↗↑])\s*([)\]])?\s*$/);
    if (!m) return;
    n.nodeValue = m[1] + (m[1] && !/\s$/.test(m[1]) ? " " : "");
    var s = document.createElement("span");
    s.className = "fl" + (m[2] === "↗" ? " fl-ne" : m[2] === "↑" ? " fl-n" : "");
    s.textContent = m[2];
    el.appendChild(s);
    if (m[3]) el.appendChild(document.createTextNode(" " + m[3]));
  });

  /* --- Con mouse: la portada sigue al puntero, las fotos se inclinan y hay un cursor propio --- */
  var conMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (conMouse && !reduce) {
    // portada: las fotos y las palabras se corren apenas según dónde está el mouse
    var stage = document.querySelector(".hero-stage");
    var heroVisible = true;
    if (stage && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; }).observe(stage);
    }
    if (stage) {
      window.addEventListener("mousemove", function (e) {
        if (!heroVisible) return;
        stage.style.setProperty("--mx", (e.clientX / window.innerWidth - .5).toFixed(3));
        stage.style.setProperty("--my", (e.clientY / window.innerHeight - .5).toFixed(3));
      }, { passive: true });
    }
    // fotos que se inclinan hacia el mouse
    document.querySelectorAll(".hf-img, .galeria button").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
      }, { passive: true });
      el.addEventListener("mouseleave", function () { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
    });
    // cursor propio: punto + el ° de PIMENTA que lo sigue con un poco de retraso
    var cur = document.createElement("div");
    cur.className = "cursor"; cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<span class="cursor-punto"></span><span class="cursor-aro" data-texto="+"></span>';
    document.body.appendChild(cur);
    document.documentElement.classList.add("cursor-propio");
    var punto = cur.firstChild, aro = cur.lastChild, mx = -100, my = -100, ax = -100, ay = -100;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      punto.style.transform = "translate(" + mx + "px," + my + "px)";
      cur.classList.add("cursor--visible");
      var t = e.target;
      var sobre = t.closest ? t.closest("a, button, summary, [role=tab], [role=button], .galeria figure, .paradas li") : null;
      var foto = t.closest ? t.closest(".galeria figure, .hf, .paradas li") : null;
      cur.classList.toggle("cursor--sobre", !!sobre);
      cur.classList.toggle("cursor--foto", !!foto);
      cur.classList.toggle("cursor--oculto", t.tagName === "IFRAME");
      if (foto) aro.setAttribute("data-texto", foto.closest(".paradas") || foto.hasAttribute("data-tour") ? "360°" : "+");
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () { cur.classList.remove("cursor--visible"); });
    (function seguir() {
      ax += (mx - ax) * .16; ay += (my - ay) * .16;
      aro.style.transform = "translate(" + ax.toFixed(1) + "px," + ay.toFixed(1) + "px)";
      requestAnimationFrame(seguir);
    })();
  }

  /* --- Año del pie --- */
  var anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();
})();
