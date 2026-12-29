/* ==================================================================
   MELO & FERNANDES ADVOCACIA E CONSULTORIA
   Comportamento da landing page (JavaScript puro, sem bibliotecas)

   ÍNDICE
   1. CONFIG (o que você pode editar)
   2. Atalhos
   3. Rastreamento de conversões
   4. Links do WhatsApp
   5. Troca de público
   6. Cabeçalho e menu
   7. Animações de entrada
   8. Efeitos ligados à rolagem
   9. Formulário de triagem
   10. Dúvidas (acordeão)
   ================================================================== */
'use strict';


/* ==================================================================
   1. CONFIG
   Tudo que costuma mudar está aqui.
   ================================================================== */
const CONFIG = {
  // Número com 55 + DDD + telefone, só dígitos.
  // Ao trocar, troque também nos links "wa.me" do index.html (usados sem JavaScript).
  whatsappNumber: '5511996640520',

  // Mensagem que já aparece escrita no WhatsApp, por botão e por público.
  // O nome (hero, final...) é o mesmo do atributo data-whatsapp no index.html.
  mensagens: {
    hero: { // topo da página
      trabalhador: 'Olá! Vim pelo site da Melo&Fernandes. Sou trabalhador e quero entender quais são os meus direitos.',
      empresa: 'Olá! Vim pelo site da Melo&Fernandes. Tenho uma empresa e quero falar sobre consultoria trabalhista.'
    },
    final: { // última chamada antes do rodapé
      trabalhador: 'Olá! Li o site da Melo&Fernandes e quero contar o meu caso para um advogado.',
      empresa: 'Olá! Li o site da Melo&Fernandes e quero conversar sobre a situação da minha empresa.'
    },
    rodape: { // link com o número, no rodapé
      trabalhador: 'Olá! Encontrei o contato no site da Melo&Fernandes. Sou trabalhador e gostaria de atendimento.',
      empresa: 'Olá! Encontrei o contato no site da Melo&Fernandes. Tenho uma empresa e gostaria de atendimento.'
    },
    barra: { // barra fixa no celular
      trabalhador: 'Olá! Estou no site da Melo&Fernandes. Sou trabalhador e gostaria de tirar uma dúvida.',
      empresa: 'Olá! Estou no site da Melo&Fernandes. Tenho uma empresa e gostaria de tirar uma dúvida.'
    },
    flutuante: { // botão flutuante no tablet e no computador
      trabalhador: 'Olá! Estou no site da Melo&Fernandes. Sou trabalhador e gostaria de tirar uma dúvida.',
      empresa: 'Olá! Estou no site da Melo&Fernandes. Tenho uma empresa e gostaria de tirar uma dúvida.'
    }
  },

  // Endereço que recebe uma cópia do contato (CRM, planilha, automação). Vazio = desligado.
  leadEndpoint: '',

  // Inclui o telefone digitado na mensagem do WhatsApp
  incluirTelefoneNaMensagem: true,

  // Tempo entre a confirmação e a abertura do WhatsApp, em milissegundos.
  // Acima de 1000, alguns celulares bloqueiam a abertura automática.
  atrasoWhatsApp: 900,

  // Códigos de rastreamento. Vazio = nada é carregado.
  rastreamento: {
    googleTagManager: '', // exemplo: 'GTM-XXXXXXX'
    metaPixel: ''         // exemplo: '123456789012345'
  }
};


/* ==================================================================
   2. ATALHOS
   ================================================================== */
const raiz = document.documentElement;
const um = (seletor, base = document) => base.querySelector(seletor);
const todos = (seletor, base = document) => [...base.querySelectorAll(seletor)];

const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
const publicoAtual = () => raiz.dataset.publico;


/* ==================================================================
   3. RASTREAMENTO DE CONVERSÕES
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
   4. LINKS DO WHATSAPP
   ================================================================== */
function linkWhatsApp(mensagem) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(mensagem)}`;
}

function atualizarLinksWhatsApp() {
  todos('[data-whatsapp]').forEach((elemento) => {
    const mensagem = CONFIG.mensagens[elemento.dataset.whatsapp] || CONFIG.mensagens.hero;
    elemento.href = linkWhatsApp(mensagem[publicoAtual()]);
  });
}


/* ==================================================================
   5. TROCA DE PÚBLICO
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
    reiniciarFormulario();
    registrar('troca_publico');
  }
}

function iniciarPublico() {
  todos('[data-seletor]').forEach((opcao) => {
    opcao.addEventListener('change', () => definirPublico(opcao.value));
  });

  const pedido = new URLSearchParams(window.location.search).get('publico');
  definirPublico(pedido === 'empresa' ? 'empresa' : 'trabalhador');
}


/* ==================================================================
   6. CABEÇALHO E MENU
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

  // Fecha ao escolher um link, tocar fora ou apertar Esc
  document.addEventListener('click', (evento) => {
    const tocouFora = !botao.contains(evento.target) && !menu.contains(evento.target);
    if (tocouFora || evento.target.closest('.menu a')) alternar(false);
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !menu.classList.contains('aberto')) return;
    alternar(false);
    botao.focus();
  });
}


/* ==================================================================
   7. ANIMAÇÕES DE ENTRADA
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
   8. EFEITOS LIGADOS À ROLAGEM
   Uma única função por quadro, para manter a rolagem leve.
   ================================================================== */
function iniciarRolagem() {
  const progresso = um('.progresso-pagina');
  const cabecalho = um('.cabecalho');
  const hero = um('.hero');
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
    const caixaPassos = listaPassos.getBoundingClientRect();
    const caixaForm = formulario.getBoundingClientRect();
    const emColunas = window.innerWidth >= 960;

    progresso.style.transform = `scaleX(${total > 0 ? limitar(y / total) : 0})`;
    cabecalho.classList.toggle('rolou', y > 24);

    // Paralaxe discreta nas linhas do hero (no máximo 24 px)
    if (!movimentoReduzido.matches && y < alturaHero) {
      hero.style.setProperty('--paralaxe', `${Math.min(y * 0.05, 24).toFixed(1)}px`);
    }

    // Linha dos passos: enche enquanto a lista atravessa a tela
    const inicio = altura * 0.8;
    const percurso = emColunas ? altura * 0.45 : caixaPassos.height * 0.85;
    const avanco = movimentoReduzido.matches ? 1 : limitar((inicio - caixaPassos.top) / percurso);
    passos.forEach((passo, indice) => {
      passo.style.setProperty('--p', limitar(avanco * 3 - indice).toFixed(3));
      passo.classList.toggle('alcancado', avanco > 0 && avanco * 3 >= indice - 0.02);
    });

    // Botões fixos somem no começo da página e sobre o formulário
    const formNaTela = caixaForm.top < altura * 0.75 && caixaForm.bottom > altura * 0.2;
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
   9. FORMULÁRIO DE TRIAGEM
   ================================================================== */
const form = um('#formulario');
const etapas = todos('.etapa', form);
let etapaAtual = 1;
let aberturaWhatsApp; // temporizador que abre o WhatsApp

const respostaDe = (nome) => um(`input[name="${nome}"]:checked`, form)?.value || '';

/* --- Navegação entre etapas --- */
function irParaEtapa(numero, { focar = true } = {}) {
  const avancando = numero >= etapaAtual;
  etapaAtual = numero;

  etapas.forEach((etapa) => {
    const ativa = Number(etapa.dataset.etapa) === numero;
    etapa.classList.toggle('ativa', ativa);
    etapa.classList.toggle('entra-direita', ativa && avancando && focar);
    etapa.classList.toggle('entra-esquerda', ativa && !avancando && focar);
  });

  // Barra de progresso
  form.style.setProperty('--avanco', Math.min(numero / 3, 1));
  um('#etapa-texto').textContent = numero > 3 ? 'Tudo certo' : `Etapa ${numero} de 3`;

  // Lembra o assunto escolhido na etapa 2
  const resumo = um('[data-resumo]', form);
  resumo.textContent = `Assunto: ${respostaDe('assunto')}`;
  resumo.hidden = !respostaDe('assunto');

  if (!focar) return;

  // Leva o foco ao título da etapa e garante que ele esteja na tela
  um('legend, h3', etapas[numero - 1]).focus({ preventScroll: true });
  if (form.getBoundingClientRect().top < 0) form.scrollIntoView();
}

function reiniciarFormulario() {
  clearTimeout(aberturaWhatsApp);
  todos('input[name="assunto"], input[name="momento"]', form).forEach((opcao) => { opcao.checked = false; });
  todos('.erro', form).forEach((erro) => { erro.textContent = ''; });
  irParaEtapa(1, { focar: false });
}

/* --- Erros --- */
function mostrarErro(campo, mensagem) {
  um(`#erro-${campo}`).textContent = mensagem;
  const entrada = um(`#${campo}`);
  if (!entrada) return;
  if (mensagem) entrada.setAttribute('aria-invalid', 'true');
  else entrada.removeAttribute('aria-invalid');
}

/* --- Validações --- */
function validarEscolha(nome, mensagem) {
  const ok = Boolean(respostaDe(nome));
  mostrarErro(nome, ok ? '' : mensagem);
  return ok;
}

const soDigitos = (texto) => {
  const digitos = texto.replace(/\D/g, '');
  // Aceita número colado com o 55 do Brasil na frente
  return digitos.length > 11 && digitos.startsWith('55') ? digitos.slice(2) : digitos;
};

const validacoes = {
  nome: () => (um('#nome').value.trim().length >= 2 ? '' : 'Escreva seu nome para o advogado saber com quem fala.'),
  telefone: () => (/^[1-9][1-9]9\d{8}$/.test(soDigitos(um('#telefone').value))
    ? ''
    : 'Confira o número: DDD e 9 dígitos, como (11) 90000-0000.'),
  consentimento: () => (um('#consentimento').checked ? '' : 'Marque a autorização para podermos responder você.')
};

function validarContato() {
  const comErro = Object.keys(validacoes).filter((campo) => {
    const mensagem = validacoes[campo]();
    mostrarErro(campo, mensagem);
    return mensagem;
  });
  if (comErro.length) um(`#${comErro[0]}`).focus();
  return comErro.length === 0;
}

/* --- Máscara do telefone: (11) 90000-0000 --- */
function aplicarMascara(entrada) {
  const d = soDigitos(entrada.value).slice(0, 11);
  let texto = d;
  if (d.length > 2) texto = `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length > 7) texto = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  entrada.value = texto;
}

/* --- Mensagem e envio --- */
function montarMensagem() {
  const linhas = [
    'Olá! Vim pelo site da Melo&Fernandes.',
    '',
    `*Perfil:* ${publicoAtual() === 'empresa' ? 'Empresa' : 'Trabalhador'}`,
    `*Assunto:* ${respostaDe('assunto')}`,
    `*Momento:* ${respostaDe('momento')}`,
    `*Nome:* ${um('#nome').value.trim()}`
  ];
  if (CONFIG.incluirTelefoneNaMensagem) linhas.push(`*WhatsApp:* ${um('#telefone').value}`);
  return linhas.join('\n');
}

function enviarCopiaDoContato() {
  if (!CONFIG.leadEndpoint) return;
  fetch(CONFIG.leadEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true, // termina o envio mesmo se a pessoa sair da página
    body: JSON.stringify({
      publico: publicoAtual(),
      assunto: respostaDe('assunto'),
      momento: respostaDe('momento'),
      nome: um('#nome').value.trim(),
      telefone: soDigitos(um('#telefone').value),
      consentimento: true,
      data: new Date().toISOString()
    })
  }).catch(() => { /* A conversa no WhatsApp segue mesmo se a cópia falhar */ });
}

function abrirWhatsApp(link) {
  // Página exibida dentro de outra (como em uma prévia): usa o próprio botão da tela
  if (window.self !== window.top) {
    um('#abrir-whatsapp').click();
    return;
  }

  // Tenta abrir em outra aba. Se o navegador bloquear, abre na mesma.
  const janela = window.open(link, '_blank');
  if (janela) janela.opener = null;
  else window.location.href = link;
}

function enviarFormulario(evento) {
  evento.preventDefault();

  // Enter nas etapas 1 e 2 equivale a "Continuar"
  if (etapaAtual < 3) { avancar(); return; }
  if (etapaAtual > 3 || !validarContato()) return;

  const link = linkWhatsApp(montarMensagem());
  um('#abrir-whatsapp').href = link;

  enviarCopiaDoContato();
  registrar('lead_enviado');
  if (window.fbq) window.fbq('track', 'Lead');

  irParaEtapa(4);
  aberturaWhatsApp = setTimeout(() => abrirWhatsApp(link), CONFIG.atrasoWhatsApp);
}

function avancar() {
  const valida = etapaAtual === 1
    ? validarEscolha('assunto', 'Escolha o assunto mais próximo do seu caso.')
    : validarEscolha('momento', 'Escolha a opção que descreve o seu momento.');
  if (!valida) return;

  registrar('triagem_etapa', { etapa: etapaAtual });
  irParaEtapa(etapaAtual + 1);
}

function iniciarFormulario() {
  form.addEventListener('submit', enviarFormulario);
  todos('[data-avancar]', form).forEach((botao) => botao.addEventListener('click', avancar));
  todos('[data-voltar]', form).forEach((botao) => botao.addEventListener('click', () => irParaEtapa(etapaAtual - 1)));
  um('[data-recomecar]', form).addEventListener('click', () => {
    reiniciarFormulario();
    irParaEtapa(1);
  });

  // Com toque ou mouse, escolher uma opção já avança.
  // Pelo teclado, a pessoa navega com as setas e confirma em "Continuar".
  todos('.opcao input', form).forEach((opcao) => {
    let porToque = false;
    opcao.addEventListener('pointerdown', () => { porToque = true; });
    opcao.addEventListener('keydown', () => { porToque = false; });
    opcao.addEventListener('click', () => {
      mostrarErro(opcao.name, '');
      if (!porToque) return;
      porToque = false;
      const etapaDoClique = etapaAtual;
      setTimeout(() => { if (etapaAtual === etapaDoClique && opcao.checked) avancar(); }, 320);
    });
  });

  // Telefone: só reformata com o cursor no fim, para não atrapalhar correções
  const telefone = um('#telefone');
  telefone.addEventListener('input', (evento) => {
    const apagando = evento.inputType?.startsWith('delete');
    if (!apagando && telefone.selectionStart === telefone.value.length) aplicarMascara(telefone);
  });
  telefone.addEventListener('blur', () => aplicarMascara(telefone));

  // O erro some assim que o campo é corrigido
  Object.keys(validacoes).forEach((campo) => {
    const entrada = um(`#${campo}`);
    entrada.addEventListener('input', () => {
      if (entrada.hasAttribute('aria-invalid') && !validacoes[campo]()) mostrarErro(campo, '');
    });
  });

  // Cartões de situação: marcam o assunto e abrem a etapa seguinte
  todos('[data-assunto]').forEach((cartao) => {
    cartao.addEventListener('click', (evento) => {
      const opcao = todos('input[name="assunto"]', form).find((item) => item.value === cartao.dataset.assunto);
      if (!opcao) return;
      evento.preventDefault();
      clearTimeout(aberturaWhatsApp);
      opcao.checked = true;
      mostrarErro('assunto', '');
      irParaEtapa(2);
      form.scrollIntoView();
    });
  });
}


/* ==================================================================
   10. DÚVIDAS (ACORDEÃO)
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
   INÍCIO
   ================================================================== */
separarPalavras();
iniciarPublico();
iniciarRastreamento();
iniciarMenu();
iniciarRevelacao();
iniciarFormulario();
iniciarDuvidas();
iniciarRolagem();
