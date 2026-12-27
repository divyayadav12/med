const img = (name) => `https://advance.softy.care/assets/real/${name}`;

const content = [
  // Modules
  { type:'module', title:'OPD & EMR', subtitle:'Appointment · Queue · Prescription', description:'Token, doctor queue, history, prescription and test orders from one screen.', image:img('Medonext-HMS-dashboard-1-e1760608856179.png'), order:1 },
  { type:'module', title:'IPD & Ward', subtitle:'Beds · Nursing · Rounds', description:'Bed status, nursing notes, doctor rounds and charges stay connected during admission.', image:img('Benefits-at-a-Glance-1st-e1761657072978.png'), order:2 },
  { type:'module', title:'Laboratory', subtitle:'Barcode · Analyser · Reports', description:'Barcode samples move to the lab and reports return directly to the patient record.', image:img('brain.webp'), order:3 },
  { type:'module', title:'Pharmacy', subtitle:'Stock · Expiry · Barcode Billing', description:'Prescriptions reach the counter while stock and expiry update with every dispense.', image:img('Pharmacy-Management-150x150.png'), order:4 },
  { type:'module', title:'Billing & Finance', subtitle:'GST · Insurance · Collections', description:'OPD/IPD billing, multi-payment, discounts, insurance and audit-ready collection reports.', image:img('Benefits-at-a-Glance-2nd-e1761657107120.png'), order:5 },
  { type:'module', title:'Radiology', subtitle:'Imaging · Templates · Review', description:'Image uploads, report templates, voice-to-text and doctor review in one workflow.', image:img('target.webp'), order:6 },
  { type:'module', title:'HR & Staff', subtitle:'Attendance · Payroll · Roles', description:'Attendance, shifts, payroll, leave and role permissions for every department.', image:img('globe.webp'), order:7 },
  { type:'module', title:'AI Analytics', subtitle:'MIS · KPI · Prediction', description:'Revenue, occupancy, patient flow and department load with predictive alerts.', image:img('art.webp'), order:8 },
  { type:'module', title:'Mobile Apps', subtitle:'Doctor · Patient · Management', description:'Separate mobile experiences with critical alerts and reporting on the move.', image:img('Medonext-HMS-mobile-login-1-e1760610516991.png'), order:9 },

  // Products
  { type:'product', title:'MedoNext HMS', subtitle:'Complete hospital system', description:'All core modules integrated with mobile apps for hospitals of every size.', image:img('HMS-150x150.png'), order:1 },
  { type:'product', title:'Laboratory Management', subtitle:'Pathology & diagnostics', description:'Analyser integration, barcode workflow and fast, accurate report delivery.', image:img('brain.webp'), order:2 },
  { type:'product', title:'Pharmacy Management', subtitle:'Single & multi-location', description:'Cloud pharmacy with barcode selling, expiry alerts and full stock control.', image:img('Pharmacy-Management-150x150.png'), order:3 },
  { type:'product', title:'Clinic Management', subtitle:'For small clinics', description:'Cost-effective clinic software that runs on any device, anywhere.', image:img('Clinic-Management-150x150.png'), order:4 },
  { type:'product', title:'Blood Bank', subtitle:'Donor to issue', description:'Donor records, requisitions, component expiry, cross-matching and stock.', image:img('Blood-Bank-150x150.png'), order:5 },
  { type:'product', title:'SoftyCare · Jourlix · Smart HR', subtitle:'AI clinic + HR suite', description:'Fast AI EMR, doctor earnings diary, attendance, roles and payroll.', image:img('globe.webp'), order:6 },

  // Gallery
  { type:'gallery', title:'Owner Dashboard', subtitle:'Real product screen', description:'Occupancy, collections and department load in real time.', image:img('Medonext-HMS-dashboard-1-e1760608856179.png'), order:1 },
  { type:'gallery', title:'Mobile App Login', subtitle:'Doctor · Patient · Management', description:'Secure mobile access for every role in the hospital.', image:img('Medonext-HMS-mobile-login-1-e1760610516991.png'), order:2 },
  { type:'gallery', title:'Benefits at a Glance', subtitle:'Why hospitals choose MedoNext', description:'Efficiency and accuracy across every department.', image:img('Benefits-at-a-Glance-1st-e1761657072978.png'), order:3 },
  { type:'gallery', title:'Connected Workflow', subtitle:'One patient record', description:'Reception to discharge without repeated data entry.', image:img('Benefits-at-a-Glance-2nd-e1761657107120.png'), order:4 },

  // Hospitals (names/images as published on the source site)
  ...[
    ['Aashirwad Hospital','aashirwad-1.webp'],['Hinduja','adhinduja.webp'],['DNS Hospital','DNS-2.webp'],
    ['Gokuldas Hospital','gokuldas.webp'],['Jabalpur Hospital','jabalpur.webp'],['Krishna Hospital','krishna.webp'],
    ['Medanta','medanta.png'],['Mediplus','mediplus.webp'],['Patel Hospital','patel.webp'],
    ['Sparsh Hospital','sparsh.webp'],['Suyash Hospital','suyash.webp']
  ].map(([title,file],i)=>({ type:'hospital', title, subtitle:'Hospital on MedoNext', description:'', image:img(file), order:i+1 })),

  // Team
  ...[
    ['Mr. Akhilesh Gour','Founder / Director','Akhilesh-Gour-Director-208x208.webp'],
    ['Mr. Vinod Khandelwal','Director','Vinod-Khandelwal-Director-208x208.webp'],
    ['Mr. Vedansh Khandelwal','Chief Operating Officer','Vedansh-Khandelwal-Director-208x208.webp'],
    ['Anuj Chaturvedi','Digital Marketing Head','Anuj-Chaturvedi-Digital-Marketing-Head-208x208.webp'],
    ['Anshul Saraswat','Senior Business Manager','Anshul-Saraswat-Senior-Business-Manager-208x208.webp'],
    ['Meher Deepak Maity','Project Manager','MEHER-DEEPAK-MAITY-Project-Manager-208x208.webp'],
    ['Mayank Gupta','Senior Developer','MAYANK-GUPTA-Senior-Developer-208x208.webp'],
    ['Bal Mukund Jayswal','Senior Developer','BAL-MUKUND-JAYSWAL-Senior-Developer-208x208.webp'],
    ['Prashant Virlay','Support Manager','PRASHANT-VIRLAY-Support-Manager-208x208.webp'],
    ['Praveen Dodke','Junior Developer','PRAVEEN-DODKE-Junior-Developer-208x208.webp'],
    ['Vishal Sharma','Junior Developer','VISHAL-SHARMA-Junior-Developer-1-208x208.webp'],
    ['Arpit Pandey','Junior Developer','ARPIT-PANDEY-Junior-Developer-1-208x208.webp']
  ].map(([title,subtitle,file],i)=>({ type:'team', title, subtitle, description:'', image:img(file), order:i+1 }))
];

const reviews = [
  { name:'Hospital Administrator', role:'Administrator', facilityType:'Multi-specialty hospital', rating:5, message:'Reception, laboratory and billing finally read the same patient record. The owner dashboard answers occupancy and collection questions in seconds.', approved:true },
  { name:'Pharmacy Head', role:'Pharmacy Head', facilityType:'Hospital pharmacy', rating:5, message:'Expiry alerts and barcode billing made peak-hour counters calmer and stock control much easier.', approved:true },
  { name:'Doctor', role:'Consultant', facilityType:'Clinic group', rating:5, message:'Prescription, history and lab orders on one screen means less paperwork and more time with patients.', approved:true }
];

module.exports = { content, reviews };
