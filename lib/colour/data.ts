export const harmonyModes = [
  {
    id: "complementary",
    name: "Complementary",
    angles: [0, 180],
    description: "Two colours opposite on the colour wheel.",
  },
  {
    id: "analogous",
    name: "Analogous",
    angles: [-30, 0, 30],
    description: "Three colours next to each other on the wheel.",
  },
  {
    id: "triadic",
    name: "Triadic",
    angles: [0, 120, 240],
    description: "Three colours spaced evenly around the wheel.",
  },
  {
    id: "split",
    name: "Split complementary",
    angles: [0, 150, 210],
    description: "A base colour and two colours near its opposite.",
  },
  {
    id: "tetradic",
    name: "Tetradic",
    angles: [0, 90, 180, 270],
    description: "Four colours spaced evenly around the wheel.",
  },
  {
    id: "monochromatic",
    name: "Monochromatic",
    angles: [0],
    description: "One hue at five lightness levels.",
  },
  {
    id: "pentadic",
    name: "Pentadic",
    angles: [0, 72, 144, 216, 288],
    description: "Five colours spaced evenly around the wheel.",
  },
] as const;

export type HarmonyMode = (typeof harmonyModes)[number]["id"];

export const visionTypes = [
  { type: "normal", name: "Normal vision", short: "Full colour vision" },
  { type: "protanopia", name: "Protanopia", short: "Red-blind" },
  { type: "deuteranopia", name: "Deuteranopia", short: "Green-blind" },
  { type: "tritanopia", name: "Tritanopia", short: "Blue-blind" },
  { type: "protanomaly", name: "Protanomaly", short: "Red-weak" },
  { type: "deuteranomaly", name: "Deuteranomaly", short: "Green-weak" },
  { type: "tritanomaly", name: "Tritanomaly", short: "Blue-weak" },
  { type: "achromatopsia", name: "Achromatopsia", short: "No colour" },
  { type: "achromatomaly", name: "Achromatomaly", short: "Partial colour loss" },
] as const;

export type VisionType = (typeof visionTypes)[number]["type"];

export const visionMatrices: Record<VisionType, [[number, number, number], [number, number, number], [number, number, number]]> = {
  normal: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  protanomaly: [
    [0.817, 0.183, 0],
    [0.333, 0.667, 0],
    [0, 0.125, 0.875],
  ],
  deuteranomaly: [
    [0.8, 0.2, 0],
    [0.258, 0.742, 0],
    [0, 0.142, 0.858],
  ],
  tritanomaly: [
    [0.967, 0.033, 0],
    [0, 0.733, 0.267],
    [0, 0.183, 0.817],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
  achromatomaly: [
    [0.618, 0.32, 0.062],
    [0.163, 0.775, 0.062],
    [0.163, 0.32, 0.516],
  ],
};

export const tailwindTargets = [
  [50, 97],
  [100, 94],
  [200, 87],
  [300, 80],
  [400, 70],
  [500, 59],
  [600, 49],
  [700, 41],
  [800, 34],
  [900, 27],
  [950, 19],
] as const;

export const curatedPalettes = [
  { name: "Orchid Night", colors: ["#3b0764", "#6b21a8", "#a855f7", "#d8b4fe", "#faf5ff"] },
  { name: "Soft Aurora", colors: ["#0f172a", "#155e75", "#06b6d4", "#a5f3fc", "#ecfeff"] },
  { name: "Peach Soda", colors: ["#7c2d12", "#ea580c", "#fb923c", "#fed7aa", "#fff7ed"] },
  { name: "Garden Party", colors: ["#14532d", "#15803d", "#4ade80", "#bbf7d0", "#f0fdf4"] },
  { name: "Rose Quartz", colors: ["#831843", "#be185d", "#f472b6", "#fbcfe8", "#fdf2f8"] },
  { name: "Midnight Blue", colors: ["#172554", "#1e3a8a", "#3b82f6", "#bfdbfe", "#eff6ff"] },
  { name: "Golden Hour", colors: ["#713f12", "#a16207", "#eab308", "#fde68a", "#fefce8"] },
  { name: "Sea Glass", colors: ["#134e4a", "#0f766e", "#2dd4bf", "#99f6e4", "#f0fdfa"] },
  { name: "Plum Ink", colors: ["#2e1065", "#4c1d95", "#7c3aed", "#c4b5fd", "#f5f3ff"] },
  { name: "Desert Clay", colors: ["#431407", "#9a3412", "#c2410c", "#fdba74", "#fff7ed"] },
  { name: "Forest Floor", colors: ["#1c1917", "#365314", "#84cc16", "#d9f99d", "#f7fee7"] },
  { name: "Cool Mint", colors: ["#064e3b", "#047857", "#10b981", "#a7f3d0", "#ecfdf5"] },
  { name: "Berry Punch", colors: ["#4a044e", "#a21caf", "#e879f9", "#f5d0fe", "#fdf4ff"] },
  { name: "Slate & Sky", colors: ["#0f172a", "#334155", "#64748b", "#cbd5e1", "#f8fafc"] },
  { name: "Tangerine Pop", colors: ["#7c2d12", "#c2410c", "#f97316", "#fdba74", "#ffedd5"] },
  { name: "Lilac Haze", colors: ["#3b0764", "#7e22ce", "#c084fc", "#e9d5ff", "#faf5ff"] },
  { name: "Ocean Deep", colors: ["#082f49", "#075985", "#0284c7", "#7dd3fc", "#f0f9ff"] },
  { name: "Cherry Cola", colors: ["#450a0a", "#991b1b", "#ef4444", "#fecaca", "#fef2f2"] },
  { name: "Matcha Milk", colors: ["#1a2e05", "#4d7c0f", "#a3e635", "#ecfccb", "#f7fee7"] },
  { name: "Dusty Rose", colors: ["#4c0519", "#9f1239", "#fb7185", "#fecdd3", "#fff1f2"] },
] as const;

export const gradientPresets = [
  { name: "Violet dusk", colors: ["#2e1065", "#a855f7", "#f0abfc"] },
  { name: "Sunset", colors: ["#7c2d12", "#f97316", "#fde68a"] },
  { name: "Ocean", colors: ["#082f49", "#0284c7", "#67e8f9"] },
  { name: "Mint", colors: ["#064e3b", "#10b981", "#d9f99d"] },
  { name: "Rose", colors: ["#4c0519", "#e11d48", "#fecdd3"] },
  { name: "Mono", colors: ["#111827", "#6b7280", "#f9fafb"] },
] as const;
