import Calculator from "./Calculator";
import type { Metadata } from "next";
import Link from "next/link";
import {
  calculateTax,
  formatCurrencyFull,
  STATE_NAMES,
  TAX_METHODOLOGY_DATE,
} from "@/lib/tax-data";
import { IMPRESSION_SALARY_STATE_PAGES } from "@/lib/impression-pages";

export const metadata: Metadata = {
  title: "Take-Home Pay Calculator: Net Pay After Taxes",
  description:
    "Calculate your exact take-home pay after federal, state, and FICA taxes. All 50 states. 2026 tax brackets. Free, no sign-up.",
};

const faqItems = [
  {
    q: "What taxes are deducted from my paycheck?",
    a: "Four main taxes come out of every paycheck: federal income tax (based on your income bracket and filing status), Social Security tax (6.2% up to $184,500 in 2026), Medicare tax (1.45% on all wages, plus 0.9% over $200,000), and state income tax if your state has one. Nine states have no income tax: Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming.",
  },
  {
    q: "Why is my take-home pay different from what this calculator shows?",
    a: "This calculator uses the 2026 federal standard deduction, California 2026 progressive brackets, and labelled flat rates for other states. Your actual paycheck may differ based on: pre-tax deductions (401k, health insurance, HSA), additional W-4 withholding elections, local city or county taxes, and state-specific deductions. Use this as an estimate: your payroll department has the exact numbers.",
  },
  {
    q: "What is the difference between gross pay and net pay?",
    a: "Gross pay is your total salary before any deductions. Net pay (take-home pay) is what you actually receive after federal income tax, FICA taxes (Social Security and Medicare), and state income tax are withheld. For most Americans earning $50,000-$150,000, net pay is roughly 65-75% of gross pay depending on their state.",
  },
  {
    q: "How does filing status affect my take-home pay?",
    a: "Filing status determines your tax bracket thresholds and standard deduction. Married filing jointly gets a $32,200 standard deduction (2026) versus $16,100 for single filers, meaning married couples shelter more income from federal tax. Head of household gets a $24,150 deduction. For the same gross salary, a married filer will typically take home more than a single filer.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Take-Home Pay Calculator",
  url: "https://netpaytool.com",
  description:
    "Calculate your net pay after federal, state, and FICA taxes for all 50 states.",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function Home() {
  const ca120 = calculateTax(120000, "single", "CA");
  const tx100 = calculateTax(100000, "single", "TX");
  const ny80 = calculateTax(80000, "single", "NY");
  const ca120Married = calculateTax(120000, "married", "CA");
  const ca120Hoh = calculateTax(120000, "hoh", "CA");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* Nav */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{ background: "rgba(9,9,11,0.95)", borderColor: "var(--border)", backdropFilter: "blur(8px)" }}
      >
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-display font-bold text-lg tracking-tight flex items-center gap-2" style={{ color: "var(--text-primary)", textDecoration: "none" }}>
            <img src="/logo.png" alt="NetPayTool logo" style={{ height: "28px", width: "auto" }} />
            <span className="text-gradient-1">netpay</span>tool.com
          </Link>
          
            {/* Mobile: single CTA */}
            <a href="https://calcmoney.io" target="_blank" rel="noopener" className="sm:hidden text-xs px-3 py-1 rounded-full font-semibold" style={{ color: "var(--color-accent)", border: "1px solid var(--color-accent-dark)", textDecoration: "none" }}>More Tools →</a>
          <nav className="hidden sm:flex items-center gap-1 overflow-hidden">
            <a href="https://calcmoney.io" target="_blank" rel="noopener" className="text-xs px-2.5 py-1 rounded-full transition-[color,border-color] duration-150 ease-out" style={{ color: "var(--color-accent)", border: "1px solid var(--color-accent-dark)", textDecoration: "none" }}>CalcMoney.io</a>
            <a href="https://homebuycheck.com" target="_blank" rel="noopener" className="text-xs px-2.5 py-1 rounded-full transition-[color,border-color] duration-150 ease-out" style={{ color: "var(--color-ink-muted)", border: "1px solid var(--color-border)", textDecoration: "none" }}>Home Affordability</a>
            <a href="https://salaryfact.com" target="_blank" rel="noopener" className="text-xs px-2.5 py-1 rounded-full transition-[color,border-color] duration-150 ease-out" style={{ color: "var(--color-ink-muted)", border: "1px solid var(--color-border)", textDecoration: "none" }}>Salary Rank</a>
            <a href="https://networthrank.com" target="_blank" rel="noopener" className="text-xs px-2.5 py-1 rounded-full transition-[color,border-color] duration-150 ease-out" style={{ color: "var(--color-ink-muted)", border: "1px solid var(--color-border)", textDecoration: "none" }}>Net Worth Rank</a>
          </nav>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10 flex-1 w-full min-w-0">
        {/* Hero */}
        <div className="mb-8 text-center">
          <h1 className="font-display mb-4 leading-[1.1]" style={{ fontSize: "clamp(2rem, 8vw, 3.5rem)" }}>
            Take-Home Pay
            <br />
            <span className="text-gradient-1">Calculator</span>
          </h1>
          <p className="text-lg leading-relaxed max-w-lg mx-auto" style={{ color: "var(--text-muted)" }}>
            Enter your salary, filing status, and state. See net pay after federal tax, state tax, and FICA.
            A $120,000 salary in California takes home {formatCurrencyFull(ca120.netAnnual)} for a single filer
            after {formatCurrencyFull(ca120.federalTax)} federal tax, {formatCurrencyFull(ca120.stateTax)} California income tax,{" "}
            {formatCurrencyFull(ca120.sdiTax)} SDI, and {formatCurrencyFull(ca120.socialSecurity + ca120.medicare)} FICA.
          </p>
          <p className="text-sm leading-relaxed max-w-lg mx-auto mt-3" style={{ color: "var(--text-muted)" }}>
            On that same $120,000 California salary, married filing jointly takes home {formatCurrencyFull(ca120Married.netAnnual)} and head of household takes home {formatCurrencyFull(ca120Hoh.netAnnual)}.
            A $100,000 salary in Texas takes home {formatCurrencyFull(tx100.netAnnual)}.
            An $80,000 salary in New York takes home {formatCurrencyFull(ny80.netAnnual)}.
            Methodology and source date: {TAX_METHODOLOGY_DATE}.{" "}
            <Link href="/methodology" style={{ color: "#22C55E", textDecoration: "none" }}>
              Read the methodology
            </Link>
            .
          </p>
          <div
            className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-default)" }}
          >
            <span className="live-dot" />
            <span className="terminal-label" style={{ letterSpacing: "0.08em" }}>
              Free. No sign-up. Calculator inputs stay in the browser.
            </span>
          </div>
        </div>

        <Calculator />

        {/* Popular calculations */}
        <section className="mt-14">
          <h2 className="text-xl font-bold mb-4">Salary and state pages with search impressions</h2>
          <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            These 21 salary and state pages had page-level Search Console impressions from 5 Sep to 20 Dec 2026. Each page shows federal, state, and FICA lines plus single, married, and head of household take-home.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {IMPRESSION_SALARY_STATE_PAGES.map(({ salary, state }) => {
              const code = state.toUpperCase();
              const result = calculateTax(salary, "single", code);
              return (
                <Link
                  key={`${salary}-${state}`}
                  href={`/${salary}/${state}`}
                  className="aura-panel p-4 text-sm hover:opacity-80"
                  style={{ textDecoration: "none", color: "var(--text-primary)" }}
                >
                  {formatCurrencyFull(salary)} in {STATE_NAMES[code]}
                  <span className="block text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                    {formatCurrencyFull(result.netAnnual)} take-home, single
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-14">
          <h2 className="text-xl font-bold mb-6">Frequently asked questions</h2>
          <div className="space-y-4">
            {faqItems.map((item, i) => (
              <div key={i} className="aura-panel p-5">
                <h3 className="font-semibold mb-2" style={{ fontSize: 15 }}>{item.q}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-2xl mx-auto px-4 py-8 text-sm" style={{ color: "var(--text-muted)" }}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p>
              2026 IRS federal tax brackets.{" "}
              <Link href="/methodology" style={{ color: "#22C55E", textDecoration: "none" }}>
                Methodology &rarr;
              </Link>
            </p>
            <p>
              More tools at{" "}
              <a href="https://calcmoney.io/calculators/salary-to-hourly" target="_blank" rel="noopener noreferrer" style={{ color: "#22C55E", textDecoration: "none" }}>
                CalcMoney salary calculator
              </a>
            </p>
          </div>
          <p className="mt-3 text-xs">
            Not financial or tax advice. Results are estimates based on 2026 federal brackets, California progressive brackets, and labelled flat rates for other states. Source date {TAX_METHODOLOGY_DATE}. &copy; {new Date().getFullYear()} netpaytool.com
            {" · "}
            <Link href="/privacy" style={{ color: "#22C55E", textDecoration: "none" }}>Privacy</Link>
            {" · "}
            <a href="https://www.youtube.com/@CalcMoney" target="_blank" rel="noopener noreferrer" style={{ color: "#22C55E", textDecoration: "none" }}>YouTube</a>
          </p>
        </div>
      </footer>
    </>
  );
}
