// What each chapter is made of, so that a task can say exactly what to study.
// k = the topics (CBSE syllabus 2026-27), b = the work in the book (NCERT, exercise numbers of the current edition),
// sp = what CBSE's own sample paper for 2026-27 asks from it, after = the chapter that has to come first.
(function (g) {
  const c = {
    // Maths
    ma1: { k: ["HCF and LCM by prime factors", "word problems on HCF and LCM", "prove that √2, √3, √5 and 3 + 2√5 are irrational"], b: "Exercises 1.1 and 1.2", sp: "a word problem on HCF or LCM (2 marks) and a proof of irrationality (3 marks)" },
    ma2: { k: ["zeroes from a graph", "zeroes and coefficients of a quadratic", "make a quadratic from its zeroes"], b: "Exercises 2.1 and 2.2", sp: "finding a value from the zeroes (3 marks)" },
    ma3: { k: ["solving by graph", "one, none or endless solutions: the ratio test", "substitution and elimination", "word problems"], b: "Exercises 3.1, 3.2 and 3.3", sp: "a case study on two unknown prices (4 marks)" },
    ma4: { k: ["factorising", "the quadratic formula", "discriminant and nature of roots", "word problems"], b: "Exercises 4.1, 4.2 and 4.3", sp: "a word problem on area (5 marks)" },
    ma5: { k: ["the nth term", "the sum of n terms", "word problems"], b: "Exercises 5.1, 5.2 and 5.3", sp: "a sum of an AP (3 marks)" },
    ma6: { k: ["Basic Proportionality Theorem with its proof", "similar triangles: AA, SSS and SAS", "finding sides"], b: "Exercises 6.1, 6.2 and 6.3", sp: "proving the Basic Proportionality Theorem and using it (5 marks)" },
    ma7: { k: ["distance formula", "section formula and mid-point", "the ratio in which a point divides a line"], b: "Exercises 7.1 and 7.2", sp: "the ratio and the point of division (3 marks)" },
    ma8: { k: ["sin, cos, tan and their partners", "values at 0°, 30°, 45°, 60° and 90°", "sin²A + cos²A = 1 and proving identities"], b: "Exercises 8.1, 8.2 and 8.3", sp: "proving an identity (3 marks) and a value from tan θ (2 marks)" },
    ma9: { k: ["angles of elevation and depression", "problems with one triangle", "problems with two triangles"], b: "Exercise 9.1", sp: "a height or distance from two angles (5 marks)", after: "ma8" },
    ma10: { k: ["a tangent is perpendicular to the radius, with proof", "two tangents from a point are equal, with proof", "finding lengths and angles"], b: "Exercises 10.1 and 10.2", sp: "a proof with tangents (3 marks) and a case study on tangents (4 marks)" },
    ma11: { k: ["length of an arc", "area of a sector", "area of a segment"], b: "Exercise 11.1", sp: "sector area and arc length (1 and 2 marks)" },
    ma12: { k: ["surface area of two joined solids", "volume of two joined solids"], b: "Exercises 12.1 and 12.2", sp: "a tent or toy made of two solids (5 marks)" },
    ma13: { k: ["mean by the direct and the assumed mean method", "median of grouped data", "mode of grouped data", "a missing frequency"], b: "Exercises 13.1, 13.2 and 13.3", sp: "a case study on mean, median class and mode (4 marks)" },
    ma14: { k: ["dice, coins and cards", "numbers and balls in a bag", "P(not E) = 1 − P(E)"], b: "Exercise 14.1", sp: "dice and card questions (1 and 2 marks)" },
    // Science
    sc1: { k: ["balancing equations", "combination, decomposition, displacement, double displacement", "oxidation and reduction", "exothermic and endothermic reactions"], b: "the in-text questions and the exercise at the end", sp: "a 5-mark question on types of reaction and redox" },
    sc2: { k: ["acids and bases with metals, carbonates and each other", "the pH scale in daily life", "chlor-alkali process, bleaching powder, baking soda, washing soda, plaster of Paris", "water of crystallisation"], b: "the in-text questions and the exercise at the end", sp: "indicators, the chlor-alkali process and water of crystallisation" },
    sc3: { k: ["physical and chemical properties", "the reactivity series", "ionic compounds", "extraction and refining", "corrosion and how to stop it"], b: "the in-text questions and the exercise at the end", sp: "a 4-mark case study on properties of metals, and corrosion" },
    sc4: { k: ["covalent bonds and dot structures", "homologous series, naming and functional groups", "combustion, oxidation, addition, substitution", "ethanol and ethanoic acid", "soaps and detergents"], b: "the in-text questions and the exercise at the end", sp: "ethanol and ethanoic acid (3 marks) and catenation (2 marks)" },
    sc5: { k: ["nutrition in plants and in us", "respiration", "heart, blood, xylem and phloem", "kidney and nephron"], b: "the in-text questions and the exercise at the end", sp: "a 5-mark question on circulation and breathing, and digestion (2 marks)" },
    sc6: { k: ["reflex action and the nervous system", "the human brain", "plant movements and plant hormones", "animal hormones and glands"], b: "the in-text questions and the exercise at the end", sp: "a 3-mark and a 2-mark question" },
    sc7: { k: ["asexual reproduction", "flower, pollination and fertilisation", "male and female reproductive systems", "reproductive health and contraception"], b: "the in-text questions and the exercise at the end", sp: "three 1-mark questions and one of 2 marks" },
    sc8: { k: ["Mendel's experiments and laws", "monohybrid and dihybrid crosses", "how sex is decided"], b: "the in-text questions and the exercise at the end", sp: "a 4-mark case study" },
    sc13: { k: ["food chains, food webs and energy flow", "the ozone layer", "waste: biodegradable and not"], b: "the in-text questions and the exercise at the end", sp: "a 3-mark question and two of 1 mark" },
    sc9: { k: ["images in concave and convex mirrors", "mirror formula and magnification", "refraction and refractive index", "images in lenses, lens formula and power"], b: "the in-text questions and the numericals at the end", sp: "a 3-mark question on lenses and one of 2 marks" },
    sc10: { k: ["how the eye works", "myopia and hypermetropia, with correction", "prism, dispersion and scattering"], b: "the in-text questions and the exercise at the end", sp: "a full 5-mark question", after: "sc9" },
    sc11: { k: ["Ohm's law", "resistance and resistivity", "series and parallel circuits", "heating effect and electric power"], b: "the in-text questions and the numericals at the end", sp: "a circuit (3 marks), and heating effect with resistivity (2 marks)" },
    sc12: { k: ["field lines of a magnet, a wire, a loop and a solenoid", "right-hand thumb rule", "force on a wire: Fleming's left-hand rule", "household circuits, AC and DC"], b: "the in-text questions and the exercise at the end", sp: "the right-hand thumb rule (3 marks) and a case study on the solenoid (4 marks)", after: "sc11" },
    // Social Science
    ssh1: { k: ["the French Revolution and the idea of the nation", "conservatives after 1815 and the revolutionaries", "how Germany and Italy were unified", "Marianne and Germania", "nationalism and the Balkans"], sp: "a 3-mark question on Marianne and Germania, or the Greek struggle" },
    ssh2: { k: ["the First World War, Khilafat and Non-Cooperation", "who joined and why: towns, villages, plantations", "the Salt March and Civil Disobedience", "how people came to feel one nation"], sp: "a 5-mark question on Non-Cooperation or Civil Disobedience, and the map (2 marks)" },
    ssh3: { k: ["silk routes", "how food travelled", "conquest, disease and trade"], sp: "a 2-mark question on disease and the Spanish conquest" },
    ssh5: { k: ["the first printed books", "Gutenberg and the print revolution", "the reading mania and the French Revolution", "print, reform and censorship in India"], sp: "a 4-mark source question" },
    ssg1: { k: ["types of resources and planning", "land use and land degradation", "soil types and soil conservation"] },
    ssg2: { k: ["conservation of forest and wildlife", "reserved, protected and unclassed forests", "communities and conservation: Chipko, joint forest management"], sp: "a 4-mark source question on communities and Chipko" },
    ssg3: { k: ["water scarcity and its causes", "dams: gains and losses", "rainwater harvesting"], sp: "a 2-mark question on rainwater harvesting" },
    ssg4: { k: ["types of farming", "rabi, kharif and zaid", "major crops and what each needs", "reforms in farming"], sp: "a 5-mark question on crops such as wheat, tea or coffee" },
    ssg5: { k: ["how minerals occur", "ferrous and non-ferrous minerals", "conventional and non-conventional energy", "saving minerals and energy"] },
    ssg6: { k: ["why manufacturing matters", "textile, sugar, iron and steel, cement and other industries", "industrial pollution and its control"] },
    ssg7: { k: ["major seaports", "international airports"] },
    ssp1: { k: ["Belgium and Sri Lanka", "why power is shared", "forms of power-sharing"] },
    ssp2: { k: ["what makes a country federal", "the three lists", "language policy and Centre-State relations", "local government since 1992"], sp: "a 5-mark question on division of powers or local government" },
    ssp3: { k: ["women in politics", "religion, communalism and the secular state", "caste and politics"], sp: "a 3-mark question on caste and elections" },
    ssp4: { k: ["what parties do and why we need them", "one, two and many parties", "national and state parties", "challenges and reforms"], sp: "a 4-mark source question" },
    ssp5: { k: ["accountable and legitimate government", "growth, inequality and poverty", "dignity and freedom of citizens"] },
    sse1: { k: ["different people, different goals", "per capita income and its limits", "human development: health and education", "sustainable development"], sp: "a 5-mark question with a table on literacy or human development" },
    sse2: { k: ["primary, secondary and tertiary", "GDP and jobs, disguised unemployment", "organised and unorganised", "public and private"], sp: "a 3-mark question on disguised unemployment" },
    sse3: { k: ["money as a medium of exchange", "what banks do with deposits", "terms of credit and collateral", "formal and informal loans, self-help groups"], sp: "a 3-mark question on self-help groups and bank loans" },
    sse4: { k: ["what globalisation is, and MNCs", "technology and fewer trade barriers"], sp: "a 3-mark question" },
    // English
    enr: { k: ["one discursive passage", "one case-based passage with a chart or data", "word meanings and inference"] },
    eng: { k: ["tenses and modals", "subject and verb agreement, determiners", "reported speech"] },
    enl: { k: ["format: addresses, date, subject, close", "letter to an editor, complaint, enquiry, order", "100 to 120 words"] },
    enp: { k: ["what the chart or table shows overall", "the biggest and smallest figures, and a comparison", "100 to 120 words, no opinions"] },
    enf1: { k: ["Lencho's faith in God", "the postmaster's kindness", "the irony of the last letter"] }, enf2: { k: ["the day of the inauguration", "two obligations of every man", "what courage and freedom mean"] }, enf3: { k: ["the young seagull's fear and hunger", "the pilot in the storm", "the mystery of the black aeroplane"] },
    enf4: { k: ["why she wrote a diary to Kitty", "Mr Keesing and the three essays"] }, enf5: { k: ["the baker of Goa", "the people and land of Coorg", "tea in Assam and its legends"] }, enf6: { k: ["how he got an otter", "the journey to London", "what Londoners guessed"] },
    enf7: { k: ["Valli's planning and saving", "her behaviour on the bus", "the dead cow and her last answer"] }, enf8: { k: ["Kisa Gotami's search", "what the Buddha taught about death and grief"] }, enf9: { k: ["the quarrel over the Meadows", "Squeezer and Guess", "marriage as a business deal"] },
    eno1: { k: ["how a small thing changes a mood", "desire, hatred and the end of the world", "poetic devices"] }, eno2: { k: ["the tiger in his cage and in the wild", "humour in How to Tell Wild Animals", "poetic devices"] }, eno3: { k: ["learning to accept loss", "Amanda's wish for freedom", "poetic devices"] },
    eno4: { k: ["trees moving out, and what they stand for", "the fog as a cat", "poetic devices"] }, eno5: { k: ["Custard the coward and hero", "love for oneself alone", "poetic devices"] },
    ens1: { k: ["Tricki's illness and its cause", "Mr Herriot's treatment", "Mrs Pumphrey"] }, ens2: { k: ["Hari Singh and Anil", "why the thief came back"] }, ens3: { k: ["Ausable, not a usual spy", "the balcony trick"] },
    ens4: { k: ["Horace Danby and his plan", "how he was tricked"] }, ens5: { k: ["Griffin's discovery and misuse", "events at the inn in Iping"] }, ens6: { k: ["Ebright's curiosity from childhood", "his mother's part", "what makes a scientist"] },
    ens7: { k: ["Matilda's wish for a rich life", "the loss and ten hard years", "the truth about the necklace"] }, ens8: { k: ["Bholi's childhood and her teacher", "why she refused to marry"] }, ens9: { k: ["the Martians and the books", "Think-Tank's mistakes"] },
    // Hindi, Course B
    hbr: { k: ["दो गद्यांश", "मुख्य भाव और शीर्षक", "शब्दार्थ और बहुविकल्पी प्रश्न"] }, hbg1: { k: ["संज्ञा, सर्वनाम, विशेषण, क्रिया और क्रियाविशेषण पदबंध", "रेखांकित पदबंध पहचानना"] }, hbg2: { k: ["सरल, संयुक्त और मिश्र वाक्य", "एक से दूसरे में बदलना"] }, hbg3: { k: ["तत्पुरुष, कर्मधारय, द्विगु, द्वंद्व, बहुव्रीहि, अव्ययीभाव", "विग्रह और समस्त पद"] }, hbg4: { k: ["पाठों के मुहावरे", "अर्थ और वाक्य में प्रयोग"] },
    hbw1: { k: ["अनुच्छेद: संकेत बिंदुओं पर", "औपचारिक पत्र का प्रारूप"] }, hbw2: { k: ["सूचना और विज्ञापन का प्रारूप", "ई-मेल", "लघुकथा"] },
    hbk1: { k: ["हर साखी का भाव", "वाणी, ईश्वर और अहंकार"] }, hbk2: { k: ["मीरा की प्रार्थना", "कृष्ण की चाकरी"] }, hbk3: { k: ["परोपकार ही मनुष्यता", "कविता में आए उदाहरण"] }, hbk4: { k: ["पहाड़, ताल और झरनों का चित्र", "मानवीकरण"] }, hbk5: { k: ["कंपनी बाग की तोप", "अत्याचार का अंत"] }, hbk6: { k: ["सैनिक की आकांक्षा", "देश से अपेक्षा"] }, hbk7: { k: ["कवि क्या माँगता है और क्या नहीं", "आत्मबल और आस्था"] },
    hbp1: { k: ["दोनों भाइयों का स्वभाव", "शिक्षा प्रणाली पर व्यंग्य"] }, hbp2: { k: ["26 जनवरी 1931 का कलकत्ता", "स्त्रियों की भूमिका"] }, hbp3: { k: ["तताँरा और वामीरो", "रूढ़ि और बलिदान"] }, hbp4: { k: ["शैलेंद्र: कवि और फ़िल्मकार", "फ़िल्म की विशेषता"] }, hbp5: { k: ["बदलता संसार और घटती संवेदना", "लेखक की माँ और पूर्वजों के उदाहरण"] }, hbp6: { k: ["गिन्नी का सोना: आदर्श और व्यवहार", "झेन की देन: वर्तमान में जीना"] }, hbp7: { k: ["वज़ीर अली का साहस", "कर्नल और सवार का संवाद"] },
    hbs1: { k: ["परिवार में हरिहर काका की स्थिति", "महंत और भाइयों का लोभ"] }, hbs2: { k: ["बचपन और स्कूल की यादें", "मास्टर प्रीतमचंद और हेडमास्टर शर्मा"] }, hbs3: { k: ["टोपी और इफ़्फ़न की दोस्ती", "दादी से लगाव और अकेलापन"] },
    // Hindi, Course A
    har: { k: ["एक गद्यांश और एक काव्यांश", "मुख्य भाव और शीर्षक", "बहुविकल्पी प्रश्न"] }, hag1: { k: ["सरल, संयुक्त और मिश्र वाक्य", "आश्रित उपवाक्य के भेद"] }, hag2: { k: ["कर्तृवाच्य, कर्मवाच्य, भाववाच्य", "एक से दूसरे में बदलना"] }, hag3: { k: ["पद का भेद, लिंग, वचन, कारक", "वाक्य में संबंध"] }, hag4: { k: ["श्लेष, उत्प्रेक्षा, अतिशयोक्ति, मानवीकरण", "पंक्ति में अलंकार पहचानना"] },
    haw1: { k: ["अनुच्छेद: संकेत बिंदुओं पर", "पत्र का प्रारूप"] }, haw2: { k: ["स्वविवरण और ई-मेल", "विज्ञापन और संदेश"] },
    hak1: { k: ["गोपियों का उलाहना उद्धव से", "प्रेम और योग"] }, hak2: { k: ["परशुराम का क्रोध", "राम का विनय और लक्ष्मण का व्यंग्य"] }, hak3: { k: ["कवि आत्मकथा क्यों नहीं लिखना चाहता"] }, hak4: { k: ["बादल और क्रांति", "फागुन की सुंदरता"] }, hak5: { k: ["बच्चे की मुसकान", "फसल किन सबका फल है"] }, hak6: { k: ["संगतकार की भूमिका", "उसकी मनुष्यता"] },
    hap1: { k: ["कैप्टन चश्मेवाला और देशभक्ति"] }, hap2: { k: ["भगत का जीवन और संगीत", "रूढ़ियों का विरोध"] }, hap3: { k: ["नवाब साहब और खीरा", "दिखावे पर व्यंग्य"] }, hap4: { k: ["पिता और शिक्षिका का प्रभाव", "स्वतंत्रता आंदोलन में भाग"] }, hap5: { k: ["बिस्मिल्ला ख़ाँ और शहनाई", "काशी और साधना"] }, hap6: { k: ["सभ्यता और संस्कृति का अंतर"] },
    has1: { k: ["भोलानाथ का बचपन", "माँ और पिता से लगाव"] }, has2: { k: ["गंगटोक से हिमालय की यात्रा", "पहाड़ के लोगों का श्रम"] }, has3: { k: ["लिखने की विवशता", "हिरोशिमा का अनुभव"] },
    // Information Technology
    it1: { k: ["styles: create, update, load", "images, drawing objects and text wrapping", "table of contents and templates", "track changes, comments, comparing documents"] }, it2: { k: ["consolidating data, subtotals", "scenarios, Goal Seek and Solver", "macros", "linking sheets and data", "sharing, reviewing and merging"] },
    it3: { k: ["what a DBMS is, data models, keys", "tables, data types and primary keys", "relationships and referential integrity", "queries with criteria", "forms and reports"] }, it4: { k: ["hazards at work and their control", "air, water and cleanliness", "ergonomics and healthy computer use", "accidents, evacuation, fire and first aid"] },
    it5: { k: ["ways of communicating", "feedback and barriers", "writing correct sentences"] }, it6: { k: ["stress management", "working alone", "time management and goals"] }, it7: { k: ["operating system basics", "files and folders", "care of a computer, viruses"] }, it8: { k: ["what an entrepreneur does", "myths about entrepreneurship", "entrepreneurship as a career"] }, it9: { k: ["sustainable development and its goals", "what each of us can do"] },
  };
  // the units and their marks out of 80, as CBSE gives them; marks for one single chapter are never official
  const U = [
    ["Number Systems", 6, "ma1"], ["Algebra", 20, "ma2 ma3 ma4 ma5"], ["Coordinate Geometry", 6, "ma7"], ["Geometry", 15, "ma6 ma10"], ["Trigonometry", 12, "ma8 ma9"], ["Mensuration", 10, "ma11 ma12"], ["Statistics and Probability", 11, "ma13 ma14"],
    ["Chemistry", 25, "sc1 sc2 sc3 sc4"], ["World of Living", 25, "sc5 sc6 sc7 sc8"], ["Our Environment", 5, "sc13"], ["Light and the Eye", 12, "sc9 sc10"], ["Effects of Current", 13, "sc11 sc12"],
    ["History", 20, /^ssh/], ["Geography", 20, /^ssg/], ["Political Science", 20, /^ssp/], ["Economics", 20, /^sse/],
    ["Reading", 20, "enr"], ["Grammar and Writing", 20, "eng enl enp"], ["Literature", 40, /^en[fos]\d/],
    ["अपठित", 14, "hbr har"], ["व्याकरण", 16, /^h[ab]g/], ["पाठ्यपुस्तक", 28, /^hb[kps]/], ["पाठ्यपुस्तक", 30, /^ha[kps]/], ["लेखन", 22, /^hbw/], ["लेखन", 20, /^haw/],
  ];
  const IT = { it1: 8, it2: 10, it3: 12, it4: 10, it5: 2, it6: 3, it7: 1, it8: 3, it9: 1 }; // out of 50, given unit by unit
  const unit = (id) => { if (IT[id]) return { name: "This unit", marks: IT[id], of: 50 }; const u = U.find((x) => (typeof x[2] === "string" ? x[2].split(" ").includes(id) : x[2].test(id))); return u ? { name: u[0], marks: u[1], of: 80 } : null; };
  g.CAD_DETAIL = { of: (id) => c[id] || {}, unit };
  if (typeof module !== "undefined") module.exports = g.CAD_DETAIL;
})(typeof window !== "undefined" ? window : globalThis);
