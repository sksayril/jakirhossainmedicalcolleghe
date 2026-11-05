'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Quote, ChevronRight, Award, ArrowUpRight, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';
import { LEADERSHIP } from '@/data/siteData';

export default function LeadershipSection() {
  const [activeLeaderKey, setActiveLeaderKey] = useState<string>('chairman');
  const activeLeader = LEADERSHIP[activeLeaderKey];

  const leaders = [
    { key: 'chairman', title: "Chairman's Message", subtitle: 'Mr. Jakir Hossain', role: 'Founder & Chairman (Shibham Trust)' },
    { key: 'president', title: "President's Message", subtitle: 'Dr. Dipak Kumar Das', role: 'President, JHMCRI' },
    { key: 'principal', title: "Principal's Message", subtitle: 'Prof. (Dr.) Nirjhar Bhattacharya', role: 'Dean & Principal (MBBS, MS)' },
    { key: 'superintendent', title: "Superintendent's Message", subtitle: 'Prof. (Dr.) Naresh S. Gurbani', role: 'Medical Superintendent (MBBS, MD)' }
  ];

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Section Heading */}
      <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider neu-badge text-teal-800 border border-white/80">
          <Award className="w-3.5 h-3.5 text-teal-600" />
          <span>Institutional Leadership & Governance</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Visionary Guidance & Messages
        </h2>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Learn from the founders, trust stewardship, and academic deans directing medical education and healthcare accessibility under PPP mode in West Bengal.
        </p>
      </div>

      {/* Leadership Card Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Navigation Tabs */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {leaders.map((leader) => {
            const isSelected = activeLeaderKey === leader.key;
            return (
              <button
                key={leader.key}
                onClick={() => setActiveLeaderKey(leader.key)}
                className={`p-4 rounded-2xl text-left transition-all duration-300 flex items-center justify-between cursor-pointer border ${
                  isSelected
                    ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-xl shadow-teal-800/25 border-teal-600 scale-[1.02]'
                    : 'glass-neu-card hover:bg-white/95 text-slate-700 border-white/80'
                }`}
              >
                <div>
                  <div className={`text-[11px] font-bold uppercase tracking-wider ${isSelected ? 'text-teal-200' : 'text-teal-600'}`}>
                    {leader.title}
                  </div>
                  <div className={`text-base font-bold mt-0.5 ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                    {leader.subtitle}
                  </div>
                  <div className={`text-xs ${isSelected ? 'text-teal-100' : 'text-slate-500'}`}>
                    {leader.role}
                  </div>
                </div>
                <ChevronRight
                  className={`w-5 h-5 transition-transform ${
                    isSelected ? 'text-teal-200 translate-x-1' : 'text-slate-400'
                  }`}
                />
              </button>
            );
          })}

          <div className="mt-2 p-5 rounded-3xl glass-neu-card border border-amber-200/70 bg-amber-50/80 text-xs text-amber-950 space-y-2.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span className="text-sm">Shibham Education & Social Welfare Trust</span>
            </div>
            <p className="leading-relaxed text-amber-900/90 text-xs">
              Established in 2023 with a noble mandate to provide world-class medical training and affordable multi-speciality tertiary care in Murshidabad under Public-Private Partnership (PPP) with the Department of Health & Family Welfare, Govt. of West Bengal.
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-1 font-bold text-teal-800 hover:text-teal-950 hover:underline pt-1 text-xs"
            >
              Read Full Institutional Overview <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Side: Active Leader Showcase Card */}
        <div className="lg:col-span-8">
          <div className="glass-neu-panel rounded-3xl p-6 sm:p-10 border border-white/95 relative overflow-hidden">
            {/* Background quote watermark */}
            <Quote className="absolute top-6 right-6 w-28 h-28 text-teal-600/10 pointer-events-none" />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Leader Photo */}
              <div className="md:col-span-5 flex flex-col items-center text-center">
                <div className="relative w-48 h-56 sm:w-56 sm:h-64 rounded-3xl overflow-hidden shadow-2xl neu-raised border-4 border-white/90 bg-gradient-to-b from-teal-50 to-slate-100">
                  <Image
                    src={activeLeader.image || 'https://jhmcri.com/wp-content/uploads/2025/11/1-1.png'}
                    alt={activeLeader.name}
                    fill
                    className="object-cover object-top"
                    sizes="(max-width: 640px) 192px, 224px"
                    priority
                  />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-4 tracking-tight">{activeLeader.name}</h3>
                <p className="text-xs font-bold text-teal-700">{activeLeader.role}</p>
                {activeLeader.qualifications && (
                  <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{activeLeader.qualifications}</p>
                )}
                {activeLeader.contact && (
                  <a
                    href={`tel:${activeLeader.contact.replace(/\s+/g, '')}`}
                    className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold hover:bg-amber-100 transition-colors"
                  >
                    <Phone className="w-3 h-3 text-amber-600" />
                    <span>Mob: {activeLeader.contact}</span>
                  </a>
                )}
              </div>

              {/* Leader Message Body */}
              <div className="md:col-span-7 space-y-4">
                <div className="p-4 rounded-2xl neu-inset text-teal-900 text-xs sm:text-sm font-semibold italic leading-relaxed border border-teal-100/50">
                  &ldquo;{activeLeader.quote}&rdquo;
                </div>

                <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed max-h-64 overflow-y-auto pr-2 no-scrollbar">
                  {activeLeader.fullMessage.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60">
                  <span className="text-[11px] font-semibold text-slate-400">Jakir Hossain Medical College & Research Institute</span>
                  <Link
                    href={`/about/${activeLeaderKey}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold neu-button text-teal-800 hover:text-teal-950"
                  >
                    <span>Full Message & Profile</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
