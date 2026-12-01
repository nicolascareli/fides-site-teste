# Fides Benefícios - Home V1 (protótipo)

## Objetivo
A home `/` é inteiramente dedicada a pessoas físicas e famílias. Não existe rota `/pessoas/`. O redesign preserva as frentes atuais de conteúdo da home e reorganiza a apresentação e a experiência.

## Estrutura dos arquivos
- `index.html`: conteúdo e seções da página
- `css/style.css`: identidade visual, responsividade e componentes
- `js/main.js`: menu móvel, botão de voltar ao topo e fallback de logo

## Para visualizar
Abra o arquivo `index.html` em um navegador. Para simular um site local, abra um terminal na pasta e use:

    python -m http.server 8000

Acesse `http://localhost:8000/`. O protótipo requer internet para carregar a fonte Google, o CSS do Bootstrap CDN, a imagem de telemedicina e o logo oficial existente no servidor Fides.

## Rotas
- `/` -> pessoa física, este index
- `/empresas/` -> a desenvolver depois. Por enquanto, o botão utiliza a página existente `/empresas.html`.
- `/seguros/` -> landing Fides Seguros em `seguros/index.html`, com CTA de cotação via WhatsApp.
- A contratação segue provisoriamente a página atual `/cadastrar.html`. Ainda não houve integração com checkout.

## Conteúdo mantido
- Atendimento remoto 24h e proposta de acesso à saúde
- Como funciona a Fides em três etapas
- Planos Fides Saúde Essencial, Plus e Total (preços de referência do site atual)
- Benefícios detalhados: telemedicina, dependentes, consultas, exames, seguro de vida, telepsicologia, funeral, assistências, viagens, vantagens, medicamentos e odonto
- Diferenciais de confiança e CTA de contratação
- Links para privacidade, termos, Instagram e WhatsApp

## Checklist antes de publicação
1. Confirmar valores e condições vigentes dos três planos com a Fides.
2. Conferir coberturas, carências, elegibilidade, regras de idade e identidade de parceiros com o setor responsável.
3. Atualizar informações legais e contatos nas páginas de privacidade e termos.
4. Confirmar o fluxo real do link `/cadastrar.html` e os modais legados de Individual/Familiar antes da migração.
5. Copiar os ativos existentes para uma pasta local de imagens; substituir os links remotos por caminhos locais se for substituir a home no FTP.
6. Verificar contrastes, responsividade e interações em Chrome, Safari e Firefox reais. Esta V1 passou em conferência estática do HTML, CSS e JS, mas ainda não em QA visual completo de navegador.
7. Publicar primeiro em homologacão/staging. Não substituir o `index` do site atual sem backup e revisão.

## Decisões visuais V1
- Azul-marinho profundo, azul e menta, com bastante espaço em branco
- Hierarquia de informação: promessa -> diferenciais -> como funciona -> planos -> detalhes -> confiança -> outras frentes -> CTA
- Fides Seguros destacada no menu, com rota `/seguros/` em página própria
- Layout responsivo, foco visível em controles e acordeões HTML nativos

Contato aplicado nesta V1: (11) 91773-8000.


## Nova página de Seguros
Arquivo `seguros/index.html`, com CSS em `css/seguros.css` e JS em `js/seguros.js`. A HOME agora aponta para `seguros/`. Veja `ALTERACOES_SEGUROS.md` para instalar e editar.
