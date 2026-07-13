import React, { useId } from "react";
import Svg, { Defs, ClipPath, Rect, G, Polygon, Line, Path } from "react-native-svg";

type CountryFlagProps = {
  /** Code ISO 3166-1 alpha-2 (minuscule). */
  code: string;
  /** Couleur du trait (line-art, façon icône, adaptée au thème). */
  color: string;
  size?: number;
};

/** Chemin d'une étoile à 5 branches centrée en (cx, cy), rayon r. */
const star = (cx: number, cy: number, r: number): string => {
  const pts: string[] = [];
  for (let i = 0; i < 5; i += 1) {
    const outer = i * 72 - 90;
    const inner = outer + 36;
    pts.push(
      `${cx + r * Math.cos((outer * Math.PI) / 180)},${cy + r * Math.sin((outer * Math.PI) / 180)}`,
      `${cx + r * 0.4 * Math.cos((inner * Math.PI) / 180)},${cy + r * 0.4 * Math.sin((inner * Math.PI) / 180)}`,
    );
  }
  return `M${pts.join("L")}Z`;
};

type StarSpot = "center" | "topleft";
/**
 * `lineColor` surcharge la couleur des barres (sinon = trait du thème).
 * `starColor` colore l'étoile indépendamment (sinon = `lineColor`, puis contour).
 */
type Extra = { star?: StarSpot; lineColor?: string; starColor?: string };
type FlagDef =
  | ({ type: "vertical"; colors: [string, string, string] } & Extra)
  | ({ type: "horizontal"; colors: [string, string, string] } & Extra)
  | ({ type: "diagonal"; colors: [string, string, string] } & Extra);

/** Couleurs de remplissage réelles ; le trait reste noir (design de base). */
const FLAGS: Record<string, FlagDef> = {
  sn: {
    type: "vertical",
    colors: ["#00853F", "#FDEF42", "#E31B23"],
    star: "center",
    starColor: "#00853F",
  },
  cm: {
    type: "vertical",
    colors: ["#007A5E", "#CE1126", "#FCD116"],
    star: "center",
    starColor: "#FCD116",
  },
  ci: { type: "vertical", colors: ["#F77F00", "#FFFFFF", "#009E60"] },
  ml: { type: "vertical", colors: ["#14B53A", "#FCD116", "#CE1126"] },
  ga: { type: "horizontal", colors: ["#009E60", "#FCD116", "#3A75C4"] },
  cg: { type: "diagonal", colors: ["#009543", "#FBDE4A", "#DC241F"] },
  cd: {
    type: "diagonal",
    colors: ["#007FFF", "#CE1021", "#007FFF"],
    star: "topleft",
    lineColor: "#F7D51D",
  },
};

const RADIUS = 3;
const FRAME = { x: 0.75, y: 0.75, width: 22.5, height: 14.5, rx: RADIUS };

/**
 * Drapeau de pays dessiné à la main : on garde le line-art (cadre + barres),
 * et on remplit seulement les zones vides avec les vraies couleurs du pays.
 */
const CountryFlag: React.FC<CountryFlagProps> = ({ code, color, size = 30 }) => {
  const clipId = `flag-${useId().replace(/:/g, "")}`;
  const def = FLAGS[code];
  const ink = def?.lineColor ?? color;
  const stroke = { stroke: ink, strokeWidth: 0.8, strokeLinecap: "round" as const };
  const frameStroke = { stroke: color, strokeWidth: 0.8, strokeLinecap: "round" as const };
  const vBand = 24 / 3;
  const hBand = 16 / 3;

  const frameOutline = <Rect {...FRAME} fill="none" {...frameStroke} />;

  if (!def) {
    return (
      <Svg width={size} height={size * 0.68} viewBox="0 0 24 16">
        {frameOutline}
      </Svg>
    );
  }

  const fill = (() => {
    if (def.type === "vertical") {
      return (
        <>
          <Rect x={0} y={0} width={vBand} height={16} fill={def.colors[0]} />
          <Rect x={vBand} y={0} width={vBand} height={16} fill={def.colors[1]} />
          <Rect x={vBand * 2} y={0} width={vBand} height={16} fill={def.colors[2]} />
        </>
      );
    }
    if (def.type === "horizontal") {
      return (
        <>
          <Rect x={0} y={0} width={24} height={hBand} fill={def.colors[0]} />
          <Rect x={0} y={hBand} width={24} height={hBand} fill={def.colors[1]} />
          <Rect x={0} y={hBand * 2} width={24} height={hBand} fill={def.colors[2]} />
        </>
      );
    }
    return (
      <>
        <Polygon points="0,0 24,0 0,16" fill={def.colors[0]} />
        <Polygon points="24,0 24,16 0,16" fill={def.colors[2]} />
        <Line x1={0} y1={16} x2={24} y2={0} stroke={def.colors[1]} strokeWidth={5} />
      </>
    );
  })();

  const bars = (() => {
    if (def.type === "vertical") {
      return (
        <>
          <Line x1={vBand} y1={0} x2={vBand} y2={16} {...stroke} />
          <Line x1={vBand * 2} y1={0} x2={vBand * 2} y2={16} {...stroke} />
        </>
      );
    }
    if (def.type === "horizontal") {
      return (
        <>
          <Line x1={0} y1={hBand} x2={24} y2={hBand} {...stroke} />
          <Line x1={0} y1={hBand * 2} x2={24} y2={hBand * 2} {...stroke} />
        </>
      );
    }
    return (
      <>
        <Line x1={-1.4} y1={13.9} x2={22.6} y2={-2.1} {...stroke} />
        <Line x1={1.4} y1={18.1} x2={25.4} y2={2.1} {...stroke} />
      </>
    );
  })();

  const starPath =
    def.star === "center"
      ? star(12, 8, 2.1)
      : def.star === "topleft"
        ? star(5, 4.7, 2.2)
        : null;
  const starInk = def.starColor ?? def.lineColor;

  return (
    <Svg width={size} height={size * 0.68} viewBox="0 0 24 16">
      <Defs>
        <ClipPath id={clipId}>
          <Rect {...FRAME} />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${clipId})`}>
        {fill}
        {bars}
      </G>

      {starPath
? (
        <Path
          d={starPath}
          fill={starInk ?? "none"}
          stroke={starInk ?? ink}
          strokeWidth={0.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )
: null}
      {frameOutline}
    </Svg>
  );
};

export default CountryFlag;
