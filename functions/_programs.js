// 🎓 The training programs whose records live in the shared course KV (COURSE_KV), in one place.
//
// Revoking a trainee follows this list: Users → Revoke wipes their records in every program here (_purge.js), and
// Program Access → Revoke / Suspend puts them on that program's block list (_ft-block.js programBlock). So a NEW program
// is covered the day it is added here, as long as its Worker keeps the contract in COURSE-PROGRAMS.md:
//   • its trainees at <prefix>trainee:<id>, the id being their name and batch slugged (name--batch), and the rest of
//     their records at <prefix><kind>:<id>;
//   • and it honors <prefix>access:blocked (the code to copy is in COURSE-PROGRAMS.md).
// topic: the Portal's topic key (topics table, Program Access); prefix: the program Worker's KV prefix ('' for EA / PA).
// (A new program also goes in launch.js, programs.html, program-progress.js and _attendance.js: see COURSE-PROGRAMS.md.)
export const COURSE_PROGRAMS = [
    { topic: 'STANDARD TRAINING', id: 'ft', label: 'Standard Foundational Training', prefix: 'ft:' },
    { topic: 'EA  PA TRAINING-OUTSOURCED MANP', id: 'eapa', label: 'EA / PA Training', prefix: '' },
    { topic: 'CM TRAINING', id: 'cm', label: 'Case Management Training', prefix: 'cm:' },
    { topic: 'PROPERTY DAMAGE', id: 'pd', label: 'PD Claims Training', prefix: 'pd:' },
    { topic: 'MEDSUM AND DEMAND', id: 'md', label: 'Medsum & Demand Training', prefix: 'md:' },
    { topic: 'LIEN NEGOTIATION', id: 'ln', label: 'Lien Negotiator Training', prefix: 'ln:' },
    { topic: 'SETTLEMENTS CLOSING', id: 'cs', label: 'Settlement and Liens Specialist Training', prefix: 'cs:' },
    { topic: 'HEALTH SUBRO', id: 'hs', label: 'Health Subrogation Training', prefix: 'hs:' },
    { topic: 'LIEN VERIFICATION', id: 'lv', label: 'Lien Verification Training', prefix: 'lv:' },
    { topic: 'IMMIGRATION LAW', id: 'il', label: 'Immigration Law Training', prefix: 'il:' },
    { topic: 'FAMILY LAW', id: 'fl', label: 'Family Law Training', prefix: 'fl:' },
    { topic: 'INTELLECTUAL PROPERTY LAW', id: 'ip', label: 'Intellectual Property Law Training', prefix: 'ip:' },
    { topic: 'BUSINESS LAW', id: 'bl', label: 'Business Law Training', prefix: 'bl:' },
    { topic: 'REAL ESTATE LAW', id: 're', label: 'Real Estate Law Training', prefix: 're:' },
    { topic: 'BOOKKEEPING', id: 'bk', label: 'Bookkeeping Training', prefix: 'bk:' },
    { topic: 'ESTATE PLANNING', id: 'ep', label: 'Estate Planning Law Training', prefix: 'ep:' },
    { topic: 'MASS TORT', id: 'mt', label: 'Mass Tort Training', prefix: 'mt:' },
    { topic: 'FREE UPSKILL PROGRAMS', id: 'comm', label: 'Communication Mastery Training', prefix: 'comm:' },
    // 🧑‍💼 staff editions (staff: true): the self-paced copies for LSH staff, with nothing a trainer runs (STAFF_TOPICS below)
    { topic: 'STAFF FOUNDATIONAL', id: 'ftstaff', label: 'Foundational Training (Staff)', prefix: 'ftstaff:', staff: true },
    { topic: 'STAFF BUSINESS LAW', id: 'blstaff', label: 'Business Law Training (Staff)', prefix: 'blstaff:', staff: true },
    { topic: 'STAFF ESTATE PLANNING', id: 'epstaff', label: 'Estate Planning Law Training (Staff)', prefix: 'epstaff:', staff: true },
    { topic: 'STAFF FAMILY LAW', id: 'flstaff', label: 'Family Law Training (Staff)', prefix: 'flstaff:', staff: true },
    { topic: 'STAFF MASS TORT', id: 'mtstaff', label: 'Mass Tort Training (Staff)', prefix: 'mtstaff:', staff: true },
    { topic: 'STAFF REAL ESTATE LAW', id: 'restaff', label: 'Real Estate Law Training (Staff)', prefix: 'restaff:', staff: true },
    { topic: 'STAFF HEALTH SUBRO', id: 'hsstaff', label: 'Health Subrogation Training (Staff)', prefix: 'hsstaff:', staff: true },
    { topic: 'STAFF LIEN NEGOTIATION', id: 'lnstaff', label: 'Lien Negotiator Training (Staff)', prefix: 'lnstaff:', staff: true },
    { topic: 'STAFF LIEN VERIFICATION', id: 'lvstaff', label: 'Lien Verification Training (Staff)', prefix: 'lvstaff:', staff: true },
    { topic: 'STAFF SETTLEMENTS CLOSING', id: 'csstaff', label: 'Settlement and Liens Specialist Training (Staff)', prefix: 'csstaff:', staff: true },
    { topic: 'STAFF BOOKKEEPING', id: 'bkstaff', label: 'Bookkeeping Training (Staff)', prefix: 'bkstaff:', staff: true },
    { topic: 'STAFF FREE UPSKILL PROGRAMS', id: 'commstaff', label: 'Communication Mastery Training (Staff)', prefix: 'commstaff:', staff: true },
    { topic: 'STAFF EA  PA TRAINING-OUTSOURCED MANP', id: 'eapastaff', label: 'EA / PA Training (Staff)', prefix: 'eapastaff:', staff: true },
    { topic: 'STAFF CM TRAINING', id: 'cmstaff', label: 'Case Management Training (Staff)', prefix: 'cmstaff:', staff: true },
    { topic: 'STAFF PROPERTY DAMAGE', id: 'pdstaff', label: 'PD Claims Training (Staff)', prefix: 'pdstaff:', staff: true },
    { topic: 'STAFF MEDSUM AND DEMAND', id: 'mdstaff', label: 'Medsum & Demand Training (Staff)', prefix: 'mdstaff:', staff: true },
    { topic: 'STAFF INTELLECTUAL PROPERTY LAW', id: 'ipstaff', label: 'Intellectual Property Law Training (Staff)', prefix: 'ipstaff:', staff: true },
    { topic: 'STAFF IMMIGRATION LAW', id: 'ilstaff', label: 'Immigration Law Training (Staff)', prefix: 'ilstaff:', staff: true },
    // (their trainee tracks are free and open to everyone, so they keep no program records and aren't in this list: launch.js SSO_TOOLS)
    { topic: 'STAFF WEBSITE MANAGEMENT', id: 'webstaff', label: 'Website Management (Staff)', prefix: 'webstaff:', staff: true },
    { topic: 'STAFF SOCIAL MEDIA MANAGEMENT', id: 'socialstaff', label: 'Social Media Management (Staff)', prefix: 'socialstaff:', staff: true },
    { topic: 'STAFF AI PROFICIENCY TRAINING', id: 'aistaff', label: 'AI Proficiency Training (Staff)', prefix: 'aistaff:', staff: true },
    { topic: 'STAFF CLIENT INTERVIEW PREP', id: 'clientstaff', label: 'Client Matching Essentials (Staff)', prefix: 'clientstaff:', staff: true }
];
// The staff editions' topics. They aren't in topics_seed.sql: /api/topics adds a missing one to the topics table the first time
// an admin opens it. Only admins, and people an admin has granted one, are sent it: a trainee never sees it and can't request it.
export const STAFF_TOPICS = COURSE_PROGRAMS.filter(p => p.staff).map(p => ({ key: p.topic, name: p.label, sort_order: 90 }));
