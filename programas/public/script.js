var produtos = [];
var carrinho = [];
var termoBusca = "";

var grade = document.getElementById("grade");
var contadorCarrinho = document.getElementById("contadorCarrinho");

// Buscar produtos do servidor
async function carregarProdutos() {
  const res = await fetch("/produtos");
  produtos = await res.json();
  mostrarProdutos();
}

// Salvar novo produto no backend
async function salvarProduto() {
  const titulo = document.getElementById("nomeProduto").value;
  const categoria = document.getElementById("categoriaProduto").value;
  const preco = document.getElementById("precoProduto").value;

  if (!titulo || !categoria || !preco)
    return mostrarAviso("Preencha todos os campos.");

  const res = await fetch("/produtos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titulo, categoria, preco })
  });

  const novo = await res.json();
  produtos.push(novo);
  mostrarProdutos();
  mostrarAviso("Produto adicionado!");
}

// Formata preço
function formatarPreco(v) {
  return "R$ " + parseFloat(v).toFixed(2).replace(".", ",");
}

// Exibir lista produtos
function mostrarProdutos() {
  grade.innerHTML = "";
  var lista = produtos.filter(p =>
    p.titulo.toLowerCase().includes(termoBusca)
  );

  document.getElementById("quantidadeResultados").textContent =
    lista.length + " resultados";

  lista.forEach(p => {
    var cartao = document.createElement("div");
    cartao.className = "cartao";
    cartao.innerHTML = `
      <div class="titulo">${p.titulo}</div>
      <div class="suave">${p.categoria}</div>
      <div class="linha">
        <div class="preco">${formatarPreco(p.preco)}</div>
        <button class="comprar" onclick="adicionarCarrinho(${p.id})">Adicionar</button>
      </div>
    `;
    grade.appendChild(cartao);
  });
}

function buscarProdutos() {
  termoBusca = document.getElementById("entradaBusca").value.toLowerCase();
  mostrarProdutos();
}

// Carrinho
function adicionarCarrinho(id) {
  var item = carrinho.find(i => i.id === id);

  if (item) item.qtd++;
  else carrinho.push({ id, qtd: 1 });

  atualizarCarrinho();
  mostrarAviso("Adicionado ao carrinho");
}

function atualizarCarrinho() {
  var total = carrinho.reduce((s, i) => s + i.qtd, 0);
  contadorCarrinho.textContent = total;

  var lista = document.getElementById("listaCarrinho");
  lista.innerHTML = "";

  carrinho.forEach(item => {
    var produto = produtos.find(p => p.id === item.id);

    var el = document.createElement("div");
    el.className = "item-carrinho";
    el.innerHTML = `
      <div>${produto.titulo}<br><span class="suave">${formatarPreco(produto.preco)}</span></div>
      <div class="acoes-item">
        <button onclick="removerItem(${produto.id})">✕</button>
        <div class="quantidade">
          <button onclick="diminuirQtd(${produto.id})">-</button>
          <input value="${item.qtd}" onchange="definirQtd(${produto.id}, this.value)">
          <button onclick="aumentarQtd(${produto.id})">+</button>
        </div>
      </div>
    `;
    lista.appendChild(el);
  });
 var totalValor = carrinho.reduce((s, item) => {
    let p = produtos.find(prod => prod.id === item.id);
    return s + item.qtd * p.preco;
  }, 0);

  document.getElementById("totalCompra").textContent =
    "Total: " + formatarPreco(totalValor);
}

function removerItem(id) {
  carrinho = carrinho.filter(i => i.id !== id);
  atualizarCarrinho();
  mostrarAviso("Produto removido");
}

function aumentarQtd(id) {
  carrinho.forEach(i => { if (i.id === id) i.qtd++; });
  atualizarCarrinho();
}

function diminuirQtd(id) {
  carrinho.forEach(i => { if (i.id === id && i.qtd > 1) i.qtd--; });
  atualizarCarrinho();
}

function definirQtd(id, v) {
  carrinho.forEach(i => {
    if (i.id === id) i.qtd = Math.max(1, parseInt(v) || 1);
  });
  atualizarCarrinho();
}

function abrirCarrinho() { 
  document.getElementById("gaveta").classList.add("abrir"); }

function fecharCarrinho() { 
  document.getElementById("gaveta").classList.remove("abrir"); }
  document.getElementById("abrirCarrinho").onclick = abrirCarrinho;

function finalizarCompra() {
  if (carrinho.length === 0)
    return mostrarAviso("Seu carrinho está vazio!");

  let totalValor = carrinho.reduce((s, item) => {
    let p = produtos.find(prod => prod.id === item.id);
    return s + item.qtd * p.preco;
  }, 0);

  alert(
    "💳 PAGAMENTO VIA PIX\n\n" +
    "Valor total: " + formatarPreco(totalValor) + "\n" +
    "Chave PIX: (12)3456-7890\n\n" +
    "Envie o comprovante para confirmar a compra."
  );
}

function mostrarAviso(msg) {
  var a = document.getElementById("aviso");
  a.textContent = msg;
  a.style.display = "block";
  setTimeout(() => a.style.display = "none", 1500);
}

async function adicionarNovoProduto() {
  const titulo = document.getElementById("novoNome").value.trim();
  const categoria = document.getElementById("novaCategoria").value.trim();
  const preco = document.getElementById("novoPreco").value.trim();

  if (!titulo || !categoria || !preco) {
    return mostrarAviso("Preencha todos os campos.");
  }

  const novo = { titulo, categoria, preco };

  try {
    const res = await fetch("/produtos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novo)
    });

    const criado = await res.json();

    produtos.push(criado);
    mostrarProdutos();
    mostrarAviso("Produto adicionado!");
  } catch (err) {
    mostrarAviso("Erro ao salvar o produto.");
  }
}
// Iniciar
carregarProdutos();