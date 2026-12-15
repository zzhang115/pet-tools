/* ========================================================
   GLOBALS
======================================================== */
let petTypes = { age: 'dog', food: 'dog', wt: 'dog', vax: 'dog', cost: 'dog', gr: 'dog', calorie: 'dog', homemade: 'dog' };
let toxicFilter = 'dog';
let ageChartInst, foodChartInst, weightChartInst, costChartInst, growthChartInst, calorieChartInst;

/* ========================================================
   BREED DATA — source: AKC, VCA, ASPCA breed standards
======================================================== */
const DOG_BREEDS = [
  // Toy
  { name: 'Chihuahua',                    size: 'toy',    male: [4,6],    female: [3,5],   lifespan: 15, adultMonths: 9  },
  { name: 'Yorkshire Terrier',            size: 'toy',    male: [5,7],    female: [4,7],   lifespan: 14, adultMonths: 10 },
  { name: 'Maltese',                      size: 'toy',    male: [4,7],    female: [4,6],   lifespan: 14, adultMonths: 10 },
  { name: 'Toy Poodle',                   size: 'toy',    male: [4,6],    female: [4,6],   lifespan: 15, adultMonths: 10 },
  { name: 'Pomeranian',                   size: 'toy',    male: [3,7],    female: [3,7],   lifespan: 14, adultMonths: 10 },
  { name: 'Papillon',                     size: 'toy',    male: [5,10],   female: [5,9],   lifespan: 14, adultMonths: 10 },
  { name: 'Dachshund (Miniature)',        size: 'toy',    male: [8,11],   female: [7,10],  lifespan: 14, adultMonths: 11 },
  // Small
  { name: 'Shih Tzu',                     size: 'small',  male: [9,16],   female: [9,16],  lifespan: 14, adultMonths: 10 },
  { name: 'Beagle',                       size: 'small',  male: [20,30],  female: [19,25], lifespan: 13, adultMonths: 11 },
  { name: 'French Bulldog',              size: 'small',  male: [20,28],  female: [16,24], lifespan: 11, adultMonths: 12 },
  { name: 'Cavalier King Charles Spaniel',size: 'small', male: [13,18],  female: [12,18], lifespan: 12, adultMonths: 11 },
  { name: 'Miniature Schnauzer',          size: 'small',  male: [11,20],  female: [10,15], lifespan: 14, adultMonths: 11 },
  { name: 'Pembroke Welsh Corgi',         size: 'small',  male: [25,30],  female: [22,28], lifespan: 13, adultMonths: 12 },
  { name: 'Pug',                          size: 'small',  male: [14,18],  female: [13,17], lifespan: 12, adultMonths: 11 },
  { name: 'Boston Terrier',               size: 'small',  male: [12,25],  female: [11,22], lifespan: 13, adultMonths: 11 },
  { name: 'Cocker Spaniel',               size: 'small',  male: [24,30],  female: [20,25], lifespan: 13, adultMonths: 12 },
  { name: 'Miniature Poodle',             size: 'small',  male: [10,15],  female: [10,15], lifespan: 15, adultMonths: 11 },
  { name: 'Dachshund (Standard)',         size: 'small',  male: [16,32],  female: [14,28], lifespan: 13, adultMonths: 12 },
  { name: 'Mixed Breed (Small)',          size: 'small',  male: [15,25],  female: [12,22], lifespan: 14, adultMonths: 11 },
  // Medium
  { name: 'Border Collie',                size: 'medium', male: [30,55],  female: [27,42], lifespan: 14, adultMonths: 14 },
  { name: 'Australian Shepherd',          size: 'medium', male: [50,65],  female: [40,55], lifespan: 13, adultMonths: 14 },
  { name: 'Siberian Husky',               size: 'medium', male: [45,60],  female: [35,50], lifespan: 13, adultMonths: 18 },
  { name: 'English Bulldog',              size: 'medium', male: [50,55],  female: [40,50], lifespan: 10, adultMonths: 18 },
  { name: 'English Springer Spaniel',     size: 'medium', male: [45,55],  female: [35,45], lifespan: 13, adultMonths: 14 },
  { name: 'Whippet',                      size: 'medium', male: [25,40],  female: [25,35], lifespan: 14, adultMonths: 12 },
  { name: 'American Pit Bull Terrier',    size: 'medium', male: [35,60],  female: [30,50], lifespan: 12, adultMonths: 18 },
  { name: 'Basset Hound',                 size: 'medium', male: [50,65],  female: [40,60], lifespan: 12, adultMonths: 14 },
  { name: 'Standard Schnauzer',           size: 'medium', male: [35,50],  female: [30,45], lifespan: 14, adultMonths: 14 },
  { name: 'Mixed Breed (Medium)',         size: 'medium', male: [30,50],  female: [25,45], lifespan: 13, adultMonths: 14 },
  // Large
  { name: 'Labrador Retriever',           size: 'large',  male: [65,80],  female: [55,70], lifespan: 12, adultMonths: 18 },
  { name: 'Golden Retriever',             size: 'large',  male: [65,75],  female: [55,65], lifespan: 12, adultMonths: 18 },
  { name: 'German Shepherd',              size: 'large',  male: [65,90],  female: [50,70], lifespan: 11, adultMonths: 18 },
  { name: 'Standard Poodle',              size: 'large',  male: [60,70],  female: [40,55], lifespan: 14, adultMonths: 18 },
  { name: 'Boxer',                        size: 'large',  male: [65,80],  female: [50,65], lifespan: 11, adultMonths: 18 },
  { name: 'Doberman Pinscher',            size: 'large',  male: [75,100], female: [60,90], lifespan: 11, adultMonths: 18 },
  { name: 'Weimaraner',                   size: 'large',  male: [70,90],  female: [55,75], lifespan: 12, adultMonths: 18 },
  { name: 'Vizsla',                       size: 'large',  male: [55,65],  female: [44,55], lifespan: 13, adultMonths: 18 },
  { name: 'Rottweiler',                   size: 'large',  male: [95,135], female: [80,100],lifespan: 10, adultMonths: 24 },
  { name: 'Belgian Malinois',             size: 'large',  male: [60,80],  female: [40,60], lifespan: 13, adultMonths: 18 },
  { name: 'Bloodhound',                   size: 'large',  male: [90,110], female: [80,100],lifespan: 10, adultMonths: 18 },
  { name: 'Mixed Breed (Large)',          size: 'large',  male: [55,80],  female: [45,70], lifespan: 12, adultMonths: 18 },
  // Giant
  { name: 'Great Dane',                   size: 'giant',  male: [140,175],female: [110,140],lifespan: 8, adultMonths: 24 },
  { name: 'Bernese Mountain Dog',         size: 'giant',  male: [80,115], female: [70,95], lifespan: 9,  adultMonths: 24 },
  { name: 'Saint Bernard',                size: 'giant',  male: [140,180],female: [120,140],lifespan: 8, adultMonths: 24 },
  { name: 'Newfoundland',                 size: 'giant',  male: [130,150],female: [100,120],lifespan: 9, adultMonths: 24 },
  { name: 'Great Pyrenees',               size: 'giant',  male: [100,160],female: [85,115], lifespan: 11, adultMonths: 24 },
  { name: 'Irish Wolfhound',              size: 'giant',  male: [140,180],female: [115,140],lifespan: 7, adultMonths: 24 },
  { name: 'Alaskan Malamute',             size: 'giant',  male: [75,100], female: [65,85], lifespan: 12, adultMonths: 24 },
  { name: 'Mixed Breed (Giant)',          size: 'giant',  male: [90,140], female: [75,120], lifespan: 10, adultMonths: 24 },
];

const CAT_BREEDS = [
  { name: 'Domestic Shorthair',    male: [8,12],  female: [6,10],  lifespan: 15, adultMonths: 12 },
  { name: 'Domestic Longhair',     male: [8,12],  female: [6,10],  lifespan: 15, adultMonths: 12 },
  { name: 'Maine Coon',            male: [15,25], female: [8,15],  lifespan: 14, adultMonths: 24 },
  { name: 'Persian',               male: [9,14],  female: [7,12],  lifespan: 13, adultMonths: 18 },
  { name: 'Siamese',               male: [8,12],  female: [6,10],  lifespan: 15, adultMonths: 12 },
  { name: 'Bengal',                male: [10,15], female: [8,12],  lifespan: 14, adultMonths: 18 },
  { name: 'Ragdoll',               male: [15,20], female: [10,15], lifespan: 13, adultMonths: 24 },
  { name: 'British Shorthair',     male: [12,18], female: [9,14],  lifespan: 14, adultMonths: 18 },
  { name: 'Abyssinian',            male: [8,12],  female: [6,10],  lifespan: 14, adultMonths: 12 },
  { name: 'Scottish Fold',         male: [9,13],  female: [6,10],  lifespan: 13, adultMonths: 12 },
  { name: 'American Shorthair',    male: [11,15], female: [8,12],  lifespan: 15, adultMonths: 14 },
  { name: 'Norwegian Forest Cat',  male: [12,20], female: [8,14],  lifespan: 14, adultMonths: 24 },
  { name: 'Russian Blue',          male: [10,12], female: [7,10],  lifespan: 15, adultMonths: 14 },
  { name: 'Turkish Angora',        male: [8,12],  female: [5,9],   lifespan: 15, adultMonths: 12 },
  { name: 'Birman',                male: [10,15], female: [8,12],  lifespan: 14, adultMonths: 18 },
  { name: 'Sphynx',                male: [8,12],  female: [6,10],  lifespan: 13, adultMonths: 12 },
  { name: 'Burmese',               male: [8,12],  female: [6,10],  lifespan: 14, adultMonths: 12 },
  { name: 'Devon Rex',             male: [6,9],   female: [5,8],   lifespan: 14, adultMonths: 12 },
  { name: 'Tonkinese',             male: [8,12],  female: [6,10],  lifespan: 14, adultMonths: 12 },
  { name: 'Mixed Breed',           male: [8,12],  female: [6,10],  lifespan: 15, adultMonths: 12 },
];

function populateBreeds(type, selectId, copy) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = '';
  if (type === 'dog') {
    const groups = [
      { label: 'Toy (< 12 lbs)', sizes: ['toy'] },
      { label: 'Small (12–30 lbs)', sizes: ['small'] },
      { label: 'Medium (30–65 lbs)', sizes: ['medium'] },
      { label: 'Large (65–135 lbs)', sizes: ['large'] },
      { label: 'Giant (135+ lbs)', sizes: ['giant'] },
    ];
    groups.forEach((g, index) => {
      const og = document.createElement('optgroup');
      og.label = copy?.breedGroups?.[index] ?? g.label;
      DOG_BREEDS.filter(b => g.sizes.includes(b.size)).forEach(b => {
        const o = document.createElement('option');
        o.value = b.name;
        o.textContent = copy?.breedNames?.[b.name] ?? b.name;
        if (b.name === prev) o.selected = true;
        og.appendChild(o);
      });
      sel.appendChild(og);
    });
  } else {
    CAT_BREEDS.forEach(b => {
      const o = document.createElement('option');
      o.value = b.name;
      o.textContent = b.name;
      if (b.name === prev) o.selected = true;
      sel.appendChild(o);
    });
  }
}


function setPetType(tool, type) {
  petTypes[tool] = type;
  const dogBtn = document.getElementById(tool + '-dog-btn');
  const catBtn = document.getElementById(tool + '-cat-btn');
  if (dogBtn) { dogBtn.classList.toggle('active', type === 'dog'); catBtn.classList.toggle('active', type === 'cat'); }
  if (tool === 'age') {
    populateBreeds(type, 'age-breed');
  }
  if (tool === 'wt') {
    populateBreeds(type, 'wt-breed');
    const bcsPhoto = document.getElementById('bcs-pet-photo');
    if (bcsPhoto) {
      if (type === 'dog') {
        bcsPhoto.src = '/images/bcs-dog.png';
        bcsPhoto.alt = 'Dog body condition score — underweight to obese';
      } else {
        bcsPhoto.src = '/images/bcs-comparison.png';
        bcsPhoto.alt = 'Cat body condition score — underweight to obese';
      }
    }
  }
  if (tool === 'gr') {
    populateBreeds(type, 'gr-breed');
  }
  if (tool === 'calorie') {
    populateBreeds(type, 'cal-breed');
  }
  if (tool === 'cost') {
    document.getElementById('cost-size').parentElement.style.display = type === 'dog' ? '' : 'none';
  }
  if (tool === 'vax') {
    showVaccines();
  }
  if (tool === 'exercise') {
    const sizeRow = document.getElementById('ex-dog-size-row');
    if (sizeRow) sizeRow.style.display = type === 'dog' ? '' : 'none';
  }
}

/* ========================================================
   WATER NEEDS CALCULATOR
======================================================== */
function calcWater() {
  const weightRaw = parseFloat(document.getElementById('water-weight').value);
  const unit = document.getElementById('water-unit').value;
  const diet = document.getElementById('water-diet').value;
  const activity = document.getElementById('water-activity').value;
  const petType = petTypes['water'] || 'dog';

  if (!weightRaw || weightRaw <= 0) { alert('Please enter your pet\'s weight.'); return; }

  const weightLbs = unit === 'kg' ? weightRaw * 2.205 : weightRaw;
  const weightKg = unit === 'kg' ? weightRaw : weightRaw / 2.205;

  let totalOz;
  if (petType === 'dog') {
    totalOz = weightLbs * 1.0;
  } else {
    totalOz = weightKg * 3.7;
  }

  const activityMult = activity === 'high' ? 1.35 : activity === 'low' ? 0.85 : 1.0;
  totalOz = totalOz * activityMult;

  let foodWaterPct = 0;
  if (diet === 'wet') foodWaterPct = 0.70;
  else if (diet === 'mixed') foodWaterPct = 0.30;
  else if (diet === 'raw') foodWaterPct = 0.60;

  const drinkOz = Math.round(totalOz * (1 - foodWaterPct));
  const drinkMl = Math.round(drinkOz * 29.57);
  const totalOzRound = Math.round(totalOz);

  document.getElementById('water-total').textContent = totalOzRound;
  document.getElementById('water-drink').textContent = drinkOz;
  document.getElementById('water-ml').textContent = drinkMl;

  let dietNote = '';
  if (diet === 'wet') dietNote = 'Wet food provides ~70% of water needs — your pet needs much less from the bowl, but fresh water must still always be available.';
  else if (diet === 'mixed') dietNote = 'Mixed diet provides ~30% of water from food. Ensure clean water is always accessible.';
  else if (diet === 'raw') dietNote = 'Raw food is ~60–70% moisture, significantly reducing bowl water needs.';
  else dietNote = 'Dry kibble has very low moisture (~10%). A full water supply from the bowl is essential.';

  let catTips = petType === 'cat' ? `<br><br><strong>Cat hydration tips:</strong> Cats evolved as desert animals with a low thirst drive — many don't drink enough water voluntarily.<br>• Use a <strong>water fountain</strong> — cats prefer moving water<br>• Place multiple bowls in different rooms<br>• Try wide, shallow bowls (cats dislike whisker fatigue)<br>• Add a splash of tuna water to encourage drinking` : '';

  const dogTips = petType === 'dog' ? `<br><br><strong>Hydration signs:</strong> Press gently on your dog's gums — they should return to pink within 2 seconds. Pale/white gums or slow return = dehydration. Skin tent test: pinch skin on the back of the neck; it should snap back immediately.` : '';

  document.getElementById('water-tips').innerHTML = `<strong>${petType === 'dog' ? '🐶' : '🐱'} Daily Water Plan:</strong> Your pet needs about <strong>${totalOzRound} oz (${Math.round(totalOzRound * 29.57)} ml)</strong> total water per day. With a ${diet} diet, they should drink at least <strong>${drinkOz} oz (${drinkMl} ml)</strong> from their bowl.<br><br>${dietNote}${catTips}${dogTips}`;

  document.getElementById('water-results').style.display = '';
}

/* ========================================================
   TREAT BUDGET CALCULATOR
======================================================== */
function updateTreatInfo() {
  const sel = document.getElementById('treat-type');
  const customRow = document.getElementById('treat-custom-row');
  customRow.style.display = sel.value === 'custom' ? '' : 'none';
}

function calcTreat() {
  const dailyCal = parseFloat(document.getElementById('treat-daily-cal').value);
  if (!dailyCal || dailyCal <= 0) { alert('Please enter your pet\'s daily calorie needs.'); return; }

  const sel = document.getElementById('treat-type');
  const selectedOpt = sel.options[sel.selectedIndex];
  let treatKcal;
  if (sel.value === 'custom') {
    treatKcal = parseFloat(document.getElementById('treat-custom-kcal').value);
    if (!treatKcal || treatKcal <= 0) { alert('Please enter the treat calories.'); return; }
  } else {
    treatKcal = parseInt(selectedOpt.getAttribute('data-kcal'));
  }

  const budget = Math.round(dailyCal * 0.10);
  const count = Math.floor(budget / treatKcal);
  const remaining = Math.round(dailyCal - budget);

  document.getElementById('treat-budget-kcal').textContent = budget;
  document.getElementById('treat-count').textContent = count > 0 ? count : '<1';
  document.getElementById('treat-remaining').textContent = remaining;

  const allTreats = [
    { name: 'Baby Carrot', kcal: 4 },
    { name: 'Blueberry', kcal: 1 },
    { name: 'Zuke\'s Mini', kcal: 3 },
    { name: 'Temptations', kcal: 2 },
    { name: 'Milk-Bone Small', kcal: 20 },
    { name: 'Greenies Teenie', kcal: 25 },
    { name: 'Milk-Bone Medium', kcal: 40 },
    { name: 'DentaStix Small', kcal: 69 },
    { name: 'Bully Stick 6"', kcal: 88 },
    { name: 'DentaStix Med', kcal: 112 },
    { name: 'Pig Ear', kcal: 180 },
  ];

  let tableHtml = `<div style="font-weight:700;margin-bottom:.5rem;font-size:.9rem">Treat comparison (with your ${budget} kcal budget):</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.85rem">`;
  tableHtml += '<tr style="background:var(--surface);font-weight:700"><th style="text-align:left;padding:.4rem .6rem;border-bottom:2px solid var(--border)">Treat</th><th style="text-align:center;padding:.4rem .6rem;border-bottom:2px solid var(--border)">kcal each</th><th style="text-align:center;padding:.4rem .6rem;border-bottom:2px solid var(--border)">Max per day</th><th style="text-align:center;padding:.4rem .6rem;border-bottom:2px solid var(--border)">Status</th></tr>';
  allTreats.forEach(t => {
    const n = Math.floor(budget / t.kcal);
    const pct = (t.kcal / budget) * 100;
    const color = pct <= 20 ? '#15803d' : pct <= 60 ? '#b45309' : '#dc2626';
    const badge = pct <= 20 ? '✅ Great' : pct <= 60 ? '⚠️ Moderate' : '🚫 High-cal';
    tableHtml += `<tr style="border-bottom:1px solid var(--border)"><td style="padding:.35rem .6rem">${t.name}</td><td style="text-align:center;padding:.35rem .6rem">${t.kcal}</td><td style="text-align:center;padding:.35rem .6rem;font-weight:700;color:${color}">${n > 0 ? n : '<1'}</td><td style="text-align:center;padding:.35rem .6rem">${badge}</td></tr>`;
  });
  tableHtml += '</table></div>';
  document.getElementById('treat-comparison').innerHTML = tableHtml;

  const warning = document.getElementById('treat-warning');
  if (count === 0) {
    warning.style.display = '';
    warning.innerHTML = `⚠️ This treat (${treatKcal} kcal) exceeds your pet's entire 10% treat budget of ${budget} kcal. Consider splitting it across multiple days or choosing a lower-calorie alternative.`;
  } else {
    warning.style.display = 'none';
  }

  document.getElementById('treat-results').style.display = '';
}

/* ========================================================
   EXERCISE PLANNER
======================================================== */
function calcExercise() {
  const weightRaw = parseFloat(document.getElementById('ex-weight').value);
  const unit = document.getElementById('ex-unit').value;
  const stage = document.getElementById('ex-stage').value;
  const petType = petTypes['exercise'] || 'dog';
  const walkMin = parseFloat(document.getElementById('ex-walk-min').value) || 30;

  if (!weightRaw || weightRaw <= 0) { alert('Please enter your pet\'s weight.'); return; }

  const weightKg = unit === 'kg' ? weightRaw : weightRaw / 2.205;

  let recommendedMin, planText, activities;

  if (petType === 'dog') {
    const size = document.getElementById('ex-size').value;
    const baseMin = { toy: 30, medium: 60, large: 60, giant: 45, 'high-energy': 120, working: 180 }[size] || 60;
    const stageMult = { puppy: 0.5, young: 1.0, adult: 0.9, senior: 0.65 }[stage] || 1.0;
    recommendedMin = Math.round(baseMin * stageMult);

    const met = 2.5;
    const walkBurn = Math.round(met * weightKg * (walkMin / 60));
    const dailyWalkSessions = recommendedMin / walkMin;
    const dailyBurn = Math.round(walkBurn * dailyWalkSessions);

    document.getElementById('ex-recommended').textContent = recommendedMin;
    document.getElementById('ex-walk-burn').textContent = walkBurn;
    document.getElementById('ex-daily-burn').textContent = dailyBurn;

    if (stage === 'puppy') {
      const puppyMonths = 4;
      planText = `<strong>🐾 Puppy Exercise (5-minute rule):</strong> Puppies should get 5 minutes of exercise per month of age, twice daily. At ~4 months old, that's 20 minutes per session. Focus on free play and short leash walks — avoid repetitive high-impact activity (jumping, long runs) until bone plates close (typically 12–18 months for medium breeds, up to 24 months for giants).<br><br>Mental stimulation (training, puzzle toys, sniffing) is equally important and less joint-stressful.`;
    } else if (stage === 'senior') {
      planText = `<strong>🐾 Senior Dog Exercise:</strong> Aim for <strong>${recommendedMin} minutes/day</strong> split into 2–3 shorter sessions (${Math.round(recommendedMin/2)}–${Math.round(recommendedMin/3)} min each). Shorter, more frequent walks are gentler on aging joints than one long walk.<br><br>Watch for signs of fatigue: lagging behind, excessive panting, limping. Switch to softer surfaces (grass, dirt paths). Swimming is excellent low-impact exercise for senior dogs with arthritis.`;
    } else {
      const sessions = size === 'high-energy' || size === 'working' ? 2 : 1;
      planText = `<strong>🐾 Daily Exercise Plan:</strong> Your ${size === 'high-energy' ? 'high-energy' : size} dog needs <strong>${recommendedMin} minutes/day</strong>.<br><br>• ${sessions === 2 ? `Split into 2 sessions: morning (${Math.round(recommendedMin*0.6)} min) + evening (${Math.round(recommendedMin*0.4)} min)` : `One main walk/session of ${recommendedMin} minutes`}<br>• Include 5–10 min of off-leash play or fetch when possible<br>• Mental exercise (training, sniff walks, puzzle feeders) counts too`;
    }

    activities = [
      { name: 'Casual Walk', met: 2.5, icon: '🚶' },
      { name: 'Brisk Walk', met: 3.5, icon: '🚶‍♂️' },
      { name: 'Jogging/Trot', met: 5.0, icon: '🏃' },
      { name: 'Fetch/Play', met: 6.5, icon: '🎾' },
      { name: 'Swimming', met: 4.0, icon: '🏊' },
      { name: 'Hiking', met: 4.5, icon: '⛰️' },
    ];

    let actHtml = '<div style="font-weight:700;margin-bottom:.5rem;font-size:.9rem">Calories burned in 30 min by activity:</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:.5rem">';
    activities.forEach(a => {
      const burn = Math.round(a.met * weightKg * 0.5);
      actHtml += `<div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:.6rem .75rem;text-align:center"><div style="font-size:1.3rem">${a.icon}</div><div style="font-size:.78rem;font-weight:700;margin:.2rem 0">${a.name}</div><div style="color:var(--orange);font-weight:700">${burn} kcal</div></div>`;
    });
    actHtml += '</div>';
    document.getElementById('ex-activities').innerHTML = actHtml;

  } else {
    // Cat
    const stageMin = { puppy: 30, young: 20, adult: 15, senior: 10 }[stage] || 15;
    recommendedMin = stageMin;
    const met = 3.0;
    const playBurn = Math.round(met * weightKg * (walkMin / 60));
    const sessions = stage === 'puppy' ? 3 : 2;
    const dailyBurn = Math.round(playBurn * sessions);

    document.getElementById('ex-recommended').textContent = recommendedMin;
    document.getElementById('ex-walk-burn').textContent = playBurn;
    document.getElementById('ex-daily-burn').textContent = dailyBurn;

    planText = `<strong>🐱 Cat Exercise Plan:</strong> Cats need <strong>${recommendedMin} minutes of active play</strong> per day in ${sessions} sessions.<br><br>• Use wand/feather toys that mimic prey movement (irregular, unpredictable)<br>• Short bursts of intense play (2–5 min) then rest — matches natural hunting patterns<br>• Rotate toys to prevent boredom<br>• Puzzle feeders extend feeding time and provide mental stimulation<br>• Laser pointer sessions should end with a catchable toy (prevents frustration)`;

    activities = [
      { name: 'Wand Toy Play', met: 4.0, icon: '🪄' },
      { name: 'Laser Chase', met: 5.0, icon: '🔴' },
      { name: 'Ball Fetch', met: 3.0, icon: '⚽' },
      { name: 'Cat Wheel', met: 6.0, icon: '🎡' },
      { name: 'Climbing', met: 3.5, icon: '🧗' },
    ];

    let actHtml = '<div style="font-weight:700;margin-bottom:.5rem;font-size:.9rem">Calories burned per 10 min session:</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.5rem">';
    activities.forEach(a => {
      const burn = Math.round(a.met * weightKg * (10/60));
      actHtml += `<div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:.6rem .75rem;text-align:center"><div style="font-size:1.3rem">${a.icon}</div><div style="font-size:.78rem;font-weight:700;margin:.2rem 0">${a.name}</div><div style="color:var(--orange);font-weight:700">${burn} kcal</div></div>`;
    });
    actHtml += '</div>';
    document.getElementById('ex-activities').innerHTML = actHtml;
  }

  document.getElementById('ex-plan-text').innerHTML = planText;
  document.getElementById('ex-results').style.display = '';
}

/* ========================================================
   AGE CALCULATOR
======================================================== */
const dogAgeTable = {
  small: [[1,15],[2,24],[3,28],[4,32],[5,36],[6,40],[7,44],[8,48],[9,52],[10,56],[11,60],[12,64],[13,68],[14,72],[15,76],[16,80]],
  medium:[[1,15],[2,24],[3,28],[4,32],[5,36],[6,40],[7,44],[8,48],[9,52],[10,56],[11,60],[12,64],[13,68],[14,72],[15,76],[16,80]],
  large: [[1,15],[2,24],[3,28],[4,32],[5,36],[6,42],[7,47],[8,51],[9,56],[10,60],[11,65],[12,69],[13,74],[14,78]],
  giant: [[1,12],[2,22],[3,31],[4,38],[5,45],[6,49],[7,56],[8,64],[9,71],[10,79]]
};
const catAgeTable = [[1,15],[2,24],[3,28],[4,32],[5,36],[6,40],[7,44],[8,48],[9,52],[10,56],[11,60],[12,64],[13,68],[14,72],[15,76],[16,80],[17,84],[18,88],[19,92],[20,96]];
const dogLifespan = { small: 15, medium: 13, large: 11, giant: 9 };
const catLifespan = 15;
const MAX_PET_AGE = 30;

function interpolateAge(table, age) {
  if (age <= 0) return 0;
  const [firstAge, firstEquivalent] = table[0];
  if (age < firstAge) return age / firstAge * firstEquivalent;
  const maxAge = table[table.length - 1][0];
  if (age >= maxAge) {
    const last = table[table.length - 1];
    const prev = table[table.length - 2];
    const rate = (last[1] - prev[1]) / (last[0] - prev[0]);
    return last[1] + rate * (age - last[0]);
  }
  for (let i = 0; i < table.length - 1; i++) {
    if (age >= table[i][0] && age <= table[i+1][0]) {
      const t = (age - table[i][0]) / (table[i+1][0] - table[i][0]);
      return table[i][1] + t * (table[i+1][1] - table[i][1]);
    }
  }
  return table[0][1];
}

const ENGLISH_AGE_COPY = {
  sizeGroup: 'Unknown or mixed breed',
  sizeLabels: ['Small (under 30 lb)', 'Medium (30–65 lb)', 'Large (over 65–135 lb)', 'Giant (over 135 lb)'],
  invalidBirthday: 'Enter a birthday before today and within the last 30 years.',
  invalidAge: 'Enter an age greater than zero and up to 30 years. Use 0–11 for months.',
  year: 'yr',
  years: 'yrs',
  humanYears: 'human yrs',
  ofBreedAverage: 'of listed breed average',
  requiresBreed: 'Available with breed selection',
  careTitle: stage => stage + ' Care Tips',
  chartLabels: ['Pet Age (years)', 'Human Equivalent', 'Years'],
  stages: [
    ['Puppy / Kitten', 'Early development phase', 'Focus on socialization (expose to different people, sounds, environments), start basic obedience training, feed 3–4 times daily with puppy/kitten formula. Schedule initial vaccine series with your vet.'],
    ['Young Adult', 'Peak physical condition', 'This is prime time for training and activity. Brush teeth daily, maintain healthy weight, and schedule annual wellness exams. Most pets in this stage need 30–60 min of exercise daily.'],
    ['Middle Age', 'Monitor weight and dental health; vet check-ups every 6 months', 'Start semi-annual vet visits. Watch for weight gain — metabolism slows. Dental cleanings become more important. Consider joint supplements for large breeds. Screen for early disease markers.'],
    ['Senior', 'Increased vet monitoring, joint support, cognitive health focus', 'Increase vet visits to every 6 months. Switch to senior food formula. Provide orthopedic bedding for joints. Watch for cognitive changes (confusion, changes in sleep patterns). Blood panels to check organ function.'],
    ['Geriatric', 'Comfort care priority; regular bloodwork and pain management', 'Focus on quality of life and comfort. Pain management is a priority. Keep routines predictable. Assist with grooming if mobility is limited. Work closely with your vet on palliative care options.'],
  ],
};

function ageStageIndex(humanAge) {
  if (humanAge < 20) return 0;
  if (humanAge < 40) return 1;
  if (humanAge < 60) return 2;
  if (humanAge < 75) return 3;
  return 4;
}

function dateAsUtc(value) {
  return Date.parse(value + 'T00:00:00Z');
}

function initAgeCalculator(form) {
  const type = form.dataset.pet;
  const locale = document.documentElement.lang || 'en';
  const copy = globalThis.petAgeLocales?.[locale] ?? ENGLISH_AGE_COPY;
  const numberFormat = new Intl.NumberFormat(locale);
  const percentFormat = new Intl.NumberFormat(locale, { style: 'percent' });
  const breedSelect = document.getElementById('age-breed');
  const birthday = document.getElementById('age-birthday');
  const mode = document.getElementById('age-mode');
  const now = new Date();
  birthday.max = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');

  populateBreeds(type, 'age-breed', copy);
  if (type === 'dog') {
    const sizeOptions = document.createElement('optgroup');
    sizeOptions.label = copy.sizeGroup;
    ['small', 'medium', 'large', 'giant'].forEach((key, index) => {
      sizeOptions.appendChild(new Option(copy.sizeLabels[index], 'size:' + key));
    });
    breedSelect.prepend(sizeOptions);
    breedSelect.value = 'size:medium';
    const direction = document.getElementById('age-direction');
    if (direction) initDogAgeDirections(direction, sizeOptions, locale);
  } else {
    breedSelect.value = 'Mixed Breed';
  }

  mode.addEventListener('change', () => {
    const byBirthday = mode.value === 'birthday';
    document.getElementById('age-duration-group').hidden = byBirthday;
    document.getElementById('age-birthday-group').hidden = !byBirthday;
    document.getElementById('age-error').hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const years = document.getElementById('age-years');
    const months = document.getElementById('age-months');
    const byBirthday = mode.value === 'birthday';
    const age = byBirthday
      ? (dateAsUtc(birthday.max) - dateAsUtc(birthday.value)) / (365.2425 * 86400000)
      : Number(years.value) + Number(months.value) / 12;
    const error = document.getElementById('age-error');
    const valid = Number.isFinite(age) && age > 0 && age <= MAX_PET_AGE &&
      (byBirthday ? birthday.validity.valid : years.validity.valid && months.validity.valid);
    error.hidden = valid;
    if (!valid) {
      document.getElementById('age-results').classList.remove('visible');
      error.textContent = byBirthday ? copy.invalidBirthday : copy.invalidAge;
      return;
    }
    calcAge(type, age, breedSelect.value, copy, numberFormat, percentFormat);
  });
}

function initDogAgeDirections(direction, sizeOptions, locale) {
  const forwardPanel = document.getElementById('age-to-human');
  const forwardResults = document.getElementById('age-results');
  const reversePanel = document.getElementById('age-to-dog');
  const reverseForm = document.getElementById('reverse-age-form');
  const humanAge = document.getElementById('reverse-age-years');
  const sizeSelect = document.getElementById('reverse-age-size');
  const error = document.getElementById('reverse-age-error');
  const value = document.getElementById('reverse-age-value');
  const context = document.getElementById('reverse-age-context');
  const yearFormat = new Intl.NumberFormat(locale, { style: 'unit', unit: 'year', unitDisplay: 'long' });
  const monthFormat = new Intl.NumberFormat(locale, { style: 'unit', unit: 'month', unitDisplay: 'long' });

  for (const option of sizeOptions.children) {
    sizeSelect.add(new Option(option.text, option.value));
  }
  sizeSelect.value = 'size:medium';

  function syncDirection() {
    const isReverse = direction.querySelector('input:checked').value === 'human-to-dog';
    forwardPanel.hidden = isReverse;
    forwardResults.hidden = isReverse;
    reversePanel.hidden = !isReverse;
  }

  function renderReverseAge() {
    const table = dogAgeTable[sizeSelect.value.slice('size:'.length)];
    const maxHumanAge = interpolateAge(table, MAX_PET_AGE);
    const age = humanAge.valueAsNumber;
    const valid = humanAge.validity.valid && age > 0 && age <= maxHumanAge;
    error.hidden = valid;
    if (!valid) {
      humanAge.setAttribute('aria-invalid', 'true');
      error.textContent = age > maxHumanAge
        ? 'For this size, enter a human age up to ' + yearFormat.format(maxHumanAge) + '.'
        : 'Enter a human age greater than zero.';
      value.textContent = '—';
      context.textContent = '';
      return false;
    }
    humanAge.removeAttribute('aria-invalid');

    const reverseTable = table.map(([dog, human]) => [human, dog]);
    const totalMonths = Math.round(interpolateAge(reverseTable, age) * 12);
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const parts = [];
    if (years) parts.push(yearFormat.format(years));
    if (months) parts.push(monthFormat.format(months));
    value.textContent = parts.join(', ') || 'Less than 1 month';
    context.textContent = yearFormat.format(age) + ' of human age · ' + sizeSelect.selectedOptions[0].text;
    return true;
  }

  direction.addEventListener('change', syncDirection);
  reverseForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!renderReverseAge()) humanAge.focus();
  });
  renderReverseAge();
  syncDirection();
  direction.hidden = false;
}

function calcAge(type, yrs, selection, copy, numberFormat, percentFormat) {
  const breed = (type === 'dog' ? DOG_BREEDS : CAT_BREEDS).find(item => item.name === selection);
  const size = breed ? breed.size : selection.replace('size:', '');
  const table = type === 'cat' ? catAgeTable : dogAgeTable[size === 'toy' ? 'small' : size] || dogAgeTable.medium;
  const humanAge = Math.round(interpolateAge(table, yrs));
  const lifespan = breed?.lifespan;
  const pct = lifespan ? Math.round((yrs / lifespan) * 100) : null;
  const [stage, focus, advice] = copy.stages[ageStageIndex(humanAge)];
  const formatNumber = numberFormat.format;

  document.getElementById('age-human').textContent = `${formatNumber(humanAge)} ${copy.years}`;
  document.getElementById('age-stage-big').textContent = stage;
  document.getElementById('age-stage-sub').textContent = focus;
  document.getElementById('age-lifespan').textContent = lifespan ? '~' + formatNumber(lifespan) : '—';
  document.getElementById('age-pct').textContent = pct === null ? '—' : percentFormat.format(pct / 100);
  document.getElementById('age-pct-sub').textContent = lifespan ? copy.ofBreedAverage : copy.requiresBreed;
  document.getElementById('age-advice-title').textContent = '🐾 ' + copy.careTitle(stage);
  document.getElementById('age-advice-text').textContent = advice;

  // Chart
  const labels = [], petData = [], humanData = [];
  for (let i = 1; i <= Math.min(table.length, 16); i++) {
    labels.push(`${formatNumber(i)} ${copy.year}`);
    petData.push(i);
    humanData.push(Math.round(interpolateAge(table, i)));
  }
  if (ageChartInst) ageChartInst.destroy();
  ageChartInst = new Chart(document.getElementById('ageChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: copy.chartLabels[0], data: petData, borderColor: '#94a3b8', fill: false, tension: 0.4, pointRadius: 2, borderDash: [5,5] },
        { label: copy.chartLabels[1], data: humanData, borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,.08)', fill: true, tension: 0.4, pointRadius: 3, borderWidth: 2.5 }
      ]
    },
    options: { locale: numberFormat.resolvedOptions().locale, responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true, title: { display: true, text: copy.chartLabels[2] } } } }
  });

  // Table
  const tbody = document.getElementById('age-table-body');
  tbody.innerHTML = '';
  for (const [petAge, equivalent] of table) {
    const [rowStage, rowFocus] = copy.stages[ageStageIndex(equivalent)];
    const tr = document.createElement('tr');
    const unit = petAge === 1 ? copy.year : copy.years;
    tr.innerHTML = `<td>${formatNumber(petAge)} ${unit}</td><td><strong>${formatNumber(equivalent)}</strong> ${copy.humanYears}</td><td>${rowStage}</td><td>${rowFocus}</td>`;
    tbody.appendChild(tr);
  }

  document.getElementById('age-results').classList.add('visible');
}

/* ========================================================
   FOOD CALCULATOR
======================================================== */
const derFactors = {
  puppy: 3.0, adult: 1.6, 'adult-intact': 1.8, senior: 1.4, pregnant: 3.0, lactating: 5.0, 'obese-prone': 1.3
};
const activityMod = { low: -0.2, moderate: 0, high: 0.3, 'very-high': 0.6 };

let foodGoal = 'maintain';

function setFoodGoal(goal) {
  foodGoal = goal;
  ['maintain', 'lose', 'gain'].forEach(g => {
    document.getElementById('food-goal-' + g).classList.toggle('active', g === goal);
  });
}

function updateFoodTypeInputs() {
  const type = document.getElementById('food-type').value;
  document.getElementById('food-kcal-dry-wrap').style.display = (type === 'wet') ? 'none' : '';
  document.getElementById('food-kcal-wet-wrap').style.display = (type === 'dry') ? 'none' : '';
  document.getElementById('food-wet-pct-wrap').style.display = (type === 'mixed') ? '' : 'none';
}

function calcFood() {
  const wtLbs = parseFloat(document.getElementById('food-weight').value);
  const stage = document.getElementById('food-stage').value;
  const activity = document.getElementById('food-activity').value;
  const foodType = document.getElementById('food-type').value;
  const kcalCup = parseFloat(document.getElementById('food-kcal-cup').value) || 350;
  const kcalCan = parseFloat(document.getElementById('food-kcal-can').value) || 90;
  const wetPct = parseInt((document.getElementById('food-wet-pct') || {}).value || 50) / 100;
  if (!wtLbs) { alert('Please enter your pet\'s weight.'); return; }
  const wtKg = wtLbs / 2.205;
  const rer = Math.round(70 * Math.pow(wtKg, 0.75));
  const baseFactor = derFactors[stage] || 1.6;
  const actMod = activityMod[activity] || 0;
  const factor = Math.max(1.0, baseFactor + actMod);
  const derMaintain = Math.round(rer * factor);
  const goalMult = foodGoal === 'lose' ? 0.80 : foodGoal === 'gain' ? 1.15 : 1.0;
  const der = Math.round(derMaintain * goalMult);

  let foodAmountText, perMealText;
  if (foodType === 'wet') {
    const cans = (der / kcalCan).toFixed(1);
    foodAmountText = cans + ' cans';
    perMealText = (der / kcalCan / 2).toFixed(1) + ' cans';
    document.getElementById('food-cups-sub').textContent = '3 oz cans/day (' + kcalCan + ' kcal each)';
    document.getElementById('food-per-meal-sub').textContent = 'cans per meal';
  } else if (foodType === 'mixed') {
    const wetCals = der * wetPct;
    const dryCals = der * (1 - wetPct);
    const cups = (dryCals / kcalCup).toFixed(2);
    const cans = (wetCals / kcalCan).toFixed(1);
    foodAmountText = cups + ' cups + ' + cans + ' cans';
    perMealText = (dryCals / kcalCup / 2).toFixed(2) + ' cups + ' + (wetCals / kcalCan / 2).toFixed(1) + ' cans';
    document.getElementById('food-cups-sub').textContent = 'dry cups + wet cans per day';
    document.getElementById('food-per-meal-sub').textContent = 'dry + wet per meal';
  } else {
    const cups = (der / kcalCup).toFixed(2);
    foodAmountText = cups + ' cups';
    perMealText = (der / kcalCup / 2).toFixed(2) + ' cups';
    document.getElementById('food-cups-sub').textContent = 'at ' + kcalCup + ' kcal/cup';
    document.getElementById('food-per-meal-sub').textContent = 'cups per meal';
  }

  document.getElementById('food-der').textContent = der.toLocaleString();
  document.getElementById('food-der-sub').textContent = foodGoal === 'lose' ? 'kcal/day (weight loss)' : foodGoal === 'gain' ? 'kcal/day (weight gain)' : 'kcal/day';
  document.getElementById('food-rer').textContent = rer.toLocaleString();
  document.getElementById('food-cups').textContent = foodAmountText;
  document.getElementById('food-per-meal').textContent = perMealText;

  const goalPanel = document.getElementById('food-goal-panel');
  if (foodGoal !== 'maintain') {
    goalPanel.style.display = 'block';
    if (foodGoal === 'lose') {
      document.getElementById('food-goal-title').textContent = '📉 Weight Loss Mode';
      document.getElementById('food-goal-text').textContent = 'Feeding ' + der + ' kcal/day (20% below maintenance of ' + derMaintain + ' kcal/day). Expect safe weight loss of 1–2% body weight per month. Recheck BCS every 4 weeks and adjust. Caution: in cats, rapid calorie restriction causes hepatic lipidosis — never drop below 60% of RER without vet supervision.';
    } else {
      document.getElementById('food-goal-title').textContent = '📈 Weight Gain Mode';
      document.getElementById('food-goal-text').textContent = 'Feeding ' + der + ' kcal/day (15% above maintenance of ' + derMaintain + ' kcal/day). Aim for gradual weight gain of 1–2% body weight per month. Rule out underlying illness first — unexplained weight loss warrants a vet visit before starting a gain plan.';
    }
  } else {
    goalPanel.style.display = 'none';
  }

  document.getElementById('food-cals-lose').textContent = Math.round(derMaintain * 0.80).toLocaleString();
  document.getElementById('food-cals-maintain').textContent = derMaintain.toLocaleString();
  document.getElementById('food-cals-gain').textContent = Math.round(derMaintain * 1.15).toLocaleString();

  const schedules = {
    puppy: '3–4 meals per day. Small, frequent portions support rapid growth and stable blood sugar. Transition to adult food at 12 months (small/medium breeds) or 18 months (large/giant).',
    adult: '2 meals per day (morning and evening) works best for most adult pets. Consistent timing helps digestion and prevents begging behavior.',
    'adult-intact': '2 meals per day. Intact adults have slightly higher metabolic rates. Monitor weight changes around age 1–2 years.',
    senior: '2–3 smaller meals per day. Senior pets often have reduced appetite or dental issues; softer food or a wet food mix may help. Monitor weight closely.',
    pregnant: '2–3 meals, gradually increasing to 1.5× normal intake in the last 3 weeks of pregnancy. Puppy/kitten formula is acceptable during this period.',
    lactating: '3–4 meals or free-choice feeding during peak lactation. A nursing mother may need 2–3× normal calories to support milk production.',
    'obese-prone': '2 measured meals per day — no free-feeding. Use a measuring cup every single time. No treats outside the measured daily allowance.'
  };
  document.getElementById('food-schedule-text').textContent = schedules[stage] || schedules.adult;

  if (foodChartInst) foodChartInst.destroy();
  const actBonus = Math.max(0, derMaintain - rer);
  const goalDiff = Math.abs(der - derMaintain);
  const chartData = goalDiff > 0 ? [rer, actBonus, goalDiff] : [rer, actBonus];
  const chartLabels = goalDiff > 0
    ? ['Maintenance (RER)', 'Activity & Life Stage Bonus', foodGoal === 'lose' ? 'Calorie Reduction' : 'Extra Calories for Gain']
    : ['Maintenance (RER)', 'Activity & Life Stage Bonus'];
  const chartColors = goalDiff > 0
    ? ['#f97316', '#fed7aa', foodGoal === 'lose' ? '#93c5fd' : '#86efac']
    : ['#f97316', '#fed7aa'];
  foodChartInst = new Chart(document.getElementById('foodChart'), {
    type: 'doughnut',
    data: { labels: chartLabels, datasets: [{ data: chartData, backgroundColor: chartColors, borderWidth: 2 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
  });
  document.getElementById('food-results').classList.add('visible');
}

/* ========================================================
   WEIGHT ASSESSMENT
======================================================== */
const idealRanges = {
  dog: { toy: [2,6], small: [7,25], medium: [26,55], large: [56,90], giant: [91,175] },
  cat: { any: [8,12] }
};

function calcWeight() {
  const curr = parseFloat(document.getElementById('wt-current').value);
  const bcs = parseInt(document.getElementById('wt-bcs').value);
  const type = petTypes.wt;
  const gender = document.getElementById('wt-gender').value;
  if (!curr) { alert('Please enter your pet\'s weight.'); return; }
  let range;
  if (type === 'dog') {
    const breed = DOG_BREEDS.find(b => b.name === document.getElementById('wt-breed').value) || DOG_BREEDS[0];
    range = gender === 'male' ? breed.male : breed.female;
  } else {
    const breed = CAT_BREEDS.find(b => b.name === document.getElementById('wt-breed').value) || CAT_BREEDS[0];
    range = gender === 'male' ? breed.male : breed.female;
  }
  const idealMid = (range[0] + range[1]) / 2;
  const diff = curr - idealMid;
  const diffStr = Math.abs(diff).toFixed(1);
  const overUnder = diff > 0 ? 'over' : diff < 0 ? 'under' : 'at';

  document.getElementById('wt-curr-kpi').textContent = curr + ' lbs';
  document.getElementById('wt-ideal').textContent = range[0] + '–' + range[1];
  document.getElementById('wt-diff').textContent = (diff > 0 ? '+' : '') + diff.toFixed(1) + ' lbs';
  document.getElementById('wt-diff-sub').textContent = overUnder === 'at' ? 'Ideal weight!' : diffStr + ' lbs ' + (overUnder === 'over' ? 'overweight' : 'underweight');
  document.getElementById('wt-bcs-val').textContent = bcs + '/9';

  const bcsLabels = ['','Emaciated','Very Thin','Thin','Underweight','Ideal ✓','Overweight','Heavy','Obese','Severely Obese'];
  document.getElementById('wt-bcs-label').textContent = bcsLabels[bcs];
  const bcsKpi = document.getElementById('wt-bcs-kpi');
  bcsKpi.className = 'kpi';
  if (bcs <= 3) bcsKpi.className = 'kpi sky';
  else if (bcs === 5) bcsKpi.className = 'kpi green';
  else if (bcs === 6 || bcs === 7) bcsKpi.className = 'kpi amber';
  else if (bcs >= 8) bcsKpi.className = 'kpi red';

  // BCS visual
  const bcsGrid = document.getElementById('bcs-visual');
  bcsGrid.innerHTML = '';
  for (let i = 1; i <= 9; i++) {
    const b = document.createElement('div');
    b.className = 'bcs-box';
    if (i <= 3) b.className += ' thin';
    else if (i === 4) b.className += ' thin';
    else if (i === 5) b.className += ' ideal';
    else if (i <= 7) b.className += ' heavy';
    else b.className += ' obese';
    if (i === bcs) b.className += ' active';
    b.textContent = i;
    bcsGrid.appendChild(b);
  }

  // Advice
  const advices = {
    1: ['Seek immediate veterinary care — your pet may be severely malnourished.', 'Emaciated'],
    2: ['Your pet needs a vet visit for a weight gain plan. Gradual increase in calories under supervision.', 'Very Thin'],
    3: ['Slightly underweight. Increase daily calories by 15–20% using a high-quality diet. Monitor weekly.', 'Thin'],
    4: ['Slightly under ideal. Increase portions slightly and monitor. May also indicate parasites or illness.', 'Underweight'],
    5: ['Perfect! Your pet is at an ideal weight. Maintain current diet and exercise routine.', 'Ideal ✓'],
    6: ['Slightly overweight. Reduce daily portions by 10–15%. Increase exercise duration by 10 min/day.', 'Overweight'],
    7: ['Your pet is overweight. Reduce calories by 20%, switch to a weight-management food, and add 20–30 min of daily activity.', 'Heavy'],
    8: ['Your pet is obese. Please consult your vet for a structured weight loss plan. Rapid weight loss is also dangerous.', 'Obese'],
    9: ['Severely obese — this is a medical emergency. Please see your vet immediately for a comprehensive treatment plan.', 'Severely Obese']
  };
  const [adviceText, adviceTitle] = advices[bcs] || advices[5];
  document.getElementById('wt-advice-title').textContent = '⚖️ ' + adviceTitle;
  document.getElementById('wt-advice-text').textContent = adviceText;

  // Weight chart (loss plan)
  const weeksToLose = bcs > 5 ? Math.ceil((curr - idealMid) / 0.5 * 2) : 0;
  const chartLabels = ['Now'], chartData = [curr];
  if (bcs > 5) {
    const safeRate = curr * 0.01 / 2; // 1% per 2 weeks
    for (let w = 2; w <= Math.min(weeksToLose, 52); w += 2) {
      chartLabels.push('Wk ' + w);
      chartData.push(Math.max(idealMid, parseFloat((chartData[chartData.length-1] - safeRate).toFixed(1))));
    }
    chartLabels.push('Goal');
    chartData.push(idealMid);
    document.getElementById('wt-plan-text').textContent = `Target weight: ${idealMid.toFixed(1)} lbs. Safe rate: 1% body weight per 2 weeks (about ${safeRate.toFixed(2)} lbs/week). Estimated timeline: ${Math.ceil(weeksToLose/4)} months. Always consult your vet before starting a weight loss program.`;
  } else if (bcs < 5) {
    document.getElementById('wt-plan-text').textContent = 'Your pet is underweight. Work with your vet to develop a safe weight-gain plan. Increasing calories by 15–20% over 4–6 weeks is generally safe.';
  } else {
    document.getElementById('wt-plan-text').textContent = 'Your pet is at an ideal weight. Continue current diet and exercise to maintain this healthy condition.';
  }

  if (weightChartInst) weightChartInst.destroy();
  weightChartInst = new Chart(document.getElementById('weightChart'), {
    type: 'line',
    data: {
      labels: chartLabels,
      datasets: [
        { label: 'Projected Weight (lbs)', data: chartData, borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,.08)', fill: true, tension: 0.4 },
        { label: 'Ideal Target', data: new Array(chartLabels.length).fill(idealMid), borderColor: '#16a34a', borderDash: [5,5], fill: false, pointRadius: 0 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: false } } }
  });

  document.getElementById('wt-results').classList.add('visible');
}

/* ========================================================
   TOXIC FOOD DATA
======================================================== */
const toxicFoods = [
  { name: 'Chocolate', icon: '🍫', severity: 'high', affects: ['dog','cat'], desc: 'Contains theobromine and caffeine. Dark and baking chocolate are most toxic. Can cause vomiting, seizures, heart arrhythmia, death.' },
  { name: 'Xylitol (Sugar-free gum, candy)', icon: '🍬', severity: 'high', affects: ['dog'], desc: 'Causes rapid insulin release, liver failure, hypoglycemia. Found in sugar-free gum, peanut butter, candy, and many "diet" foods.' },
  { name: 'Grapes & Raisins', icon: '🍇', severity: 'high', affects: ['dog','cat'], desc: 'Even small amounts can cause sudden kidney failure. Mechanism unknown. No safe dose.' },
  { name: 'Onions & Garlic', icon: '🧅', severity: 'high', affects: ['dog','cat'], desc: 'Damage red blood cells causing hemolytic anemia. Cats are more sensitive. Cooked, raw, or powdered forms are all toxic.' },
  { name: 'Macadamia Nuts', icon: '🌰', severity: 'high', affects: ['dog'], desc: 'Causes weakness, hyperthermia, vomiting, tremors. Effects appear within 12 hours. Usually resolve in 24–48 hours but vet care needed.' },
  { name: 'Alcohol', icon: '🍺', severity: 'high', affects: ['dog','cat'], desc: 'Pets are far more sensitive to alcohol than humans. Even small amounts cause vomiting, disorientation, respiratory failure, coma.' },
  { name: 'Caffeine (Coffee, Tea, Energy drinks)', icon: '☕', severity: 'high', affects: ['dog','cat'], desc: 'Causes restlessness, rapid breathing, heart palpitations, muscle tremors, seizures. Fatal in sufficient quantities.' },
  { name: 'Avocado', icon: '🥑', severity: 'medium', affects: ['dog','cat'], desc: 'Persin in avocado flesh, pit, skin, and leaves causes vomiting, diarrhea. Large pits are also a choking hazard.' },
  { name: 'Raw Yeast Dough', icon: '🍞', severity: 'high', affects: ['dog','cat'], desc: 'Expands in the stomach causing bloat. Fermentation produces alcohol leading to ethanol poisoning. Fatal without treatment.' },
  { name: 'Nutmeg', icon: '🫙', severity: 'medium', affects: ['dog','cat'], desc: 'Contains myristicin causing disorientation, increased heart rate, seizures. Mostly a concern in large baking quantities.' },
  { name: 'Cooked Bones', icon: '🦴', severity: 'medium', affects: ['dog','cat'], desc: 'Cooked bones splinter and can puncture the digestive tract. Raw meaty bones are generally safer but consult your vet.' },
  { name: 'Salt & Salty Snacks', icon: '🧂', severity: 'medium', affects: ['dog','cat'], desc: 'Large amounts cause sodium ion poisoning: vomiting, diarrhea, tremors, seizures, and death in severe cases.' },
  { name: 'Citrus Fruits', icon: '🍋', severity: 'low', affects: ['dog','cat'], desc: 'Essential oils and citric acid in stems, leaves, and peels cause irritation, vomiting, and central nervous system depression in large amounts.' },
  { name: 'Milk & Dairy (large amounts)', icon: '🥛', severity: 'low', affects: ['dog','cat'], desc: 'Many adult pets are lactose intolerant. Can cause diarrhea and upset stomach. Small occasional amounts are usually fine.' },
  { name: 'Raw Eggs', icon: '🥚', severity: 'low', affects: ['dog','cat'], desc: 'Risk of Salmonella and E. coli. Raw egg whites also contain avidin which blocks biotin (Vitamin B7) absorption with regular feeding.' },
  { name: 'Apple Seeds & Fruit Pits', icon: '🍎', severity: 'medium', affects: ['dog','cat'], desc: 'Seeds and pits of apples, cherries, peaches, and plums contain cyanide compounds. The fruit flesh itself is safe for dogs.' },
  { name: 'Chives & Leeks', icon: '🌿', severity: 'high', affects: ['dog','cat'], desc: 'Like onions and garlic, these alliums cause oxidative damage to red blood cells. Even small amounts are harmful to cats.' },
  { name: 'Walnuts & Moldy Nuts', icon: '🥜', severity: 'high', affects: ['dog'], desc: 'Moldy walnuts contain tremorgenic mycotoxins causing seizures and tremors. Black walnuts are especially toxic to dogs.' },
  { name: 'Hops (brewing)', icon: '🌾', severity: 'high', affects: ['dog'], desc: 'Even small amounts cause malignant hyperthermia in dogs. Temperature can rise dangerously fast. Can be fatal.' },
  { name: 'Human Medications (ibuprofen, acetaminophen)', icon: '💊', severity: 'high', affects: ['dog','cat'], desc: 'Ibuprofen and acetaminophen (Tylenol) are extremely toxic to both dogs and cats. Never give human pain relievers to pets.' },
  { name: 'Lilies (Easter, Tiger, Day Lily)', icon: '🌺', severity: 'high', affects: ['cat'], desc: 'Extremely toxic to cats — even small amounts cause acute kidney failure. All parts of the plant are dangerous. Dogs less severely affected.' },
  { name: 'Cannabis / THC', icon: '🌿', severity: 'medium', affects: ['dog','cat'], desc: 'Causes disorientation, urinary incontinence, vomiting, lethargy. Rarely fatal but requires vet care for supportive treatment.' },
  { name: 'Tomato Plant (leaves/stem)', icon: '🍅', severity: 'low', affects: ['dog','cat'], desc: 'Solanine in green parts causes GI upset, lethargy, weakness. Ripe tomato fruit in small amounts is generally safe for dogs.' },
  { name: 'Mushrooms (wild)', icon: '🍄', severity: 'high', affects: ['dog','cat'], desc: 'Some wild mushrooms are lethal (Amanita species cause liver failure). When in doubt, treat all wild mushroom exposure as an emergency.' },
];

const safeDogFoods = ['Blueberries','Watermelon (seedless)','Carrots','Apples (no seeds)','Pumpkin','Green beans','Broccoli (small amounts)','Sweet potato (cooked)','Salmon (cooked)','Chicken (cooked)','Rice (cooked)','Peanut butter (no xylitol)','Bananas','Cucumber','Peas'];
const safeCatFoods = ['Cooked chicken','Cooked salmon','Cooked turkey','Cooked shrimp','Blueberries','Cantaloupe','Pumpkin','Cooked eggs','Cooked rice','Cucumber','Zucchini (cooked)','Green beans (cooked)','Peas','Watermelon (seedless)'];

function renderToxic() {
  const q = document.getElementById('toxic-search').value.toLowerCase();
  const grid = document.getElementById('toxic-grid');
  grid.innerHTML = '';
  const filtered = toxicFoods.filter(f => {
    const matchType = toxicFilter === 'both' ? true : f.affects.includes(toxicFilter);
    const matchQ = !q || f.name.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q);
    return matchType && matchQ;
  });
  if (!filtered.length) {
    grid.innerHTML = '<div class="no-results">No results found. Try a different search term.</div>';
    return;
  }
  filtered.forEach(f => {
    const sevBadge = f.severity === 'high' ? 'badge-red' : f.severity === 'medium' ? 'badge-amber' : 'badge-orange';
    const sevText = f.severity === 'high' ? '⚠️ HIGH' : f.severity === 'medium' ? '⚡ MEDIUM' : '• LOW';
    const tagHtml = f.affects.map(a => `<span class="badge ${a==='dog'?'badge-amber':'badge-orange'}">${a==='dog'?'🐶 Dog':'🐱 Cat'}</span>`).join('');
    const div = document.createElement('div');
    div.className = 'toxic-card';
    div.innerHTML = `<div class="toxic-icon">${f.icon}</div><div><div class="toxic-name">${f.name}</div><div class="toxic-desc">${f.desc}</div><div class="toxic-tags">${tagHtml}<span class="badge ${sevBadge}">${sevText}</span></div></div>`;
    grid.appendChild(div);
  });
}

function filterToxic() { renderToxic(); }
function setToxicFilter(t) {
  toxicFilter = t;
  ['dog','cat','both'].forEach(id => {
    document.getElementById('tx-' + id + '-btn').classList.toggle('active', toxicFilter === id);
  });
  renderToxic();
}

function renderSafeFoods() {
  ['dog','cat'].forEach(type => {
    const list = type === 'dog' ? safeDogFoods : safeCatFoods;
    const el = document.getElementById(type + '-safe-list');
    el.innerHTML = list.map(f => `<span class="badge badge-green">✓ ${f}</span>`).join(' ');
  });
}

/* ========================================================
   VACCINE SCHEDULE
======================================================== */
const vaxData = {
  dog: {
    core: [
      { name: 'DHPP (Distemper, Hepatitis, Parvovirus, Parainfluenza)', freq: 'Puppy series, then every 1–3 years', note: 'Most critical vaccine for dogs. Puppy series requires 3–4 doses.' },
      { name: 'Rabies', freq: '1-year vaccine first, then 3-year', note: 'Legally required in most US states and countries.' }
    ],
    noncore: {
      indoor: [],
      outdoor: [
        { name: 'Bordetella (Kennel Cough)', freq: 'Annually (intranasal or injectable)', note: 'Required by most boarding kennels, groomers, and doggy daycares.' },
        { name: 'Leptospirosis', freq: 'Annually', note: 'Recommended for dogs with outdoor/water/wildlife exposure.' }
      ],
      working: [
        { name: 'Bordetella (Kennel Cough)', freq: 'Every 6 months or annually', note: 'High exposure risk in working dogs.' },
        { name: 'Leptospirosis', freq: 'Annually', note: 'Water, soil, and wildlife exposure risk.' },
        { name: 'Lyme Disease', freq: 'Annually', note: 'Tick-endemic areas only.' },
        { name: 'Canine Influenza (H3N2/H3N8)', freq: 'Annually', note: 'For dogs frequently in group settings.' }
      ]
    },
    timeline: [
      { age: '6–8 weeks', label: 'First Visit', core: 'DHPP (1st dose)', optional: 'Bordetella (optional)' },
      { age: '10–12 weeks', label: 'Booster', core: 'DHPP (2nd dose)', optional: 'Leptospirosis (1st dose, optional)' },
      { age: '14–16 weeks', label: 'Final Puppy', core: 'DHPP (3rd dose) + Rabies', optional: 'Leptospirosis (2nd dose), Lyme, Influenza' },
      { age: '12–16 months', label: '1-Year Boosters', core: 'DHPP booster + Rabies 1-yr', optional: 'Annual non-core vaccines' },
      { age: 'Every 1–3 years', label: 'Adult Schedule', core: 'DHPP (3-yr) + Rabies (3-yr)', optional: 'Annual non-core as needed' }
    ]
  },
  cat: {
    core: [
      { name: 'FVRCP (Feline Viral Rhinotracheitis, Calicivirus, Panleukopenia)', freq: 'Kitten series, then every 1–3 years', note: 'Called the "cat distemper" vaccine. Essential for all cats.' },
      { name: 'Rabies', freq: '1-year vaccine first, then 3-year', note: 'Legally required in most jurisdictions. Indoor cats should still be vaccinated.' }
    ],
    noncore: {
      indoor: [],
      outdoor: [
        { name: 'FeLV (Feline Leukemia Virus)', freq: 'Annually for outdoor/at-risk cats', note: 'Highly recommended for outdoor cats or those with exposure to unknown cats.' }
      ],
      working: [
        { name: 'FeLV (Feline Leukemia Virus)', freq: 'Annually', note: 'Strong recommendation for cats with outdoor exposure.' },
        { name: 'FIV', freq: 'Discuss with vet', note: 'Limited availability; vaccination may complicate future FIV testing.' },
        { name: 'Chlamydophila felis', freq: 'Annual', note: 'Multi-cat households with respiratory disease history.' }
      ]
    },
    timeline: [
      { age: '6–8 weeks', label: 'First Visit', core: 'FVRCP (1st dose)', optional: 'FeLV (1st dose, if outdoor)' },
      { age: '10–12 weeks', label: 'Booster', core: 'FVRCP (2nd dose)', optional: 'FeLV (2nd dose, if outdoor)' },
      { age: '14–16 weeks', label: 'Final Kitten', core: 'FVRCP (3rd dose) + Rabies', optional: 'FeLV booster if outdoor' },
      { age: '12–16 months', label: '1-Year Boosters', core: 'FVRCP booster + Rabies 1-yr', optional: 'FeLV annual if outdoor' },
      { age: 'Every 1–3 years', label: 'Adult Schedule', core: 'FVRCP (3-yr) + Rabies (3-yr)', optional: 'FeLV annually for outdoor cats' }
    ]
  }
};

function showVaccines() {
  const type = petTypes.vax;
  const lifestyle = document.getElementById('vax-lifestyle').value;
  const data = vaxData[type];
  const ageKey = document.getElementById('vax-age').value;

  const coreList = document.getElementById('core-vax-list');
  coreList.innerHTML = '';
  data.core.forEach(v => {
    const d = document.createElement('div');
    d.className = 'vax-item';
    d.innerHTML = `<span class="vax-age adult">Core</span><div><div class="vax-name">${v.name}</div><div class="vax-note"><em class="vax-core">Frequency:</em> ${v.freq}</div><div class="vax-note">${v.note}</div></div>`;
    coreList.appendChild(d);
  });

  const noncore = data.noncore[lifestyle] || data.noncore.outdoor;
  const noncoreList = document.getElementById('noncore-vax-list');
  noncoreList.innerHTML = '';
  if (!noncore.length) {
    noncoreList.innerHTML = '<div style="font-size:.85rem;color:var(--muted);padding:.5rem">No additional non-core vaccines typically recommended for indoor-only pets. Consult your vet for individual risk assessment.</div>';
  } else {
    noncore.forEach(v => {
      const d = document.createElement('div');
      d.className = 'vax-item';
      d.innerHTML = `<span class="vax-age booster">Non-Core</span><div><div class="vax-name">${v.name}</div><div class="vax-note"><em class="vax-core">Frequency:</em> ${v.freq}</div><div class="vax-note">${v.note}</div></div>`;
      noncoreList.appendChild(d);
    });
  }

  const ageClasses = ['6w','10w','14w','adult','senior'];
  const ageIdx = ageClasses.indexOf(ageKey);
  const timeline = document.getElementById('full-vax-timeline');
  timeline.innerHTML = '';
  data.timeline.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'vax-item';
    const isCurrentAge = i === ageIdx;
    const ageClass = i < 3 ? '' : (i === 3 ? 'booster' : 'adult');
    d.innerHTML = `<span class="vax-age ${ageClass}" style="${isCurrentAge?'ring:2px solid #f97316;outline:2px solid #f97316;':''}background:${isCurrentAge?'#f97316':''}"> ${isCurrentAge?'➤ ':''}${t.age}</span><div><div class="vax-name">${t.label}</div><div class="vax-note"><strong>Core:</strong> ${t.core}</div><div class="vax-note"><em class="vax-optional">Optional:</em> ${t.optional}</div></div>`;
    timeline.appendChild(d);
  });

  document.getElementById('vax-results').classList.add('visible');
}

/* ========================================================
   COST ESTIMATOR
======================================================== */
const costData = {
  dog: {
    small: { food: [400,700,1200], vet: [300,600,1000], grooming: [150,350,700], supplies: [100,200,400], treats: [50,120,250] },
    medium: { food: [600,1000,1800], vet: [300,700,1200], grooming: [100,250,600], supplies: [120,250,450], treats: [60,150,300] },
    large: { food: [900,1500,2500], vet: [400,800,1400], grooming: [100,300,700], supplies: [150,300,500], treats: [80,180,350] },
    giant: { food: [1400,2200,3500], vet: [500,1000,1800], grooming: [150,400,900], supplies: [200,400,700], treats: [100,250,450] }
  },
  cat: {
    any: { food: [200,400,800], vet: [200,400,800], grooming: [0,100,400], supplies: [80,150,300], treats: [30,80,180] }
  }
};
const insuranceCost = { none: 0, basic: 360, comprehensive: 780 };
const lifespanForCost = { small: 14, medium: 12, large: 11, giant: 9 };

function calcCost() {
  const type = petTypes.cost;
  const size = type === 'cat' ? 'any' : document.getElementById('cost-size').value;
  const insurance = document.getElementById('cost-insurance').value;
  const lifestyle = ['basic','average','premium'].indexOf(document.getElementById('cost-lifestyle').value);
  const cats = costData.cat.any;
  const data = type === 'dog' ? costData.dog[size] : cats;
  const insAmt = insuranceCost[insurance];
  const categories = ['food','vet','grooming','supplies','treats'];
  const catLabels = ['🍽️ Food','🏥 Veterinary','✂️ Grooming','🧸 Supplies & Toys','🦴 Treats'];
  const amounts = categories.map(c => data[c][lifestyle]);
  const subtotal = amounts.reduce((a,b) => a+b, 0);
  const total = subtotal + insAmt;
  const monthly = Math.round(total / 12);
  const lifespan = type === 'cat' ? 14 : lifespanForCost[size] || 12;
  const lifetime = total * lifespan;
  const emergency = Math.round(total * 0.3);

  document.getElementById('cost-annual').textContent = '$' + total.toLocaleString();
  document.getElementById('cost-monthly').textContent = '$' + monthly.toLocaleString();
  document.getElementById('cost-lifetime').textContent = '$' + lifetime.toLocaleString();
  document.getElementById('cost-lifetime-sub').textContent = 'over ~' + lifespan + ' year lifespan';
  document.getElementById('cost-emergency').textContent = '$' + emergency.toLocaleString();

  // Bars
  const barsEl = document.getElementById('cost-bars');
  barsEl.innerHTML = '';
  const maxAmt = Math.max(...amounts, insAmt);
  const allCats = [...categories.map((c,i) => ({ label: catLabels[i], val: amounts[i] }))];
  if (insAmt > 0) allCats.push({ label: '🛡️ Pet Insurance', val: insAmt });
  allCats.forEach(({ label, val }) => {
    const pct = Math.round((val / (total || 1)) * 100);
    barsEl.innerHTML += `<div class="cost-item"><div class="cost-label"><span>${label}</span><span>$${val.toLocaleString()} (${pct}%)</span></div><div class="cost-bar"><div class="cost-bar-fill" style="width:${Math.round(val/(maxAmt||1)*100)}%"></div></div></div>`;
  });

  // Chart
  if (costChartInst) costChartInst.destroy();
  const chartLabels2 = [...catLabels];
  const chartData2 = [...amounts];
  if (insAmt) { chartLabels2.push('🛡️ Insurance'); chartData2.push(insAmt); }
  costChartInst = new Chart(document.getElementById('costChart'), {
    type: 'bar',
    data: {
      labels: chartLabels2,
      datasets: [{ label: 'Annual Cost ($)', data: chartData2, backgroundColor: ['#f97316','#f59e0b','#0ea5e9','#8b5cf6','#16a34a','#f43f5e'], borderRadius: 6 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { callback: v => '$' + v.toLocaleString() } } } }
  });

  const tips = insurance === 'none'
    ? 'No insurance — build an emergency fund of $2,000–$5,000. A single emergency surgery can cost $3,000–$8,000. Consider a pet-specific savings account. Buy preventive care (dental, vaccines) to avoid costly treatments later.'
    : 'Good call on insurance! Review your deductible and annual limit annually. Ask your vet about wellness plans for routine care discounts. Buy food in bulk from warehouse stores to save 20–30%.';
  document.getElementById('cost-tips').textContent = tips;
  document.getElementById('cost-results').classList.add('visible');
}

/* ========================================================
   GROWTH PREDICTOR
======================================================== */
const growthProfiles = {
  toy:    { fullWeeks: 40,  adultMult: { 8: 2.5, 12: 2.0, 16: 1.7 }, adultRange: [2, 12] },
  small:  { fullWeeks: 44,  adultMult: { 8: 3.5, 12: 2.7, 16: 2.1 }, adultRange: [12, 25] },
  medium: { fullWeeks: 56,  adultMult: { 8: 4.5, 12: 3.4, 16: 2.5 }, adultRange: [26, 55] },
  large:  { fullWeeks: 72,  adultMult: { 8: 5.5, 12: 4.0, 16: 3.0 }, adultRange: [56, 90] },
  giant:  { fullWeeks: 96,  adultMult: { 8: 7.0, 12: 5.0, 16: 3.5 }, adultRange: [91, 175] },
  cat:    { fullWeeks: 52,  adultMult: { 8: 3.3, 12: 2.5, 16: 2.0 }, adultRange: [7, 12] }
};

function estimateAdultWeight(currentWt, currentWeeks, profile) {
  const mults = profile.adultMult;
  const keys = Object.keys(mults).map(Number).sort((a,b) => a-b);
  if (currentWeeks <= keys[0]) return currentWt * mults[keys[0]];
  if (currentWeeks >= profile.fullWeeks) return currentWt;
  for (let i = 0; i < keys.length - 1; i++) {
    if (currentWeeks >= keys[i] && currentWeeks <= keys[i+1]) {
      const t = (currentWeeks - keys[i]) / (keys[i+1] - keys[i]);
      const m = mults[keys[i]] + t * (mults[keys[i+1]] - mults[keys[i]]);
      return currentWt * m;
    }
  }
  // Interpolate to 1.0 at fullWeeks
  const lastKey = keys[keys.length - 1];
  const lastMult = mults[lastKey];
  const t = (currentWeeks - lastKey) / (profile.fullWeeks - lastKey);
  const m = lastMult + t * (1.0 - lastMult);
  return currentWt * m;
}

function calcGrowth() {
  const ageWeeks = parseFloat(document.getElementById('gr-age-weeks').value);
  const wt = parseFloat(document.getElementById('gr-weight').value);
  const type = petTypes.gr;
  const gender = document.getElementById('gr-gender').value;
  if (!ageWeeks || !wt) { alert('Please fill in age and weight.'); return; }
  let profile;
  if (type === 'dog') {
    const breed = DOG_BREEDS.find(b => b.name === document.getElementById('gr-breed').value) || DOG_BREEDS[0];
    const adultRange = gender === 'male' ? breed.male : breed.female;
    const fullWeeks = Math.round(breed.adultMonths * 4.33);
    const adultMid = (adultRange[0] + adultRange[1]) / 2;
    const baseKey = adultMid < 12 ? 'toy' : adultMid < 30 ? 'small' : adultMid < 55 ? 'medium' : adultMid < 90 ? 'large' : 'giant';
    profile = { ...growthProfiles[baseKey], adultRange, fullWeeks };
  } else {
    const breed = CAT_BREEDS.find(b => b.name === document.getElementById('gr-breed').value) || CAT_BREEDS[0];
    const adultRange = gender === 'male' ? breed.male : breed.female;
    const fullWeeks = Math.round(breed.adultMonths * 4.33);
    profile = { ...growthProfiles.cat, adultRange, fullWeeks };
  }
  const adultWt = estimateAdultWeight(wt, ageWeeks, profile);
  const lo = Math.max(profile.adultRange[0], adultWt * 0.85).toFixed(1);
  const hi = Math.min(profile.adultRange[1], adultWt * 1.15).toFixed(1);
  const fullMonths = Math.round(profile.fullWeeks / 4.33);
  const currMonths = ageWeeks / 4.33;
  const remaining = Math.max(0, fullMonths - currMonths).toFixed(1);

  document.getElementById('gr-adult-wt').textContent = adultWt.toFixed(1) + ' lbs';
  document.getElementById('gr-range').textContent = lo + '–' + hi;
  document.getElementById('gr-fullgrown').textContent = '~' + fullMonths;
  document.getElementById('gr-still-growing').textContent = remaining > 0 ? remaining : '✓ Done';

  // Growth curve
  const labels2 = [], data2 = [];
  for (let w = 4; w <= profile.fullWeeks + 8; w += 4) {
    labels2.push(Math.round(w/4.33) + ' mo');
    const estWt = w <= ageWeeks ? (wt * (w / ageWeeks) * 0.8) : estimateAdultWeight(wt, Math.min(w, ageWeeks), profile) * (w >= profile.fullWeeks ? 1 : (w / profile.fullWeeks + 0.5 * (1 - w / profile.fullWeeks)));
    data2.push(Math.min(adultWt, Math.max(wt * 0.5, estimateAdultWeight(wt, w, profile))));
  }
  // Recalculate properly
  const labels3 = [], data3 = [];
  for (let w = Math.max(4, ageWeeks - 4); w <= profile.fullWeeks + 4; w += 4) {
    labels3.push(Math.round(w/4.33) + ' mo');
    data3.push(parseFloat(estimateAdultWeight(wt, w, profile).toFixed(1)));
  }
  if (growthChartInst) growthChartInst.destroy();
  growthChartInst = new Chart(document.getElementById('growthChart'), {
    type: 'line',
    data: {
      labels: labels3,
      datasets: [
        { label: 'Predicted Weight (lbs)', data: data3, borderColor: '#f97316', backgroundColor: 'rgba(249,115,22,.08)', fill: true, tension: 0.4, pointRadius: 3 },
        { label: 'Adult Target', data: new Array(labels3.length).fill(parseFloat(adultWt.toFixed(1))), borderColor: '#16a34a', borderDash: [5,5], fill: false, pointRadius: 0 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: false, title: { display: true, text: 'Weight (lbs)' } } } }
  });

  // Table
  const tbody2 = document.getElementById('growth-table-body');
  tbody2.innerHTML = '';
  const stages = [
    [0, 8, 'Neonatal/Early Puppy'],
    [9, 16, 'Primary Socialization'],
    [17, 24, 'Fear Imprint Period'],
    [25, 52, 'Juvenile'],
    [53, 100, 'Adolescent'],
    [101, 999, 'Young Adult']
  ];
  for (let w = Math.max(4, ageWeeks); w <= profile.fullWeeks + 4; w += 4) {
    const estWt = estimateAdultWeight(wt, w, profile);
    const pct = Math.min(100, Math.round(estWt / adultWt * 100));
    const stage = stages.find(s => w >= s[0] && w <= s[1]);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${Math.round(w/4.33)} months</td><td>${estWt.toFixed(1)}</td><td>${pct}%</td><td>${stage ? stage[2] : 'Adult'}</td>`;
    tbody2.appendChild(tr);
  }

  const challenge = document.getElementById('gr-challenge');
  if (challenge) {
    challenge.hidden = type !== 'dog';
    if (type === 'dog') {
      const query = new URLSearchParams({
        age: ageWeeks, currentWeight: wt, breed: document.getElementById('gr-breed').value,
      });
      document.getElementById('gr-challenge-link').href = '/puppy-weight-challenge/?' + query;
    }
  }
  document.getElementById('gr-results').classList.add('visible');
}

/* ========================================================
   FAQ
======================================================== */

/* ========================================================
   CALORIE CALCULATOR
======================================================== */
function updateCalFoodType() {
  const t = document.getElementById('cal-food-type').value;
  document.getElementById('cal-dry-density-wrap').style.display = (t === 'wet') ? 'none' : '';
  document.getElementById('cal-wet-density-wrap').style.display = (t === 'dry') ? 'none' : '';
}

function calcCalorie() {
  const wtLbs = parseFloat(document.getElementById('cal-weight').value);
  if (!wtLbs || wtLbs <= 0) { alert('Please enter your pet\'s current weight.'); return; }
  const targetWtLbs = parseFloat(document.getElementById('cal-target-wt').value) || wtLbs;
  const neuter = document.getElementById('cal-neuter').value;
  const stage = document.getElementById('cal-stage').value;
  const activity = document.getElementById('cal-activity').value;
  const foodType = document.getElementById('cal-food-type').value;
  const dryKcal = parseFloat(document.getElementById('cal-dry-kcal').value) || 350;
  const wetKcal = parseFloat(document.getElementById('cal-wet-kcal').value) || 90;
  const petType = petTypes.calorie;

  const wtKg = wtLbs / 2.205;
  const rer = Math.round(70 * Math.pow(wtKg, 0.75));

  const stageFactors = {
    'puppy-early': 3.0,
    'puppy-late': 2.0,
    'adult': neuter === 'yes' ? 1.6 : 1.8,
    'senior': neuter === 'yes' ? 1.4 : 1.6,
    'pregnant': 3.0,
    'lactating': 5.0
  };
  const activityMods = {
    'sedentary': -0.3,
    'low': -0.1,
    'moderate': 0,
    'active': 0.3,
    'very-active': 0.6
  };

  const baseFactor = stageFactors[stage] || 1.6;
  const actMod = activityMods[activity] || 0;
  const derFactor = Math.max(1.0, baseFactor + actMod);
  const der = Math.round(rer * derFactor);

  // Weight goal adjustment
  const wtDiff = targetWtLbs - wtLbs;
  let goalCal = der;
  let goalLabel = 'maintenance';
  if (wtDiff < -0.5) {
    goalCal = Math.max(Math.round(rer * 1.0), Math.round(der * 0.80));
    goalLabel = 'weight loss';
  } else if (wtDiff > 0.5) {
    goalCal = Math.round(der * 1.2);
    goalLabel = 'weight gain';
  }

  const treatBudget = Math.round(goalCal * 0.10);

  // Food portions
  let foodDayText = '', foodDaySub = '';
  if (foodType === 'dry') {
    const cups = (goalCal / dryKcal).toFixed(2);
    foodDayText = cups + ' cups';
    foodDaySub = 'dry kibble (' + dryKcal + ' kcal/cup)';
  } else if (foodType === 'wet') {
    const cans = (goalCal / wetKcal).toFixed(1);
    foodDayText = cans + ' cans';
    foodDaySub = 'wet food (' + wetKcal + ' kcal/can)';
  } else {
    const dryPortion = (goalCal * 0.5 / dryKcal).toFixed(2);
    const wetPortion = (goalCal * 0.5 / wetKcal).toFixed(1);
    foodDayText = dryPortion + ' cups + ' + wetPortion + ' cans';
    foodDaySub = 'dry + wet (50/50 split)';
  }

  document.getElementById('cal-rer').textContent = rer.toLocaleString();
  document.getElementById('cal-der').textContent = goalCal.toLocaleString();
  document.getElementById('cal-treat').textContent = treatBudget.toLocaleString();
  document.getElementById('cal-food-day').textContent = foodDayText;
  document.getElementById('cal-food-day-sub').textContent = foodDaySub;

  // Meal plan text
  const mealsPerDay = (stage === 'puppy-early') ? 4 : (stage === 'puppy-late' || stage === 'senior') ? 3 : 2;
  const calPerMeal = Math.round(goalCal / mealsPerDay);
  const mealPlans = {
    'puppy-early': '3–4 meals per day. Frequent small portions (every 4–6 hours) prevent hypoglycemia and support rapid growth.',
    'puppy-late': '3 meals per day. Divide the daily portion equally; transition to 2×/day around 6–12 months depending on size.',
    'adult': '2 meals per day (morning and evening) is ideal for most adult dogs and cats. Consistent timing reduces begging and supports digestion.',
    'senior': '2–3 smaller meals per day. Smaller portions are easier on aging digestive systems; consider adding warm water or wet food for hydration and palatability.',
    'pregnant': '2–3 meals daily, gradually increasing to 1.5× normal intake in the last 3 weeks. Puppy/kitten formula is appropriate.',
    'lactating': '3–4 meals or free-choice feeding. A nursing mother may need 2–3× her pre-pregnancy calories at peak lactation.'
  };
  let mealText = (mealPlans[stage] || mealPlans.adult);
  mealText += ' With ' + mealsPerDay + ' meals/day, each meal is approximately ' + calPerMeal.toLocaleString() + ' kcal';
  if (foodType === 'dry') {
    const cupsPerMeal = (goalCal / dryKcal / mealsPerDay).toFixed(2);
    mealText += ' (' + cupsPerMeal + ' cups of dry food per meal)';
  }
  mealText += '.';
  document.getElementById('cal-meal-plan-text').textContent = mealText;

  // Weight timeline
  const timelineBox = document.getElementById('cal-timeline-box');
  if (Math.abs(wtDiff) > 0.5) {
    timelineBox.style.display = '';
    const kcalPerLb = 3500;
    const dailyDiff = Math.abs(goalCal - der);
    if (dailyDiff > 0) {
      const weeksToGoal = Math.ceil(Math.abs(wtDiff) * kcalPerLb / (dailyDiff * 7));
      const safeRatePct = petType === 'cat' ? 0.5 : 1.5;
      const safeLbsPerWeek = (wtLbs * safeRatePct / 100).toFixed(2);
      const lossEl = document.getElementById('cal-timeline-text');
      if (wtDiff < 0) {
        lossEl.innerHTML = '<strong>Goal: lose ' + Math.abs(wtDiff).toFixed(1) + ' lbs.</strong> At ' + goalCal.toLocaleString() + ' kcal/day (' + dailyDiff + ' kcal below maintenance), estimated timeline: ~' + weeksToGoal + ' weeks. Safe max loss rate: ~' + safeLbsPerWeek + ' lbs/week (' + safeRatePct + '% of body weight). Recheck body condition score every 4 weeks.' + (petType === 'cat' ? ' <strong>Important for cats:</strong> never restrict below 0.5% of body weight per week — rapid loss triggers hepatic lipidosis (fatty liver disease).' : '');
      } else {
        lossEl.innerHTML = '<strong>Goal: gain ' + wtDiff.toFixed(1) + ' lbs.</strong> At ' + goalCal.toLocaleString() + ' kcal/day (' + dailyDiff + ' kcal above maintenance), estimated timeline: ~' + weeksToGoal + ' weeks. Recheck weight monthly and adjust portions as needed.';
      }
    } else {
      document.getElementById('cal-timeline-text').innerHTML = 'Already at or near minimum safe calories (RER). For supervised weight loss beyond this, consult your veterinarian.';
    }
  } else {
    timelineBox.style.display = 'none';
  }

  // Chart
  const activityBonus = Math.max(0, Math.round(rer * Math.abs(actMod)));
  const stageBonus = Math.max(0, der - rer - activityBonus);
  const goalAdj = Math.abs(goalCal - der);
  const chartLabels = ['Resting (RER)', 'Life Stage Bonus', 'Activity Bonus'];
  const chartData = [rer, stageBonus, activityBonus];
  const chartColors = ['#f97316', '#fb923c', '#fed7aa'];
  if (goalAdj > 0) {
    chartLabels.push(goalLabel === 'weight loss' ? 'Weight Loss Reduction' : 'Weight Gain Addition');
    chartData.push(goalAdj);
    chartColors.push(goalLabel === 'weight loss' ? '#fca5a5' : '#86efac');
  }
  if (calorieChartInst) calorieChartInst.destroy();
  calorieChartInst = new Chart(document.getElementById('calorieChart'), {
    type: 'doughnut',
    data: { labels: chartLabels, datasets: [{ data: chartData, backgroundColor: chartColors, borderWidth: 2 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
  });

  // Reference table
  const tbody = document.getElementById('cal-ref-body');
  tbody.innerHTML = '';
  const weights = petType === 'dog'
    ? [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100]
    : [5, 7, 8, 9, 10, 11, 12, 13, 15, 18, 20];
  weights.forEach(w => {
    const kg = w / 2.205;
    const r = Math.round(70 * Math.pow(kg, 0.75));
    const tr = document.createElement('tr');
    if (Math.abs(w - wtLbs) < 3) tr.style.background = '#fef9c3';
    tr.innerHTML = '<td>' + w + ' lbs</td><td>' + r + '</td><td>' + Math.round(r * 1.6) + '</td><td>' + Math.round(r * 1.9) + '</td>';
    tbody.appendChild(tr);
  });

  document.getElementById('calorie-results').classList.add('visible');
  document.getElementById('cal-result-img').style.display = 'block';
}

/* ========================================================
   CALORIE BREED AUTO-FILL
======================================================== */
function applyCalorieBreedWeight() {
  const breedName = document.getElementById('cal-breed').value;
  if (!breedName) return;
  const type = petTypes.calorie;
  const breeds = type === 'dog' ? DOG_BREEDS : CAT_BREEDS;
  const breed = breeds.find(b => b.name === breedName);
  if (breed) {
    const mid = Math.round((breed.male[0] + breed.male[1]) / 2);
    document.getElementById('cal-weight').value = mid;
  }
}

/* ========================================================
   POPULAR BREEDS CALORIE GUIDE
======================================================== */
const POPULAR_DOG_BREEDS_GUIDE = [
  'Chihuahua','Pomeranian','Yorkshire Terrier','French Bulldog','Beagle',
  'Cocker Spaniel','Border Collie','Siberian Husky','Australian Shepherd',
  'Labrador Retriever','Golden Retriever','German Shepherd','Boxer',
  'Rottweiler','Great Dane'
];
const POPULAR_CAT_BREEDS_GUIDE = [
  'Domestic Shorthair','Domestic Longhair','Siamese','Persian',
  'Maine Coon','Bengal','Ragdoll','British Shorthair','Abyssinian','Scottish Fold'
];

function renderBreedCalorieGuide(type) {
  const tbody = document.getElementById('breed-guide-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  const sourceBreeds = type === 'dog' ? DOG_BREEDS : CAT_BREEDS;
  const popularList = type === 'dog' ? POPULAR_DOG_BREEDS_GUIDE : POPULAR_CAT_BREEDS_GUIDE;
  const filtered = popularList.map(name => sourceBreeds.find(b => b.name === name)).filter(Boolean);
  filtered.forEach(b => {
    const midWtLbs = Math.round((b.male[0] + b.male[1]) / 2);
    const kg = midWtLbs / 2.205;
    const rer = Math.round(70 * Math.pow(kg, 0.75));
    const neutered = Math.round(rer * 1.6);
    const active = Math.round(rer * 1.9);
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>' + b.name + '</td><td>~' + midWtLbs + ' lbs</td><td>' + rer + '</td><td>' + neutered + '</td><td>' + active + '</td>';
    tbody.appendChild(tr);
  });
}

function setBreedGuideType(type) {
  document.getElementById('breed-guide-dog-btn').classList.toggle('active', type === 'dog');
  document.getElementById('breed-guide-cat-btn').classList.toggle('active', type === 'cat');
  renderBreedCalorieGuide(type);
}

/* ========================================================
   HOMEMADE FOOD CALCULATOR
======================================================== */
const HOMEMADE_INGREDIENTS = [
  { name: 'Chicken Breast (cooked)', kcal: 165, protein: 31.0, fat: 3.6, notes: 'Lean; excellent for dogs & cats' },
  { name: 'Ground Beef 85% lean (cooked)', kcal: 215, protein: 26.0, fat: 12.0, notes: 'Rich in B12 and zinc' },
  { name: 'Ground Turkey (cooked)', kcal: 189, protein: 29.0, fat: 7.4, notes: 'Moderate fat; good for weight control' },
  { name: 'Salmon (cooked)', kcal: 206, protein: 20.0, fat: 13.0, notes: 'High omega-3; limit 2–3×/week' },
  { name: 'Lamb (cooked)', kcal: 258, protein: 25.0, fat: 17.0, notes: 'Good for dogs with chicken allergies' },
  { name: 'Beef Liver (cooked)', kcal: 175, protein: 27.0, fat: 5.0, notes: 'Nutrient-dense; max 5% of diet' },
  { name: 'Chicken Liver (cooked)', kcal: 166, protein: 24.0, fat: 6.0, notes: 'High vitamin A; limit to 5% of diet' },
  { name: 'Sardines (in water, drained)', kcal: 208, protein: 25.0, fat: 11.0, notes: 'Excellent omega-3 source' },
  { name: 'Eggs (whole, cooked)', kcal: 155, protein: 13.0, fat: 11.0, notes: 'Complete amino acid profile' },
  { name: 'Cottage Cheese (low-fat)', kcal: 72, protein: 12.0, fat: 1.0, notes: 'Good protein; watch for lactose sensitivity' },
  { name: 'White Rice (cooked)', kcal: 130, protein: 2.7, fat: 0.3, notes: 'Easy to digest; good for upset stomachs' },
  { name: 'Brown Rice (cooked)', kcal: 123, protein: 2.6, fat: 0.9, notes: 'More fiber than white rice' },
  { name: 'Sweet Potato (cooked)', kcal: 90, protein: 2.0, fat: 0.1, notes: 'Rich in beta-carotene and fiber' },
  { name: 'Oatmeal (cooked)', kcal: 71, protein: 2.5, fat: 1.5, notes: 'For dogs; limited benefit for cats' },
  { name: 'Pumpkin (plain cooked)', kcal: 26, protein: 1.0, fat: 0.1, notes: 'Great for digestion; low calorie' },
  { name: 'Carrots (cooked)', kcal: 35, protein: 0.8, fat: 0.2, notes: 'Low calorie; good weight-management filler' },
  { name: 'Green Beans (cooked)', kcal: 31, protein: 1.8, fat: 0.2, notes: 'Very low calorie; great for weight loss' },
  { name: 'Peas (cooked)', kcal: 84, protein: 5.4, fat: 0.4, notes: 'Higher protein for a vegetable' },
  { name: 'Spinach (cooked)', kcal: 23, protein: 3.0, fat: 0.4, notes: 'Limit — high oxalates; avoid for cats with UTIs' },
  { name: 'Blueberries (raw)', kcal: 57, protein: 0.7, fat: 0.3, notes: 'Safe treat; antioxidant-rich' },
  { name: 'Salmon Oil (supplement)', kcal: 885, protein: 0.0, fat: 100.0, notes: 'Omega-3; 1 tsp (5 mL) ≈ 40 kcal' },
  { name: 'Coconut Oil (supplement)', kcal: 862, protein: 0.0, fat: 100.0, notes: 'MCT fat; max 1 tsp/day for dogs' },
];

function populateIngredientDropdown(sel) {
  sel.innerHTML = '<option value="">— select ingredient —</option>';
  HOMEMADE_INGREDIENTS.forEach((ing, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = ing.name;
    sel.appendChild(opt);
  });
}

function addIngredientRow() {
  const container = document.getElementById('hm-ingredients');
  const row = document.createElement('div');
  row.className = 'hm-columns hm-row';
  const sel = document.createElement('select');
  sel.className = 'hm-ing-select';
  sel.style.cssText = 'padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:8px;font-size:.9rem;background:#fff';
  populateIngredientDropdown(sel);
  const inp = document.createElement('input');
  inp.type = 'number'; inp.className = 'hm-ing-oz'; inp.min = '0.1'; inp.step = '0.1'; inp.placeholder = 'oz';
  inp.style.cssText = 'padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:8px;font-size:.9rem;text-align:center';
  const btn = document.createElement('button');
  btn.onclick = function() { removeIngredientRow(this); };
  btn.title = 'Remove';
  btn.style.cssText = 'background:#fee2e2;border:none;border-radius:6px;cursor:pointer;color:#dc2626;font-size:1.1rem;font-weight:700;line-height:1';
  btn.textContent = '×';
  row.appendChild(sel); row.appendChild(inp); row.appendChild(btn);
  container.appendChild(row);
}

function removeIngredientRow(btn) {
  const rows = document.querySelectorAll('#hm-ingredients .hm-row');
  if (rows.length > 1) btn.closest('.hm-row').remove();
}

function calcHomemade() {
  const petWtLbs = parseFloat(document.getElementById('hm-pet-weight').value);
  if (!petWtLbs || petWtLbs <= 0) { alert("Please enter your pet's weight."); return; }
  const stage = document.getElementById('hm-stage').value;
  const stageFactors = { puppy: 2.0, adult: 1.6, senior: 1.4 };
  const derFactor = stageFactors[stage] || 1.6;
  const wtKg = petWtLbs / 2.205;
  const der = Math.round(70 * Math.pow(wtKg, 0.75) * derFactor);

  const rows = document.querySelectorAll('#hm-ingredients .hm-row');
  let totalKcal = 0, totalProtein = 0, totalFat = 0, totalOz = 0;
  const breakdown = [];
  let hasIngredients = false;

  rows.forEach(row => {
    const sel = row.querySelector('.hm-ing-select');
    const ozInput = row.querySelector('.hm-ing-oz');
    const ingIdx = parseInt(sel.value);
    const oz = parseFloat(ozInput.value);
    if (isNaN(ingIdx) || !oz || oz <= 0) return;
    const ing = HOMEMADE_INGREDIENTS[ingIdx];
    const grams = oz * 28.3495;
    const kcal = Math.round(ing.kcal * grams / 100);
    const protein = Math.round(ing.protein * grams / 100 * 10) / 10;
    const fat = Math.round(ing.fat * grams / 100 * 10) / 10;
    totalKcal += kcal; totalProtein += protein; totalFat += fat; totalOz += oz;
    breakdown.push({ name: ing.name, oz: oz.toFixed(1), kcal, protein, fat });
    hasIngredients = true;
  });

  if (!hasIngredients) { alert('Please select at least one ingredient and enter an amount.'); return; }

  const daysLast = totalKcal > 0 ? Math.floor((totalKcal / der) * 10) / 10 : 0;
  const servingOz = daysLast > 0 ? (totalOz / daysLast).toFixed(1) : '—';

  document.getElementById('hm-total-kcal').textContent = totalKcal.toLocaleString();
  document.getElementById('hm-daily-need').textContent = der.toLocaleString();
  document.getElementById('hm-servings').textContent = daysLast.toFixed(1);
  document.getElementById('hm-serving-oz').textContent = servingOz + ' oz';

  let summaryText = 'This recipe contains <strong>' + totalKcal.toLocaleString() + ' kcal</strong> total. ';
  summaryText += 'Your pet needs approximately <strong>' + der + ' kcal/day</strong> (' + stage + ' life stage). ';
  if (daysLast >= 1) {
    summaryText += 'Feed roughly <strong>' + servingOz + ' oz per day</strong> — this batch will last about <strong>' + daysLast.toFixed(1) + ' day' + (daysLast >= 2 ? 's' : '') + '</strong>.';
  } else {
    summaryText += 'This batch covers less than a full day. Feed all <strong>' + totalOz.toFixed(1) + ' oz</strong> today and make more tomorrow.';
  }
  if (petTypes.homemade === 'cat') {
    summaryText += ' <em>Cats are obligate carnivores — ensure protein makes up at least 70% of this recipe and that taurine is supplemented.</em>';
  }
  document.getElementById('hm-result-text').innerHTML = summaryText;

  const tbody = document.getElementById('hm-ing-breakdown');
  tbody.innerHTML = '';
  breakdown.forEach(b => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>' + b.name + '</td><td>' + b.oz + '</td><td>' + b.kcal + '</td><td>' + b.protein + '</td><td>' + b.fat + '</td>';
    tbody.appendChild(tr);
  });
  const totRow = document.createElement('tr');
  totRow.style.fontWeight = '700';
  totRow.innerHTML = '<td>TOTAL</td><td>' + totalOz.toFixed(1) + '</td><td>' + totalKcal + '</td><td>' + totalProtein.toFixed(1) + '</td><td>' + totalFat.toFixed(1) + '</td>';
  tbody.appendChild(totRow);

  const proteinKcal = Math.round(totalProtein * 4);
  const fatKcal = Math.round(totalFat * 9);
  const carbKcal = Math.max(0, totalKcal - proteinKcal - fatKcal);
  const ctx = document.getElementById('homemadeChart').getContext('2d');
  if (window._hmChart) window._hmChart.destroy();
  window._hmChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Protein (' + proteinKcal + ' kcal)', 'Fat (' + fatKcal + ' kcal)', 'Carbohydrates (' + carbKcal + ' kcal)'],
      datasets: [{ data: [proteinKcal, fatKcal, carbKcal], backgroundColor: ['#16a34a','#f59e0b','#60a5fa'], borderWidth: 2 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
  });

  document.getElementById('homemade-results').classList.add('visible');
}

function renderHomemadeRef() {
  const tbody = document.getElementById('hm-ref-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  HOMEMADE_INGREDIENTS.forEach(ing => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td>' + ing.name + '</td><td>' + ing.kcal + '</td><td>' + ing.protein + '</td><td>' + ing.fat + '</td><td style="color:#6b7280;font-size:.8rem">' + ing.notes + '</td>';
    tbody.appendChild(tr);
  });
}

/* ========================================================
   PET CHASE GAME
======================================================== */
(function(){
  const canvas = document.getElementById('petgame-canvas');
  if (!canvas) return;

  const PET_CFG = {
    cat: {
      emojis: { idle:'🐱', move:'😸', eat:'😹', happy:'😻', hungry:'🙀' },
      foods: ['🐟','🍗','🥩','🦐','🍤','🐠'],
      trail: '#fde68a'
    },
    dog: {
      emojis: { idle:'🐶', move:'🐕', eat:'😋', happy:'🥰', hungry:'🥺' },
      foods: ['🦴','🍗','🥩','🎾','🧀','🍖'],
      trail: '#bfdbfe'
    }
  };

  let petType = 'cat';
  let score = 0;
  let combo = 0;
  let highScore = parseInt(localStorage.getItem('pg-highscore') || '0');
  let fullness = 0;
  let foods = [];
  let particles = [];
  let trails = [];
  let cursor = { x: -999, y: -999, active: false };
  let pet = { x: 300, y: 190, vx: 0, vy: 0, eatTimer: 0, facingLeft: false, wobble: 0 };
  let lastFoodTime = 0;
  let animId = null;
  let lastTime = 0;
  let gameState = 'idle'; // 'idle' | 'playing' | 'gameover'
  let timeLeft = 60;

  const ctx = canvas.getContext('2d');

  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y);
    ctx.arcTo(x+w,y,x+w,y+r,r); ctx.lineTo(x+w,y+h-r);
    ctx.arcTo(x+w,y+h,x+w-r,y+h,r); ctx.lineTo(x+r,y+h);
    ctx.arcTo(x,y+h,x,y+h-r,r); ctx.lineTo(x,y+r);
    ctx.arcTo(x,y,x+r,y,r); ctx.closePath();
  }

  function resize() {
    const wrap = document.getElementById('petgame-wrap');
    const w = wrap ? wrap.clientWidth : 600;
    const h = Math.min(370, Math.max(220, Math.round(w * 0.52)));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      canvas.style.height = h + 'px';
      pet.x = Math.min(pet.x, w - 30);
      pet.y = Math.min(pet.y, h - 30);
    }
  }

  function foodMaxAge() {
    return Math.max(2400, 5200 - score * 90);
  }

  function spawnFood() {
    const cfg = PET_CFG[petType];
    const m = 55;
    const x = m + Math.random() * (canvas.width - m * 2);
    const y = m + Math.random() * (canvas.height - m * 2);
    if (Math.hypot(x - pet.x, y - pet.y) < 90) return;
    foods.push({
      x, y,
      emoji: cfg.foods[Math.floor(Math.random() * cfg.foods.length)],
      age: 0, maxAge: foodMaxAge(),
      scale: 0,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      eaten: false,
      wobble: Math.random() * Math.PI * 2
    });
  }

  function getMultiplier() {
    if (combo >= 10) return 5;
    if (combo >= 5) return 3;
    if (combo >= 2) return 2;
    return 1;
  }

  function burst(x, y, pts) {
    const sparks = ['✨','💫','⭐','🌟','💥'];
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 2 + Math.random() * 3.5;
      particles.push({ x, y, vx: Math.cos(angle)*spd, vy: Math.sin(angle)*spd-1,
        emoji: sparks[Math.floor(Math.random()*sparks.length)], life:1, size:13+Math.random()*9, isEmoji:true });
    }
    const label = pts > 1 ? `+${pts} ×${combo} Combo!` : `+${pts}`;
    particles.push({ x, y:y-10, vx:0, vy:-2.5, life:1, size: pts>1?19:17, isEmoji:false,
      text:label, color: pts>1?'#f97316':'#16a34a' });
  }

  function missEffect(x, y) {
    particles.push({ x, y, vx:(Math.random()-.5)*1.5, vy:-2, life:1, size:15, isEmoji:false, text:'MISS!', color:'#ef4444' });
  }

  function updateHUD() {
    document.getElementById('pg-score').textContent = score;
    document.getElementById('pg-best').textContent = highScore;
    const t = Math.ceil(timeLeft);
    document.getElementById('pg-timer').textContent = t;
    const box = document.getElementById('pg-timer-box');
    box.classList.remove('urgent','warning');
    if (gameState === 'playing') {
      if (t <= 10) box.classList.add('urgent');
      else if (t <= 20) box.classList.add('warning');
    }
    const badge = document.getElementById('pg-combo');
    if (combo >= 2 && gameState === 'playing') {
      badge.style.display = 'inline-block';
      document.getElementById('pg-combo-val').textContent = getMultiplier();
    } else {
      badge.style.display = 'none';
    }
  }

  function startGame() {
    score = 0; combo = 0; fullness = 0; timeLeft = 60;
    foods = []; particles = []; trails = [];
    lastFoodTime = Date.now() - 1500;
    pet.x = canvas.width / 2; pet.y = canvas.height / 2;
    pet.vx = 0; pet.vy = 0; pet.eatTimer = 0;
    gameState = 'playing';
    canvas.style.cursor = 'none';
    updateHUD();
  }

  function endGame() {
    gameState = 'gameover';
    canvas.style.cursor = 'pointer';
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('pg-highscore', highScore);
    }
    updateHUD();
  }

  function update(dt) {
    if (gameState !== 'playing') return;
    const W = canvas.width, H = canvas.height;

    timeLeft -= dt / 1000;
    if (timeLeft <= 0) { timeLeft = 0; endGame(); return; }
    updateHUD();

    if (cursor.active) {
      const dx = cursor.x - pet.x, dy = cursor.y - pet.y;
      const dist = Math.hypot(dx, dy);
      const spd = Math.min(dist * 0.13, 9);
      if (dist > 6) {
        pet.vx = dx/dist*spd; pet.vy = dy/dist*spd;
        if (Math.abs(dx) > 2) pet.facingLeft = dx < 0;
      } else { pet.vx *= 0.75; pet.vy *= 0.75; }
    } else {
      pet.wobble += dt * 0.001;
      pet.vx += Math.sin(pet.wobble) * 0.08;
      pet.vy += Math.cos(pet.wobble * 0.7) * 0.06;
      pet.vx *= 0.96; pet.vy *= 0.96;
    }

    const spd = Math.hypot(pet.vx, pet.vy);
    pet.x += pet.vx; pet.y += pet.vy;
    pet.x = Math.max(28, Math.min(W-28, pet.x));
    pet.y = Math.max(28, Math.min(H-28, pet.y));
    if (pet.eatTimer > 0) pet.eatTimer -= dt;

    if (spd > 2.5 && Math.random() < 0.4)
      trails.push({ x:pet.x, y:pet.y, life:0.6, size:6+Math.random()*4 });

    const now = Date.now();
    const urgency = Math.max(0, 1 - timeLeft/60);
    const interval = Math.max(1100, 2800 - score*55 - urgency*400);
    if (now - lastFoodTime > interval && foods.length < 7) { spawnFood(); lastFoodTime = now; }

    const EAT_R = 58;
    let hudDirty = false;
    foods.forEach(f => {
      if (f.eaten) return;
      f.age += dt;
      f.scale = Math.min(1, f.scale + dt * 0.005);
      f.x += f.vx; f.y += f.vy;
      if (f.x < 30 || f.x > W-30) f.vx *= -1;
      if (f.y < 30 || f.y > H-30) f.vy *= -1;
      if (f.scale > 0.6 && Math.hypot(pet.x-f.x, pet.y-f.y) < EAT_R) {
        f.eaten = true; combo++;
        const pts = getMultiplier();
        score += pts; fullness = Math.min(100, fullness+14);
        pet.eatTimer = 700; burst(f.x, f.y, pts); hudDirty = true;
      }
      if (f.age > f.maxAge) {
        f.eaten = true;
        if (combo > 0) missEffect(f.x, f.y-12);
        combo = 0; hudDirty = true;
      }
    });
    foods = foods.filter(f => !f.eaten);
    if (hudDirty) updateHUD();

    particles.forEach(p => { p.x+=p.vx; p.y+=p.vy; p.vy+=0.04; p.life-=dt*0.0022; });
    particles = particles.filter(p => p.life > 0);
    trails.forEach(t => { t.life-=dt*0.004; });
    trails = trails.filter(t => t.life > 0);
    fullness = Math.max(0, fullness - dt*0.003);
  }

  function drawOverlay(state) {
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = 'rgba(10,20,10,0.68)';
    ctx.fillRect(0,0,W,H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = s => Math.min(s, W * (s/400));
    if (state === 'idle') {
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${fs(26)}px system-ui,sans-serif`;
      ctx.fillText('🐾 Pet Food Frenzy!', W/2, H/2-52);
      ctx.font = `${fs(13)}px system-ui,sans-serif`;
      ctx.fillStyle = '#86efac';
      ctx.fillText('Move mouse / finger to guide your pet', W/2, H/2-24);
      ctx.fillStyle = '#fde68a';
      ctx.fillText('Food expires · Miss = combo reset · Combos multiply points!', W/2, H/2+0);
      ctx.fillStyle = '#16a34a';
      const bw=Math.min(158,W*0.4), bh=42, bx=W/2-bw/2, by=H/2+18;
      rrect(bx,by,bw,bh,21); ctx.fill();
      ctx.fillStyle='#fff';
      ctx.font=`bold ${fs(17)}px system-ui,sans-serif`;
      ctx.fillText('▶ Start Game', W/2, by+bh/2);
    } else {
      const isRecord = score > 0 && score >= highScore;
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${fs(30)}px system-ui,sans-serif`;
      ctx.fillText("Time's Up!", W/2, H/2-58);
      ctx.fillStyle = '#fbbf24';
      ctx.font = `bold ${fs(24)}px system-ui,sans-serif`;
      ctx.fillText(`🎯 Score: ${score}`, W/2, H/2-22);
      if (isRecord) {
        ctx.fillStyle = '#fde68a';
        ctx.font = `bold ${fs(15)}px system-ui,sans-serif`;
        ctx.fillText('🏆 New Record!', W/2, H/2+10);
      } else {
        ctx.fillStyle = '#86efac';
        ctx.font = `${fs(13)}px system-ui,sans-serif`;
        ctx.fillText(`Best: ${highScore} pts`, W/2, H/2+10);
      }
      ctx.fillStyle = '#f97316';
      const bw=Math.min(172,W*0.42), bh=44, bx=W/2-bw/2, by=H/2+32;
      rrect(bx,by,bw,bh,22); ctx.fill();
      ctx.fillStyle='#fff';
      ctx.font=`bold ${fs(17)}px system-ui,sans-serif`;
      ctx.fillText('🔄 Play Again', W/2, by+bh/2);
    }
  }

  function draw() {
    const W = canvas.width, H = canvas.height;
    const t = Date.now();
    const grad = ctx.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#e0f2fe'); grad.addColorStop(1,'#dcfce7');
    ctx.fillStyle = grad; ctx.fillRect(0,0,W,H);
    ctx.fillStyle = 'rgba(134,239,172,0.25)'; ctx.fillRect(0,H-22,W,22);

    if (gameState === 'idle') { drawOverlay('idle'); return; }

    trails.forEach(tr => {
      ctx.save(); ctx.globalAlpha=tr.life*0.5; ctx.fillStyle=PET_CFG[petType].trail;
      ctx.beginPath(); ctx.arc(tr.x,tr.y,tr.size*tr.life,0,Math.PI*2); ctx.fill(); ctx.restore();
    });

    foods.forEach(f => {
      if (f.scale <= 0) return;
      const bob = Math.sin(t*0.0025+f.wobble)*4;
      const timeFrac = 1 - f.age/f.maxAge;
      const isUrgent = timeFrac < 0.3;
      const isCrit = timeFrac < 0.14;
      if (isCrit && Math.sin(t*0.032) < 0) return;

      ctx.save();
      if (f.scale > 0.5) {
        const r = 22*f.scale;
        ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,0.12)';
        ctx.beginPath(); ctx.arc(f.x,f.y+bob,r,0,Math.PI*2); ctx.stroke();
        ctx.strokeStyle = isCrit?'#dc2626':isUrgent?'#f97316':'#16a34a';
        ctx.beginPath(); ctx.arc(f.x,f.y+bob,r,-Math.PI/2,-Math.PI/2+Math.PI*2*timeFrac); ctx.stroke();
      }
      ctx.globalAlpha = Math.min(1, f.scale*1.2);
      ctx.font = `${Math.round(30*f.scale)}px serif`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      const nd = Math.hypot(pet.x-f.x, pet.y-f.y);
      if (nd < 100 && f.scale > 0.5) {
        ctx.shadowColor='#f97316'; ctx.shadowBlur=10+0.5*Math.sin(t*0.01)*8;
      }
      ctx.fillText(f.emoji, f.x, f.y+bob);
      ctx.restore();
    });

    ctx.save(); ctx.globalAlpha=0.15; ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(pet.x,H-14,16,5,0,0,Math.PI*2); ctx.fill(); ctx.restore();

    const isMoving = Math.hypot(pet.vx,pet.vy) > 0.8;
    const bounce = isMoving ? Math.sin(t*0.018)*5 : Math.sin(t*0.006)*2;
    const eatPulse = pet.eatTimer>0 ? 1+Math.sin(pet.eatTimer*0.025)*0.18 : 1;
    const emojis = PET_CFG[petType].emojis;
    let petEmoji = pet.eatTimer>300?emojis.eat:fullness>70?emojis.happy:fullness<10&&score>4?emojis.hungry:isMoving?emojis.move:emojis.idle;
    ctx.save();
    ctx.translate(pet.x, pet.y+bounce);
    ctx.scale(pet.facingLeft?-1:1,1); ctx.scale(eatPulse,eatPulse);
    ctx.font='44px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(petEmoji,0,0); ctx.restore();

    if (cursor.active && cursor.x > 0) {
      ctx.save(); ctx.globalAlpha=0.5; ctx.fillStyle='#f97316';
      ctx.beginPath(); ctx.arc(cursor.x,cursor.y,4.5,0,Math.PI*2); ctx.fill(); ctx.restore();
    }

    particles.forEach(p => {
      ctx.save(); ctx.globalAlpha=Math.max(0,p.life);
      if (p.isEmoji) {
        ctx.font=`${p.size}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(p.emoji,p.x,p.y);
      } else {
        ctx.font=`bold ${p.size}px sans-serif`; ctx.fillStyle=p.color; ctx.textAlign='center';
        ctx.fillText(p.text,p.x,p.y);
      }
      ctx.restore();
    });

    if (gameState === 'playing') {
      const frac = timeLeft/60;
      ctx.save();
      ctx.fillStyle='rgba(0,0,0,0.1)';
      rrect(10,6,W-20,5,3); ctx.fill();
      ctx.fillStyle = frac<0.17?'#dc2626':frac<0.33?'#f97316':'#16a34a';
      rrect(10,6,(W-20)*frac,5,3); ctx.fill();
      ctx.restore();
    }

    if (gameState === 'gameover') drawOverlay('gameover');
  }

  function loop(ts) {
    const dt = Math.min(ts - lastTime, 60);
    lastTime = ts;
    resize(); update(dt); draw();
    animId = requestAnimationFrame(loop);
  }

  function start() {
    if (animId) return;
    resize(); lastTime = performance.now();
    animId = requestAnimationFrame(loop);
  }

  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x:(e.clientX-r.left)*(canvas.width/r.width), y:(e.clientY-r.top)*(canvas.height/r.height) };
  }

  canvas.addEventListener('mousemove', e => { const p=getPos(e); cursor.x=p.x; cursor.y=p.y; cursor.active=true; });
  canvas.addEventListener('mouseleave', () => { cursor.active=false; });
  canvas.addEventListener('click', () => { if (gameState==='idle'||gameState==='gameover') startGame(); });
  canvas.addEventListener('touchmove', e => { e.preventDefault(); const p=getPos(e.touches[0]); cursor.x=p.x; cursor.y=p.y; cursor.active=true; }, {passive:false});
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    const p=getPos(e.touches[0]); cursor.x=p.x; cursor.y=p.y; cursor.active=true;
    if (gameState==='idle'||gameState==='gameover') { startGame(); return; }
    if (foods.length < 7) {
      foods.push({ x:p.x+(Math.random()-.5)*60, y:p.y+(Math.random()-.5)*60,
        emoji:PET_CFG[petType].foods[Math.floor(Math.random()*PET_CFG[petType].foods.length)],
        age:0, maxAge:foodMaxAge(), scale:0, vx:0, vy:0, eaten:false, wobble:0 });
    }
  }, {passive:false});
  canvas.addEventListener('touchend', () => { cursor.active=false; });

  window.pgSetPet = function(type) {
    petType = type;
    document.getElementById('pg-btn-cat').classList.toggle('active', type==='cat');
    document.getElementById('pg-btn-dog').classList.toggle('active', type==='dog');
    foods = [];
    if (gameState==='playing') { score=0; combo=0; fullness=0; lastFoodTime=0; }
    updateHUD();
  };

  window.addEventListener('resize', () => { if (animId) resize(); });
  updateHUD();
  start();
})();

/* ========================================================
   INIT
======================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const ageForm = document.getElementById('age-form');
  if (ageForm) initAgeCalculator(ageForm);
  if (document.getElementById('toxic')) {
    renderToxic();
    renderSafeFoods();
  }
  if (document.getElementById('vaccine')) showVaccines();
  populateBreeds('dog', 'wt-breed');
  populateBreeds('dog', 'gr-breed');
  populateBreeds('dog', 'cal-breed');
  if (document.getElementById('calorie')) renderBreedCalorieGuide('dog');
  const firstIngredient = document.querySelector('#hm-ingredients .hm-ing-select');
  if (firstIngredient) {
    populateIngredientDropdown(firstIngredient);
    renderHomemadeRef();
  }
});
