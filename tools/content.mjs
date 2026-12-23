// Words for the department pages and the "what's troubling you" list.
// Clinical wording here must be approved by a doctor before it goes live.
// Doctor ids refer to tools/data.mjs.

export const dept = {
  "general-medicine": {
    form: "drop", people: "General physician and diabetes care", ask: "My sugar is high",
    line: "Fever that won't settle, sugar that won't come down, blood pressure that worries you. Start here.",
    title: "General Physician & Diabetes Doctor in Madurai", doctors: ["palanikumar", "krishnarajan", "hari-krishnan", "thavamani", "narmadha", "navaneeth"],
    see: ["Fever, infections and lasting tiredness", "Diabetes: first diagnosis, high or low sugar, yearly checks", "High blood pressure", "Thyroid problems", "Several long-term conditions that need one doctor watching all of them"],
    now: ["Drowsiness, confusion or fast breathing in someone with diabetes", "Very low sugar that does not improve after taking something sweet", "High fever with a stiff neck, a new rash or breathlessness"],
    first: "The doctor goes through your symptoms, your medicines and any old reports, then examines you. If you have diabetes, bring your sugar readings. Ask when you call whether you should come fasting for a blood test.",
    faq: [["How often should I have my diabetes reviewed?", "Many people are seen about every three months until their readings are steady, then less often. Your doctor will set the gap that suits you."], ["Should I stop my tablets before a blood test?", "Do not stop any medicine on your own. Ask us when you book."]],
  },
  orthopaedics: {
    form: "bone", people: "Bone, joint and fracture care", ask: "My knee, back or bone hurts",
    line: "A fall, a swollen knee, a back that complains every morning. We look at the bone, the joint and how you move.",
    title: "Orthopaedic Doctor in Madurai: Bone & Joint Care", doctors: ["hariharan", "gurukrishna", "sivaraman", "navaneethan"],
    see: ["Fractures, sprains and sports injuries", "Knee, hip and shoulder pain", "Back and neck pain", "Arthritis and stiff joints", "Physiotherapy and getting your movement back"],
    now: ["A bone that looks bent, or a wound over a broken bone", "An injured arm or leg that turns cold, pale or numb", "Back pain with new leg weakness, or loss of bladder or bowel control"],
    first: "We ask how it started, watch you move, and examine the joint. An X-ray or scan is advised only if it will change your treatment. Wear loose clothes and bring earlier films.",
    faq: [["Will I need surgery for knee pain?", "Most knee pain is first treated without surgery, with exercise, medicines and physiotherapy. If surgery is worth discussing, we explain why and what the other choices are."], ["Can I see a physiotherapist here?", "Yes. Our physiotherapist works alongside the orthopaedic doctors."]],
  },
  surgery: {
    form: "needle", people: "General and laparoscopic surgery", ask: "I was told I need surgery",
    line: "Before anyone operates, you should know what is wrong, what the choices are, and what happens after.",
    title: "General & Laparoscopic Surgeon in Madurai", doctors: ["sethukannan", "gowtham-pandian", "chandraprakash", "jagadeesh-kumar", "renganathan"],
    see: ["Hernia, gallstones and appendix problems", "Lumps and swellings", "Piles, fissure and fistula", "Wounds that are slow to heal", "A second opinion on an operation you have been advised"],
    now: ["Sudden, severe tummy pain", "A hernia that turns hard, painful or will not go back in", "Fever, spreading redness or bleeding after an operation"],
    first: "The surgeon examines you and reads your scans and reports. You will hear what the operation is for, the other options, the risks, and how long recovery takes. Bring every report you have.",
    faq: [["What is laparoscopic surgery?", "Surgery through small cuts, using a camera. For many operations it means less pain and a shorter stay, but it does not suit everyone. The surgeon will tell you if it suits you."], ["Can I come only for a second opinion?", "Yes. Bring your reports and scans. Asking does not commit you to surgery here."]],
  },
  obstetrics: {
    form: "baby", people: "Pregnancy and women's health", ask: "I'm expecting, or have period trouble",
    line: "From the first missed period to menopause, with a doctor who has time for the question you nearly didn't ask.",
    title: "Gynaecologist in Madurai: Pregnancy & Women's Health", doctors: ["sonia", "divya"],
    see: ["Pregnancy check-ups", "Irregular, painful or heavy periods", "PMOS (earlier called PCOS)", "Planning a pregnancy", "Menopause"],
    now: ["Bleeding, severe pain or leaking fluid in pregnancy", "The baby moving less than usual", "Severe headache, blurred vision or fits in pregnancy"],
    first: "A private conversation about your health and your cycle, then an examination only if it is needed and you agree. Bring your scan reports and antenatal card if you are pregnant.",
    faq: [["When should I have my first pregnancy check-up?", "As soon as you know you are pregnant, ideally within the first three months."], ["Is PMOS the same as PCOS?", "Yes. PMOS is the newer name for the condition most people know as PCOS or PCOD."]],
  },
  paediatrics: {
    form: "teddy", people: "Children and babies", ask: "My child is unwell",
    line: "Small patients, worried parents. We look after both.",
    title: "Child Specialist (Paediatrician) in Madurai", doctors: ["karthik-sandar"],
    see: ["Fever, cough and cold", "Loose motions and vomiting", "Feeding and weight gain", "Growth and development checks", "Skin rashes and repeated infections"],
    now: ["Any fever in a baby under three months", "Fast or difficult breathing, or blue lips", "A child who is very drowsy, has a fit, or cannot keep fluids down"],
    first: "The doctor watches your child, listens to you, and examines them on your lap if that is easier. Bring the vaccination card and any medicine you have already given.",
    faq: [["My baby has a fever at night. Should I wait until morning?", "If your baby is under three months, or is drowsy, breathless or not feeding, do not wait. Call us and come straight in."], ["What should I bring?", "The vaccination card, medicines already given, and something your child finds comforting."]],
  },
  cardiology: {
    form: "heart", fx: "beat", people: "Heart care", ask: "My chest feels tight",
    line: "If your chest hurts right now, stop reading and call us. For everything else, let's look at your heart properly.",
    title: "Cardiologist in Madurai: Heart Care", doctors: ["ilamaaran"],
    see: ["Chest discomfort when you walk or climb", "Breathlessness or swollen feet", "A racing or uneven heartbeat", "High blood pressure and cholesterol", "Follow-up after a heart attack, stent or bypass"],
    now: ["Chest pain or pressure lasting more than a few minutes", "Pain spreading to the arm, jaw or back, with sweating", "Sudden breathlessness or fainting"],
    first: "The cardiologist asks what brings the symptom on, checks your pulse and blood pressure, listens to your heart and decides which heart tests you need. Bring old ECGs and your list of medicines.",
    faq: [["How do I know if chest pain is serious?", "You often can't tell at home, and that is the reason to call. Treat any new chest pain lasting more than a few minutes as an emergency."], ["Heart trouble runs in my family. Should I be checked?", "It is worth a visit, especially if you smoke or have diabetes, high blood pressure or high cholesterol."]],
  },
  neurology: {
    form: "brain", people: "Brain, spine and nerves", ask: "Headaches, giddiness or numbness",
    line: "Headache, giddiness, fits, a hand that tingles. The nervous system gives clues, and we follow them.",
    title: "Brain, Spine & Nerve Care in Madurai", doctors: ["jayaprakash"],
    see: ["Headaches that keep coming back", "Vertigo and giddiness", "Fits (seizures)", "Numbness, tingling or burning feet", "Back or neck pain that travels down an arm or leg"],
    now: ["A drooping face, weak arm or slurred speech", "The worst headache of your life, coming on suddenly", "A fit lasting more than five minutes, or a head injury with vomiting or drowsiness"],
    first: "Expect a careful conversation, then simple tests of strength, balance, reflexes and feeling. Scans come afterwards, if they are needed. A family member who has seen the fits or spells is a great help.",
    faq: [["What should I do if someone may be having a stroke?", "Note the time it began and get them to hospital at once. Do not give food, water or tablets. Call us on the way."], ["Do I need a scan for a headache?", "Most headaches do not need one. The doctor will advise a scan if your history or examination points to it."]],
  },
  nephrology: {
    form: "kidneys", people: "Kidney care", ask: "I have a kidney problem",
    line: "Kidneys rarely complain early. A simple test, taken in time, protects them for years.",
    title: "Nephrologist in Madurai: Kidney Care", doctors: ["shanmuganathan"],
    see: ["High creatinine or protein in the urine", "Kidney disease with diabetes or high blood pressure", "Swelling of the face or feet", "Advice about dialysis", "Preparing for a kidney transplant"],
    now: ["Passing very little urine or none", "Breathlessness with swelling", "Fever, chills or bleeding in someone on dialysis"],
    first: "The nephrologist reads your past creatinine and urine reports side by side, because the trend matters more than one number. Bring all of them, and every medicine you take, including painkillers.",
    faq: [["Can kidney disease be reversed?", "Some causes can be treated fully. With others, the aim is to slow the damage and keep you well for as long as possible. Finding it early makes the biggest difference."], ["Are painkillers bad for my kidneys?", "Some are, particularly if your kidneys are already weak. Check with us before taking them regularly."]],
  },
  gastro: {
    form: "stomach", people: "Stomach, bowel and liver", ask: "Stomach pain or acidity",
    line: "Acidity, bloating, a tummy that has its own opinions. Most of it can be sorted out once we know why.",
    title: "Stomach & Liver Care in Madurai", doctors: [],
    see: ["Acidity, heartburn and bloating", "Stomach pain that keeps returning", "Constipation or loose motions", "Fatty liver and jaundice", "Trouble swallowing"],
    now: ["Vomiting blood, or black, tar-like stools", "Severe tummy pain that does not ease", "Yellow eyes with fever or confusion"],
    first: "We ask about food, timing and habits, then examine your tummy. Blood tests, a scan or a referral follow if they will help. Note down what you eat for two or three days before you come.",
    faq: [["I take acidity tablets every day. Is that all right?", "Not without a review. Daily tablets can hide a problem that needs treating."], ["Which doctor will I see?", "Call before you come and reception will tell you who is seeing patients for stomach and liver problems that day."]],
  },
  emergency: {
    form: "pulse", fx: "sweep", people: "Emergency and intensive care", ask: "It's an emergency",
    line: "Day or night, call and come. We will be getting ready while you are on the road.",
    title: "24-Hour Emergency Hospital in Samayanallur, Madurai", doctors: ["karthik-kumar", "avinash", "joseph-arul-prasath"],
    see: ["Chest pain and breathlessness", "Accidents, falls and injuries", "Stroke and fits", "High fever, severe pain or heavy bleeding"],
    now: ["Someone who is unconscious or not breathing normally", "Chest pain, or a drooping face and slurred speech", "Bleeding that will not stop"],
    first: "The sickest patient is always seen first. We assess and stabilise, tell the family what is happening, and arrange a transfer if another hospital can do more. Bring the patient's medicines if you can grab them.",
    faq: [["Is the emergency department really open all night?", "Yes. Our main hospital in Samayanallur is open 24 hours, every day of the year. The two clinics are not emergency centres."], ["Should I call or just come?", "Call 81484 28978 on the way, so the team is ready. If you need an ambulance, ask us or dial 108."]],
  },
  laboratory: {
    form: "flask", people: "Tests and screening", ask: "I need a blood test or check-up",
    line: "A few drops can answer a question you have carried for months.",
    title: "Blood Tests & Lab in Samayanallur, Madurai", doctors: [],
    see: ["Blood sugar, thyroid, kidney and liver tests", "Health check-ups", "Tests before an operation", "Monitoring for long-term illness"],
    now: [],
    first: "Some tests need an empty stomach and some do not, so call first. Bring the doctor's request if you have one, and tell us if you take blood thinners.",
    faq: [["Do I need to fast before my blood test?", "It depends on the test. Ask when you call and we will tell you exactly what to do."], ["Who will explain my results?", "Your doctor. Numbers alone can mislead, so please don't change your treatment before that conversation."]],
  },
};

// order of the list on the home page
// Each department's moment. go: which story light.js tells with the form. press: a button that joins in.
// The three lines follow the scroll. They are general health information and need a doctor's approval too.
export const moments = {
  "general-medicine": { id: 11, h: "Watch sugar settle", say: ["After a meal, the sugar in your blood rises. That is normal.", "In diabetes it climbs higher and stays up for longer.", "Food, walking, medicine and regular checks bring it back to steady."] },
  orthopaedics: { id: 2, h: "Watch a bone knit", say: ["One bad step, and it gives way.", "Lined up and held still, bone starts to build a bridge across the gap.", "Give it time and the right care, and it carries you again."] },
  surgery: { id: 3, h: "Watch a wound close", say: ["Every operation ends the same way, with someone closing up carefully.", "Stitch by stitch, the edges are brought together.", "Then your body does the rest, and we check that it does."] },
  obstetrics: { id: 4, h: "Watch nine months pass", say: ["At first, smaller than a grain of rice.", "Week after week, fingers, a heartbeat, a kick.", "Around forty weeks, ready to meet you."] },
  paediatrics: { id: 5, h: "Someone wants to say hello", say: ["Hospitals can feel big when you are small.", "So we say hello first.", "The check-up can wait until you're ready."], press: "Tickle the bear" },
  cardiology: { id: 1, h: "Feel it work", say: ["At rest, an adult heart usually beats 60 to 100 times a minute.", "Climb the stairs and it speeds up to feed your muscles.", "Then it should settle again. If yours doesn't, let us look."], press: "Hold to climb the stairs", bpm: true },
  neurology: { id: 6, h: "Send a thought", say: ["Everything you feel and do is a signal crossing this.", "It passes from cell to cell faster than you can notice.", "When a signal goes missing, we work out where it stopped."], press: "Touch to send a signal" },
  nephrology: { id: 7, h: "Follow the blood", say: ["Blood flows in, all day and all night.", "The kidneys take out waste and extra water, which leave as urine.", "Clean blood goes back to the rest of you."] },
  gastro: { id: 8, h: "Follow a mouthful", say: ["Down it goes, in a few seconds.", "The stomach squeezes in slow waves and breaks it down.", "Pain, burning or bloating often means one of these steps needs a closer look."] },
  emergency: { id: 9, h: "From panic to steady", say: ["When you call, everything feels out of control.", "We start with breathing, heartbeat and blood pressure.", "Then we stay, watching every beat."] },
  laboratory: { id: 10, h: "What one small tube can tell", say: ["It begins with a few drops.", "We test it for the things your doctor asked about.", "Then your doctor explains what the numbers mean for you."] },
};

export const troubles = ["emergency", "cardiology", "paediatrics", "general-medicine", "orthopaedics", "obstetrics", "neurology", "gastro", "nephrology", "surgery"];

// specialists whose field has no department of its own yet
export const alsoSee = [["ENT", "murugan"], ["Cancer care", "loganathan"], ["Physiotherapy", "navaneethan"], ["Preventive health", "navaneeth"]];

export const journey = [
  ["You tell us", "Your symptoms and worries, in your own words."],
  ["We listen", "Your history, your medicines, your old reports."],
  ["We point the way", "The right doctor and the right branch for you."],
  ["We treat", "A clear diagnosis, and a plan you have agreed to."],
  ["You recover", "Someone to call when you're unsure at home."],
  ["We check again", "A follow-up, so that better stays better."],
];

export const ta = {
  title: "RR Lifeora மருத்துவமனை, சமயநல்லூர், மதுரை | 24 மணி நேரமும்",
  desc: "மதுரை சமயநல்லூரில் 24 மணி நேரமும் திறந்திருக்கும் பன்னோக்கு மருத்துவமனை. புது விளாங்குடி, HMS காலனி கிளினிக்குகள். அழைக்க: 81484 28978.",
  h1: ["எந்த நேரமும்", "விழித்திருக்கிறோம்"],
  lead: "மதுரை சமயநல்லூரில் உள்ள RR Lifeora பன்னோக்கு மருத்துவமனை இரவும் பகலும் திறந்திருக்கும். புது விளாங்குடியிலும் HMS காலனியிலும் எங்கள் கிளினிக்குகள் உள்ளன.",
  call: "அழையுங்கள்", book: "முன்பதிவு செய்ய", whatsapp: "வாட்ஸ்அப்", map: "வழி காட்டு",
  whatH: "என்ன தொந்தரவு?",
  what: [["emergency", "அவசர சிகிச்சை", "நெஞ்சு வலி, விபத்து, மூச்சுத் திணறல்"], ["cardiology", "இதயம்", "நெஞ்சு இறுக்கம், படபடப்பு"], ["paediatrics", "குழந்தைகள் நலம்", "காய்ச்சல், இருமல், வாந்தி"], ["general-medicine", "பொது மருத்துவம், சர்க்கரை நோய்", "சர்க்கரை, இரத்த அழுத்தம், தைராய்டு"], ["orthopaedics", "எலும்பு, மூட்டு", "முழங்கால் வலி, எலும்பு முறிவு"], ["obstetrics", "மகளிர் நலம், மகப்பேறு", "கர்ப்ப காலப் பரிசோதனை, மாதவிடாய்ப் பிரச்சினை"], ["neurology", "மூளை, நரம்பு", "தலைவலி, தலைச்சுற்றல், வலிப்பு"], ["gastro", "வயிறு, கல்லீரல்", "அசிடிட்டி, வயிற்று வலி"], ["nephrology", "சிறுநீரகம்", "கிரியேட்டினின் அதிகம், வீக்கம்"], ["surgery", "அறுவை சிகிச்சை", "குடலிறக்கம், பித்தப்பைக் கல்"], ["laboratory", "இரத்தப் பரிசோதனை", "சர்க்கரை, தைராய்டு, சிறுநீரகப் பரிசோதனை"]],
  whereH: "எங்களைக் காண",
  where: { samayanallur: ["சமயநல்லூர்", "முதன்மை மருத்துவமனை", "24 மணி நேரமும் திறந்திருக்கும்"], vilangudi: ["புது விளாங்குடி", "கிளினிக்", "காலை 9 முதல் இரவு 9 வரை"], "hms-colony": ["HMS காலனி", "சிறப்பு கிளினிக்", "காலை 9 முதல் இரவு 9 வரை"] },
  end: "அவசரமா? படிவம் வேண்டாம். உடனே அழையுங்கள்.",
};
