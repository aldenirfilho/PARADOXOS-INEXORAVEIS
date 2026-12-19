"use strict";

(() => {
  const annualMilitarySpending = 2887; // US$ bilhões, SIPRI, 2025.
  const form = document.getElementById("scenario-form");
  const controls = document.getElementById("scenario-controls");
  const shareInput = document.getElementById("public-share");
  const executionInput = document.getElementById("execution-rate");
  const grossOutput = document.getElementById("gross-value");
  const executedOutput = document.getElementById("executed-value");
  const formula = document.getElementById("calculation-formula");
  const error = document.getElementById("calculation-error");

  if (!form || !controls || !shareInput || !executionInput || !grossOutput || !executedOutput || !formula || !error) return;

  const moneyFormat = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const percentFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

  function updateScenario() {
    const share = shareInput.valueAsNumber;
    const execution = executionInput.valueAsNumber;
    const validShare = Number.isFinite(share) && share >= 0 && share <= 30 && shareInput.validity.valid;
    const validExecution = Number.isFinite(execution) && execution >= 0 && execution <= 100 && executionInput.validity.valid;

    shareInput.setAttribute("aria-invalid", String(!validShare));
    executionInput.setAttribute("aria-invalid", String(!validExecution));

    if (!validShare || !validExecution) {
      error.textContent = "Use números inteiros: parcela de 0 a 30% e execução de 0 a 100%.";
      error.hidden = false;
      grossOutput.textContent = "Aguardando valores válidos";
      executedOutput.textContent = "Aguardando valores válidos";
      formula.textContent = "Preencha os dois campos dentro dos intervalos indicados.";
      return;
    }

    const gross = annualMilitarySpending * share / 100;
    const executed = gross * execution / 100;
    error.hidden = true;
    error.textContent = "";
    grossOutput.textContent = `US$ ${moneyFormat.format(gross)} bilhões`;
    executedOutput.textContent = `US$ ${moneyFormat.format(executed)} bilhões`;
    formula.textContent = `2.887 × ${percentFormat.format(share)}% × ${percentFormat.format(execution)}% = ${moneyFormat.format(executed)} bilhões de dólares por ano.`;
  }

  controls.disabled = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateScenario();
  });
  shareInput.addEventListener("input", updateScenario);
  executionInput.addEventListener("input", updateScenario);
  updateScenario();
})();
