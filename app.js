document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const form = document.getElementById('savings-form');
  const btnTargetAge = document.getElementById('btn-target-age');
  const btnYears = document.getElementById('btn-years');
  const ageInputGroup = document.getElementById('age-input-group');
  const yearsInputGroup = document.getElementById('years-input-group');
  const calcBtn = document.getElementById('calc-btn');
  
  const emptyState = document.getElementById('empty-state');
  const resultsContent = document.getElementById('results-content');
  
  const elTotalInvested = document.getElementById('total-invested');
  const elTotalInterest = document.getElementById('total-interest');
  const elTotalFinal = document.getElementById('total-final');
  const statsList = document.getElementById('stats-list');
  const chartLegend = document.getElementById('chart-legend');
  
  const insightsBtn = document.getElementById('insights-btn');
  const insightsBody = document.getElementById('insights-body');
  
  // State
  let currentMode = 'age'; // 'age' or 'years'
  let chartInstance = null;
  let lastCalculation = null;
  
  const API_KEY = 'TU_API_KEY_AQUI';
  
  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
  };
  
  // Format number
  const formatNumber = (value) => {
    return new Intl.NumberFormat('es-ES').format(value);
  };
  
  // Toggle horizon mode
  btnTargetAge.addEventListener('click', () => {
    currentMode = 'age';
    btnTargetAge.classList.add('active');
    btnYears.classList.remove('active');
    ageInputGroup.classList.remove('hidden');
    yearsInputGroup.classList.add('hidden');
  });
  
  btnYears.addEventListener('click', () => {
    currentMode = 'years';
    btnYears.classList.add('active');
    btnTargetAge.classList.remove('active');
    yearsInputGroup.classList.remove('hidden');
    ageInputGroup.classList.add('hidden');
  });
  
  // Form submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculateSavings();
  });
  
  function calculateSavings() {
    // Get values
    const initialCapital = parseFloat(document.getElementById('initial-capital').value) || 0;
    const currentAge = parseInt(document.getElementById('current-age').value) || 0;
    const interestRate = parseFloat(document.getElementById('interest-rate').value) || 0;
    const monthlyContribution = parseFloat(document.getElementById('monthly-contribution').value) || 0;
    
    let years = 0;
    if (currentMode === 'age') {
      const targetAge = parseInt(document.getElementById('target-target-age')?.value || document.getElementById('target-age').value) || 0;
      years = Math.max(0, targetAge - currentAge);
    } else {
      years = parseInt(document.getElementById('years').value) || 0;
    }
    
    if (years <= 0) {
      alert('El horizonte de tiempo debe ser mayor a 0 años.');
      return;
    }
    
    // Calculation (Monthly Compound Interest)
    const months = years * 12;
    const monthlyRate = (interestRate / 100) / 12;
    
    let totalInvested = initialCapital;
    let currentBalance = initialCapital;
    
    for (let i = 0; i < months; i++) {
      // Add interest for the month
      currentBalance += currentBalance * monthlyRate;
      // Add contribution
      currentBalance += monthlyContribution;
      totalInvested += monthlyContribution;
    }
    
    const totalFinal = currentBalance;
    const totalInterest = totalFinal - totalInvested;
    
    // Save state for AI insights
    lastCalculation = {
      initialCapital,
      monthlyContribution,
      interestRate,
      years,
      totalInvested,
      totalInterest,
      totalFinal
    };
    
    // Update UI
    updateResultsUI(totalInvested, totalInterest, totalFinal, years);
    renderChart(totalInvested, totalInterest);
    
    // Reset AI insights
    resetInsights();
  }
  
  function updateResultsUI(invested, interest, final, years) {
    // Show results panel, hide empty state
    emptyState.classList.add('hidden');
    resultsContent.classList.remove('hidden');
    
    // Animate numbers (simple approach)
    elTotalInvested.textContent = formatCurrency(invested);
    elTotalInterest.textContent = formatCurrency(interest);
    elTotalFinal.textContent = formatCurrency(final);
    
    // Update stats list
    statsList.innerHTML = `
      <div class="stat-row">
        <span class="stat-label">Capital inicial</span>
        <span class="stat-value">${formatCurrency(lastCalculation.initialCapital)}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">Aportaciones totales (${years * 12} meses)</span>
        <span class="stat-value">${formatCurrency(invested - lastCalculation.initialCapital)}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">Rendimiento (Interés)</span>
        <span class="stat-value" style="color: var(--primary)">+${formatCurrency(interest)}</span>
      </div>
      <div class="stat-row">
        <span class="stat-label">Duración</span>
        <span class="stat-value">${years} años</span>
      </div>
    `;
    
    // Scroll to results on mobile
    if (window.innerWidth < 992) {
      document.getElementById('results-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  
  function renderChart(invested, interest) {
    const ctx = document.getElementById('pie-chart').getContext('2d');
    
    // Colors
    const colorInvested = '#3b82f6'; // var(--accent)
    const colorInterest = '#10b981'; // var(--primary)
    
    // Destroy previous instance
    if (chartInstance) {
      chartInstance.destroy();
    }
    
    // Config
    chartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Dinero Invertido', 'Intereses Ganados'],
        datasets: [{
          data: [invested, interest],
          backgroundColor: [colorInvested, colorInterest],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed !== null) {
                  label += formatCurrency(context.parsed);
                }
                return label;
              }
            }
          }
        }
      }
    });
    
    // Update custom legend
    const pctInvested = ((invested / (invested + interest)) * 100).toFixed(1);
    const pctInterest = ((interest / (invested + interest)) * 100).toFixed(1);
    
    chartLegend.innerHTML = `
      <div class="legend-item">
        <div class="legend-color" style="background-color: ${colorInvested}"></div>
        <span>Invertido (${pctInvested}%)</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background-color: ${colorInterest}"></div>
        <span>Intereses (${pctInterest}%)</span>
      </div>
    `;
  }
  
  // AI Insights logic
  function resetInsights() {
    insightsBody.innerHTML = `
      <div class="insights-placeholder">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <p>Pulsa "Analizar con IA" para obtener consejos personalizados sobre tu plan de ahorro.</p>
      </div>
    `;
    insightsBtn.disabled = false;
    insightsBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 8v4l3 3"/><path d="M18 2v6h6"/></svg>
      Analizar con IA
    `;
  }
  
  insightsBtn.addEventListener('click', async () => {
    if (!lastCalculation) return;
    
    // Set loading state
    insightsBtn.disabled = true;
    insightsBtn.innerHTML = `<span class="loader"></span> Analizando...`;
    
    insightsBody.innerHTML = `
      <div class="insights-placeholder">
        <div class="loader" style="width: 24px; height: 24px; border-color: rgba(139, 92, 246, 0.3); border-top-color: var(--purple); margin-bottom: 10px;"></div>
        <p>La IA está analizando tu proyección...</p>
      </div>
    `;
    
    try {
      const prompt = `Analiza estos resultados de ahorro:
Capital inicial: ${lastCalculation.initialCapital}€
Aportación mensual: ${lastCalculation.monthlyContribution}€
Interés anual: ${lastCalculation.interestRate}%
Años: ${lastCalculation.years}

Explica brevemente el crecimiento del dinero y da 2 consejos simples para mejorar el ahorro. Usa formato HTML simple (párrafos, negritas) para la respuesta, sin etiquetas markdown \`\`\`html.`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini', // gpt-4.1-nano is not a standard model, using closest equivalent standard model
          messages: [
            { role: 'system', content: 'Eres un asesor financiero experto en finanzas personales. Respondes de forma concisa, motivadora y fácil de entender. Tus respuestas son directas, en formato HTML seguro.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 300
        })
      });
      
      if (!response.ok) {
        throw new Error('Error en la API de OpenAI');
      }
      
      const data = await response.json();
      const content = data.choices[0].message.content;
      
      insightsBody.innerHTML = `<div class="insights-result">${content}</div>`;
      insightsBtn.innerHTML = `Actualizar análisis`;
      insightsBtn.disabled = false;
      
    } catch (error) {
      console.error('Error fetching insights:', error);
      insightsBody.innerHTML = `
        <div class="insights-result" style="border-left-color: #ef4444;">
          <p><strong>No se pudo conectar con la IA.</strong></p>
          <p>Por favor, revisa tu conexión o intenta de nuevo más tarde.</p>
        </div>
      `;
      insightsBtn.innerHTML = `Reintentar`;
      insightsBtn.disabled = false;
    }
  });
  
});
