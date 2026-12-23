// Every fact on the site lives here. Edit this file, then run `node tools/build.mjs`.

export const site = {
  name: "RR Lifeora Multispeciality Hospital",
  short: "RR Lifeora",
  domain: "https://rrlifeorahospitals.com",
  email: "rrlifeora@gmail.com",
  // Google Apps Script web app URL that writes booking requests to the Google Sheet (see apps-script/README.md). Empty = WhatsApp only.
  formEndpoint: process.env.RR_FORM_ENDPOINT || "",
  founded: 2023,
  social: [
    { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61593677442428" },
    { name: "Instagram", url: "https://www.instagram.com/rr_lifeora_hospitals/" },
    { name: "Google", url: "https://share.google/vZH2TzhyC9O9jQfkS" },
    { name: "YouTube", url: "https://www.youtube.com/@RRadminLifeora" },
  ],
};

export const branches = [
  {
    id: "samayanallur", slug: "samayanallur", kind: "Main hospital", place: "Samayanallur",
    name: "RR Lifeora Multispeciality Hospital",
    street: "286/1, Gandhi Ground Street, Oormetchikulam", area: "Samayanallur", city: "Madurai", pin: "625402",
    phone: "+918148428978", phoneShow: "81484 28978",
    hours: "Open 24 hours, every day", hoursShort: "24×7", open24: true,
    map: "https://www.google.com/maps/place/RR+Multi+Speciality+Hospital+in+Samayanallur/data=!4m2!3m1!1s0x0:0x993f29a6fec4a20f?sa=X&ved=1t:2428&ictx=111",
    embed: "https://www.google.com/maps?q=RR+Multi+Speciality+Hospital+Samayanallur+Madurai&output=embed",
    wa: "Hello, I would like to enquire about RR Lifeora Multispeciality Hospital, Samayanallur.",
    gallery: "samayanallur",
    lines: ["ICU and operation theatre", "Inpatient wards and day care", "24×7 emergency", "Laboratory and scans", "Outpatient consultations"],
    note: "Our main hospital. Emergencies, admissions, surgery and intensive care are handled here, day and night.",
  },
  {
    id: "vilangudi", slug: "vilangudi", kind: "Clinic", place: "New Vilangudi", code: "RR1",
    name: "RR Lifeora Clinic",
    street: "5, Kamatchi Nagar, Nehruji Street", area: "New Vilangudi", city: "Madurai", pin: "625018",
    landmark: "Opposite Muthumariamman Kovil", geo: [9.9484193, 78.085887],
    phone: "+917708880338", phoneShow: "77088 80338",
    hours: "9 AM to 9 PM", hoursShort: "9 AM – 9 PM",
    map: "https://www.google.com/maps/place/RR+Care+Clinic/data=!4m2!3m1!1s0x0:0x2fc96eed2baeca86?sa=X&ved=1t:2428&ictx=111",
    embed: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d5720.762532226956!2d78.085887!3d9.9484193!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b00cf49dbb63a93%3A0x2fc96eed2baeca86!2sRR%20Care%20Clinic!5e1!3m2!1sen!2sin!4v1790375365127!5m2!1sen!2sin",
    wa: "Hello, I would like to enquire about RR Lifeora Clinic, New Vilangudi.",
    gallery: "vilangudi",
    lines: ["Doctor consultations", "Registration and pharmacy", "Dressing and minor procedures", "Observation beds"],
    note: "A neighbourhood clinic for consultations, follow-ups and everyday care, with its own pharmacy.",
  },
  {
    id: "hms-colony", slug: "hms-colony", kind: "Speciality clinic", place: "HMS Colony", code: "RR4",
    name: "RR Lifeora Speciality Clinic",
    street: "10/117, HMS Colony, Theni Main Road", area: "Viratipatthu", city: "Madurai", pin: "625016",
    phone: "+918667854267", phoneShow: "86678 54267",
    hours: "9 AM to 9 PM", hoursShort: "9 AM – 9 PM",
    map: "https://www.google.com/maps/search/?api=1&query=RR+Lifeora+Speciality+Clinic+HMS+Colony+Theni+Main+Road+Madurai",
    embed: "https://www.google.com/maps?q=10/117+HMS+Colony+Theni+Main+Road+Viratipatthu+Madurai+625016&output=embed",
    wa: "Hello, I would like to enquire about RR Lifeora Speciality Clinic, HMS Colony.",
    gallery: "hms",
    lines: ["Specialist consultations", "Day care", "Pharmacy", "Follow-up care"],
    note: "Specialists see patients here by appointment, with a day-care room for short treatments.",
  },
];

// The six ways people come to us (home page cards on the old site)
export const care = [
  { id: "everyday", title: "Everyday health concerns", short: "Fevers, infections, small injuries and the worries that won't wait.",
    body: "Common illnesses, minor injuries and sudden symptoms. A doctor listens, examines you and recommends treatment. Consultations and basic tests are available on the spot.", link: "departments.html#general-medicine" },
  { id: "diabetes", title: "Living with diabetes", short: "Regular reviews that keep your sugar, and your life, steady.",
    body: "We track your readings over time, review your blood sugar and talk through medicines, food, activity and the lab tests you need, so you stay well for the long run.", link: "departments.html#general-medicine" },
  { id: "emergency", title: "Emergency and hospital care", short: "Urgent care at Samayanallur, any hour of the day.",
    body: "Our team assesses urgent conditions quickly, stabilises, arranges the services you need and explains what happens next. When a different facility is better for you, we arrange the referral.", link: "departments.html#emergency" },
  { id: "surgery", title: "Surgery and second opinions", short: "Understand your options before anyone operates.",
    body: "We explain your diagnosis, the treatments available and their benefits and risks in plain words, so the decision you make about surgery is an informed one.", link: "departments.html#surgery" },
  { id: "referred", title: "Referred patients", short: "Sent by your doctor? We pick up where they left off.",
    body: "We read your records, earlier results and referral notes, arrange the right assessments, and keep your referring doctor informed so your care stays continuous.", link: "departments.html" },
  { id: "women-children", title: "Care for women and children", short: "From pregnancy to childhood, gentle and thorough.",
    body: "Check-ups, screening, gynaecology and paediatric consultations for women, newborns and children, with advice that fits your family.", link: "departments.html#obstetrics" },
];

export const departments = [
  { id: "general-medicine", name: "General Medicine & Diabetology", text: "Common and long-term conditions, with special attention to diabetes, blood pressure and lifelong health.", tags: ["Diabetes", "Hypertension", "Thyroid", "Chronic care"], service: "General Medicine" },
  { id: "orthopaedics", name: "Orthopaedics", text: "Bones, joints, muscles and movement, from injuries and fractures to joint surgery.", tags: ["Fractures", "Joint pain", "Arthritis", "Trauma care"], service: "Orthopaedics" },
  { id: "surgery", name: "General & Laparoscopic Surgery", text: "Assessment and surgery for common surgical conditions, with careful preparation before and follow-up after.", tags: ["General surgery", "Laparoscopic", "Pre-operative", "Post-operative"], service: "General Surgery" },
  { id: "obstetrics", name: "Obstetrics & Gynaecology", text: "Women's health through every stage: pregnancy, reproductive health, gynaecological conditions and prevention.", tags: ["Pregnancy care", "PMOS", "Women's health", "Menopause"], service: "Obstetrics & Gynecology" },
  { id: "paediatrics", name: "Paediatrics", text: "Care for babies and children, from common childhood illnesses and infections to growing up healthy.", tags: ["Infant care", "Child health", "Infections", "Paediatric care"], service: "Paediatrics" },
  { id: "cardiology", name: "Cardiology", text: "Assessment and follow-up for heart concerns and the risk factors that lead to them.", tags: ["Cardiac care", "Hypertension", "Heart health", "Risk assessment"], service: "Interventional Cardiology" },
  { id: "neurology", name: "Neurology", text: "Evaluation of conditions of the brain, nerves and nervous system.", tags: ["Headaches", "Vertigo", "Seizures", "Neuropathy"], service: "Neurosurgery" },
  { id: "nephrology", name: "Nephrology", text: "Kidney care and follow-up, including kidney problems that come with diabetes and high blood pressure.", tags: ["Kidney care", "Diabetes", "Hypertension", "Follow-up care"], service: "Nephrology" },
  { id: "gastro", name: "Gastroenterology", text: "Diagnosis and treatment for the stomach, intestines and liver.", tags: ["Digestive care", "Gastrointestinal", "Liver care"], service: "General Medicine" },
  { id: "emergency", name: "Emergency & Critical Care", text: "Round-the-clock urgent care: first assessment, stabilisation, monitoring and intensive care.", tags: ["24×7 emergency", "ICU support", "Monitoring", "Stabilisation"], service: "Emergency Medicine" },
  { id: "laboratory", name: "Laboratory Medicine", text: "Tests that guide diagnosis and treatment, health screening and ongoing monitoring.", tags: ["Lab tests", "Health screening", "Pre-operative", "Monitoring"], service: "General Medicine" },
];

// Services offered in the booking form (exactly as the old form)
export const services = ["General Medicine", "Women's Health", "Obstetrics & Gynecology", "Paediatrics", "Orthopaedics", "General Surgery", "Laparoscopic Surgery", "ENT", "Nephrology", "Anaesthesiology & Critical Care", "Intensive Care", "Physiotherapy", "Interventional Cardiology", "Medical Oncology", "Emergency Medicine", "Neurosurgery", "Preventive & Longevity Care"];

// group: used for the filter on the doctors page
export const doctors = [
  { id: "palanikumar", name: "Prof. Dr. Palanikumar", deg: "MBBS, MD", role: "Professor of Medicine", group: "Medicine", service: "General Medicine", branches: ["HMS Colony", "Samayanallur", "Vilangudi"], formName: null },
  { id: "divya", name: "Dr. Divya", deg: "MBBS, MBA", role: "Women's Health Consultant", group: "Women & children", service: "Women's Health", formName: null },
  { id: "hariharan", name: "Dr. Hariharan", deg: "MBBS, MS", role: "Orthopaedic Surgeon", group: "Bones & joints", service: "Orthopaedics", formName: "Dr.S.HARIKARAN M.S" },
  { id: "krishnarajan", name: "Dr. Krishnarajan", deg: "MBBS, MD", role: "Consultant Physician", group: "Medicine", service: "General Medicine", formName: "Dr P KRISHNARAJAN" },
  { id: "hari-krishnan", name: "Dr. Hari Krishnan", deg: "MBBS, MD", role: "Consultant Physician", group: "Medicine", service: "General Medicine", formName: "Dr. S. HARI KRISHNAN" },
  { id: "shanmuganathan", name: "Dr. Shanmuganathan", deg: "MBBS, MD, DM", role: "Nephrologist", group: "Specialists", service: "Nephrology", formName: "Dr V. SHANMUGANATHAN",
    bio: "Consultant nephrologist in Madurai with more than 18 years of kidney care. He treats complex kidney conditions, manages dialysis and prepares patients for transplant." },
  { id: "sethukannan", name: "Dr. Sethukannan", deg: "MBBS, MH", role: "Laparoscopic Surgeon", group: "Surgery", service: "Laparoscopic Surgery", formName: "Dr Sethu Kannan R" },
  { id: "gowtham-pandian", name: "Dr. Gowtham Pandian", deg: "MBBS, MS", role: "General Surgeon", group: "Surgery", service: "General Surgery", formName: "Dr. GOWTHAM PANDIAN" },
  { id: "joseph-arul-prasath", name: "Dr. Joseph Arul Prasath", deg: "MBBS, MD, FIPM, FICC", role: "Anaesthesiology & Critical Care", group: "Critical care", service: "Anaesthesiology & Critical Care", formName: "Dr. Joseph Arun Prasath", noPhoto: true },
  { id: "murugan", name: "Dr. Murugan", deg: "MBBS, MS", role: "ENT Surgeon", group: "Surgery", service: "ENT", formName: "Dr. N. Murugan" },
  { id: "sonia", name: "Dr. Sonia", deg: "MBBS, MS (OG)", role: "Obstetrics & Gynaecology Consultant", group: "Women & children", service: "Obstetrics & Gynecology", formName: "Dr. Sonia" },
  { id: "chandraprakash", name: "Dr. Chandraprakash", deg: "MBBS, MS", role: "General Surgeon", group: "Surgery", service: "General Surgery", formName: "Dr. B. Chandraprakaash" },
  { id: "gurukrishna", name: "Dr. Gurukrishna", deg: "MBBS, DNB", role: "Orthopaedic Surgeon", group: "Bones & joints", service: "Orthopaedics", formName: "Dr. K. Gurukrishna" },
  { id: "karthik-sandar", name: "Dr. Karthik Sandar", deg: "MBBS, DCH", role: "Paediatrician", group: "Women & children", service: "Paediatrics", formName: "Dr. S.V. Karthik Santhar" },
  { id: "sivaraman", name: "Dr. Sivaraman", deg: "MBBS, MS, MCh", role: "Orthopaedic Surgeon", group: "Bones & joints", service: "Orthopaedics", formName: "Dr. Sivaramman" },
  { id: "navaneethan", name: "Dr. Navaneethan", deg: "BPT, MPT", role: "Physiotherapist", group: "Bones & joints", service: "Physiotherapy", formName: "G Navaneethan" },
  { id: "avinash", name: "Dr. Avinash", deg: "MBBS, MD", role: "Anaesthesiologist & Intensivist", group: "Critical care", service: "Intensive Care", formName: "Dr. V. Avinosh" },
  { id: "jagadeesh-kumar", name: "Dr. Jagadeesh Kumar", deg: "MBBS, MS", role: "General & Laparoscopic Surgeon", group: "Surgery", service: "Laparoscopic Surgery", formName: "Dr. Jegadhes Kumar" },
  { id: "renganathan", name: "Dr. Renganathan", deg: "MBBS, MS", role: "General Consultant", group: "Surgery", service: "General Surgery", formName: "Dr. M. Renganathan" },
  { id: "ilamaaran", name: "Dr. Ilamaaran", deg: "MBBS, MD, DM", role: "Interventional Cardiologist", group: "Specialists", service: "Interventional Cardiology", formName: null },
  { id: "loganathan", name: "Dr. Loganathan", deg: "MBBS, MD, DM", role: "Medical Oncologist", group: "Specialists", service: "Medical Oncology", formName: null },
  { id: "karthik-kumar", name: "Dr. Karthik Kumar", deg: "MBBS, MD", role: "Emergency Medicine", group: "Critical care", service: "Emergency Medicine", formName: null },
  { id: "jayaprakash", name: "Dr. Jayaprakash", deg: "MBBS, MS, MCh", role: "Neurosurgeon", group: "Specialists", service: "Neurosurgery", formName: null },
  { id: "thavamani", name: "Dr. Thavamani", deg: "MBBS, MD", role: "Consultant Physician", group: "Medicine", service: "General Medicine", formName: null },
  { id: "narmadha", name: "Dr. Narmadha", deg: "MBBS", role: "Chief Medical Officer", group: "Medicine", service: "General Medicine", formName: null },
  { id: "navaneeth", name: "Dr. Navaneeth", deg: "MBBS, MD", role: "Preventive & Longevity Consultant", group: "Medicine", service: "Preventive & Longevity Care", formName: null },
];

export const facilities = [
  { name: "ICU", tag: "Critical care", text: "Close monitoring and critical care for patients who need it most." },
  { name: "Operation theatre", tag: "Surgical care", text: "Surgical procedures carried out by qualified surgeons and anaesthetists." },
  { name: "Inpatient ward", tag: "Inpatient care", text: "Admission for observation, treatment and recovery." },
  { name: "Day care", tag: "Day-care services", text: "Planned treatments and procedures that don't need an overnight stay." },
  { name: "Emergency department", tag: "24×7 emergency", text: "Assessment and treatment for urgent medical needs, at any hour." },
  { name: "Outpatient department", tag: "Outpatient care", text: "Consultations, examinations and treatment without admission." },
  { name: "Laboratory", tag: "Blood tests", text: "Diagnostic tests that guide treatment and track your progress." },
  { name: "Scans and imaging", tag: "Scanning", text: "Imaging that helps your doctors see clearly and decide well." },
];

export const support = [
  { name: "Reception and registration", text: "Your first stop: registration, enquiries and finding your way.", tags: ["Registration", "Patient assistance", "Enquiries", "Guidance"] },
  { name: "Medical records (MRD)", text: "Keeps every patient's records complete, organised and ready when needed.", tags: ["Medical records", "Documentation", "Patient files", "Data management"] },
  { name: "Pharmacy", text: "Prescribed medicines, dispensed with care and clear instructions.", tags: ["Medicines", "Prescriptions", "Medication support", "Dispensing"] },
  { name: "Billing and accounts", text: "Bills, payments, invoices and help with account questions.", tags: ["Billing", "Payments", "Invoices", "Accounts"] },
  { name: "HR and administration", text: "Staffing, coordination and the daily running of the hospital.", tags: ["HR management", "Staffing", "Administration", "Operations"] },
  { name: "Nursing", text: "Continuous nursing care and monitoring through your whole stay.", tags: ["Patient care", "Monitoring", "Nursing support", "Ward care"] },
  { name: "Housekeeping", text: "Clean, hygienic rooms and common areas, every day.", tags: ["Cleanliness", "Hygiene", "Patient areas", "Sanitation"] },
  { name: "Biomedical", text: "Maintains medical equipment so it is safe and works when it matters.", tags: ["Medical equipment", "Maintenance", "Safety", "Technical support"] },
  { name: "Ambulance and transport", text: "Transport for emergencies, transfers and essential journeys.", tags: ["Ambulance", "Patient transport", "Emergency support", "Transfers"] },
];

export const gallery = [
  { src: "samayanallur-emergency", alt: "Emergency room entrance with a bed ready and a wheelchair at the door, Samayanallur hospital", g: "samayanallur", w: 843, h: 1500 },
  { src: "samayanallur-icu", alt: "ICU entrance, Samayanallur hospital", g: "samayanallur", w: 1200, h: 1150 },
  { src: "samayanallur-monitor", alt: "Patient monitor and infusion pump beside an ICU bed, Samayanallur hospital", g: "samayanallur", w: 840, h: 839 },
  { src: "samayanallur-theatre", alt: "Operation theatre with table and imaging equipment, Samayanallur hospital", g: "samayanallur", w: 1500, h: 795 },
  { src: "samayanallur-theatre-door", alt: "Operation theatre entrance, Samayanallur hospital", g: "samayanallur", w: 899, h: 1150 },
  { src: "samayanallur-analyser", alt: "Blood chemistry analyser in the laboratory, Samayanallur hospital", g: "samayanallur", w: 1480, h: 900 },
  { src: "samayanallur-urine", alt: "Urine analyser in the laboratory, Samayanallur hospital", g: "samayanallur", w: 787, h: 810 },
  { src: "vilangudi-front", alt: "RR Lifeora Clinic signboard and entrance, New Vilangudi", g: "vilangudi", w: 1500, h: 844 },
  { src: "vilangudi-waiting", alt: "Waiting area with the doctors' board, New Vilangudi clinic", g: "vilangudi", w: 844, h: 1500 },
  { src: "vilangudi-registration", alt: "Registration desk, New Vilangudi clinic", g: "vilangudi", w: 844, h: 1500 },
  { src: "vilangudi-consulting", alt: "Consulting room, New Vilangudi clinic", g: "vilangudi", w: 844, h: 1500 },
  { src: "vilangudi-pharmacy", alt: "Pharmacy counter, New Vilangudi clinic", g: "vilangudi", w: 844, h: 1500 },
  { src: "vilangudi-dressing", alt: "Dressing and examination room, New Vilangudi clinic", g: "vilangudi", w: 844, h: 1500 },
  { src: "vilangudi-beds", alt: "Observation bed with IV stand, New Vilangudi clinic", g: "vilangudi", w: 1500, h: 844 },
  { src: "vilangudi-ward", alt: "Observation room with two beds, New Vilangudi clinic", g: "vilangudi", w: 1500, h: 844 },
  { src: "hms-front", alt: "RR Lifeora Speciality Clinic entrance, HMS Colony", g: "hms", w: 844, h: 1500 },
  { src: "hms-waiting", alt: "Waiting hall with day-care and consultation doors, HMS Colony clinic", g: "hms", w: 844, h: 1500 },
  { src: "hms-consulting", alt: "Consultation room, HMS Colony clinic", g: "hms", w: 844, h: 1500 },
  { src: "hms-consulting-2", alt: "Second consultation room, HMS Colony clinic", g: "hms", w: 844, h: 1500 },
  { src: "hms-daycare", alt: "Day-care beds, HMS Colony clinic", g: "hms", w: 844, h: 1500 },
  { src: "hms-dressing", alt: "Dressing room, HMS Colony clinic", g: "hms", w: 844, h: 1500 },
  { src: "hms-pharmacy", alt: "Pharmacy, HMS Colony clinic", g: "hms", w: 844, h: 1500 },
];
