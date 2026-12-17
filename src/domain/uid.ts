// Identifiants : aléatoires en fonctionnement normal. Pendant la
// construction du monde de démonstration, ils sont tirés d'une suite
// déterministe, pour que toutes les instances du serveur (sur Vercel, une
// par requête parfois) produisent exactement les mêmes identifiants. Sans
// cela, un lien vers une situation ouverte sur une instance menait à une
// page introuvable sur une autre.
declare global {
  var mbambulaanSeedCounter: number | undefined;
}

export function withDeterministicIds<T>(build: () => T): T {
  const previous = globalThis.mbambulaanSeedCounter;
  globalThis.mbambulaanSeedCounter = 0;
  try {
    return build();
  } finally {
    globalThis.mbambulaanSeedCounter = previous;
  }
}

export function uid(): string {
  if (globalThis.mbambulaanSeedCounter !== undefined) {
    const n = ++globalThis.mbambulaanSeedCounter;
    // 32 caractères hexadécimaux, comme un UUID sans tirets
    let h = (n * 2654435761) >>> 0;
    let out = "";
    for (let i = 0; i < 4; i++) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
      h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
      out += (h ^ (h >>> 16) ^ n).toString(16).padStart(8, "0").slice(-8);
    }
    return out;
  }
  return crypto.randomUUID();
}
