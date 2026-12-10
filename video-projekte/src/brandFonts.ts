// nuki.nooks Brand-Schriften, lokal aus public/fonts (Chrome hier vertraut dem Proxy-Zertifikat nicht)
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const BRICO = "Bricolage Grotesque";
// Randnotiz-Schrift: seit 10.12.2026 Ms Madi (vorher Gochi Hand). Name GOCHI bleibt, damit alle Vorlagen weiter funktionieren.
export const GOCHI = "Ms Madi";
export const POPPINS = "Poppins";

loadFont({ family: BRICO, url: staticFile("fonts/BricolageGrotesque-200-800-latin.woff2"), weight: "200 800" });
loadFont({ family: GOCHI, url: staticFile("fonts/MsMadi-400-latin.woff2"), weight: "400" });
loadFont({ family: POPPINS, url: staticFile("fonts/Poppins-400-latin.woff2"), weight: "400" });
loadFont({ family: POPPINS, url: staticFile("fonts/Poppins-600-latin.woff2"), weight: "600" });
