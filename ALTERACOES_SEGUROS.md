# Fides Seguros — instruções de instalação e manutenção

## Como usar os arquivos
Copie o conteúdo da pasta `fides_site_v1` para sua pasta local do projeto, respeitando a estrutura:

```
fides_site_v1/
├── index.html              ← HOME (atualizado somente o link para Seguros)
├── seguros/
│   └── index.html          ← NOVA LANDING
├── css/
│   ├── style.css           ← CSS original da HOME, sem alterações
│   └── seguros.css         ← VISUAL da nova página
├── js/
│   ├── main.js             ← JS original da HOME, sem alterações
│   └── seguros.js          ← INTERAÇÃO + WHATSAPP da nova página
├── README.md
└── ALTERACOES_SEGUROS.md
```

**Para quem já tem a HOME instalada:** bastam os 3 arquivos novos (`seguros/index.html`, `css/seguros.css`, `js/seguros.js`) mais quatro pequenos ajustes de links em `index.html` indicados abaixo. Você NÃO precisa trocar `style.css` nem `main.js`.

**Atenção ao destino:** a página deve ficar em `seguros/index.html`, não em `seguros.html`. Assim, quando hospedar em um servidor que usa `index.html` para diretórios, o endereço será `fidesbeneficios.com.br/seguros/` sem precisar de regras de rewrite. No computador, abra `seguros/index.html` para testar (com internet, pois a home original carrega Bootstrap e fontes por CDN e o logo do domínio da Fides).

## O que foi alterado na HOME
A estrutura da HOME original não foi modificada. Apenas estes links passaram de teaser/WhatsApp para a nova página:

1. **Menu de computador:** `class="nav-insurance" href="#seguros"` → `class="nav-insurance" href="seguros/"`.
2. **Menu mobile:** `<a href="#seguros">` (o link com o ícone do escudo) → `<a href="seguros/">`.
3. **Card Fides Seguros** próximo ao fim da HOME: substitua o link antigo do WhatsApp por `<a href="seguros/" class="universe-link">Conhecer a Fides Seguros <svg class="icon"><use href="#i-arrow"/></svg></a>`.
4. **Rodapé:** `<a href="#seguros">Fides Seguros</a>` → `<a href="seguros/">Fides Seguros</a>`.

O arquivo `index.html` incluído no **ZIP completo** já contém exatamente estas quatro alterações. Se quiser preservar o seu index local por ter feito outras mudanças, **não o sobrescreva**: faça somente as 4 substituições.

## Onde alterar a landing no futuro
- **Textos, títulos, seções, cards, categorias, FAQ e links do menu:** `seguros/index.html`.
- **Cores, tamanhos, espaçamento, layout, responsividade, ilustrações visuais CSS:** `css/seguros.css`.
- **Número do WhatsApp:** `js/seguros.js`, linha `const WHATSAPP = '5511917738000';`.
- **Frases automáticas do WhatsApp:** `data-wa-topic` nos botões de `seguros/index.html`; mensagem base em `whatsappUrl()` de `js/seguros.js`.
- **Botões “O que você quer proteger?”:** textos no objeto `const needs = { ... }` em `js/seguros.js`.
- **Logo:** atualmente o mesmo link da HOME (`https://fidesbeneficios.com.br/img/Logo-Fides-Beneficios-white.png`) nos elementos `<img class="brand-img">` de `seguros/index.html`. Para usar um logo local, altere somente o `src`.
- **Menu Empresas:** ainda usa `https://fidesbeneficios.com.br/empresas.html`; após criar `/empresas/`, troque para `../empresas/` na landing e para `empresas/` na HOME.
- **Para substituir um card:** procure pelo título do card em `seguros/index.html` (exemplo: `Seguro para celular`).

## Informações para validar antes de publicar
1. Confirmar quais modalidades a Fides **realmente comercializa** e se existem restrições para motoristas de app, DIT, doenças graves e celular.
2. Validar com o setor comercial/jurídico os textos de coberturas, disponibilidade, carências, franquias e eventuais exclusões.
3. As três montagens de artes enviadas para referência são principalmente de **planos de saúde e operadoras** e contêm **preços**. Por enquanto não foram incorporadas literalmente, para evitar divulgar preço desatualizado, vínculo com operadoras não confirmado ou confusão entre plano de saúde e seguro de pessoas. A página reserva um bloco de saúde e CTA para futura incorporação de ofertas validadas.
4. Confirmar dados de seguradora, corretora responsável, registros e avisos legais exigidos para os produtos efetivamente oferecidos, antes de publicação definitiva.
5. Atualizar links de política de privacidade e termos se as URLs forem alteradas.
6. Testar navegação em Chrome/Safari/Firefox, desktop e mobile, em um endereço de homologação antes de subir no domínio principal.

## Sobre a página
É uma landing estática, sem banco de dados e sem checkout: os botões iniciam conversas no WhatsApp com assunto predefinido. Não coleta dados pessoais no site. O seletor “o que você quer proteger” funciona com JavaScript local.
