'use strict';

/* ==================================================================
   MELO & FERNANDES ADVOCACIA E CONSULTORIA
   Formulário de triagem em 3 etapas (página inicial e contato)
   Usa os atalhos de js/main.js e os dados de js/config.js.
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
    `*Perfil:* ${publicoAtual() === 'empresa' ? 'Empresa' : form.dataset.perfil || 'Trabalhador'}`,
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


/* --- Assunto vindo do endereço: contato.html?area=familia --- */
function preencherArea() {
  const area = new URLSearchParams(window.location.search).get('area');
  if (!area) return;

  const opcao = todos('input[data-area]', form).find((item) => item.dataset.area === area);
  if (!opcao) return;

  definirPublico(opcao.closest('[data-only]').dataset.only);
  opcao.checked = true;
  irParaEtapa(2, { focar: false });
}


/* --- Início --- */
document.addEventListener('publico:mudou', reiniciarFormulario);
iniciarFormulario();
preencherArea();
