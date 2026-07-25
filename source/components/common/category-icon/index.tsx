import React, { useId } from "react";
import Svg, {
  Defs,
  ClipPath,
  Circle,
  Ellipse,
  G,
  Path,
  Rect,
  Line,
} from "react-native-svg";

/** Motifs d'envies, dessinés dans la même facture que les drapeaux pays. */
export type CategoryMotif =
  | "healthy"
  | "burgers"
  | "grill"
  | "pizza"
  | "fish"
  | "asian"
  | "street"
  | "dessert"
  | "spicy";

type CategoryIconProps = {
  motif: CategoryMotif;
  /** Couleur du trait (line-art, façon icône, adaptée au thème). */
  color: string;
  size?: number;
};

/** Remplissages fixes, comme les vraies couleurs d'un drapeau (le trait suit le thème). */
const OCEAN = "#CFE7F2";
const LAND = "#2FA45B";
const BUN = "#E7A85A";
const MEAT = "#7C4A2B";
const LETTUCE = "#5FB25E";
const CHEESE = "#F2C14E";
const RED = "#CE1126";
const FLAME = "#F77F00";
const FLAME_CORE = "#FBBF24";
const FISH = "#7FB8D6";
const BOWL = "#D96A4A";
const FROST = "#F2A0C0";
const CREAM = "#FBEFE0";
const MUSTARD = "#FCD116";

/**
 * Icône de catégorie dessinée à la main, même grammaire que `CountryFlag` :
 * fond de couleur réelle discret + line-art à la couleur du thème.
 * `healthy` = un globe (« le monde »), la catégorie qui parle à tout le monde.
 */
const CategoryIcon: React.FC<CategoryIconProps> = ({ motif, color, size = 30 }) => {
  const clipId = `cat-${useId().replace(/:/g, "")}`;
  const ink = {
    stroke: color,
    strokeWidth: 0.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const thin = { ...ink, strokeWidth: 0.8, fill: "none" as const };

  const content = (() => {
    switch (motif) {
      case "healthy":
        return (
          <>
            <Defs>
              <ClipPath id={clipId}>
                <Circle cx={12} cy={12} r={8.5} />
              </ClipPath>
            </Defs>
            <G clipPath={`url(#${clipId})`}>
              <Circle cx={12} cy={12} r={8.5} fill={OCEAN} />
              <Path
                d="M6.6 8.2C7.7 7.2 9.8 7.5 10.4 8.8C11 10 9.4 11.2 7.9 11C6.6 10.8 5.8 9.1 6.6 8.2Z"
                fill={LAND}
              />
              <Path
                d="M13.2 12.6C14.8 11.9 16.9 12.7 16.6 14.3C16.3 15.7 14.4 16.1 13.3 15C12.5 14.2 12.4 13 13.2 12.6Z"
                fill={LAND}
              />
              <Ellipse cx={12} cy={12} rx={8.5} ry={3.1} {...thin} />
              <Ellipse cx={12} cy={12} rx={3.1} ry={8.5} {...thin} />
            </G>
            <Circle cx={12} cy={12} r={8.5} fill="none" stroke={color} strokeWidth={1} />
          </>
        );

      case "burgers":
        return (
          <>
            <Path d="M4 10.4C4 7.1 7.4 5.2 12 5.2C16.6 5.2 20 7.1 20 10.4Z" fill={BUN} {...ink} />
            <Circle cx={9.2} cy={8} r={0.5} fill={CREAM} />
            <Circle cx={12} cy={7.2} r={0.5} fill={CREAM} />
            <Circle cx={14.8} cy={8} r={0.5} fill={CREAM} />
            <Path
              d="M4.3 10.7Q6.3 12.2 8.3 10.9Q10.3 9.6 12.3 11Q14.3 12.3 16.1 11Q17.9 9.7 19.7 11L19.7 12.4L4.3 12.4Z"
              fill={LETTUCE}
            />
            <Rect x={4.5} y={12.3} width={15} height={2.4} rx={1} fill={MEAT} />
            <Path
              d="M4.3 14.7H19.7C19.7 17.2 17.2 18.9 12 18.9C6.8 18.9 4.3 17.2 4.3 14.7Z"
              fill={BUN}
              {...ink}
            />
          </>
        );

      case "grill":
        return (
          <>
            <Path
              d="M12 3.6C13.6 6.8 16 7.8 16 11.8C16 14.9 14.2 16.9 12 16.9C9.8 16.9 8 15.1 8 12.3C8 10.7 8.8 9.9 9.4 9.3C9.6 10.9 10.6 11.3 10.8 10.9C11.2 8.9 10 7.4 12 3.6Z"
              fill={FLAME}
              {...ink}
            />
            <Path
              d="M12 9.4C12.9 10.9 13.6 11.7 13.6 13.1C13.6 14.6 12.9 15.5 12 15.5C11.1 15.5 10.4 14.7 10.4 13.5C10.4 12.5 11 11.9 12 9.4Z"
              fill={FLAME_CORE}
            />
            <Line x1={5.5} y1={19} x2={18.5} y2={19} {...ink} />
            <Line x1={8} y1={18.4} x2={8} y2={19.6} {...ink} />
            <Line x1={12} y1={18.4} x2={12} y2={19.6} {...ink} />
            <Line x1={16} y1={18.4} x2={16} y2={19.6} {...ink} />
          </>
        );

      case "pizza":
        return (
          <>
            <Path d="M12 3.5L4.8 19.4C7 20.5 9.4 21 12 21C14.6 21 17 20.5 19.2 19.4Z" fill={CHEESE} {...ink} />
            <Path
              d="M4.8 19.4C7 20.5 9.4 21 12 21C14.6 21 17 20.5 19.2 19.4L18.4 17.6C16.4 18.5 14.3 18.9 12 18.9C9.7 18.9 7.6 18.5 5.6 17.6Z"
              fill={BUN}
            />
            <Circle cx={12} cy={10} r={1.1} fill={RED} />
            <Circle cx={9.7} cy={15} r={1} fill={RED} />
            <Circle cx={14.3} cy={15} r={1} fill={RED} />
          </>
        );

      case "fish":
        return (
          <>
            <Path
              d="M3.6 12C6.2 8 10.4 7.4 13.5 8.4C16.6 9.4 18.6 11 19.6 12C18.6 13 16.6 14.6 13.5 15.6C10.4 16.6 6.2 16 3.6 12Z"
              fill={FISH}
              {...ink}
            />
            <Path d="M19.6 12C20.6 10.9 21.2 9.6 21.2 9.6L21.2 14.4C21.2 14.4 20.6 13.1 19.6 12Z" fill={FISH} {...ink} />
            <Circle cx={7.6} cy={11.3} r={0.8} fill={color} />
            <Path d="M10.8 9.1C10 10.4 10 13.6 10.8 14.9" {...thin} />
          </>
        );

      case "asian":
        return (
          <>
            <Line x1={12.6} y1={4.6} x2={18.4} y2={10.4} {...ink} />
            <Line x1={14.8} y1={3.8} x2={19.6} y2={8.8} {...ink} />
            <Path d="M3.8 11.6H20.2C20.2 15.8 16.5 19 12 19C7.5 19 3.8 15.8 3.8 11.6Z" fill={BOWL} {...ink} />
            <Line x1={3.2} y1={11.6} x2={20.8} y2={11.6} {...ink} />
            <Path d="M7 11.4C7 9.6 9 9 10.6 10.1" {...thin} />
            <Path d="M11 11.4C11 9.6 13 9 14.6 10.1" {...thin} />
          </>
        );

      case "street":
        return (
          <>
            <Rect x={4} y={9} width={16} height={6} rx={3} fill={BUN} {...ink} />
            <Rect x={5.6} y={10.6} width={12.8} height={2.8} rx={1.4} fill={MEAT} />
            <Path d="M6.4 12Q8.4 10.6 10.4 12Q12.4 13.4 14.4 12Q16 10.9 17.6 12" stroke={MUSTARD} strokeWidth={1} strokeLinecap="round" fill="none" />
          </>
        );

      case "dessert":
        return (
          <>
            <Path
              d="M7 12.8C6 12.8 5.4 11.4 6.3 10.4C5.9 8.9 7 7.7 8.4 7.9C9 6.4 11 6.1 12 7.3C13.4 6.5 15.4 7.3 15.5 9.1C17.1 9.3 17.5 11.5 16.1 12.4C16.6 12.6 16.7 12.8 17 12.8Z"
              fill={FROST}
              {...ink}
            />
            <Circle cx={12} cy={5.9} r={1.2} fill={RED} />
            <Path
              d="M7 12.9H17L15.6 19.4C15.5 19.9 15 20.4 14.4 20.4H9.6C9 20.4 8.5 19.9 8.4 19.4Z"
              fill={BUN}
              {...ink}
            />
            <Line x1={11} y1={13.4} x2={10.2} y2={19.8} {...thin} />
            <Line x1={14} y1={13.4} x2={14.4} y2={19.8} {...thin} />
          </>
        );

      case "spicy":
        return (
          <>
            <Path
              d="M8.4 8.4C9 12 11 15.5 14 17.4C16.6 19 19.4 17.6 19.4 14.9C19.4 12.6 17.2 11.6 15.2 10.8C12.8 9.8 11 8.6 10.2 7.2Z"
              fill={RED}
              {...ink}
            />
            <Path d="M8.4 8.4C7.4 6.6 8.4 5 10 5.4" stroke={LAND} strokeWidth={1.4} strokeLinecap="round" fill="none" />
            <Path d="M11.4 10.6C13.4 12 15.4 13 16.8 14.8" {...thin} />
          </>
        );

      default:
        return null;
    }
  })();

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {content}
    </Svg>
  );
};

export default CategoryIcon;
