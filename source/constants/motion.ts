import {
  Easing,
  FadeInDown,
  FadeIn,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";

/**
 * Grammaire de mouvement unique (style iOS / Apple).
 * Ressorts physiques, courtes durées, rebond contenu.
 * À réutiliser sur tous les écrans pour une cohérence parfaite.
 */

// Ressorts. damping/stiffness calés sur le feel UIKit (peu ou pas d'overshoot).
export const Springs = {
  /** Appui de bouton/cellule : rapide, net, sans rebond visible */
  press: { mass: 0.5, damping: 22, stiffness: 320 } as WithSpringConfig,
  /** Apparition/déplacement d'élément : doux, rebond léger */
  gentle: { mass: 1, damping: 20, stiffness: 170 } as WithSpringConfig,
  /** Accent ludique : rebond plus marqué (badges, ajout panier) */
  bouncy: { mass: 0.7, damping: 13, stiffness: 190 } as WithSpringConfig,
};

// Courbe de sortie iOS (decelerate) pour les timings non-spring.
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

/** Échelle d'appui standard (cellule/carte = 0.97, gros bouton = 0.96) */
export const PRESS_SCALE = 0.97;

export const scaleIn = (scaleTo = PRESS_SCALE) =>
  withSpring(scaleTo, Springs.press);
export const scaleOut = () => withSpring(1, Springs.press);

/**
 * Entrée d'élément standardisée : fade + glissé vers le haut, en spring.
 * `i` = position dans le stagger (70ms par cran).
 */
export const enter = (i = 0) =>
  FadeInDown.duration(420)
    .delay(i * 70)
    .springify()
    .damping(18);

/** Entrée discrète sans déplacement (header, fonds) */
export const fadeIn = (ms = 300) => FadeIn.duration(ms);
