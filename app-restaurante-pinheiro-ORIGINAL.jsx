import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ShoppingBag, Plus, Minus, Check, ArrowLeft, Trash2, MapPin, Phone, Copy,
  MessageCircle, Bike, Store, ChevronRight, ChevronUp, ChevronDown, Lock,
  UploadCloud, RotateCcw, AlertCircle,
} from "lucide-react";

/* ═══════════════ TOKENS ═══════════════ */
const C = {
  cream: "#F6F1CE", creamDeep: "#EDE7B8", card: "#FFFDF2",
  brown: "#6E3F27", brownSoft: "#9A6A4C", forest: "#3F5D2A",
  forestDeep: "#2B4020", lime: "#74C043", limeSoft: "#DCEFC6",
  ink: "#2A2418", alerta: "#B4472A",
};
const display = "'Oswald', 'Arial Narrow', sans-serif";
const body = "'Nunito', system-ui, sans-serif";

/* ═══════════════ CONFIGURAÇÃO PADRÃO ═══════════════
   Vale enquanto o cardapio.json não existe no repositório.
   O admin edita esta estrutura e publica. */
const CONFIG_PADRAO = {
  loja: {
    nome: "Restaurante Pinheiro",
    tagline: "Marmitex feito na hora · Cristais-MG",
    endereco: "Av. José Luiz da Costa Maia, 372A — Centro, Cristais-MG",
    whatsapp: "5535991561996",
    telefones: ["(35) 99156-1996", "(35) 99161-4341"],
    chavePix: "(35) 99156-1996",
    taxaEntrega: 5,
    tempoEntrega: "40 a 60 min",
    tempoRetirada: "cerca de 20 min",
  },
  textos: {
    eyebrow: "Cardápio deste domingo",
    titulo: "Monte sua\nmarmita",
    subtitulo:
      "Escolha os acompanhamentos, as saladas e peça sem sair do sofá. A gente prepara e leva quentinha até você.",
    destaqueRotulo: "Destaque do dia",
    destaqueNome: "Frango caipira",
    destaqueDescricao:
      "No caldo, com açafrão da terra e cheiro-verde. Adicione na hora de montar.",
  },
  tamanhos: [
    { id: "M", rotulo: "Marmita M", preco: 20, maxOpcoes: 6, maxSaladas: 3 },
    { id: "G", rotulo: "Marmita G", preco: 25, maxOpcoes: 9, maxSaladas: 5 },
  ],
  opcoes: [
    "Arroz branco", "Arroz com legumes", "Feijão em caldo", "Tropeiro",
    "Carne de panela", "Costelinha de porco", "Linguiça frita", "Jiló refogado",
    "Abobrinha batida", "Raviolli de carne", "Espaguete ao alho e óleo",
    "Batata doce frita", "Fritas palito",
  ],
  saladas: [
    "Alface crespa", "Tomate em rodelas", "Cenoura ralada", "Beterraba em cubos",
    "Couve-flor", "Maionese de legumes", "Marinada de cebola roxa",
  ],
  extras: [
    { nome: "Frango caipira", preco: 6 },
    { nome: "Porção extra de carne de panela", preco: 8 },
    { nome: "Ovo frito", preco: 3 },
  ],
  bebidas: [
    { nome: "Refrigerante lata 350ml", preco: 6,
      sabores: ["Coca-Cola", "Guaraná", "Fanta Laranja", "Fanta Uva", "Sprite"] },
    { nome: "Refrigerante 2L", preco: 12,
      sabores: ["Coca-Cola", "Guaraná", "Fanta Laranja", "Sprite"] },
    { nome: "Suco natural 500ml", preco: 8,
      sabores: ["Laranja", "Maracujá", "Abacaxi com hortelã"] },
    { nome: "Água mineral 500ml", preco: 3, sabores: ["Sem gás", "Com gás"] },
  ],
};

const REPO_PADRAO = "tisogiles-web/marmitex-pinheiro";

/* ═══════════════ UTIL ═══════════════ */
const brl = (v) =>
  (Number(String(v).replace(",", ".")) || 0).toLocaleString("pt-BR", {
    style: "currency", currency: "BRL",
  });
const uid = () => Math.random().toString(36).slice(2, 9);
const num = (v) => {
  const n = parseFloat(String(v).replace(",", "."));
  return isNaN(n) ? 0 : n;
};
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const clone = (o) => JSON.parse(JSON.stringify(o));

/* pontilhado para alinhar valores na mensagem do WhatsApp */
const linhaValor = (rotulo, valor, largura = 30) => {
  const v = brl(valor);
  const espaco = largura - rotulo.length - v.length;
  return espaco > 1 ? `${rotulo} ${".".repeat(espaco)} ${v}` : `${rotulo} — ${v}`;
};

/* ═══════════════ PEÇAS ═══════════════ */
function Pinheiros({ size = 34, cor = C.forest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 4 L33 20 H28 L36 34 H12 L20 20 H15 Z" fill={cor} />
      <path d="M11 14 L17 24 H14 L19 34 H3 L8 24 H5 Z" fill={cor} opacity="0.75" />
      <path d="M37 14 L43 24 H40 L45 34 H29 L34 24 H31 Z" fill={cor} opacity="0.75" />
      <rect x="22.5" y="33" width="3" height="9" rx="1" fill={cor} />
    </svg>
  );
}

function Titulo({ children, tone = C.brown, size = "text-2xl" }) {
  return (
    <h2 className={`${size} uppercase`}
      style={{ fontFamily: display, color: tone, letterSpacing: "0.06em", fontWeight: 700 }}>
      {children}
    </h2>
  );
}

function Chip({ label, ativo, bloqueado, onClick }) {
  return (
    <button onClick={onClick} disabled={bloqueado && !ativo}
      className="flex items-center justify-between w-full px-4 py-3 mb-2 text-left transition rounded-2xl"
      style={{
        fontFamily: body, fontWeight: 600, fontSize: "0.95rem",
        background: ativo ? C.forest : C.card,
        color: ativo ? C.cream : bloqueado ? "#B3AC93" : C.ink,
        border: `2px solid ${ativo ? C.forest : "#E3DCB6"}`,
        opacity: bloqueado && !ativo ? 0.55 : 1,
        cursor: bloqueado && !ativo ? "not-allowed" : "pointer",
      }}>
      <span>{label}</span>
      <span className="flex items-center justify-center w-6 h-6 rounded-full shrink-0"
        style={{ background: ativo ? C.lime : "transparent", border: ativo ? "none" : "2px solid #D8D1AC" }}>
        {ativo && <Check size={14} strokeWidth={3} color={C.forestDeep} />}
      </span>
    </button>
  );
}

function Bandeja({ opcoes, saladas, max }) {
  const slots = (qtd, total, cor) =>
    Array.from({ length: Math.max(total, 1) }).map((_, i) => (
      <div key={i} className="flex-1 transition-all duration-300 rounded-sm"
        style={{
          height: 22,
          background: i < qtd ? cor : "rgba(255,255,255,0.35)",
          border: "1px solid rgba(63,93,42,0.25)",
        }} />
    ));
  return (
    <div className="p-2 rounded-xl" style={{ background: "#D9D4C0", border: `2px solid ${C.brownSoft}` }}>
      <div className="flex gap-1 mb-1">{slots(opcoes, max.maxOpcoes, C.lime)}</div>
      <div className="flex gap-1">{slots(saladas, max.maxSaladas, C.forest)}</div>
    </div>
  );
}

function Campo({ label, valor, onChange, placeholder, tipo = "text", dica }) {
  return (
    <div className="mb-3">
      {label && (
        <label className="block mb-1 uppercase"
          style={{ fontFamily: display, fontSize: "0.72rem", letterSpacing: "0.14em", color: C.forest, fontWeight: 600 }}>
          {label}
        </label>
      )}
      <input type={tipo} value={valor} onChange={onChange} placeholder={placeholder}
        className="w-full px-4 py-3 rounded-2xl"
        style={{ fontFamily: body, background: C.card, border: `2px solid ${C.creamDeep}`, color: C.ink }} />
      {dica && <p className="mt-1 text-xs" style={{ fontFamily: body, color: C.brownSoft }}>{dica}</p>}
    </div>
  );
}

function AreaTexto({ label, valor, onChange, placeholder, rows = 3 }) {
  return (
    <div className="mb-3">
      {label && (
        <label className="block mb-1 uppercase"
          style={{ fontFamily: display, fontSize: "0.72rem", letterSpacing: "0.14em", color: C.forest, fontWeight: 600 }}>
          {label}
        </label>
      )}
      <textarea value={valor} onChange={onChange} placeholder={placeholder} rows={rows}
        className="w-full px-4 py-3 rounded-2xl"
        style={{ fontFamily: body, background: C.card, border: `2px solid ${C.creamDeep}`, color: C.ink, resize: "none" }} />
    </div>
  );
}

function Opcao({ ativo, onClick, icone, titulo, sub }) {
  return (
    <button onClick={onClick}
      className="flex items-center w-full gap-3 px-4 py-3 mb-2 text-left rounded-2xl"
      style={{
        background: ativo ? C.forest : C.card,
        border: `2px solid ${ativo ? C.forest : C.creamDeep}`,
        color: ativo ? C.cream : C.ink, fontFamily: body,
      }}>
      {icone}
      <div className="flex-1">
        <p style={{ fontWeight: 700 }}>{titulo}</p>
        {sub && <p style={{ fontSize: "0.78rem", opacity: 0.8 }}>{sub}</p>}
      </div>
      {ativo && <Check size={18} color={C.lime} strokeWidth={3} />}
    </button>
  );
}

function LinhaEdit({ valor, preco, onValor, onPreco, onSubir, onDescer, onRemover, primeiro, ultimo }) {
  const btn = {
    background: C.creamDeep, border: "none", borderRadius: 10,
    width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
  };
  return (
    <div className="p-2 mb-2 rounded-2xl" style={{ background: C.card, border: `2px solid ${C.creamDeep}` }}>
      <div className="flex gap-2">
        <input value={valor} onChange={onValor} className="flex-1 px-3 py-2 rounded-xl"
          style={{ fontFamily: body, background: C.cream, border: `1px solid ${C.creamDeep}`, color: C.ink, minWidth: 0 }} />
        {onPreco && (
          <input value={preco} onChange={onPreco} inputMode="decimal" className="px-3 py-2 rounded-xl"
            style={{ fontFamily: body, background: C.cream, border: `1px solid ${C.creamDeep}`, color: C.ink, width: 78 }} />
        )}
      </div>
      <div className="flex gap-2 mt-2">
        <button onClick={onSubir} disabled={primeiro} style={{ ...btn, opacity: primeiro ? 0.35 : 1 }} aria-label="Subir">
          <ChevronUp size={16} color={C.forest} />
        </button>
        <button onClick={onDescer} disabled={ultimo} style={{ ...btn, opacity: ultimo ? 0.35 : 1 }} aria-label="Descer">
          <ChevronDown size={16} color={C.forest} />
        </button>
        <div className="flex-1" />
        <button onClick={onRemover} style={btn} aria-label="Remover">
          <Trash2 size={16} color={C.alerta} />
        </button>
      </div>
    </div>
  );
}

function Botao({ children, onClick, cor = C.forest, texto = C.cream, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="flex items-center justify-center w-full gap-2 py-4 uppercase rounded-2xl"
      style={{
        background: cor, color: texto, fontFamily: display, fontSize: "1.02rem",
        fontWeight: 700, letterSpacing: "0.08em", opacity: disabled ? 0.5 : 1,
      }}>
      {children}
    </button>
  );
}

function BotaoVazado({ children, onClick }) {
  return (
    <button onClick={onClick}
      className="flex items-center justify-center w-full gap-2 py-3 rounded-2xl"
      style={{ fontFamily: body, fontWeight: 700, color: C.forest, background: "transparent", border: `2px solid ${C.brownSoft}` }}>
      {children}
    </button>
  );
}

function BotaoAdicionar({ children, onClick }) {
  return (
    <button onClick={onClick} className="w-full py-3 rounded-2xl"
      style={{ fontFamily: body, fontWeight: 700, color: C.forest, background: "transparent", border: `2px dashed ${C.brownSoft}` }}>
      {children}
    </button>
  );
}

/* ═══════════════ APP ═══════════════ */
export default function App() {
  const [cfg, setCfg] = useState(CONFIG_PADRAO);
  const [tela, setTela] = useState(
    typeof window !== "undefined" && window.location.hash === "#admin" ? "admin" : "cardapio"
  );
  const [carrinho, setCarrinho] = useState([]);
  const [montagem, setMontagem] = useState(null);
  const [cliente, setCliente] = useState({ nome: "", telefone: "", endereco: "", referencia: "" });
  const [entrega, setEntrega] = useState("entrega");
  const [pagamento, setPagamento] = useState("pix");
  const [troco, setTroco] = useState("");
  const [pedidoFeito, setPedidoFeito] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [erro, setErro] = useState("");
  const [toast, setToast] = useState("");
  const [pulso, setPulso] = useState(0);
  const [bebidaAberta, setBebidaAberta] = useState(null);

  const [rascunho, setRascunho] = useState(null);
  const [token, setToken] = useState(() => ls.get("pinheiro:token") || "");
  const [repo, setRepo] = useState(() => ls.get("pinheiro:repo") || REPO_PADRAO);
  const [statusPub, setStatusPub] = useState({ tipo: "", msg: "" });
  const [publicando, setPublicando] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`./cardapio.json?v=${Date.now()}`, { cache: "no-store" });
        if (!r.ok) return;
        const dados = await r.json();
        if (dados && dados.loja && Array.isArray(dados.tamanhos)) setCfg(dados);
      } catch {
        /* ainda sem cardápio publicado: segue com o padrão */
      }
    })();
    const cli = ls.get("pinheiro:cliente");
    if (cli) setCliente(cli);
    const onHash = () => setTela(window.location.hash === "#admin" ? "admin" : "cardapio");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 1900);
    return () => clearTimeout(t);
  }, [toast]);

  /* chip que voa do botão até a sacola */
  const voar = (origem, texto) => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const alvo = document.getElementById("btn-sacola");
      if (!alvo || !origem) return;
      const o = origem.getBoundingClientRect();
      const a = alvo.getBoundingClientRect();
      const el = document.createElement("div");
      el.textContent = texto;
      Object.assign(el.style, {
        position: "fixed", left: `${o.left}px`, top: `${o.top}px`,
        background: C.forest, color: C.cream, fontFamily: body, fontWeight: "800",
        fontSize: "12px", padding: "6px 12px", borderRadius: "999px",
        zIndex: "60", pointerEvents: "none", whiteSpace: "nowrap",
        boxShadow: "0 6px 18px rgba(43,64,32,0.35)",
        transition: "transform 640ms cubic-bezier(.45,-0.25,.35,1), opacity 640ms ease-in",
        transform: "translate(0px, 0px) scale(1)", opacity: "1",
      });
      document.body.appendChild(el);
      requestAnimationFrame(() => {
        const dx = a.left + a.width / 2 - (o.left + el.offsetWidth / 2);
        const dy = a.top + a.height / 2 - (o.top + el.offsetHeight / 2);
        el.style.transform = `translate(${dx}px, ${dy}px) scale(0.25)`;
        el.style.opacity = "0.15";
      });
      setTimeout(() => el.remove(), 720);
    } catch {
      /* animação é enfeite: se falhar, o pedido continua */
    }
  };

  const getTam = useCallback(
    (id) => cfg.tamanhos.find((t) => t.id === id) || cfg.tamanhos[0], [cfg]);

  const subtotal = useMemo(() => carrinho.reduce((s, i) => s + i.preco * i.qtd, 0), [carrinho]);
  const taxa = entrega === "entrega" && carrinho.length ? num(cfg.loja.taxaEntrega) : 0;
  const total = subtotal + taxa;
  const qtdItens = carrinho.reduce((s, i) => s + i.qtd, 0);

  const alterna = (campo, valor, limite) =>
    setMontagem((m) => {
      const lista = m[campo];
      if (lista.includes(valor)) return { ...m, [campo]: lista.filter((x) => x !== valor) };
      if (lista.length >= limite) return m;
      return { ...m, [campo]: [...lista, valor] };
    });

  const alternaExtra = (nome) =>
    setMontagem((m) => ({
      ...m,
      extras: m.extras.includes(nome) ? m.extras.filter((x) => x !== nome) : [...m.extras, nome],
    }));

  const precoMontagem = useMemo(() => {
    if (!montagem) return 0;
    const base = num(getTam(montagem.tamanhoId).preco);
    const ex = montagem.extras.reduce(
      (s, n) => s + num(cfg.extras.find((e) => e.nome === n)?.preco), 0);
    return base + ex;
  }, [montagem, cfg, getTam]);

  const addMarmita = () => {
    if (!montagem.opcoes.length) {
      setErro("Escolha pelo menos um acompanhamento para montar a marmita.");
      return;
    }
    setErro("");
    const t = getTam(montagem.tamanhoId);
    setCarrinho((c) => [...c, {
      id: uid(), tipo: "marmita", tamanhoRotulo: t.rotulo,
      opcoes: montagem.opcoes, saladas: montagem.saladas,
      extras: montagem.extras.map((n) => ({
        nome: n, preco: num(cfg.extras.find((e) => e.nome === n)?.preco),
      })),
      obs: montagem.obs, preco: precoMontagem, qtd: 1,
    }]);
    setMontagem(null);
    setPulso((x) => x + 1);
    setToast(`${t.rotulo} na sacola`);
    setTela("sacola");
  };

  const addBebida = (b, sabor, origem) => {
    const nome = sabor ? `${b.nome} — ${sabor}` : b.nome;
    setCarrinho((c) => {
      const ex = c.find((i) => i.tipo === "bebida" && i.nome === nome);
      if (ex) return c.map((i) => (i === ex ? { ...i, qtd: i.qtd + 1 } : i));
      return [...c, { id: uid(), tipo: "bebida", nome, preco: num(b.preco), qtd: 1 }];
    });
    setPulso((x) => x + 1);
    setToast(`${nome} na sacola`);
    voar(origem, "+1");
  };

  const mudaQtd = (id, d) =>
    setCarrinho((c) => c.map((i) => (i.id === id ? { ...i, qtd: i.qtd + d } : i)).filter((i) => i.qtd > 0));

  /* ── mensagem do WhatsApp ── */
  const textoPedido = (p) => {
    const dt = new Date(p.criadoEm);
    const dd = (n) => String(n).padStart(2, "0");
    const quando = `${dd(dt.getDate())}/${dd(dt.getMonth() + 1)} às ${dd(dt.getHours())}:${dd(dt.getMinutes())}`;
    const barra = "━━━━━━━━━━━━━━━━━━";
    const L = [];

    L.push(`*PEDIDO #${p.numero}*`);
    L.push(`_${cfg.loja.nome} · ${quando}_`);
    L.push(barra);
    L.push("");

    p.itens.forEach((i, idx) => {
      if (idx > 0) { L.push(barra); L.push(""); }
      const nome = i.tipo === "marmita" ? i.tamanhoRotulo : i.nome;
      L.push(`*${i.qtd}x ${nome.toUpperCase()}* — ${brl(i.preco * i.qtd)}`);
      if (i.tipo === "marmita") {
        L.push("");
        L.push("*Acompanhamentos*");
        i.opcoes.forEach((o) => L.push(`• ${o}`));
        if (i.saladas.length) {
          L.push("");
          L.push("*Saladas*");
          i.saladas.forEach((s) => L.push(`• ${s}`));
        }
        if (i.extras.length) {
          L.push("");
          L.push("*Adicionais*");
          i.extras.forEach((e) => L.push(`• ${e.nome} (+ ${brl(e.preco)})`));
        }
        if (i.obs) {
          L.push("");
          L.push("*Observação*");
          L.push(`_${i.obs}_`);
        }
      }
      L.push("");
    });

    L.push(barra);
    L.push(linhaValor("Subtotal", p.subtotal));
    if (p.taxa) L.push(linhaValor("Entrega", p.taxa));
    L.push(`*${linhaValor("TOTAL", p.total)}*`);
    L.push("");

    if (p.entrega === "entrega") {
      L.push("*ENTREGA*");
      L.push(`${p.cliente.nome} · ${p.cliente.telefone}`);
      L.push(p.cliente.endereco);
      if (p.cliente.referencia) L.push(`_Referência: ${p.cliente.referencia}_`);
    } else {
      L.push("*RETIRADA NO BALCÃO*");
      L.push(`${p.cliente.nome} · ${p.cliente.telefone}`);
    }
    L.push("");

    L.push("*PAGAMENTO*");
    if (p.pagamento === "pix") L.push("Pix — aguardando comprovante");
    else if (p.pagamento === "cartao") L.push("Cartão na entrega");
    else L.push(`Dinheiro${p.troco ? ` — troco para ${p.troco}` : " — sem troco"}`);

    return L.join("\n");
  };

  const finalizar = () => {
    if (!cliente.nome.trim() || !cliente.telefone.trim()) {
      setErro("Preencha seu nome e telefone para o restaurante entrar em contato.");
      return;
    }
    if (entrega === "entrega" && !cliente.endereco.trim()) {
      setErro("Informe o endereço de entrega.");
      return;
    }
    setErro("");
    const agora = new Date();
    const dd = (n) => String(n).padStart(2, "0");
    const numero = `${dd(agora.getDate())}${dd(agora.getMonth() + 1)}-${dd(agora.getHours())}${dd(agora.getMinutes())}`;
    const pedido = {
      numero, itens: carrinho, cliente, entrega,
      pagamento, troco, subtotal, taxa, total, criadoEm: agora.toISOString(),
    };
    ls.set("pinheiro:cliente", cliente);
    setPedidoFeito(pedido);
    setTela("confirmado");
  };

  const copiarPix = async () => {
    try {
      await navigator.clipboard.writeText(cfg.loja.chavePix);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch { setCopiado(false); }
  };

  const novoPedido = () => { setCarrinho([]); setPedidoFeito(null); setTela("cardapio"); };

  /* ── publicação no GitHub ── */
  const publicar = async () => {
    if (!token.trim()) { setStatusPub({ tipo: "erro", msg: "Informe o token do GitHub." }); return; }
    setPublicando(true);
    setStatusPub({ tipo: "", msg: "" });
    const url = `https://api.github.com/repos/${repo.trim()}/contents/cardapio.json`;
    const headers = { Authorization: `Bearer ${token.trim()}`, Accept: "application/vnd.github+json" };
    try {
      let sha;
      const atual = await fetch(`${url}?ref=main`, { headers });
      if (atual.status === 200) sha = (await atual.json()).sha;
      else if (atual.status === 401) throw new Error("Token inválido ou expirado.");
      else if (atual.status === 403) throw new Error("Token sem permissão de escrita neste repositório.");

      const texto = JSON.stringify(rascunho, null, 2);
      const bytes = new TextEncoder().encode(texto);
      let bin = "";
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      const conteudo = btoa(bin);

      const r = await fetch(url, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Atualiza cardápio pelo admin", content: conteudo, sha, branch: "main",
        }),
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.message || `Falha ${r.status}`);
      }
      ls.set("pinheiro:token", token.trim());
      ls.set("pinheiro:repo", repo.trim());
      setCfg(rascunho);
      setStatusPub({ tipo: "ok", msg: "Publicado. O site atualiza em 1 a 2 minutos." });
    } catch (e) {
      setStatusPub({ tipo: "erro", msg: e.message });
    } finally {
      setPublicando(false);
    }
  };

  const setR = (fn) => setRascunho((r) => { const c = clone(r); fn(c); return c; });
  const mover = (lista, i, d) => {
    const j = i + d;
    if (j < 0 || j >= lista.length) return;
    const tmp = lista[i]; lista[i] = lista[j]; lista[j] = tmp;
  };

  /* ═══════════════ TELAS ═══════════════ */
  const Header = ({ voltar, titulo }) => (
    <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3"
      style={{ background: C.cream, borderBottom: `2px solid ${C.creamDeep}` }}>
      {voltar ? (
        <button onClick={voltar} className="flex items-center justify-center rounded-full w-9 h-9"
          style={{ background: C.card, border: `2px solid ${C.creamDeep}` }} aria-label="Voltar">
          <ArrowLeft size={18} color={C.forest} />
        </button>
      ) : <Pinheiros />}
      <div className="flex-1 leading-tight">
        <p className="uppercase"
          style={{ fontFamily: display, fontSize: "1.05rem", fontWeight: 700, color: C.brown, letterSpacing: "0.05em" }}>
          {titulo || cfg.loja.nome}
        </p>
        <p style={{ fontFamily: body, fontSize: "0.72rem", color: C.forest }}>{cfg.loja.tagline}</p>
      </div>
      {tela !== "confirmado" && tela !== "admin" && (
        <button id="btn-sacola" onClick={() => setTela("sacola")}
          className="relative flex items-center justify-center w-10 h-10 transition rounded-full active:scale-90"
          style={{ background: C.forest }} aria-label="Abrir sacola">
          <ShoppingBag size={19} color={C.cream} />
          {qtdItens > 0 && (
            <span key={pulso} className="pulso absolute flex items-center justify-center w-5 h-5 text-xs rounded-full -top-1 -right-1"
              style={{ background: C.lime, color: C.forestDeep, fontFamily: body, fontWeight: 800 }}>
              {qtdItens}
            </span>
          )}
        </button>
      )}
    </header>
  );

  const Erro = () => erro ? (
    <p className="px-4 py-3 mb-3 rounded-xl"
      style={{ background: "#F7E3D0", color: C.brown, fontFamily: body, fontWeight: 600, fontSize: "0.85rem", border: `2px solid ${C.brownSoft}` }}>
      {erro}
    </p>
  ) : null;

  const Cardapio = () => (
    <div className="pb-32">
      <section className="px-4 pt-5 pb-6">
        <p className="mb-1 uppercase"
          style={{ fontFamily: display, color: C.forest, letterSpacing: "0.22em", fontSize: "0.78rem", fontWeight: 600 }}>
          {cfg.textos.eyebrow}
        </p>
        <h1 className="uppercase leading-none"
          style={{ fontFamily: display, fontSize: "2.6rem", fontWeight: 700, color: C.brown, letterSpacing: "0.02em", whiteSpace: "pre-line" }}>
          {cfg.textos.titulo}
        </h1>
        <p className="mt-3" style={{ fontFamily: body, color: C.ink, fontSize: "0.95rem", lineHeight: 1.5 }}>
          {cfg.textos.subtitulo}
        </p>
      </section>

      <section className="px-4">
        {cfg.textos.destaqueNome && (
          <div className="p-4 mb-5 rounded-3xl" style={{ background: C.forest, color: C.cream }}>
            <p className="uppercase" style={{ fontFamily: display, fontSize: "0.72rem", letterSpacing: "0.2em", color: C.lime }}>
              {cfg.textos.destaqueRotulo}
            </p>
            <p className="mb-1" style={{ fontFamily: display, fontSize: "1.7rem", fontWeight: 700 }}>
              {cfg.textos.destaqueNome}
            </p>
            <p style={{ fontFamily: body, fontSize: "0.85rem", opacity: 0.9 }}>{cfg.textos.destaqueDescricao}</p>
          </div>
        )}

        {cfg.tamanhos.map((t) => (
          <button key={t.id}
            onClick={() => {
              setMontagem({ tamanhoId: t.id, opcoes: [], saladas: [], extras: [], obs: "" });
              setErro(""); setTela("montar");
            }}
            className="flex items-center w-full gap-4 p-4 mb-3 text-left rounded-3xl"
            style={{ background: C.card, border: `2px solid ${C.creamDeep}` }}>
            <div className="flex flex-col items-center justify-center shrink-0"
              style={{ width: 62, height: 62, borderRadius: 18, background: C.limeSoft, border: `2px solid ${C.lime}` }}>
              <span style={{ fontFamily: display, fontSize: "1.6rem", fontWeight: 700, color: C.forest, lineHeight: 1 }}>
                {t.id}
              </span>
            </div>
            <div className="flex-1">
              <p className="uppercase"
                style={{ fontFamily: display, fontSize: "1.15rem", fontWeight: 700, color: C.brown, letterSpacing: "0.05em" }}>
                {t.rotulo}
              </p>
              <p style={{ fontFamily: body, fontSize: "0.82rem", color: C.ink }}>
                Até {t.maxOpcoes} acompanhamentos e {t.maxSaladas} saladas
              </p>
              <p style={{ fontFamily: display, fontSize: "1.4rem", fontWeight: 700, color: C.lime }}>{brl(t.preco)}</p>
            </div>
            <ChevronRight size={22} color={C.forest} />
          </button>
        ))}
      </section>

      {cfg.bebidas.length > 0 && (
        <section className="px-4 mt-6">
          <Titulo tone={C.forest} size="text-xl">Bebidas</Titulo>
          <div className="mt-3">
            {cfg.bebidas.map((b) => {
              const sabores = Array.isArray(b.sabores) ? b.sabores.filter(Boolean) : [];
              const aberta = bebidaAberta === b.nome;
              return (
                <div key={b.nome} className="px-4 py-3 mb-2 rounded-2xl"
                  style={{ background: C.card, border: `2px solid ${aberta ? C.lime : C.creamDeep}` }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p style={{ fontFamily: body, fontWeight: 700, color: C.ink }}>{b.nome}</p>
                      <p style={{ fontFamily: body, fontSize: "0.85rem", color: C.forest }}>
                        {brl(b.preco)}{sabores.length > 0 && ` · ${sabores.length} sabores`}
                      </p>
                    </div>
                    <button
                      onClick={(e) =>
                        sabores.length > 0
                          ? setBebidaAberta(aberta ? null : b.nome)
                          : addBebida(b, null, e.currentTarget)}
                      className="flex items-center justify-center transition rounded-full w-11 h-11 active:scale-90"
                      style={{ background: aberta ? C.forest : C.lime }}
                      aria-label={sabores.length > 0 ? `Escolher sabor de ${b.nome}` : `Adicionar ${b.nome}`}>
                      {aberta
                        ? <ChevronUp size={20} color={C.cream} strokeWidth={3} />
                        : <Plus size={20} color={C.forestDeep} strokeWidth={3} />}
                    </button>
                  </div>

                  {aberta && (
                    <div className="mt-3">
                      <p className="mb-2 uppercase"
                        style={{ fontFamily: display, fontSize: "0.68rem", letterSpacing: "0.16em", color: C.forest, fontWeight: 600 }}>
                        Escolha o sabor
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {sabores.map((sb) => (
                          <button key={sb}
                            onClick={(e) => { addBebida(b, sb, e.currentTarget); setBebidaAberta(null); }}
                            className="px-3 py-2 transition rounded-full active:scale-90"
                            style={{
                              fontFamily: body, fontWeight: 700, fontSize: "0.85rem",
                              background: C.limeSoft, color: C.forestDeep, border: `2px solid ${C.lime}`,
                            }}>
                            {sb}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="px-4 mt-8">
        <div className="p-4 rounded-3xl" style={{ background: C.creamDeep, fontFamily: body, color: C.ink }}>
          <p className="flex items-start gap-2 mb-2 text-sm">
            <MapPin size={16} color={C.forest} className="mt-1 shrink-0" />{cfg.loja.endereco}
          </p>
          <p className="flex items-center gap-2 text-sm">
            <Phone size={16} color={C.forest} className="shrink-0" />{cfg.loja.telefones.join(" · ")}
          </p>
        </div>
      </section>
    </div>
  );

  const Montar = () => {
    const t = getTam(montagem.tamanhoId);
    return (
      <div className="pb-40">
        <div className="px-4 pt-4">
          <Erro />
          <div className="p-4 mb-5 rounded-3xl" style={{ background: C.card, border: `2px solid ${C.creamDeep}` }}>
            <div className="flex items-end justify-between mb-3">
              <Titulo size="text-xl">{t.rotulo}</Titulo>
              <span style={{ fontFamily: display, fontSize: "1.5rem", fontWeight: 700, color: C.lime }}>
                {brl(precoMontagem)}
              </span>
            </div>
            <Bandeja opcoes={montagem.opcoes.length} saladas={montagem.saladas.length} max={t} />
            <p className="mt-2 text-xs" style={{ fontFamily: body, color: C.forest, fontWeight: 700 }}>
              {montagem.opcoes.length}/{t.maxOpcoes} acompanhamentos · {montagem.saladas.length}/{t.maxSaladas} saladas
            </p>
          </div>

          <Titulo size="text-lg" tone={C.forest}>Acompanhamentos</Titulo>
          <div className="mt-3 mb-6">
            {cfg.opcoes.map((o) => (
              <Chip key={o} label={o} ativo={montagem.opcoes.includes(o)}
                bloqueado={montagem.opcoes.length >= t.maxOpcoes}
                onClick={() => alterna("opcoes", o, t.maxOpcoes)} />
            ))}
          </div>

          {cfg.saladas.length > 0 && (
            <>
              <Titulo size="text-lg" tone={C.forest}>Saladas</Titulo>
              <div className="mt-3 mb-6">
                {cfg.saladas.map((s) => (
                  <Chip key={s} label={s} ativo={montagem.saladas.includes(s)}
                    bloqueado={montagem.saladas.length >= t.maxSaladas}
                    onClick={() => alterna("saladas", s, t.maxSaladas)} />
                ))}
              </div>
            </>
          )}

          {cfg.extras.length > 0 && (
            <>
              <Titulo size="text-lg" tone={C.forest}>Adicionais</Titulo>
              <div className="mt-3 mb-6">
                {cfg.extras.map((e) => (
                  <Chip key={e.nome} label={`${e.nome} · + ${brl(e.preco)}`}
                    ativo={montagem.extras.includes(e.nome)} onClick={() => alternaExtra(e.nome)} />
                ))}
              </div>
            </>
          )}

          <Titulo size="text-lg" tone={C.forest}>Alguma observação?</Titulo>
          <div className="mt-3">
            <AreaTexto valor={montagem.obs}
              onChange={(e) => setMontagem((m) => ({ ...m, obs: e.target.value }))}
              placeholder="Ex.: pouco sal, feijão separado, sem cebola" />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 px-4 py-3"
          style={{ background: C.cream, borderTop: `2px solid ${C.creamDeep}` }}>
          <div className="max-w-md mx-auto">
            <Botao onClick={addMarmita} cor={C.lime} texto={C.forestDeep}>
              Adicionar à sacola · {brl(precoMontagem)}
            </Botao>
          </div>
        </div>
      </div>
    );
  };

  const Sacola = () => (
    <div className="px-4 pt-4 pb-40">
      <Erro />
      {carrinho.length === 0 ? (
        <div className="py-16 text-center">
          <ShoppingBag size={44} color={C.brownSoft} className="mx-auto mb-4" />
          <p style={{ fontFamily: body, color: C.ink, fontWeight: 700 }}>Sua sacola está vazia</p>
          <p className="mb-5" style={{ fontFamily: body, color: C.brownSoft, fontSize: "0.88rem" }}>
            Volte ao cardápio e monte sua marmita.
          </p>
          <Botao onClick={() => setTela("cardapio")}>Ver cardápio</Botao>
        </div>
      ) : (
        <>
          {carrinho.map((i) => (
            <div key={i.id} className="p-4 mb-3 rounded-3xl" style={{ background: C.card, border: `2px solid ${C.creamDeep}` }}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="uppercase"
                    style={{ fontFamily: display, fontSize: "1.05rem", fontWeight: 700, color: C.brown, letterSpacing: "0.04em" }}>
                    {i.tipo === "marmita" ? i.tamanhoRotulo : i.nome}
                  </p>
                  {i.tipo === "marmita" && (
                    <div style={{ fontFamily: body, fontSize: "0.8rem", color: C.ink, lineHeight: 1.5 }}>
                      <p>{i.opcoes.join(" · ")}</p>
                      {i.saladas.length > 0 && <p style={{ color: C.forest }}>{i.saladas.join(" · ")}</p>}
                      {i.extras.length > 0 && (
                        <p style={{ color: C.brownSoft, fontWeight: 700 }}>
                          + {i.extras.map((e) => e.nome).join(" · ")}
                        </p>
                      )}
                      {i.obs && <p style={{ fontStyle: "italic" }}>“{i.obs}”</p>}
                    </div>
                  )}
                </div>
                <button onClick={() => mudaQtd(i.id, -i.qtd)} aria-label="Remover item">
                  <Trash2 size={18} color={C.brownSoft} />
                </button>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-3">
                  <button onClick={() => mudaQtd(i.id, -1)}
                    className="flex items-center justify-center rounded-full w-9 h-9"
                    style={{ background: C.creamDeep }} aria-label="Diminuir">
                    <Minus size={16} color={C.forest} strokeWidth={3} />
                  </button>
                  <span style={{ fontFamily: display, fontSize: "1.15rem", fontWeight: 700, color: C.ink }}>{i.qtd}</span>
                  <button onClick={() => mudaQtd(i.id, 1)}
                    className="flex items-center justify-center rounded-full w-9 h-9"
                    style={{ background: C.lime }} aria-label="Aumentar">
                    <Plus size={16} color={C.forestDeep} strokeWidth={3} />
                  </button>
                </div>
                <span style={{ fontFamily: display, fontSize: "1.25rem", fontWeight: 700, color: C.forest }}>
                  {brl(i.preco * i.qtd)}
                </span>
              </div>
            </div>
          ))}

          <div className="mb-5">
            <BotaoAdicionar onClick={() => setTela("cardapio")}>+ Adicionar mais itens</BotaoAdicionar>
          </div>

          <div className="p-4 rounded-3xl" style={{ background: C.creamDeep, fontFamily: body, color: C.ink }}>
            <div className="flex justify-between mb-1 text-sm">
              <span>Subtotal</span><span style={{ fontWeight: 700 }}>{brl(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Entrega</span><span style={{ fontWeight: 700 }}>{taxa ? brl(taxa) : "grátis"}</span>
            </div>
          </div>

          <div className="fixed bottom-0 left-0 right-0 px-4 py-3"
            style={{ background: C.cream, borderTop: `2px solid ${C.creamDeep}` }}>
            <div className="max-w-md mx-auto">
              <Botao onClick={() => { setErro(""); setTela("checkout"); }}>
                Ir para o pagamento · {brl(total)}
              </Botao>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const Checkout = () => (
    <div className="px-4 pt-4 pb-40">
      <Erro />
      <Titulo size="text-lg" tone={C.forest}>Como você quer receber</Titulo>
      <div className="mt-3 mb-6">
        <Opcao ativo={entrega === "entrega"} onClick={() => setEntrega("entrega")}
          icone={<Bike size={20} color={entrega === "entrega" ? C.lime : C.forest} />}
          titulo="Entrega" sub={`Taxa de ${brl(cfg.loja.taxaEntrega)} · ${cfg.loja.tempoEntrega}`} />
        <Opcao ativo={entrega === "retirada"} onClick={() => setEntrega("retirada")}
          icone={<Store size={20} color={entrega === "retirada" ? C.lime : C.forest} />}
          titulo="Retirar no balcão" sub={`Pronto em ${cfg.loja.tempoRetirada}`} />
      </div>

      <Titulo size="text-lg" tone={C.forest}>Seus dados</Titulo>
      <div className="mt-3 mb-6">
        <Campo label="Nome" valor={cliente.nome}
          onChange={(e) => setCliente((c) => ({ ...c, nome: e.target.value }))} placeholder="Como podemos te chamar" />
        <Campo label="Telefone" tipo="tel" valor={cliente.telefone}
          onChange={(e) => setCliente((c) => ({ ...c, telefone: e.target.value }))} placeholder="(35) 90000-0000" />
        {entrega === "entrega" && (
          <>
            <Campo label="Endereço" valor={cliente.endereco}
              onChange={(e) => setCliente((c) => ({ ...c, endereco: e.target.value }))} placeholder="Rua, número e bairro" />
            <Campo label="Ponto de referência" valor={cliente.referencia}
              onChange={(e) => setCliente((c) => ({ ...c, referencia: e.target.value }))} placeholder="Opcional" />
          </>
        )}
      </div>

      <Titulo size="text-lg" tone={C.forest}>Pagamento</Titulo>
      <div className="mt-3 mb-6">
        <Opcao ativo={pagamento === "pix"} onClick={() => setPagamento("pix")}
          icone={<Check size={20} color={pagamento === "pix" ? C.lime : C.forest} />}
          titulo="Pix" sub="Chave enviada na confirmação" />
        <Opcao ativo={pagamento === "cartao"} onClick={() => setPagamento("cartao")}
          icone={<Check size={20} color={pagamento === "cartao" ? C.lime : C.forest} />}
          titulo="Cartão na entrega" sub="Débito ou crédito na maquininha" />
        <Opcao ativo={pagamento === "dinheiro"} onClick={() => setPagamento("dinheiro")}
          icone={<Check size={20} color={pagamento === "dinheiro" ? C.lime : C.forest} />} titulo="Dinheiro" />
        {pagamento === "dinheiro" && (
          <Campo label="Precisa de troco para quanto?" valor={troco}
            onChange={(e) => setTroco(e.target.value)} placeholder="Ex.: R$ 50,00" />
        )}
      </div>

      <div className="p-4 rounded-3xl" style={{ background: C.creamDeep, fontFamily: body, color: C.ink }}>
        <div className="flex justify-between mb-1 text-sm"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
        <div className="flex justify-between mb-2 text-sm"><span>Entrega</span><span>{taxa ? brl(taxa) : "grátis"}</span></div>
        <div className="flex justify-between pt-2" style={{ borderTop: `2px solid ${C.brownSoft}` }}>
          <span style={{ fontFamily: display, fontWeight: 700, color: C.brown }}>TOTAL</span>
          <span style={{ fontFamily: display, fontSize: "1.3rem", fontWeight: 700, color: C.forest }}>{brl(total)}</span>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 px-4 py-3"
        style={{ background: C.cream, borderTop: `2px solid ${C.creamDeep}` }}>
        <div className="max-w-md mx-auto">
          <Botao onClick={finalizar} cor={C.lime} texto={C.forestDeep}>Confirmar pedido · {brl(total)}</Botao>
        </div>
      </div>
    </div>
  );

  const Confirmado = () => {
    const p = pedidoFeito;
    const link = `https://wa.me/${cfg.loja.whatsapp}?text=${encodeURIComponent(textoPedido(p))}`;
    return (
      <div className="px-4 pt-8 pb-16">
        <div className="mb-6 text-center">
          <div className="flex items-center justify-center mx-auto mb-4 rounded-full"
            style={{ width: 74, height: 74, background: C.lime }}>
            <Check size={38} color={C.forestDeep} strokeWidth={3} />
          </div>
          <h2 className="uppercase" style={{ fontFamily: display, fontSize: "1.8rem", fontWeight: 700, color: C.brown }}>
            Pedido #{p.numero} confirmado
          </h2>
          <p style={{ fontFamily: body, color: C.ink, fontSize: "0.92rem" }}>
            {p.entrega === "entrega"
              ? `Sai do fogão para a sua casa em ${cfg.loja.tempoEntrega}.`
              : `Pode buscar no balcão em ${cfg.loja.tempoRetirada}.`}
          </p>
        </div>

        <div className="p-4 mb-4 rounded-3xl" style={{ background: "#F7E3D0", border: `2px solid ${C.brownSoft}` }}>
          <p className="flex items-start gap-2" style={{ fontFamily: body, fontSize: "0.85rem", color: C.brown, fontWeight: 700 }}>
            <AlertCircle size={16} className="mt-1 shrink-0" />
            O pedido só chega na cozinha depois que você tocar no botão do WhatsApp abaixo.
          </p>
        </div>

        {p.pagamento === "pix" && (
          <div className="p-4 mb-4 rounded-3xl" style={{ background: C.forest, color: C.cream }}>
            <p className="uppercase" style={{ fontFamily: display, fontSize: "0.72rem", letterSpacing: "0.18em", color: C.lime }}>
              Pague com Pix
            </p>
            <p style={{ fontFamily: display, fontSize: "1.4rem", fontWeight: 700 }}>{cfg.loja.chavePix}</p>
            <p className="mb-3" style={{ fontFamily: body, fontSize: "0.8rem", opacity: 0.9 }}>
              Valor: {brl(p.total)} · envie o comprovante no WhatsApp
            </p>
            <button onClick={copiarPix}
              className="flex items-center justify-center w-full gap-2 py-3 rounded-2xl"
              style={{ background: C.lime, color: C.forestDeep, fontFamily: body, fontWeight: 800 }}>
              <Copy size={16} strokeWidth={3} />{copiado ? "Chave copiada" : "Copiar chave Pix"}
            </button>
          </div>
        )}

        <div className="p-4 mb-4 rounded-3xl" style={{ background: C.card, border: `2px solid ${C.creamDeep}`, fontFamily: body }}>
          <Titulo size="text-base">Resumo</Titulo>
          <div className="mt-3" style={{ fontSize: "0.86rem", color: C.ink, lineHeight: 1.6 }}>
            {p.itens.map((i) => (
              <div key={i.id} className="mb-2">
                <p style={{ fontWeight: 800 }}>
                  {i.qtd}x {i.tipo === "marmita" ? i.tamanhoRotulo : i.nome} — {brl(i.preco * i.qtd)}
                </p>
                {i.tipo === "marmita" && (
                  <p style={{ color: C.brownSoft }}>
                    {[...i.opcoes, ...i.saladas, ...i.extras.map((e) => e.nome)].join(" · ")}
                  </p>
                )}
              </div>
            ))}
            <p className="pt-2" style={{ borderTop: `2px solid ${C.creamDeep}`, fontWeight: 800 }}>
              Total: {brl(p.total)}
            </p>
          </div>
        </div>

        <a href={link} target="_blank" rel="noreferrer"
          className="flex items-center justify-center w-full gap-2 py-4 mb-3 uppercase rounded-2xl"
          style={{ background: C.forest, color: C.cream, fontFamily: display, fontWeight: 700, letterSpacing: "0.08em", textDecoration: "none" }}>
          <MessageCircle size={18} />Enviar pedido no WhatsApp
        </a>

        <BotaoVazado onClick={novoPedido}>Fazer outro pedido</BotaoVazado>
      </div>
    );
  };

  const Admin = () => {
    if (!rascunho) {
      return (
        <div className="px-4 py-16 text-center">
          <Lock size={40} color={C.brownSoft} className="mx-auto mb-4" />
          <Titulo>Área do restaurante</Titulo>
          <p className="mt-2 mb-6" style={{ fontFamily: body, color: C.ink, fontSize: "0.9rem" }}>
            Aqui você altera cardápio, preços, textos e contatos. As mudanças só valem para os clientes depois que você publicar.
          </p>
          <Botao onClick={() => setRascunho(clone(cfg))}>Abrir editor</Botao>
          <div className="mt-3">
            <BotaoVazado onClick={() => { window.location.hash = ""; setTela("cardapio"); }}>
              Voltar ao cardápio
            </BotaoVazado>
          </div>
        </div>
      );
    }

    const r = rascunho;
    const secao = (titulo, conteudo) => (
      <section className="mb-7">
        <Titulo size="text-lg" tone={C.forest}>{titulo}</Titulo>
        <div className="mt-3">{conteudo}</div>
      </section>
    );
    const inputMini = { fontFamily: body, background: C.cream, border: `1px solid ${C.creamDeep}`, color: C.ink };

    return (
      <div className="px-4 pt-4 pb-44">
        {secao("Textos da tela inicial", (
          <>
            <Campo label="Chamada de cima" valor={r.textos.eyebrow}
              onChange={(e) => setR((c) => { c.textos.eyebrow = e.target.value; })} />
            <AreaTexto label="Título grande" rows={2} valor={r.textos.titulo}
              onChange={(e) => setR((c) => { c.textos.titulo = e.target.value; })} />
            <AreaTexto label="Texto de apoio" valor={r.textos.subtitulo}
              onChange={(e) => setR((c) => { c.textos.subtitulo = e.target.value; })} />
          </>
        ))}

        {secao("Destaque do dia", (
          <>
            <Campo label="Rótulo" valor={r.textos.destaqueRotulo}
              onChange={(e) => setR((c) => { c.textos.destaqueRotulo = e.target.value; })} />
            <Campo label="Prato" valor={r.textos.destaqueNome} dica="Deixe vazio para esconder o destaque"
              onChange={(e) => setR((c) => { c.textos.destaqueNome = e.target.value; })} />
            <AreaTexto label="Descrição" valor={r.textos.destaqueDescricao}
              onChange={(e) => setR((c) => { c.textos.destaqueDescricao = e.target.value; })} />
          </>
        ))}

        {secao("Tamanhos e preços", (
          <>
            {r.tamanhos.map((t, i) => (
              <div key={i} className="p-3 mb-3 rounded-2xl" style={{ background: C.card, border: `2px solid ${C.creamDeep}` }}>
                <div className="flex gap-2 mb-2">
                  <input value={t.id} onChange={(e) => setR((c) => { c.tamanhos[i].id = e.target.value.toUpperCase().slice(0, 2); })}
                    className="px-3 py-2 rounded-xl" style={{ ...inputMini, width: 56, textAlign: "center" }} />
                  <input value={t.rotulo} onChange={(e) => setR((c) => { c.tamanhos[i].rotulo = e.target.value; })}
                    className="flex-1 px-3 py-2 rounded-xl" style={{ ...inputMini, minWidth: 0 }} />
                  <input value={t.preco} inputMode="decimal" onChange={(e) => setR((c) => { c.tamanhos[i].preco = e.target.value; })}
                    className="px-3 py-2 rounded-xl" style={{ ...inputMini, width: 78 }} />
                </div>
                <div className="flex flex-wrap items-center gap-2" style={{ fontFamily: body, fontSize: "0.8rem", color: C.ink }}>
                  <span>máx.</span>
                  <input value={t.maxOpcoes} inputMode="numeric"
                    onChange={(e) => setR((c) => { c.tamanhos[i].maxOpcoes = parseInt(e.target.value) || 0; })}
                    className="px-2 py-1 rounded-lg" style={{ ...inputMini, width: 52, textAlign: "center" }} />
                  <span>acompanhamentos e</span>
                  <input value={t.maxSaladas} inputMode="numeric"
                    onChange={(e) => setR((c) => { c.tamanhos[i].maxSaladas = parseInt(e.target.value) || 0; })}
                    className="px-2 py-1 rounded-lg" style={{ ...inputMini, width: 52, textAlign: "center" }} />
                  <span>saladas</span>
                  <div className="flex-1" />
                  <button onClick={() => setR((c) => { c.tamanhos.splice(i, 1); })} aria-label="Remover tamanho">
                    <Trash2 size={16} color={C.alerta} />
                  </button>
                </div>
              </div>
            ))}
            <BotaoAdicionar onClick={() => setR((c) => {
              c.tamanhos.push({ id: "P", rotulo: "Marmita P", preco: 15, maxOpcoes: 4, maxSaladas: 2 });
            })}>
              + Adicionar tamanho
            </BotaoAdicionar>
          </>
        ))}

        {[["opcoes", "Acompanhamentos"], ["saladas", "Saladas"]].map(([chave, titulo]) => (
          <div key={chave}>
            {secao(titulo, (
              <>
                {r[chave].map((v, i) => (
                  <LinhaEdit key={i} valor={v} primeiro={i === 0} ultimo={i === r[chave].length - 1}
                    onValor={(e) => setR((c) => { c[chave][i] = e.target.value; })}
                    onSubir={() => setR((c) => mover(c[chave], i, -1))}
                    onDescer={() => setR((c) => mover(c[chave], i, 1))}
                    onRemover={() => setR((c) => { c[chave].splice(i, 1); })} />
                ))}
                <BotaoAdicionar onClick={() => setR((c) => { c[chave].push("Novo item"); })}>
                  + Adicionar
                </BotaoAdicionar>
              </>
            ))}
          </div>
        ))}

        {secao("Adicionais", (
          <>
            {r.extras.map((v, i) => (
              <LinhaEdit key={i} valor={v.nome} preco={v.preco} primeiro={i === 0} ultimo={i === r.extras.length - 1}
                onValor={(e) => setR((c) => { c.extras[i].nome = e.target.value; })}
                onPreco={(e) => setR((c) => { c.extras[i].preco = e.target.value; })}
                onSubir={() => setR((c) => mover(c.extras, i, -1))}
                onDescer={() => setR((c) => mover(c.extras, i, 1))}
                onRemover={() => setR((c) => { c.extras.splice(i, 1); })} />
            ))}
            <BotaoAdicionar onClick={() => setR((c) => { c.extras.push({ nome: "Novo item", preco: 0 }); })}>
              + Adicionar
            </BotaoAdicionar>
          </>
        ))}

        {secao("Bebidas", (
          <>
            {r.bebidas.map((v, i) => (
              <div key={i} className="p-2 mb-2 rounded-2xl" style={{ background: C.card, border: `2px solid ${C.creamDeep}` }}>
                <div className="flex gap-2">
                  <input value={v.nome} onChange={(e) => setR((c) => { c.bebidas[i].nome = e.target.value; })}
                    className="flex-1 px-3 py-2 rounded-xl" style={{ ...inputMini, minWidth: 0 }} />
                  <input value={v.preco} inputMode="decimal"
                    onChange={(e) => setR((c) => { c.bebidas[i].preco = e.target.value; })}
                    className="px-3 py-2 rounded-xl" style={{ ...inputMini, width: 78 }} />
                </div>
                <input value={(v.sabores || []).join(", ")}
                  placeholder="Sabores separados por vírgula (deixe vazio se não tiver)"
                  onChange={(e) => setR((c) => {
                    c.bebidas[i].sabores = e.target.value.split(",").map((x) => x.trim()).filter(Boolean);
                  })}
                  className="w-full px-3 py-2 mt-2 rounded-xl" style={inputMini} />
                <div className="flex gap-2 mt-2">
                  <button onClick={() => setR((c) => mover(c.bebidas, i, -1))} disabled={i === 0}
                    className="flex items-center justify-center w-8 h-8 rounded-lg"
                    style={{ background: C.creamDeep, opacity: i === 0 ? 0.35 : 1 }} aria-label="Subir">
                    <ChevronUp size={16} color={C.forest} />
                  </button>
                  <button onClick={() => setR((c) => mover(c.bebidas, i, 1))} disabled={i === r.bebidas.length - 1}
                    className="flex items-center justify-center w-8 h-8 rounded-lg"
                    style={{ background: C.creamDeep, opacity: i === r.bebidas.length - 1 ? 0.35 : 1 }} aria-label="Descer">
                    <ChevronDown size={16} color={C.forest} />
                  </button>
                  <div className="flex-1" />
                  <button onClick={() => setR((c) => { c.bebidas.splice(i, 1); })}
                    className="flex items-center justify-center w-8 h-8 rounded-lg"
                    style={{ background: C.creamDeep }} aria-label="Remover">
                    <Trash2 size={16} color={C.alerta} />
                  </button>
                </div>
              </div>
            ))}
            <BotaoAdicionar onClick={() => setR((c) => { c.bebidas.push({ nome: "Nova bebida", preco: 0, sabores: [] }); })}>
              + Adicionar
            </BotaoAdicionar>
          </>
        ))}

        {secao("Restaurante e entrega", (
          <>
            <Campo label="Nome" valor={r.loja.nome} onChange={(e) => setR((c) => { c.loja.nome = e.target.value; })} />
            <Campo label="Linha abaixo do nome" valor={r.loja.tagline} onChange={(e) => setR((c) => { c.loja.tagline = e.target.value; })} />
            <AreaTexto label="Endereço" rows={2} valor={r.loja.endereco} onChange={(e) => setR((c) => { c.loja.endereco = e.target.value; })} />
            <Campo label="WhatsApp que recebe os pedidos" valor={r.loja.whatsapp}
              dica="Só números, com 55 na frente. Ex.: 5535991561996"
              onChange={(e) => setR((c) => { c.loja.whatsapp = e.target.value.replace(/\D/g, ""); })} />
            <Campo label="Telefones exibidos" valor={r.loja.telefones.join(" · ")} dica="Separe por ·"
              onChange={(e) => setR((c) => { c.loja.telefones = e.target.value.split("·").map((s) => s.trim()).filter(Boolean); })} />
            <Campo label="Chave Pix" valor={r.loja.chavePix} onChange={(e) => setR((c) => { c.loja.chavePix = e.target.value; })} />
            <Campo label="Taxa de entrega" valor={r.loja.taxaEntrega}
              onChange={(e) => setR((c) => { c.loja.taxaEntrega = e.target.value; })} />
            <Campo label="Tempo de entrega" valor={r.loja.tempoEntrega} onChange={(e) => setR((c) => { c.loja.tempoEntrega = e.target.value; })} />
            <Campo label="Tempo de retirada" valor={r.loja.tempoRetirada} onChange={(e) => setR((c) => { c.loja.tempoRetirada = e.target.value; })} />
          </>
        ))}

        {secao("Publicação", (
          <>
            <Campo label="Repositório" valor={repo} onChange={(e) => setRepo(e.target.value)} dica="usuário/repositório" />
            <Campo label="Token do GitHub" tipo="password" valor={token} onChange={(e) => setToken(e.target.value)}
              dica="Fica guardado só neste celular. Precisa de permissão de escrita neste repositório." />
            {statusPub.msg && (
              <p className="px-4 py-3 mb-3 rounded-xl"
                style={{
                  fontFamily: body, fontWeight: 700, fontSize: "0.85rem",
                  background: statusPub.tipo === "ok" ? C.limeSoft : "#F7E3D0",
                  color: statusPub.tipo === "ok" ? C.forestDeep : C.brown,
                  border: `2px solid ${statusPub.tipo === "ok" ? C.lime : C.brownSoft}`,
                }}>
                {statusPub.msg}
              </p>
            )}
          </>
        ))}

        <div className="fixed bottom-0 left-0 right-0 px-4 py-3"
          style={{ background: C.cream, borderTop: `2px solid ${C.creamDeep}` }}>
          <div className="max-w-md mx-auto">
            <Botao onClick={publicar} cor={C.lime} texto={C.forestDeep} disabled={publicando}>
              <UploadCloud size={18} />{publicando ? "Publicando..." : "Publicar alterações"}
            </Botao>
            <div className="flex gap-2 mt-2">
              <button onClick={() => { setRascunho(clone(cfg)); setStatusPub({ tipo: "", msg: "" }); }}
                className="flex items-center justify-center flex-1 gap-2 py-3 rounded-2xl"
                style={{ fontFamily: body, fontWeight: 700, color: C.forest, background: "transparent", border: `2px solid ${C.brownSoft}` }}>
                <RotateCcw size={15} />Descartar
              </button>
              <button onClick={() => { setCfg(rascunho); window.location.hash = ""; setTela("cardapio"); }}
                className="flex-1 py-3 rounded-2xl"
                style={{ fontFamily: body, fontWeight: 700, color: C.forest, background: "transparent", border: `2px solid ${C.brownSoft}` }}>
                Ver prévia
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const titulos = {
    cardapio: null, montar: "Monte sua marmita", sacola: "Sua sacola",
    checkout: "Pagamento", confirmado: "Pedido enviado", admin: "Administração",
  };
  const voltarPara = {
    montar: () => setTela("cardapio"),
    sacola: () => setTela("cardapio"),
    checkout: () => setTela("sacola"),
    admin: () => { window.location.hash = ""; setTela("cardapio"); },
  };

  return (
    <div className="w-full min-h-screen" style={{ background: C.cream }}>
      <div className="max-w-md mx-auto" style={{ background: C.cream, minHeight: "100vh" }}>
        {Header({ voltar: voltarPara[tela], titulo: titulos[tela] })}
        {tela === "cardapio" && Cardapio()}
        {tela === "montar" && montagem && Montar()}
        {tela === "sacola" && Sacola()}
        {tela === "checkout" && Checkout()}
        {tela === "confirmado" && pedidoFeito && Confirmado()}
        {tela === "admin" && Admin()}
      </div>

      {toast && (
        <div className="fixed left-0 right-0 flex justify-center px-4 pointer-events-none" style={{ bottom: 92, zIndex: 50 }}>
          <div className="flex items-center gap-2 px-4 py-3 rounded-full"
            style={{
              background: C.forestDeep, color: C.cream, fontFamily: body, fontWeight: 700,
              fontSize: "0.85rem", boxShadow: "0 8px 24px rgba(43,64,32,0.35)", maxWidth: "92%",
            }}>
            <Check size={16} color={C.lime} strokeWidth={3} />
            <span className="truncate">{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
