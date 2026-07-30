/* =========================================================================
   SHAPEHOUSE — treino.js
   Duas engines nesta página:
   1) Treino Personalizado — monta um split PPL (ou adaptado) a partir do
      objetivo, dias disponíveis, experiência e equipamentos.
   2) Treino TAF — classifica o desempenho atual e gera um plano
      progressivo de 4 semanas.
   ========================================================================= */

/* ---------------------------------------------------------------------
   1) TREINO PERSONALIZADO
--------------------------------------------------------------------- */

/** Banco de exercícios por categoria (push / pull / legs / core) e equipamento compatível. */
const BANCO_EXERCICIOS = {
  push: [
    { nome: 'Supino reto com barra',        musculo: 'Peito',   equip: ['academia'] },
    { nome: 'Supino com halteres',          musculo: 'Peito',   equip: ['halteres', 'academia'] },
    { nome: 'Flexão de braço',              musculo: 'Peito',   equip: ['corporal'] },
    { nome: 'Flexão diamante',              musculo: 'Tríceps', equip: ['corporal'] },
    { nome: 'Desenvolvimento militar',      musculo: 'Ombro',   equip: ['academia', 'halteres'] },
    { nome: 'Elevação lateral',             musculo: 'Ombro',   equip: ['halteres', 'elasticos'] },
    { nome: 'Tríceps na polia (corda)',     musculo: 'Tríceps', equip: ['academia'] },
    { nome: 'Mergulho nas paralelas',       musculo: 'Tríceps', equip: ['paralelas'] },
    { nome: 'Tríceps testa com halteres',   musculo: 'Tríceps', equip: ['halteres'] },
  ],
  pull: [
    { nome: 'Barra fixa (pull-up)',         musculo: 'Costas',  equip: ['barra'] },
    { nome: 'Remada curvada com barra',     musculo: 'Costas',  equip: ['academia'] },
    { nome: 'Puxada alta na polia',         musculo: 'Costas',  equip: ['academia'] },
    { nome: 'Remada unilateral com halter', musculo: 'Costas',  equip: ['halteres'] },
    { nome: 'Remada com elástico',          musculo: 'Costas',  equip: ['elasticos'] },
    { nome: 'Remada invertida (TRX/mesa)',  musculo: 'Costas',  equip: ['corporal'] },
    { nome: 'Rosca direta com barra',       musculo: 'Bíceps',  equip: ['academia'] },
    { nome: 'Rosca alternada com halteres', musculo: 'Bíceps',  equip: ['halteres'] },
    { nome: 'Face pull no elástico',        musculo: 'Ombro post.', equip: ['elasticos'] },
  ],
  legs: [
    { nome: 'Agachamento livre',            musculo: 'Quadríceps', equip: ['academia', 'corporal'] },
    { nome: 'Agachamento com halteres',     musculo: 'Quadríceps', equip: ['halteres'] },
    { nome: 'Levantamento terra',           musculo: 'Posterior',  equip: ['academia'] },
    { nome: 'Afundo (avanço)',              musculo: 'Glúteo',     equip: ['corporal', 'halteres'] },
    { nome: 'Agachamento búlgaro',          musculo: 'Glúteo',     equip: ['halteres', 'corporal'] },
    { nome: 'Cadeira extensora',            musculo: 'Quadríceps', equip: ['academia'] },
    { nome: 'Ponte de glúteo',              musculo: 'Glúteo',     equip: ['corporal', 'elasticos'] },
    { nome: 'Panturrilha em pé',            musculo: 'Panturrilha', equip: ['academia', 'corporal'] },
  ],
  core: [
    { nome: 'Prancha abdominal',            musculo: 'Core', equip: ['corporal'] },
    { nome: 'Abdominal supra',              musculo: 'Core', equip: ['corporal'] },
    { nome: 'Elevação de pernas',           musculo: 'Core', equip: ['corporal', 'barra'] },
    { nome: 'Russian twist',                musculo: 'Core (oblíquos)', equip: ['corporal'] },
  ],
};

/** Parâmetros de séries/reps/descanso por objetivo. */
const PARAMS_OBJETIVO = {
  hipertrofia:   { series: '3-4', reps: '8-12',  descanso: '60-90s' },
  forca:         { series: '4-5', reps: '4-6',   descanso: '2-3min' },
  emagrecimento: { series: '3',   reps: '15-20', descanso: '30-45s' },
  resistencia:   { series: '3',   reps: '15-20', descanso: '30-45s' },
};

/** Define quantos exercícios por dia conforme experiência. */
const QTD_EXERCICIOS_POR_EXPERIENCIA = { iniciante: 4, intermediario: 5, avancado: 6 };

/** Divisão de dias preferindo PPL; adapta para outras quantidades de dias. */
function definirSplit(dias) {
  const splits = {
    2: ['full', 'full'],
    3: ['push', 'pull', 'legs'],
    4: ['push', 'pull', 'legs', 'full'],
    5: ['push', 'pull', 'legs', 'push', 'pull'],
    6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
  };
  if (splits[dias]) return splits[dias];
  // fallback: cicla push/pull/legs para qualquer outra quantidade
  const base = ['push', 'pull', 'legs'];
  return Array.from({ length: dias }, (_, i) => base[i % base.length]);
}

function filtrarPorEquipamento(lista, equipamentosDisponiveis) {
  return lista.filter((ex) => ex.equip.some((e) => equipamentosDisponiveis.includes(e)));
}

function montarDiaFull(equip, qtd) {
  const push = filtrarPorEquipamento(BANCO_EXERCICIOS.push, equip);
  const pull = filtrarPorEquipamento(BANCO_EXERCICIOS.pull, equip);
  const legs = filtrarPorEquipamento(BANCO_EXERCICIOS.legs, equip);
  const core = filtrarPorEquipamento(BANCO_EXERCICIOS.core, equip);
  const selecionados = [
    legs[0], push[0], pull[0], legs[1] || legs[0], push[1] || push[0], core[0],
  ].filter(Boolean);
  return selecionados.slice(0, qtd);
}

function montarDiaCategoria(categoria, equip, qtd) {
  const disponiveis = filtrarPorEquipamento(BANCO_EXERCICIOS[categoria], equip);
  if (disponiveis.length === 0) return [];
  // repete a lista caso não haja exercícios suficientes para a quantidade pedida
  const resultado = [];
  let i = 0;
  while (resultado.length < qtd && i < qtd * 3) {
    const ex = disponiveis[i % disponiveis.length];
    if (!resultado.includes(ex)) resultado.push(ex);
    i += 1;
  }
  return resultado;
}

const NOME_DIA = { push: 'Push (Peito, Ombro, Tríceps)', pull: 'Pull (Costas, Bíceps)', legs: 'Legs (Pernas, Glúteo)', full: 'Full Body' };

function gerarTreino({ objetivo, dias, experiencia, equipamentos }) {
  const split = definirSplit(dias);
  const qtdExercicios = QTD_EXERCICIOS_POR_EXPERIENCIA[experiencia];
  const params = PARAMS_OBJETIVO[objetivo];

  const planoAdaptado = equipamentos.length === 1 && equipamentos[0] === 'corporal'
    ? true : false;

  const diasPlano = split.map((tipo, index) => {
    const exercicios = tipo === 'full'
      ? montarDiaFull(equipamentos, qtdExercicios)
      : montarDiaCategoria(tipo, equipamentos, qtdExercicios);
    return {
      titulo: `Treino ${String.fromCharCode(65 + index)} — ${NOME_DIA[tipo]}`,
      exercicios,
    };
  });

  return { diasPlano, params, adaptado: planoAdaptado || diasPlano.some((d) => d.exercicios.length < 3) };
}

function renderizarTreino(resultado, form) {
  const objetivoLabel = {
    hipertrofia: 'hipertrofia', forca: 'força', emagrecimento: 'emagrecimento', resistencia: 'resistência muscular',
  }[form.objetivo];

  document.getElementById('tr-titulo-plano').textContent = resultado.adaptado ? 'Seu treino adaptado' : 'Seu treino PPL';
  document.getElementById('tr-sub-plano').textContent = resultado.adaptado
    ? `Split adaptado ao equipamento disponível, focado em ${objetivoLabel}, ${form.dias} dias por semana.`
    : `Divisão Push / Pull / Legs, focada em ${objetivoLabel}, ${form.dias} dias por semana.`;

  const cont = document.getElementById('dias-treino');
  cont.innerHTML = resultado.diasPlano.map((dia) => `
    <div class="workout-day reveal-up in-view">
      <div class="workout-day-head">
        <h4>${dia.titulo}</h4>
        <span class="badge">${resultado.params.series} séries · ${resultado.params.reps} reps · ${resultado.params.descanso} descanso</span>
      </div>
      <table class="exercise-table">
        <thead>
          <tr><th>Exercício</th><th>Grupo muscular</th><th>Séries</th><th>Reps</th><th>Descanso</th></tr>
        </thead>
        <tbody>
          ${dia.exercicios.map((ex) => `
            <tr>
              <td class="name">${ex.nome}</td>
              <td><span class="muscle-tag">${ex.musculo}</span></td>
              <td>${resultado.params.series}</td>
              <td>${resultado.params.reps}</td>
              <td>${resultado.params.descanso}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `).join('');

  const wrap = document.getElementById('resultado-treino');
  wrap.classList.add('show');
  wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------------------------------------------------------------------
   2) TREINO TAF
--------------------------------------------------------------------- */

/** Referências aproximadas de desempenho por nível (usadas como meta de evolução). */
const METAS_TAF = {
  iniciante:     { barras: 4,  metros50: 9.0, distancia12min: 1800, abdominais: 25 },
  intermediario: { barras: 10, metros50: 8.0, distancia12min: 2400, abdominais: 40 },
  avancado:      { barras: 16, metros50: 7.2, distancia12min: 2800, abdominais: 55 },
};

const NOME_NIVEL = { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' };

/** Gera um plano progressivo de 4 semanas evoluindo em direção à meta do nível. */
function gerarPlanoTaf(nivel, desempenho) {
  const meta = METAS_TAF[nivel];
  const semanas = [1, 2, 3, 4].map((semana) => {
    const progresso = semana / 4;
    const metaBarras = Math.round(desempenho.barras + (meta.barras - desempenho.barras) * progresso * 0.5);
    const metaAbdominais = Math.round(desempenho.abdominais + (meta.abdominais - desempenho.abdominais) * progresso * 0.5);
    const metaDistancia = Math.round(desempenho.distancia12min + (meta.distancia12min - desempenho.distancia12min) * progresso * 0.4);

    return {
      semana,
      objetivo: `Evoluir para ${Math.max(metaBarras, desempenho.barras)} barras, ${Math.max(metaAbdominais, desempenho.abdominais)} abdominais/min e ${Math.max(metaDistancia, desempenho.distancia12min)}m em 12min.`,
      aquecimento: '5-8min de corrida leve + mobilidade de ombro, quadril e tornozelo.',
      principal: [
        `Barra fixa: ${4 + semana} séries até quase a falha, descanso de 90s.`,
        `Corrida de 50m: ${6} tiros com descanso completo entre eles, focando em explosão.`,
        `Corrida contínua: ${20 + semana * 2}min em ritmo moderado a forte.`,
        `Abdominais: ${3 + Math.min(semana, 3)} séries de 1 minuto, descanso de 45s.`,
      ],
      descanso: semana < 4 ? '1 dia completo de descanso ativo (caminhada leve) entre os treinos intensos.' : '2 dias de descanso antes de reavaliar seu desempenho.',
      alongamento: '10min de alongamento de posterior de coxa, panturrilha, peitoral e dorsal ao final de cada sessão.',
    };
  });
  return semanas;
}

function classificarDesempenho(desempenho) {
  // aponta o nível mais próximo do desempenho atual, usado apenas como referência textual
  const pontuar = (nivel) => {
    const m = METAS_TAF[nivel];
    let pontos = 0;
    if (desempenho.barras >= m.barras) pontos += 1;
    if (desempenho.metros50 <= m.metros50) pontos += 1;
    if (desempenho.distancia12min >= m.distancia12min) pontos += 1;
    if (desempenho.abdominais >= m.abdominais) pontos += 1;
    return pontos;
  };
  const pontos = { iniciante: pontuar('iniciante'), intermediario: pontuar('intermediario'), avancado: pontuar('avancado') };
  if (pontos.avancado >= 3) return 'avancado';
  if (pontos.intermediario >= 2) return 'intermediario';
  return 'iniciante';
}

function renderizarTaf(nivelEscolhido, desempenho) {
  const semanas = gerarPlanoTaf(nivelEscolhido, desempenho);
  const nivelAtual = classificarDesempenho(desempenho);

  document.getElementById('taf-res-nivel').textContent = NOME_NIVEL[nivelEscolhido];
  document.getElementById('taf-res-sub').textContent =
    `Seu desempenho atual está compatível com o nível ${NOME_NIVEL[nivelAtual]}. O plano abaixo evolui progressivamente rumo ao nível ${NOME_NIVEL[nivelEscolhido]}.`;

  const cont = document.getElementById('taf-semanas');
  cont.innerHTML = semanas.map((s) => `
    <div class="taf-week-card reveal-up in-view">
      <h4>Semana ${s.semana}</h4>
      <p class="taf-week-goal">${s.objetivo}</p>
      <div class="taf-phases">
        <div class="taf-phase"><span class="ph-label">Aquecimento</span><p>${s.aquecimento}</p></div>
        <div class="taf-phase"><span class="ph-label">Treino principal</span><p>${s.principal.join(' ')}</p></div>
        <div class="taf-phase"><span class="ph-label">Descanso</span><p>${s.descanso}</p></div>
        <div class="taf-phase"><span class="ph-label">Alongamento</span><p>${s.alongamento}</p></div>
      </div>
    </div>
  `).join('');

  const wrap = document.getElementById('resultado-taf');
  wrap.classList.add('show');
  wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------------------------------------------------------------------
   INICIALIZAÇÃO
--------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // --- Tabs ---
  const tabButtons = document.querySelectorAll('.tab-btn');
  const panels = { personalizado: document.getElementById('panel-personalizado'), taf: document.getElementById('panel-taf') };

  function ativarTab(nome) {
    tabButtons.forEach((b) => b.classList.toggle('active', b.dataset.tab === nome));
    Object.entries(panels).forEach(([key, el]) => el.classList.toggle('active', key === nome));
  }
  tabButtons.forEach((btn) => btn.addEventListener('click', () => ativarTab(btn.dataset.tab)));

  // permite acessar #taf diretamente (ex: link da Home)
  if (window.location.hash === '#taf') ativarTab('taf');

  // --- Formulário: Treino Personalizado ---
  const formTreino = document.getElementById('form-treino');
  formTreino.addEventListener('submit', (e) => {
    e.preventDefault();
    const equipamentos = Array.from(
      formTreino.querySelectorAll('.check-grid input:checked')
    ).map((i) => i.value);

    const erroEl = document.getElementById('erro-equip');
    if (equipamentos.length === 0) {
      erroEl.style.display = 'block';
      return;
    }
    erroEl.style.display = 'none';

    const form = {
      objetivo: document.getElementById('tr-objetivo').value,
      dias: Number(document.getElementById('tr-dias').value),
      experiencia: document.getElementById('tr-experiencia').value,
      equipamentos,
    };
    const resultado = gerarTreino(form);
    renderizarTreino(resultado, form);
  });

  // --- Seleção de nível TAF ---
  const nivelCards = document.querySelectorAll('.taf-level-card');
  const formTaf = document.getElementById('form-taf');
  let nivelSelecionado = null;

  nivelCards.forEach((card) => {
    card.addEventListener('click', () => {
      nivelCards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      nivelSelecionado = card.dataset.nivel;
      formTaf.style.display = 'grid';
      formTaf.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  formTaf.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!nivelSelecionado) return;
    const desempenho = {
      barras: Number(document.getElementById('taf-barras').value),
      metros50: Number(document.getElementById('taf-50m').value),
      distancia12min: Number(document.getElementById('taf-12min').value),
      abdominais: Number(document.getElementById('taf-abdominais').value),
    };
    renderizarTaf(nivelSelecionado, desempenho);
  });
});
