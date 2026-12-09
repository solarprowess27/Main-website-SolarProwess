"use client";

import { useState } from "react";

const FAQ_ITEMS = [
  {
    question: "What is the solar panel installation cost in India?",
    answer:
      "A residential solar system typically costs: 1 kW System: ₹45,000 – ₹70,000; 3 kW System: ₹1.5 – ₹2.2 Lakhs; 5 kW System: ₹2.5 – ₹4 Lakhs; 10 kW System: ₹5 – ₹8 Lakhs. Central and State Government subsidies can significantly reduce your net investment.",
  },
  {
    question: "How do solar panels work?",
    answer:
      "Solar panels convert sunlight into electricity using photovoltaic (PV) cells. When sunlight strikes the cells, it generates direct current (DC) electricity, which is then converted into usable alternating current (AC) electricity through a high-efficiency inverter.",
  },
  {
    question: "Can solar power work on cloudy days?",
    answer:
      "Yes. Solar panels continue generating electricity on overcast and rainy days by capturing diffused sunlight, although output may adjust to 10% to 50% depending on cloud thickness.",
  },
  {
    question: "Which solar panel is best for home use in India?",
    answer:
      "Monocrystalline and TOPCon bi-facial solar panels are considered the gold standard for homes because they offer the highest efficiency, outstanding low-light performance, and longer 25-30 year lifespans.",
  },
  {
    question: "How do solar net meters work?",
    answer:
      "A bidirectional net meter records the units of solar energy your property sends back to the grid vs what you consume. Unused credits rollover to offset your future billing cycles.",
  },
] as const;

export function FaqSection() {
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({});

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <section id="resources" className="w-full py-20 bg-surface-container-low">
      <div className="max-w-4xl mx-auto px-6 lg:px-12">
        <div className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 text-emerald-800 font-label-md text-label-md uppercase tracking-widest font-semibold">
            <span>Got Questions?</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4" id="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = Boolean(openIndices[idx]);
            const answerId = `answer-${idx}`;

            return (
              <div
                key={item.question}
                className="bg-surface-container-lowest rounded-2xl shadow-sm border border-emerald-100/50 overflow-hidden transition-all duration-300"
              >
                <button
                  className="faq-toggle w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-headline-sm text-headline-sm text-on-surface font-semibold hover:text-emerald-700 transition-colors"
                  type="button"
                  aria-controls={answerId}
                  aria-expanded={isOpen}
                  onClick={() => toggleItem(idx)}
                >
                  <span>{item.question}</span>
                  <svg
                    aria-hidden="true"
                    className="ui-icon text-emerald-600 transition-transform duration-300"
                    style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                    viewBox="0 0 24 24"
                  >
                    <use href="#sp-icon-expand_more" />
                  </svg>
                </button>
                <div
                  id={answerId}
                  className={`faq-content ${
                    isOpen ? "" : "hidden "
                  }px-6 pb-6 font-body-sm text-body-sm text-on-surface-variant leading-relaxed border-t border-emerald-50 pt-3`}
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
