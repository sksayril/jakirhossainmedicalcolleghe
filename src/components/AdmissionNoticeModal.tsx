'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldAlert,
  PhoneCall,
  MessageCircle,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  GraduationCap,
  ShieldCheck,
  HeartPulse,
  Award
} from 'lucide-react';
import { SITE_INFO } from '@/data/siteData';

interface AdmissionNoticeModalProps {
  forceOpen?: boolean;
  onCloseExternal?: () => void;
}

export default function AdmissionNoticeModal({ forceOpen, onCloseExternal }: AdmissionNoticeModalProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [animationStage, setAnimationStage] = useState<'flying' | 'assembled'>('flying');

  const OFFICIAL_PHONE = '+91 78658 44944';
  const RAW_PHONE = '917865844944';

  useEffect(() => {
    // If explicitly forced open (e.g. from ticker click)
    if (forceOpen) {
      setIsOpen(true);
      setAnimationStage('flying');
      const timer = setTimeout(() => setAnimationStage('assembled'), 900);
      return () => clearTimeout(timer);
    }

    // Check first-time visit in sessionStorage
    const hasSeenNotice = sessionStorage.getItem('jhmcri_mbbs_notice_seen');
    if (!hasSeenNotice) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        setAnimationStage('flying');
        const assembleTimer = setTimeout(() => setAnimationStage('assembled'), 900);
        return () => clearTimeout(assembleTimer);
      }, 1000); // 1s pleasant delay after page loads
      return () => clearTimeout(timer);
    }
  }, [forceOpen]);

  const handleClose = () => {
    sessionStorage.setItem('jhmcri_mbbs_notice_seen', 'true');
    setIsOpen(false);
    if (onCloseExternal) onCloseExternal();
  };

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(OFFICIAL_PHONE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        {/* Backdrop with frosted dark glass & convergence glow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-xl"
        />

        {/* ======================================================== */}
        {/* FLYING "URA URA" ELEMENTS COMING FROM CORNERS OF SCREEN */}
        {/* ======================================================== */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-10 flex items-center justify-center">
          {/* Flying Element 1: Shield Alert from Top-Left */}
          <motion.div
            initial={{ x: -400, y: -300, rotate: -90, scale: 0, opacity: 0 }}
            animate={{
              x: [-400, -180, -220],
              y: [-300, -140, -160],
              rotate: [-90, 15, 0],
              scale: [0, 1.3, 1],
              opacity: [0, 1, 0.85]
            }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="hidden sm:flex absolute p-3.5 rounded-2xl bg-amber-500/90 text-white shadow-2xl shadow-amber-500/50 backdrop-blur-md border border-amber-300"
          >
            <ShieldAlert className="w-8 h-8 animate-pulse" />
          </motion.div>

          {/* Flying Element 2: Graduation Cap from Top-Right */}
          <motion.div
            initial={{ x: 450, y: -350, rotate: 120, scale: 0, opacity: 0 }}
            animate={{
              x: [450, 190, 220],
              y: [-350, -150, -170],
              rotate: [120, -15, 0],
              scale: [0, 1.4, 1],
              opacity: [0, 1, 0.85]
            }}
            transition={{ duration: 1.15, ease: 'easeOut', delay: 0.1 }}
            className="hidden sm:flex absolute p-3.5 rounded-2xl bg-teal-600/90 text-white shadow-2xl shadow-teal-500/50 backdrop-blur-md border border-teal-300"
          >
            <GraduationCap className="w-8 h-8" />
          </motion.div>

          {/* Flying Element 3: Verified Badge from Bottom-Left */}
          <motion.div
            initial={{ x: -400, y: 350, rotate: 75, scale: 0, opacity: 0 }}
            animate={{
              x: [-400, -200, -220],
              y: [350, 160, 180],
              rotate: [75, -10, 0],
              scale: [0, 1.3, 1],
              opacity: [0, 1, 0.85]
            }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.15 }}
            className="hidden sm:flex absolute p-3 rounded-2xl bg-emerald-600/90 text-white shadow-2xl shadow-emerald-500/50 backdrop-blur-md border border-emerald-300"
          >
            <ShieldCheck className="w-7 h-7" />
          </motion.div>

          {/* Flying Element 4: Telephone / Hotline from Bottom-Right */}
          <motion.div
            initial={{ x: 400, y: 350, rotate: -60, scale: 0, opacity: 0 }}
            animate={{
              x: [400, 180, 210],
              y: [350, 170, 190],
              rotate: [-60, 15, 0],
              scale: [0, 1.4, 1],
              opacity: [0, 1, 0.85]
            }}
            transition={{ duration: 1.25, ease: 'easeOut', delay: 0.2 }}
            className="hidden sm:flex absolute p-3.5 rounded-2xl bg-rose-600/90 text-white shadow-2xl shadow-rose-500/50 backdrop-blur-md border border-rose-300"
          >
            <PhoneCall className="w-7 h-7 animate-bounce" />
          </motion.div>

          {/* Flying Swirling Energy Sparkles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: (i % 2 === 0 ? -1 : 1) * (200 + i * 50),
                y: (i < 3 ? -1 : 1) * (180 + i * 40),
                scale: 0,
                opacity: 0
              }}
              animate={{
                x: [null, (i % 2 === 0 ? -1 : 1) * 30, 0],
                y: [null, (i < 3 ? -1 : 1) * 30, 0],
                scale: [0, 1.5, 0],
                opacity: [0, 1, 0]
              }}
              transition={{ duration: 1.0 + i * 0.1, ease: 'easeInOut' }}
              className="absolute w-4 h-4 rounded-full bg-amber-400 blur-[1px] shadow-lg shadow-amber-300"
            />
          ))}

          {/* Expanding Holographic Sonic Wave on Assembly */}
          <motion.div
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.2, 1.8, 2.4], opacity: [0, 0.6, 0] }}
            transition={{ duration: 1.4, ease: 'easeOut', delay: 0.3 }}
            className="absolute w-96 h-96 rounded-full border-2 border-teal-400/60 pointer-events-none"
          />
        </div>

        {/* ======================================================== */}
        {/* MAIN POPUP MODAL CARD (Matches image exactly + Enhanced) */}
        {/* ======================================================== */}
        <motion.div
          initial={{ scale: 0.45, opacity: 0, y: 70, rotateX: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
          exit={{ scale: 0.7, opacity: 0, y: 50, transition: { duration: 0.25 } }}
          transition={{
            type: 'spring',
            damping: 24,
            stiffness: 280,
            mass: 0.95
          }}
          className="relative w-full max-w-lg my-auto rounded-[32px] p-6 sm:p-8 bg-white/95 border-2 border-white shadow-2xl backdrop-blur-2xl z-20 text-slate-900 overflow-hidden"
          style={{
            boxShadow:
              '0 25px 60px -15px rgba(15, 23, 42, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.9), inset 0 2px 4px rgba(255, 255, 255, 1)'
          }}
        >
          {/* Subtle Top Radial Highlight */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-40 bg-gradient-to-b from-teal-500/15 via-emerald-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />

          {/* Close Button at Top Right */}
          <button
            onClick={handleClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-all cursor-pointer z-30 shadow-sm border border-slate-200"
            aria-label="Close Notice"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Content Column */}
          <div className="flex flex-col items-center text-center space-y-4 pt-1">
            {/* 1. Official Logo */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="relative h-12 sm:h-14 w-auto aspect-[312/67] max-w-[260px] flex items-center justify-center"
            >
              <Image
                src={SITE_INFO.logo}
                alt="Jakir Hossain Medical College and Research Institute"
                fill
                priority
                className="object-contain"
                sizes="260px"
              />
            </motion.div>

            {/* 2. Main Title & Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="space-y-1"
            >
              <h2 className="text-2xl sm:text-3xl font-black text-[#1a2b49] tracking-tight leading-snug">
                MBBS Admission Notice
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#486284]">
                Official Admission Communication
              </p>
            </motion.div>

            {/* 3. Official Disclaimer */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="text-xs sm:text-[13px] text-slate-700 leading-relaxed font-medium px-2"
            >
              Jakir Hossain Medical College &amp; Research Institute does{' '}
              <strong className="text-slate-950 font-extrabold uppercase">NOT</strong> authorize any agents or
              third parties for MBBS admissions.
            </motion.p>

            {/* 4. Orange Warning Box (Important: Beware of Admission Fraud) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.45 }}
              className="w-full rounded-2xl bg-[#fef5ec] border border-[#fcd8b8] p-4 sm:p-5 text-left shadow-sm space-y-3"
            >
              {/* Alert Header */}
              <div className="flex items-center gap-2 text-[#c25e19]">
                <div className="p-1.5 rounded-lg bg-[#fde3ca] text-[#c25e19]">
                  <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-[#c25e19]" />
                </div>
                <h3 className="text-sm sm:text-base font-black text-[#b45309] tracking-tight">
                  Important: Beware of Admission Fraud
                </h3>
              </div>

              {/* Bullet Points */}
              <ul className="space-y-2 text-xs sm:text-[12.5px] text-[#78350f] font-medium leading-relaxed pl-1">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d97706] mt-1.5 shrink-0" />
                  <span>Do not trust calls from unknown or unsolicited numbers.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d97706] mt-1.5 shrink-0" />
                  <span>Do not make payments through unofficial channels.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d97706] mt-1.5 shrink-0" />
                  <span>The institute is not responsible for third-party transactions.</span>
                </li>
              </ul>
            </motion.div>

            {/* 5. Warning Emphasized Note */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="text-xs sm:text-[12.5px] text-slate-700 leading-normal font-medium px-2"
            >
              Any request for payment outside official contacts should be treated as{' '}
              <strong className="text-slate-950 font-bold">unauthorized and fraudulent</strong>.
            </motion.p>

            {/* 6. Light Blue / Slate Box: Official Contact Number */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.45 }}
              className="w-full rounded-2xl bg-[#edf4fb] border border-[#d6e4f3] p-4 sm:p-5 text-center shadow-sm space-y-3"
            >
              <h4 className="text-base sm:text-lg font-black text-[#1a2b49] tracking-tight">
                Official Contact Number
              </h4>

              {/* ONLY ONE OFFICIAL NUMBER: +91 78658 44944 */}
              <div className="relative group">
                <a
                  href={`tel:${OFFICIAL_PHONE.replace(/\s+/g, '')}`}
                  className="w-full py-3.5 px-4 rounded-xl bg-white border border-slate-200/90 hover:border-teal-500 shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-3 cursor-pointer group-hover:scale-[1.01]"
                  style={{
                    boxShadow: '4px 4px 12px rgba(160, 175, 195, 0.25), -4px -4px 12px rgba(255, 255, 255, 0.95)'
                  }}
                >
                  <div className="w-9 h-9 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-200 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <PhoneCall className="w-4 h-4 animate-pulse" />
                  </div>
                  <span className="text-lg sm:text-xl font-black text-[#1a2b49] tracking-wider group-hover:text-teal-700 transition-colors font-mono">
                    {OFFICIAL_PHONE}
                  </span>
                </a>
              </div>

              {/* Quick Action Buttons (Call Now & WhatsApp) */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={`tel:${OFFICIAL_PHONE.replace(/\s+/g, '')}`}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-teal-700 to-teal-800 hover:from-teal-800 hover:to-teal-900 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-teal-800/20 transition-all hover:scale-[1.02]"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Directly</span>
                </a>

                <a
                  href={`https://wa.me/${RAW_PHONE}?text=${encodeURIComponent(
                    'Hello Jakir Hossain Medical College & Research Institute, I am enquiring about MBBS Admission 2026-27.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* Copy number helper */}
              <button
                onClick={handleCopyNumber}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-teal-700 pt-1 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">Phone number copied to clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Click to copy number: {OFFICIAL_PHONE}</span>
                  </>
                )}
              </button>
            </motion.div>

            {/* 7. Footer Instruction */}
            <p className="text-[11px] sm:text-xs text-slate-500 font-medium px-2 leading-tight">
              For admission-related enquiries, contact the institute directly using the official number above.
            </p>

            {/* Acknowledge & Continue Button */}
            <div className="w-full pt-1">
              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md"
              >
                I Understand, Continue to Website
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

