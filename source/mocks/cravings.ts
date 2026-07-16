import type { CategoryMotif } from "@/components/common/category-icon";

/**
 * Axe « envies » : transversal aux pays. Chaque envie porte des mots-clés
 * cherchés dans `restaurant.cuisine` pour personnaliser la découverte.
 */
export interface Craving {
  id: CategoryMotif;
  name: string;
  keywords: string[];
}

export const cravings: Craving[] = [
  { id: "healthy", name: "Healthy", keywords: ["healthy", "salad", "salade", "smoothie", "bowl", "végé", "veg"] },
  { id: "burgers", name: "Burgers", keywords: ["burger", "american"] },
  { id: "grill", name: "Grillades", keywords: ["grill", "grillade", "kebab", "brochette", "poulet", "chicken", "wings"] },
  { id: "pizza", name: "Pizza", keywords: ["pizza", "pasta", "pâte", "pate", "italien", "italian", "trattoria"] },
  { id: "fish", name: "Poisson", keywords: ["poisson", "fish", "seafood", "sushi", "thiéb", "thieb"] },
  { id: "asian", name: "Asiatique", keywords: ["asia", "asiatique", "chinese", "chinois", "japon", "japan", "noodle", "nouille", "ramen", "sushi", "thai", "wok", "gyoza"] },
  { id: "street", name: "Street food", keywords: ["street", "taco", "burrito", "mexica", "sandwich", "alloco", "attiéké", "attieke", "frite", "fries"] },
  { id: "dessert", name: "Desserts", keywords: ["dessert", "sweet", "sucré", "cake", "gâteau", "pâtiss", "glace"] },
  { id: "spicy", name: "Épicé", keywords: ["spice", "spicy", "épic", "epic", "curry", "tandoori", "piment", "indian", "indien"] },
];
