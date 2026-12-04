// Textos e dados fixos da landing (iguais para todos os hooks). E o PRIMEIRO arquivo a editar num
// projeto novo. Os componentes so desenham: para mudar um texto, mude aqui.
//
// Regra de copy: o leitor e o comprador, nao o desenvolvedor. Frases curtas, linguagem simples,
// nenhum numero ou depoimento inventado.

/** Endereco publico. Trocou de dominio? Mude aqui (ou defina NEXT_PUBLIC_SITE_URL no build). */
const PRODUCTION_URL = "https://lite-landing.vercel.app";

// Em producao nunca usa localhost: canonical, sitemap e OG sairiam errados.
function siteUrl(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  const isProduction = process.env.NODE_ENV === "production";
  const usable = env && !(isProduction && /\/\/(localhost|127\.0\.0\.1)/.test(env));
  return (usable ? env : isProduction ? PRODUCTION_URL : "http://localhost:3000").replace(/\/$/, "");
}

export const SITE = {
  name: "Minha Marca",
  tagline: "Uma frase curta que diz o que você entrega.",
  /** URL publica, usada em canonical, sitemap e OG. */
  url: siteUrl(),
  locale: "pt_BR",
  lang: "pt-BR",
  /** Cor da barra do navegador no celular (igual ao fundo da pagina). */
  themeColor: "#fbfaf7",
} as const;

/** Oferta comercial (igual a dos anuncios). Mudou o preco? Mude so aqui. */
export const OFFER = {
  price: "R$ 49,90",
  /** Mesmo preco no formato do schema.org (testado contra `price`). */
  priceValue: "49.90",
  currency: "BRL",
  guarantee: "Satisfação garantida ou seu dinheiro de volta.",
  /** Nome do servico/produto no JSON-LD (schema.org). */
  serviceName: "Nome do seu produto ou serviço",
  serviceType: "Categoria do serviço",
} as const;

/** Conversa no WhatsApp: numero (env) e a mensagem pronta. {code} vira o utm_content ou o hook. */
export const WHATSAPP = {
  /** DDI + DDD + numero, so digitos. Defina NEXT_PUBLIC_WHATSAPP_NUMBER (ex.: 5511999999999). */
  number: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  message: "Oi! Quero saber mais sobre o produto 👋 (cód: {code})",
  /** Nome que aparece no topo da conversa de exemplo. */
  chatName: "Minha Marca",
} as const;

/** Texto dos botoes (todos abrem o WhatsApp direto). */
export const CTA_LABEL = "Quero no WhatsApp";
/** Versao curta, para o cabecalho. */
export const CTA_SHORT = "Contratar agora";

/** Selos de confianca embaixo dos botoes. */
export const REASSURANCE = ["Sem compromisso", "Resposta rápida", "Atendimento direto no WhatsApp"] as const;

/** Palavras da faixa animada logo abaixo do topo (categorias, estilos, beneficios curtos). */
export const TICKER = [
  "Rápido", "Simples", "Sob medida", "Sem burocracia", "Pelo WhatsApp", "Preço justo",
  "Feito por gente", "Entrega garantida", "Suporte humano", "Para pequenos negócios",
] as const;

/** Conversa de exemplo do "como funciona": mostra o produto sem prometer o que nao sabemos. */
export const DEMO_CHAT = [
  { from: "cliente", text: "Oi! Vi o anúncio e queria saber como funciona 🙂" },
  { from: "marca", text: "Oi! A gente faz tudo por aqui mesmo. Me conta rapidinho o que você precisa?" },
  { from: "cliente", text: "Preciso de X pro meu negócio, pra semana que vem" },
  { from: "marca", text: "Dá tempo! Te mando a proposta agora e você só aprova se gostar 👍" },
] as const;

export const STEPS = [
  { title: "Você chama no WhatsApp", text: "Um clique no botão e a conversa já abre com a mensagem pronta." },
  { title: "Conta o que precisa", text: "Do seu jeito, sem formulário. A gente tira todas as dúvidas." },
  { title: "Recebe e aprova", text: "Você recebe o resultado e só paga se ficar do jeito que você quer." },
] as const;

/** Beneficios / usos. `icon` e uma chave de src/components/landing/icons.tsx. */
export const BENEFITS = [
  { icon: "bolt", title: "Rápido", text: "Explique aqui por que o seu produto economiza tempo." },
  { icon: "shield", title: "Sem risco", text: "Garantia, teste grátis ou pagamento só na aprovação." },
  { icon: "chat", title: "Atendimento humano", text: "Gente de verdade respondendo no WhatsApp." },
  { icon: "star", title: "Qualidade", text: "O que diferencia você da concorrência, em uma frase." },
  { icon: "phone", title: "Tudo pelo celular", text: "Sem cadastro, sem senha, sem app novo." },
  { icon: "heart", title: "Feito para você", text: "Sob medida para o seu negócio ou a sua necessidade." },
] as const;

export const FAQ = [
  {
    q: "Como funciona?",
    a: "Você clica no botão, a conversa abre no WhatsApp com a mensagem pronta e a gente te atende por lá.",
  },
  {
    q: "Quanto custa?",
    a: "R$ 49,90. Troque este texto pela sua política de preço real.",
  },
  {
    q: "E se eu não gostar?",
    a: "Descreva aqui a sua garantia de forma concreta e honesta.",
  },
  {
    q: "O que acontece quando eu clico no botão?",
    a: "Abre uma conversa com a gente no WhatsApp, com a mensagem pronta. É só enviar. Gente de verdade, sem robô.",
  },
] as const;
