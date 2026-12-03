/** Suggestions offered in the product editor. Everything stays free-form. */

export const LEATHER_COLORS: { name: string; hex: string }[] = [
  { name: "Cognac", hex: "#9A5B2C" },
  { name: "Havane", hex: "#5A3A22" },
  { name: "Noir", hex: "#1B1714" },
  { name: "Caramel", hex: "#B8834F" },
  { name: "Chocolat", hex: "#3E2619" },
  { name: "Naturel", hex: "#C9A27A" },
  { name: "Sable", hex: "#CDB48F" },
  { name: "Ivoire", hex: "#E6DBC6" },
  { name: "Bordeaux", hex: "#5E1F24" },
  { name: "Rubis", hex: "#9E1B22" },
  { name: "Ardoise", hex: "#6C6A66" },
  { name: "Olive", hex: "#5B5A36" },
  { name: "Marine", hex: "#1F2A44" },
];

export function hexForColor(name: string) {
  const n = name.trim().toLowerCase();
  return LEATHER_COLORS.find((c) => c.name.toLowerCase() === n)?.hex ?? null;
}

/** Size axes by product type — "Taille" for jackets, "Pointure" for shoes, etc. */
export const SIZE_PRESETS: { label: string; axis: string; values: string[] }[] = [
  { label: "Pointures 39–45", axis: "Pointure", values: ["39", "40", "41", "42", "43", "44", "45"] },
  { label: "Pointures 36–41", axis: "Pointure", values: ["36", "37", "38", "39", "40", "41"] },
  { label: "Tailles XS–XXL", axis: "Taille", values: ["XS", "S", "M", "L", "XL", "XXL"] },
  { label: "Ceintures 85–110", axis: "Tour de taille", values: ["85", "90", "95", "100", "105", "110"] },
  { label: "Bracelets S–L", axis: "Tour de poignet", values: ["S", "M", "L"] },
];

export const SIZE_AXES = ["Taille", "Pointure", "Tour de taille", "Tour de poignet", "Longueur", "Format"];

export const LEATHER_TYPES = [
  "Vachette pleine fleur, tannage végétal",
  "Vachette grainée pleine fleur",
  "Veau box",
  "Agneau plongé",
  "Agneau nappa",
  "Chèvre (maroquin)",
  "Daim velours",
  "Nubuck",
  "Cuir embossé croco",
];

export const MATERIALS = ["Cuir", "Cuir et laiton", "Cuir et toile de coton", "Cuir et doublure soie"];

export const SPEC_LABELS = [
  "Doublure",
  "Quincaillerie",
  "Fermeture",
  "Fabrication",
  "Semelle",
  "Bride / bandoulière",
  "Compartiments",
  "Capacité",
  "Poids",
  "Origine",
  "Entretien",
  "Garantie",
];
