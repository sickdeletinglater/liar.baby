import type { Tool } from "@/lib/tools";
import { featuredTools } from "./featured";
import { filesTools } from "./files";
import { imageTools } from "./image";
import { audioTools } from "./audio";
import { videoTools } from "./video";
import { textTools } from "./text";
import { developerTools } from "./developer";
import { securityTools } from "./security";
import { colourTools } from "./colour";
import { calculatorTools } from "./calculator";
import { pdfTools } from "./pdf";
import { socialTools } from "./social";
import { printTools } from "./print";
import { typographyTools } from "./typography";
import { nerdTools } from "./nerd";

export const catalogueTools: Tool[] = [
  ...featuredTools,
  ...filesTools,
  ...imageTools,
  ...audioTools,
  ...videoTools,
  ...textTools,
  ...developerTools,
  ...securityTools,
  ...colourTools,
  ...calculatorTools,
  ...pdfTools,
  ...socialTools,
  ...printTools,
  ...typographyTools,
  ...nerdTools,
];
