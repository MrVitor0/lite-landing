# Conteúdo e copy que vendem

O layout é fixo e já está na ordem do argumento de venda. O que decide a conversão é o texto.

## Ordem da página

1. **Topo (hook):** promessa + para quem + tirar o risco. Preço e garantia visíveis. Botão.
2. **Faixa:** palavras-chave que confirmam "é pra mim" (categorias, estilos, benefícios curtos).
3. **Como funciona:** 3 passos + conversa de exemplo. Mostra que é fácil e humano.
4. **Benefícios:** 6 cartões curtos, cada um respondendo "e daí?".
5. **Dúvidas:** as objeções reais (preço, garantia, prazo, "e se eu não gostar"). Viram JSON-LD.
6. **Chamada final:** repete a oferta e o botão.

Removeu uma seção? Tire de `landing-page.tsx`. Precisa de prova social? Só com depoimentos reais e
autorizados: nunca invente números, nomes ou avaliações.

## Hooks (uma variação por anúncio)

- **Message match:** o título da página repete a promessa do criativo que levou a pessoa até ali.
  Quem clicou em "Não pague antes de aprovar" tem que ler isso no topo.
- Um hook por ângulo (garantia, preço, público, uso), não por criativo: vários criativos podem
  apontar para o mesmo hook e se diferenciar pelo `utm_content`.
- `highlight` é o trecho que leva marca-texto: as 2–4 palavras que vendem.
- Sem `cta` por hook: todos os botões dizem a mesma coisa e levam ao WhatsApp.

## Regras de escrita

- Fale com o comprador, em segunda pessoa, frases curtas, palavras do dia a dia.
- Benefício antes de característica ("seu cliente lembra de você" > "áudio em alta qualidade").
- Uma ideia por frase. Números concretos (preço, prazo) em vez de adjetivos.
- Tire o risco perto de todo botão (`REASSURANCE`, `OFFER.guarantee`).
- A mensagem pronta do WhatsApp é curta, simpática e termina com `(cód: {code})`.
- Português correto, com acentos. Revise antes de publicar: a página é a cara da marca.
