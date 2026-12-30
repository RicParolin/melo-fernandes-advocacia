/* ==================================================================
   MELO & FERNANDES ADVOCACIA E CONSULTORIA
   Comportamento do site (JavaScript puro, sem bibliotecas)

   Vale para todas as páginas. A configuração fica em js/config.js
   e o formulário em js/formulario.js.

   ÍNDICE
   1. Atalhos                      5. Cabeçalho e menu
   2. Rastreamento de conversões   6. Animações de entrada
   3. Links do WhatsApp            7. Efeitos ligados à rolagem
   4. Troca de público             8. Dúvidas (acordeão)
                                   9. Filtro de artigos
   ================================================================== */
'use strict';


/* ==================================================================
   1. ATALHOS
   ================================================================== */
const raiz = document.documentElement;
const um = (seletor, base = document) => base.querySelector(seletor);
const todos = (seletor, base = document) => [...base.querySelectorAll(seletor)];

const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
const publicoAtual = () => raiz.dataset.publico;


/* ==================================================================
   2. RASTREAMENTO DE CONVERSÕES
   Eventos vão para window.dataLayer. Por privacidade, nunca enviamos
   nome, telefone ou assunto do caso para ferramentas de anúncio.
   ================================================================== */
window.dataLayer = window.dataLayer || [];

function registrar(evento, dados = {}) {
  window.dataLayer.push({ event: evento, publico: publicoAtual(), ...dados });
}

function carregarScript(endereco) {
  const script = document.createElement('script');
  script.async = true;
  script.src = endereco;
  document.head.append(script);
}

function iniciarRastreamento() {
  const { googleTagManager, metaPixel } = CONFIG.rastreamento;

  if (googleTagManager) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    carregarScript(`https://www.googletagmanager.com/gtm.js?id=${googleTagManager}`);
  }

  if (metaPixel) {
    const fbq = function (...args) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    };
    Object.assign(fbq, { queue: [], loaded: true, version: '2.0', push: fbq });
    window.fbq = window._fbq = fbq;
    carregarScript('https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', metaPixel);
    fbq('track', 'PageView');
  }

  // Qualquer elemento com data-track="nome" registra o clique
  document.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('[data-track]');
    if (!alvo) return;
    registrar(alvo.dataset.track);
    if (window.fbq && alvo.dataset.track.startsWith('whatsapp')) window.fbq('track', 'Contact');
  });
}


/* ==================================================================
   3. LINKS DO WHATSAPP
   ================================================================== */
function linkWhatsApp(mensagem) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(mensagem)}`;
}

function atualizarLinksWhatsApp() {
  const mensagemDaPagina = CONFIG.mensagensPorPagina[raiz.dataset.pagina];

  todos('[data-whatsapp]').forEach((elemento) => {
    const porPublico = CONFIG.mensagens[elemento.dataset.whatsapp] || CONFIG.mensagens.hero;
    elemento.href = linkWhatsApp(mensagemDaPagina || porPublico[publicoAtual()]);
  });
}


/* ==================================================================
   4. TROCA DE PÚBLICO
   Para anúncios, dá para abrir direto na versão da empresa usando
   ?publico=empresa no fim do endereço do site.
   ================================================================== */
function definirPublico(publico) {
  const mudou = publico !== publicoAtual();
  raiz.dataset.publico = publico;

  // Mantém iguais o seletor do hero e o do formulário
  todos('[data-seletor]').forEach((opcao) => { opcao.checked = opcao.value === publico; });
  atualizarLinksWhatsApp();

  if (mudou) {
    document.dispatchEvent(new CustomEvent('publico:mudou')); // o formulário volta ao início
    registrar('troca_publico');
  }
}

function iniciarPublico() {
  todos('[data-seletor]').forEach((opcao) => {
    opcao.addEventListener('change', () => definirPublico(opcao.value));
  });

  const pedido = new URLSearchParams(window.location.search).get('publico');
  definirPublico(pedido === 'empresa' || pedido === 'trabalhador' ? pedido : publicoAtual());
}


/* ==================================================================
   5. CABEÇALHO E MENU
   ================================================================== */
function iniciarMenu() {
  const botao = um('.menu-botao');
  const menu = um('.menu');

  function alternar(abrir) {
    botao.setAttribute('aria-expanded', String(abrir));
    menu.classList.toggle('aberto', abrir);
  }

  botao.addEventListener('click', () => {
    alternar(botao.getAttribute('aria-expanded') !== 'true');
  });

  // Submenu das áreas: abre pelo botão (no computador, também com o mouse)
  const abrirAreas = um('.menu__abrir');
  const grupo = um('.menu__grupo');

  function alternarAreas(abrir) {
    abrirAreas.setAttribute('aria-expanded', String(abrir));
    grupo.classList.toggle('aberto', abrir);
  }

  abrirAreas.addEventListener('click', () => {
    alternarAreas(abrirAreas.getAttribute('aria-expanded') !== 'true');
  });

  grupo.addEventListener('focusout', (evento) => {
    if (evento.relatedTarget && !grupo.contains(evento.relatedTarget)) alternarAreas(false);
  });

  // Fecha ao escolher um link, tocar fora ou apertar Esc
  document.addEventListener('click', (evento) => {
    const tocouFora = !botao.contains(evento.target) && !menu.contains(evento.target);
    if (tocouFora || evento.target.closest('.menu a')) alternar(false);
    if (!grupo.contains(evento.target)) alternarAreas(false);
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    if (grupo.classList.contains('aberto')) {
      alternarAreas(false);
      abrirAreas.focus();
    } else if (menu.classList.contains('aberto')) {
      alternar(false);
      botao.focus();
    }
  });
}


/* ==================================================================
   6. ANIMAÇÕES DE ENTRADA
   ================================================================== */

// Separa o título em palavras para o CSS revelar uma por vez
function separarPalavras() {
  todos('[data-palavras]').forEach((titulo) => {
    if (!movimentoReduzido.matches) {
      const palavras = titulo.textContent.trim().split(/\s+/);
      titulo.textContent = '';
      palavras.forEach((texto, indice) => {
        const fora = document.createElement('span');
        const dentro = document.createElement('span');
        fora.className = 'palavra';
        dentro.textContent = texto;
        dentro.style.setProperty('--i', indice);
        fora.append(dentro);
        titulo.append(fora, ' ');
      });
    }
    titulo.classList.add('pronto');
  });
}

// Revela os blocos quando entram na tela, uma única vez
function iniciarRevelacao() {
  const itens = todos('[data-revela], [data-linhas]');

  // Itens vizinhos entram em sequência (no máximo 4 por linha)
  itens.forEach((item) => {
    const irmaos = [...item.parentElement.children].filter((irmao) => irmao.matches('[data-revela]'));
    item.style.setProperty('--ordem', Math.max(irmaos.indexOf(item), 0) % 4);
  });

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('visivel');
      observador.unobserve(target);
      // Libera a propriedade para o hover responder sem atraso
      setTimeout(() => target.style.removeProperty('--ordem'), 1400);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  itens.forEach((item) => observador.observe(item));
}


/* ==================================================================
   7. EFEITOS LIGADOS À ROLAGEM
   Uma única função por quadro, para manter a rolagem leve.
   Hero, passos e formulário só existem em algumas páginas.
   ================================================================== */
function iniciarRolagem() {
  const progresso = um('.progresso-pagina');
  const cabecalho = um('.cabecalho');
  const hero = um('.hero, .abertura');
  const listaPassos = um('.passos');
  const passos = todos('.passo');
  const formulario = um('#formulario');
  const fixos = todos('[data-fixo]');
  const limitar = (valor) => Math.min(Math.max(valor, 0), 1);
  let agendado = false;

  function atualizar() {
    agendado = false;

    // Leituras primeiro, escritas depois
    const y = window.scrollY;
    const altura = window.innerHeight;
    const total = raiz.scrollHeight - altura;
    const alturaHero = hero.offsetHeight;
    const caixaPassos = listaPassos?.getBoundingClientRect();
    const caixaForm = formulario?.getBoundingClientRect();
    const emColunas = window.innerWidth >= 960;

    progresso.style.transform = `scaleX(${total > 0 ? limitar(y / total) : 0})`;
    cabecalho.classList.toggle('rolou', y > 24);

    // Paralaxe discreta nas linhas do hero (no máximo 24 px)
    if (!movimentoReduzido.matches && y < alturaHero) {
      hero.style.setProperty('--paralaxe', `${Math.min(y * 0.05, 24).toFixed(1)}px`);
    }

    // Linha dos passos: enche enquanto a lista atravessa a tela
    if (caixaPassos) {
      const inicio = altura * 0.8;
      const percurso = emColunas ? altura * 0.45 : caixaPassos.height * 0.85;
      const avanco = movimentoReduzido.matches ? 1 : limitar((inicio - caixaPassos.top) / percurso);
      passos.forEach((passo, indice) => {
        passo.style.setProperty('--p', limitar(avanco * 3 - indice).toFixed(3));
        passo.classList.toggle('alcancado', avanco > 0 && avanco * 3 >= indice - 0.02);
      });
    }

    // Botões fixos somem no começo da página e sobre o formulário
    const formNaTela = caixaForm && caixaForm.top < altura * 0.75 && caixaForm.bottom > altura * 0.2;
    fixos.forEach((botao) => botao.classList.toggle('escondido', y < altura * 0.5 || formNaTela));
  }

  function agendar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(atualizar);
  }

  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar, { passive: true });
  atualizar();
}


/* ==================================================================
   8. DÚVIDAS (ACORDEÃO)
   Sem JavaScript, o <details> continua abrindo e fechando.
   ================================================================== */
function iniciarDuvidas() {
  todos('.faq details').forEach((item) => {
    const resposta = um('.faq__resposta', item);
    let animacao;

    um('summary', item).addEventListener('click', (evento) => {
      if (movimentoReduzido.matches) return;
      evento.preventDefault();

      const fechar = item.open && !item.classList.contains('fechando');
      const de = item.open ? resposta.offsetHeight : 0;
      animacao?.cancel();

      item.open = true;
      item.classList.toggle('fechando', fechar);
      const ate = fechar ? 0 : resposta.offsetHeight;

      animacao = resposta.animate(
        [{ height: `${de}px`, opacity: fechar ? 1 : 0.2 }, { height: `${ate}px`, opacity: fechar ? 0 : 1 }],
        { duration: 380, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }
      );
      animacao.onfinish = () => {
        if (fechar) item.open = false;
        item.classList.remove('fechando');
      };
    });
  });
}


/* ==================================================================
   9. FILTRO DE ARTIGOS (página artigos.html)
   ================================================================== */
function iniciarFiltro() {
  const botoes = todos('[data-filtro]');
  const artigos = todos('[data-tema]');
  const aviso = um('[data-filtro-aviso]');

  botoes.forEach((botao) => {
    botao.addEventListener('click', () => {
      const tema = botao.dataset.filtro;
      botoes.forEach((item) => item.setAttribute('aria-pressed', String(item === botao)));

      const visiveis = artigos.filter((artigo) => {
        const mostrar = tema === 'todos' || artigo.dataset.tema === tema;
        artigo.hidden = !mostrar;
        if (mostrar) artigo.classList.add('visivel');
        return mostrar;
      });

      um('.artigos-grade--destaque').classList.toggle('filtrada', tema !== 'todos');
      aviso.textContent = `${visiveis.length} ${visiveis.length === 1 ? 'artigo' : 'artigos'}`;
    });
  });
}


/* ==================================================================
   INÍCIO
   ================================================================== */
separarPalavras();
iniciarPublico();
iniciarRastreamento();
iniciarMenu();
iniciarRevelacao();
iniciarDuvidas();
iniciarFiltro();
iniciarRolagem();
