# Melo & Fernandes Advocacia e Consultoria

Site institucional do escritório Melo & Fernandes, em Jundiaí (SP), com atuação trabalhista, previdenciária, cível, de família e em consultoria empresarial.

**Site:** https://ricparolin.github.io/melo-fernandes-advocacia/

## Páginas

| Página | Arquivo |
| --- | --- |
| Início | `index.html` |
| O escritório | `escritorio.html` |
| Áreas de atuação | `areas-de-atuacao.html` e pasta `areas/` |
| Artigos | `artigos.html` e pasta `artigos/` |
| Dúvidas frequentes | `duvidas.html` |
| Contato | `contato.html` |
| Política de privacidade | `politica-de-privacidade.html` |
| Página não encontrada | `404.html` |

## Tecnologia

HTML, CSS e JavaScript puros, sem frameworks, dependências ou etapa de build. A fonte Jost é servida pelo próprio site.

```
css/style.css       Base visual e página inicial
css/paginas.css     Páginas internas, menu e rodapé
js/config.js        Configuração: WhatsApp, mensagens e rastreamento
js/main.js          Menu, animações e troca de público
js/formulario.js    Triagem em três etapas
assets/             Imagens, logos, fontes e favicon
```

## Executar localmente

```bash
git clone https://github.com/RicParolin/melo-fernandes-advocacia.git
cd melo-fernandes-advocacia
python3 -m http.server 8000
```

Acesse http://localhost:8000.

## Manutenção

**WhatsApp e mensagens.** Edite `js/config.js`. As mensagens da página inicial variam por botão e por público; as demais, por página.

**Fotos dos advogados.** Substitua os arquivos em `assets/fotos`, mantendo os nomes e a proporção 4:5:

| Arquivo | Tamanho |
| --- | --- |
| `nome.jpg` e `nome.webp` | 819 x 1024 |
| `nome-p.webp` | 480 x 600 |

**Cabeçalho e rodapé.** São iguais em todas as páginas. Ao alterar um item, use a busca do editor para substituir em toda a pasta.

**Novo artigo.** Copie um arquivo da pasta `artigos/`, altere título, descrição, texto, fontes e datas, e inclua o cartão em `artigos.html` e o endereço em `sitemap.xml`.

**Links diretos.** `contato.html?area=familia` abre o formulário com o assunto escolhido. Valores: `trabalhista`, `previdenciario`, `consultoria-empresarial`, `familia` e `civel`. Na página inicial, `?publico=empresa` abre a versão para empresas.

**Domínio próprio.** Substitua `https://ricparolin.github.io/melo-fernandes-advocacia/` em toda a pasta e ajuste o `<base>` do `404.html` para `/`.

## Publicação

O site é publicado pelo GitHub Pages a partir da raiz da branch `main`. Cada envio para essa branch atualiza as páginas.

## Direitos

© 2026 Melo & Fernandes Advocacia e Consultoria. Todos os direitos reservados. Marca, textos e imagens não podem ser reutilizados sem autorização.
