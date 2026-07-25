import type { CategoryMotif } from "@/components/common/category-icon";
import type { Ingredient, Product, ProductSize } from "@/types/product";
import { restaurants } from "@/mocks/restaurants";
import { cravings } from "@/mocks/cravings";

/**
 * Catalogue : source unique reliant plats ↔ restaurants ↔ pays ↔ envies.
 * Les écrans détails (plat, restaurant, pays) lisent tous ici, par id.
 */

export type Subcategory = "starter" | "main" | "dessert" | "drink";

/** Un plat, compatible `Product` (affichage) + rattachements et détail. */
export interface Dish extends Product {
  restaurantId: number;
  countryId: number | null;
  cravings: CategoryMotif[];
  subcategory: Subcategory;
  /** Description longue (fiche plat). Générée par défaut si absente. */
  description?: string;
  ingredients?: Ingredient[];
}

/** Rattachement resto → pays (axe origine). Seuls les restos « pays » sont mappés. */
const RESTAURANT_COUNTRY: Record<number, number> = {
  10: 1, // Chez Fatou → Sénégal
  12: 2, // Mama Africa → Cameroun
  14: 3, // Le Maquis d'Abidjan → Côte d'Ivoire
};

/** Envies déduites d'un texte libre (cuisine du resto, nom du plat). */
const cravingsForText = (text: string): CategoryMotif[] => {
  const haystack = text.toLowerCase();
  return cravings
    .filter((craving) => craving.keywords.some((keyword) => haystack.includes(keyword)))
    .map((craving) => craving.id);
};

const unique = <T,>(values: T[]): T[] => Array.from(new Set(values));

/** Banque d'images (URLs déjà éprouvées dans le projet). */
const IMG = (id: string): string => `https://images.unsplash.com/${id}?w=400&h=300&fit=crop&q=80`;
const P = {
  burger: IMG("photo-1568901346375-23c9450c58cd"),
  burger2: IMG("photo-1571091718767-18b5b1457add"),
  burger3: IMG("photo-1553979459-d2229ba7433a"),
  italian: IMG("photo-1414235077428-338989a2e8c0"),
  pasta: IMG("photo-1481931098730-318b6f776db0"),
  asian: IMG("photo-1517248135467-4c7edcad34c4"),
  sushi: IMG("photo-1579584425555-c3ce17fd4351"),
  ramen: IMG("photo-1557872943-16a5ac26437e"),
  healthy: IMG("photo-1546069901-ba9599a7e63c"),
  curry: IMG("photo-1585937421612-70a008356fbe"),
  taco: IMG("photo-1565299585323-38d6b0865b47"),
  african: IMG("photo-1504674900247-0877df9cc836"),
  ndole: IMG("photo-1547592180-85f173990554"),
  attieke: IMG("photo-1476224203421-9ac39bcb3327"),
  steak: IMG("photo-1550547660-d9450f859349"),
  tiramisu: IMG("photo-1571877227200-a0d98ea607e9"),
  fondant: IMG("photo-1606313564200-e75d5e30476c"),
  cheesecake: IMG("photo-1533134242443-d4fd215305ad"),
  coca: IMG("photo-1554866585-cd94860890b7"),
  limonade: IMG("photo-1621263764928-df1444c5e859"),
  jus: IMG("photo-1600271886742-f049cd451bba"),
};

type Seed = {
  name: string;
  sub: Subcategory;
  price: number;
  img: string;
  rating?: number;
  promo?: string;
  oldPrice?: number;
};

/** Menus par restaurant (id resto → plats). */
const MENUS: Record<number, Seed[]> = {
  1: [
    { name: "Burger Signature", sub: "main", price: 11.9, img: P.burger, rating: 4.8 },
    { name: "Ailes de poulet BBQ", sub: "starter", price: 7.5, img: P.burger3, rating: 4.6 },
    { name: "Tenders croustillants", sub: "main", price: 9.9, img: P.burger2, rating: 4.5 },
  ],
  2: [
    { name: "Nouilles sautées", sub: "main", price: 10.5, img: P.asian, rating: 4.5 },
    { name: "Poulet aigre-doux", sub: "main", price: 11.9, img: P.asian, rating: 4.4 },
    { name: "Riz cantonais", sub: "main", price: 8.9, img: P.asian, rating: 4.3 },
  ],
  3: [
    { name: "Pizza Margherita", sub: "main", price: 10.9, img: P.italian, rating: 4.7 },
    { name: "Tagliatelles bolognaise", sub: "main", price: 12.5, img: P.pasta, rating: 4.8 },
    { name: "Tiramisu maison", sub: "dessert", price: 4.5, img: P.tiramisu, rating: 4.9 },
  ],
  4: [
    { name: "Assortiment 12 pièces", sub: "main", price: 15.9, img: P.sushi, rating: 4.9 },
    { name: "California rolls", sub: "starter", price: 8.9, img: P.sushi, rating: 4.7 },
    { name: "Soupe miso", sub: "starter", price: 4.5, img: P.ramen, rating: 4.4 },
  ],
  5: [
    { name: "Cheeseburger double", sub: "main", price: 12.9, img: P.burger, rating: 4.6, promo: "-15%", oldPrice: 15.2 },
    { name: "Frites maison", sub: "starter", price: 3.9, img: P.burger3, rating: 4.5 },
    { name: "Milkshake vanille", sub: "drink", price: 4.5, img: P.healthy, rating: 4.4 },
  ],
  6: [
    { name: "Buddha bowl", sub: "main", price: 11.5, img: P.healthy, rating: 4.6 },
    { name: "Salade César", sub: "main", price: 9.9, img: P.healthy, rating: 4.5 },
    { name: "Smoothie mangue", sub: "drink", price: 5.5, img: P.healthy, rating: 4.7 },
  ],
  7: [
    { name: "Poulet tikka masala", sub: "main", price: 12.9, img: P.curry, rating: 4.7 },
    { name: "Naan fromage", sub: "starter", price: 3.5, img: P.curry, rating: 4.6 },
    { name: "Riz biryani", sub: "main", price: 11.5, img: P.curry, rating: 4.5 },
  ],
  8: [
    { name: "Tacos bœuf", sub: "main", price: 9.9, img: P.taco, rating: 4.5 },
    { name: "Burrito poulet", sub: "main", price: 10.9, img: P.taco, rating: 4.4 },
    { name: "Guacamole & chips", sub: "starter", price: 5.5, img: P.taco, rating: 4.6 },
  ],
  9: [
    { name: "Entrecôte grillée", sub: "main", price: 16.9, img: P.steak, rating: 4.8 },
    { name: "Soupe à l'oignon", sub: "starter", price: 6.5, img: P.italian, rating: 4.5 },
    { name: "Crème brûlée", sub: "dessert", price: 5.5, img: P.cheesecake, rating: 4.7 },
  ],
  10: [
    { name: "Thiéboudienne", sub: "main", price: 13.5, img: P.african, rating: 4.9 },
    { name: "Yassa poulet", sub: "main", price: 12.5, img: P.ndole, rating: 4.8 },
    { name: "Bissap maison", sub: "drink", price: 3.5, img: P.jus, rating: 4.6 },
  ],
  11: [
    { name: "Ramen tonkotsu", sub: "main", price: 12.9, img: P.ramen, rating: 4.7, promo: "1 acheté = 1 offert" },
    { name: "Gyoza", sub: "starter", price: 6.5, img: P.sushi, rating: 4.5 },
    { name: "Thé vert glacé", sub: "drink", price: 3.5, img: P.limonade, rating: 4.3 },
  ],
  12: [
    { name: "Ndolé & plantains", sub: "main", price: 13.9, img: P.ndole, rating: 4.8 },
    { name: "Poulet DG", sub: "main", price: 14.5, img: P.ndole, rating: 4.7 },
    { name: "Beignets haricots", sub: "starter", price: 5.5, img: P.african, rating: 4.5 },
  ],
  13: [
    { name: "Linguine fruits de mer", sub: "main", price: 13.9, img: P.pasta, rating: 4.7 },
    { name: "Lasagnes maison", sub: "main", price: 12.5, img: P.pasta, rating: 4.6 },
    { name: "Panna cotta", sub: "dessert", price: 4.5, img: P.cheesecake, rating: 4.5 },
  ],
  14: [
    { name: "Attiéké poisson", sub: "main", price: 12.9, img: P.attieke, rating: 4.9 },
    { name: "Poulet braisé", sub: "main", price: 13.5, img: P.ndole, rating: 4.8 },
    { name: "Alloco", sub: "starter", price: 4.5, img: P.attieke, rating: 4.6 },
  ],
};

const restaurantById = (id: number) => restaurants.find((restaurant) => restaurant.id === id);

/** Construction du catalogue plat à partir des menus. */
export const dishes: Dish[] = Object.entries(MENUS).flatMap(([restaurantIdKey, seeds]) => {
  const restaurantId = Number(restaurantIdKey);
  const restaurant = restaurantById(restaurantId);
  const restaurantName = restaurant?.name ?? "";
  const countryId = RESTAURANT_COUNTRY[restaurantId] ?? null;
  const restaurantCravings = restaurant
    ? cravingsForText(restaurant.cuisine)
    : [];

  return seeds.map((seed, index) => ({
    id: restaurantId * 100 + (index + 1),
    name: seed.name,
    restaurant: restaurantName,
    restaurantId,
    countryId,
    cravings: unique([...restaurantCravings, ...cravingsForText(seed.name)]),
    subcategory: seed.sub,
    price: seed.price,
    rating: seed.rating,
    image: seed.img,
    promo: seed.promo,
    oldPrice: seed.oldPrice,
  }));
});

export const getDish = (productId?: number): Dish =>
  dishes.find((dish) => dish.id === productId) ?? dishes[0];

export const getRestaurantById = (restaurantId?: number) =>
  restaurants.find((restaurant) => restaurant.id === restaurantId) ?? restaurants[0];

export const dishesForRestaurant = (restaurantId: number): Dish[] =>
  dishes.filter((dish) => dish.restaurantId === restaurantId);

export const restaurantsForCountry = (countryId: number) =>
  restaurants.filter((restaurant) => RESTAURANT_COUNTRY[restaurant.id] === countryId);

export const dishesForCountry = (countryId: number): Dish[] =>
  dishes.filter((dish) => dish.countryId === countryId);

export const restaurantsForCraving = (craving: CategoryMotif) =>
  restaurants.filter((restaurant) => cravingsForText(restaurant.cuisine).includes(craving));

export const dishesForCraving = (craving: CategoryMotif): Dish[] =>
  dishes.filter((dish) => dish.cravings.includes(craving));

/** Plats mis en avant sur la Home (« Plats populaires »). */
export const popularDishes: Dish[] = [...dishes]
  .filter((dish) => dish.subcategory === "main")
  .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
  .slice(0, 8);

/** Sous-catégories réellement présentes dans le menu d'un resto (pour les filtres). */
const SUBCATEGORY_LABELS: Record<Subcategory, string> = {
  starter: "Entrées",
  main: "Plats",
  dessert: "Desserts",
  drink: "Boissons",
};

export interface DishCategory {
  id: Subcategory | "all";
  name: string;
  count: number;
}

export const restaurantCategories = (restaurantId: number): DishCategory[] => {
  const menu = dishesForRestaurant(restaurantId);
  const present = (["starter", "main", "dessert", "drink"] as Subcategory[]).filter((sub) =>
    menu.some((dish) => dish.subcategory === sub),
  );
  return [
    { id: "all", name: "Tout", count: menu.length },
    ...present.map((sub) => ({
      id: sub,
      name: SUBCATEGORY_LABELS[sub],
      count: menu.filter((dish) => dish.subcategory === sub).length,
    })),
  ];
};

/** Détail affiché sur la fiche plat, complété par défaut selon la sous-catégorie. */
export interface DishDetail {
  description: string;
  basePrice: number;
  sizes: ProductSize[];
  ingredients: Ingredient[];
}

const SIZE_SETS: Partial<Record<Subcategory, { id: string; label: string }[]>> = {
  main: [
    { id: "solo", label: "Solo" },
    { id: "duo", label: "Duo" },
    { id: "famille", label: "Familial" },
  ],
  drink: [
    { id: "25", label: "25 cl" },
    { id: "33", label: "33 cl" },
    { id: "50", label: "50 cl" },
  ],
};

export const dishDetail = (dish: Dish): DishDetail => {
  const sizes = SIZE_SETS[dish.subcategory] ?? [];
  return {
    description:
      dish.description ??
      `${dish.name}, une spécialité de ${dish.restaurant}. Préparé à la commande avec des produits frais.`,
    basePrice: dish.price,
    sizes: sizes.map((size, index) => ({
      id: size.id,
      size: size.label,
      label: size.label,
      isSelected: index === 0,
    })),
    ingredients: dish.ingredients ?? [],
  };
};
