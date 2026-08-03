export const PANELS = [
  { code: 'AN', slug: 'anesthesiology', name: 'Anesthesiology', description: 'Devices used for anesthesia delivery, respiratory support, and perioperative monitoring.' },
  { code: 'CH', slug: 'clinical-chemistry', name: 'Clinical Chemistry', description: 'Laboratory instruments, reagents, and systems used to analyze clinical chemistry specimens.' },
  { code: 'CV', slug: 'cardiovascular', name: 'Cardiovascular', description: 'Devices used to diagnose, monitor, or treat heart and vascular conditions.' },
  { code: 'DE', slug: 'dental', name: 'Dental', description: 'Dental instruments, materials, implants, and related equipment.' },
  { code: 'EN', slug: 'ear-nose-throat', name: 'Ear, Nose, and Throat', description: 'Devices used in otolaryngology, hearing, airway, and related care.' },
  { code: 'GU', slug: 'gastroenterology-urology', name: 'Gastroenterology and Urology', description: 'Devices used for gastrointestinal and urinary-system diagnosis and treatment.' },
  { code: 'HO', slug: 'general-hospital', name: 'General Hospital', description: 'Hospital-use devices including many general-purpose patient-care products.' },
  { code: 'IM', slug: 'immunology', name: 'Immunology', description: 'Diagnostic tests and systems related to immune response and immunologic conditions.' },
  { code: 'MI', slug: 'microbiology', name: 'Microbiology', description: 'Laboratory devices and tests used to detect or identify microorganisms.' },
  { code: 'NE', slug: 'neurology', name: 'Neurology', description: 'Devices used for neurological diagnosis, monitoring, and treatment.' },
  { code: 'OB', slug: 'obstetrical-gynecological', name: 'Obstetrical and Gynecological', description: 'Devices used in obstetrics, gynecology, reproductive health, and neonatal care.' },
  { code: 'OP', slug: 'ophthalmic', name: 'Ophthalmic', description: 'Devices used for eye examination, vision correction, and ophthalmic procedures.' },
  { code: 'OR', slug: 'orthopedic', name: 'Orthopedic', description: 'Implants, instruments, braces, and systems for bones, joints, and musculoskeletal care.' },
  { code: 'PM', slug: 'physical-medicine', name: 'Physical Medicine', description: 'Rehabilitation, mobility, therapy, and physical-medicine devices.' },
  { code: 'RA', slug: 'radiology', name: 'Radiology', description: 'Diagnostic imaging, radiation therapy, and related radiological equipment.' },
  { code: 'SU', slug: 'general-plastic-surgery', name: 'General and Plastic Surgery', description: 'Surgical instruments, wound-care products, implants, and general surgical devices.' },
];

export const DEVICE_CLASSES = [
  { code: '1', slug: 'class-i', label: 'Class I', description: 'Generally lower-risk device types, subject to general controls and any applicable exemptions.' },
  { code: '2', slug: 'class-ii', label: 'Class II', description: 'Moderate-risk device types that generally require general and special controls.' },
  { code: '3', slug: 'class-iii', label: 'Class III', description: 'Higher-risk device types that may support or sustain life or present a potentially unreasonable risk.' },
];

export const RECALL_STATUSES = [
  { slug: 'ongoing', value: 'Ongoing', label: 'Ongoing' },
  { slug: 'completed', value: 'Completed', label: 'Completed' },
  { slug: 'terminated', value: 'Terminated', label: 'Terminated' },
];

export const YEARS = Array.from({ length: 12 }, (_, index) => String(new Date().getFullYear() - index));

export function panelBySlug(slug) {
  return PANELS.find((panel) => panel.slug === slug);
}

export function panelByCode(code) {
  return PANELS.find((panel) => panel.code === String(code || '').toUpperCase());
}

export function classBySlug(slug) {
  return DEVICE_CLASSES.find((item) => item.slug === slug);
}
