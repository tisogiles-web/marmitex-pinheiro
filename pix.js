/* ═══════════════════════════════════════════════════════════
   Pix — BR Code "copia e cola" (padrão EMV MPM do Banco Central)
   Gera o código que o cliente cola no app do banco, já com o
   valor exato do pedido. Sem isso, o cliente digita o valor à
   mão e erra.
   ═══════════════════════════════════════════════════════════ */

/* CRC16/CCITT-FALSE — polinômio 0x1021, inicial 0xFFFF.
   É o que o Banco Central exige no campo 63. */
export function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= (str.charCodeAt(i) & 0xff) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/* campo no formato ID + tamanho(2 dígitos) + valor */
const tlv = (id, valor) => {
  const v = String(valor);
  return id + String(v.length).padStart(2, "0") + v;
};

/* o BR Code só aceita ASCII: tira acento e caractere estranho */
const ascii = (s, limite) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limite)
    .trim();

/* Deixa a chave no formato que o banco entende.
   O tipo vem do editor: quem cadastra sabe se é telefone ou CPF —
   adivinhar aqui seria arriscado (telefone e CPF têm 11 dígitos). */
export function normalizaChavePix(chave, tipo) {
  const bruta = String(chave || "").trim();
  if (!bruta) return "";
  const digitos = bruta.replace(/\D/g, "");

  switch (tipo) {
    case "telefone": {
      if (digitos.length === 10 || digitos.length === 11) return `+55${digitos}`;
      if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) return `+${digitos}`;
      return "";
    }
    case "cpf":
      return digitos.length === 11 ? digitos : "";
    case "cnpj":
      return digitos.length === 14 ? digitos : "";
    case "email": {
      const e = bruta.toLowerCase();
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : "";
    }
    case "aleatoria": {
      const u = bruta.toLowerCase();
      return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(u) ? u : "";
    }
    default:
      return "";
  }
}

/* Monta o código. Devolve "" quando falta informação —
   aí o app mostra só a chave para copiar, como antes. */
export function brCodePix({ chave, tipo, nome, cidade, valor, txid }) {
  const k = normalizaChavePix(chave, tipo);
  const n = ascii(nome, 25);
  const c = ascii(cidade, 15);
  if (!k || !n || !c) return "";

  const v = Number(valor);
  if (!isFinite(v) || v <= 0) return "";
  const valorTxt = v.toFixed(2);

  const ref = ascii(txid, 25).replace(/[^A-Za-z0-9]/g, "") || "***";

  let p = "";
  p += tlv("00", "01");                                   // versão do payload
  p += tlv("01", "12");                                   // 12 = cobrança de uso único
  p += tlv("26", tlv("00", "br.gov.bcb.pix") + tlv("01", k));
  p += tlv("52", "0000");                                 // categoria do estabelecimento
  p += tlv("53", "986");                                  // moeda: real
  p += tlv("54", valorTxt);
  p += tlv("58", "BR");
  p += tlv("59", n);                                      // nome de quem recebe
  p += tlv("60", c);                                      // cidade de quem recebe
  p += tlv("62", tlv("05", ref));                         // identificador do pedido
  p += "6304";                                            // campo do CRC, ainda vazio

  return p + crc16(p);
}
