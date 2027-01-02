/** Original diagnostic items, not Cambridge past-paper questions. */
import { EXTENSIONS, type ExtensionItem } from "./olevelDiagnosticStretch";
export const DIAGNOSTIC_VERSION = "2027-01-v2";
export const LEGACY_VERSION = "2027-01-v1";
export const TIERS = ["Foundation","Application","Challenge"] as const;
type Tier = typeof TIERS[number];
type TieredItem = [...Item, Tier];
const WRITING_TASKS: Record<string,{prompt:string;criteria:string[]}> = {
 "english-language":{prompt:"Your school is considering replacing one weekly lesson with independent study. Write a balanced letter to the headteacher explaining potential advantages, one concern, and your recommendation. Aim for 120–180 words.",criteria:["Task fulfilment: address all three required points and intended audience.","Organisation: use a clear opening, connected paragraphs and a reasoned conclusion.","Language: use precise vocabulary and a range of accurate sentence structures.","Accuracy: spelling, punctuation and grammar."]},
 "urdu":{prompt:"آپ کے اسکول میں ہر ہفتے ایک مطالعے کا گھنٹہ مقرر کرنے کی تجویز ہے۔ پرنسپل کو ۱۲۰ تا ۱۸۰ الفاظ میں خط لکھیں۔ اس کے فائدے، ایک ممکنہ مسئلہ اور اپنی عملی تجویز بیان کریں۔",criteria:["موضوع کے تمام مطلوبہ نکات اور مخاطب کا لحاظ۔","خیالات کی ترتیب، ربط اور نتیجہ۔","موزوں ذخیرۂ الفاظ اور جملوں کی ساخت۔","درست املا، قواعد اور علاماتِ وقف۔"]}
};
type Item = [topic: string, prompt: string, choices: [string,string,string,string], correct: number, explanation: string];
type Bank = {name: string; code: string; topics: Record<string,string>; items: Item[]};
const BANKS: Record<string, Bank> = {
"english-language": {name:"English Language",code:"1123",topics:{
"Reading comprehension":"Read short passages and identify their explicit purpose, main idea and supporting evidence.",
"Inference and language":"Practise explaining implied meanings and how specific words affect the reader.",
"Grammar and editing":"Revise agreement, punctuation and sentence boundaries.",
"Writing skills":"Plan clear audience-appropriate arguments and practise coherent paragraph structure."
},items:[
["Reading comprehension","The school library stayed open until 6 p.m. during exams. Many pupils used the extra time to finish their revision. What is the main reason for the extended hours?",["To sell more books","To provide additional revision time","To replace normal lessons","To recruit librarians"],1,"The passage explicitly connects the extended hours with revision."],
["Reading comprehension","A notice states: 'Students may borrow two books for fourteen days; reference books must remain in the library.' Which action follows the rules?",["Borrow three books for a week","Take a reference book home","Borrow two non-reference books for two weeks","Borrow two books for a month"],2,"Two non-reference books for fourteen days meet both restrictions."],
["Reading comprehension","In a report, 'Of the 80 students surveyed, 60 preferred morning lessons.' What evidence supports the statement that most preferred mornings?",["60 out of 80 students","The author's opinion","The name of the school","The time the survey was printed"],0,"60/80 = 75%, more than half."],
["Inference and language","A character looks repeatedly at the clock and taps her foot while waiting. What is the most reasonable inference?",["She has fallen asleep","She is celebrating","She dislikes all clocks","She is impatient"],3,"The repeated glances and tapping suggest impatience."],
["Inference and language","The writer says, 'The wind howled through the empty streets.' What is the effect of 'howled'?",["It creates a calm, silent mood","It suggests the wind is loud and threatening","It measures wind speed precisely","It names a street"],1,"The verb evokes an unsettling, powerful sound."],
["Inference and language","'Although the task was difficult, Sana persisted until she completed it.' What does 'persisted' mean here?",["Forgot the task","Changed the task","Kept trying despite difficulty","Complained about the task"],2,"To persist is to continue despite obstacles."],
["Grammar and editing","Which sentence has correct subject–verb agreement?",["The list of topics is on the desk.","The list of topics are on the desk.","The topics is on the desk.","The list were on the desk."],0,"The subject 'list' is singular."],
["Grammar and editing","Which sentence uses a comma correctly after an introductory clause?",["When the bell rang the students, left.","When, the bell rang the students left.","When the bell, rang the students left.","When the bell rang, the students left."],3,"The comma separates the introductory dependent clause from the main clause."],
["Grammar and editing","Choose the correctly punctuated sentence.",["The lesson ended, we went home.","The lesson ended, and we went home.","The lesson ended we went home.","The lesson, ended and we went home."],1,"A coordinating conjunction with a comma joins the two independent clauses."],
["Writing skills","You are writing a formal email to the principal requesting more library hours. Which opening is most appropriate?",["Hey! Fix the hours.","You must do this now.","Dear Principal, I am writing to request extended library hours during examinations.","Library hours are whatever."],2,"It is polite, specific and appropriate to the audience."],
["Writing skills","Which sentence is the strongest topic sentence for a paragraph arguing for regular exercise?",["Regular exercise supports students’ physical and mental wellbeing.","I went outside yesterday.","There are many colours of shoes.","That is all I can say."],0,"It states a focus that the paragraph can develop with reasons and examples."],
["Writing skills","Which sequence gives an argument the clearest structure?",["Conclusion, unrelated story, title","Example, new topic, repeated title","Evidence without a claim, then a greeting","Claim, supporting reason and evidence, then a conclusion"],3,"An effective argument connects a claim with evidence and a conclusion."]
]},
"urdu": {name:"Urdu",code:"Language foundations (3247 / 3248 pathways)",topics:{
"فہمِ عبارت":"مختصر عبارتیں پڑھ کر مرکزی خیال اور واضح معلومات تلاش کریں۔",
"الفاظ اور معنی":"سیاق و سباق، مترادف اور متضاد الفاظ کی مشق کریں۔",
"قواعد":"واحد جمع، زمانہ اور درست املا کی مشق کریں۔",
"تحریری مہارت":"رسمی اور غیر رسمی تحریر، ترتیب اور ربط کی مشق کریں۔"
},items:[
["فہمِ عبارت","عبارت: علی ہر روز اسکول جانے سے پہلے اپنا سبق دہراتا ہے۔ وہ کہتا ہے کہ اس عادت سے اسے کلاس میں سوالات سمجھنے میں آسانی ہوتی ہے۔ علی سبق کب دہراتا ہے؟",["رات کے وقت","اسکول جانے سے پہلے","کلاس ختم ہونے کے بعد","اتوار کو فقط"],1,"عبارت میں واضح طور پر اسکول جانے سے پہلے کا ذکر ہے۔"],
["فہمِ عبارت","عبارت: بارش کم ہوئی تو کسانوں نے پانی بچانے کے طریقے اپنائے۔ انہوں نے فصلوں کو صبح سویرے پانی دینا شروع کیا۔ کسانوں نے یہ طریقہ کیوں اپنایا؟",["فصل کا رنگ بدلنے کے لیے","زمین خریدنے کے لیے","پانی بچانے کے لیے","بازار جانے کے لیے"],2,"عبارت میں پانی کی بچت مقصد بتایا گیا ہے۔"],
["فہمِ عبارت","عبارت: اسکول نے کتابوں کا میلہ لگایا تاکہ طلبہ مطالعے میں دلچسپی لیں۔ عبارت کا مرکزی خیال کیا ہے؟",["مطالعے کی حوصلہ افزائی","کھیل کے مقابلے","عمارت کی تعمیر","چھٹیوں کا اعلان"],0,"کتابوں کے میلے کا مقصد مطالعے کی دلچسپی بڑھانا ہے۔"],
["الفاظ اور معنی","لفظ 'مسرت' کا قریب ترین معنی کیا ہے؟",["غم","غصہ","خوف","خوشی"],3,"مسرت کا معنی خوشی ہے۔"],
["الفاظ اور معنی","لفظ 'محنت' کا متضاد کون سا لفظ ہے؟",["کوشش","سستی","ہمت","لگن"],1,"محنت کے مقابلے میں سستی آتی ہے۔"],
["الفاظ اور معنی","جملہ: 'استاد نے مشکل سوال کی وضاحت کی۔' یہاں وضاحت سے کیا مراد ہے؟",["سوال حذف کرنا","سوال چھپانا","سوال کو واضح کرنا","سوال بدلنا"],2,"وضاحت کا مطلب بات کو واضح اور سمجھنے کے قابل بنانا ہے۔"],
["قواعد","'کتاب' کی جمع کیا ہے؟",["کتابیں","کتابچہ","کتابی","کتابت"],0,"کتاب کی جمع کتابیں ہے۔"],
["قواعد","'وہ کل اسکول جائے گا۔' یہ جملہ کس زمانے میں ہے؟",["ماضی","حال","ماضی بعید","مستقبل"],3,"جائے گا مستقبل کے زمانے کی علامت ہے۔"],
["قواعد","درست املا منتخب کریں۔",["مسعلہ","مسئلہ","مسلا","مسئلا"],1,"درست املا مسئلہ ہے۔"],
["تحریری مہارت","پرنسپل کو درخواست لکھتے ہوئے مناسب آغاز کیا ہوگا؟",["ارے سنو!","میرے پیارے دوست","محترم پرنسپل صاحب/صاحبہ","تمہیں معلوم ہے؟"],2,"رسمی درخواست کے لیے احترام اور مناسب خطاب ضروری ہے۔"],
["تحریری مہارت","مضمون میں ایک پیراگراف کا بنیادی مقصد کیا ہے؟",["ایک مرکزی خیال کی وضاحت","صرف عنوان دہرانا","تمام جملے بے ترتیب لکھنا","ہر لفظ الگ سطر میں لکھنا"],0,"پیراگراف ایک مربوط مرکزی خیال کو واضح کرتا ہے۔"],
["تحریری مہارت","مضمون لکھنے کی موزوں ترتیب کیا ہے؟",["نتیجہ، عنوان، تعارف","غیر متعلق مثالیں، پھر عنوان","صرف نتیجہ","تعارف، مرکزی بحث، نتیجہ"],3,"تعارف موضوع پیش کرتا ہے، بحث اسے واضح کرتی ہے اور نتیجہ خلاصہ دیتا ہے۔"]
]},
"pakistan-studies": {name:"Pakistan Studies",code:"2059",topics:{
"History and chronology":"Build a timeline of major political developments and distinguish causes from outcomes.",
"Historical evidence":"Evaluate source perspective, corroboration and the difference between fact and inference.",
"Physical environment":"Review rivers, relief, climate and irrigation.",
"Human and economic geography":"Interpret data and links between resources, agriculture, industry and population."
},items:[
["History and chronology","In which year was the All-India Muslim League founded?",["1905","1906","1916","1940"],1,"It was founded in Dhaka in 1906."],
["History and chronology","Which event took place in March 1940?",["The Simla Deputation","The Lucknow Pact","The Lahore Resolution","The formation of the Constituent Assembly of Pakistan"],2,"The Lahore Resolution was adopted in March 1940."],
["History and chronology","Which event occurred first?",["The Lucknow Pact of 1916","Pakistan's independence","The Lahore Resolution","The 1956 Constitution"],0,"1916 predates 1940, 1947 and 1956."],
["Historical evidence","A political leader writes a speech supporting a new reform. What is the best first question when evaluating the speech?",["Was it printed in colour?","How long are the sentences?","Was the paper expensive?","What was the speaker's purpose and audience?"],3,"Purpose and audience help explain source perspective."],
["Historical evidence","Two sources give different accounts of the same public meeting. What should a historian do first?",["Accept whichever is shorter","Compare both accounts with other contemporary evidence","Discard both without reading","Assume both are deliberately false"],1,"Corroboration can establish where accounts agree and why they differ."],
["Historical evidence","Which is a primary source for understanding an event in 1947?",["A modern fictional novel about 1947","A textbook written in 2020","A diary entry written by a participant in 1947","A recent social media summary"],2,"A participant's contemporary account is primary evidence."],
["Physical environment","Which river system is central to irrigation in much of Pakistan?",["Indus and its tributaries","Nile","Amazon","Danube"],0,"The Indus Basin supplies extensive irrigation networks."],
["Physical environment","Why are glaciers in the northern mountains important to river flow?",["They prevent all flooding","They turn salt water into soil","They stop evaporation in the plains","Their melting snow and ice contribute water to rivers"],3,"Seasonal melt contributes to river discharge."],
["Physical environment","In a hot, dry farming area, which practice is most likely to reduce water lost by evaporation?",["Irrigating at midday","Irrigating early in the morning using efficient systems","Flooding unused land daily","Removing all soil cover"],1,"Cooler conditions and efficient delivery reduce unnecessary losses."],
["Human and economic geography","A district's population rises from 200,000 to 250,000. What is the percentage increase?",["20%","50%","25%","125%"],2,"The increase is 50,000/200,000 × 100 = 25%."],
["Human and economic geography","Why are reliable transport links important for manufacturing?",["They help move inputs and finished goods efficiently","They remove the need for labour","They guarantee rainfall","They make all raw materials free"],0,"Transport reduces barriers and costs in supply and distribution."],
["Human and economic geography","Which measure best assesses population density?",["Total births each year","Number of cities","Total land area only","People per square kilometre"],3,"Population density divides population by land area."]
]},
"computer-science": {name:"Computer Science",code:"2210",topics:{
"Data representation":"Convert binary and denary values, and calculate storage requirements.",
"Computer systems":"Distinguish hardware, memory, networks and security functions.",
"Algorithms and programming":"Trace pseudocode, assignment, conditions, loops and accumulators.",
"Logic and databases":"Evaluate Boolean logic and select appropriate database keys and queries."
},items:[
["Data representation","What is the denary value of binary 10110?",["18","22","24","26"],1,"16 + 4 + 2 = 22."],
["Data representation","Which 8-bit unsigned binary value represents 45?",["00101100","00110101","00101101","01001010"],2,"32 + 8 + 4 + 1 = 45."],
["Data representation","An image contains 100 × 50 pixels at 8 bits per pixel. Ignoring metadata, how many bytes does it need?",["5000","40000","625","800"],0,"Each pixel takes one byte: 100 × 50 = 5000."],
["Computer systems","Which device temporarily holds data and instructions currently in use, and loses them when power is removed?",["SSD","ROM","Printer","RAM"],3,"RAM is volatile working memory."],
["Computer systems","Which method best protects an account when its password is stolen?",["Using the same password everywhere","Multi-factor authentication","Disabling software updates","Sharing credentials"],1,"An independent second factor can prevent password-only access."],
["Computer systems","What is the purpose of a router when devices on a home network access the internet?",["Display web pages","Store the operating system","Forward packets between networks","Convert every file to binary"],2,"A router forwards packets between networks."],
["Algorithms and programming","A ← 4; B ← A + 3; A ← B × 2. What is A at the end?",["14","8","7","11"],0,"B becomes 7, then A becomes 14."],
["Algorithms and programming","A loop runs FOR I ← 1 TO 4; TOTAL ← TOTAL + I; NEXT I. TOTAL starts at 0. What is the final total?",["4","6","8","10"],3,"The loop adds 1 + 2 + 3 + 4 = 10."],
["Algorithms and programming","IF Mark >= 50 THEN OUTPUT 'Pass' ELSE OUTPUT 'Review'. What is output when Mark = 50?",["Review","Pass","50","Nothing"],1,"The condition includes equality."],
["Logic and databases","What is the value of (TRUE AND FALSE) OR TRUE?",["FALSE","Undefined","TRUE","0 only"],2,"TRUE AND FALSE is false, then FALSE OR TRUE is true."],
["Logic and databases","A student table contains unique StudentID values. Which field is the best primary key?",["StudentID","FirstName","Grade","City"],0,"A primary key identifies each record uniquely."],
["Logic and databases","Which SQL condition selects pupils whose mark is at least 80?",["WHERE Mark < 80","WHERE Mark = 80 only","WHERE Mark > 80","WHERE Mark >= 80"],3,"The >= operator includes 80 and all larger marks."]
]},
"mathematics": {name:"Mathematics",code:"4024",topics:{
"Number and proportion":"Revise fractions, percentages, ratios and proportional reasoning.",
"Algebra":"Practise equations, factorisation and functions.",
"Geometry and measurement":"Work on angle sums, Pythagoras and unit consistency.",
"Statistics and probability":"Interpret central tendency and simple and combined probabilities."
},items:[
["Number and proportion","A price of PKR 2400 is reduced by 15%. What is the new price?",["204","2040","2160","2760"],1,"2400 × 0.85 = 2040."],
["Number and proportion","The ratio of two quantities is 3:5. Their total is 64. What is the smaller quantity?",["8","16","24","40"],2,"Eight parts total; each part is 8, so 3 parts = 24."],
["Number and proportion","What is 3/4 − 2/5?",["7/20","1/20","1/2","5/9"],0,"15/20 − 8/20 = 7/20."],
["Algebra","Solve 4x − 7 = 21.",["3.5","5","6","7"],3,"4x = 28, so x = 7."],
["Algebra","Factorise x² + 7x + 12.",["(x+2)(x+6)","(x+3)(x+4)","(x−3)(x−4)","(x+1)(x+12)"],1,"3+4=7 and 3×4=12."],
["Algebra","If f(x)=2x²−3, find f(−2).",["−11","−5","5","11"],2,"2(4)−3 = 5."],
["Geometry and measurement","A triangle has angles 43° and 68°. Find the third angle.",["69°","79°","111°","249°"],0,"180−43−68 = 69°."],
["Geometry and measurement","A right triangle has perpendicular sides 9 cm and 12 cm. What is its hypotenuse?",["11 cm","13 cm","21 cm","15 cm"],3,"√(81+144) = 15 cm."],
["Geometry and measurement","A cylinder has radius 3 cm and height 10 cm. What is its volume?",["30π cm³","90π cm³","60π cm³","300π cm³"],1,"Volume = πr²h = 90π cm³."],
["Statistics and probability","What is the median of 2, 5, 7, 9, 17?",["5","8","7","9"],2,"The middle of the ordered five values is 7."],
["Statistics and probability","A bag contains 3 red and 5 blue counters. What is the probability of drawing a red counter?",["3/8","5/8","3/5","1/3"],0,"3 red counters out of 8 equally likely counters."],
["Statistics and probability","Two fair coins are tossed. What is the probability of exactly one head?",["1/4","3/4","1","1/2"],3,"HT and TH are two of the four equally likely outcomes."]
]},
"physics": {name:"Physics",code:"5054",topics:{
"Mechanics":"Review speed, force, acceleration, energy and their units.",
"Thermal physics":"Review particle motion, heat transfer and changes of state.",
"Waves":"Practise interpreting wave speed, frequency, sound and light.",
"Electricity":"Use Ohm's law, circuit rules and power relations."
},items:[
["Mechanics","A cyclist travels 150 m in 25 s at constant speed. What is the speed?",["3 m/s","6 m/s","25 m/s","3750 m/s"],1,"Speed = distance/time = 150/25 = 6 m/s."],
["Mechanics","A resultant force of 18 N acts on a 6 kg object. What is the acceleration?",["0.33 m/s²","12 m/s²","3 m/s²","108 m/s²"],2,"a = F/m = 18/6 = 3 m/s²."],
["Mechanics","A 2 kg object moves at 4 m/s. What is its kinetic energy?",["16 J","8 J","32 J","4 J"],0,"KE = ½mv² = ½ × 2 × 16 = 16 J."],
["Thermal physics","Which process mainly transfers thermal energy through a metal spoon?",["Convection","Evaporation","Condensation","Conduction"],3,"A solid metal transfers thermal energy primarily by conduction."],
["Thermal physics","When pure ice melts at constant pressure, what happens to its temperature during melting?",["It rises steadily","It stays constant","It falls to absolute zero","It doubles"],1,"Energy is used to change state rather than increase temperature."],
["Thermal physics","Why does warm air tend to rise above cooler air?",["It has no mass","It becomes a solid","It is less dense","It stops moving"],2,"Heating causes expansion and usually decreases density."],
["Waves","A wave has frequency 5 Hz and wavelength 2 m. What is its speed?",["10 m/s","2.5 m/s","7 m/s","0.4 m/s"],0,"v=fλ=5×2 = 10 m/s."],
["Waves","Which property of a sound wave chiefly determines its pitch?",["Amplitude","Speed in one medium","Loudness","Frequency"],3,"Higher frequency corresponds to higher pitch."],
["Waves","A light ray strikes a plane mirror at 30° to the normal. What is the angle of reflection to the normal?",["60°","30°","90°","0°"],1,"The angle of reflection equals the angle of incidence."],
["Electricity","A 12 V supply is connected across a 4 Ω resistor. What current flows?",["48 A","8 A","3 A","0.33 A"],2,"I=V/R=12/4=3 A."],
["Electricity","Two resistors of 3 Ω and 5 Ω are connected in series. What is the total resistance?",["8 Ω","2 Ω","15 Ω","1.875 Ω"],0,"Series resistances add."],
["Electricity","A lamp draws 2 A at 6 V. What is its electrical power?",["3 W","8 W","4 W","12 W"],3,"P=VI=6×2=12 W."]
]},
"chemistry": {name:"Chemistry",code:"5070",topics:{
"Atomic structure and bonding":"Review subatomic particles, bonding and properties of substances.",
"Chemical calculations":"Practise formulae, balancing and mole/mass calculations.",
"Reactions and electrochemistry":"Review acids and bases, oxidation, and reactivity.",
"Chemical analysis and practical skills":"Revise separation methods, gas tests and fair investigations."
},items:[
["Atomic structure and bonding","An atom has 11 protons and 12 neutrons. What is its mass number?",["11","23","12","1"],1,"Mass number = protons + neutrons = 23."],
["Atomic structure and bonding","What kind of bond forms through sharing a pair of electrons?",["Ionic","Metallic","Covalent","Gravitational"],2,"A covalent bond involves shared electron pairs."],
["Atomic structure and bonding","Why does molten sodium chloride conduct electricity?",["Its ions are free to move","Its atoms become neutrons","It contains no charges","Its ions are fixed in a lattice"],0,"Mobile ions carry charge through the liquid."],
["Chemical calculations","What is the coefficient of O₂ in the balanced equation 2Mg + ___ O₂ → 2MgO?",["2","3","4","1"],3,"One O₂ provides the two oxygen atoms required."],
["Chemical calculations","The relative molecular mass of CO₂ is 44. What is the mass of 0.5 mol CO₂?",["88 g","22 g","44 g","11 g"],1,"Mass = moles × molar mass = 0.5 × 44 = 22 g."],
["Chemical calculations","What is the formula of aluminium oxide, given Al³⁺ and O²⁻?",["AlO","AlO₂","Al₂O₃","Al₃O₂"],2,"Two Al³⁺ balance three O²⁻."],
["Reactions and electrochemistry","Which products form when hydrochloric acid reacts fully with sodium hydroxide?",["Sodium chloride and water","Sodium metal and hydrogen","Chlorine and oxygen","Sodium chloride and carbon dioxide"],0,"Acid–base neutralisation produces salt and water."],
["Reactions and electrochemistry","In terms of electrons, what is oxidation?",["Gain of neutrons","Gain of electrons","Loss of protons","Loss of electrons"],3,"Oxidation is loss of electrons."],
["Reactions and electrochemistry","Which metal would typically displace copper from aqueous copper(II) sulfate?",["Gold","Zinc","Silver","Copper"],1,"Zinc is more reactive than copper."],
["Chemical analysis and practical skills","Which method separates an insoluble solid from a liquid?",["Distillation","Chromatography","Filtration","Electrolysis"],2,"Filtration retains insoluble solid particles."],
["Chemical analysis and practical skills","A gas relights a glowing splint. Which gas is it?",["Oxygen","Hydrogen","Carbon dioxide","Nitrogen"],0,"A glowing splint relighting is the standard oxygen test."],
["Chemical analysis and practical skills","When testing how temperature affects reaction rate, which variable should be changed deliberately?",["Reactant mass","Reactant concentration","Surface area","Temperature"],3,"Temperature is the independent variable; other relevant factors should be controlled."]
]},
"biology": {name:"Biology",code:"5090",topics:{
"Cells and movement":"Review cell structures, diffusion, osmosis and active transport.",
"Nutrition and respiration":"Practise enzyme function, photosynthesis and aerobic respiration.",
"Coordination and inheritance":"Revise nervous responses, hormones and basic Mendelian genetics.",
"Ecology and practical skills":"Review food relationships, populations and experimental controls."
},items:[
["Cells and movement","Which cell structure controls the movement of many substances into and out of a cell?",["Nucleus","Cell membrane","Ribosome","Cell wall"],1,"The membrane regulates exchange with the environment."],
["Cells and movement","What is diffusion?",["Movement of all particles against a concentration gradient","Movement of water only by active transport","Net movement of particles from higher to lower concentration","Production of proteins"],2,"Diffusion is net movement down a concentration gradient."],
["Cells and movement","A plant cell is placed in pure water. Why does it normally become turgid?",["Water enters by osmosis","Starch moves out by diffusion","It loses its cell wall","Oxygen leaves by active transport"],0,"Water enters the cell down a water potential gradient through its partially permeable membrane."],
["Nutrition and respiration","What is the primary function of a digestive enzyme?",["Store genetic information","Transport oxygen in blood","Produce sunlight","Catalyse the breakdown of food molecules"],3,"Digestive enzymes catalyse breakdown of complex molecules."],
["Nutrition and respiration","Which raw materials are used in photosynthesis?",["Glucose and oxygen","Carbon dioxide and water","Oxygen and water","Glucose and carbon dioxide"],1,"Plants use CO₂ and H₂O to produce carbohydrate with light energy."],
["Nutrition and respiration","Which substance is needed for aerobic respiration of glucose?",["Chlorophyll","Nitrogen gas","Oxygen","Starch only"],2,"Aerobic respiration requires oxygen."],
["Coordination and inheritance","Which system rapidly coordinates a reflex action?",["Nervous system","Digestive system","Reproductive system","Immune system only"],0,"A reflex involves nerve impulses along a reflex arc."],
["Coordination and inheritance","Which hormone lowers blood glucose concentration?",["Adrenaline","Glucagon","Testosterone","Insulin"],3,"Insulin promotes glucose uptake and storage, lowering blood glucose."],
["Coordination and inheritance","A heterozygous tall plant Tt is crossed with a short plant tt. T is completely dominant. What fraction of offspring is expected to be tall?",["All","1/2","1/4","None"],1,"Half inherit Tt and half tt."],
["Ecology and practical skills","In the food chain grass → rabbit → fox, which is the primary consumer?",["Grass","Fox","Rabbit","Sun"],2,"The rabbit feeds directly on a producer."],
["Ecology and practical skills","Which change can cause oxygen levels in a pond to fall after excessive fertiliser runoff?",["Increased decomposition following algal growth","All algae stop growing instantly","Water changes into soil","The number of bacteria always falls to zero"],0,"Decomposers respire as organic matter dies, consuming dissolved oxygen."],
["Ecology and practical skills","In an investigation of light intensity and photosynthesis, which factor should be kept constant?",["Light intensity","Number of bubbles counted","Measured rate of photosynthesis","Temperature"],3,"Temperature can affect enzyme activity and must be controlled to isolate light intensity."]
]}
};
// Stable, subject-specific choice permutation; old in-progress tests retain their original items.
function shuffleItem(item:Item,subjectId:string,i:number):Item {
  const [topic,prompt,choices,key,explanation]=item;
  let seed=2166136261;
  for(const c of subjectId+":"+String(i+1)) seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  const order=[0,1,2,3];
  for(let j=3;j>0;j--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const k=(seed>>>16)%(j+1);[order[j],order[k]]=[order[k],order[j]];}
  return [topic,prompt,order.map(j=>choices[j]) as Item[2],order.indexOf(key),explanation];
}
const V2_BANKS: Record<string,TieredItem[]> = {};
for (const [subjectId, bank] of Object.entries(BANKS)) {
 const topics=Object.keys(bank.topics);
 const ext=EXTENSIONS[subjectId];
 if(!ext || ext.application.length!==7 || ext.challenge.length!==8) throw Error("Invalid diagnostic bank");
 const toItem=([topic,prompt,correct,distractors,explanation]:ExtensionItem):Item=>[topics[topic],prompt,[correct,...distractors],0,explanation];
 const foundation=[0,1,3,6,9].map(i=>bank.items[i]);
 const ordered:TieredItem[]=[
  ...foundation.map((item):TieredItem=>[...item,"Foundation"]),
  ...ext.application.map((item):TieredItem=>[...toItem(item),"Application"]),
  ...ext.challenge.map((item):TieredItem=>[...toItem(item),"Challenge"])
 ];
 V2_BANKS[subjectId]=ordered.map(([topic,prompt,choices,key,explanation,tier],i)=>[...shuffleItem([topic,prompt,choices,key,explanation],subjectId+":v2",i),tier]);
 bank.items=bank.items.map((item,i)=>shuffleItem(item,subjectId,i));
}
type AnswerMap = Record<string,number>;
export type DifficultyBreakdown={tier:Tier;correct:number;total:number;answered:number};
export const READINESS_RULES="Internal guide (20 marks): A* ≥18 with 5/5 Foundation, ≥6/7 Application and ≥7/8 Challenge; A ≥16 with ≥4 Foundation, ≥5 Application, ≥5 Challenge; B ≥14 with ≥3 Foundation, ≥4 Application, ≥3 Challenge; C ≥12; D ≥10; E ≥8; below 8: U-range. Fewer than 18 attempted: insufficient evidence. These are Academy screening rules, not Cambridge thresholds.";
export type GradeBand="A*"|"A"|"B"|"C"|"D"|"E"|"U";
export function readiness(correct:number,answered:number,tiers:DifficultyBreakdown[]):GradeBand|null{
 if(answered<18 || tiers.length!==3)return null;
 const [f,a,c]=TIERS.map(t=>tiers.find(x=>x.tier===t)?.correct??0);
 if(correct>=18&&f===5&&a>=6&&c>=7)return "A*";
 if(correct>=16&&f>=4&&a>=5&&c>=5)return "A";
 if(correct>=14&&f>=3&&a>=4&&c>=3)return "B";
 if(correct>=12)return "C";
 if(correct>=10)return "D";
 if(correct>=8)return "E";
 return "U";
}
export const SUBJECTS=Object.entries(BANKS).map(([id,b])=>({id,name:b.name,code:b.code,count:V2_BANKS[id].length}));
export function getBank(id:string){return Object.hasOwn(BANKS,id)?BANKS[id]:undefined;}
function itemsFor(id:string,version:string){
 const bank=getBank(id);if(!bank)return null;
 if(version===LEGACY_VERSION)return bank.items.map((item):TieredItem=>[...item,"Foundation"]);
 if(version===DIAGNOSTIC_VERSION)return V2_BANKS[id];
 return null;
}
export function getQuestions(id:string,version=DIAGNOSTIC_VERSION){
 const b=getBank(id),items=itemsFor(id,version);if(!b||!items)return null;
 const questions=items.map(([topic,prompt,choices,,,tier],i)=>({id:String(i+1),topic,prompt,choices,tier}));
 return {version,subject:{id,name:b.name,code:b.code},questions};
}
export function scoreDiagnostic(id:string,answers:AnswerMap,version=DIAGNOSTIC_VERSION){
 const bank=getBank(id),items=itemsFor(id,version);if(!bank||!items)return null;
 const review=items.map(([topic,prompt,choices,key,explanation,tier],i)=>{
  const questionId=String(i+1),selected=answers[questionId]??null;
  return {id:questionId,topic,prompt,choices,selected,correct:key,explanation,mark:Number(selected===key),tier};
 });
 const topics=Object.entries(bank.topics).map(([topic,recommendation])=>{
  const items=review.filter(r=>r.topic===topic),correct=items.reduce((a,r)=>a+r.mark,0),answered=items.filter(r=>r.selected!==null).length;
  return {topic,recommendation,correct,total:items.length,answered};
 });
 const correct=review.reduce((s,r)=>s+r.mark,0),answered=review.filter(r=>r.selected!==null).length;
 const tiers:DifficultyBreakdown[]=version===DIAGNOSTIC_VERSION?TIERS.map(tier=>{
  const items=review.filter(r=>r.tier===tier);
  return {tier,total:items.length,correct:items.reduce((a,r)=>a+r.mark,0),answered:items.filter(r=>r.selected!==null).length};
 }):[];
 const gradeBand=version===DIAGNOSTIC_VERSION?readiness(correct,answered,tiers):null;
 return {version,subject:{id,name:bank.name,code:bank.code},correct,total:review.length,answered,percentage:Math.round(correct*100/review.length),topics,tiers,gradeBand,readinessRules:version===DIAGNOSTIC_VERSION?READINESS_RULES:null,writingTask:version===DIAGNOSTIC_VERSION&&Object.hasOwn(WRITING_TASKS,id)?WRITING_TASKS[id]:null,review};
}
export type Questions=NonNullable<ReturnType<typeof getQuestions>>;
export type DiagnosticReport=NonNullable<ReturnType<typeof scoreDiagnostic>>;
