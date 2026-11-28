// Qué está conectado. Las llaves viven solo en las variables de entorno de Vercel, nunca en el código.
export function conexiones() {
  return {
    ia: Boolean(process.env.ANTHROPIC_API_KEY),
    codigo: Boolean(process.env.AGENCIA_CODIGO),
    instagram: Boolean(process.env.META_TOKEN),
    metaAds: Boolean(process.env.META_TOKEN && process.env.META_CUENTA_ADS),
  };
}
