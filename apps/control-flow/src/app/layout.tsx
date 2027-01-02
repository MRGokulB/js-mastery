import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
const display = localFont({
  variable: "--display",
  display: "swap",
  src: "./fonts/bricolage-grotesque.woff2",
});
const body = localFont({ variable: "--body", display: "swap", src: "./fonts/hanken-grotesk.woff2" });
const mono = localFont({ variable: "--mono", display: "swap", src: "./fonts/jetbrains-mono.woff2" });
const url = "https://control-flow-ruby.vercel.app/";
const title = "JavaScript Control Flow & Logic | JavaScript Universe";
const description =
  "Run Midnight Arcade to learn JavaScript control flow. Trace if/else, truthiness, equality, short-circuiting, switch, loops and early returns.";
const images = [
  {
    url: "/control-flow.jpg",
    width: 1200,
    height: 630,
    alt: "JavaScript Universe arcade showing how a score earns a badge",
  },
];
export const metadata: Metadata = {
  metadataBase: new URL(url),
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: "JavaScript Universe", type: "article", images },
  twitter: { card: "summary_large_image", title, description, images },
};
const lesson = {
  "@context": "https://schema.org",
  "@type": "LearningResource",
  name: title,
  description,
  url,
  image: url + "control-flow.jpg",
  inLanguage: "en",
  isAccessibleForFree: true,
  author: { "@type": "Person", name: "Gokul Boddawar" },
  publisher: {
    "@type": "EducationalOrganization",
    name: "JavaScript Universe",
    url: "https://hub-bay-six-16.vercel.app/",
    logo: url + "icon.png",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={[display.variable, body.variable, mono.variable].join(" ")}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{const t=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))}catch{}',
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(lesson) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
