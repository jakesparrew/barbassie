// app/[locale]/layout.tsx
import type { Metadata } from "next"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"
import localFont from "next/font/local"
import Script from "next/script"
import { isLocale, locales } from "@/lib/i18n"
import { SchemaOrg } from "@/components/SchemaOrg"
import "../globals.css"

const lioney = localFont({
  src: "../../public/fonts/Lioney-Regular.woff2",
  display: "swap",
  variable: "--font-lioney",
})
const marsha = localFont({
  src: "../../public/fonts/VTCMarsha-Bold.woff2",
  display: "swap",
  variable: "--font-marsha",
})
const gothic = localFont({
  src: "../../public/fonts/CenturyGothic.woff2",
  display: "swap",
  variable: "--font-gothic",
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "hero" })
  const taglineLine2 = `${t("taglineLine2Prefix")} ${t("taglineLine2Joiner")} ${t("taglineLine2Suffix")}`
  const description = `${t("taglineLine1")} · ${taglineLine2}`
  return {
    metadataBase: new URL("https://barbassie.be"),
    title: { default: "Bar Bassie · Wintercircus Ghent", template: "%s · Bar Bassie" },
    description,
    openGraph: {
      title: "Bar Bassie · Wintercircus Ghent",
      description,
      url: "/",
      siteName: "Bar Bassie",
      images: ["/og/cover.jpg"],
      type: "website",
      locale,
    },
    twitter: { card: "summary_large_image" },
    alternates: {
      canonical: locale === "en" ? "/" : `/${locale}`,
      languages: {
        en: "/",
        nl: "/nl",
        fr: "/fr",
      },
    },
  }
}

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const messages = await getMessages()

  return (
    <html lang={locale} className={`${lioney.variable} ${marsha.variable} ${gothic.variable}`}>
      <body>
        <SchemaOrg />
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
        {/* superhoreca.app site widget */}
        <Script
          src="https://superhoreca.app/embed/site.v1.js"
          data-o="cmvmkuqz3000030546qz4l34u.CgOcjo9e8kzPoo6d"
          strategy="afterInteractive"
        />
        {/* Newsletter embed. Deliberately no data-auto-form: it would mount a
            form next to the injected <script> rather than where we want one.
            Footer and pop-up call mount()/open() themselves instead. The embed
            picks its copy language from <html lang>. */}
        <Script
          src="https://superhoreca.app/embed/bar-bassie/newsletter"
          data-theme="dark"
          data-color="#E036B7"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
