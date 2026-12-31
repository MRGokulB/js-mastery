import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../styles/studio.css";

const displayFont = localFont({
  variable: "--display",
  display: "swap",
  src: "./fonts/bricolage-grotesque.woff2",
});
const bodyFont = localFont({ variable: "--body", display: "swap", src: "./fonts/hanken-grotesk.woff2" });
const monoFont = localFont({ variable: "--mono", display: "swap", src: "./fonts/jetbrains-mono.woff2" });
const noteFont = localFont({ variable: "--note", display: "swap", src: "./fonts/caveat.woff2" });

const DOMAIN = "https://hub-bay-six-16.vercel.app";

export const viewport: Viewport = {
  themeColor: "#fbf7eb",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "JavaScript Universe | Learn JavaScript step by step",
    template: "%s | JavaScript Universe",
  },
  description:
    "Learn JavaScript with seven interactive lessons. Follow each line, see what changes, and predict the output before opening the full visualizer.",
  keywords: [
    "JavaScript visualizer",
    "Learn JavaScript",
    "V8 engine internals",
    "JavaScript Event Loop visualizer",
    "Call Stack vs Heap",
    "Execution context",
    "Closures explained visually",
    "Interactive computer science",
    "Frontend development",
  ],
  authors: [{ name: "JavaScript Universe Team" }],
  creator: "JavaScript Universe",
  publisher: "JavaScript Universe",
  metadataBase: new URL(DOMAIN),
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-icon.png",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "JavaScript Universe | Learn JavaScript step by step",
    description:
      "Learn JavaScript with seven interactive lessons. Follow each line, see what changes, and predict the output before opening the full visualizer.",
    url: DOMAIN,
    siteName: "JavaScript Universe",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JavaScript Universe | Learn JavaScript step by step",
    description:
      "Learn JavaScript with seven interactive lessons. Follow each line, see what changes, and predict the output before opening the full visualizer.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const educationalOrgJsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "JavaScript Universe",
  url: DOMAIN,
  description:
    "Learn JavaScript with seven interactive lessons. Follow each line, see what changes, and predict the output before opening the full visualizer.",
  sameAs: ["https://github.com/MRGokulB/js-mastery"],
};

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "JavaScript Universe Visual Explorer",
  url: DOMAIN,
  applicationCategory: "EducationalApplication",
  operatingSystem: "All",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Line-by-line code tracing",
    "Visual state and console output",
    "Prediction questions",
    "Seven interactive lesson apps",
  ],
};

const courseJsonLd = {
  "@context": "https://schema.org",
  "@type": "Course",
  name: "JavaScript in motion",
  description:
    "Learn JavaScript with seven interactive lessons. Follow each line, see what changes, and predict the output before opening the full visualizer.",
  provider: {
    "@type": "EducationalOrganization",
    name: "JavaScript Universe",
    url: DOMAIN,
  },
  educationalLevel: "Beginner to Advanced",
  about: ["JavaScript", "V8 Engine", "Memory Management", "Event Loop", "Asynchronous Programming"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={[displayFont.variable, bodyFont.variable, monoFont.variable, noteFont.variable].join(
        " ",
      )}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(educationalOrgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
