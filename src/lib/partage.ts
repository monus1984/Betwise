/**
 * Une valeur calculée une fois et partagée tant qu'elle est valide (28/11, lot 1 de l'audit).
 * Les demandes qui arrivent pendant le calcul attendent ce calcul-là ; quand la valeur ne vaut plus rien, un seul
 * nouveau calcul part, même si plusieurs demandes s'en aperçoivent en même temps. Un calcul en échec n'est pas gardé.
 * La mémoire vit dans l'instance du serveur : rien n'est écrit ailleurs.
 */
export function partager<T>(calculer: () => Promise<T>, valide: (v: T) => boolean): () => Promise<T> {
  let memoire: { p: Promise<T> } | null = null;
  return async () => {
    const m = memoire;
    if (m) {
      const r = await m.p.then((v) => ({ v }), () => null);
      if (r && valide(r.v)) return r.v;
      if (memoire === m) memoire = null; // périmée ou en échec ; si une autre demande l'a déjà remplacée, on prend la sienne
    }
    memoire ??= { p: calculer() };
    return memoire.p;
  };
}
