// Pixel da Meta. Publico: vai no HTML. Defina NEXT_PUBLIC_META_PIXEL_ID (vazio = pixel desligado).
export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").replace(/\D/g, "");

/** Mesmo id no evento do navegador e no do servidor: a Meta junta os dois e conta um so. */
export function newEventId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

/** Aceita so ids no formato que geramos (evita lixo vindo do navegador). */
export function cleanEventId(value: unknown): string | undefined {
  return typeof value === "string" && /^[\w-]{8,64}$/.test(value) ? value : undefined;
}
