const params = {
  D: 120000, d: 400, S: 250, i: 0.22, z: 1.65,
  A: { P: 2.90, L: 6, sd: 120, nome:"Fornecedor A" },
  B: { P: 2.75, L:10, sd: 180, nome:"Fornecedor B" },
};
const fmtR$ = n => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const round = (n,dec=0)=> Number(n.toFixed(dec)).toLocaleString('pt-BR');
function calcStatics(p){
  const H = params.i * p.P;
  const LEC = Math.sqrt((2*params.D*params.S)/H);
  const SS = params.z * p.sd * Math.sqrt(p.L);
  const ROP = params.d * p.L + SS;
  const nPedidos = params.D / LEC;
  const custoPedidos = nPedidos * params.S;
  const estoqueMedio = (LEC/2) + SS;
  const custoManter = H * estoqueMedio;
  const custoAquis = params.D * p.P;
  const custoTotal = custoAquis + custoPedidos + custoManter;
  return {H, LEC, SS, ROP, nPedidos, custoPedidos, estoqueMedio, custoManter, custoAquis, custoTotal};
}
function renderDados(){
  const tbody = document.getElementById('tDados');
  const rows = [
    ['Demanda anual (D)','120.000 un/ano (≈ 400/dia; 300 dias)'],
    ['Custo por pedido (S)','R$ 250'],
    ['Nível de serviço (z)','95% (z ≈ 1,65)'],
    ['Taxa de manutenção (i)','22% ao ano'],
    ['Consumo diário (d)','400 un/dia'],
    ['Preço — A','R$ 2,90/un'],
    ['Prazo — A (dias)','6'],
    ['Desvio do consumo — A','120 un/dia'],
    ['Preço — B','R$ 2,75/un'],
    ['Prazo — B (dias)','10'],
    ['Desvio do consumo — B','180 un/dia']
  ];
  tbody.innerHTML = rows.map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b></td></tr>`).join('');
}
function renderPassos(statA, statB){
  const steps = [
    {title:'1) Custo para manter 1 un/ano (H) 🏷️', body:`H = i × preço<br>• A: 0,22 × 2,90 = <b>${fmtR$(statA.H)}</b><br>• B: 0,22 × 2,75 = <b>${fmtR$(statB.H)}</b>`},
    {title:'2) Quantidade ideal por pedido (LEC) 📦', body:`LEC = √(2DS/H) com 2DS = 60.000.000<br>• A: √(60.000.000 / ${statA.H.toFixed(3)}) ≈ <b>${round(statA.LEC)}</b> un<br>• B: √(60.000.000 / ${statB.H.toFixed(3)}) ≈ <b>${round(statB.LEC)}</b> un`},
    {title:'3) Estoque de segurança (colchão) 🛡️', body:`SS = z × desvio × √(prazo)<br>• A: 1,65 × 120 × √6 ≈ <b>${round(statA.SS)}</b> un<br>• B: 1,65 × 180 × √10 ≈ <b>${round(statB.SS)}</b> un`},
    {title:'4) Ponto de pedido (quando disparar) 🔔', body:`ROP = d × prazo + SS<br>• A: 400 × 6 + ${round(statA.SS)} = <b>${round(statA.ROP)}</b> un<br>• B: 400 × 10 + ${round(statB.SS)} = <b>${round(statB.ROP)}</b> un`},
    {title:'5) Quantos pedidos/ano e custo de pedir 📑', body:`n = D/LEC; custo anual = n × S<br>• A: ${round(statA.nPedidos,2)} pedidos → <b>${fmtR$(statA.custoPedidos)}</b><br>• B: ${round(statB.nPedidos,2)} pedidos → <b>${fmtR$(statB.custoPedidos)}</b>`},
    {title:'6) Custo de manter (estoque médio) 🧊', body:`Estoque médio ≈ LEC/2 + SS<br>• A: ${round(statA.LEC/2)} + ${round(statA.SS)} = <b>${round(statA.estoqueMedio)}</b> un → ${fmtR$(statA.custoManter)}<br>• B: ${round(statB.LEC/2)} + ${round(statB.SS)} = <b>${round(statB.estoqueMedio)}</b> un → ${fmtR$(statB.custoManter)}`},
    {title:'7) Custo de aquisição no ano 💸', body:`Aquisição = D × preço<br>• A: 120.000 × 2,90 = <b>${fmtR$(statA.custoAquis)}</b><br>• B: 120.000 × 2,75 = <b>${fmtR$(statB.custoAquis)}</b>`},
    {title:'8) Custo total anual (fotografia completa) 🧾', body:`Total ≈ aquisição + pedir + manter<br>• A: ${fmtR$(statA.custoAquis)} + ${fmtR$(statA.custoPedidos)} + ${fmtR$(statA.custoManter)} = <b>${fmtR$(statA.custoTotal)}</b><br>• B: ${fmtR$(statB.custoAquis)} + ${fmtR$(statB.custoPedidos)} + ${fmtR$(statB.custoManter)} = <b>${fmtR$(statB.custoTotal)}</b><br><br>Diferença: <b>${fmtR$(statA.custoTotal - statB.custoTotal)}</b> a favor de <b>${statB.custoTotal < statA.custoTotal ? 'Fornecedor B' : 'Fornecedor A'}</b>.`}
  ];
  const wrap = document.getElementById('steps');
  wrap.innerHTML = steps.map(s=>`
    <div class="col-12 col-lg-6">
      <div class="card step shadow-xl border-0 h-100">
        <div class="card-body">
          <h5 class="card-title">${s.title}</h5>
          <p class="card-text">${s.body}</p>
        </div>
      </div>
    </div>`).join('');
  document.getElementById('qtyPadrao').textContent = `~${round(statB.LEC)} un`;
  document.getElementById('ppB').textContent = `${round(statB.ROP)} un`;
  document.getElementById('supplierWin').textContent = statB.custoTotal < statA.custoTotal ? 'Fornecedor B' : 'Fornecedor A';
}
function toCSV(statA, statB){
  const lines = [
    'variavel,fornecedor,valor',
    `H,A,${statA.H}`,
    `H,B,${statB.H}`,
    `LEC,A,${statA.LEC}`,
    `LEC,B,${statB.LEC}`,
    `SS,A,${statA.SS}`,
    `SS,B,${statB.SS}`,
    `ROP,A,${statA.ROP}`,
    `ROP,B,${statB.ROP}`,
    `nPedidos,A,${statA.nPedidos}`,
    `nPedidos,B,${statB.nPedidos}`,
    `custoPedidos,A,${statA.custoPedidos}`,
    `custoPedidos,B,${statB.custoPedidos}`,
    `estoqueMedio,A,${statA.estoqueMedio}`,
    `estoqueMedio,B,${statB.estoqueMedio}`,
    `custoManter,A,${statA.custoManter}`,
    `custoManter,B,${statB.custoManter}`,
    `custoAquis,A,${statA.custoAquis}`,
    `custoAquis,B,${statB.custoAquis}`,
    `custoTotal,A,${statA.custoTotal}`,
    `custoTotal,B,${statB.custoTotal}`,
  ];
  const blob = new Blob([lines.join('\n')], {type:'text/csv'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cafelab_caso1_resultados.csv';
  a.click();
}
function main(){
  renderDados();
  const statA = calcStatics(params.A);
  const statB = calcStatics(params.B);
  renderPassos(statA, statB);
  document.getElementById('btnRecalcular').addEventListener('click', ()=>{
    const sA = calcStatics(params.A);
    const sB = calcStatics(params.B);
    renderPassos(sA, sB);
  });
  document.getElementById('btnCSV').addEventListener('click', ()=>{
    const sA = calcStatics(params.A);
    const sB = calcStatics(params.B);
    toCSV(sA, sB);
  });
}
document.addEventListener('DOMContentLoaded', main);
