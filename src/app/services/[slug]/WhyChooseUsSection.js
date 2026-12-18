"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Code2,
  ShieldCheck,
  LifeBuoy,
  Briefcase,
  Layers,
  Cloud,
} from "lucide-react";
import { useSection } from "@/components/SiteDataProvider";

const ICONS = { Code2, ShieldCheck, LifeBuoy, Briefcase, Layers, Cloud };

export default function WhyChooseUsSection({ slug }) {
  const [active, setActive] = useState(0);

  const content = useSection("serviceWhy");
  const cards = slug === "digital-marketing" ? content.marketingCards : content.cards;

  const header = content.headers.find((h) => h.slug === slug) || {
    title: content.defaultTitle,
    description: content.defaultDescription,
  };

  return (
    <section className="py-20 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <div className="max-w-6xl mx-auto px-6">

        {/* HEADER */}
        <div className="grid md:grid-cols-[1fr_auto_1fr] gap-10 mb-14 items-start">
          <h2 className="text-3xl md:text-4xl font-bold leading-tight">
            {header.title}
          </h2>

          <div className="hidden md:block w-px h-full bg-gray-200 dark:bg-gray-800" />

          <p className="text-gray-600 dark:text-gray-400 max-w-md">
            {header.description}
          </p>
        </div>

        {/* CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cards.map((item, i) => {
            const Icon = ICONS[item.icon] || Code2;
            const isActive = i === active;

            return (
              <motion.div
                key={item.title}
                whileHover={{ y: -6 }}
                onMouseEnter={() => setActive(i)}
                className={
                  isActive
                    ? "p-[2px] rounded-2xl bg-gradient-to-b from-purple-500 via-purple-600 to-purple-500"
                    : "rounded-2xl"
                }
              >
                <div
                  className={`h-full rounded-2xl p-6 flex flex-col transition-all
                    ${
                      isActive
                        ? "bg-white dark:bg-gray-900 shadow-[0_20px_45px_rgba(124,58,237,0.35)]"
                        : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm"
                    }
                  `}
                >
                  <div className="w-12 h-12 mb-5 rounded-full flex items-center justify-center border border-purple-600 text-purple-600">
                    <Icon size={20} />
                  </div>

                  <h3 className="text-xl font-semibold mb-3">
                    {item.title}
                  </h3>

                  <p className="text-sm text-gray-600 dark:text-gray-300 flex-1">
                    {item.description}
                  </p>

                  {/* <Link
                    href="#"
                    className="group inline-flex items-center gap-2 mt-6 text-sm font-medium"
                  >
                    Read More
                    <span className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
                      <ArrowUpRight size={15} />
                    </span>
                  </Link> */}
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
