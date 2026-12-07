'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldAlert,
  PhoneCall,
  MessageCircle,
  Copy,
  Check,
  AlertTriangle,
  GraduationCap,
  ShieldCheck,
  Mail,
  UserCheck
} from 'lucide-react';
import { SITE_INFO } from '@/data/siteData';

interface AdmissionNoticeModalProps {
  forceOpen?: boolean;
  onCloseExternal?: () => void;
}

export default function AdmissionNoticeModal({ forceOpen, onCloseExternal }: AdmissionNoticeModalProps) {
  const pathname = usePathname();
  const isPortalRoute =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/student') ||
    pathname?.startsWith('/studnet');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [animationStage, setAnimationStage] = useState<'flying' | 'assembled'>('flying');

  const CONTACTS = [
    {
      id: 'help1',
      label: 'Admission Helpline 1',
      phone: '+91 78658 44944',
      raw: '917865844944',
      badge: 'Helpline',
      color: 'teal'
    },
    {
      id: 'help2',
      label: 'Admission Helpline 2',
      phone: '+91 89180 13910',
      raw: '918918013910',
      badge: 'Helpline',
      color: 'blue'
    },
    {
      id: 'pres',
      label: 'President Desk / Mob',
      phone: '+91 94751 53777',
      raw: '919475153777',
      badge: 'President',
      color: 'amber'
    }
  ];

  const OFFICIAL_EMAIL = 'shibhameducation.official@gmail.com';

  useEffect(() => {
    if (isPortalRoute && !forceOpen) {
      return;
    }

    // If explicitly forced open (e.g. from ticker or external prop)
    if (forceOpen) {
      const openTimer = setTimeout(() => {
        setIsOpen(true);
        setAnimationStage('flying');
      }, 0);
      const timer = setTimeout(() => setAnimationStage('assembled'), 900);
      return () => {
        clearTimeout(openTimer);
        clearTimeout(timer);
      };
    }

    // Auto-open on website visit after a pleasant delay
    const timer = setTimeout(() => {
      setIsOpen(true);
      setAnimationStage('flying');
      const assembleTimer = setTimeout(() => setAnimationStage('assembled'), 900);
      return () => clearTimeout(assembleTimer);
    }, 850);

    return () => clearTimeout(timer);
  }, [forceOpen, isPortalRoute]);

  // Global window event listener to trigger modal from any page
  useEffect(() => {
    const handleGlobalOpen = () => {
      setIsOpen(true);
      setAnimationStage('flying');
      setTimeout(() => setAnimationStage('assembled'), 900);
    };

    window.addEventListener('open-admission-notice', handleGlobalOpen);
    return () => window.removeEventListener('open-admission-notice', handleGlobalOpen);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    if (onCloseExternal) onCloseExternal();
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  if (!isOpen || (isPortalRoute && !forceOpen)) return null;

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
        {/* MAIN POPUP MODAL CARD (Matches image layout exactly)     */}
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
          className="relative w-full max-w-lg my-auto rounded-[32px] p-5 sm:p-7 bg-white/95 border-2 border-white shadow-2xl backdrop-blur-2xl z-20 text-slate-900 overflow-hidden max-h-[92vh] overflow-y-auto"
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
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-all cursor-pointer z-30 shadow-sm border border-slate-200"
            aria-label="Close Notice"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Content Column */}
          <div className="flex flex-col items-center text-center space-y-3 pt-1">
            {/* 1. Official Logo */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="relative h-12 sm:h-13 w-auto aspect-[312/67] max-w-[250px] flex items-center justify-center"
            >
              <Image
                src={SITE_INFO.logo}
                alt="Jakir Hossain Medical College and Research Institute"
                fill
                priority
                className="object-contain"
                sizes="250px"
              />
            </motion.div>

            {/* 2. Main Title & Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="space-y-0.5"
            >
              <h2 className="text-xl sm:text-2xl font-black text-[#1a2b49] tracking-tight leading-snug">
                MBBS Admission Notice
              </h2>
              <p className="text-xs font-semibold text-[#486284]">
                Official Admission Communication
              </p>
            </motion.div>

            {/* 3. Official Disclaimer */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="text-xs sm:text-[12.5px] text-slate-700 leading-relaxed font-medium px-2"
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
              className="w-full rounded-2xl bg-[#fef5ec] border border-[#fcd8b8] p-3.5 sm:p-4 text-left shadow-sm space-y-2.5"
            >
              {/* Alert Header */}
              <div className="flex items-center gap-2 text-[#c25e19]">
                <div className="p-1.5 rounded-lg bg-[#fde3ca] text-[#c25e19]">
                  <AlertTriangle className="w-4 h-4 text-[#c25e19]" />
                </div>
                <h3 className="text-xs sm:text-sm font-black text-[#b45309] tracking-tight">
                  Important: Beware of Admission Fraud
                </h3>
              </div>

              {/* Bullet Points */}
              <ul className="space-y-1.5 text-xs text-[#78350f] font-medium leading-relaxed pl-1">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d97706] mt-1.5 shrink-0" />
                  <span>Do not trust calls from unknown or unsolicited numbers.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d97706] mt-1.5 shrink-0" />
                  <span>Do not make payments through unofficial channels.</span>
                </li>
                <li className="flex items-start gap-2">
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
              className="text-xs text-slate-700 leading-normal font-medium px-2"
            >
              Any request for payment outside official contacts should be treated as{' '}
              <strong className="text-slate-950 font-bold">unauthorized and fraudulent</strong>.
            </motion.p>

            {/* 6. Light Blue / Slate Box: Official Contact Numbers (Matches Reference Image with 3 entries) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.45 }}
              className="w-full rounded-2xl bg-[#edf4fb] border border-[#d6e4f3] p-3.5 sm:p-4 text-center shadow-sm space-y-2.5"
            >
              <h4 className="text-sm sm:text-base font-black text-[#1a2b49] tracking-tight">
                Official Contact Numbers
              </h4>

              {/* 3 Contact Entries */}
              <div className="space-y-2">
                {CONTACTS.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 sm:p-3 rounded-xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 text-left">
                      <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-200">
                        {item.id === 'pres' ? <UserCheck className="w-4 h-4" /> : <PhoneCall className="w-4 h-4" />}
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          {item.label}
                        </span>
                        <a
                          href={`tel:${item.phone.replace(/\s+/g, '')}`}
                          className="text-sm sm:text-base font-black text-[#1a2b49] font-mono hover:text-teal-700 transition-colors"
                        >
                          {item.phone}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto justify-end">
                      <a
                        href={`tel:${item.phone.replace(/\s+/g, '')}`}
                        className="px-2.5 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-bold flex items-center gap-1 shadow-sm"
                        title={`Call ${item.label}`}
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/${item.raw}?text=${encodeURIComponent(
                          `Hello Jakir Hossain Medical College & Research Institute (${item.label}), I am enquiring regarding MBBS Admission 2026.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 shadow-sm"
                        title={`WhatsApp ${item.label}`}
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        onClick={() => handleCopy(item.id, item.phone)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] cursor-pointer"
                        title="Copy Number"
                      >
                        {copiedKey === item.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Official Email Strip */}
              <div className="pt-1 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
                <span className="text-[11px] font-semibold flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-teal-600" />
                  <span>Email:</span>
                </span>
                <a
                  href={`mailto:${OFFICIAL_EMAIL}`}
                  className="font-bold text-teal-800 hover:underline text-[11px] truncate max-w-[260px]"
                >
                  {OFFICIAL_EMAIL}
                </a>
              </div>
            </motion.div>

            {/* 7. Footer Instruction */}
            <p className="text-[11px] text-slate-500 font-medium px-2 leading-tight">
              For admission-related enquiries, contact the institute directly using the official numbers above.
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
