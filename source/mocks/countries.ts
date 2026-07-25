/**
 * Modèle « tour du monde » : les catégories de premier niveau sont des pays.
 * On entre dans un pays pour découvrir ses restaurants et ses plats, filtrés
 * par sous-catégorie (entrée, plat, dessert, boisson).
 */

export interface Country {
  id: number;
  name: string;
  /** Code ISO 3166-1 alpha-2 (minuscule), sert d'URL de drapeau. */
  code: string;
  /** Accroche cuisine, affichée sous le nom. */
  cuisine: string;
}

/** Drapeau du pays en image (rendu fiable iOS + Android, contrairement à l'emoji). */
export const flagUrl = (code: string): string => `https://flagcdn.com/w160/${code}.png`;

export const countries: Country[] = [
  { id: 1, name: "Sénégal", code: "sn", cuisine: "Thiéboudienne · Yassa" },
  { id: 2, name: "Cameroun", code: "cm", cuisine: "Ndolé · Poulet DG" },
  { id: 3, name: "Côte d'Ivoire", code: "ci", cuisine: "Attiéké · Alloco" },
  { id: 4, name: "Congo", code: "cg", cuisine: "Poulet moambe · Saka-saka" },
  { id: 5, name: "Gabon", code: "ga", cuisine: "Poulet nyembwe · Poisson" },
  { id: 6, name: "RD Congo", code: "cd", cuisine: "Liboke · Fufu" },
  { id: 7, name: "Mali", code: "ml", cuisine: "Riz · Tô · Sauce" },
];

export const getCountry = (id?: number): Country =>
  countries.find((country) => country.id === id) ?? countries[0];

/** Sous-catégories de plats à l'intérieur d'un pays. */
export interface FoodSubcategory {
  id: string;
  name: string;
}

export const SUBCATEGORIES: FoodSubcategory[] = [
  { id: "all", name: "Tout" },
  { id: "starter", name: "Entrées" },
  { id: "main", name: "Plats" },
  { id: "dessert", name: "Desserts" },
  { id: "drink", name: "Boissons" },
];
