export interface SyllabusSubject {
  code: string;
  subject: string;
  department: string;
  hours: string;
  topics: string[];
}

export interface SyllabusPhase {
  key: string;
  title: string;
  duration: string;
  universityExam: string;
  subjects: SyllabusSubject[];
}

export const MBBS_SYLLABUS_PHASES: SyllabusPhase[] = [
  {
    key: 'Phase I (Pre-Clinical)',
    title: 'Phase I — 1st Professional MBBS (Pre-Clinical)',
    duration: '12 Months (including Foundation Course & AETCOM)',
    universityExam: '1st Professional WBUHS Examination',
    subjects: [
      {
        code: 'ANAT-101',
        subject: 'Human Anatomy',
        department: 'Department of Anatomy',
        hours: '675 Hours (Theory + Dissection + Histology)',
        topics: [
          'General Anatomy, Anatomical Terminology & Principles',
          'Upper Limb, Lower Limb & Osteology',
          'Thorax, Abdomen & Pelvis Dissection',
          'Head & Neck, Neuroanatomy (Brain & Spinal Cord)',
          'General & Systemic Histology + Microscopy',
          'General & Systemic Embryology, Medical Genetics & Radiological Anatomy',
        ],
      },
      {
        code: 'PHYS-102',
        subject: 'Human Physiology',
        department: 'Department of Physiology',
        hours: '495 Hours (Theory + Practical + ECE)',
        topics: [
          'General Physiology, Cell Membrane & Biophysics',
          'Hematology & Blood Transfusion Physiology',
          'Nerve-Muscle Physiology & Autonomic Nervous System',
          'Cardiovascular, Respiratory & Renal Systems',
          'Gastrointestinal, Endocrine & Reproductive Physiology',
          'Central Nervous System & Special Senses',
        ],
      },
      {
        code: 'BIOC-103',
        subject: 'Biochemistry & Molecular Biology',
        department: 'Department of Biochemistry',
        hours: '240 Hours (Theory + Clinical Lab)',
        topics: [
          'Biomolecules, Enzymes & Bioenergetics',
          'Intermediary Metabolism (Carbohydrates, Lipids, Proteins)',
          'Clinical Chemistry & Organ Function Tests (LFT, RFT, TFT)',
          'Molecular Biology, Recombinant DNA & PCR Diagnostics',
          'Nutrition, Vitamins, Mineral Metabolism & Free Radicals',
          'Acid-Base Balance & Water-Electrolyte Homeostasis',
        ],
      },
    ],
  },
  {
    key: 'Phase II (Para-Clinical)',
    title: 'Phase II — 2nd Professional MBBS (Para-Clinical)',
    duration: '12 Months (with Early Clinical Postings)',
    universityExam: '2nd Professional WBUHS Examination',
    subjects: [
      {
        code: 'PATH-201',
        subject: 'Pathology',
        department: 'Department of Pathology',
        hours: '310 Hours (Theory + Histopathology + Hematology)',
        topics: [
          'Cell Injury, Inflammation, Repair & Hemodynamics',
          'Immunopathology, Genetic Disorders & Neoplasia',
          'Hematology, Anemias, Leukemias & Blood Banking',
          'Systemic Pathology (CVS, Respiratory, GI, Hepatobiliary, Renal)',
          'Endocrine, Reproductive, CNS & Musculoskeletal Pathology',
          'Cytopathology, FNAC & Diagnostic Histopathology',
        ],
      },
      {
        code: 'PHAR-202',
        subject: 'Pharmacology & Therapeutics',
        department: 'Department of Pharmacology',
        hours: '230 Hours (Theory + Experimental & Clinical)',
        topics: [
          'General Pharmacology, Pharmacokinetics & Pharmacodynamics',
          'Autonomic & Central Nervous System Drugs',
          'Cardiovascular, Renal & Respiratory Pharmacology',
          'Antimicrobials, Antivirals & Cancer Chemotherapy',
          'Endocrine, GI & Hematological Pharmacology',
          'Rational Prescription Writing, ADR & Pharmacovigilance',
        ],
      },
      {
        code: 'MICR-203',
        subject: 'Microbiology',
        department: 'Department of Microbiology',
        hours: '250 Hours (Theory + Bacteriology/Serology Lab)',
        topics: [
          'General Microbiology, Sterilization & Biosafety',
          'Immunology & Diagnostic Serological Assays',
          'Systemic Bacteriology (Gram-Positive, Gram-Negative, Mycobacteria)',
          'Clinical Virology (Hepatitis, HIV, Respiratory & Arboviruses)',
          'Medical Mycology & Clinical Parasitology',
          'Hospital Infection Control & Antimicrobial Stewardship',
        ],
      },
    ],
  },
  {
    key: 'Phase III Part-1',
    title: 'Phase III Part-I — 3rd Professional MBBS',
    duration: '12 Months (Clinical & Community Postings)',
    universityExam: '3rd Professional Part-I WBUHS Examination',
    subjects: [
      {
        code: 'FMT-301',
        subject: 'Forensic Medicine & Toxicology',
        department: 'Department of FMT',
        hours: '100 Hours',
        topics: [
          'Medical Jurisprudence, NMC Ethics & Medico-Legal Duties',
          'Thanatology, Forensic Identification & Autopsy Protocol',
          'Mechanical Injuries, Ballistics, Asphyxial & Thermal Trauma',
          'Clinical Forensic Medicine & Toxicology (Acute & Chronic Poisoning)',
        ],
      },
      {
        code: 'PSM-302',
        subject: 'Community Medicine (PSM)',
        department: 'Department of Community Medicine',
        hours: '310 Hours (Theory + RHTC/UHTC Field Visits)',
        topics: [
          'Epidemiology, Biostatistics & Demography',
          'Nutrition, Environmental Health & Occupational Medicine',
          'Maternal, Child & Adolescent Health Programs',
          'Communicable & Non-Communicable Disease Control',
          'National Health Programs, Health Economics & Disaster Management',
        ],
      },
      {
        code: 'OPHT-303',
        subject: 'Ophthalmology & ENT',
        department: 'Ophthalmology & Otorhinolaryngology',
        hours: '200 Hours (Theory + OPD/OT Clinical)',
        topics: [
          'Refractive Errors, Cataract, Glaucoma & Retinal Disorders',
          'Ocular Emergencies & Community Ophthalmology',
          'Diseases of Ear, Mastoid, Nose & Paranasal Sinuses',
          'Pharynx, Larynx, Audiology & Head-Neck Emergencies',
        ],
      },
    ],
  },
  {
    key: 'Phase III Part-2',
    title: 'Phase III Part-II — Final Professional MBBS',
    duration: '14 Months (Intensive Clinical & Ward Rotations)',
    universityExam: 'Final Professional Part-II WBUHS Examination',
    subjects: [
      {
        code: 'MED-401',
        subject: 'General Medicine & Allied Specialities',
        department: 'Department of General Medicine',
        hours: '450+ Hours (Wards + ICU + Emergency)',
        topics: [
          'Cardiology, Pulmonology, Gastroenterology & Nephrology',
          'Endocrinology, Neurology, Rheumatology & Infectious Diseases',
          'Critical Care, ECG/ABG Interpretation & Medical Emergencies',
          'Psychiatry & Dermatology Clinical Competencies',
        ],
      },
      {
        code: 'SURG-402',
        subject: 'General Surgery & Orthopaedics',
        department: 'Department of General Surgery',
        hours: '450+ Hours (Surgical Wards + Modular OT)',
        topics: [
          'Pre-Op, Post-Op Care, Shock, Fluid & Electrolyte Management',
          'GI, Hepatobiliary, Endocrine, Breast & Urological Surgery',
          'Trauma Life Support (ATLS Principles) & Vascular Surgery',
          'Fractures, Dislocations, Bone Infections & Anaesthesiology Basics',
        ],
      },
      {
        code: 'OBG-403',
        subject: 'Obstetrics, Gynaecology & Pediatrics',
        department: 'Departments of OBG & Pediatrics',
        hours: '400+ Hours (Labour Room + NICU + PICU)',
        topics: [
          'Antenatal Care, Normal & High-Risk Labour Management',
          'Gynaecological Oncology, Reproductive Endocrinology & Family Welfare',
          'Neonatology, Immunization, Growth & Development',
          'Pediatric Emergencies, Nutrition & Congenital Disorders',
        ],
      },
    ],
  },
  {
    key: 'CRMI Internship',
    title: 'CRMI — Compulsory Rotating Medical Internship',
    duration: '12 Months (350+ Bed Teaching Hospital + RHTC/UHTC)',
    universityExam: 'Internship Completion & Permanent Medical Registration',
    subjects: [
      {
        code: 'CRMI-501',
        subject: 'Core Clinical Rotations',
        department: 'Teaching Hospital Wards & Emergency',
        hours: '365 Days Compulsory Clinical Posting',
        topics: [
          'General Medicine (6 Weeks) & Emergency / Casualty (2 Weeks)',
          'General Surgery (6 Weeks) & Orthopaedics / Anaesthesia (4 Weeks)',
          'Obstetrics & Gynaecology (6 Weeks) & Pediatrics (3 Weeks)',
          'Community Medicine — RHTC Miapur & UHTC (8 Weeks)',
          'Ophthalmology, ENT, Psychiatry, Dermatology & Electives',
        ],
      },
    ],
  },
];
