import { FaqSection } from "@/components/FaqSection";
import { LeadEnquiryForm } from "@/components/LeadEnquiryForm";
import { OpenQuoteButton } from "@/components/OpenQuoteButton";
import { QuoteModalProvider } from "@/components/QuoteModalContext";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { SiteHeader } from "@/components/SiteHeader";

export default function HomePage() {
  return (
    <QuoteModalProvider>
      <SiteHeader />

      <main id="home" className="w-full pt-20 bg-surface">
        <div className="flex flex-col w-full">
          {/* 1. Hero Section */}
          <section
            id="solar-hero"
            className="relative w-full overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28"
          >
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-400/25 blur-3xl pointer-events-none animate-pulse-glow" />
            <div
              className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full bg-amber-400/20 blur-3xl pointer-events-none animate-pulse-glow"
              style={{ animationDelay: "2s" }}
            />
            <div
              className="absolute bottom-0 -left-24 w-96 h-96 rounded-full bg-teal-400/30 blur-3xl pointer-events-none animate-pulse-glow"
              style={{ animationDelay: "4s" }}
            />

            <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
              <div className="hero-layout grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                {/* Left Copy */}
                <div className="hero-copy lg:col-span-7 space-y-8">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-100/90 via-teal-100/80 to-amber-100/80 border border-emerald-300/40 text-teal-900 shadow-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-amber-500 animate-ping" />
                    <span className="font-label-md text-label-md uppercase tracking-wider font-semibold bg-gradient-to-r from-teal-900 via-emerald-800 to-amber-800 bg-clip-text text-transparent">
                      Switch To Solar • Pan-India
                    </span>
                  </div>

                  <h1 className="font-display-lg text-display-lg text-on-surface leading-tight">
                    Trusted Solar Panel Company in India for{" "}
                    <span className="bg-gradient-to-r from-teal-900 via-emerald-700 to-emerald-600 bg-clip-text text-transparent">
                      Residential &amp; Commercial
                    </span>{" "}
                    Projects
                  </h1>

                  <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
                    Reduce electricity bills and switch to clean renewable energy with
                    MNRE-compliant rooftop solar solutions engineered for maximum
                    savings, solar subsidies, and 25-year reliability.
                  </p>

                  <div className="hero-actions flex flex-wrap items-center gap-4 pt-2">
                    <OpenQuoteButton className="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-800 text-white font-label-lg text-label-lg shadow-lg hover:shadow-xl hover:shadow-emerald-600/30 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 inline-flex items-center gap-2">
                      <span style={{ fontWeight: 800 }}>Get A Free Quote</span>
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-[20px] group-hover:translate-x-1 transition-transform"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-arrow_forward" />
                      </svg>
                    </OpenQuoteButton>

                    <a
                      className="group px-7 py-4 rounded-xl bg-surface-container-lowest text-primary border border-emerald-200/60 hover:border-emerald-400 hover:bg-emerald-50/50 font-label-lg text-label-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-300 inline-flex items-center gap-2.5"
                      href="#calculator-section"
                    >
                      <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:bg-amber-100 group-hover:text-amber-800 transition-colors">
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[20px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-calculate" />
                        </svg>
                      </span>
                      <span style={{ fontWeight: 800 }}>Calculate Savings</span>
                    </a>
                  </div>

                  {/* Trust Badges */}
                  <div className="hero-trust grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
                    <div className="flex items-center gap-2.5 bg-surface-container-lowest/90 backdrop-blur-md px-3.5 py-3 rounded-xl shadow-sm border border-emerald-100/70 hover:shadow-md hover:-translate-y-0.5 transition-all">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-emerald-600 text-[22px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-verified" />
                      </svg>
                      <span
                        className="font-label-md text-label-md text-on-surface font-bold"
                        style={{ fontWeight: 700 }}
                      >
                        MNRE-Compliant
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-surface-container-lowest/90 backdrop-blur-md px-3.5 py-3 rounded-xl shadow-sm border border-emerald-100/70 hover:shadow-md hover:-translate-y-0.5 transition-all">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-amber-500 text-[22px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-solar_power" />
                      </svg>
                      <span
                        className="font-label-md text-label-md text-on-surface font-bold"
                        style={{ fontWeight: 700 }}
                      >
                        High-Quality Tech
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-surface-container-lowest/90 backdrop-blur-md px-3.5 py-3 rounded-xl shadow-sm border border-emerald-100/70 hover:shadow-md hover:-translate-y-0.5 transition-all">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-teal-700 text-[22px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-engineering" />
                      </svg>
                      <span
                        className="font-label-md text-label-md text-on-surface font-bold"
                        style={{ fontWeight: 700 }}
                      >
                        Expert Team
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-surface-container-lowest/90 backdrop-blur-md px-3.5 py-3 rounded-xl shadow-sm border border-emerald-100/70 hover:shadow-md hover:-translate-y-0.5 transition-all">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-emerald-600 text-[22px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-support_agent" />
                      </svg>
                      <span
                        className="font-label-md text-label-md text-on-surface font-bold"
                        style={{ fontWeight: 700 }}
                      >
                        End-to-End Support
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Visual Showcase */}
                <div className="hero-visual lg:col-span-5 relative">
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-emerald-900/10 bg-primary group">
                    <img
                      className="w-full h-[480px] object-cover opacity-95 group-hover:scale-105 transition-transform duration-700"
                      alt="Sunrise over a home with rooftop solar panels"
                      src="/images/hero-solar.webp"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-teal-900/20 to-transparent" />
                    {/* Floating Glassmorphic Metric Card */}
                    <div className="absolute bottom-6 left-6 right-6 bg-surface-container-lowest/95 backdrop-blur-xl rounded-2xl p-5 shadow-2xl border border-white/60 flex items-center justify-between gap-4 animate-float">
                      <div className="flex items-center gap-3.5">
                        <div className="w-13 h-13 p-3 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
                          <svg
                            aria-hidden="true"
                            className="ui-icon text-[26px]"
                            viewBox="0 0 24 24"
                          >
                            <use href="#sp-icon-bolt" />
                          </svg>
                        </div>
                        <div>
                          <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                            Avg. Bill Reduction
                          </div>
                          <div className="font-headline-md text-headline-md text-emerald-800 font-bold">
                            Up to 90%
                          </div>
                        </div>
                      </div>
                      <div className="text-right border-l border-emerald-100 pl-4">
                        <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                          Warranty
                        </div>
                        <div className="font-headline-sm text-headline-sm text-amber-600 font-bold flex items-center justify-end gap-1">
                          <span>25 Years</span>
                          <svg
                            aria-hidden="true"
                            className="ui-icon text-[18px]"
                            viewBox="0 0 24 24"
                          >
                            <use href="#sp-icon-verified" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. 4-Column Value Proposition Strip */}
          <section className="w-full py-12 bg-gradient-to-b from-surface-container-low to-surface">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-300 border border-emerald-100/50">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-200/60 text-emerald-800 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-emerald-500 group-hover:to-teal-600 group-hover:text-white transition-all duration-300 shadow-sm">
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[28px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-savings" />
                    </svg>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold group-hover:text-emerald-800 transition-colors">
                    Cost Savings
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    Reduce electricity bills with smart solar solutions engineered for
                    high output.
                  </p>
                </div>

                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-300 border border-emerald-100/50">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-100 to-teal-200/60 text-teal-800 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-teal-600 group-hover:to-emerald-700 group-hover:text-white transition-all duration-300 shadow-sm">
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[28px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-support_agent" />
                    </svg>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold group-hover:text-teal-800 transition-colors">
                    Expert Support
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    Professional guidance from initial feasibility and planning to
                    turnkey installation.
                  </p>
                </div>

                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-300 border border-emerald-100/50">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-lime-100 to-emerald-200/60 text-emerald-900 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-lime-500 group-hover:to-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm">
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[28px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-eco" />
                    </svg>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold group-hover:text-emerald-800 transition-colors">
                    Green Energy
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    Zero-emission clean renewable power contributing directly to a
                    sustainable India.
                  </p>
                </div>

                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-xl hover:shadow-amber-500/10 hover:-translate-y-2 transition-all duration-300 border border-emerald-100/50">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200/60 text-amber-900 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-amber-500 group-hover:to-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm">
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[28px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-workspace_premium" />
                    </svg>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 font-bold group-hover:text-amber-800 transition-colors">
                    Trusted Service
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    Tier-1 certified modules with guaranteed performance &amp; customer
                    satisfaction.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Split Feature Section */}
          <section id="about" className="w-full py-24">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-6 relative">
                  <div className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-emerald-950/10 group">
                    <img
                      className="w-full h-[460px] object-cover group-hover:scale-105 transition-transform duration-700"
                      alt="Technician inspecting a rooftop solar installation"
                      src="/images/about-inspection.webp"
                    />
                  </div>
                  <div className="hidden sm:flex items-center gap-4 bg-gradient-to-r from-teal-900 to-emerald-900 text-white rounded-2xl p-5 shadow-2xl border border-emerald-400/30 absolute -bottom-6 -right-6 max-w-xs animate-float">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-teal-950 flex items-center justify-center shrink-0 font-bold shadow-md">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-[28px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-verified_user" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-headline-sm text-headline-sm font-bold text-white">
                        Pan-India Reach
                      </div>
                      <div className="font-body-sm text-body-sm text-emerald-200">
                        Residential, Commercial &amp; Industrial
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-6 lg:pl-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 text-emerald-800 font-label-md text-label-md uppercase tracking-widest font-semibold">
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[16px] text-emerald-600"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-verified" />
                    </svg>
                    <span>Why Solar Prowess</span>
                  </div>

                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold leading-tight">
                    Your Electricity Bill Shouldn’t Decide Your Future
                  </h2>

                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Solar Prowess is a leading Solar Panel Company in India providing
                    complete rooftop solar solutions for residential, commercial,
                    industrial, and agricultural projects. Reduce electricity bills and
                    switch to clean renewable energy with expert installation across
                    India.
                  </p>

                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    Whether you’re a homeowner looking to lower monthly expenses or a
                    business aiming to improve operational efficiency, Solar Prowess
                    helps you make the transition smoothly with MNRE subsidies and
                    Tier-1 hardware.
                  </p>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-emerald-100/60 hover:shadow-md transition-shadow">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[20px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-check_circle" />
                        </svg>
                      </div>
                      <span className="font-label-lg text-label-lg text-on-surface font-medium">
                        MNRE-Compliant Solutions
                      </span>
                    </li>

                    <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-emerald-100/60 hover:shadow-md transition-shadow">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[20px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-check_circle" />
                        </svg>
                      </div>
                      <span className="font-label-lg text-label-lg text-on-surface font-medium">
                        High-Quality Solar Tech
                      </span>
                    </li>

                    <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-emerald-100/60 hover:shadow-md transition-shadow">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[20px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-check_circle" />
                        </svg>
                      </div>
                      <span className="font-label-lg text-label-lg text-on-surface font-medium">
                        Expert Installation Team
                      </span>
                    </li>

                    <li className="flex items-center gap-3 bg-surface-container-lowest p-4 rounded-xl shadow-sm border border-emerald-100/60 hover:shadow-md transition-shadow">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[20px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-check_circle" />
                        </svg>
                      </div>
                      <span className="font-label-lg text-label-lg text-on-surface font-medium">
                        End-to-End Support
                      </span>
                    </li>
                  </ul>

                  <div className="pt-4">
                    <OpenQuoteButton className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-800 text-white font-label-lg text-label-lg shadow-md hover:shadow-xl hover:shadow-emerald-600/30 transition-all inline-flex items-center gap-2 group active:scale-95">
                      <span>Get Free Quote</span>
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-[20px] group-hover:translate-x-1 transition-transform"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-arrow_forward" />
                      </svg>
                    </OpenQuoteButton>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Solar Solutions Built Around Your Needs */}
          <section className="w-full py-20 bg-surface-container-low" id="solutions-section">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="max-w-3xl mb-14 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 text-emerald-800 font-label-md text-label-md uppercase tracking-widest font-semibold">
                  <span>Our Solutions</span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Solar Solutions Built Around Your Needs
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Solar Prowess combines advanced technology, experienced professionals,
                  and high-quality components to deliver reliable and efficient solar
                  energy solutions with transparency, timely delivery, and long-term
                  performance.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/15 hover:-translate-y-2.5 transition-all duration-300 flex flex-col justify-between border border-emerald-100/50">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-800 flex items-center justify-center mb-6 group-hover:bg-gradient-to-r group-hover:from-emerald-500 group-hover:to-teal-600 group-hover:text-white transition-all duration-300 shadow-sm">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-[28px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-home" />
                      </svg>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 font-bold group-hover:text-emerald-700 transition-colors">
                      Residential Solar
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      Turn your rooftop into a source of savings. Enjoy lower electricity
                      bills and energy independence with systems designed specifically
                      for your home’s requirements.
                    </p>
                  </div>
                  <a
                    className="mt-6 inline-flex items-center gap-1.5 font-label-lg text-label-lg text-emerald-700 group-hover:text-emerald-900 group-hover:translate-x-1 transition-all"
                    href="#quote-section"
                  >
                    <span>Explore Residential</span>
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[18px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-arrow_forward" />
                    </svg>
                  </a>
                </div>

                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-2xl hover:shadow-teal-500/15 hover:-translate-y-2.5 transition-all duration-300 flex flex-col justify-between border border-emerald-100/50">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-100 to-teal-200 text-teal-800 flex items-center justify-center mb-6 group-hover:bg-gradient-to-r group-hover:from-teal-600 group-hover:to-emerald-700 group-hover:text-white transition-all duration-300 shadow-sm">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-[28px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-business" />
                      </svg>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 font-bold group-hover:text-teal-700 transition-colors">
                      Commercial Solar
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      Reduce operational costs and boost profitability with scalable
                      solar solutions tailored for offices, hotels, schools, retail, and
                      commercial businesses.
                    </p>
                  </div>
                  <a
                    className="mt-6 inline-flex items-center gap-1.5 font-label-lg text-label-lg text-emerald-700 group-hover:text-emerald-900 group-hover:translate-x-1 transition-all"
                    href="#quote-section"
                  >
                    <span>Explore Commercial</span>
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[18px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-arrow_forward" />
                    </svg>
                  </a>
                </div>

                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-2xl hover:shadow-amber-500/15 hover:-translate-y-2.5 transition-all duration-300 flex flex-col justify-between border border-emerald-100/50">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-800 flex items-center justify-center mb-6 group-hover:bg-gradient-to-r group-hover:from-amber-500 group-hover:to-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-[28px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-factory" />
                      </svg>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 font-bold group-hover:text-amber-700 transition-colors">
                      Industrial Solar Solutions
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      Power large-scale operations with high-performance solar systems
                      engineered for maximum efficiency and long-term returns across
                      industrial facilities safely.
                    </p>
                  </div>
                  <a
                    className="mt-6 inline-flex items-center gap-1.5 font-label-lg text-label-lg text-emerald-700 group-hover:text-emerald-900 group-hover:translate-x-1 transition-all"
                    href="#quote-section"
                  >
                    <span>Explore Industrial</span>
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[18px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-arrow_forward" />
                    </svg>
                  </a>
                </div>

                <div className="group bg-surface-container-lowest rounded-2xl p-7 shadow-sm hover:shadow-2xl hover:shadow-emerald-500/15 hover:-translate-y-2.5 transition-all duration-300 flex flex-col justify-between border border-emerald-100/50">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-lime-100 to-lime-200 text-emerald-900 flex items-center justify-center mb-6 group-hover:bg-gradient-to-r group-hover:from-lime-500 group-hover:to-emerald-600 group-hover:text-white transition-all duration-300 shadow-sm">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-[28px]"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-agriculture" />
                      </svg>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3 font-bold group-hover:text-emerald-700 transition-colors">
                      Agricultural Solar
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      Empower farms with efficient solar solutions for irrigation, solar
                      water pumping, and daily operations while reducing energy costs
                      and grid dependence.
                    </p>
                  </div>
                  <a
                    className="mt-6 inline-flex items-center gap-1.5 font-label-lg text-label-lg text-emerald-700 group-hover:text-emerald-900 group-hover:translate-x-1 transition-all"
                    href="#quote-section"
                  >
                    <span>Explore Agricultural</span>
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[18px]"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-arrow_forward" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 5. Our Solar Installation Process (5-Step Timeline) */}
          <section className="w-full py-24">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 text-emerald-800 font-label-md text-label-md uppercase tracking-widest font-semibold">
                  <span>How It Works</span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                  Our Solar Installation Process
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  A streamlined 5-step journey from your first consultation to clean,
                  cost-saving energy generation.
                </p>
              </div>

              <div className="relative">
                {/* Connecting Line (Desktop) */}
                <div className="hidden lg:block absolute top-10 left-12 right-12 h-1 bg-gradient-to-r from-emerald-300 via-teal-400 to-amber-300 rounded-full z-0" />

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 relative z-10">
                  <div className="flex flex-col items-center text-center space-y-4 group">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-900 to-emerald-800 text-white flex items-center justify-center shadow-lg font-headline-md text-headline-md font-bold ring-4 ring-white group-hover:scale-110 group-hover:ring-emerald-200 transition-all duration-300">
                      01
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Free Consultation
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Our experts understand your electricity usage, property type, and
                      energy goals.
                    </p>
                  </div>

                  <div className="flex flex-col items-center text-center space-y-4 group">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-900 to-emerald-800 text-white flex items-center justify-center shadow-lg font-headline-md text-headline-md font-bold ring-4 ring-white group-hover:scale-110 group-hover:ring-emerald-200 transition-all duration-300">
                      02
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Site Survey
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      We inspect your location, roof condition, and sunlight exposure to
                      recommend the ideal solar system.
                    </p>
                  </div>

                  <div className="flex flex-col items-center text-center space-y-4 group">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-900 to-emerald-800 text-white flex items-center justify-center shadow-lg font-headline-md text-headline-md font-bold ring-4 ring-white group-hover:scale-110 group-hover:ring-emerald-200 transition-all duration-300">
                      03
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      System Design
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Our engineers design a customized solar solution based on your
                      exact energy requirements.
                    </p>
                  </div>

                  <div className="flex flex-col items-center text-center space-y-4 group">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-900 to-emerald-800 text-white flex items-center justify-center shadow-lg font-headline-md text-headline-md font-bold ring-4 ring-white group-hover:scale-110 group-hover:ring-emerald-200 transition-all duration-300">
                      04
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Professional Installation
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Certified technicians install the system following strict industry
                      safety and quality standards.
                    </p>
                  </div>

                  <div className="flex flex-col items-center text-center space-y-4 group">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 via-teal-600 to-amber-500 text-white flex items-center justify-center shadow-lg font-headline-md text-headline-md font-bold ring-4 ring-white group-hover:scale-110 group-hover:ring-amber-200 transition-all duration-300">
                      05
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Ongoing Support
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Our team provides maintenance, monitoring, and technical
                      assistance whenever needed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. Dedicated Interactive Solar Savings Calculator */}
          <SavingsCalculator />

          {/* 7. Dedicated Get A Free Quote Section with Full Form */}
          <section
            className="w-full py-24 bg-gradient-to-br from-teal-950 via-teal-900 to-emerald-950 text-white relative overflow-hidden"
            id="quote-section"
          >
            <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-amber-500/10 via-emerald-500/10 to-transparent blur-3xl pointer-events-none animate-spin-slow" />
            <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-teal-500/15 via-emerald-400/10 to-transparent blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-400/20 text-emerald-300 font-label-md text-label-md uppercase tracking-widest font-semibold border border-emerald-400/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Ready to Make the Switch?</span>
                  </div>
                  <h2 className="font-headline-lg text-headline-lg text-white font-bold leading-tight">
                    Get A Custom Quote For Your Rooftop Solar Project
                  </h2>
                  <p className="font-body-md text-body-md text-emerald-100/90 leading-relaxed">
                    Fill out your details and our certified solar engineers will design
                    a customized proposal tailored to your property, energy demands, and
                    government subsidy eligibility.
                  </p>
                  <div className="space-y-4 pt-2">
                    <div className="flex items-start gap-3.5 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-emerald-400 text-[24px] shrink-0 mt-0.5"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-check_circle" />
                      </svg>
                      <div>
                        <div className="font-label-lg text-label-lg text-white font-semibold">
                          Free Site Assessment &amp; Feasibility
                        </div>
                        <div className="font-body-sm text-body-sm text-emerald-200/80">
                          Detailed shadow analysis and roof structural inspection.
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-amber-400 text-[24px] shrink-0 mt-0.5"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-check_circle" />
                      </svg>
                      <div>
                        <div className="font-label-lg text-label-lg text-white font-semibold">
                          MNRE Subsidy Guidance
                        </div>
                        <div className="font-body-sm text-body-sm text-emerald-200/80">
                          End-to-end documentation assistance to claim national solar
                          subsidies.
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <svg
                        aria-hidden="true"
                        className="ui-icon text-emerald-400 text-[24px] shrink-0 mt-0.5"
                        viewBox="0 0 24 24"
                      >
                        <use href="#sp-icon-check_circle" />
                      </svg>
                      <div>
                        <div className="font-label-lg text-label-lg text-white font-semibold">
                          Tier-1 High-Efficiency Modules
                        </div>
                        <div className="font-body-sm text-body-sm text-emerald-200/80">
                          25-year performance warranty with guaranteed long-term
                          generation.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-surface-container-lowest text-on-surface rounded-3xl p-8 lg:p-10 shadow-2xl space-y-6 border border-white/20">
                  <div className="space-y-2">
                    <h3 className="font-headline-md text-headline-md text-teal-950 font-bold">
                      Request Your Free Solar Quote
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Connect with our certified technical engineers within 24 hours.
                    </p>
                  </div>
                  <LeadEnquiryForm />
                </div>
              </div>
            </div>
          </section>

          {/* 8. Client Testimonials & Latest Solar Insights */}
          <section className="w-full py-24">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-20">
              {/* Testimonials */}
              <div>
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 text-emerald-800 font-label-md text-label-md uppercase tracking-widest font-semibold">
                      <span>Client Testimonials</span>
                    </div>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2 font-bold">
                      What Our Clients Say
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 space-y-5 border border-emerald-100/50">
                    <div className="flex items-center gap-1 text-amber-500">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <svg
                          key={star}
                          aria-hidden="true"
                          className="ui-icon text-[22px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-star" />
                        </svg>
                      ))}
                    </div>
                    <p className="font-body-lg text-body-lg text-on-surface italic leading-relaxed">
                      “From consultation to installation, the entire process was
                      seamless. The team explained everything clearly, secured our
                      subsidy, and delivered exactly what they promised.”
                    </p>
                    <div className="flex items-center gap-3.5 pt-2">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-800 to-emerald-700 text-white flex items-center justify-center font-headline-sm text-headline-sm font-bold shadow-sm">
                        JA
                      </div>
                      <div>
                        <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
                          Jane Anderson
                        </div>
                        <div className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                          Residential Customer • Mumbai
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 space-y-5 border border-emerald-100/50">
                    <div className="flex items-center gap-1 text-amber-500">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <svg
                          key={star}
                          aria-hidden="true"
                          className="ui-icon text-[22px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-star" />
                        </svg>
                      ))}
                    </div>
                    <p className="font-body-lg text-body-lg text-on-surface italic leading-relaxed">
                      “Solar Prowess helped us reduce our factory electricity expenses
                      significantly while ensuring zero disruption to our commercial
                      manufacturing operations.”
                    </p>
                    <div className="flex items-center gap-3.5 pt-2">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-teal-800 text-white flex items-center justify-center font-headline-sm text-headline-sm font-bold shadow-sm">
                        JH
                      </div>
                      <div>
                        <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
                          James Head
                        </div>
                        <div className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                          Commercial Client • Pune
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Latest Solar Insights */}
              <div>
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 text-emerald-800 font-label-md text-label-md uppercase tracking-widest font-semibold">
                      <span>Solar Prowess Blog</span>
                    </div>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2 font-bold">
                      Latest Solar Insights &amp; Industry Updates
                    </h2>
                  </div>
                  <a
                    className="font-label-lg text-label-lg text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1.5 transition-colors group"
                    data-path="resources"
                    href="#resources"
                  >
                    <span>View More Articles</span>
                    <svg
                      aria-hidden="true"
                      className="ui-icon text-[18px] group-hover:translate-x-1 transition-transform"
                      viewBox="0 0 24 24"
                    >
                      <use href="#sp-icon-arrow_forward" />
                    </svg>
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <article className="group bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col border border-emerald-100/40">
                    <div className="overflow-hidden h-48">
                      <img
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                        alt="Aerial view of a modern Indian residential apartment housing society rooftop equipped with neat rows of solar panels, bright morning sunlight, clean urban greenery surrounding the building, editorial photography."
                        src="/images/blog-1.jpg"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-emerald-700 transition-colors font-bold leading-snug">
                        Rooftop Solar for Housing Societies: How to Divide Solar Benefits
                        and Savings
                      </h3>
                      <a
                        className="font-label-lg text-label-lg text-emerald-700 inline-flex items-center gap-1 font-semibold group-hover:gap-2 transition-all"
                        data-path="resources"
                        href="#resources"
                      >
                        <span>Read More</span>
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[18px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-arrow_forward" />
                        </svg>
                      </a>
                    </div>
                  </article>

                  <article className="group bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col border border-emerald-100/40">
                    <div className="overflow-hidden h-48">
                      <img
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                        alt="Technician using a soft water-fed brush to clean gleaming rooftop solar panels in Mumbai, sparkling water droplets, bright blue sky and coastal city skyline softly blurred in background, crisp daylight photography."
                        src="/images/blog-2.jpg"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-emerald-700 transition-colors font-bold leading-snug">
                        Solar Panel Cleaning in Mumbai: How Often Should You Clean Your
                        Panels?
                      </h3>
                      <a
                        className="font-label-lg text-label-lg text-emerald-700 inline-flex items-center gap-1 font-semibold group-hover:gap-2 transition-all"
                        data-path="resources"
                        href="#resources"
                      >
                        <span>Read More</span>
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[18px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-arrow_forward" />
                        </svg>
                      </a>
                    </div>
                  </article>

                  <article className="group bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col border border-emerald-100/40">
                    <div className="overflow-hidden h-48">
                      <img
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                        alt="Sleek modern wall-mounted lithium solar battery storage unit and inverter inside a clean minimalist utility room, subtle green LED status indicator glowing, soft architectural lighting."
                        src="/images/blog-3.jpg"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-emerald-700 transition-colors font-bold leading-snug">
                        Solar Battery Storage in India 2026: Is It Worth Adding to Your
                        Solar System?
                      </h3>
                      <a
                        className="font-label-lg text-label-lg text-emerald-700 inline-flex items-center gap-1 font-semibold group-hover:gap-2 transition-all"
                        data-path="resources"
                        href="#resources"
                      >
                        <span>Read More</span>
                        <svg
                          aria-hidden="true"
                          className="ui-icon text-[18px]"
                          viewBox="0 0 24 24"
                        >
                          <use href="#sp-icon-arrow_forward" />
                        </svg>
                      </a>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          </section>

          {/* 9. FAQ Accordion Section */}
          <FaqSection />
        </div>
      </main>

      <footer className="w-full bg-gradient-to-b from-teal-950 to-[#022c2a] text-white pt-16 pb-10 border-t border-emerald-900/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12">
            <div className="space-y-4">
              <a className="inline-block group" data-path="home" href="#home">
                <img
                  alt="Solar Prowess - Switch To Solar"
                  className="h-12 w-auto object-contain rounded-md shadow-md transition-transform duration-300 group-hover:scale-105"
                  src="/images/logo.webp"
                />
              </a>
              <p className="font-body-sm text-body-sm text-emerald-100/75 leading-relaxed">
                Empowering homes and businesses across India with reliable,
                high-efficiency solar energy solutions for a cleaner, sustainable
                future.
              </p>
            </div>

            <div>
              <h3 className="font-label-lg text-label-lg text-white uppercase tracking-wider mb-4 font-bold">
                Quick Links
              </h3>
              <ul className="space-y-2.5 font-body-sm text-body-sm">
                <li>
                  <a
                    className="text-emerald-100/80 hover:text-emerald-300 transition-colors"
                    data-path="home"
                    href="#home"
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a
                    className="text-emerald-100/80 hover:text-emerald-300 transition-colors"
                    data-path="about"
                    href="#about"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    className="text-emerald-100/80 hover:text-emerald-300 transition-colors"
                    data-path="services"
                    href="#solutions-section"
                  >
                    Solar Services
                  </a>
                </li>
                <li>
                  <a
                    className="text-emerald-100/80 hover:text-emerald-300 transition-colors"
                    data-path="resources"
                    href="#resources"
                  >
                    Resources &amp; Savings
                  </a>
                </li>
                <li>
                  <a
                    className="text-emerald-100/80 hover:text-emerald-300 transition-colors"
                    data-path="contact"
                    href="#quote-section"
                  >
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-label-lg text-label-lg text-white uppercase tracking-wider mb-3 font-bold">
                Contact
              </h3>
              <a href="#quote-section" className="text-emerald-100 hover:text-white">
                Project enquiries
              </a>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-body-sm text-body-sm text-emerald-200/60 border-t border-emerald-900/40">
            <p>© 2025 Solar Prowess. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </QuoteModalProvider>
  );
}
