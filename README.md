# Melo & Fernandes Advocacia e Consultoria

Landing page institucional do escritório Melo & Fernandes, em Jundiaí (SP), com atuação trabalhista e previdenciária para trabalhadores e empresas.

**Site:** https://ricparolin.github.io/melo-fernandes-advocacia/

## Sobre o projeto

O visitante escolhe o seu perfil, encontra a situação mais próxima da sua e responde uma triagem de três etapas. No final, o WhatsApp abre com a mensagem organizada para o advogado.

- Conteúdo próprio para cada público, trocado sem recarregar a página
- Triagem com validação, máscara de telefone e consentimento conforme a LGPD
- Layout adaptado para celular, tablet, computador e monitores grandes
- Navegação por teclado, foco visível e suporte a movimento reduzido
- Dados estruturados e metadados de compartilhamento

## Tecnologia

HTML, CSS e JavaScript puros, sem frameworks, dependências ou etapa de build. A fonte Jost é servida pelo próprio site.

## Estrutura

```
index.html          Conteúdo e estrutura
css/style.css       Identidade visual, layout e animações
js/main.js          Configuração, triagem e interações
assets/             Imagens, logos, fontes e favicon
site.webmanifest    Nome e ícones do site
```

## Executar localmente

```bash
git clone https://github.com/RicParolin/melo-fernandes-advocacia.git
cd melo-fernandes-advocacia
python3 -m http.server 8000
```

Acesse http://localhost:8000.

## Configuração

Os ajustes mais comuns ficam no objeto `CONFIG`, no início de `js/main.js`:

| Chave | Função |
| --- | --- |
| `whatsappNumber` | Número que recebe as mensagens |
| `mensagens` | Texto inicial de cada botão, por público |
| `leadEndpoint` | Endereço opcional para receber cópia dos contatos |
| `atrasoWhatsApp` | Intervalo até a abertura do WhatsApp |
| `rastreamento` | Google Tag Manager e pixel da Meta |

Para abrir direto na versão para empresas, use `?publico=empresa` no fim do endereço.

## Publicação

O site é publicado pelo GitHub Pages a partir da raiz da branch `main`. Cada envio para essa branch atualiza a página.

## Direitos

© 2026 Melo & Fernandes Advocacia e Consultoria. Todos os direitos reservados. Marca, textos e imagens não podem ser reutilizados sem autorização.
