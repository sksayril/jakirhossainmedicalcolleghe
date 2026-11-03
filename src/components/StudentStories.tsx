'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Quote, Sparkles, Star, ChevronLeft, ChevronRight, Award, GraduationCap, ShieldCheck, Users, BookOpen, HeartPulse, CheckCircle2 } from 'lucide-react';
import { STUDENT_BATCHES, STUDENT_WELFARE_COMMITTEES } from '@/data/siteData';

export default function StudentStories() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'stories' | 'batches' | 'welfare'>('stories');

  const studentGallery = [
    {
      title: "Bedside Clinical Training & Ward Rounds",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.47-2-225x300.jpeg",
      tag: "Clinical Postings"
    },
    {
      title: "White Coat Ceremony & Hippocratic Oath",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.47-225x300.jpeg",
      tag: "Induction"
    },
    {
      title: "Dissection Hall Hands-on Anatomy",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.46-2-300x243.jpeg",
      tag: "Pre-Clinical Lab"
    },
    {
      title: "MBBS Batch Interactive Case Study Session",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.47-1-300x203.jpeg",
      tag: "Lecture Theatre"
    },
    {
      title: "Central Library Medical Literature Review",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.46-300x178.jpeg",
      tag: "Research & Study"
    },
    {
      title: "Campus Interaction & Peer Collaboration",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.45-300x225.jpeg",
      tag: "Campus Life"
    }
  ];

  const stories = [
    {
      name: "Siddhartha Mukherjee",
      role: "MBBS Student (Founding Batch 2024-25)",
      badge: "Clinical Rotations & Hospital Postings",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.47-2-225x300.jpeg",
      quote: "The bedside teaching and direct patient interaction at JHMCRI teaching hospital give us immense clinical confidence. Our professors and HODs guide us step-by-step through every clinical case with patient-centric compassion.",
      location: "Kolkata, West Bengal",
      neetScore: "NEET Qualified (State Merit Allotment)"
    },
    {
      name: "Ananya Banerjee",
      role: "MBBS Student (Batch 2025-26)",
      badge: "Hostel & Central Library",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.46-300x178.jpeg",
      quote: "Campus living is peaceful, safe, and academically stimulating. Having 24/7 library reading rooms, high-speed WiFi, nutritious dining mess, and clean hostel blocks makes medical school focused and enjoyable.",
      location: "Murshidabad, West Bengal",
      neetScore: "NEET Qualified (WBMCC Allotted)"
    },
    {
      name: "Tanmay Roy",
      role: "MBBS Student (Batch 2024-25)",
      badge: "Dissection Hall & Practical Labs",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.46-2-300x243.jpeg",
      quote: "Our Anatomy Dissection Hall and Biochemistry laboratories are equipped with modern instruments and specimen models. The smart AV lecture theatres make complex clinical physiology intuitive to grasp.",
      location: "Siliguri, West Bengal",
      neetScore: "NEET Qualified (WBMCC State Quota)"
    },
    {
      name: "Pooja Mondal",
      role: "MBBS Student (Batch 2025-26)",
      badge: "White Coat Induction & Mentorship",
      image: "https://jhmcri.com/wp-content/uploads/2026/04/WhatsApp-Image-2026-04-15-at-11.00.47-225x300.jpeg",
      quote: "The White Coat Ceremony was a deeply inspiring milestone. The faculty mentorship program assigns each small group of students to a dedicated doctor mentor who guides us academically and personally.",
      location: "Malda, West Bengal",
      neetScore: "NEET Qualified (SVMCM Scholarship Recipient)"
    }
  ];

  const current = stories[currentIdx];

  const nextStory = () => {
    setCurrentIdx((prev) => (prev + 1) % stories.length);
  };

  const prevStory = () => {
    setCurrentIdx((prev) => (prev - 1 + stories.length) % stories.length);
  };

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Section Heading */}
      <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider neu-badge text-teal-800 border border-white/80">
          <GraduationCap className="w-3.5 h-3.5 text-teal-600" />
          <span>MBBS Students & Academic Community</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Life & Learning as an MBBS Student
        </h2>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          From the White Coat Ceremony and Dissection Hall to clinical hospital ward rounds, experience the journey of future doctors at Jakir Hossain Medical College.
        </p>

        {/* Tab switchers in Neumorphic container */}
        <div className="inline-flex p-1.5 rounded-2xl neu-inset mt-4 gap-2">
          <button
            onClick={() => setActiveTab('stories')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'stories'
                ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-md shadow-teal-800/20'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Student Testimonials
          </button>
          <button
            onClick={() => setActiveTab('batches')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'batches'
                ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-md shadow-teal-800/20'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            MBBS Batches (2024-2027)
          </button>
          <button
            onClick={() => setActiveTab('welfare')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'welfare'
                ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-md shadow-teal-800/20'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Anti-Ragging & Welfare
          </button>
        </div>
      </div>

      {/* Real Student Life Photo Grid (Direct from jhmcri.com) */}
      <div className="mb-14">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <HeartPulse className="w-4 h-4 text-teal-600" />
            <span>Campus Moments & Practical Training Snapshots</span>
          </h3>
          <span className="text-xs text-slate-400 font-semibold">Source: jhmcri.com Official Records</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {studentGallery.map((item, idx) => (
            <div
              key={idx}
              className="glass-neu-card rounded-2xl overflow-hidden group border border-white/80 relative h-36 sm:h-44"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute top-2 left-2">
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-white/90 backdrop-blur-md text-teal-900 shadow-sm">
                  {item.tag}
                </span>
              </div>
              <p className="absolute bottom-2 left-2 right-2 text-[10px] font-bold text-white line-clamp-2 leading-tight drop-shadow">
                {item.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Tab 1: Stories Carousel */}
      {activeTab === 'stories' && (
        <div className="max-w-4xl mx-auto">
          <div className="glass-neu-panel rounded-3xl p-6 sm:p-10 border border-white/95 relative overflow-hidden">
            <Quote className="absolute top-6 right-6 w-28 h-28 text-teal-600/10 pointer-events-none" />

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Photo */}
              <div className="md:col-span-4 flex flex-col items-center text-center">
                <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden neu-raised border-4 border-white/95 shadow-xl bg-slate-100">
                  <Image
                    src={current.image}
                    alt={current.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 144px, 176px"
                  />
                </div>
                <h4 className="text-base font-bold text-slate-900 mt-3">{current.name}</h4>
                <p className="text-xs font-bold text-teal-700">{current.role}</p>
                <span className="text-[11px] text-slate-400 font-medium">{current.location}</span>
                <span className="mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {current.neetScore}
                </span>
              </div>

              {/* Quote */}
              <div className="md:col-span-8 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider neu-badge text-teal-800">
                  {current.badge}
                </span>

                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed italic">
                  &ldquo;{current.quote}&rdquo;
                </p>

                {/* Carousel Controls */}
                <div className="pt-4 flex items-center justify-between border-t border-slate-200/60">
                  <span className="text-xs font-semibold text-slate-400">
                    Story {currentIdx + 1} of {stories.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={prevStory}
                      className="p-2 rounded-xl neu-button text-slate-700 hover:text-teal-700"
                      aria-label="Previous story"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={nextStory}
                      className="p-2 rounded-xl neu-button text-slate-700 hover:text-teal-700"
                      aria-label="Next story"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: MBBS Batches Overview */}
      {activeTab === 'batches' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {STUDENT_BATCHES.map((batch, idx) => (
            <div key={idx} className="glass-neu-card rounded-3xl p-6 border border-white/90 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider neu-badge text-teal-800">
                  {batch.session}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {batch.intake} Seats
                </span>
              </div>

              <div>
                <h4 className="text-lg font-bold text-slate-900">{batch.batchName}</h4>
                <p className="text-xs text-teal-700 font-semibold mt-0.5">{batch.status}</p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{batch.description}</p>

              <div className="p-3 rounded-2xl neu-inset space-y-2">
                <span className="text-[11px] font-bold text-slate-700 block">Admissions Quota Split:</span>
                {batch.categories.map((cat, cIdx) => (
                  <div key={cIdx} className="flex items-center justify-between text-[11px] text-slate-600">
                    <span>{cat.category}:</span>
                    <span className="font-bold text-slate-900">{cat.quota}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 text-[11px] text-slate-500 font-medium">
                Counseling Body: <span className="font-bold text-slate-700">{batch.mode}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Anti-Ragging & Student Welfare */}
      {activeTab === 'welfare' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {STUDENT_WELFARE_COMMITTEES.slice(0, 4).map((comm, idx) => (
            <div key={idx} className="glass-neu-card rounded-3xl p-6 border border-white/90 space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl neu-icon text-teal-700">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h4 className="text-base font-bold text-slate-900">{comm.name}</h4>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{comm.coverage}</p>

              <div className="p-3 rounded-2xl neu-inset space-y-1 text-xs">
                <p className="text-slate-700">
                  <strong className="text-slate-900">Head:</strong> {comm.chairperson}
                </p>
                <p className="text-slate-500 text-[11px]">
                  <strong>Members:</strong> {comm.members}
                </p>
                {'helpline' in comm && (
                  <p className="text-teal-800 font-bold text-[11px] pt-1">
                    Emergency Helpline: {(comm as any).helpline}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}