/**
 * /cosmo — Cosmos Link-Seite für die Instagram-Bio (eigener „Linktree“).
 *
 * WARUM (Diego, 25.10.2026): „Ja, dann bau einen eigenen Linktree … Es soll aber auch wirklich aussehen wie ein
 * Linktree und das Gefühl geben und intuitiv verständlich dann machen, was wir alles haben. Verstehst du? Und auch
 * im Vibe von Cosmo sein.“ Zu V.1: „Der Info-Channel … hat ja was mit Trading zu tun. Das soll weiter unten kommen.
 * Oben soll Cosmo Earth und YouTube verlinken wir und TikTok-mäßig und einen Link für Anfragen. … Und halt dann
 * eben, wie man Geld verdienen kann, mäßig. Halt nicht so in die Fresse, sonst wirkt es scheiße, weißt du.“
 * Zu V.2: „Das Profilbild soll ein bisschen besser sein. Er soll ein bisschen weiter weg sein. Und auch ein
 * Pixelmodus. Und ja, es kann trotzdem auch noch ein bisschen geiler gestaltet sein alles“, kein Cookie-Banner,
 * und: Website nach 15 Sekunden nur mit Konto, „bei Telegram kommt man einfach so rein“.
 *
 * WIE
 * Aufbau wie ein Linktree: Profilbild, Name, ein Satz, darunter Knöpfe. Das Profilbild ist Cosmo im Pixelmodus aus
 * dem echten Rig (~/Downloads/cc-launch/linkseite/werk/avatar.py), um ihn kreist ein Radar-Arm (das eine
 * Bewegungsmoment der Seite). Oben der Inhalt: der neueste Scan live aus earth-scan/index.json (Bild + Titel, führt
 * auf /scan), Earth Scan auf Telegram („no sign-up“) und auf der Website („free account“, dort sperrt sich die Seite
 * nach 15 s), YouTube, TikTok und „Ask Cosmo“. Darunter leise, in einer ruhigen Liste ohne Leuchtfarben, die
 * Trading-Seite: Info-Kanal, Signals, Academy, Partner. Kein Cookie-Banner (__root.tsx), die Seite setzt keine.
 * YouTube und TikTok erscheinen erst, wenn ihre Adresse unten eingetragen ist (nie auf ein fremdes Konto raten).
 *
 * Telegram-Knöpfe öffnen beim Tippen direkt die Telegram-App (tg:// über openTelegramApp, wie /scan), sonst die
 * t.me-Seite. Recherche 25.10.2026: Die Seite selbst lässt sich aus Instagrams In-App-Browser nicht verlässlich
 * herausholen (x-safari-https blockt Instagram seit März 2026, instagram://extbrowser ist undokumentiert und will
 * eine Bestätigung). Automatische Weiterleitungen öffnen dort keine App, ein Tipp auf einen App-Link schon
 * (deckt sich mit /telegram, 11.09.). Also bleibt die Link-Seite in Instagram, der Sprung passiert am Knopf.
 * Gezählt wird über
 * record_affiliate_click (Haus cosmos-candles): ein Aufruf beim Öffnen (utm_content=view) und einer je Knopf.
 *
 * STAND 30.12.2026 (Abend von THE TAPE): Nur ein Bild und ein Knopf zu Earth Scan. Neuester Scan, Website-Archiv, Signals,
 * Academy und Partner sind raus, weil ihr Unterbau (Supabase) steht und dort niemand weiterkommt. Info-Kanal und die
 * übrigen Stationen kommen mit dem neuen Funnel (~/cosmo-web) zurück. Die alte Fassung steht in c490ec8.
 *
 * Grenzen (Cosmo-Kern): Cosmo ist eine KI-Figur und steht so im Fuß, Trading-Risiko steht dabei, der
 * Signals-Kanal wird nicht als „free“ beworben (er kommt nach der Einzahlung beim Broker).
 */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { openTelegramApp } from "@/components/academy/signals/telegram-handoff";

const EARTH_SCAN = "https://t.me/+TQaO3Y-pTpVhYTU0";
const FRAGEN = "mailto:kontakt@momentumlabs.at?subject=Question%20for%20Cosmo"; // bis Diegos Telegram-Konto steht
const RPC = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/record_affiliate_click`;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export const Route = createFileRoute("/cosmo")({
  head: () => ({
    meta: [
      { title: "Cosmo · all links" },
      { name: "description", content: "Cosmo, the alien who scans your planet. Earth Scan, videos and a way to ask him anything." },
      { property: "og:title", content: "Cosmo, the alien who scans your planet" },
      { property: "og:description", content: "Earth Scan, Cosmo's videos and a way to ask him anything. All in one place." },
      { property: "og:image", content: "https://cosmos-candles.com/cosmo/profil-pixel.png" },
      { name: "theme-color", content: "#070B1A" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&display=swap" },
    ],
  }),
  component: CosmoLinks,
});

/** Herkunft ohne UTM aus dem Browser lesen: Instagram und TikTok geben sich im User-Agent zu erkennen. */
function herkunft(): Record<string, string> {
  const u: Record<string, string> = {};
  try {
    new URLSearchParams(window.location.search).forEach((v, k) => {
      if (k.startsWith("utm_") || k === "ref") u[k] = v;
    });
    if (!u.utm_source) {
      const ua = navigator.userAgent;
      u.utm_source = /Instagram/i.test(ua) ? "instagram" : /musical_ly|TikTok|BytedanceWebview/i.test(ua) ? "tiktok" : "linkpage";
    }
  } catch {
    /* ohne Herkunft weiter */
  }
  return u;
}

function zaehlen(inhalt: string) {
  try {
    fetch(RPC, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: KEY },
      body: JSON.stringify({
        p_slug: "cosmos-candles",
        p_referrer: document.referrer || null,
        p_utm: { ...herkunft(), utm_medium: "linkpage", utm_content: inhalt },
        p_user_agent: navigator.userAgent.slice(0, 300),
      }),
    }).catch(() => {});
  } catch {
    /* Zählen darf den Klick nie aufhalten */
  }
}

const PIXEL = { shapeRendering: "crispEdges" as const };

/** Tipp zählen; Telegram-Ziele direkt in der App öffnen (tg://), ohne App weiter auf t.me. */
function tippen(e: React.MouseEvent, id: string, href: string) {
  zaehlen(id);
  if (!/^https:\/\/t\.me\//.test(href)) return;
  e.preventDefault();
  openTelegramApp(href).then((ok) => {
    if (!ok) window.location.href = href;
  });
}

function CosmoLinks() {
  const [geteilt, setGeteilt] = useState(false);

  useEffect(() => {
    zaehlen("view");
  }, []);

  async function teilen() {
    const url = "https://cosmos-candles.com/cosmo";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Cosmo, the alien who scans your planet", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setGeteilt(true);
      setTimeout(() => setGeteilt(false), 1800);
    } catch {
      /* Teilen abgebrochen */
    }
  }

  return (
    <div className="lt">
      <style>{CSS}</style>
      <div className="lt-scan" aria-hidden="true" />
      <main className="lt-spalte">
        <button type="button" className="lt-teilen" onClick={teilen} aria-label="Share this page">
          <svg viewBox="0 0 12 12" width="18" height="18" aria-hidden="true" style={PIXEL}>
            <path fill="currentColor" d="M8 1h3v3H8zM1 5h3v3H1zM8 8h3v3H8zM4 5h1V4h1V3h2v1H7v1H6v1H5v1H4zM4 7h1v1h1v1h1v1h1v1H6V9H5V8H4z" />
          </svg>
          {geteilt ? "Copied" : "Share"}
        </button>

        <header className="lt-kopf">
          <img
            className="lt-band"
            src="/cosmo/tape.jpg"
            alt="Cosmo, a blue alien with headphones, holding a tape recorder"
            width={900}
            height={1026}
          />
          <h1>Cosmo</h1>
          <p className="lt-bio">I scan your planet and tell you what I find.</p>
        </header>

        <a className="lt-haupt" href={EARTH_SCAN} onClick={(e) => tippen(e, "earth-scan", EARTH_SCAN)}>
          <span className="lt-bild">
            <img src="/cosmo/kanal-news-mini.png" alt="" width={52} height={52} />
          </span>
          <span className="lt-text">
            <span className="lt-titel">Hear the other 3 hours</span>
            <span className="lt-zeile">The full tape is in Cosmo Earth Scan, my free Telegram channel.</span>
            <span className="lt-marke frei">No sign-up</span>
          </span>
        </a>

        <footer className="lt-fuss">
          <p>Cosmo is an AI character. Trading carries risk of loss, and nothing here is financial advice.</p>
          <p>
            <a href={FRAGEN}>Contact</a>
            <a href="/impressum">Impressum</a>
            <a href="/datenschutz">Privacy</a>
          </p>
        </footer>
      </main>
    </div>
  );
}

/* Treppenecken wie Kunstpixel: 4 px Stufen statt Rundung. */
const STUFEN =
  "polygon(0 8px,4px 8px,4px 4px,8px 4px,8px 0,calc(100% - 8px) 0,calc(100% - 8px) 4px,calc(100% - 4px) 4px,calc(100% - 4px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 4px) calc(100% - 8px),calc(100% - 4px) calc(100% - 4px),calc(100% - 8px) calc(100% - 4px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 4px),4px calc(100% - 4px),4px calc(100% - 8px),0 calc(100% - 8px))";

const CSS = `
.lt{--nacht:#070B1A;--tafel:#0E1530;--tafel2:#141D3E;--kante:#2A3563;--weiss:#EEF1F8;--grau:#929BB8;
  --rot:#FF3B4E;--blau:#4C8DFF;--gelb:#F6D648;
  position:relative;min-height:100vh;color:var(--weiss);font-family:"Instrument Sans",system-ui,sans-serif;
  background:
    radial-gradient(1px 1px at 12% 18%,#fff8 50%,transparent 51%),
    radial-gradient(1px 1px at 82% 9%,#fff6 50%,transparent 51%),
    radial-gradient(1.5px 1.5px at 66% 34%,#fff5 50%,transparent 51%),
    radial-gradient(1px 1px at 24% 61%,#fff5 50%,transparent 51%),
    radial-gradient(1.5px 1.5px at 90% 72%,#fff6 50%,transparent 51%),
    radial-gradient(1px 1px at 8% 88%,#fff4 50%,transparent 51%),
    radial-gradient(120% 60% at 50% 115%,#1B2F6B 0%,transparent 60%),
    var(--nacht);
  overflow-x:hidden}
.lt::after{content:"";position:fixed;inset:0;pointer-events:none;
  background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px)}
.lt-spalte{position:relative;z-index:1;max-width:460px;margin:0 auto;padding:20px 16px 40px}
.lt-teilen{position:absolute;top:16px;right:16px;display:inline-flex;align-items:center;gap:6px;
  font:500 13px/1 Silkscreen,system-ui,sans-serif;color:var(--weiss);background:var(--tafel);
  border:2px solid var(--kante);padding:8px 10px;cursor:pointer;clip-path:${STUFEN}}
.lt-teilen:hover{background:var(--tafel2)}
.lt-kopf{text-align:center;padding-top:28px}
.lt-band{display:block;margin:0 auto;height:clamp(200px,42svh,408px);width:auto;max-width:100%;object-fit:cover;clip-path:${STUFEN}}
.lt-kopf h1{font:700 32px/1.05 Silkscreen,system-ui,sans-serif;margin:16px 0 2px;letter-spacing:.02em}
.lt-bio{margin:10px auto 20px;max-width:30ch;font-size:16px;line-height:1.45;color:#D6DBEA}
.lt-haupt{position:relative;display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--weiss);
  clip-path:${STUFEN};transition:transform .12s steps(2);isolation:isolate}
.lt-haupt::before::before{content:"";position:absolute;z-index:-1;inset:var(--rand);clip-path:${STUFEN};background:var(--innen)}
.lt-haupt{--rand:3px;--innen:linear-gradient(#2A0E16,#1A0A12);padding:14px 14px;min-height:84px;background:var(--rot)}
.lt-haupt .lt-titel{font-size:17px}
.lt-haupt .lt-zeile{color:#F7C3CA}
.lt-haupt .lt-bild img{width:52px;height:52px}
.lt-haupt:hover{transform:translateY(-2px)}
.lt-haupt:active{transform:translateY(1px)}
.lt-marke{align-self:flex-start;margin-top:5px;font:400 10.5px/1 Silkscreen,system-ui,sans-serif;letter-spacing:.05em;padding:4px 6px 3px}
.lt-marke.frei{color:#0A1A0C;background:#64FA64}
.lt-bild{flex:none;display:grid;place-items:center;width:52px;height:52px}
.lt-bild img{display:block;width:44px;height:44px;border-radius:50%}
.lt-text{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.lt-titel{font:400 16px/1.2 Silkscreen,system-ui,sans-serif;letter-spacing:.01em}
.lt-zeile{font-size:13.5px;line-height:1.35;color:var(--grau)}
.lt-fuss{margin-top:30px;text-align:center;font-size:12.5px;line-height:1.5;color:#7D86A3}
.lt-fuss p{margin:0 auto 8px;max-width:38ch}
.lt-fuss a{color:#AAB2CC;margin:0 8px}
.lt a:focus-visible,.lt button:focus-visible{outline:3px solid var(--gelb);outline-offset:3px}
/* Cosmos Scan beim Öffnen: eine rote Linie fährt einmal von oben nach unten und legt die Seite frei. */
.lt-scan{position:fixed;left:0;right:0;top:0;height:3px;z-index:3;pointer-events:none;background:var(--rot);
  box-shadow:0 0 12px 2px #FF3B4E99;animation:scanlauf .6s steps(16) both,weg .15s linear .6s both}
.lt-spalte{animation:freilegen .6s steps(16) both}
@keyframes scanlauf{from{transform:translateY(0)}to{transform:translateY(100vh)}}
@keyframes weg{to{opacity:0}}
@keyframes freilegen{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
@media (prefers-reduced-motion:reduce){.lt-scan{display:none}.lt-spalte{animation:none}
  .lt-haupt{transition:none}}
@media (max-width:360px){.lt-titel{font-size:14px}.lt-haupt .lt-titel{font-size:15px}}
`;
