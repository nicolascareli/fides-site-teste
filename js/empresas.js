/* ==========================================================
   FIDES EMPRESAS - INTERACOES EXCLUSIVAS
   Arquivo: js/empresas.js

   - Calculadora de impacto financeiro (estimativa orientativa)
   - Formatacao basica de telefone e CNPJ
   - Envio do formulario ao PHP da propria hospedagem
   - Nenhum servico de formularios externo ou banco de dados
   ========================================================== */

(function () {
  'use strict';

  // ----------------------------------------------------------
  // 01. CALCULADORA
  // ----------------------------------------------------------

  const calculator = document.getElementById('emp-calc-form');
  let lastScenario = null;

  const currency = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const compactCurrency = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    notation: 'compact',
    maximumFractionDigits: 1
  });

  const peopleNumber = new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 1
  });

  function getNumber(id) {
    const input = document.getElementById(id);
    return input ? Number(input.value) : 0;
  }

  function putText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function calculateScenario() {
    // All assumptions are hypothetical and chosen by the user.
    const employees = getNumber('calc-employees');
    const monthlyBenefits = getNumber('calc-benefits');
    const annualTurnoverPercent = getNumber('calc-turnover');
    const averageSalary = getNumber('calc-salary');
    const replacementMultiplier = getNumber('calc-multiplier');
    const hypotheticalReduction = getNumber('calc-reduction');

    const annualDepartures = employees * (annualTurnoverPercent / 100);
    const annualBenefits = monthlyBenefits * 12;
    const turnoverCost = annualDepartures * averageSalary * replacementMultiplier;
    const annualCurrent = annualBenefits + turnoverCost;
    const hypotheticalSaving = turnoverCost * hypotheticalReduction;
    const annualHypothetical = Math.max(annualCurrent - hypotheticalSaving, 0);

    lastScenario = {
      employees,
      annualDepartures,
      annualBenefits,
      turnoverCost,
      annualCurrent,
      annualHypothetical,
      hypotheticalSaving,
      annualTurnoverPercent,
      averageSalary,
      replacementMultiplier,
      hypotheticalReduction
    };

    putText('result-savings', currency.format(hypotheticalSaving));
    putText('result-benefits', currency.format(annualBenefits));
    putText('result-turnover', peopleNumber.format(annualDepartures));
    putText('result-turnover-cost', currency.format(turnoverCost));
    putText('result-total', currency.format(annualCurrent));
    putText('result-current-short', compactCurrency.format(annualCurrent));
    putText('result-future-short', compactCurrency.format(annualHypothetical));
    putText(
      'result-description',
      'Cenário ilustrativo com redução hipotética de ' +
        Math.round(hypotheticalReduction * 100) +
        '% da rotatividade. O resultado não é uma previsão.'
    );

    const futureBar = document.getElementById('bar-future');
    if (futureBar) {
      const ratio = annualCurrent > 0 ? (annualHypothetical / annualCurrent) * 100 : 0;
      futureBar.style.width = Math.max(0, Math.min(100, ratio)).toFixed(1) + '%';
    }

    const currentBar = document.getElementById('bar-current');
    if (currentBar) currentBar.style.width = annualCurrent > 0 ? '100%' : '0%';

    return lastScenario;
  }

  if (calculator) {
    calculator.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!calculator.checkValidity()) {
        calculator.reportValidity();
        return;
      }
      calculateScenario();
    });
    // Present a clearly illustrative example even before editing.
    calculateScenario();
  }

  // Optionally carry the calculator headcount and summary to the form.
  const scenarioProposalLink = document.querySelector('.emp-calc-results__cta');
  const companyForm = document.getElementById('emp-lead-form');

  if (scenarioProposalLink && companyForm) {
    scenarioProposalLink.addEventListener('click', function () {
      const headcountInput = document.getElementById('lead-headcount');
      if (lastScenario && headcountInput && !headcountInput.value.trim()) {
        headcountInput.value = String(lastScenario.employees);
      }
      companyForm.dataset.withScenario = 'true';
    });
  }

  // ----------------------------------------------------------
  // 02. MASCARAS, VALIDACAO E ENVIO POR E-MAIL
  // ----------------------------------------------------------

  function onlyLettersAndDigits(value) {
    return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function formatNumericCnpj(value) {
    const chars = onlyLettersAndDigits(value).slice(0, 14);
    if (!/^\d+$/.test(chars)) return chars; // Support new alphanumeric CNPJs.
    const digits = chars;
    if (digits.length <= 2) return digits;
    if (digits.length <= 5) return digits.slice(0, 2) + '.' + digits.slice(2);
    if (digits.length <= 8) return digits.slice(0, 2) + '.' + digits.slice(2, 5) + '.' + digits.slice(5);
    if (digits.length <= 12) return digits.slice(0, 2) + '.' + digits.slice(2, 5) + '.' + digits.slice(5, 8) + '/' + digits.slice(8);
    return digits.slice(0, 2) + '.' + digits.slice(2, 5) + '.' + digits.slice(5, 8) + '/' + digits.slice(8, 12) + '-' + digits.slice(12);
  }

  function formatBrazilianPhone(value) {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('55') && digits.length > 11) digits = digits.slice(2);
    digits = digits.slice(0, 11);
    if (!digits) return '';
    if (digits.length <= 2) return '(' + digits;
    if (digits.length <= 6) return '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
    if (digits.length <= 10) return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 6) + '-' + digits.slice(6);
    return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 7) + '-' + digits.slice(7);
  }

  function field(name) {
    if (!companyForm) return '';
    const element = companyForm.elements.namedItem(name);
    return element && 'value' in element ? String(element.value).trim() : '';
  }

  const cnpjInput = document.getElementById('lead-cnpj');
  const phoneInput = document.getElementById('lead-phone');

  if (cnpjInput) {
    cnpjInput.addEventListener('input', function () {
      cnpjInput.value = formatNumericCnpj(cnpjInput.value);
      cnpjInput.setCustomValidity('');
    });
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      phoneInput.value = formatBrazilianPhone(phoneInput.value);
      phoneInput.setCustomValidity('');
    });
  }

  function setFormError(message) {
    const error = document.getElementById('lead-form-error');
    if (!error) return;
    error.hidden = !message;
    error.textContent = message || '';
  }

  // ----------------------------------------------------------
  // 03. SIMULACAO (OPCIONAL) PARA INCLUIR NO E-MAIL
  // ----------------------------------------------------------

  function buildScenarioSummary() {
    if (companyForm.dataset.withScenario !== 'true' || !lastScenario) return '';

    return [
      'Custo anual atual estimado: ' + currency.format(lastScenario.annualCurrent),
      'Custo estimado do turnover: ' + currency.format(lastScenario.turnoverCost),
      'Reducao hipotetica do turnover: ' + Math.round(lastScenario.hypotheticalReduction * 100) + '%',
      'Economia hipotetica: ' + currency.format(lastScenario.hypotheticalSaving)
    ].join('\n');
  }

  function setFormSuccess(message) {
    const success = document.getElementById('lead-form-success');
    if (!success) return;
    success.hidden = !message;
    success.textContent = message || '';
  }

  // ----------------------------------------------------------
  // 04. ENVIO DO FORMULARIO PARA enviar-proposta.php
  // ----------------------------------------------------------

  if (companyForm) {
    companyForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      setFormError('');
      setFormSuccess('');

      if (!companyForm.checkValidity()) {
        companyForm.reportValidity();
        return;
      }

      const cnpjChars = onlyLettersAndDigits(field('cnpj'));
      if (cnpjChars.length !== 14) {
        cnpjInput.setCustomValidity('Informe os 14 caracteres do CNPJ.');
        cnpjInput.reportValidity();
        setFormError('Confira o CNPJ informado. Ele deve ter 14 caracteres.');
        return;
      }

      const digits = field('phone').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
      if (digits.length < 10 || digits.length > 11) {
        phoneInput.setCustomValidity('Informe um telefone com DDD.');
        phoneInput.reportValidity();
        setFormError('Confira o telefone e inclua o DDD.');
        return;
      }

      const formData = new FormData(companyForm);
      const scenarioSummary = buildScenarioSummary();
      if (scenarioSummary) formData.append('scenarioSummary', scenarioSummary);

      const submitButton = companyForm.querySelector('button[type="submit"]');
      const originalButtonContent = submitButton ? submitButton.innerHTML : '';

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando solicitação...';
      }

      try {
        const response = await fetch(companyForm.action, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
          credentials: 'same-origin'
        });

        let result;
        try {
          result = await response.json();
        } catch (_) {
          throw new Error('O servidor não devolveu uma resposta válida. Confira se o PHP está ativo na hospedagem.');
        }

        if (!response.ok || !result.ok) {
          throw new Error(result.message || 'Não foi possível enviar sua solicitação.');
        }

        setFormSuccess(result.message || 'Solicitação encaminhada para envio.');
        companyForm.reset();
        delete companyForm.dataset.withScenario;
      } catch (error) {
        setFormError(
          error instanceof Error
            ? error.message
            : 'Não foi possível comunicar com o servidor. Tente novamente.'
        );
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonContent;
        }
      }
    });
  }
})();
