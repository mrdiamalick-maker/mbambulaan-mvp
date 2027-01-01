// Adresse de la base de données. L'intégration Neon de Vercel peut nommer
// la variable DATABASE_URL ou POSTGRES_URL / POSTGRES_URL_NON_POOLING selon
// le mode de connexion choisi : on accepte les trois. La connexion directe
// (non poolée) passe avant la connexion poolée, plus sûre avec le client
// postgres utilisé ici.
// MBAMBULAAN_DATA=simulation : le lien officiel présente la plateforme avec
// les données SIMULÉES (en mémoire, bandeaux « Données de démonstration »).
// La base réelle n'est alors ni lue ni modifiée : retirer la variable et
// redéployer rend le lien officiel à ses données réelles, intactes.
export function simulationRequested() {
  return process.env.MBAMBULAAN_DATA === "simulation";
}

export function databaseUrl(): string | undefined {
  if (simulationRequested()) return undefined;
  return process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || undefined;
}

// La base branchée, même en simulation. Réservé aux comptes d'accès
// (table à part) : les données du programme restent simulées.
export function connectedDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || undefined;
}
