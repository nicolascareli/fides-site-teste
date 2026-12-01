/* =======================================================
   FIDES SEGUROS - INTERACOES DA LANDING
   - WhatsApp com assunto predefinido para cada CTA
   - Seletor interativo "O que deseja proteger?"
   ALTERE O NUMERO OU AS MENSAGENS NESTE ARQUIVO.
   ======================================================= */
(function () {
  'use strict';

  // CONTATO OFICIAL - altere uma vez e todos os botoes sao atualizados.
  const WHATSAPP = '5511917738000';

  function whatsappUrl(topic) {
    const text = 'Olá! Vim pelo site da Fides Seguros e gostaria de informações sobre ' + topic + '.';
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
  }

  // Atualiza todos os links com data-wa-topic (mantem o href simples se JS falhar).
  document.querySelectorAll('[data-wa-topic]').forEach(function (link) {
    link.href = whatsappUrl(link.dataset.waTopic);
  });

  // As quatro necessidades do bloco interativo.
  // A alteracao de cada opcao e feita SOMENTE aqui.
  const needs = {
    familia: {
      title: 'Seguro de vida e proteção familiar',
      text: 'Conheça alternativas para amparar quem você ama diante de imprevistos previstos no contrato.',
      topic: 'Seguro de Vida e proteção familiar'
    },
    renda: {
      title: 'Proteção de renda e DIT',
      text: 'Se você depende da própria renda, vale conferir as coberturas disponíveis para afastamentos temporários, incluindo carências e franquias.',
      topic: 'proteção de renda e DIT'
    },
    celular: {
      title: 'Seguro para celular',
      text: 'Veja alternativas para proteger seu aparelho e entenda exatamente quais eventos são cobertos em cada produto.',
      topic: 'Seguro para Celular'
    },
    trabalho: {
      title: 'Proteção para sua rotina profissional',
      text: 'Motoristas de aplicativo e profissionais autônomos podem consultar possibilidades de proteção compatíveis com suas atividades.',
      topic: 'proteção para motorista de aplicativo ou profissional autônomo'
    }
  };

  const choices = Array.from(document.querySelectorAll('[data-need]'));
  const resultTitle = document.querySelector('[data-result-title]');
  const resultText = document.querySelector('[data-result-text]');
  const resultLink = document.querySelector('[data-result-link]');

  function selectNeed(key) {
    const data = needs[key];
    if (!data || !resultTitle || !resultText || !resultLink) return;
    choices.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.need === key));
    });
    resultTitle.textContent = data.title;
    resultText.textContent = data.text;
    resultLink.href = whatsappUrl(data.topic);
  }

  choices.forEach(function (button) {
    button.addEventListener('click', function () {
      selectNeed(button.dataset.need);
    });
  });
  selectNeed('familia');
})();
