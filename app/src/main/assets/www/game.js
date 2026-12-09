// The N Files - Complete Game Logic
const GameState = {
    player: { type: 'Naitik', position: new THREE.Vector3(0, 1, 0), rotation: new THREE.Euler(0, 0, 0), health: 100, maxHealth: 100, stamina: 100, maxStamina: 100, speed: 5, runSpeed: 10, stats: { strength: 1, agility: 1, intelligence: 1, charisma: 1, stealth: 1, driving: 1 } },
    worldTime: { hour: 6, minute: 0, day: 1 }, paisa: 100, fineAmount: 5000, finePaid: false, nitishReleased: false, heistPrepared: false, heistCompleted: false, chosenEnding: null,
    currentLocation: 'city',
    locations: { city: { name: { en: 'City', hi: 'शहर' }, unlocked: true, color: 0x888888 }, prison: { name: { en: 'Prison', hi: 'जेल' }, unlocked: true, color: 0x666666 }, bank: { name: { en: 'Bank', hi: 'बैंक' }, unlocked: false, color: 0xffd700 }, school: { name: { en: 'School', hi: 'स्कूल' }, unlocked: true, color: 0x4488ff }, temple: { name: { en: 'Temple', hi: 'मंदिर' }, unlocked: true, color: 0xffaa00 }, ammunation: { name: { en: 'Ammu-Nation', hi: 'अम्मु-नेशन' }, unlocked: true, color: 0x884400 }, beach: { name: { en: 'Beach', hi: 'समुद्र तट' }, unlocked: false, color: 0x00aaff }, jungle: { name: { en: 'Jungle', hi: 'जंगल' }, unlocked: false, color: 0x228822 }, house: { name: { en: 'Safehouse', hi: 'सुरक्षित घर' }, unlocked: false, color: 0x886644 } },
    completedMissions: [], activeMissions: [], ownedItems: [], flags: {},
    hasCamouflageSuit: false, hasGuns: false, hasStunGun: false, hasSmoke: false, hasShield: false,
    input: { move: new THREE.Vector2(0,0), run: false, jump: false, interact: false, attack: false },
    scene: null, camera: null, renderer: null, playerMesh: null, npcMeshes: [], buildingMeshes: [], vehicleMeshes: [],
    minimapCtx: null, mapCanvas: null, jobSystem: null, missionSystem: null, heistSystem: null,
    npcs: [], vehicles: [], isPaused: false, inMenu: false, inDialogue: false, inCinematic: false, cinematicQueue: [], language: 'en'
};
// ============ DIALOGUES ============
const Dialogues = {
    taxi_driver: { en: [ { speaker: 'TAXI DRIVER', text: 'Prison station? That\'s where the tough ones go, saheb.' }, { speaker: 'NAITIK', text: 'Just drive. My friend is waiting.' } ], hi: [ { speaker: 'टैक्सी ड्राइवर', text: 'जेल स्टेशन? वहाँ तो कड़क लोग जाते हैं, साहब।' }, { speaker: 'नैतिक', text: 'बस चलाओ। मेरा दोस्त इंतजार कर रहा है।' } ] },
    meet_nitish: { en: [ { speaker: 'NITISH', text: 'Naitik! You came.' }, { speaker: 'NAITIK', text: 'Of course. What do I need to do to get you out?' }, { speaker: 'NITISH', text: 'Fine is 5000 paisa. Pay it, and I walk free. But you\'ll need a place to stay - nights are dangerous here.' }, { speaker: 'NAITIK', text: 'I\'ll get the money. You just stay ready.' } ], hi: [ { speaker: 'नीतिश', text: 'नैतिक! तुम आ गए।' }, { speaker: 'नैतिक', text: 'बिल्कुल। तुम्हें निकालने के लिए क्या करना होगा?' }, { speaker: 'नीतिश', text: 'जुर्माना 5000 पैसा है। भर दो, मैं छूट जाऊंगा। लेकिन तुम्हें रहने की जगह चाहिए - रातें यहाँ खतरनाक हैं।' }, { speaker: 'नैतिक', text: 'मैं पैसे का इंतजाम करता हूँ। तुम तैयार रहो।' } ] },
    heist_approach: { en: [ { speaker: 'NAITIK', text: 'Saturday night. Everything\'s ready.' }, { speaker: 'NITISH', text: 'Jungle route at the back. Guard patrols every 15 minutes.' }, { speaker: 'NAITIK', text: 'Camouflage suit on. Stun gun ready. Let\'s do this.' } ], hi: [ { speaker: 'नैतिक', text: 'शनिवार की रात। सब तैयार है।' }, { speaker: 'नीतिश', text: 'पीछे जंगल का रास्ता। गार्ड हर 15 मिनट में गश्त लगाता है।' }, { speaker: 'नैतिक', text: 'छद्म वेश पहना। स्टन गन तैयार। चलो करते हैं।' } ] },
    heist_guard: { en: [ { speaker: 'SYSTEM', text: '*Guard hears noise, turns around*' }, { speaker: 'NAITIK', text: '*Grabs guard from behind, punches him unconscious*' }, { speaker: 'NITISH', text: 'Good. Take his keys. Transformer\'s next.' } ], hi: [ { speaker: 'सिस्टम', text: '*गार्ड को आवाज आती है, पीछे मुड़ता है*' }, { speaker: 'नैतिक', text: '*गार्ड को पीछे से पकड़ता है, बेहोश कर देता है*' }, { speaker: 'नीतिश', text: 'अच्छा। उसकी चाबी ले लो। अब ट्रांसफॉर्मर।' } ] },
    ending_boat: { en: [ { speaker: 'SYSTEM', text: '*Speedboat races toward horizon*' }, { speaker: 'NAITIK', text: 'We made it, brother. Free at last.' }, { speaker: 'NITISH', text: 'Yeah. Beach, sun, no more walls. Let\'s enjoy.' }, { speaker: 'SYSTEM', text: '*They relax on the beach as credits roll*' } ], hi: [ { speaker: 'सिस्टम', text: '*स्पीडबोट क्षितिज की ओर दौड़ती है*' }, { speaker: 'नैतिक', text: 'हम निकल गए, भाई। आखिर आज़ाद।' }, { speaker: 'नीतिश', text: 'हाँ। समुद्र, धूप, अब कोई दीवार नहीं। एन्जॉय करते हैं।' }, { speaker: 'सिस्टम', text: '*वे समुद्र तट पर आराम करते हैं जब क्रेडिट्स चलते हैं*' } ] },
    ending_kishan: { en: [ { speaker: 'OFFICER KISHAN', text: 'You two have caused enough trouble. Get in the car.' }, { speaker: 'NAITIK', text: 'Kishan? You\'re helping us?' }, { speaker: 'KISHAN', text: 'Let\'s say I owe you one. City\'s big enough for all of us. New identities, clean records.' }, { speaker: 'SYSTEM', text: '*They drive away into the night*' } ], hi: [ { speaker: 'ऑफिसर किशन', text: 'तुम दोनों ने बहुत उत्पात मचाया। गाड़ी में बैठो।' }, { speaker: 'नैतिक', text: 'किशन? तुम हमारी मदद कर रहे हो?' }, { speaker: 'किशन', text: 'मान लो मेरा एहसान था। शहर हम सबके लिए काफी बड़ा है। नई पहचान, साफ रिकॉर्ड।' }, { speaker: 'सिस्टम', text: '*वे रात में गाड़ी से निकल जाते हैं*' } ] },
    ending_stay: { en: [ { speaker: 'SYSTEM', text: '*They stand on a rooftop overlooking the city*' }, { speaker: 'NAITIK', text: 'We could run. But this city... it\'s ours now.' }, { speaker: 'NITISH', text: 'New names, new lives. But we stay. Together.' }, { speaker: 'SYSTEM', text: '*City lights shine below as they begin their new chapter*' } ], hi: [ { speaker: 'सिस्टम', text: '*वे एक छत पर खड़े हैं, शहर को देखते हुए*' }, { speaker: 'नैतिक', text: 'हम भाग सकते थे। लेकिन ये शहर... अब हमारा है।' }, { speaker: 'नीतिश', text: 'नए नाम, नई जिंदगी। लेकिन हम यहीं रहेंगे। साथ में।' }, { speaker: 'सिस्टम', text: '*शहर की रोशनी नीचे चमकती है जब वे नया अध्याय शुरू करते हैं*' } ] },
    shopkeeper: { en: { greet: 'Welcome! Best prices in the city.', buy: 'Good choice!', sell: 'Fair deal.' }, hi: { greet: 'स्वागत है! शहर में सबसे सस्ता।', buy: 'बढ़िया पसंद!', sell: 'सौदा पक्का।' } },
    guard: { en: { greet: 'Move along, citizen.', warn: 'Don\'t make me repeat myself.', attack: 'Stop right there!' }, hi: { greet: 'चलो आगे बढ़ो, नागरिक।', warn: 'दोबारा मत कहलवाना।', attack: 'वहीं रुक जाओ!' } },
    gangster: { en: { greet: 'Well well, fresh meat.', threaten: 'Your money or your life.', flee: 'This ain\'t worth it!' }, hi: { greet: 'अरे वाह, ताजा माल।', threaten: 'पैसा दो या जान दो।', flee: 'ये फायदे का सौदा नहीं!' } },
    prisoner: { en: { greet: 'New fish, huh?', tip: 'Keep your head down, kid.', trade: 'Got any cigarettes?' }, hi: { greet: 'नया मछली, है ना?', tip: 'सर झुकाके चल, बच्चे।', trade: 'सिगरेट है क्या?' } }
};

const Missions = {
    intro_taxi: { id: 'intro_taxi', title: { en: 'Arrival in the City', hi: 'शहर में आगमन' }, description: { en: 'Take a taxi to the prison station to meet Nitish', hi: 'नीतिश से मिलने के लिए टैक्सी से जेल स्टेशन जाओ' }, objectives: [ { en: 'Enter the taxi', hi: 'टैक्सी में बैठो' }, { en: 'Arrive at prison station', hi: 'जेल स्टेशन पहुँचो' }, { en: 'Talk to Nitish', hi: 'नीतिश से बात करो' } ], reward: 100, location: 'city' },
    meet_nitish: { id: 'meet_nitish', title: { en: 'Visit Nitish in Prison', hi: 'जेल में नीतिश से मिलो' }, description: { en: 'Learn what Nitish needs for his release', hi: 'पता करो नीतिश को रिहाई के लिए क्या चाहिए' }, objectives: [ { en: 'Enter prison', hi: 'जेल में प्रवेश करो' }, { en: 'Find Nitish in cell', hi: 'कोठरी में नीतिश को ढूंढो' }, { en: 'Listen to his plan', hi: 'उसकी योजना सुनो' } ], reward: 200, location: 'prison' },
    get_house: { id: 'get_house', title: { en: 'Secure a Safehouse', hi: 'सुरक्षित ठिकाना बनाओ' }, description: { en: 'Get a house to stay at night, avoid gangsters', hi: 'रात को रहने के लिए घर लो, गुंडों से बचो' }, objectives: [ { en: 'Find available house', hi: 'उपलब्ध घर ढूंढो' }, { en: 'Pay rent/deposit', hi: 'किराया/जमा दो' }, { en: 'Sleep there at night', hi: 'रात को वहाँ सोओ' } ], reward: 500, location: 'house' },
    earn_fine: { id: 'earn_fine', title: { en: 'Earn 5000 Paisa for Fine', hi: 'जुर्माने के लिए 5000 पैसा कमाओ' }, description: { en: 'Work jobs around the city to pay Nitish\'s fine', hi: 'शहर में काम करके नीतिश का जुर्माना भरो' }, objectives: [ { en: 'Complete cleaning jobs', hi: 'सफाई के काम करो' }, { en: 'Drive taxi', hi: 'टैक्सी चलाओ' }, { en: 'Work at school', hi: 'स्कूल में काम करो' }, { en: 'Or try thief jobs', hi: 'या चोर के काम करो' } ], reward: 0, location: 'city' },
    pay_fine: { id: 'pay_fine', title: { en: 'Pay the Fine', hi: 'जुर्माना भरो' }, description: { en: 'Pay 5000 paisa to release Nitish', hi: 'नीतिश को छुड़ाने के लिए 5000 पैसा भरो' }, objectives: [ { en: 'Go to prison office', hi: 'जेल कार्यालय जाओ' }, { en: 'Pay 5000 paisa', hi: '5000 पैसा भरो' }, { en: 'Get release papers', hi: 'रिहाई के कागजात लो' } ], reward: 0, location: 'prison' },
    nitish_prison_work: { id: 'nitish_prison_work', title: { en: 'Nitish: Prison Work', hi: 'नीतिश: जेल का काम' }, description: { en: 'Work in prison to earn money and reputation', hi: 'जेल में काम करके पैसा और इज्जत कमाओ' }, objectives: [ { en: 'Work in kitchen', hi: 'रसोई में काम करो' }, { en: 'Teach minors', hi: 'नाबालिगों को पढ़ाओ' }, { en: 'Library duty', hi: 'लाइब्रेरी ड्यूटी' }, { en: 'Laundry', hi: 'कपड़े धोओ' }, { en: 'Snitch (risky)', hi: 'मुखबिरी (जोखिम भरा)' } ], reward: 500, location: 'prison' },
    buy_heist_gear: { id: 'buy_heist_gear', title: { en: 'Prepare for Heist', hi: 'डकैती की तैयारी' }, description: { en: 'Buy all required gear: camouflage suit, guns, stun gun, smoke, shield', hi: 'सभी जरूरी सामान खरीदो: छद्म वेश, बंदूकें, स्टन गन, धुआं, ढाल' }, objectives: [ { en: 'Buy camouflage suit (5000)', hi: 'छद्म वेश खरीदो (5000)' }, { en: 'Buy guns (10000)', hi: 'बंदूकें खरीदो (10000)' }, { en: 'Buy stun gun (3000)', hi: 'स्टन गन खरीदो (3000)' }, { en: 'Buy smoke grenades (1000)', hi: 'धुआं ग्रेनेड खरीदो (1000)' }, { en: 'Buy shield (4000)', hi: 'ढाल खरीदो (4000)' } ], reward: 0, location: 'city' },
    bank_heist: { id: 'bank_heist', title: { en: 'The Bank Heist', hi: 'बैंक डकैती' }, description: { en: 'Rob the bank on Saturday night and escape', hi: 'शनिवार की रात बैंक लूटो और भागो' }, objectives: [ { en: 'Enter through jungle', hi: 'जंगल से घुसो' }, { en: 'Neutralize guard', hi: 'गार्ड को ठिकाने लगाओ' }, { en: 'Disable transformer', hi: 'ट्रांसफॉर्मर बंद करो' }, { en: 'Open vault', hi: 'तिजोरी खोलो' }, { en: 'Collect money', hi: 'पैसा इकट्ठा करो' }, { en: 'Escape through jungle', hi: 'जंगल से भागो' }, { en: 'Survive police chase', hi: 'पुलिस पीछा से बचो' }, { en: 'Reach beach', hi: 'समुद्र तट पहुँचो' }, { en: 'Choose ending', hi: 'अंत चुनो' } ], reward: 50000, location: 'bank' }
};

const Jobs = { cleaning: { name: { en: 'Building Cleaner', hi: 'इमारत सफाईकर्मी' }, pay: 200, duration: 30, location: 'city', reqStats: { strength: 1 } }, taxi: { name: { en: 'Taxi Driver', hi: 'टैक्सी ड्राइवर' }, pay: 300, duration: 45, location: 'city', reqStats: { driving: 2 } }, teacher: { name: { en: 'School Teacher', hi: 'स्कूल शिक्षक' }, pay: 400, duration: 60, location: 'school', reqStats: { intelligence: 3, charisma: 2 } }, staff: { name: { en: 'School Staff', hi: 'स्कूल स्टाफ' }, pay: 250, duration: 45, location: 'school', reqStats: { intelligence: 2 } }, cleaner: { name: { en: 'School Cleaner', hi: 'स्कूल सफाईकर्मी' }, pay: 180, duration: 30, location: 'school', reqStats: { strength: 1 } }, thief: { name: { en: 'Pickpocket', hi: 'जेबकतरा' }, pay: 500, duration: 20, location: 'city', reqStats: { stealth: 3, agility: 2 }, risk: 3 } };

const PrisonJobs = { kitchen: { name: { en: 'Prison Kitchen', hi: 'जेल रसोई' }, pay: 50, duration: 20, reqStats: { strength: 1 } }, teaching: { name: { en: 'Teach Minors', hi: 'नाबालिगों को पढ़ाओ' }, pay: 80, duration: 30, reqStats: { intelligence: 2, charisma: 2 } }, library: { name: { en: 'Library Assistant', hi: 'लाइब्रेरी सहायक' }, pay: 40, duration: 25, reqStats: { intelligence: 1 } }, laundry: { name: { en: 'Laundry Duty', hi: 'कपड़े धोना' }, pay: 30, duration: 20, reqStats: { strength: 1 } }, snitch: { name: { en: 'Informant', hi: 'मुखबिर' }, pay: 200, duration: 15, reqStats: { stealth: 2, charisma: 1 }, risk: 4 } };

const Shops = { general: { name: { en: 'General Store', hi: 'जनरल स्टोर' }, items: [ { id: 'food', name: { en: 'Food Pack', hi: 'खाने का पैकेट' }, price: 50, desc: { en: 'Restores 30 health', hi: '30 सेहत ठीक करता है' }, type: 'consumable' }, { id: 'water', name: { en: 'Water Bottle', hi: 'पानी की बोतल' }, price: 30, desc: { en: 'Restores 40 stamina', hi: '40 स्टैमिना ठीक करता है' }, type: 'consumable' }, { id: 'lockpick', name: { en: 'Lockpick Set', hi: 'ताला खोलने का सेट' }, price: 200, desc: { en: 'Opens locked doors', hi: 'बंद ताले खोलता है' }, type: 'tool' } ] }, ammunation: { name: { en: 'Ammu-Nation', hi: 'अम्मु-नेशन' }, items: [ { id: 'guns', name: { en: 'Handgun', hi: 'हैंडगन' }, price: 5000, desc: { en: 'Basic firearm', hi: 'बुनियादी बंदूक' }, type: 'weapon', reqLevel: 5 }, { id: 'rifle', name: { en: 'Assault Rifle', hi: 'असॉल्ट राइफल' }, price: 15000, desc: { en: 'High damage rifle', hi: 'ज्यादा नुकसान वाली राइफल' }, type: 'weapon', reqLevel: 10 }, { id: 'stun_gun', name: { en: 'Stun Gun', hi: 'स्टन गन' }, price: 3000, desc: { en: 'Non-lethal takedown', hi: 'बिना मारे बेहोश करने वाला' }, type: 'weapon' }, { id: 'shield', name: { en: 'Bulletproof Vest', hi: 'बुलेटप्रूफ वेस्ट' }, price: 4000, desc: { en: 'Reduces damage', hi: 'नुकसान कम करता है' }, type: 'gear' } ] }, clothing: { name: { en: 'Clothing Store', hi: 'कपड़े की दुकान' }, items: [ { id: 'camouflage_suit', name: { en: 'Camouflage Suit', hi: 'छद्म वेश' }, price: 5000, desc: { en: 'Stealth bonus', hi: 'चुपके से चलने में बोनस' }, type: 'gear' }, { id: 'formal_suit', name: { en: 'Formal Suit', hi: 'फॉर्मल सूट' }, price: 3000, desc: { en: 'Charisma bonus', hi: 'आकर्षण बोनस' }, type: 'gear' } ] }, blackmarket: { name: { en: 'Black Market', hi: 'काला बाजार' }, items: [ { id: 'smoke', name: { en: 'Smoke Grenade', hi: 'धुआं ग्रेनेड' }, price: 1000, desc: { en: 'Escape tool', hi: 'भागने का औजार' }, type: 'tool' }, { id: 'fake_id', name: { en: 'Fake ID', hi: 'नकली ID' }, price: 10000, desc: { en: 'New identity', hi: 'नई पहचान' }, type: 'quest' } ] } };

const Recipes = [ { id: 'simple_meal', name: { en: 'Simple Meal', hi: 'सादा खाना' }, health: 30, stamina: 20, ingredients: ['food'], time: 30, result: 'cooked_food' }, { id: 'hearty_stew', name: { en: 'Hearty Stew', hi: 'दिलदार स्टू' }, health: 60, stamina: 40, ingredients: ['food', 'water'], time: 60, result: 'cooked_food' }, { id: 'energy_drink', name: { en: 'Energy Drink', hi: 'एनर्जी ड्रिंक' }, health: 10, stamina: 80, ingredients: ['water'], time: 10, result: 'energy_drink' } ];

const TVChannels = [ { id: 'news', name: { en: 'City News', hi: 'शहर समाचार' }, desc: { en: 'Latest updates from the city', hi: 'शहर से ताजा खबरें' } }, { id: 'movies', name: { en: 'Action Movies', hi: 'एक्शन फिल्में' }, desc: { en: 'Classic action films', hi: 'क्लासिक एक्शन फिल्में' } }, { id: 'music', name: { en: 'Music Channel', hi: 'संगीत चैनल' }, desc: { en: 'Bollywood hits', hi: 'बॉलीवुड हिट्स' } }, { id: 'cooking', name: { en: 'Cooking Show', hi: 'कुकिंग शो' }, desc: { en: 'Learn new recipes', hi: 'नई रेसिपी सीखो' } } ];

const Buildings = { prison: { name: { en: 'Central Prison', hi: 'केंद्रीय जेल' }, interior: 'prison', entry: new THREE.Vector3(-50, 0, 20), exit: new THREE.Vector3(-55, 0, 20) }, bank: { name: { en: 'City Bank', hi: 'शहर बैंक' }, interior: 'bank', entry: new THREE.Vector3(80, 0, 10), exit: new THREE.Vector3(85, 0, 10) }, school: { name: { en: 'City School', hi: 'शहर स्कूल' }, interior: 'school', entry: new THREE.Vector3(-30, 0, -40), exit: new THREE.Vector3(-35, 0, -40) }, temple: { name: { en: 'Ancient Temple', hi: 'प्राचीन मंदिर' }, interior: 'temple', entry: new THREE.Vector3(20, 0, -50), exit: new THREE.Vector3(25, 0, -50) }, ammunation: { name: { en: 'Ammu-Nation', hi: 'अम्मु-नेशन' }, interior: 'ammunation', entry: new THREE.Vector3(60, 0, 30), exit: new THREE.Vector3(65, 0, 30) }, house1: { name: { en: 'Safehouse', hi: 'सुरक्षित घर' }, interior: 'house', entry: new THREE.Vector3(10, 0, 10), exit: new THREE.Vector3(15, 0, 10) }, beach: { name: { en: 'Sunset Beach', hi: 'सूर्यास्त समुद्र तट' }, interior: 'beach', entry: new THREE.Vector3(100, 0, -80), exit: new THREE.Vector3(105, 0, -80) }, jungle: { name: { en: 'Dark Jungle', hi: 'काला जंगल' }, interior: 'jungle', entry: new THREE.Vector3(70, 0, 50), exit: new THREE.Vector3(75, 0, 50) } };

// ============ WORLD CREATION ============
createWorld() {
    const groundGeo = new THREE.PlaneGeometry(2000, 2000, 50, 50);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3a5f0b, roughness: 0.9, metalness: 0 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.state.scene.add(ground);
    this.state.ground = ground;
    this.createRoads();
    this.createBuildings();
    this.createTrees();
    this.createBeach();
    this.createJungle();
    this.spawnNPCs();
    this.spawnVehicles();
}
createRoads() {
    for (let i = -5; i <= 5; i++) {
        const hRoad = new THREE.Mesh(new THREE.PlaneGeometry(1000, 12), new THREE.MeshStandardMaterial({ color: 0x333333 }));
        hRoad.rotation.x = -Math.PI / 2; hRoad.position.set(0, 0.01, i * 100); hRoad.receiveShadow = true; this.state.scene.add(hRoad);
        const vRoad = new THREE.Mesh(new THREE.PlaneGeometry(12, 1000), new THREE.MeshStandardMaterial({ color: 0x333333 }));
        vRoad.rotation.x = -Math.PI / 2; vRoad.position.set(i * 100, 0.01, 0); vRoad.receiveShadow = true; this.state.scene.add(vRoad);
    }
}
createBuildings() {
    Object.entries(Buildings).forEach(([key, building]) => {
        const group = new THREE.Group(); group.name = key; group.userData = { type: 'building', buildingId: key, enterable: true };
        const height = key === 'bank' ? 30 : (key === 'prison' ? 25 : 15);
        const width = key === 'prison' ? 40 : 20; const depth = key === 'prison' ? 30 : 20;
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), new THREE.MeshStandardMaterial({ color: building.color, roughness: 0.7, metalness: 0.1 }));
        mesh.position.set(building.entry.x, height/2, building.entry.z); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData = { buildingId: key, interactable: true }; group.add(mesh);
        const door = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), new THREE.MeshBasicMaterial({ color: 0x8B4513, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }));
        door.position.set(building.entry.x, 3, building.entry.z + depth/2 + 0.1); door.rotation.x = -Math.PI / 2; door.userData = { buildingId: key, isDoor: true }; group.add(door);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(width/1.5, 5, 4), new THREE.MeshStandardMaterial({ color: 0x8B0000 }));
        roof.position.set(building.entry.x, height + 2.5, building.entry.z); roof.rotation.y = Math.PI / 4; group.add(roof);
        this.createBuildingLabel(group, building.name[this.state.language], building.entry.x, height + 8, building.entry.z);
        group.position.copy(building.entry); this.state.scene.add(group); this.state.buildingMeshes.push(group);
    });
}
createBuildingLabel(group, text, x, y, z) {
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, 256, 64);
    ctx.font = 'bold 24px Arial'; ctx.fillStyle = '#FFD700'; ctx.textAlign = 'center'; ctx.fillText(text, 128, 40);
    const texture = new THREE.CanvasTexture(canvas); const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    sprite.position.set(x, y, z); sprite.scale.set(20, 5, 1); group.add(sprite);
}
createTrees() {
    const treeGeo = new THREE.ConeGeometry(2, 8, 8); const trunkGeo = new THREE.CylinderGeometry(0.5, 0.8, 4, 8);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x228822, roughness: 0.9 }); const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4A2C2A });
    for (let i = 0; i < 200; i++) {
        const x = (Math.random() - 0.5) * 1800; const z = (Math.random() - 0.5) * 1800;
        if (Math.abs(x) < 100 && Math.abs(z) < 100) continue;
        const g = new THREE.Group();
        const trunk = new THREE.Mesh(trunkGeo, trunkMat); trunk.position.y = 2; trunk.castShadow = true; g.add(trunk);
        const leaves = new THREE.Mesh(treeGeo, leafMat); leaves.position.y = 8; leaves.castShadow = true; g.add(leaves);
        g.position.set(x, 0, z); g.rotation.y = Math.random() * Math.PI * 2; this.state.scene.add(g);
    }
}
createBeach() {
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(300, 200), new THREE.MeshStandardMaterial({ color: 0xF5DEB3, roughness: 1 }));
    sand.rotation.x = -Math.PI / 2; sand.position.set(100, -0.1, -80); sand.receiveShadow = true; this.state.scene.add(sand);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: 0x006994, transparent: true, opacity: 0.7, metalness: 0.5, roughness: 0.3 }));
    water.rotation.x = -Math.PI / 2; water.position.set(100, -0.2, -180); this.state.scene.add(water); this.state.water = water;
    for (let i = 0; i < 20; i++) { const angle = (i / 20) * Math.PI * 2; const r = 120 + Math.random() * 30; this.createPalmTree(100 + Math.cos(angle) * r, -80 + Math.sin(angle) * r); }
}
createPalmTree(x, z) {
    const g = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 10, 6), new THREE.MeshStandardMaterial({ color: 0x8B6914 })); trunk.position.y = 5; trunk.castShadow = true; g.add(trunk);
    for (let i = 0; i < 5; i++) { const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1, 5), new THREE.MeshStandardMaterial({ color: 0x228822, side: THREE.DoubleSide })); leaf.position.y = 10 + i * 0.5; leaf.rotation.y = i * Math.PI / 2.5; leaf.rotation.x = -0.3; g.add(leaf); }
    g.position.set(x, 0, z); this.state.scene.add(g);
}
createJungle() {
    const jungle = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x1a4a1a, roughness: 1 }));
    jungle.rotation.x = -Math.PI / 2; jungle.position.set(70, -0.1, 50); jungle.receiveShadow = true; this.state.scene.add(jungle);
    for (let i = 0; i < 100; i++) {
        const x = 70 + (Math.random() - 0.5) * 180; const z = 50 + (Math.random() - 0.5) * 180;
        const g = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 8, 8), new THREE.MeshStandardMaterial({ color: 0x3D2B1F })); trunk.position.y = 4; trunk.castShadow = true; g.add(trunk);
        const leaves = new THREE.Mesh(new THREE.ConeGeometry(3, 10, 8), new THREE.MeshStandardMaterial({ color: 0x1a4a1a })); leaves.position.y = 10; leaves.castShadow = true; g.add(leaves);
        g.position.set(x, 0, z); this.state.scene.add(g);
    }
}

spawnNPCs() {
    this.createNPC('shop_general', new THREE.Vector3(-20, 1, -20), 'shopkeeper', 'general');
    this.createNPC('shop_ammo', new THREE.Vector3(60, 1, 35), 'shopkeeper', 'ammunation');
    this.createNPC('shop_clothing', new THREE.Vector3(-30, 1, 20), 'shopkeeper', 'clothing');
    this.createNPC('guard_bank1', new THREE.Vector3(80, 1, 15), 'guard', 'bank');
    this.createNPC('guard_bank2', new THREE.Vector3(85, 1, 5), 'guard', 'bank');
    this.createNPC('guard_prison1', new THREE.Vector3(-50, 1, 25), 'guard', 'prison');
    this.createNPC('guard_prison2', new THREE.Vector3(-55, 1, 15), 'guard', 'prison');
    this.createNPC('prisoner1', new THREE.Vector3(-52, 1, 22), 'prisoner', 'prison');
    this.createNPC('prisoner2', new THREE.Vector3(-48, 1, 18), 'prisoner', 'prison');
    for (let i = 0; i < 10; i++) { const x = (Math.random() - 0.5) * 300; const z = (Math.random() - 0.5) * 300; this.createNPC('civilian' + i, new THREE.Vector3(x, 1, z), 'civilian', 'city'); }
    for (let i = 0; i < 8; i++) { const x = (Math.random() - 0.5) * 400; const z = (Math.random() - 0.5) * 400; this.createNPC('gangster' + i, new THREE.Vector3(x, 1, z), 'gangster', 'city'); }
}
createNPC(id, position, type, location) {
    const g = new THREE.Group(); g.name = id; g.position.copy(position); g.userData = { npcId: id, type, location, health: 100, maxHealth: 100 };
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.5, 8, 16), new THREE.MeshStandardMaterial({ color: type === 'gangster' ? 0x333333 : (type === 'guard' ? 0x003366 : 0x888888), roughness: 0.7 })); body.position.y = 1; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshStandardMaterial({ color: 0xFFDBAC })); head.position.y = 2.2; head.castShadow = true; g.add(head);
    const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 32; const ctx = canvas.getContext('2d'); ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, 128, 32); ctx.font = 'bold 14px Arial'; ctx.fillStyle = type === 'gangster' ? '#ff4444' : (type === 'guard' ? '#4488ff' : '#FFD700'); ctx.textAlign = 'center'; ctx.fillText(id, 64, 22);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true })); sprite.position.y = 2.8; sprite.scale.set(4, 1, 1); g.add(sprite);
    g.position.copy(position); this.state.scene.add(g); this.state.npcMeshes.push(g);
}
spawnVehicles() {
    for (let i = 0; i < 5; i++) { const angle = (i / 5) * Math.PI * 2; const r = 50 + Math.random() * 50; this.createVehicle('taxi', new THREE.Vector3(Math.cos(angle) * r, 0.5, Math.sin(angle) * r)); }
    this.createVehicle('police', new THREE.Vector3(-50, 0.5, 30)); this.createVehicle('police', new THREE.Vector3(80, 0.5, 20));
}
createVehicle(type, position) {
    const g = new THREE.Group(); g.name = 'vehicle_' + type + '_' + Date.now() + '_' + Math.random(); g.position.copy(position); g.userData = { type, vehicleType: type, speed: 0, maxSpeed: type === 'taxi' ? 20 : 25, driver: null };
    const body = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 4), new THREE.MeshStandardMaterial({ color: type === 'taxi' ? 0xFFD700 : (type === 'police' ? 0x003366 : 0x888888), roughness: 0.3, metalness: 0.5 })); body.position.y = 0.5; body.castShadow = true; g.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 2), new THREE.MeshStandardMaterial({ color: type === 'taxi' ? 0xFFD700 : 0x003366 })); roof.position.y = 1.4; g.add(roof);
    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16); const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    [[-1, 0.3, -1.5], [1, 0.3, -1.5], [-1, 0.3, 1.5], [1, 0.3, 1.5]].forEach(([x, y, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16), wheelMat); w.rotation.x = Math.PI / 2; w.position.set(x, y, z); w.castShadow = true; g.add(w); });
    if (type === 'police') { const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.3), new THREE.MeshBasicMaterial({ color: 0xff0000 })); l1.position.set(-0.5, 1.2, 2); g.add(l1); const l2 = l1.clone(); l2.material = new THREE.MeshBasicMaterial({ color: 0x0000ff }); l2.position.set(0.5, 1.2, 2); g.add(l2); }
    g.position.copy(position); this.state.scene.add(g); this.state.vehicleMeshes.push(g);
}
createPlayer() {
    const g = new THREE.Group(); g.name = 'player';
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.5, 8, 16), new THREE.MeshStandardMaterial({ color: 0x4488FF, roughness: 0.7 })); body.position.y = 1; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshStandardMaterial({ color: 0xFFDBAC })); head.position.y = 2.2; head.castShadow = true; g.add(head);
    const armGeo = new THREE.CapsuleGeometry(0.15, 0.8, 4, 8); const armMat = new THREE.MeshStandardMaterial({ color: 0x4488FF });
    const lArm = new THREE.Mesh(armGeo, armMat); lArm.position.set(-0.7, 1.5, 0); lArm.rotation.z = 0.2; g.add(lArm);
    const rArm = lArm.clone(); rArm.position.x = 0.7; rArm.rotation.z = -0.2; g.add(rArm);
    const legGeo = new THREE.CapsuleGeometry(0.2, 0.9, 4, 8); const legMat = new THREE.MeshStandardMaterial({ color: 0x224488 });
    const lLeg = new THREE.Mesh(legGeo, legMat); lLeg.position.set(-0.2, -0.5, 0); g.add(lLeg);
    const rLeg = lLeg.clone(); rLeg.position.x = 0.2; g.add(rLeg);
    g.position.copy(this.state.player.position); this.state.scene.add(g); this.state.playerMesh = g;
    this.state.camera.position.set(0, 5, 10); this.state.camera.lookAt(g.position);
}
initSystems() {
    this.state.missionSystem = new MissionSystem(this);
    this.state.jobSystem = new JobSystem(this);
    this.state.heistSystem = new HeistSystem(this);
    this.state.missionSystem.startMission('intro_taxi');
}
loadGame() {
    const saved = localStorage.getItem('thenfiles_save');
    if (saved) { try { const data = JSON.parse(saved); Object.assign(this.state, data); this.applyLoadedState(); } catch (e) { console.error('Failed to load save:', e); } }
}
applyLoadedState() {
    if (this.state.playerMesh && this.state.player.position) { this.state.playerMesh.position.set(this.state.player.position.x, this.state.player.position.y, this.state.player.position.z); }
    if (this.state.player.type === 'Nitish' && this.state.nitishReleased) { this.switchCharacterModel('Nitish'); }
    this.updateHUD();
    this.state.completedMissions.forEach(id => this.state.missionSystem.completeMission(id));
    this.state.ownedItems.forEach(id => this.state.missionSystem.addItem(id));
    Object.assign(this.state.flags, this.state.flags);
}
saveGame() {
    const data = { player: { ...this.state.player, position: this.state.playerMesh ? this.state.playerMesh.position.toArray() : this.state.player.position }, worldTime: this.state.worldTime, paisa: this.state.paisa, fineAmount: this.state.fineAmount, finePaid: this.state.finePaid, nitishReleased: this.state.nitishReleased, heistPrepared: this.state.heistPrepared, heistCompleted: this.state.heistCompleted, chosenEnding: this.state.chosenEnding, currentLocation: this.state.currentLocation, completedMissions: this.state.completedMissions, ownedItems: this.state.ownedItems, flags: this.state.flags, hasCamouflageSuit: this.state.hasCamouflageSuit, hasGuns: this.state.hasGuns, hasStunGun: this.state.hasStunGun, hasSmoke: this.state.hasSmoke, hasShield: this.state.hasShield };
    localStorage.setItem('thenfiles_save', JSON.stringify(data));
    if (window.Android && window.Android.saveGame) { window.Android.saveGame(JSON.stringify(data)); }
}
startGameLoop() {
    const animate = () => { requestAnimationFrame(animate); if (!this.state.isPaused && !this.state.inMenu && !this.state.inDialogue && !this.state.inCinematic) { const delta = this.clock.getDelta(); this.update(delta); } this.render(); }; animate();
}
updateSunPosition() { const h = this.state.worldTime.hour + this.state.worldTime.minute / 60; const dp = h/24; const a = dp * Math.PI * 2 - Math.PI / 2; const a = dp * Math.PI * 2 - Math.PI / 2; this.state.sun.position.set(Math.cos(a) * 200, Math.sin(a) * 200 + 100, Math.sin(a * 0.5) * 100); const inten = Math.max(0.1, Math.sin(dp * Math.PI); this.state.sun.intensity = inten; const amb = this.state.scene.children.find(c => c.type === 'AmbientLight'); if (amb) amb.intensity = 0.3 + inten * 0.4; if (h >= 5 && h < 19) { this.state.scene.background = new THBREE.Color(0x87CEEB); this.state.scene.fog.color = new THBREE.Color(0x87CEEB); } else { this.state.scene.background = new THBREE.Color(0x1a1a2e); this.state.scene.fog.color = new THBREE.Color(0x1a1a2e); } }updateHuD() { const el = document.getElementById('headLud'); if (el) { el.textContent = this.state.player.type; el.style.color = this.state.player.type === 'Nitish' ? '#FF6600' : '#FFD700'; } const loc = this.state.locations[this.state.currentLocation]?.name[this.state.language]||this.state.currentLocation; document.getElementById('locationName').textContent = loc; document.getElementById('timeDisplay').textContent = String(this.state.worldTime.hour).padStart(2, '0') + ':' + String(this.state.worldTime.minute).padStart(2, '0); const days = ['Monday', Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']; const dayName = days[((this.state.worldTime.day - 1) % 7]; if (this.state.worldTime.hour >= 5 && this.state.worldTime.hour < 19) { this.state.scene.background = new THREERRE.Color(0x87CEEB); this.state.scene.fog.color = new THBREE.Color(0x87CEEB); } else { this.state.scene.background = new THREERRE.Color(0x1a1a2e); this.state.scene.fog.color = new THBREE.Color(0x1a1a2e); } document.getElementById('dayDisplay').textContent = ` Day ${this.state.worldTime.day} - ${dayName}` ; document.getElementById('paisaDisplay').textContent = '₤' + this.state.paisa.toLocaleString(); document.getElementById('healthFill').style.width = (this.state.player.health / this.state.player.maxHealth * 100) + '%'; document.getElementById('staminaFill').style.width = (this.state.player.stamina / this.state.player.maxStamina + 100) + '%%'; const nitishBtn = document.querySelector('#char-switch .btn:neth-child(2)'); if (nitishBtn) { nitishBtn.disabled = !this.state.nitishReleased; nitishBtn.style.opacity = this.state.nitishReleased ? '1' : '0.5'; } const jobHud = document.getElementById('job-hud'); if (this.state.jobSystem && this.state.jobSystem.activeJob) { document.getElementById('job-hud').style.display = 'block'; document.getElementById('jobStatus').textContent = this.state.jobSystem.activeJob.name[this.state.language]; document.getElementById('dobProgresr').textContent = this.state.jobSystem.progress + '/'+ this.state.jobSystem.target; else { document.getElementById('dobhud').style.display = 'none'; } const heistHud = document.getElementById('heist-hud'); if (this.state.heistSystem && this.state.heistSystem.isActive) { document.getElementById('heist-hud').style.display = 'block'; document.getElementById('heistPhase').textContent = this.state.heistSystem.phase; document.getElementById('heistMoney').textContent = `₤${this.state.heistSystem.moneyyer] ~ ?$){this.state.heistSystem.moneyyer} ?<?{this.state.heistSystem.moneyer}
updateHUD() {
    const el = document.getElementById('hudCharacter');
    if (el) { el.textContent = this.state.player.type; el.style.color = this.state.player.type === 'Nitish' ? '#FF6600' : '#FFD700'; }
    const loc = this.state.locations[this.state.currentLocation]?.name[this.state.language] || this.state.currentLocation;
    document.getElementById('locationName').textContent = loc;
    document.getElementById('timeDisplay').textContent = String(this.state.worldTime.hour).padStart(2, '0') + ':' + String(this.state.worldTime.minute).padStart(2, '0');
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayName = days[(this.state.worldTime.day - 1) % 7];
    document.getElementById('dayDisplay').textContent = 'Day ' + this.state.worldTime.day + ' - ' + dayName;
    document.getElementById('paisaDisplay').textContent = '₹' + this.state.paisa.toLocaleString();
    document.getElementById('healthFill').style.width = (this.state.player.health / this.state.player.maxHealth * 100) + '%';
    document.getElementById('staminaFill').style.width = (this.state.player.stamina / this.state.player.maxStamina * 100) + '%';
    const nitishBtn = document.querySelector('#char-switch .btn:nth-child(2)');
    if (nitishBtn) { nitishBtn.disabled = !this.state.nitishReleased; nitishBtn.style.opacity = this.state.nitishReleased ? '1' : '0.5'; }
    if (this.state.jobSystem && this.state.jobSystem.activeJob) { document.getElementById('job-hud').style.display = 'block'; document.getElementById('jobStatus').textContent = this.state.jobSystem.activeJob.name[this.state.language]; document.getElementById('jobProgress').textContent = this.state.jobSystem.progress + '/' + this.state.jobSystem.target; } else { document.getElementById('job-hud').style.display = 'none'; }
    if (this.state.heistSystem && this.state.heistSystem.isActive) { document.getElementById('heist-hud').style.display = 'block'; document.getElementById('heistPhase').textContent = this.state.heistSystem.phase; document.getElementById('heistMoney').textContent = '₹' + this.state.heistSystem.moneyCollected + '/₹50000'; } else { document.getElementById('heist-hud').style.display = 'none'; }
}
updateMinimap() {
    const ctx = this.state.minimapCtx; if (!ctx) return;
    const size = 180; const scale = 0.08; const center = size / 2;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#666'; this.state.buildingMeshes.forEach(b => { const x = center + b.position.x * scale; const y = center - b.position.z * scale; ctx.fillRect(x - 8, y - 8, 16, 16); });
    if (this.state.playerMesh) { const px = center + this.state.playerMesh.position.x * scale; const py = center - this.state.playerMesh.position.z * scale; ctx.fillStyle = '#FFD700'; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill(); const dir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.state.playerMesh.rotation.y); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dir.x * 10, py - dir.z * 10); ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = '#FF4444'; this.state.npcMeshes.forEach(npc => { if (!npc.visible) return; const x = center + npc.position.x * scale; const y = center - npc.position.z * scale; ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#00FFFF'; this.state.vehicleMeshes.forEach(v => { const x = center + v.position.x * scale; const y = center - v.position.z * scale; ctx.fillRect(x - 2, y - 2, 4, 4); });
}
onMapClick(e) {
    if (!this.state.mapCanvas) return;
    const rect = this.state.mapCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left; const y = e.clientY - rect.top;
    const scale = 0.08; const center = 200;
    const worldX = (x - center) / scale; const worldZ = -(y - center) / scale;
    let targetLocation = null;
    Object.entries(Buildings).forEach(([key, building]) => { const dist = Math.sqrt(Math.pow(worldX - building.entry.x, 2) + Math.pow(worldZ - building.entry.z, 2)); if (dist < 30 && this.state.locations[key]?.unlocked) { targetLocation = key; } });
    if (targetLocation) { this.fastTravel(targetLocation); this.closeMenu('menuMap'); }
}
fastTravel(location) {
    const building = Buildings[location];
    if (building && this.state.playerMesh) { this.state.playerMesh.position.copy(building.entry); this.state.playerMesh.position.y = 1; this.state.currentLocation = location; this.showNotification('Fast traveled to ' + building.name[this.state.language]); }
}
render() { this.state.renderer.render(this.state.scene, this.state.camera); }
tryInteract() {
    if (!this.state.playerMesh) return;
    const raycaster = new THREE.Raycaster(); raycaster.setFromCamera(new THREE.Vector2(0, 0), this.state.camera);
    const interactables = [...this.state.buildingMeshes, ...this.state.npcMeshes, ...this.state.vehicleMeshes];
    const intersects = raycaster.intersectObjects(interactables, true);
    if (intersects.length > 0) { const obj = intersects[0].object; const userData = obj.userData || obj.parent?.userData; if (userData) { if (userData.buildingId) this.enterBuilding(userData.buildingId); else if (userData.npcId) this.talkToNPC(userData.npcId, userData.type); else if (userData.vehicleType) this.enterVehicle(obj.parent || obj); } }
}
enterBuilding(buildingId) {
    const building = Buildings[buildingId]; if (!building) return;
    if (!this.state.locations[buildingId]?.unlocked && buildingId !== 'house1') { this.showNotification(building.name[this.state.language] + ' is locked!'); return; }
    this.state.currentLocation = buildingId; this.state.playerMesh.position.copy(building.entry); this.state.playerMesh.position.y = 1;
    this.showNotification('Entered ' + building.name[this.state.language]);
    if (buildingId === 'house1' && !this.state.flags.got_house) { this.state.flags.got_house = true; this.showNotification('You now have a safehouse! Sleep here at night to avoid gangsters.'); }
}
talkToNPC(npcId, type) {
    const dialogue = Dialogues[type] || { en: { greet: 'Hello!' }, hi: { greet: 'नमस्ते!' } };
    const text = dialogue[this.state.language]?.greet || dialogue.en.greet;
    const name = type.charAt(0).toUpperCase() + type.slice(1);
    this.openDialogue(name, text, [ { text: { en: 'Talk about work', hi: 'काम के बारे में बात करो' }, action: () => this.openJobBoard() }, { text: { en: 'Trade', hi: 'वॏपार करो' }, action: () => this.openShop(type) }, { text: { en: 'Goodbye', hi: 'अलविदा' }, action: () => this.closeDialogue() } ]);
}
enterVehicle(vehicle) {
    if (!vehicle || vehicle.userData.driver) return;
    vehicle.userData.driver = this.state.playerMesh;
    this.state.playerMesh.visible = false;
    this.state.camera.position.set(0, 5, 15);
    this.state.camera.parent = vehicle;
    this.showNotification('Entered ' + vehicle.userData.vehicleType + '. Use WASD to drive.');
}
exitVehicle() {
    const vehicle = this.state.camera.parent;
    if (!vehicle || !vehicle.userData.driver) return;
    vehicle.userData.driver = null;
    this.state.playerMesh.visible = true;
    this.state.playerMesh.position.copy(vehicle.position);
    this.state.playerMesh.position.y = 1;
    this.state.camera.parent = null;
    this.state.camera.position.set(0, 5, 10);
    this.showNotification('Exited vehicle.');
}

// ============ JOBS ============
openJobBoard() {
    const menu = document.getElementById('menuJobBoard');
    const list = document.getElementById('jobList');
    list.innerHTML = '';
    const availableJobs = this.getAvailableJobs();
    availableJobs.forEach(job => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.textContent = job.name[this.state.language] + ' - ₹' + job.pay + ' (' + job.duration + ' min)';
        btn.onclick = () => { this.startJob(job.id); this.closeMenu('menuJobBoard'); };
        if (!this.canDoJob(job)) { btn.disabled = true; btn.style.opacity = '0.5'; btn.textContent += ' [Requirements not met]'; }
        list.appendChild(btn);
    });
    this.openMenu('menuJobBoard');
}
getAvailableJobs() {
    const jobs = [];
    if (this.state.player.type === 'Nitish' && this.state.currentLocation === 'prison') {
        Object.entries(PrisonJobs).forEach(([id, job]) => { jobs.push({ id, ...job, isPrison: true }); });
    } else {
        Object.entries(Jobs).forEach(([id, job]) => { if (job.location === this.state.currentLocation || job.location === 'city') { jobs.push({ id, ...job, isPrison: false }); } });
    }
    return jobs;
}
canDoJob(job) { if (!job.reqStats) return true; return Object.entries(job.reqStats).every(([stat, val]) => this.state.player.stats[stat] >= val); }
startJob(jobId) {
    const job = Jobs[jobId] || PrisonJobs[jobId];
    if (!job) return;
    this.state.jobSystem.startJob(jobId, job);
    this.showNotification('Started: ' + job.name[this.state.language]);
}
openShop(shopType) {
    const shop = Shops[shopType] || Shops.general;
    const menu = document.getElementById('menuShop');
    const title = document.getElementById('shopTitle');
    const items = document.getElementById('shopItems');
    title.textContent = shop.name[this.state.language];
    items.innerHTML = '';
    shop.items.forEach(item => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        const owned = this.state.ownedItems.includes(item.id);
        btn.textContent = item.name[this.state.language] + ' - ₹' + item.price + (owned ? ' (Owned)' : '');
        btn.onclick = () => this.buyItem(item.id, item.price);
        if (owned || this.state.paisa < item.price) { btn.disabled = true; btn.style.opacity = '0.5'; }
        items.appendChild(btn);
    });
    this.openMenu('menuShop');
}
buyItem(itemId, price) {
    if (this.state.paisa >= price) {
        this.state.paisa -= price;
        this.state.ownedItems.push(itemId);
        this.applyItemEffect(itemId);
        this.showNotification('Purchased! -₹' + price);
        this.saveGame();
        if (itemId === 'camouflage_suit') this.state.hasCamouflageSuit = true;
        if (itemId === 'guns') this.state.hasGuns = true;
        if (itemId === 'stun_gun') this.state.hasStunGun = true;
        if (itemId === 'smoke') this.state.hasSmoke = true;
        if (itemId === 'shield') this.state.hasShield = true;
        this.checkHeistReady();
    } else { this.showNotification('Not enough paisa!'); }
}
applyItemEffect(itemId) {
    const effects = { food: () => { this.state.player.health = Math.min(this.state.player.maxHealth, this.state.player.health + 30); }, water: () => { this.state.player.stamina = Math.min(this.state.player.maxStamina, this.state.player.stamina + 40); }, camouflage_suit: () => { this.showNotification('Camouflage suit equipped! Stealth increased.'); }, guns: () => { this.showNotification('Guns equipped! Combat ready.'); }, stun_gun: () => { this.showNotification('Stun gun equipped! Non-lethal takedowns.'); }, shield: () => { this.showNotification('Shield equipped! Damage reduced.'); }, smoke: () => { this.showNotification('Smoke grenades ready!'); } };
    if (effects[itemId]) effects[itemId]();
}
checkHeistReady() {
    if (this.state.hasCamouflageSuit && this.state.hasGuns && this.state.hasStunGun && this.state.hasSmoke && this.state.hasShield) {
        this.state.heistPrepared = true;
        this.showNotification('Heist gear complete! Wait for Saturday night.');
    }
}
completeMission(missionId) {
    if (this.state.completedMissions.includes(missionId)) return;
    this.state.completedMissions.push(missionId);
    const mission = Missions[missionId];
    if (mission) { this.addPaisa(mission.reward); this.showNotification('Mission Complete: ' + mission.title[this.state.language] + '! +₹' + mission.reward); }
    this.saveGame();
}
addPaisa(amount) { this.state.paisa += amount; this.updateHUD(); }
startHeist() {
    if (!this.state.heistPrepared) { this.showNotification('Heist not prepared! Buy all gear first.'); return; }
    if (!this.state.finePaid || !this.state.nitishReleased) { this.showNotification('Complete prerequisites first!'); return; }
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (days[(this.state.worldTime.day - 1) % 7] !== 'Saturday') { this.showNotification('Heist only on Saturday night!'); return; }
    if (this.state.worldTime.hour < 22) { this.showNotification('Heist starts at 10 PM!'); return; }
    this.state.heistSystem.start();
    this.showNotification('HEIST STARTED! Enter through the jungle.');
}
startMinigame(type, onComplete) {
    switch(type) {
        case 'cooking': this.startCookingMinigame(onComplete); break;
        case 'pickpocket': this.startPickpocketMinigame(onComplete); break;
        case 'lockpick': this.startLockpickMinigame(onComplete); break;
        case 'teaching': this.startTeachingMinigame(onComplete); break;
        case 'sorting': this.startSortingMinigame(onComplete); break;
        case 'laundry': this.startLaundryMinigame(onComplete); break;
        case 'snitch': this.startSnitchMinigame(onComplete); break;
        case 'driving': this.startDrivingMinigame(onComplete); break;
        case 'vault_hack': this.startVaultHackMinigame(onComplete); break;
    }
}
// HeistSystem class and game initialization - appended to game.js
class HeistSystem { constructor(game) { this.game = game; this.isActive = false; this.phase = 'PLANNING'; this.moneyCollected = 0; this.guardsNeutralized = 0; this.transformerDisabled = false; this.vaultOpened = false; } start() { this.isActive = true; this.phase = 'APPROACH_JUNGLE'; this.moneyCollected = 0; this.guardsNeutralized = 0; this.transformerDisabled = false; this.vaultOpened = false; this.game.showNotification('HEIST STARTED! Phase 1: Approach through jungle.'); this.spawnHeistGuards(); } spawnHeistGuards() { for (let i = 0; i < 4; i++) { const angle = (i / 4) * Math.PI * 2; const x = 80 + Math.cos(angle) * 15; const z = 10 + Math.sin(angle) * 15; this.game.createNPC('heist_guard_' + i, new THREE.Vector3(x, 1, z), 'guard', 'bank'); } } update(delta) { if (!this.isActive) return; if (this.phase === 'APPROACH_JUNGLE' && this.game.state.playerMesh) { const dist = this.game.state.playerMesh.position.distanceTo(new THREE.Vector3(70, 1, 50)); if (dist < 20) { this.phase = 'NEUTRALIZE_GUARD'; this.game.showNotification('Phase 2: Neutralize the guard quietly!'); } } if (this.phase === 'NEUTRALIZE_GUARD' && this.guardsNeutralized > 0) { this.phase = 'DISABLE_TRANSFORMER'; this.game.showNotification('Phase 3: Disable the transformer!'); } if (this.phase === 'DISABLE_TRANSFORMER' && this.transformerDisabled) { this.phase = 'ENTER_VAULT'; this.game.showNotification('Phase 4: Enter the vault!'); } if (this.phase === 'ENTER_VAULT' && this.vaultOpened) { this.phase = 'COLLECT_LOOT'; this.game.showNotification('Phase 5: Collect the money!'); } if (this.phase === 'COLLECT_LOOT' && this.moneyCollected >= 50000) { this.phase = 'ESCAPE_JUNGLE'; this.game.showNotification('Phase 6: Escape through jungle! Police incoming!'); this.spawnPolice(); } if (this.phase === 'ESCAPE_JUNGLE') { const dist = this.game.state.playerMesh?.position.distanceTo(new THREE.Vector3(100, 1, -80)); if (dist && dist < 30) { this.phase = 'REACH_BEACH'; this.game.showNotification('Phase 7: Reached beach! Choose your escape!'); this.showEndingChoices(); } } spawnPolice() { for (let i = 0; i < 6; i++) { const angle = (i / 6) * Math.PI * 2; const x = 80 + Math.cos(angle) * 30; const z = 10 + Math.sin(angle) * 30; this.game.createNPC('police_' + i, new THREE.Vector3(x, 1, z), 'guard', 'bank'); } } showEndingChoices() { const menu = document.createElement('div'); menu.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.95);border:3px solid #FFD700;border-radius:12px;padding:24px;min-width:320px;z-index:1000;color:#FFD700;text-align:center'; menu.innerHTML = '<h2>CHOOSE YOUR ESCAPE</h2><button class=\"btn\" style=\"margin:8px 0;background:#228822;border-color:#228822\" onclick=\"game.chooseEnding(\'boat\')\">Boat Escape - Sail to freedom</button><button class=\"btn\" style=\"margin:8px 0;background:#884400;border-color:#884400\" onclick=\"game.chooseEnding(\'kishan\')\">Deal with Officer Kishan</button><button class=\"btn\" style=\"margin:8px 0;background:#444;border-color:#666\" onclick=\"game.chooseEnding(\'stay\')\">Stay in City - New Identity</button>'; document.body.appendChild(menu); this.game.state.inMenu = true; } chooseEnding(type) { this.isActive = false; document.body.querySelectorAll('[style*=\"z-index:1000\"]').forEach(el => el.remove()); this.game.state.inMenu = false; this.game.state.chosenEnding = type; this.game.state.heistCompleted = true; this.game.queueCinematic('ending_' + type); } }
let game;
window.addEventListener('DOMContentLoaded', () => { game = new TheNFilesGame(); window.game = game; });
window.loadGameState = (json) => game?.loadGameState(json);
window.getGameState = () => game?.getGameState();
