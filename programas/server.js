const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Caminho do arquivo JSON
const caminhoDB = "./produtos.json";

function lerProdutos() {
  return JSON.parse(fs.readFileSync(caminhoDB, "utf8"));
}

function salvarProdutos(lista) {
  fs.writeFileSync(caminhoDB, JSON.stringify(lista, null, 2));
}

// GET – listar
app.get("/produtos", (req, res) => {
  res.json(lerProdutos());
});

// POST – adicionar
app.post("/produtos", (req, res) => {
  const produtos = lerProdutos();
  const { titulo, categoria, preco } = req.body;

  if (!titulo || !categoria || !preco) {
    return res.status(400).json({ erro: "Campos obrigatórios!" });
  }

  const novo = {
    id: produtos.length > 0 ? produtos[produtos.length - 1].id + 1 : 1,
    titulo,
    categoria,
    preco: parseFloat(preco)
  };

  produtos.push(novo);
  salvarProdutos(produtos);

  res.json(novo);
});

// PUT – editar
app.put("/produtos/:id", (req, res) => {
  const produtos = lerProdutos();
  const id = parseInt(req.params.id);

  const indice = produtos.findIndex(p => p.id === id);
  if (indice === -1) return res.status(404).json({ erro: "Não encontrado" });

  produtos[indice] = { ...produtos[indice], ...req.body };
  salvarProdutos(produtos);

  res.json(produtos[indice]);
});

// DELETE – remover
app.delete("/produtos/:id", (req, res) => {
  const produtos = lerProdutos();
  const id = parseInt(req.params.id);

  const resultado = produtos.filter(p => p.id !== id);
  salvarProdutos(resultado);

  res.json({ mensagem: "Produto removido" });
});

// Servir frontend
app.use(express.static("public"));

app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));