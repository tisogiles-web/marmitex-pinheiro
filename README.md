# Restaurante Pinheiro — cardápio digital

Site de pedidos de marmitex do Restaurante Pinheiro, em Cristais-MG. O cliente monta
a marmita no celular e envia o pedido pelo WhatsApp do restaurante.

**Endereço do site:** https://tisogiles-web.github.io/marmitex-pinheiro/

---

## Como funciona, em uma frase

É um site de um arquivo só. Não tem servidor, não tem banco de dados e não tem custo
mensal. O pedido não fica guardado em lugar nenhum: ele é montado no celular do cliente
e vai para o WhatsApp do restaurante quando o cliente toca no botão.

---

## Os arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | O site inteiro: telas, cálculo dos preços, tudo. Não precisa ser editado no dia a dia. |
| `cardapio.json` | **O arquivo do dia a dia.** Cardápio, preços, textos, contatos, chave Pix. |
| `manifest.webmanifest` | Faz o site virar aplicativo na tela do celular. |
| `sw.js` | Faz o site abrir mesmo com internet ruim. |
| `icon-192.png`, `icon-512.png`, `icon-180.png`, `icon-mascara.png` | Ícones do aplicativo. |
| `og.png` | Imagem que aparece quando o link é compartilhado no WhatsApp. |
| `favicon.png` | Ícone da aba do navegador. |
| `.nojekyll` | Impede o GitHub de processar os arquivos por conta própria. |
| `app-restaurante-pinheiro.jsx` | Código-fonte legível, para quem for mexer no site depois. |

---

## Mudar o cardápio

### Jeito 1 — pelo editor no celular (mais rápido)

1. Abra `https://tisogiles-web.github.io/marmitex-pinheiro/#gestao`
2. Digite a senha do editor. No primeiro acesso, você define ela.
3. Mude o que quiser.
4. Toque em **Baixar cardapio.json** e envie o arquivo pelo site do GitHub
   (veja o jeito 2, do passo 2 em diante). Ou, se tiver token configurado, toque em
   **Publicar alterações**.
5. O site atualiza em 1 ou 2 minutos.

### Jeito 2 — direto no GitHub (não precisa de senha nem token)

1. Abra o repositório no GitHub.
2. Clique em `cardapio.json`, depois no lápis de editar.
3. Mude os valores e clique em **Commit changes**.
4. O site atualiza em 1 ou 2 minutos.

---

## Sobre o token do GitHub

O editor pode publicar direto, mas para isso precisa de um token. **Só use token
fine-grained**, configurado assim:

- Repositórios: só `marmitex-pinheiro`
- Permissões: apenas **Contents → Read and write**
- Validade: 90 dias (renove quando expirar)

Marque "guardar o token neste aparelho" apenas no seu celular pessoal — nunca num
computador de balcão ou compartilhado. Se perder o aparelho, apague o token pelo
GitHub em *Settings → Developer settings → Personal access tokens*.

Se preferir não lidar com token, use sempre o botão **Baixar cardapio.json**. Funciona
igual e não guarda credencial nenhuma no navegador.

---

## Publicar uma versão nova do site

Se o `index.html` for trocado por uma versão nova, troque também o número da linha
`const CACHE = "pinheiro-v1"` dentro do `sw.js` (para `v2`, `v3`, e assim por diante).
É isso que faz o celular dos clientes baixar a versão nova em vez de continuar com a
cópia guardada.

---

## Para quem for mexer no código

O `index.html` é gerado a partir do `.jsx` — não é feito para ser editado à mão. O
processo é: React + Tailwind CSS v4, compilados com esbuild num arquivo único, com o
CSS e o JavaScript embutidos.

---

## O que este site não faz

Vale saber, para não contar com o que não existe:

- **Não guarda histórico de pedidos.** Quem registra é o WhatsApp.
- **Não avisa o restaurante sozinho.** Se o cliente não tocar no botão do WhatsApp, o
  pedido não chega. O app avisa isso na tela, em destaque.
- **Não recebe pagamento.** O Pix é gerado com o valor certo, mas quem confere se caiu
  é o restaurante.
- **Não controla estoque nem horário automaticamente.** Para avisar que está fechado,
  ligue o aviso no editor.
