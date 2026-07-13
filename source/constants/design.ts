/**
 * Tokens de design partagés (rayons, ombres).
 * Centralise les valeurs jusqu'ici dupliquées inline dans chaque écran
 * (CARD_SHADOW recopié partout). À consommer via `style={SHADOW.card}`.
 */

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 9999,
} as const;

/** Espacement horizontal standard des écrans (gouttière). */
export const SCREEN_PADDING = 20;

/**
 * Ombres prêtes à l'emploi. Le `shadowColor` neutre reste discret en clair
 * et quasi invisible en sombre (le contraste vient alors des surfaces).
 */
export const SHADOW = {
  /** Carte standard (produit, restaurant, panneau). */
  card: {
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  /** Élévation légère (champ de recherche, chip). */
  soft: {
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  /** Élévation forte (feuille, modale, CTA flottant). */
  raised: {
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  /** Ombre teintée marque (boutons d'action ronds). */
  brand: {
    shadowColor: "#FF7622",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
