import type { Metadata } from "next";
import { Geist_Mono, Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import FloatingNavbar from "@/components/FloatingNavbar";
import Navbar from "@/components/Navbar";
import Finalcta from "@/components/Finalcta";
import { Footer } from "@/components/Footer";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "@/components/JsonLd";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { GTM_IDS } from "@/lib/analytics";
import { CookieConsent } from "@/components/CookieConsent";
import { CONSENT_KEY, CONSENT_REQUIRED_REGIONS } from "@/lib/consent";
import { SITE, organizationSchema } from "@/lib/seo";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DEFAULT_TITLE = "SAP, Power BI & DevOps Training | Online & Pune | 42X Academy";
const DEFAULT_DESCRIPTION = `SAP (FICO, MM, SD, EWM, ABAP, BASIS), Power BI, Power Platform and DevOps training with 1-on-1 mentorship and real projects. Live online or in Pune.`;

// Pages override title/description/canonical/openGraph via pageMeta() in lib/seo.ts.
// No canonical here on purpose: a layout canonical would be inherited by every page.
export const metadata: Metadata = {
  title: {
    default: DEFAULT_TITLE,
    template: "%s | 42X Academy",
  },
  description: DEFAULT_DESCRIPTION,
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: SITE.url,
    siteName: SITE.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        {/* Google tag (GTM containers, see GTM_IDS) — loaded once each, at the top of <head>.
            dataLayer is initialised before gtm.js loads. */}
        {/* Consent Mode v2 defaults, set before GTM loads: denied in the EEA/UK/CH
            until the visitor chooses, granted elsewhere. A stored choice
            (components/CookieConsent.tsx) is re-applied on every page load. */}
        <Script id="gtm-init" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500,region:${JSON.stringify(CONSENT_REQUIRED_REGIONS)}});
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
try{var c=JSON.parse(localStorage.getItem('${CONSENT_KEY}'));if(c&&c.v===1){var a=c.analytics?'granted':'denied',m=c.marketing?'granted':'denied';gtag('consent','update',{analytics_storage:a,ad_storage:m,ad_user_data:m,ad_personalization:m});}}catch(e){}
gtag('js', new Date());`}
        </Script>
        {GTM_IDS.map((id) => (
          <Script
            key={id}
            id={`gtm-${id}`}
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtm.js?id=${id}`}
          />
        ))}
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {/* Meta Pixel loads from CookieConsent, only when marketing is allowed. */}
        <JsonLd data={organizationSchema()} />
        <Navbar />
        <FloatingNavbar />
        {children}
        <Finalcta />
        <Footer />
        <WhatsAppFab />
        <CookieConsent />
        <Analytics />
      </body>
    </html>
  );
}