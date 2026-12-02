import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BRICO, GOCHI } from "./brandFonts";

// Wiederverwendbares Intro @nuki.nooks: Alicia läuft durchs Wohnzimmer, Nuki springt durchs Bild,
// Kamera zoomt ins runde Fenster, dort erscheint @nuki.nooks + austauschbarer Folgen-Titel.
const BLAU = "#045AFF";
const OFF = "#FFF9F0";
const ROSA = "#FFB8D9";
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);

export const NUKI_INTRO_DURATION = f(5.6);

// Maße aus bg.png (1080×1920)
const WIN = { cx: 630, cy: 532, r: 190 };
const FLOOR_Y = 1745; // Fußlinie der Figuren

const A_SIZES: [number, number, number][] = [
  [731, 1427, 0.43],
  [307, 1059, 0.57],
  [735, 1443, 0.452],
  [370, 1058, 0.562],
];
const N_SIZES: [number, number][] = [
  [463, 339],
  [333, 343],
  [332, 361],
  [484, 274],
];

const Alicia: React.FC<{ t: number }> = ({ t }) => {
  // läuft 0,2–3,0 s von links bis leicht links der Mitte, danach steht sie (Pose 2)
  const walkEnd = 3.0;
  const p = interpolate(t, [0.2, walkEnd], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const walking = t < walkEnd;
  const pose = walking ? Math.floor(t * 7.5) % 4 : 1;
  const H = 860;
  const [w, h, ax] = A_SIZES[pose];
  const width = (w / h) * H;
  const cx = interpolate(p, [0, 1], [-260, 360]);
  const bob = walking ? Math.abs(Math.sin(t * Math.PI * 3.75)) * -10 : 0;
  const out = interpolate(t, [3.2, 3.6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Img
      src={staticFile(`intro/alicia-${pose + 1}.png`)}
      style={{ position: "absolute", left: cx - width * ax, top: FLOOR_Y - H + bob, height: H, width, opacity: out }}
    />
  );
};

const Nuki: React.FC<{ t: number }> = ({ t }) => {
  // galoppiert 1,1–2,9 s von links nach rechts, mit drei Sprüngen
  const t0 = 1.1;
  const t1 = 2.9;
  if (t < t0 || t > t1) return null;
  const p = (t - t0) / (t1 - t0);
  const pose = Math.floor(t * 12) % 4;
  const H = 300;
  const [w, h] = N_SIZES[pose];
  const width = (w / h) * H;
  const x = interpolate(p, [0, 1], [-420, 1260]);
  const hop = Math.abs(Math.sin(p * Math.PI * 3)) * 150;
  return (
    <Img
      src={staticFile(`intro/nuki-${pose + 1}.png`)}
      style={{ position: "absolute", left: x - width / 2, top: FLOOR_Y + 40 - H - hop, height: H, width }}
    />
  );
};

const WindowTitle: React.FC<{ title: string; t: number }> = ({ title, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - f(3.55), fps, config: { damping: 12, mass: 0.6 } });
  const s2 = spring({ frame: frame - f(3.85), fps, config: { damping: 13 } });
  if (t < 3.4) return null;
  const glow = interpolate(t, [3.3, 3.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: WIN.cx - WIN.r, top: WIN.cy - WIN.r, width: WIN.r * 2, height: WIN.r * 2, borderRadius: "50%", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle, ${BLAU} 0%, #0a2c8a 100%)`, opacity: glow }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 40 }}>
        <div style={{ fontFamily: GOCHI, fontSize: 52, color: OFF, transform: `scale(${s})`, lineHeight: 1 }}>@nuki.nooks</div>
        {title && (
          <div style={{ fontFamily: BRICO, fontWeight: 800, fontSize: 36, lineHeight: 1.0, letterSpacing: -1, color: ROSA, marginTop: 12, opacity: s2, transform: `translateY(${(1 - s2) * 16}px)` }}>{title}</div>
        )}
      </div>
    </div>
  );
};

export const NukiIntro: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // sanfte Fahrt am Anfang, ab 3,1 s Zoom ins runde Fenster bis es den Bildschirm füllt
  const z = interpolate(t, [3.1, 4.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const target = 1080 / (WIN.r * 2 + 150);
  const scale = interpolate(z, [0, 1], [1.03, target]);
  const dx = (540 - WIN.cx) * z;
  const dy = (960 - WIN.cy) * z;
  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#0a1a4a", overflow: "hidden", opacity: fadeIn }}>
      <AbsoluteFill style={{ transformOrigin: `${WIN.cx}px ${WIN.cy}px`, transform: `translate(${dx}px, ${dy}px) scale(${scale})` }}>
        <Img src={staticFile("intro/bg.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
        <WindowTitle title={title} t={t} />
        <Alicia t={t} />
        <Nuki t={t} />
      </AbsoluteFill>
      <Audio src={staticFile("brush/sitcom-intro.wav")} volume={0.6} />
      {[1.25, 1.85, 2.45].map((s, i) => (
        <Sequence key={i} from={f(s)}>
          <Audio src={staticFile("geschenke/pop.wav")} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={f(3.55)}>
        <Audio src={staticFile("eisbaer/ding.wav")} volume={0.7} />
      </Sequence>
    </AbsoluteFill>
  );
};
