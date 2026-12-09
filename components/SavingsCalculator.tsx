"use client";

import { useState } from "react";
import { useQuoteModal } from "@/components/QuoteModalContext";

export function SavingsCalculator() {
  const { openQuoteModal } = useQuoteModal();
  const [bill, setBill] = useState(5000);

  const kw = Math.max(1, Math.round(bill / 1000));
  const annual = Math.round(bill * 12 * 0.9);
  const lifetimeLakhs = ((annual * 25) / 100000).toFixed(1);
  const co2 = (kw * 1.2).toFixed(1);
  const pct = Math.min(95, Math.max(50, Math.round(75 + (bill / 50000) * 20)));

  return (
    <section
      className="w-full py-24 bg-gradient-to-b from-surface-container-low via-surface-container to-surface-container-low relative overflow-hidden"
      id="calculator-section"
    >
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-amber-400/20 blur-3xl pointer-events-none" />
      <div className="max-w-4xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/90 text-emerald-800 font-label-md text-label-md uppercase tracking-widest font-semibold border border-emerald-300/40">
            <svg
              aria-hidden="true"
              className="ui-icon text-[16px] text-emerald-700"
              viewBox="0 0 24 24"
            >
              <use href="#sp-icon-calculate" />
            </svg>
            <span>Instant Savings Estimator</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
            Calculate Your Solar Savings in Seconds
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            Adjust your average monthly electricity bill to estimate your ideal system
            size, long-term savings, and environmental impact.
          </p>
        </div>

        <div className="bg-surface-container-lowest text-on-surface rounded-3xl p-8 lg:p-12 shadow-2xl border border-emerald-100/80 space-y-8">
          <div className="space-y-5 bg-gradient-to-br from-surface-container-low to-surface p-6 lg:p-8 rounded-2xl border border-emerald-100/60">
            <div className="flex items-center justify-between">
              <label
                className="font-headline-sm text-headline-sm text-on-surface font-bold"
                htmlFor="bill-slider"
              >
                Monthly Electricity Bill
              </label>
              <span
                className="font-display-lg text-headline-lg md:text-display-lg text-emerald-700 font-bold tracking-tight"
                id="bill-display"
              >
                ₹{bill.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="relative py-2">
              <input
                className="w-full h-3 bg-emerald-100 rounded-lg appearance-none cursor-pointer accent-emerald-600 focus:outline-none"
                id="bill-slider"
                max={50000}
                min={1500}
                step={500}
                type="range"
                value={bill}
                onChange={(e) => setBill(parseInt(e.target.value, 10))}
              />
            </div>
            <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant font-medium">
              <span>₹1,500 / mo</span>
              <span>₹25,000 / mo</span>
              <span>₹50,000+ / mo</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-surface-container-low p-6 rounded-2xl text-center shadow-sm border border-emerald-100/40 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  className="ui-icon text-[22px]"
                  viewBox="0 0 24 24"
                >
                  <use href="#sp-icon-solar_power" />
                </svg>
              </div>
              <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                Recommended System
              </div>
              <div
                className="font-headline-lg text-headline-lg text-teal-900 font-bold mt-1"
                id="calc-kw"
              >
                {kw} kW
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-surface-container-low p-6 rounded-2xl text-center shadow-sm border border-emerald-200 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  className="ui-icon text-[22px]"
                  viewBox="0 0 24 24"
                >
                  <use href="#sp-icon-payments" />
                </svg>
              </div>
              <div className="font-label-sm text-label-sm text-emerald-900 uppercase tracking-wider font-semibold">
                Annual Savings
              </div>
              <div
                className="font-headline-lg text-headline-lg text-emerald-700 font-bold mt-1"
                id="calc-annual"
              >
                ₹{annual.toLocaleString("en-IN")}
              </div>
            </div>

            <div className="bg-surface-container-low p-6 rounded-2xl text-center shadow-sm border border-emerald-100/40 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <svg
                  aria-hidden="true"
                  className="ui-icon text-[22px]"
                  viewBox="0 0 24 24"
                >
                  <use href="#sp-icon-trending_up" />
                </svg>
              </div>
              <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">
                25-Yr Total Savings
              </div>
              <div
                className="font-headline-lg text-headline-lg text-amber-700 font-bold mt-1"
                id="calc-lifetime"
              >
                ₹{lifetimeLakhs}L
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-emerald-100">
            <div className="flex items-center gap-4">
              <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                <svg
                  className="w-14 h-14 text-emerald-600 rotate-[-90deg]"
                  viewBox="0 0 36 36"
                >
                  <path
                    className="text-surface-container-high"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    id="calc-ring"
                    stroke="currentColor"
                    strokeDasharray={`${pct}, 100`}
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <svg
                  aria-hidden="true"
                  className="ui-icon text-emerald-700 text-[20px] absolute inset-0 flex items-center justify-center"
                  viewBox="0 0 24 24"
                >
                  <use href="#sp-icon-bolt" />
                </svg>
              </div>
              <div>
                <div className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Up to 90% Electricity Bill Offset
                </div>
                <div className="font-body-sm text-body-sm text-on-surface-variant">
                  Plus{" "}
                  <span
                    className="font-label-lg text-emerald-700 font-bold"
                    id="calc-co2"
                  >
                    {co2} Tons
                  </span>{" "}
                  CO₂ emissions offset every year.
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-haspopup="dialog"
              aria-controls="quote-popup"
              data-open-quote=""
              onClick={(e) =>
                openQuoteModal({ bill: String(bill), opener: e.currentTarget })
              }
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-800 text-white font-label-lg text-label-lg shadow-lg hover:shadow-xl hover:shadow-emerald-600/30 transition-all inline-flex items-center gap-2 shrink-0 active:scale-95 group"
            >
              <span>Apply Savings Towards Quote</span>
              <svg
                aria-hidden="true"
                className="ui-icon text-[20px] group-hover:translate-x-1 transition-transform"
                viewBox="0 0 24 24"
              >
                <use href="#sp-icon-arrow_forward" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
