import { Product, ProductDetails } from "@/types/product";

export const products: Product[] = [
    {
      id: 1,
      name: "Burger Bistro",
      restaurant: "Rose Garden",
      price: 40,
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=150&fit=crop",
    },
    {
      id: 2,
      name: "Smokin' Burger",
      restaurant: "Cafenic Restaurant",
      price: 48,
      oldPrice: 60,
      promo: "-20%",
      rating: 4.6,
      image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=150&fit=crop",
    },
    {
      id: 3,
      name: "Buffalo Burgers",
      restaurant: "Kaji Firm Kitchen",
      price: 75,
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=200&h=150&fit=crop",
    },
    {
      id: 4,
      name: "Bullseye Burgers",
      restaurant: "Kabab Restaurant",
      price: 70,
      oldPrice: 94,
      promo: "-25%",
      rating: 4.5,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=150&fit=crop",
    },
  ];


  export const productDetails: ProductDetails = {
    id: "1",
    name: "Burger Bistro",
    restaurant: "Rose Garden",
    rating: 4.7,
    deliveryInfo: "Offerte",
    deliveryTime: "20 min",
    description:
      "Bœuf maturé grillé, cheddar affiné fondant, oignons caramélisés et sauce maison, servi dans un pain brioché toasté au beurre.",
    basePrice: 32,
    image: "https://www.tasteofhome.com/wp-content/uploads/2017/09/exps28800_UG143377D12_18_1b_RMS.jpg",
    sizes: [
      { id: "10", size: "10\"", label: "10\"", isSelected: false },
      { id: "14", size: "14\"", label: "14\"", isSelected: true },
      { id: "16", size: "16\"", label: "16\"", isSelected: false },
    ],
    ingredients: [
      { id: "1", name: "Cheddar", icon: "🧀" },
      { id: "2", name: "Salade", icon: "🥬" },
      { id: "3", name: "Tomate", icon: "🍅" },
      { id: "4", name: "Oignon", icon: "🧅" },
      { id: "5", name: "Sauce maison", icon: "🥫" },
    ],
  };
