const ε0 = 8.85e-12; //(F/m)

// Mostra ou esconde o campo para digitar εr quando outro dielétrico é selecionado
function alterarMeio() {
  const meio = document.getElementById('meio').value;
  const campoCustom = document.getElementById('campoCustom');

  if (meio === 'dieletrico') {
    campoCustom.style.display = 'flex';
  } else {
    campoCustom.style.display = 'none';
  }

  calcular();
}
 
// Verifica se está no vácuo (εr = 1) ou com outro dielétrico
function calcular() {
  const meio = document.getElementById('meio').value;
  let epsilonR = 1;

  if (meio === 'dieletrico') {
    const valorDigitado = Number(document.getElementById('epsilonR').value);
    epsilonR = valorDigitado >= 1 ? valorDigitado : 1;
  }

  const areaCm2 = Number(document.getElementById('area').value);
  const distMm = Number(document.getElementById('distancia').value);
  const vab = Number(document.getElementById('tensao').value);

  document.getElementById('txtArea').textContent = areaCm2;
  document.getElementById('txtDist').textContent = distMm;
  document.getElementById('txtTensao').textContent = vab;

  // Converte cm² para m² e mm para m
  const areaM2 = areaCm2 * 0.0001;
  const distM = distMm * 0.001;

  // Fórmulas
  const epsilon = ε0 * epsilonR;                 // ε = ε₀ · εr
  const capacitancia = (epsilon * areaM2) / distM; // C = (ε · A) / d
  const carga = capacitancia * vab;              // Q = C · Vab
  const campoEletrico = vab / distM;             // E = Vab / d
  const densidadeCarga = carga / areaM2;         // σ = Q / A

  document.getElementById('resEpsilon').textContent = epsilon.toExponential(2);
  document.getElementById('resC').textContent = capacitancia.toExponential(2);
  document.getElementById('resQ').textContent = carga.toExponential(2);
  document.getElementById('resE').textContent = campoEletrico.toExponential(2);
  document.getElementById('resSigma').textContent = densidadeCarga.toExponential(2);

  const larguraVisual = areaCm2 * 2;
  const alturaEspaco = distMm * 7;

  const placaSuperior = document.getElementById('placaSuperior');
  const placaInferior = document.getElementById('placaInferior');
  const dieletrico = document.getElementById('dieletrico');

  placaSuperior.style.width = larguraVisual + 'px';
  placaInferior.style.width = larguraVisual + 'px';
  dieletrico.style.width = larguraVisual + 'px';
  dieletrico.style.height = alturaEspaco + 'px';

  if (meio === 'vacuo') {
    dieletrico.textContent = 'Vácuo / Ar';
    dieletrico.style.backgroundColor = 'transparent';
  } else {
    dieletrico.textContent = `Dielétrico (εr = ${epsilonR})`;
    dieletrico.style.backgroundColor = 'rgba(14, 165, 233, 0.16)';
  }

  const quantidadeSinais = Math.floor(areaCm2 / 5);
  placaSuperior.textContent = '+'.repeat(quantidadeSinais);
  placaInferior.textContent = '-'.repeat(quantidadeSinais);
}

// Executa uma vez ao abrir a página
calcular();