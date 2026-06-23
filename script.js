/* ═══════════════════════════════════════════════════
   AVALIAÇÃO FÍSICA PRO — script.js
   Hugo Daflon Personal | CREF 070180-G/RJ
   ═══════════════════════════════════════════════════ */

'use strict';

/* ─── Charts ─── */
let chartDobras     = null;
let chartComposicao = null;
let chartEvolucao   = null;

/* ─── Estado global ─── */
let estado = {};

/* ══════════════════ INIT ══════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Data padrão = hoje
  const hoje = new Date();
  const iso  = hoje.toISOString().split('T')[0];
  document.getElementById('data-aval').value = iso;
  document.getElementById('badge-data').textContent = formatarData(iso);

  atualizarCamposAdipometria();
  iniciarGraficos();
  renderizarHistorico();
  ativarNavScroll();
  configurarMobileMenu();

  // input events para data
  document.getElementById('data-aval').addEventListener('change', (e) => {
    document.getElementById('badge-data').textContent = formatarData(e.target.value);
  });

  // disparar cálculo inicial caso haja dados
  calcularTudo();
});

/* ══════════════════ MOBILE MENU ══════════════════ */
function configurarMobileMenu() {
  const ham     = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');

  ham.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    ham.classList.toggle('open', open);
    overlay.classList.toggle('visible', open);
  });

  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    ham.classList.remove('open');
    overlay.classList.remove('visible');
  });

  // fechar ao clicar nos links (mobile)
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      sidebar.classList.remove('open');
      ham.classList.remove('open');
      overlay.classList.remove('visible');
    });
  });
}

/* ══════════════════ NAV SCROLL HIGHLIGHT ══════════════════ */
function ativarNavScroll() {
  const sections = document.querySelectorAll('.section-card');
  const links    = document.querySelectorAll('.nav-link');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const id = entry.target.id;
        const active = document.querySelector(`.nav-link[data-section="${id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(s => obs.observe(s));
}

/* ══════════════════ CAMPOS ADIPOMETRIA DINÂMICOS ══════════════════ */
function atualizarCamposAdipometria() {
  const sexo      = document.getElementById('sexo').value;
  const protocolo = document.querySelector('input[name="protocolo"]:checked').value;
  const container = document.getElementById('campos-dobras');

  let campos = [];

  if (protocolo === '3') {
    if (sexo === 'M') {
      campos = [
        { id: 'd-peitoral', label: 'Peitoral (mm)' },
        { id: 'd-abdominal', label: 'Abdominal (mm)' },
        { id: 'd-coxa', label: 'Coxa (mm)' },
      ];
    } else {
      campos = [
        { id: 'd-triceps', label: 'Tríceps (mm)' },
        { id: 'd-supra-iliaca', label: 'Supra-ilíaca (mm)' },
        { id: 'd-coxa', label: 'Coxa (mm)' },
      ];
    }
  } else {
    campos = [
      { id: 'd-triceps',     label: 'Tríceps (mm)' },
      { id: 'd-subescapular',label: 'Subescapular (mm)' },
      { id: 'd-peitoral',    label: 'Peitoral (mm)' },
      { id: 'd-axilar',      label: 'Axilar Média (mm)' },
      { id: 'd-abdominal',   label: 'Abdominal (mm)' },
      { id: 'd-supra-iliaca',label: 'Supra-ilíaca (mm)' },
      { id: 'd-coxa',        label: 'Coxa (mm)' },
    ];
  }

  container.innerHTML = campos.map(c => `
    <div class="field">
      <label for="${c.id}">${c.label}</label>
      <input type="number" step="0.1" id="${c.id}" placeholder="0.0" oninput="calcularTudo()" />
    </div>
  `).join('');
}

/* ══════════════════ CALCULAR TUDO ══════════════════ */
function calcularTudo() {
  const peso   = parseFloat(document.getElementById('peso').value);
  const altM   = parseFloat(document.getElementById('altura').value);
  const sexo   = document.getElementById('sexo').value;
  const idade  = parseFloat(document.getElementById('idade').value);
  const nivel  = parseFloat(document.getElementById('nivel').value);

  estado = { peso, altM, sexo, idade, nivel };

  /* ── IMC ── */
  if (peso > 0 && altM > 0) {
    const imc = peso / (altM * altM);
    const { classeIMC, cor } = classificarIMC(imc);
    const pesoIdeal = calcularPesoIdeal(sexo, altM);

    setEl('res-imc', imc.toFixed(1));
    setEl('res-imc-class', classeIMC);
    setEl('res-peso-ideal', pesoIdeal.toFixed(1));
    setEl('dash-imc', imc.toFixed(1));
    setEl('dash-imc-tag', classeIMC);

    const tagEl = document.getElementById('res-imc-class');
    tagEl.className = 'result-tag ' + cor;

    // barra IMC (escala 15–40)
    const pct = Math.min(100, Math.max(0, ((imc - 15) / (40 - 15)) * 100));
    document.getElementById('imc-marker').style.left = pct + '%';
    setEl('dash-ideal', pesoIdeal.toFixed(1));
  }

  /* ── TMB / GET ── */
  if (peso > 0 && altM > 0 && idade > 0) {
    const altCm = altM * 100;
    let tmb;
    if (sexo === 'M') {
      tmb = (10 * peso) + (6.25 * altCm) - (5 * idade) + 5;
    } else {
      tmb = (10 * peso) + (6.25 * altCm) - (5 * idade) - 161;
    }
    const get = tmb * nivel;

    setEl('res-tmb', Math.round(tmb));
    setEl('res-get', Math.round(get));
    setEl('dash-tmb', Math.round(tmb));
    setEl('dash-get', Math.round(get));

    const nivelLabel = document.getElementById('nivel').options[document.getElementById('nivel').selectedIndex].text;
    setEl('res-nivel', nivelLabel.split('(')[0].trim());

    // tabela ajuste calórico
    const tbody = document.getElementById('meta-table-body');
    tbody.innerHTML = `
      <tr><td>Emagrecimento agressivo</td><td>−500 kcal</td><td>${Math.round(get - 500)}</td></tr>
      <tr><td>Emagrecimento moderado</td><td>−300 kcal</td><td>${Math.round(get - 300)}</td></tr>
      <tr><td>Manutenção</td><td>—</td><td>${Math.round(get)}</td></tr>
      <tr><td>Ganho de massa leve</td><td>+250 kcal</td><td>${Math.round(get + 250)}</td></tr>
      <tr><td>Ganho de massa intenso</td><td>+500 kcal</td><td>${Math.round(get + 500)}</td></tr>
    `;

    estado.tmb = tmb;
    estado.get = get;
  }

  /* ── Adipometria ── */
  calcularAdipometria();

  /* ── RCQ ── */
  calcularRCQ();

  /* ── Atualizar gráficos ── */
  atualizarGraficos();
}

/* ══════════════════ IMC ══════════════════ */
function classificarIMC(imc) {
  if (imc < 17)   return { classeIMC: 'Magreza III',  cor: 'red' };
  if (imc < 18.5) return { classeIMC: 'Magreza',      cor: 'blue' };
  if (imc < 25)   return { classeIMC: 'Normal',        cor: 'green' };
  if (imc < 30)   return { classeIMC: 'Sobrepeso',     cor: 'orange' };
  if (imc < 35)   return { classeIMC: 'Obesidade I',   cor: 'red' };
  if (imc < 40)   return { classeIMC: 'Obesidade II',  cor: 'red' };
  return           { classeIMC: 'Obesidade III', cor: 'red' };
}

function calcularPesoIdeal(sexo, altM) {
  // Fórmula Lorentz
  const altCm = altM * 100;
  if (sexo === 'M') return altCm - 100 - ((altCm - 150) / 4);
  return altCm - 100 - ((altCm - 150) / 2);
}

/* ══════════════════ ADIPOMETRIA ══════════════════ */
function calcularAdipometria() {
  const sexo      = document.getElementById('sexo').value;
  const protocolo = document.querySelector('input[name="protocolo"]:checked').value;
  const idade     = parseFloat(document.getElementById('idade').value) || 30;
  const peso      = parseFloat(document.getElementById('peso').value);

  const v = (id) => parseFloat(document.getElementById(id)?.value) || 0;

  let soma = 0;
  let dc   = 0;

  if (protocolo === '3') {
    if (sexo === 'M') {
      const c1 = v('d-peitoral');
      const c2 = v('d-abdominal');
      const c3 = v('d-coxa');
      soma = c1 + c2 + c3;
      if (soma > 0) {
        dc = 1.10938 - (0.0008267 * soma) + (0.0000016 * soma * soma) - (0.0002574 * idade);
      }
    } else {
      const c1 = v('d-triceps');
      const c2 = v('d-supra-iliaca');
      const c3 = v('d-coxa');
      soma = c1 + c2 + c3;
      if (soma > 0) {
        dc = 1.0994921 - (0.0009929 * soma) + (0.0000023 * soma * soma) - (0.0001392 * idade);
      }
    }
  } else {
    // 7 dobras — JP 1978
    const c1 = v('d-triceps');
    const c2 = v('d-subescapular');
    const c3 = v('d-peitoral');
    const c4 = v('d-axilar');
    const c5 = v('d-abdominal');
    const c6 = v('d-supra-iliaca');
    const c7 = v('d-coxa');
    soma = c1 + c2 + c3 + c4 + c5 + c6 + c7;
    if (soma > 0) {
      if (sexo === 'M') {
        dc = 1.112 - (0.00043499 * soma) + (0.00000055 * soma * soma) - (0.00028826 * idade);
      } else {
        dc = 1.097 - (0.00046971 * soma) + (0.00000056 * soma * soma) - (0.00012828 * idade);
      }
    }
  }

  if (soma > 0 && dc > 0) {
    // Fórmula de Siri
    const pctGorduraSiri = ((4.95 / dc) - 4.50) * 100;
    const pctGordura     = Math.max(0, Math.min(60, pctGorduraSiri));

    setEl('res-soma-dobras', soma.toFixed(1));
    setEl('res-densidade', dc.toFixed(4));
    setEl('res-gordura-siri', pctGordura.toFixed(1));

    // Sincronizar com composição corporal
    setEl('res-pct-gordura', pctGordura.toFixed(1));
    const { classePct, cor } = classificarGordura(sexo, pctGordura);
    const tagPct = document.getElementById('res-pct-class');
    setEl('res-pct-class', classePct);
    tagPct.className = 'result-tag ' + cor;

    setEl('dash-gordura', pctGordura.toFixed(1));
    setEl('dash-gordura-tag', classePct);

    if (peso > 0) {
      const massaGorda  = (pctGordura / 100) * peso;
      const massaMagra  = peso - massaGorda;
      setEl('res-massa-gorda', massaGorda.toFixed(1));
      setEl('res-massa-magra', massaMagra.toFixed(1));
      setEl('dash-gorda', massaGorda.toFixed(1));
      setEl('dash-magra', massaMagra.toFixed(1));
      estado.massaGorda = massaGorda;
      estado.massaMagra = massaMagra;
    }

    estado.pctGordura = pctGordura;
    estado.dc = dc;
    estado.soma = soma;

    // dobras para gráfico
    coletarDobrasGrafico();
  }
}

function classificarGordura(sexo, pct) {
  if (sexo === 'M') {
    if (pct < 6)  return { classePct: 'Essencial', cor: 'blue' };
    if (pct < 14) return { classePct: 'Atleta',    cor: 'green' };
    if (pct < 18) return { classePct: 'Fitness',   cor: 'green' };
    if (pct < 25) return { classePct: 'Aceitável', cor: 'orange' };
    return         { classePct: 'Obesidade',  cor: 'red' };
  } else {
    if (pct < 14) return { classePct: 'Essencial', cor: 'blue' };
    if (pct < 21) return { classePct: 'Atleta',    cor: 'green' };
    if (pct < 25) return { classePct: 'Fitness',   cor: 'green' };
    if (pct < 32) return { classePct: 'Aceitável', cor: 'orange' };
    return         { classePct: 'Obesidade',  cor: 'red' };
  }
}

/* ══════════════════ RCQ ══════════════════ */
function calcularRCQ() {
  const cintura = parseFloat(document.getElementById('p-cintura').value);
  const quadril = parseFloat(document.getElementById('p-quadril').value);
  const sexo    = document.getElementById('sexo').value;

  if (cintura > 0 && quadril > 0) {
    const rcq = cintura / quadril;
    setEl('res-rcq', rcq.toFixed(2));
    setEl('dash-rcq', rcq.toFixed(2));

    const { risco, cor } = classificarRCQ(sexo, rcq);
    setEl('res-rcq-class', risco);
    setEl('dash-rcq-tag', risco);
    estado.rcq = rcq;
  }
}

function classificarRCQ(sexo, rcq) {
  if (sexo === 'M') {
    if (rcq <= 0.89) return { risco: 'Baixo risco',  cor: 'green' };
    if (rcq <= 0.94) return { risco: 'Moderado',     cor: 'orange' };
    if (rcq <= 1.00) return { risco: 'Alto',         cor: 'red' };
    return            { risco: 'Muito alto',   cor: 'red' };
  } else {
    if (rcq <= 0.79) return { risco: 'Baixo risco',  cor: 'green' };
    if (rcq <= 0.84) return { risco: 'Moderado',     cor: 'orange' };
    if (rcq <= 0.89) return { risco: 'Alto',         cor: 'red' };
    return            { risco: 'Muito alto',   cor: 'red' };
  }
}

/* ══════════════════ GRÁFICOS ══════════════════ */
function iniciarGraficos() {
  Chart.defaults.color          = '#94a3b8';
  Chart.defaults.borderColor    = '#334155';
  Chart.defaults.font.family    = "'Segoe UI', system-ui, sans-serif";

  // Gráfico 1: Dobras
  const ctx1 = document.getElementById('chart-dobras').getContext('2d');
  chartDobras = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{
        label: 'Dobra (mm)',
        data: [],
        backgroundColor: 'rgba(59,130,246,.7)',
        borderColor: '#3b82f6',
        borderWidth: 1,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, grid: { color: '#1e293b' } },
        x: { grid: { display: false } }
      }
    }
  });

  // Gráfico 2: Composição
  const ctx2 = document.getElementById('chart-composicao').getContext('2d');
  chartComposicao = new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: ['Massa Magra', 'Massa Gorda'],
      datasets: [{
        data: [0, 0],
        backgroundColor: ['rgba(16,185,129,.8)', 'rgba(239,68,68,.8)'],
        borderColor:     ['#10b981', '#ef4444'],
        borderWidth: 2,
        hoverOffset: 4,
      }]
    },
    options: {
      responsive: true,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { padding: 16, usePointStyle: true }
        }
      }
    }
  });

  // Gráfico 3: Evolução
  const ctx3 = document.getElementById('chart-evolucao').getContext('2d');
  chartEvolucao = new Chart(ctx3, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Peso (kg)',
          data: [],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,.1)',
          tension: .4,
          fill: true,
          pointRadius: 5,
        },
        {
          label: '% Gordura',
          data: [],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239,68,68,.1)',
          tension: .4,
          fill: true,
          pointRadius: 5,
        },
        {
          label: 'Massa Magra (kg)',
          data: [],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16,185,129,.1)',
          tension: .4,
          fill: true,
          pointRadius: 5,
        }
      ]
    },
    options: {
      responsive: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } }
      },
      scales: {
        y: { beginAtZero: false, grid: { color: '#1e293b' } },
        x: { grid: { display: false } }
      }
    }
  });

  carregarGraficoEvolucao();
}

function coletarDobrasGrafico() {
  const ids = [
    'd-peitoral','d-abdominal','d-coxa','d-triceps',
    'd-supra-iliaca','d-subescapular','d-axilar'
  ];
  const labels = [];
  const data   = [];

  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.value) {
      const label = el.closest('.field')?.querySelector('label')?.textContent
        .replace(' (mm)', '').trim() || id;
      labels.push(label);
      data.push(parseFloat(el.value));
    }
  });

  chartDobras.data.labels   = labels;
  chartDobras.data.datasets[0].data = data;
  chartDobras.update('none');
}

function atualizarGraficos() {
  // composição
  const magra = estado.massaMagra || 0;
  const gorda = estado.massaGorda || 0;
  if (magra > 0 || gorda > 0) {
    chartComposicao.data.datasets[0].data = [magra, gorda];
    chartComposicao.update('none');
  }
}

function carregarGraficoEvolucao() {
  const historico = carregarHistoricoLocal();
  if (historico.length < 1) return;

  // Agrupar por nome do aluno se houver aluno atual
  const atual = document.getElementById('nome').value.trim().toLowerCase();
  let registros = historico;
  if (atual) {
    registros = historico.filter(h => h.nome.toLowerCase() === atual);
  }

  if (registros.length < 1) return;

  // Ordenar por data
  registros.sort((a, b) => new Date(a.data) - new Date(b.data));

  chartEvolucao.data.labels = registros.map(r => formatarData(r.data));
  chartEvolucao.data.datasets[0].data = registros.map(r => r.peso || null);
  chartEvolucao.data.datasets[1].data = registros.map(r => r.pctGordura || null);
  chartEvolucao.data.datasets[2].data = registros.map(r => r.massaMagra || null);
  chartEvolucao.update();
}

/* ══════════════════ HISTÓRICO — SALVAR ══════════════════ */
function salvarAvaliacao() {
  const nome = document.getElementById('nome').value.trim();
  if (!nome) {
    mostrarToast('Informe o nome do aluno antes de salvar.', 'error');
    return;
  }

  const registro = {
    id:         Date.now(),
    data:       document.getElementById('data-aval').value,
    nome,
    sexo:       document.getElementById('sexo').value,
    idade:      document.getElementById('idade').value,
    peso:       parseFloat(document.getElementById('peso').value) || null,
    altM:       parseFloat(document.getElementById('altura').value) || null,
    objetivo:   document.getElementById('objetivo').value,
    nivel:      document.getElementById('nivel').value,
    pctGordura: estado.pctGordura || null,
    massaMagra: estado.massaMagra || null,
    massaGorda: estado.massaGorda || null,
    tmb:        estado.tmb || null,
    get:        estado.get || null,
    rcq:        estado.rcq || null,
    // perimetrias
    perimetrias: coletarPerimetrias(),
    // dobras
    dobras: coletarDobras(),
    protocolo: document.querySelector('input[name="protocolo"]:checked').value,
    soma:       estado.soma || null,
    dc:         estado.dc || null,
  };

  const historico = carregarHistoricoLocal();
  historico.unshift(registro);
  localStorage.setItem('af_pro_historico', JSON.stringify(historico));

  mostrarToast(`✓ Avaliação de ${nome} salva com sucesso!`, 'success');
  renderizarHistorico();
  carregarGraficoEvolucao();
}

function coletarPerimetrias() {
  const ids = ['pescoco','ombros','torax','cintura','abdomen','quadril',
    'braco-d','braco-e','anteb-d','anteb-e','coxa-d','coxa-e','pant-d','pant-e'];
  const obj = {};
  ids.forEach(id => {
    const v = document.getElementById('p-' + id)?.value;
    if (v) obj[id] = parseFloat(v);
  });
  return obj;
}

function coletarDobras() {
  const ids = ['peitoral','abdominal','coxa','triceps','supra-iliaca','subescapular','axilar'];
  const obj = {};
  ids.forEach(id => {
    const el = document.getElementById('d-' + id);
    if (el && el.value) obj[id] = parseFloat(el.value);
  });
  return obj;
}

/* ══════════════════ HISTÓRICO — CARREGAR LOCAL ══════════════════ */
function carregarHistoricoLocal() {
  try {
    return JSON.parse(localStorage.getItem('af_pro_historico') || '[]');
  } catch { return []; }
}

/* ══════════════════ HISTÓRICO — RENDER ══════════════════ */
function renderizarHistorico() {
  const historico  = carregarHistoricoLocal();
  const container  = document.getElementById('historico-lista');

  if (historico.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" width="48" height="48"><path d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg>
        <p>Nenhuma avaliação salva ainda.</p>
        <p class="text-muted">Preencha os dados e clique em <strong>Salvar Avaliação</strong>.</p>
      </div>`;
    return;
  }

  container.innerHTML = historico.map(r => `
    <div class="historico-item" id="hitem-${r.id}">
      <div class="historico-thumb">${iniciais(r.nome)}</div>
      <div class="historico-info">
        <div class="historico-nome">${r.nome}</div>
        <div class="historico-meta">
          ${formatarData(r.data)} · ${r.sexo === 'M' ? 'Masc.' : 'Fem.'} · ${r.idade} anos
          ${r.peso ? `· ${r.peso} kg` : ''}
          ${r.pctGordura ? `· ${r.pctGordura.toFixed(1)}% gordura` : ''}
        </div>
      </div>
      <div class="historico-actions">
        <button class="btn btn-outline btn-sm" onclick="carregarAvaliacao(${r.id})">Carregar</button>
        <button class="btn btn-danger btn-sm" onclick="excluirAvaliacao(${r.id})">Excluir</button>
      </div>
    </div>
  `).join('');
}

/* ══════════════════ CARREGAR AVALIAÇÃO ══════════════════ */
function carregarAvaliacao(id) {
  const historico = carregarHistoricoLocal();
  const r = historico.find(h => h.id === id);
  if (!r) return;

  document.getElementById('nome').value    = r.nome;
  document.getElementById('sexo').value    = r.sexo;
  document.getElementById('idade').value   = r.idade;
  document.getElementById('peso').value    = r.peso || '';
  document.getElementById('altura').value  = r.altM || '';
  document.getElementById('objetivo').value = r.objetivo || '';
  document.getElementById('nivel').value   = r.nivel || '1.55';
  document.getElementById('data-aval').value = r.data;
  document.getElementById('badge-data').textContent = formatarData(r.data);

  // protocolo
  const proto = document.querySelector(`input[name="protocolo"][value="${r.protocolo}"]`);
  if (proto) proto.checked = true;

  atualizarCamposAdipometria();

  // dobras
  if (r.dobras) {
    setTimeout(() => {
      Object.entries(r.dobras).forEach(([key, val]) => {
        const el = document.getElementById('d-' + key);
        if (el) el.value = val;
      });
    }, 50);
  }

  // perimetrias
  if (r.perimetrias) {
    const ids = ['pescoco','ombros','torax','cintura','abdomen','quadril',
      'braco-d','braco-e','anteb-d','anteb-e','coxa-d','coxa-e','pant-d','pant-e'];
    ids.forEach(k => {
      const el = document.getElementById('p-' + k);
      if (el && r.perimetrias[k]) el.value = r.perimetrias[k];
    });
  }

  setTimeout(() => {
    calcularTudo();
    carregarGraficoEvolucao();
  }, 100);

  fecharModal();
  mostrarToast(`Avaliação de ${r.nome} carregada.`, 'success');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ══════════════════ EXCLUIR AVALIAÇÃO ══════════════════ */
function excluirAvaliacao(id) {
  if (!confirm('Excluir esta avaliação? Esta ação não pode ser desfeita.')) return;
  let historico = carregarHistoricoLocal();
  historico = historico.filter(h => h.id !== id);
  localStorage.setItem('af_pro_historico', JSON.stringify(historico));
  renderizarHistorico();
  // rebuild modal se aberto
  const backdrop = document.getElementById('modal-backdrop');
  if (backdrop.classList.contains('open')) abrirHistorico();
  mostrarToast('Avaliação excluída.', 'error');
  carregarGraficoEvolucao();
}

/* ══════════════════ NOVA AVALIAÇÃO ══════════════════ */
function novaAvaliacao() {
  if (!confirm('Limpar todos os campos e iniciar nova avaliação?')) return;

  const fields = ['nome','idade','peso','altura',
    'p-pescoco','p-ombros','p-torax','p-cintura','p-abdomen','p-quadril',
    'p-braco-d','p-braco-e','p-anteb-d','p-anteb-e',
    'p-coxa-d','p-coxa-e','p-pant-d','p-pant-e'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  document.getElementById('sexo').value     = 'F';
  document.getElementById('objetivo').value = 'Emagrecimento';
  document.getElementById('nivel').value    = '1.55';

  const hoje = new Date().toISOString().split('T')[0];
  document.getElementById('data-aval').value = hoje;
  document.getElementById('badge-data').textContent = formatarData(hoje);

  // limpar resultados
  const resetIds = [
    'res-imc','res-imc-class','res-peso-ideal','res-massa-magra','res-massa-gorda','res-pct-gordura',
    'res-pct-class','res-soma-dobras','res-densidade','res-gordura-siri',
    'res-rcq','res-rcq-class','res-tmb','res-get','res-nivel',
    'dash-imc','dash-imc-tag','dash-gordura','dash-gordura-tag','dash-magra','dash-gorda',
    'dash-rcq','dash-rcq-tag','dash-tmb','dash-get','dash-ideal'
  ];
  resetIds.forEach(id => { const el = document.getElementById(id); if (el) el.textContent = '—'; });

  document.getElementById('imc-marker').style.left = '0%';
  document.getElementById('meta-table-body').innerHTML =
    '<tr><td colspan="3" style="text-align:center;color:#94a3b8">Calcule primeiro peso e altura</td></tr>';

  estado = {};
  atualizarCamposAdipometria();
  chartComposicao.data.datasets[0].data = [0, 0];
  chartComposicao.update('none');
  chartDobras.data.labels = [];
  chartDobras.data.datasets[0].data = [];
  chartDobras.update('none');

  mostrarToast('Nova avaliação iniciada.', 'success');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ══════════════════ MODAL ══════════════════ */
function abrirHistorico() {
  const historico = carregarHistoricoLocal();
  const body      = document.getElementById('modal-historico-body');

  if (historico.length === 0) {
    body.innerHTML = `
      <div class="empty-state" style="padding:32px 0">
        <p>Nenhuma avaliação salva ainda.</p>
      </div>`;
  } else {
    body.innerHTML = historico.map(r => `
      <div class="historico-item">
        <div class="historico-thumb">${iniciais(r.nome)}</div>
        <div class="historico-info">
          <div class="historico-nome">${r.nome}</div>
          <div class="historico-meta">
            ${formatarData(r.data)} · ${r.sexo === 'M' ? 'Masc.' : 'Fem.'} · ${r.peso ? r.peso + ' kg' : ''}
          </div>
        </div>
        <div class="historico-actions">
          <button class="btn btn-outline btn-sm" onclick="carregarAvaliacao(${r.id})">Carregar</button>
          <button class="btn btn-danger btn-sm" onclick="excluirAvaliacao(${r.id})">Excluir</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('modal-backdrop').classList.add('open');
}

function fecharModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
}

/* ══════════════════ EXPORT PDF ══════════════════ */
function exportarPDF() {
  const nome   = document.getElementById('nome').value.trim() || 'Aluno';
  const sexo   = document.getElementById('sexo').value === 'M' ? 'Masculino' : 'Feminino';
  const idade  = document.getElementById('idade').value || '—';
  const peso   = document.getElementById('peso').value || '—';
  const altM   = document.getElementById('altura').value || '—';
  const obj    = document.getElementById('objetivo').value || '—';
  const data   = formatarData(document.getElementById('data-aval').value);
  const nivel  = document.getElementById('nivel').options[document.getElementById('nivel').selectedIndex].text.split('(')[0].trim();

  // perimetrias para tabela
  const labPerim = {
    pescoco:'Pescoço', ombros:'Ombros', torax:'Tórax', cintura:'Cintura',
    abdomen:'Abdômen', quadril:'Quadril', 'braco-d':'Braço Dir.', 'braco-e':'Braço Esq.',
    'anteb-d':'Antebraço Dir.', 'anteb-e':'Antebraço Esq.',
    'coxa-d':'Coxa Dir.', 'coxa-e':'Coxa Esq.',
    'pant-d':'Panturrilha Dir.', 'pant-e':'Panturrilha Esq.'
  };
  const perimRows = Object.entries(labPerim).map(([k, label]) => {
    const v = document.getElementById('p-' + k)?.value;
    return v ? `<tr><td>${label}</td><td>${v} cm</td></tr>` : '';
  }).join('');

  // dobras para tabela
  const labDobras = {
    peitoral:'Peitoral', abdominal:'Abdominal', coxa:'Coxa',
    triceps:'Tríceps', 'supra-iliaca':'Supra-ilíaca',
    subescapular:'Subescapular', axilar:'Axilar Média'
  };
  const dobrasRows = Object.entries(labDobras).map(([k, label]) => {
    const el = document.getElementById('d-' + k);
    return (el && el.value) ? `<tr><td>${label}</td><td>${el.value} mm</td></tr>` : '';
  }).join('');

  const tmb = document.getElementById('res-tmb').textContent;
  const get = document.getElementById('res-get').textContent;
  const imc = document.getElementById('res-imc').textContent;
  const imcCl = document.getElementById('res-imc-class').textContent;
  const pctG = document.getElementById('res-pct-gordura').textContent;
  const pctCl = document.getElementById('res-pct-class').textContent;
  const magra = document.getElementById('res-massa-magra').textContent;
  const gorda = document.getElementById('res-massa-gorda').textContent;
  const ideal = document.getElementById('res-peso-ideal').textContent;
  const rcq   = document.getElementById('res-rcq').textContent;
  const rcqCl = document.getElementById('res-rcq-class').textContent;
  const soma  = document.getElementById('res-soma-dobras').textContent;
  const dc    = document.getElementById('res-densidade').textContent;
  const siri  = document.getElementById('res-gordura-siri').textContent;
  const proto = document.querySelector('input[name="protocolo"]:checked').value;

  const html = `
  <div id="pdf-template" style="background:#fff;color:#1e293b;font-family:'Segoe UI',system-ui,sans-serif;padding:40px;width:794px;font-size:13px;line-height:1.5">
    <!-- CABEÇALHO -->
    <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #3b82f6;padding-bottom:18px;margin-bottom:24px">
      <div>
        <div style="font-size:20px;font-weight:800;color:#1e293b">Avaliação Física PRO</div>
        <div style="font-size:13px;color:#3b82f6;font-weight:600;margin-top:2px">Hugo Daflon Personal</div>
        <div style="font-size:11px;color:#64748b;margin-top:3px">CREF 070180-G/RJ · @daflonpersonal</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:11px;color:#64748b">Data da avaliação</div>
        <div style="font-size:16px;font-weight:700;color:#3b82f6">${data}</div>
      </div>
    </div>

    <!-- DADOS DO ALUNO -->
    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#3b82f6;border-left:3px solid #3b82f6;padding-left:10px;margin-bottom:14px">Dados do Aluno</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px">
      ${[
        ['Nome', nome], ['Sexo', sexo], ['Idade', idade + ' anos'], ['Objetivo', obj],
        ['Peso', peso + ' kg'], ['Altura', altM + ' m'], ['Nível de atividade', nivel], ['', '']
      ].map(([l,v]) => v ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:.06em;margin-bottom:3px">${l}</div>
        <div style="font-size:13px;font-weight:700;color:#1e293b">${v}</div>
      </div>` : '<div></div>').join('')}
    </div>

    <!-- COMPOSIÇÃO CORPORAL -->
    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#3b82f6;border-left:3px solid #3b82f6;padding-left:10px;margin-bottom:14px">Composição Corporal</div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:20px">
      ${[
        ['IMC', imc, 'kg/m²', imcCl],
        ['Peso Ideal', ideal, 'kg', ''],
        ['Massa Magra', magra, 'kg', ''],
        ['Massa Gorda', gorda, 'kg', ''],
        ['% Gordura', pctG, '%', pctCl],
      ].map(([l,v,u,t]) => `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px">
        <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:.06em">${l}</div>
        <div style="font-size:18px;font-weight:800;color:#1e293b;line-height:1.1;margin:3px 0">${v}</div>
        <div style="font-size:10px;color:#64748b">${u}${t ? ' · ' + t : ''}</div>
      </div>`).join('')}
    </div>

    <!-- ADIPOMETRIA -->
    ${dobrasRows ? `
    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#3b82f6;border-left:3px solid #3b82f6;padding-left:10px;margin-bottom:14px">
      Adipometria — Jackson & Pollock ${proto} dobras
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px">
      <table style="width:100%;border-collapse:collapse;font-size:12px">
        <thead>
          <tr><th style="background:#eff6ff;color:#3b82f6;font-size:10px;text-align:left;padding:7px 10px;text-transform:uppercase">Dobra</th>
              <th style="background:#eff6ff;color:#3b82f6;font-size:10px;text-align:left;padding:7px 10px;text-transform:uppercase">Valor</th></tr>
        </thead>
        <tbody>${dobrasRows}</tbody>
      </table>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${[['Soma das Dobras', soma, 'mm'],['Densidade Corporal', dc, 'g/cm³'],['% Gordura (Siri)', siri, '%']]
          .map(([l,v,u]) => `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8">${l}</div>
            <div style="font-size:16px;font-weight:800;color:#1e293b">${v} <span style="font-size:11px;font-weight:400;color:#64748b">${u}</span></div>
          </div>`).join('')}
      </div>
    </div>` : ''}

    <!-- PERIMETRIA -->
    ${perimRows ? `
    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#3b82f6;border-left:3px solid #3b82f6;padding-left:10px;margin-bottom:14px">Perimetria</div>
    <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:20px">
      <thead>
        <tr>
          <th style="background:#eff6ff;color:#3b82f6;text-align:left;padding:8px 10px;font-size:10px;text-transform:uppercase">Segmento</th>
          <th style="background:#eff6ff;color:#3b82f6;text-align:left;padding:8px 10px;font-size:10px;text-transform:uppercase">Medida</th>
        </tr>
      </thead>
      <tbody>${perimRows}</tbody>
    </table>` : ''}

    <!-- RCQ / METABOLISMO -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px">
      <div>
        <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#3b82f6;border-left:3px solid #3b82f6;padding-left:10px;margin-bottom:10px">RCQ</div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:12px">
          <div style="font-size:10px;color:#94a3b8;font-weight:700;text-transform:uppercase">Relação Cintura/Quadril</div>
          <div style="font-size:22px;font-weight:800;color:#1e293b;margin:4px 0">${rcq}</div>
          <div style="font-size:12px;color:#64748b">Risco: <strong>${rcqCl}</strong></div>
        </div>
      </div>
      <div>
        <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#3b82f6;border-left:3px solid #3b82f6;padding-left:10px;margin-bottom:10px">Metabolismo</div>
        <div style="display:flex;gap:8px">
          <div style="flex:1;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:12px">
            <div style="font-size:10px;color:#3b82f6;font-weight:700;text-transform:uppercase">TMB</div>
            <div style="font-size:18px;font-weight:800;color:#1e293b;margin:3px 0">${tmb}</div>
            <div style="font-size:10px;color:#64748b">kcal/dia</div>
          </div>
          <div style="flex:1;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:6px;padding:12px">
            <div style="font-size:10px;color:#10b981;font-weight:700;text-transform:uppercase">GET</div>
            <div style="font-size:18px;font-weight:800;color:#1e293b;margin:3px 0">${get}</div>
            <div style="font-size:10px;color:#64748b">kcal/dia</div>
          </div>
        </div>
      </div>
    </div>

    <!-- RODAPÉ -->
    <div style="margin-top:24px;padding-top:14px;border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8;text-align:center">
      Relatório gerado por Avaliação Física PRO · Hugo Daflon Personal · CREF 070180-G/RJ · @daflonpersonal
    </div>
  </div>`;

  const container = document.getElementById('pdf-content');
  container.innerHTML = html;
  container.style.display = 'block';

  const opt = {
    margin:     [8, 8],
    filename:   `avaliacao-${nome.replace(/\s+/g,'-').toLowerCase()}-${document.getElementById('data-aval').value}.pdf`,
    image:      { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
    jsPDF:      { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  mostrarToast('Gerando PDF…', 'success');
  html2pdf().set(opt).from(container.querySelector('#pdf-template')).save().then(() => {
    container.style.display = 'none';
    container.innerHTML     = '';
    mostrarToast(`✓ PDF exportado com sucesso!`, 'success');
  });
}

/* ══════════════════ HELPERS ══════════════════ */
function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val ?? '—';
}

function formatarData(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function iniciais(nome) {
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

function mostrarToast(msg, tipo = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${tipo} show`;
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { t.classList.remove('show'); }, 3500);
}
