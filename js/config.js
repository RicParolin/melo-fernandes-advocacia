'use strict';

/* ==================================================================
   CONFIGURAÇÃO DO SITE
   Tudo que costuma mudar está aqui e vale para todas as páginas.
   ================================================================== */
const CONFIG = {
  // Número com 55 + DDD + telefone, só dígitos.
  // Ao trocar, substitua também os links "wa.me" em todas as páginas (usados sem JavaScript).
  whatsappNumber: '5511996640520',

  // PÁGINA INICIAL: mensagem que já aparece escrita no WhatsApp, por botão e por público.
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

  // DEMAIS PÁGINAS: uma mensagem por assunto.
  // O nome é o mesmo do atributo data-pagina, na tag <html> de cada página.
  mensagensPorPagina: {
    institucional: 'Olá! Vim pelo site da Melo&Fernandes e gostaria de falar com um advogado.',
    trabalhista: 'Olá! Vim pelo site da Melo&Fernandes e gostaria de falar sobre uma questão de trabalho.',
    previdenciario: 'Olá! Vim pelo site da Melo&Fernandes e gostaria de falar sobre aposentadoria ou benefício do INSS.',
    'consultoria-empresarial': 'Olá! Vim pelo site da Melo&Fernandes. Tenho uma empresa e gostaria de falar sobre consultoria.',
    familia: 'Olá! Vim pelo site da Melo&Fernandes e gostaria de falar sobre uma questão de família.',
    civel: 'Olá! Vim pelo site da Melo&Fernandes e gostaria de falar sobre uma questão cível.'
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
