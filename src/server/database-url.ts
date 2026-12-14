// Adresse de la base de données. L'intégration Neon de Vercel peut nommer
// la variable DATABASE_URL ou POSTGRES_URL / POSTGRES_URL_NON_POOLING selon
// le mode de connexion choisi : on accepte les trois. La connexion directe
// (non poolée) passe avant la connexion poolée, plus sûre avec le client
// postgres utilisé ici.
export function databaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || undefined;
}
