const APP_VIEWS = ['home', 'film', 'framing', 'product-detail', 'passport', 'cameras', 'contact'];

let currentView = 'home';
let toastTimer;
let cartCount = 0;
let currentTheme = 'dark';
let cameraFilters = { condition: 'all', brand: 'all' };
let activeDrawerItemName = '';
let activeProductDetailKey = 'kodak-gold-200';
let detailQty = 1;
let detailOptionIndex = 0;
let detailImageIndex = 0;

function getViewIdFromHash() {
  const hash = window.location.hash.replace('#', '');
  return APP_VIEWS.includes(hash) ? hash : 'home';
}

function closeMobileNav() {
  document.getElementById('mobileNavOverlay')?.classList.remove('open');
}

function updateNavState(viewId) {
  const activeView = viewId === 'product-detail'
    ? getActiveProductDetail()?.collectionView || 'film'
    : viewId;
  document.querySelectorAll('.nav-link[data-view]').forEach(link => {
    link.classList.toggle('active', link.dataset.view === activeView);
  });
}

function updateNavChrome() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  nav.classList.toggle('scrolled', currentView !== 'home' || window.scrollY > 60);
}

function replayFadeAnimations(scope) {
  scope.querySelectorAll('.fade-up').forEach(el => {
    el.style.animation = 'none';
    void el.offsetHeight;
    el.style.animation = '';
  });
}

function navigate(viewId, options = {}) {
  const { updateHash = true, scrollBehavior = 'smooth' } = options;
  const nextView = APP_VIEWS.includes(viewId) ? viewId : 'home';

  document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));

  const target = document.getElementById(`view-${nextView}`);
  if (target) {
    target.classList.add('active');
    replayFadeAnimations(target);
  }

  currentView = nextView;
  updateNavState(nextView);
  closeMobileNav();
  closeDrawer();
  updateNavChrome();

  if (updateHash) {
    try {
      history.replaceState(null, '', nextView === 'home' ? '#home' : `#${nextView}`);
    } catch (error) {}
  }

  window.scrollTo({ top: 0, behavior: scrollBehavior });
}

function showPage(viewId, options = {}) {
  navigate(viewId, options);
}

function scrollToSection(sectionId) {
  const scrollNow = () => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const offsetTop = section.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: offsetTop, behavior: 'smooth' });
  };

  if (currentView !== 'home') {
    navigate('home', { updateHash: false, scrollBehavior: 'auto' });
    window.requestAnimationFrame(() => window.requestAnimationFrame(scrollNow));
    return;
  }

  scrollNow();
}

function showToastMsg(message) {
  clearTimeout(toastTimer);
  const toast = document.getElementById('toast');
  const text = document.getElementById('toastMsg');
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.add('show');
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
}

function addToCart(name) {
  cartCount += 1;

  const dot = document.getElementById('cartDot');
  if (dot) dot.classList.add('show');

  const badge = document.getElementById('cartBadge');
  if (badge) {
    badge.textContent = String(cartCount);
    badge.classList.add('show');
    badge.style.transform = 'scale(1.5)';
    window.setTimeout(() => {
      badge.style.transform = 'scale(1)';
    }, 200);
  }

  showToastMsg(name ? `"${name}" added to cart!` : 'Added to cart!');
}

function addActiveDrawerItemToCart() {
  addToCart(activeDrawerItemName || 'Item');
}

function toggleTheme() {
  currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);

  const button = document.getElementById('themeBtn');
  if (button) button.textContent = currentTheme === 'dark' ? '🌙' : '☀️';

  try {
    localStorage.setItem('mp-theme', currentTheme);
  } catch (error) {}
}

function applySavedTheme() {
  try {
    const savedTheme = localStorage.getItem('mp-theme');
    if (savedTheme) {
      currentTheme = savedTheme;
      document.documentElement.setAttribute('data-theme', savedTheme);
      const button = document.getElementById('themeBtn');
      if (button) button.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
    }
  } catch (error) {}
}

function filterFrames(chip, size) {
  document.querySelectorAll('#view-framing .filter-row .filter-chip').forEach(item => {
    item.classList.remove('active');
  });
  chip.classList.add('active');

  document.querySelectorAll('#framesGrid .card').forEach(card => {
    card.style.display = size === 'all' || card.dataset.size === size ? '' : 'none';
  });
}

function filterCameras(chip, type, value) {
  const row = chip.closest('.filter-row');
  row?.querySelectorAll('.filter-chip').forEach(item => {
    if (item.dataset.group === type) item.classList.remove('active');
  });

  chip.classList.add('active');
  cameraFilters[type] = value;

  document.querySelectorAll('#cameraGrid .card').forEach(card => {
    const conditionMatch = cameraFilters.condition === 'all' || card.dataset.condition === cameraFilters.condition;
    const brandMatch = cameraFilters.brand === 'all' || card.dataset.brand === cameraFilters.brand;
    card.style.display = conditionMatch && brandMatch ? '' : 'none';
  });
}

const cameraData = {
  ae1: {
    name: 'Canon AE-1 Program',
    type: '35mm SLR',
    condition: 'working',
    price: '$185',
    bg: 'linear-gradient(160deg,#1a1208 0%,#2e1e0a 100%)',
    desc: "One of the most iconic film cameras ever made. This body's been cleaned, checked, and is ready to shoot.",
    includes: ['Canon FD 50mm f/1.8 lens', 'Original neck strap', 'Batteries installed & tested', 'Original lens cap'],
    notes: 'Light seals replaced. Viewfinder is clean and bright. Minor cosmetic wear only.'
  },
  fm2: {
    name: 'Nikon FM2',
    type: '35mm SLR',
    condition: 'working',
    price: '$320',
    bg: 'linear-gradient(160deg,#0a0e18 0%,#121a28 100%)',
    desc: 'A fully mechanical classic with fresh service and a crisp, bright finder.',
    includes: ['Nikkor 50mm f/1.4 AI-S lens', 'Nikon neck strap', 'Fresh batteries', 'Matching body cap'],
    notes: 'CLA performed in-house. Light seals are excellent. Slight brassing from normal use.'
  },
  k1000: {
    name: 'Pentax K1000',
    type: '35mm SLR',
    condition: 'asis',
    price: '$65',
    bg: 'linear-gradient(160deg,#0e1208 0%,#1a2010 100%)',
    desc: 'A classic learner body offered as-is for repair, restoration, or parts.',
    includes: ['Body only (no lens)', 'Body cap'],
    notes: 'Shutter fires, but B mode is sticky and the original seals likely need replacement.'
  },
  om1: {
    name: 'Olympus OM-1',
    type: '35mm SLR',
    condition: 'working',
    price: '$195',
    bg: 'linear-gradient(160deg,#180a0a 0%,#2a1010 100%)',
    desc: 'Compact, elegant, and fully mechanical with fresh seals and clean optics.',
    includes: ['Zuiko 50mm f/1.4 lens', 'Neckstrap', 'Lens cap front & rear', 'Manual copy'],
    notes: 'Full service completed. Mirror foam replaced. Cosmetic dent on base plate only.'
  },
  mat124: {
    name: 'Yashica Mat-124G',
    type: '120 TLR',
    condition: 'working',
    price: '$275',
    bg: 'linear-gradient(160deg,#100818 0%,#201030 100%)',
    desc: 'A medium-format TLR with a lovely taking lens and smooth transport.',
    includes: ['Camera with Yashinon 80mm lens', 'Original lens cap', 'Instruction manual'],
    notes: 'Transport is smooth and accurate. Meter may drift slightly in very low light.'
  },
  canonet: {
    name: 'Canon Canonet QL17 G-III',
    type: '35mm Rangefinder',
    condition: 'asis',
    price: '$55',
    bg: 'linear-gradient(160deg,#140a02 0%,#241202 100%)',
    desc: 'A sharp little rangefinder sold as-is with a dim patch and meter caveats.',
    includes: ['Camera with Canon 40mm f/1.7 lens', 'Lens cap'],
    notes: 'Rangefinder patch is faint. Lens is clean. Battery terminal shows previous corrosion.'
  }
};

const productDetailData = {
  'kodak-gold-200': {
    type: 'film',
    collectionView: 'film',
    categoryLabel: 'Film',
    collectionLabel: 'Shop Film Stock',
    brand: 'KODAK',
    title: 'Kodak Gold 200',
    rating: '4.2',
    reviews: '38 reviews',
    priceSub: '$36.99 for 3-pack · $57.99 for 5-pack',
    specs: ['35mm', 'Color', 'ISO 200', '36 Exposures', 'C-41 Process'],
    optionLabel: 'Quantity',
    qtyLabel: 'How Many Packs',
    aboutHeading: 'About This Film',
    about: "Kodak Gold 200 is a versatile daylight film loved for its warm tones and fine grain. It's an easy everyday stock for sunny afternoons, family moments, travel, and anyone getting back into film.",
    options: [
      { label: '1 Roll', sub: '$12.99', price: 12.99 },
      { label: '3 Pack', sub: '$36.99', save: 'Save 5%', price: 36.99 },
      { label: '5 Pack', sub: '$57.99', save: 'Save 11%', price: 57.99 }
    ],
    images: [
      'assets/Gemini_Generated_Image_1jyyox1jyyox1jyy.png',
      'assets/unnamed.jpg',
      'assets/Gemini_Generated_Image_qptefbqptefbqpte.png',
      'assets/Gemini_Generated_Image_sjvvo5sjvvo5sjvv.png'
    ],
    tech: [
      ['Format', '35mm'],
      ['Type', 'Color Negative'],
      ['ISO', '200'],
      ['Exposures', '36'],
      ['Process', 'C-41']
    ],
    shipping: [
      ['🚚', 'Ships within 2–3 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Free shipping on orders over $35']
    ],
    related: ['ilford-hp5-plus', 'kodak-portra-400', 'fujifilm-superia-400', 'cinestill-800t']
  },
  'ilford-hp5-plus': {
    type: 'film',
    collectionView: 'film',
    categoryLabel: 'Film',
    collectionLabel: 'Shop Film Stock',
    brand: 'ILFORD',
    title: 'Ilford HP5 Plus',
    rating: '4.8',
    reviews: '24 reviews',
    priceSub: 'Classic black-and-white stock for everyday shooting',
    specs: ['35mm', 'Black & White', 'ISO 400', '36 Exposures', 'B&W Process'],
    optionLabel: 'Quantity',
    qtyLabel: 'How Many Rolls',
    aboutHeading: 'About This Film',
    about: 'HP5 Plus is a flexible black-and-white favorite with generous latitude, classic grain, and the kind of look that still feels timeless.',
    options: [
      { label: '1 Roll', sub: '$11.50', price: 11.50 },
      { label: '3 Pack', sub: '$32.00', save: 'Save 7%', price: 32.00 },
      { label: '5 Pack', sub: '$52.00', save: 'Save 10%', price: 52.00 }
    ],
    images: [
      'assets/Gemini_Generated_Image_qptefbqptefbqpte.png',
      'assets/Gemini_Generated_Image_ha7km9ha7km9ha7k.png',
      'assets/Gemini_Generated_Image_8l7ec48l7ec48l7e.png',
      'assets/Gemini_Generated_Image_6uqdq76uqdq76uqd.png'
    ],
    tech: [
      ['Format', '35mm'],
      ['Type', 'Black & White Negative'],
      ['ISO', '400'],
      ['Exposures', '36'],
      ['Process', 'B&W']
    ],
    shipping: [
      ['🚚', 'Ships within 2–3 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Packed with moisture-safe protection']
    ],
    related: ['kodak-gold-200', 'kodak-portra-400', 'fujifilm-superia-400', 'lomography-color-100']
  },
  'fujifilm-superia-400': {
    type: 'film',
    collectionView: 'film',
    categoryLabel: 'Film',
    collectionLabel: 'Shop Film Stock',
    brand: 'FUJIFILM',
    title: 'Fujifilm Superia 400',
    rating: '4.5',
    reviews: '19 reviews',
    priceSub: 'Flexible color stock with punchy greens and fast speed',
    specs: ['35mm', 'Color', 'ISO 400', '36 Exposures', 'C-41 Process'],
    optionLabel: 'Quantity',
    qtyLabel: 'How Many Rolls',
    aboutHeading: 'About This Film',
    about: 'Superia 400 is a dependable everyday color film with lively contrast and enough speed for changing light.',
    options: [
      { label: '1 Roll', sub: '$10.99', price: 10.99 },
      { label: '3 Pack', sub: '$31.00', save: 'Save 6%', price: 31.00 },
      { label: '5 Pack', sub: '$49.50', save: 'Save 10%', price: 49.50 }
    ],
    images: [
      'assets/Gemini_Generated_Image_sjvvo5sjvvo5sjvv.png',
      'assets/Gemini_Generated_Image_6uqdq76uqdq76uqd.png',
      'assets/Gemini_Generated_Image_115q9v115q9v115q.png',
      'assets/Gemini_Generated_Image_1jyyox1jyyox1jyy.png'
    ],
    tech: [
      ['Format', '35mm'],
      ['Type', 'Color Negative'],
      ['ISO', '400'],
      ['Exposures', '36'],
      ['Process', 'C-41']
    ],
    shipping: [
      ['🚚', 'Ships within 2–3 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Cold-stored before shipping']
    ],
    related: ['kodak-gold-200', 'ilford-hp5-plus', 'kodak-portra-400', 'cinestill-800t']
  },
  'kodak-portra-400': {
    type: 'film',
    collectionView: 'film',
    categoryLabel: 'Film',
    collectionLabel: 'Shop Film Stock',
    brand: 'KODAK',
    title: 'Kodak Portra 400',
    rating: '4.9',
    reviews: '44 reviews',
    priceSub: 'Portrait favorite with soft contrast and rich skin tones',
    specs: ['120', 'Color', 'ISO 400', 'Medium Format', 'C-41 Process'],
    optionLabel: 'Quantity',
    qtyLabel: 'How Many Rolls',
    aboutHeading: 'About This Film',
    about: 'Portra 400 is a studio staple with forgiving latitude, natural color, and the smooth palette photographers keep coming back to.',
    options: [
      { label: '1 Roll', sub: '$16.99', price: 16.99 },
      { label: '3 Pack', sub: '$48.00', save: 'Save 6%', price: 48.00 },
      { label: '5 Pack', sub: '$79.00', save: 'Save 8%', price: 79.00 }
    ],
    images: [
      'assets/unnamed.jpg',
      'assets/Gemini_Generated_Image_1jyyox1jyyox1jyy.png',
      'assets/Gemini_Generated_Image_sjvvo5sjvvo5sjvv.png',
      'assets/Gemini_Generated_Image_qptefbqptefbqpte.png'
    ],
    tech: [
      ['Format', '120 Medium Format'],
      ['Type', 'Color Negative'],
      ['ISO', '400'],
      ['Exposures', 'Varies by camera'],
      ['Process', 'C-41']
    ],
    shipping: [
      ['🚚', 'Ships within 2–3 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Packed for temperature-safe transit']
    ],
    related: ['kodak-gold-200', 'ilford-hp5-plus', 'fujifilm-superia-400', 'lomography-color-100']
  },
  'cinestill-800t': {
    type: 'film',
    collectionView: 'film',
    categoryLabel: 'Film',
    collectionLabel: 'Shop Film Stock',
    brand: 'CINESTILL',
    title: 'Cinestill 800T',
    rating: '4.6',
    reviews: '21 reviews',
    priceSub: 'Low-light tungsten film with signature halation',
    specs: ['35mm', 'Color', 'ISO 800', '36 Exposures', 'C-41 Process'],
    optionLabel: 'Quantity',
    qtyLabel: 'How Many Rolls',
    aboutHeading: 'About This Film',
    about: 'Cinestill 800T brings cinematic nighttime color, a distinctive glow around highlights, and enough speed for dim scenes.',
    options: [
      { label: '1 Roll', sub: '$24.99', price: 24.99 },
      { label: '3 Pack', sub: '$72.00', save: 'Save 4%', price: 72.00 },
      { label: '5 Pack', sub: '$117.00', save: 'Save 6%', price: 117.00 }
    ],
    images: [
      'assets/Gemini_Generated_Image_115q9v115q9v115q.png',
      'assets/Gemini_Generated_Image_sjvvo5sjvvo5sjvv.png',
      'assets/Gemini_Generated_Image_1jyyox1jyyox1jyy.png',
      'assets/Gemini_Generated_Image_6uqdq76uqdq76uqd.png'
    ],
    tech: [
      ['Format', '35mm'],
      ['Type', 'Color Negative'],
      ['ISO', '800'],
      ['Exposures', '36'],
      ['Process', 'C-41']
    ],
    shipping: [
      ['🚚', 'Ships within 2–3 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Handled with insulated packing']
    ],
    related: ['kodak-gold-200', 'kodak-portra-400', 'fujifilm-superia-400', 'ilford-hp5-plus']
  },
  'lomography-color-100': {
    type: 'film',
    collectionView: 'film',
    categoryLabel: 'Film',
    collectionLabel: 'Shop Film Stock',
    brand: 'LOMOGRAPHY',
    title: 'Lomography Color 100',
    rating: '4.1',
    reviews: '11 reviews',
    priceSub: 'Bright daylight medium-format color stock',
    specs: ['120', 'Color', 'ISO 100', 'Medium Format', 'C-41 Process'],
    optionLabel: 'Quantity',
    qtyLabel: 'How Many Rolls',
    aboutHeading: 'About This Film',
    about: 'A crisp medium-format film with a bright palette that works especially well in clear daylight and controlled light.',
    options: [
      { label: '1 Roll', sub: '$14.50', price: 14.50 },
      { label: '3 Pack', sub: '$41.00', save: 'Save 6%', price: 41.00 },
      { label: '5 Pack', sub: '$67.00', save: 'Save 8%', price: 67.00 }
    ],
    images: [
      'assets/Gemini_Generated_Image_6uqdq76uqdq76uqd.png',
      'assets/Gemini_Generated_Image_sjvvo5sjvvo5sjvv.png',
      'assets/Gemini_Generated_Image_115q9v115q9v115q.png',
      'assets/unnamed.jpg'
    ],
    tech: [
      ['Format', '120 Medium Format'],
      ['Type', 'Color Negative'],
      ['ISO', '100'],
      ['Exposure', 'Varies by camera'],
      ['Process', 'C-41']
    ],
    shipping: [
      ['🚚', 'Ships within 2–3 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Moisture-safe shipping materials used']
    ],
    related: ['kodak-portra-400', 'kodak-gold-200', 'fujifilm-superia-400', 'ilford-hp5-plus']
  },
  'classic-black-wood-frame': {
    type: 'frame',
    collectionView: 'framing',
    categoryLabel: 'Framing',
    collectionLabel: 'Shop Standard Frames',
    brand: 'Mcalister Studio',
    title: 'Classic Black Wood Frame',
    rating: '4.8',
    reviews: '12 reviews',
    priceSub: 'Ready to ship in popular standard sizes',
    specs: ['8×10', 'Solid Wood', 'Glass Included', 'Ready to Hang'],
    optionLabel: 'Frame Size',
    qtyLabel: 'How Many Frames',
    aboutHeading: 'About This Frame',
    about: 'A clean, gallery-friendly black wood frame that works across portraits, prints, and artwork with a timeless finish.',
    options: [
      { label: '4×6', sub: '$18.00', price: 18.00 },
      { label: '8×10', sub: '$28.00', price: 28.00 },
      { label: '11×14', sub: '$38.00', price: 38.00 }
    ],
    images: [
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_54_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_59_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_58_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_01_PM.png'
    ],
    tech: [
      ['Material', 'Solid wood'],
      ['Front', 'Clear protective glazing'],
      ['Hardware', 'Included'],
      ['Orientation', 'Portrait or landscape'],
      ['Finish', 'Matte black']
    ],
    shipping: [
      ['🚚', 'Ships within 3–5 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Corner-protected packaging included']
    ],
    related: ['natural-walnut-frame', 'antique-gold-gallery-frame', 'dark-espresso-frame', 'thin-rose-gold-frame']
  },
  'natural-walnut-frame': {
    type: 'frame',
    collectionView: 'framing',
    categoryLabel: 'Framing',
    collectionLabel: 'Shop Standard Frames',
    brand: 'Mcalister Studio',
    title: 'Natural Walnut Frame',
    rating: '4.9',
    reviews: '9 reviews',
    priceSub: 'Warm walnut finish for photographs and artwork',
    specs: ['5×7', 'Walnut Finish', 'Glass Included', 'Ready to Hang'],
    optionLabel: 'Frame Size',
    qtyLabel: 'How Many Frames',
    aboutHeading: 'About This Frame',
    about: 'A richer walnut tone that feels a little softer and warmer than black, especially for family photos and prints with earthy color.',
    options: [
      { label: '5×7', sub: '$22.00', price: 22.00 },
      { label: '8×10', sub: '$32.00', price: 32.00 },
      { label: '11×14', sub: '$44.00', price: 44.00 }
    ],
    images: [
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_56_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_54_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_01_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_04_PM.png'
    ],
    tech: [
      ['Material', 'Engineered walnut finish'],
      ['Front', 'Clear protective glazing'],
      ['Hardware', 'Included'],
      ['Orientation', 'Portrait or landscape'],
      ['Finish', 'Natural walnut']
    ],
    shipping: [
      ['🚚', 'Ships within 3–5 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Corner-protected packaging included']
    ],
    related: ['classic-black-wood-frame', 'antique-gold-gallery-frame', 'dark-espresso-frame', 'slim-matte-white-frame']
  },
  'antique-gold-gallery-frame': {
    type: 'frame',
    collectionView: 'framing',
    categoryLabel: 'Framing',
    collectionLabel: 'Shop Standard Frames',
    brand: 'Mcalister Studio',
    title: 'Antique Gold Gallery Frame',
    rating: '4.7',
    reviews: '8 reviews',
    priceSub: 'Ornate gallery-inspired finish with visual warmth',
    specs: ['11×14', 'Gallery Style', 'Glass Included', 'Ready to Hang'],
    optionLabel: 'Frame Size',
    qtyLabel: 'How Many Frames',
    aboutHeading: 'About This Frame',
    about: 'A more decorative frame with a classic gold finish for portraits, certificates, and statement wall pieces.',
    options: [
      { label: '8×10', sub: '$44.00', price: 44.00 },
      { label: '11×14', sub: '$58.00', price: 58.00 },
      { label: '16×20', sub: '$72.00', price: 72.00 }
    ],
    images: [
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_58_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_04_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_56_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_01_PM.png'
    ],
    tech: [
      ['Material', 'Decorative moulding'],
      ['Front', 'Clear protective glazing'],
      ['Hardware', 'Included'],
      ['Orientation', 'Portrait or landscape'],
      ['Finish', 'Antique gold']
    ],
    shipping: [
      ['🚚', 'Ships within 3–5 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Corner-protected packaging included']
    ],
    related: ['classic-black-wood-frame', 'natural-walnut-frame', 'dark-espresso-frame', 'thin-rose-gold-frame']
  },
  'slim-matte-white-frame': {
    type: 'frame',
    collectionView: 'framing',
    categoryLabel: 'Framing',
    collectionLabel: 'Shop Standard Frames',
    brand: 'Mcalister Studio',
    title: 'Slim Matte White Frame',
    rating: '4.6',
    reviews: '7 reviews',
    priceSub: 'Bright, minimal frame for clean modern displays',
    specs: ['4×6', 'Matte Finish', 'Glass Included', 'Ready to Hang'],
    optionLabel: 'Frame Size',
    qtyLabel: 'How Many Frames',
    aboutHeading: 'About This Frame',
    about: 'A neat white frame with a softer profile that works well for smaller prints, gifts, and bright interiors.',
    options: [
      { label: '4×6', sub: '$14.00', price: 14.00 },
      { label: '5×7', sub: '$18.00', price: 18.00 },
      { label: '8×10', sub: '$24.00', price: 24.00 }
    ],
    images: [
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_59_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_54_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_56_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_04_PM.png'
    ],
    tech: [
      ['Material', 'Painted wood composite'],
      ['Front', 'Clear protective glazing'],
      ['Hardware', 'Included'],
      ['Orientation', 'Portrait or landscape'],
      ['Finish', 'Matte white']
    ],
    shipping: [
      ['🚚', 'Ships within 3–5 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Corner-protected packaging included']
    ],
    related: ['classic-black-wood-frame', 'natural-walnut-frame', 'dark-espresso-frame', 'thin-rose-gold-frame']
  },
  'dark-espresso-frame': {
    type: 'frame',
    collectionView: 'framing',
    categoryLabel: 'Framing',
    collectionLabel: 'Shop Standard Frames',
    brand: 'Mcalister Studio',
    title: 'Dark Espresso Frame',
    rating: '4.8',
    reviews: '12 reviews',
    priceSub: 'Deep espresso tone with a gallery-ready edge',
    specs: ['16×20', 'Solid Wood', 'Glass Included', 'Ready to Hang'],
    optionLabel: 'Frame Size',
    qtyLabel: 'How Many Frames',
    aboutHeading: 'About This Frame',
    about: 'A darker, more substantial moulding for larger prints and artwork. It adds weight and contrast without feeling ornate.',
    options: [
      { label: '8×10', sub: '$34.00', price: 34.00 },
      { label: '11×14', sub: '$46.00', price: 46.00 },
      { label: '16×20', sub: '$58.00', price: 58.00 }
    ],
    images: [
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_01_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_58_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_54_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_04_PM.png'
    ],
    tech: [
      ['Material', 'Solid wood'],
      ['Front', 'Clear protective glazing'],
      ['Hardware', 'Included'],
      ['Orientation', 'Portrait or landscape'],
      ['Finish', 'Dark espresso']
    ],
    shipping: [
      ['🚚', 'Ships within 3–5 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Corner-protected packaging included']
    ],
    related: ['classic-black-wood-frame', 'natural-walnut-frame', 'antique-gold-gallery-frame', 'thin-rose-gold-frame']
  },
  'thin-rose-gold-frame': {
    type: 'frame',
    collectionView: 'framing',
    categoryLabel: 'Framing',
    collectionLabel: 'Shop Standard Frames',
    brand: 'Mcalister Studio',
    title: 'Thin Rose Gold Frame',
    rating: '4.5',
    reviews: '6 reviews',
    priceSub: 'Slim metallic profile with a softer warm tone',
    specs: ['5×7', 'Metal', 'Glass Included', 'Ready to Hang'],
    optionLabel: 'Frame Size',
    qtyLabel: 'How Many Frames',
    aboutHeading: 'About This Frame',
    about: 'A refined metallic frame with a subtle rose-gold finish that works especially well for smaller prints and gifts.',
    options: [
      { label: '5×7', sub: '$32.00', price: 32.00 },
      { label: '8×10', sub: '$42.00', price: 42.00 },
      { label: '11×14', sub: '$54.00', price: 54.00 }
    ],
    images: [
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_04_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_58_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_06_56_PM.png',
      'assets/McAlister-Photoworks-—-Shop-03-23-2026_07_01_PM.png'
    ],
    tech: [
      ['Material', 'Metal frame'],
      ['Front', 'Clear protective glazing'],
      ['Hardware', 'Included'],
      ['Orientation', 'Portrait or landscape'],
      ['Finish', 'Rose gold']
    ],
    shipping: [
      ['🚚', 'Ships within 3–5 business days'],
      ['🏪', 'Available for in-store pickup — Columbus, OH'],
      ['📦', 'Corner-protected packaging included']
    ],
    related: ['classic-black-wood-frame', 'natural-walnut-frame', 'antique-gold-gallery-frame', 'dark-espresso-frame']
  }
};

function formatMoney(value) {
  return `$${value.toFixed(2)}`;
}

function getActiveProductDetail() {
  return productDetailData[activeProductDetailKey];
}

function toggleAcc(id) {
  document.getElementById(id)?.classList.toggle('open');
}

function updateDetailAddButton() {
  const product = getActiveProductDetail();
  const button = document.getElementById('detailAddBtn');
  const qtyEl = document.getElementById('detailQty');
  const priceEl = document.getElementById('detailPriceText');
  if (!product || !button || !qtyEl || !priceEl) return;

  const option = product.options[detailOptionIndex];
  const total = option.price * detailQty;
  qtyEl.textContent = String(detailQty);
  priceEl.textContent = formatMoney(option.price);
  button.textContent = `Add to Cart — ${formatMoney(total)}`;
}

function swapDetailImage(index) {
  const product = getActiveProductDetail();
  if (!product) return;
  detailImageIndex = index;

  const mainImage = document.getElementById('detailMainImgEl');
  if (mainImage) {
    mainImage.src = product.images[index];
    mainImage.alt = product.title;
  }

  document.querySelectorAll('#detailThumbRow .thumb').forEach((thumb, thumbIndex) => {
    thumb.classList.toggle('active', thumbIndex === index);
  });
}

function selectDetailOption(index) {
  detailOptionIndex = index;
  const product = getActiveProductDetail();
  if (!product) return;

  document.querySelectorAll('#detailOptionTiles .tile').forEach((tile, tileIndex) => {
    tile.classList.toggle('active', tileIndex === index);
  });
  updateDetailAddButton();
}

function adjustDetailQty(delta) {
  detailQty = Math.max(1, detailQty + delta);
  updateDetailAddButton();
}

function addDetailItemToCart() {
  const product = getActiveProductDetail();
  if (!product) return;
  addToCart(product.title);
}

function renderRelatedProducts(product) {
  const relatedRow = document.getElementById('detailRelatedRow');
  const relatedSub = document.getElementById('detailRelatedSub');
  if (!relatedRow || !relatedSub) return;

  relatedSub.textContent = product.type === 'film'
    ? 'A few more rolls worth loading up on.'
    : 'A few more frame styles to round out the wall.';

  relatedRow.innerHTML = product.related.map((key) => {
    const item = productDetailData[key];
    if (!item) return '';
    return `
      <div class="card product-card scroll-card" data-related-key="${key}">
        <div class="img-placeholder" style="height:220px;">
          <img src="${item.images[0]}" alt="${item.title}">
        </div>
        <div class="product-card-body">
          <div>
            <div class="product-name">${item.title}</div>
            <div class="product-meta">${item.specs[0]} — ${item.type === 'film' ? item.brand : item.specs[1]}</div>
          </div>
          <div class="product-price-row">
            <span class="product-price">${formatMoney(item.options[0].price)}</span>
            <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); addToCart('${item.title.replace(/'/g, "\\'")}')">Add to Cart</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  relatedRow.querySelectorAll('[data-related-key]').forEach((card) => {
    card.addEventListener('click', () => openProductDetail(card.dataset.relatedKey));
  });
}

function renderProductDetail() {
  const product = getActiveProductDetail();
  if (!product) return;

  const categoryLink = document.getElementById('detailBreadcrumbCategory');
  const collectionLink = document.getElementById('detailBreadcrumbCollection');

  if (categoryLink) {
    categoryLink.textContent = product.categoryLabel;
    categoryLink.onclick = () => navigate(product.collectionView);
  }
  if (collectionLink) {
    collectionLink.textContent = product.collectionLabel;
    collectionLink.onclick = () => navigate(product.collectionView);
  }

  document.getElementById('detailBreadcrumbTitle').textContent = product.title;
  document.getElementById('detailBrand').textContent = product.brand;
  document.getElementById('detailTitle').textContent = product.title;
  document.getElementById('detailReviews').textContent = `${product.rating} · ${product.reviews}`;
  document.getElementById('detailPriceSub').textContent = product.priceSub;
  document.getElementById('detailOptionLabel').textContent = product.optionLabel;
  document.getElementById('detailQtyHeading').textContent = product.qtyLabel;
  document.getElementById('detailAboutHeading').textContent = product.aboutHeading;
  document.getElementById('detailAboutBody').textContent = product.about;

  document.getElementById('detailSpecChips').innerHTML = product.specs
    .map((spec) => `<span class="spec-chip">${spec}</span>`)
    .join('');

  document.getElementById('detailOptionTiles').innerHTML = product.options
    .map((option, index) => `
      <div class="tile ${index === detailOptionIndex ? 'active' : ''}" data-option-index="${index}">
        <span class="tile-main">${option.label}</span>
        <span class="tile-sub">${option.sub}</span>
        ${option.save ? `<span class="tile-save">${option.save}</span>` : ''}
      </div>
    `)
    .join('');

  document.querySelectorAll('#detailOptionTiles .tile').forEach((tile) => {
    tile.addEventListener('click', () => selectDetailOption(Number(tile.dataset.optionIndex)));
  });

  document.getElementById('detailThumbRow').innerHTML = product.images
    .map((image, index) => `
      <button class="thumb ${index === detailImageIndex ? 'active' : ''}" type="button" data-thumb-index="${index}">
        <img src="${image}" alt="${product.title} view ${index + 1}">
      </button>
    `)
    .join('');

  document.querySelectorAll('#detailThumbRow .thumb').forEach((thumb) => {
    thumb.addEventListener('click', () => swapDetailImage(Number(thumb.dataset.thumbIndex)));
  });

  document.getElementById('detailSpecsTable').innerHTML = product.tech
    .map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`)
    .join('');

  document.getElementById('detailShipRows').innerHTML = product.shipping
    .map(([icon, text]) => `<div class="ship-item"><span class="ship-icon">${icon}</span><span>${text}</span></div>`)
    .join('');

  swapDetailImage(detailImageIndex);
  updateDetailAddButton();
  renderRelatedProducts(product);
}

function openProductDetail(key) {
  if (!productDetailData[key]) return;
  activeProductDetailKey = key;
  detailQty = 1;
  detailOptionIndex = 0;
  detailImageIndex = 0;
  renderProductDetail();
  navigate('product-detail');
}

function renderDrawer({ label, title, price, hero, badges = [], desc, includes = [], note }) {
  const body = document.getElementById('drawerBody');
  const priceEl = document.getElementById('drawerPrice');
  const labelEl = document.getElementById('drawerLabel');
  if (!body || !priceEl) return;

  body.innerHTML = `
    ${hero}
    <div class="drawer-meta">${badges.join('')}</div>
    <div class="drawer-title">${title}</div>
    <div class="drawer-price">${price}</div>
    <div class="drawer-desc">${desc}</div>
    <div class="drawer-section-title">What's Included</div>
    <div class="drawer-list">
      ${includes.map(item => `<div class="drawer-list-item">${item}</div>`).join('')}
    </div>
    <div class="drawer-section-title">Condition Notes</div>
    <div style="font-size:14px;color:var(--text-muted);line-height:1.7;padding:14px 16px;background:var(--surface-3);border-radius:var(--radius-sm);">${note}</div>
  `;
  priceEl.textContent = price;
  if (labelEl) labelEl.textContent = label;

  document.getElementById('drawerOverlay')?.classList.add('open');
  document.getElementById('cameraDrawer')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function openCameraDrawer(id) {
  const camera = cameraData[id];
  if (!camera) return;

  activeDrawerItemName = camera.name;

  const conditionBadge = camera.condition === 'working'
    ? '<span class="condition-badge working">● Tested &amp; Working</span>'
    : '<span class="condition-badge asis">● As-Is</span>';

  renderDrawer({
    label: 'Camera Details',
    title: camera.name,
    price: camera.price,
    hero: `<div class="drawer-img-placeholder" style="background:${camera.bg};">📷</div>`,
    badges: [
      `<span class="type-badge">${camera.type}</span>`,
      conditionBadge
    ],
    desc: camera.desc,
    includes: camera.includes,
    note: camera.notes
  });
}

function closeDrawer() {
  document.getElementById('drawerOverlay')?.classList.remove('open');
  document.getElementById('cameraDrawer')?.classList.remove('open');
  document.body.style.overflow = '';
}

function handleFormSubmit(event) {
  const button = event?.currentTarget || document.activeElement;
  if (!(button instanceof HTMLElement)) return;

  button.textContent = '✓ Message Sent!';
  button.style.background = '#2a7a3b';
  window.setTimeout(() => {
    button.textContent = 'Send Message →';
    button.style.background = '';
  }, 3000);
}

function observeRevealElements() {
  const revealItems = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

  revealItems.forEach(item => observer.observe(item));
}

function setupProductCardInteractions() {
  document.querySelectorAll('.product-card[data-detail-key], .shop-card[data-detail-key]').forEach(card => {
    card.addEventListener('click', () => openProductDetail(card.dataset.detailKey));
  });

  document.querySelectorAll('.product-card .btn, .shop-card .shop-add-btn').forEach(button => {
    button.addEventListener('click', (event) => event.stopPropagation());
  });
}

function setupStatsObserver() {
  const stats = document.querySelector('.hero-stats');
  if (!stats) return;

  const animateCount = (element, target, suffix) => {
    const duration = 1800;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      element.textContent = value.toLocaleString() + suffix;
      if (progress < 1) window.requestAnimationFrame(step);
    };

    window.requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      document.querySelectorAll('[data-count]').forEach(element => {
        const target = Number.parseInt(element.dataset.count || '0', 10);
        const suffix = target === 99 ? '%' : '+';
        animateCount(element, target, suffix);
      });
      observer.disconnect();
    });
  }, { threshold: 0.5 });

  observer.observe(stats);
}

document.addEventListener('DOMContentLoaded', () => {
  applySavedTheme();
  observeRevealElements();
  setupStatsObserver();
  setupProductCardInteractions();
  renderProductDetail();
  navigate(getViewIdFromHash(), { updateHash: false, scrollBehavior: 'auto' });

  const hamburger = document.getElementById('hamburger');
  hamburger?.addEventListener('click', () => {
    document.getElementById('mobileNavOverlay')?.classList.toggle('open');
  });
});

window.addEventListener('scroll', updateNavChrome, { passive: true });

window.addEventListener('hashchange', () => {
  if (getViewIdFromHash() === 'product-detail') renderProductDetail();
  navigate(getViewIdFromHash(), { updateHash: false, scrollBehavior: 'auto' });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeDrawer();
    closeMobileNav();
  }
});
