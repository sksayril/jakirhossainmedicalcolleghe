'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageHeader from '@/components/PageHeader';
import EnquiryModal from '@/components/EnquiryModal';
import EmergencyFloatingButton from '@/components/EmergencyFloatingButton';
import { Award, ShieldCheck, Target, Eye, Building2, CheckCircle2, ChevronRight, GraduationCap } from 'lucide-react';
import { SITE_INFO, LEADERSHIP } from '@/data/siteData';

export default function AboutPage() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar onOpenEnquiry={() => setEnquiryOpen(true)} />

      <PageHeader
        title="About Jakir Hossain Medical College & Research Institute"
        subtitle="Dedicated to producing competent medical doctors and extending compassionate healthcare to the community in West Bengal."
        badge="Established Under Shibham Trust • PPP Mode"
        breadcrumbs={[{ label: 'About JHMCRI' }]}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-16">
        {/* Intro & Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100 text-teal-800">
              <Building2 className="w-3.5 h-3.5" />
              <span>Pioneering Healthcare Education</span>
            </div>
            <h2 className="text-3xl font-black text-slate-900 leading-tight">
              A Premier Medical Institution in Murshidabad, West Bengal
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Jakir Hossain Medical College and Research Institute (JHMCRI) is established by the <strong>Shibham Education & Social Welfare Trust</strong> in Public-Private Partnership (PPP) mode with the <strong>State Government of West Bengal</strong>.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Approved by the <strong>National Medical Commission (NMC)</strong> and affiliated with <strong>The West Bengal University of Health Sciences (WBUHS), Kolkata</strong>, the institute provides modern clinical infrastructure, 350+ bed teaching hospital, high-tech laboratories, and immersive bedside teaching.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-100">
                <span className="block text-2xl font-black text-teal-800">100 / 150</span>
                <span className="text-xs font-bold text-teal-700">MBBS Annual Seats</span>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                <span className="block text-2xl font-black text-emerald-800">350+ Beds</span>
                <span className="text-xs font-bold text-emerald-700">Multi-Speciality Hospital</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              <Image
                src="https://jhmcri.com/wp-content/uploads/2025/11/WhatsApp-Image-2025-11-25-at-7.30.20-PM-1024x676.jpeg"
                alt="Jakir Hossain Medical College Campus"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Vision & Mission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-neu-card rounded-3xl p-8 border border-white/95 space-y-4">
            <div className="w-13 h-13 rounded-2xl neu-icon text-teal-700 flex items-center justify-center shadow-md">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Our Vision</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              To emerge as a center of academic and clinical excellence in medical education, patient-centric healthcare, and innovative research, addressing healthcare disparities and empowering aspiring doctors to serve with excellence, empathy, and ethical integrity.
            </p>
          </div>

          <div className="glass-neu-card rounded-3xl p-8 border border-white/95 space-y-4">
            <div className="w-13 h-13 rounded-2xl neu-icon text-emerald-700 flex items-center justify-center shadow-md">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Our Mission</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Deliver evidence-based, competency-oriented medical pedagogy (CBME) under WBUHS & NMC.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Provide 24x7 affordable tertiary clinical services to all segments of society in Murshidabad and Bengal.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Foster a culture of biomedical research, ethical integrity, and community public health awareness.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Leadership Directory Links */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 neu-badge px-4 py-1.5 rounded-full">
              Trust Stewardship & Deanery
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Leadership & Administration</h3>
            <p className="text-xs sm:text-sm text-slate-500">Meet the distinguished leaders and administrators shaping the institution</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(LEADERSHIP).map(([key, lead]) => (
              <Link
                key={key}
                href={`/about/${key}`}
                className="glass-neu-card rounded-3xl p-6 border border-white/90 hover:border-teal-500 transition-all flex flex-col items-center text-center group"
              >
                <div className="relative w-32 h-36 rounded-2xl overflow-hidden mb-4 neu-raised border-2 border-white/90 shadow-lg bg-gradient-to-b from-teal-50 to-slate-100">
                  <Image
                    src={lead.image || 'https://jhmcri.com/wp-content/uploads/2025/11/1-1.png'}
                    alt={lead.name}
                    fill
                    className="object-cover group-hover:scale-106 transition-transform duration-500"
                  />
                </div>
                <h4 className="font-bold text-sm text-slate-900 group-hover:text-teal-700 tracking-tight">{lead.name}</h4>
                <p className="text-xs text-teal-700 font-semibold mt-0.5">{lead.role}</p>
                {lead.qualifications && (
                  <span className="text-[10px] text-slate-400 font-medium">{lead.qualifications}</span>
                )}
                <span className="mt-4 px-3 py-1 rounded-full neu-button text-[11px] font-bold text-slate-700 group-hover:text-teal-900 flex items-center gap-1">
                  Read Message <ChevronRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer onOpenEnquiry={() => setEnquiryOpen(true)} />
      <EmergencyFloatingButton onOpenEnquiry={() => setEnquiryOpen(true)} />
      <EnquiryModal isOpen={enquiryOpen} onClose={() => setEnquiryOpen(false)} />
    </div>
  );
}
