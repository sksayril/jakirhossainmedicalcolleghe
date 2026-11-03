'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Camera, Eye, X, ChevronRight, ChevronLeft, Sparkles, Download, ExternalLink } from 'lucide-react';
import { GALLERY_IMAGES } from '@/data/siteData';

export default function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedImgIndex, setSelectedImgIndex] = useState<number | null>(null);

  const categories = ['All', 'Campus', 'Students', 'Hospital', 'Academics', 'Laboratories', 'Community'];

  const filteredImages = GALLERY_IMAGES.filter(
    (img) => activeCategory === 'All' || img.category === activeCategory
  );

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedImgIndex !== null) {
      setSelectedImgIndex((selectedImgIndex + 1) % filteredImages.length);
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedImgIndex !== null) {
      setSelectedImgIndex((selectedImgIndex - 1 + filteredImages.length) % filteredImages.length);
    }
  };

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider neu-badge text-teal-800 border border-white/80">
          <Camera className="w-3.5 h-3.5 text-teal-600" />
          <span>Campus, Clinical & Student Photo Gallery</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Visual Tour of Jakir Hossain Medical College
        </h2>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Explore all authentic photographs of our 30-acre campus, multi-speciality hospital, student white coat ceremony, bedside clinical training, and modern diagnostic laboratories.
        </p>
      </div>

      {/* Category Filters with Neumorphic buttons */}
      <div className="flex items-center justify-center gap-2.5 mb-10 overflow-x-auto pb-2 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
              activeCategory === cat
                ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-lg shadow-teal-800/25 border-teal-600 scale-105'
                : 'neu-button text-slate-700 hover:text-teal-800 hover:border-teal-200'
            }`}
          >
            {cat} {cat === 'All' ? `(${GALLERY_IMAGES.length})` : `(${GALLERY_IMAGES.filter(i => i.category === cat).length})`}
          </button>
        ))}
      </div>

      {/* Masonry / Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredImages.map((img, idx) => (
          <div
            key={img.title + idx}
            onClick={() => setSelectedImgIndex(idx)}
            className="glass-neu-card rounded-2xl overflow-hidden border border-white/90 group cursor-pointer relative h-64"
          >
            <Image
              src={img.src}
              alt={img.title}
              fill
              className="object-cover group-hover:scale-108 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

            <div className="absolute top-3 left-3">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-teal-900 shadow-sm">
                {img.category}
              </span>
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
              <p className="text-xs font-bold text-white leading-tight drop-shadow-md pr-2">
                {img.title}
              </p>
              <div className="p-2 rounded-full neu-icon bg-teal-600 text-white opacity-0 group-hover:opacity-100 transition-opacity shrink-0 shadow-lg">
                <Eye className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal with Glassmorphism */}
      {selectedImgIndex !== null && (
        <div
          onClick={() => setSelectedImgIndex(null)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8 animate-fadeIn"
        >
          <button
            onClick={() => setSelectedImgIndex(null)}
            className="absolute top-6 right-6 p-3 rounded-full neu-button text-white/90 hover:text-white bg-slate-900/60 border border-white/20 transition-colors z-50"
            aria-label="Close lightbox"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Arrow */}
          <button
            onClick={handlePrev}
            className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3.5 rounded-full neu-button text-white bg-slate-900/60 border border-white/20 hover:scale-110 transition-all z-50"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow */}
          <button
            onClick={handleNext}
            className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3.5 rounded-full neu-button text-white bg-slate-900/60 border border-white/20 hover:scale-110 transition-all z-50"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Image & Caption Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full max-h-[85vh] flex flex-col items-center gap-4"
          >
            <div className="relative w-full h-[60vh] sm:h-[70vh] rounded-3xl overflow-hidden border-2 border-white/30 shadow-2xl bg-black/40">
              <Image
                src={filteredImages[selectedImgIndex].src}
                alt={filteredImages[selectedImgIndex].title}
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 80vw"
                priority
              />
            </div>

            <div className="text-center px-4 glass-panel py-3 px-6 rounded-2xl max-w-xl border border-white/20 bg-slate-900/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400 block mb-1">
                {filteredImages[selectedImgIndex].category} • {selectedImgIndex + 1} of {filteredImages.length}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {filteredImages[selectedImgIndex].title}
              </h3>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}