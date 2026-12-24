/* ========================================
   CASA DO NORTE SABOR DA ROÇA — Script Principal
   ======================================== */

(function () {
  'use strict';

  /* ---------- Elementos ---------- */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mainNav = document.getElementById('main-nav');
  const navLinks = mainNav ? mainNav.querySelectorAll('.header__link') : [];
  const footerAno = document.getElementById('footer-ano');
  const secoes = document.querySelectorAll('main > section[id]');
  let ultimoElementoFocado = null;

  /* ---------- Utilitários ---------- */
  function debounce(fn, atraso) {
    let timer;
    return function () {
      const contexto = this;
      const argumentos = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(contexto, argumentos);
      }, atraso);
    };
  }

  document.querySelectorAll('img').forEach(function (imagem) {
    imagem.addEventListener('error', function () {
      imagem.classList.add('imagem--indisponivel');
      imagem.alt = 'Imagem indisponível';
    });
  });

  /* Ponto de quebra do menu mobile — acompanha o CSS (max-width: 1023px). */
  var BREAKPOINT_MENU_MOBILE = 1024;

  function atualizarEstadoMenu(aberto) {
    if (!hamburgerBtn || !mainNav) {
      return;
    }

    hamburgerBtn.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    const menuMobile = window.innerWidth < BREAKPOINT_MENU_MOBILE;
    mainNav.setAttribute('aria-hidden', String(menuMobile && !aberto));

    if ('inert' in mainNav) {
      mainNav.inert = menuMobile && !aberto;
    }
  }

  /* ---------- Menu Mobile ---------- */
  function abrirMenu() {
    ultimoElementoFocado = document.activeElement;
    hamburgerBtn.classList.add('header__hamburger--ativo');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    mainNav.classList.add('header__nav--aberto');
    atualizarEstadoMenu(true);
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const primeiroLink = mainNav.querySelector('.header__link');
    if (primeiroLink) {
      primeiroLink.focus();
    }
  }

  function fecharMenu(restaurarFoco) {
    var deveRestaurarFoco = restaurarFoco !== false;
    hamburgerBtn.classList.remove('header__hamburger--ativo');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('header__nav--aberto');
    atualizarEstadoMenu(false);
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    if (deveRestaurarFoco && ultimoElementoFocado && typeof ultimoElementoFocado.focus === 'function') {
      ultimoElementoFocado.focus();
    }
    ultimoElementoFocado = null;
  }

  function toggleMenu() {
    const aberto = hamburgerBtn.getAttribute('aria-expanded') === 'true';
    aberto ? fecharMenu() : abrirMenu();
  }

  if (hamburgerBtn && mainNav) {
    atualizarEstadoMenu(false);
    hamburgerBtn.addEventListener('click', toggleMenu);

    /* Fecha o menu ao clicar em qualquer link (inclusive âncoras e WhatsApp). */
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (hamburgerBtn.getAttribute('aria-expanded') === 'true') {
          fecharMenu(false);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hamburgerBtn.getAttribute('aria-expanded') === 'true') {
        fecharMenu(true);
      }
    });

    document.addEventListener('click', function (e) {
      if (hamburgerBtn.getAttribute('aria-expanded') !== 'true') {
        return;
      }

      if (!mainNav.contains(e.target) && !hamburgerBtn.contains(e.target)) {
        fecharMenu(true);
      }
    });

    window.addEventListener('resize', debounce(function () {
      if (window.innerWidth >= BREAKPOINT_MENU_MOBILE && hamburgerBtn.getAttribute('aria-expanded') === 'true') {
        fecharMenu(false);
        return;
      }

      atualizarEstadoMenu(hamburgerBtn.getAttribute('aria-expanded') === 'true');
    }, 150));
  }

  /* ---------- Entrada suave e seção ativa ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const elementosRevelados = document.querySelectorAll('.diferencial-item, .categoria-card, .loja__conteudo, .carrossel, .avaliacao-card, .faq__atalho, .faq__item, .localizacao__card, .localizacao__mapa');

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    elementosRevelados.forEach(function (elemento) {
      elemento.classList.add('js-reveal');
    });

    const observadorEntrada = new IntersectionObserver(function (entradas, observer) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('js-reveal--visivel');
          observer.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.1 });

    elementosRevelados.forEach(function (elemento) {
      observadorEntrada.observe(elemento);
    });
  }

  if ('IntersectionObserver' in window && secoes.length && navLinks.length) {
    const observadorSecoes = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) {
          return;
        }

        const alvo = '#' + entrada.target.id;
        if (alvo === '#inicio') {
          navLinks.forEach(function (link) {
            link.removeAttribute('aria-current');
          });
          return;
        }

        const possuiLink = Array.prototype.some.call(navLinks, function (link) {
          return link.getAttribute('href') === alvo;
        });

        if (!possuiLink) {
          return;
        }

        navLinks.forEach(function (link) {
          if (link.getAttribute('href') === alvo) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-30% 0px -55% 0px' });

    secoes.forEach(function (secao) {
      observadorSecoes.observe(secao);
    });
  }

  /* ---------- Badge dinâmico de horário (fuso America/Sao_Paulo) ---------- */
  (function initStatusAberto() {
    const el = document.getElementById('status-aberto');
    const texto = document.getElementById('status-aberto-texto');
    if (!el || !texto || !Object.fromEntries) {
      return;
    }

    let relogio;
    try {
      relogio = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'long',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      });
      if (!relogio.formatToParts) return;
    } catch {
      // Sem suporte ao fuso da loja, mantém os horários fixos do HTML.
      return;
    }

    function exibir(estado, mensagem) {
      if (texto.textContent !== mensagem) {
        el.dataset.estado = estado;
        texto.textContent = mensagem;
      }
    }

    let timer;
    function atualizar() {
      const agora = new Date();
      const { weekday, hour, minute } = Object.fromEntries(
        relogio.formatToParts(agora).map(parte => [parte.type, parte.value])
      );
      const minutos = Number(hour) * 60 + Number(minute);
      const domingo = weekday === 'domingo';
      const diaUtil = !domingo && weekday !== 'sábado';

      if (minutos < 9 * 60) {
        exibir('fechado', 'Fechado agora, abre hoje às 9h');
      } else if (minutos >= (domingo ? 14 : 21) * 60) {
        exibir('fechado', 'Fechado agora, abre amanhã às 9h');
      } else if (diaUtil && minutos < 13 * 60 + 30) {
        exibir('aberto', 'Aberto agora, fecha às 13h30 (almoço)');
      } else if (diaUtil && minutos < 15 * 60) {
        exibir('almoco', 'Fechado para almoço, volta às 15h');
      } else {
        exibir('aberto', domingo ? 'Aberto agora, fecha às 14h' : 'Aberto agora, fecha às 21h');
      }

      // Sincroniza com a virada do minuto, mesmo ao retomar uma aba suspensa.
      clearTimeout(timer);
      timer = setTimeout(atualizar, 60000 - (agora.getTime() % 60000));
    }

    atualizar();
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) atualizar();
    });
    window.addEventListener('pageshow', function (evento) {
      if (evento.persisted) atualizar();
    });
  })();

  /* ---------- Barra fixa mobile (revela após a primeira dobra para não cortar o emblema) ---------- */
  (function initBarraMobile() {
    var barra = document.querySelector('.barra-mobile');
    var referenciaHero = document.querySelector('.hero__botoes') || document.querySelector('.hero');
    if (!barra || !referenciaHero) {
      return;
    }

    function aplicarEstado(visivel) {
      barra.classList.toggle('barra-mobile--visivel', visivel);
      var ehMobile = window.innerWidth < 768;
      barra.setAttribute('aria-hidden', String(ehMobile && !visivel));
      if ('inert' in barra) {
        barra.inert = ehMobile && !visivel;
      }
    }

    if ('IntersectionObserver' in window) {
      var observadorBarra = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          var passouDoHero = !entrada.isIntersecting && entrada.boundingClientRect.bottom < 0;
          aplicarEstado(passouDoHero);
        });
      }, { threshold: 0 });

      observadorBarra.observe(referenciaHero);
    } else {
      aplicarEstado(true);
    }

    window.addEventListener('resize', debounce(function () {
      aplicarEstado(barra.classList.contains('barra-mobile--visivel'));
    }, 150));
  })();

  /* ---------- Fallback resiliente do mapa ---------- */
  (function initMapa() {
    var mapaIframe = document.querySelector('.localizacao__mapa iframe');
    if (!mapaIframe) {
      return;
    }

    mapaIframe.addEventListener('error', function () {
      mapaIframe.classList.remove('is-loaded');
    });
  })();

  /* ---------- Ano automático no rodapé ---------- */
  if (footerAno) {
    footerAno.textContent = new Date().getFullYear();
  }

  /* ---------- Service Worker ---------- */
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(new URL('./sw.js', window.location.href), { scope: '/' })
        .catch(function () {
          // Ignora falha de registro em ambientes restritivos.
        });
    });
  }

  /* ---------- Carrossel acessível de fotos da loja ---------- */
  (function initCarrossel() {
    const carrossel = document.querySelector('.carrossel');
    if (!carrossel) {
      return;
    }

    const pista = carrossel.querySelector('.carrossel__slides');
    const slides = carrossel.querySelectorAll('.carrossel__slide');
    const btnAnterior = carrossel.querySelector('.carrossel__btn--anterior');
    const btnProximo = carrossel.querySelector('.carrossel__btn--proximo');
    const btnPausa = carrossel.querySelector('.carrossel__pausa');
    const pontos = carrossel.querySelectorAll('.carrossel__ponto');
    const status = document.getElementById('carrossel-status');
    const contador = document.getElementById('carrossel-contador');
    const totalSlides = slides.length;

    if (!pista || !totalSlides) {
      return;
    }

    let indiceAtual = 0;
    let arrastando = false;
    let inicioX = 0;
    let deslocamentoX = 0;
    let pausadoManual = false;

    function irParaSlide(indice) {
      if (indice < 0) indice = totalSlides - 1;
      if (indice >= totalSlides) indice = 0;
      indiceAtual = indice;
      pista.style.transform = 'translateX(-' + (indiceAtual * 100) + '%)';
      atualizarEstadoSlides();
    }

    function atualizarEstadoSlides() {
      pontos.forEach(function (ponto, i) {
        const ativo = i === indiceAtual;
        ponto.classList.toggle('carrossel__ponto--ativo', ativo);
        ponto.setAttribute('aria-current', String(ativo));
      });

      slides.forEach(function (slide, i) {
        const ativo = i === indiceAtual;
        if (ativo) {
          slide.removeAttribute('aria-hidden');
          if ('inert' in slide) slide.inert = false;
        } else {
          slide.setAttribute('aria-hidden', 'true');
          if ('inert' in slide) slide.inert = true;
        }
      });

      if (status) {
        status.textContent = 'Slide ' + (indiceAtual + 1) + ' de ' + totalSlides;
      }

      if (contador) {
        contador.textContent = (indiceAtual + 1) + ' / ' + totalSlides;
      }
    }

    if (btnAnterior && btnProximo) {
      btnAnterior.addEventListener('click', function () {
        irParaSlide(indiceAtual - 1);
      });
      btnProximo.addEventListener('click', function () {
        irParaSlide(indiceAtual + 1);
      });
    }

    pontos.forEach(function (ponto) {
      ponto.addEventListener('click', function () {
        const indice = parseInt(ponto.getAttribute('data-indice'), 10);
        if (!isNaN(indice)) {
          irParaSlide(indice);
        }
      });
    });

    /* Navegação por teclado (o carrossel recebe foco via tabindex="0") */
    carrossel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        irParaSlide(indiceAtual - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        irParaSlide(indiceAtual + 1);
      }
    });

    /* Swipe em touch (protegido contra divisão por zero) */
    pista.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches.length) return;
      arrastando = true;
      inicioX = e.touches[0].clientX;
      deslocamentoX = 0;
      pista.style.transition = 'none';
    }, { passive: true });

    pista.addEventListener('touchmove', function (e) {
      if (!arrastando) return;
      if (!pista.offsetWidth) return;
      if (!e.touches || !e.touches.length) return;
      deslocamentoX = e.touches[0].clientX - inicioX;
      const deslocamentoAtual = -(indiceAtual * 100) + (deslocamentoX / pista.offsetWidth * 100);
      pista.style.transform = 'translateX(' + deslocamentoAtual + '%)';
    }, { passive: true });

    pista.addEventListener('touchend', function () {
      if (!arrastando) return;
      arrastando = false;
      pista.style.transition = '';
      if (!pista.offsetWidth) {
        irParaSlide(indiceAtual);
        deslocamentoX = 0;
        return;
      }
      const limiar = pista.offsetWidth * 0.2;
      if (deslocamentoX < -limiar) {
        irParaSlide(indiceAtual + 1);
      } else if (deslocamentoX > limiar) {
        irParaSlide(indiceAtual - 1);
      } else {
        irParaSlide(indiceAtual);
      }
      deslocamentoX = 0;
    }, { passive: true });

    pista.addEventListener('touchcancel', function () {
      arrastando = false;
      pista.style.transition = '';
      irParaSlide(indiceAtual);
      deslocamentoX = 0;
    }, { passive: true });

    /* Pausar autoplay em hover/foco + botão pausar/retomar (WCAG 2.2.2) */
    let intervaloAutoPlay = null;
    let emHover = false;
    let emFoco = false;

    function podeTocar() {
      return !pausadoManual && !emHover && !emFoco;
    }

    function pararAutoPlay() {
      if (intervaloAutoPlay !== null) {
        clearInterval(intervaloAutoPlay);
        intervaloAutoPlay = null;
      }
    }

    function iniciarAutoPlay() {
      if (!podeTocar()) {
        return;
      }
      pararAutoPlay();
      intervaloAutoPlay = setInterval(function () {
        irParaSlide(indiceAtual + 1);
      }, 5000);
    }

    function sincronizarAutoPlay() {
      if (podeTocar()) {
        iniciarAutoPlay();
      } else {
        pararAutoPlay();
      }
    }

    function atualizarBtnPausa() {
      if (!btnPausa) return;
      btnPausa.setAttribute('aria-pressed', String(pausadoManual));
      btnPausa.setAttribute('aria-label', pausadoManual ? 'Retomar apresentação automática' : 'Pausar apresentação automática');
      var iconePausar = btnPausa.querySelector('.icone-pausar');
      var iconeRetomar = btnPausa.querySelector('.icone-retomar');
      var textoPausa = btnPausa.querySelector('.carrossel__pausa-texto');

      if (iconePausar) {
        if (pausadoManual) iconePausar.setAttribute('hidden', '');
        else iconePausar.removeAttribute('hidden');
      }
      if (iconeRetomar) {
        if (pausadoManual) iconeRetomar.removeAttribute('hidden');
        else iconeRetomar.setAttribute('hidden', '');
      }
      if (textoPausa) {
        textoPausa.textContent = pausadoManual ? 'Retomar' : 'Pausar';
      }
    }

    if (btnPausa) {
      if (prefersReducedMotion) {
        pausadoManual = true;
      }
      atualizarBtnPausa();
      btnPausa.addEventListener('click', function () {
        pausadoManual = !pausadoManual;
        sincronizarAutoPlay();
        atualizarBtnPausa();
      });
    }

    atualizarEstadoSlides();
    sincronizarAutoPlay();

    carrossel.addEventListener('mouseenter', function () {
      emHover = true;
      pararAutoPlay();
    });

    carrossel.addEventListener('mouseleave', function () {
      emHover = false;
      iniciarAutoPlay();
    });

    carrossel.addEventListener('focusin', function () {
      emFoco = true;
      pararAutoPlay();
    });

    carrossel.addEventListener('focusout', function (e) {
      if (!carrossel.contains(e.relatedTarget)) {
        emFoco = false;
        iniciarAutoPlay();
      }
    });
  })();
})();
