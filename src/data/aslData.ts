import type { HandPose, LearningCategory, SignEntry } from '../types/signbridge';

const P = (
  thumb: number,
  index: number,
  middle: number,
  ring: number,
  pinky: number,
  extra: Partial<HandPose> = {}
): HandPose => ({
  thumb,
  index,
  middle,
  ring,
  pinky,
  spread: extra.spread ?? 0.25,
  wristTilt: extra.wristTilt ?? 0,
  motionCue: extra.motionCue ?? 'static',
  ...extra,
});

export const CATEGORY_META: Record<
  LearningCategory,
  { id: LearningCategory; titleEn: string; titleAr: string; descEn: string; descAr: string }
> = {
  alphabet: {
    id: 'alphabet',
    titleEn: 'ASL Alphabet A–Z',
    titleAr: 'أبجدية لغة الإشارة A–Z',
    descEn: 'Master every manual letter used for fingerspelling names and words.',
    descAr: 'أتقن جميع الحروف الهجائية لتهجئة الأسماء والكلمات.',
  },
  greetings: {
    id: 'greetings',
    titleEn: 'Greetings',
    titleAr: 'التحيات',
    descEn: 'Warm, natural ways to open and close everyday conversations.',
    descAr: 'طرق دافئة وطبيعية لبدء المحادثات اليومية وإنهائها.',
  },
  'common-words': {
    id: 'common-words',
    titleEn: 'Common Words',
    titleAr: 'كلمات شائعة',
    descEn: 'High-frequency vocabulary for home, campus, and daily life.',
    descAr: 'مفردات متكررة الاستخدام في المنزل والجامعة والحياة اليومية.',
  },
  conversations: {
    id: 'conversations',
    titleEn: 'Everyday Conversations',
    titleAr: 'محادثات يومية',
    descEn: 'Practical dialogue signs to connect smoothly with others.',
    descAr: 'إشارات عملية للحوار والتواصل السلس مع الآخرين.',
  },
  numbers: {
    id: 'numbers',
    titleEn: 'Numbers 0–9',
    titleAr: 'الأرقام 0–9',
    descEn: 'Clear one-handed number formations for time, prices, and phones.',
    descAr: 'تشكيلات واضحة للأرقام بيد واحدة للوقت والأسعار والأرقام.',
  },
  phrases: {
    id: 'phrases',
    titleEn: 'Basic Phrases',
    titleAr: 'عبارات أساسية',
    descEn: 'Complete polite expressions ready for real-world use.',
    descAr: 'تعبيرات مهذبة كاملة جاهزة للاستخدام الفعلي.',
  },
};

const ALPHABET_SIGNS: SignEntry[] = [
  { id: 'A', label: 'A', displayAr: 'A (أ)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Make a closed fist with your thumb resting flat along the outer side of your index finger.', explanationAr: 'كوّن قبضة مغلقة مع وضع الإبهام بشكل مسطح بجانب الإصبع السبابة.', exampleEn: 'Spell "ALL" — A · L · L', exampleAr: 'تهجئة "ALL" — A · L · L', pose: P(0.75, 0, 0, 0, 0, { spread: 0.1 }), keywords: ['a'] },
  { id: 'B', label: 'B', displayAr: 'B (ب)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Hold four fingers straight up tightly together while folding the thumb across the palm.', explanationAr: 'ارفع الأصابع الأربعة مستقيمة ومضمومة معاً مع ثني الإبهام عبر راحة اليد.', exampleEn: 'Spell "BOOK" — B · O · O · K', exampleAr: 'تهجئة "BOOK" — B · O · O · K', pose: P(0.1, 1, 1, 1, 1, { spread: 0.04, thumbTuck: true }), keywords: ['b'] },
  { id: 'C', label: 'C', displayAr: 'C (س/ك)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Curve all four fingers and thumb into a crisp half-moon "C" shape facing sideways.', explanationAr: 'اثنِ الأصابع الأربعة والإبهام معاً لتشكيل حرف C منحني وواضح.', exampleEn: 'Spell "CAT" — C · A · T', exampleAr: 'تهجئة "CAT" — C · A · T', pose: P(0.65, 0.55, 0.55, 0.55, 0.55, { spread: 0.15, wristTilt: -10 }), keywords: ['c'] },
  { id: 'D', label: 'D', displayAr: 'D (د)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Raise only the index finger straight up while the other fingertips touch the thumb tip in a circle.', explanationAr: 'ارفع السبابة فقط بشكل مستقيم بينما تلامس بقية الأصابع طرف الإبهام.', exampleEn: 'Spell "DAY" — D · A · Y', exampleAr: 'تهجئة "DAY" — D · A · Y', pose: P(0.45, 1, 0.25, 0.2, 0.18, { pinch: false }), keywords: ['d'] },
  { id: 'E', label: 'E', displayAr: 'E (إي)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Curl all four fingertips down snugly against the tucked thumb across the lower palm.', explanationAr: 'اثنِ أطراف الأصابع الأربعة نحو الإبهام المطوي في أسفل راحة اليد.', exampleEn: 'Spell "EYE" — E · Y · E', exampleAr: 'تهجئة "EYE" — E · Y · E', pose: P(0.15, 0.22, 0.22, 0.22, 0.22, { thumbTuck: true, spread: 0.08 }), keywords: ['e'] },
  { id: 'F', label: 'F', displayAr: 'F (ف)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Touch your thumb and index fingertip together in a ring; keep the remaining three fingers extended.', explanationAr: 'لامس طرف الإبهام بالسبابة لتكوين حلقة، واترك الأصابع الثلاثة الأخرى ممدودة.', exampleEn: 'Spell "FINE" — F · I · N · E', exampleAr: 'تهجئة "FINE" — F · I · N · E', pose: P(0.55, 0.45, 1, 1, 1, { pinch: true, spread: 0.42 }), keywords: ['f'] },
  { id: 'G', label: 'G', displayAr: 'G (ج)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Point the index finger horizontally with the thumb extended parallel below it, leaving a clear gap.', explanationAr: 'أشِر بالسبابة أفقياً مع مدّ الإبهام موازياً أسفلها وترك مسافة واضحة بينهما.', exampleEn: 'Spell "GOOD" — G · O · O · D', exampleAr: 'تهجئة "GOOD" — G · O · O · D', pose: P(0.85, 0.95, 0, 0, 0, { wristTilt: -30, spread: 0.18 }), keywords: ['g'] },
  { id: 'H', label: 'H', displayAr: 'H (هـ)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Extend both index and middle fingers horizontally together; tuck ring, pinky, and thumb.', explanationAr: 'مدّ السبابة والوسطى معاً أفقياً واثنِ الخنصر والبنصر والإبهام.', exampleEn: 'Spell "HOME" — H · O · M · E', exampleAr: 'تهجئة "HOME" — H · O · M · E', pose: P(0.2, 0.98, 0.98, 0, 0, { wristTilt: -32, spread: 0.05 }), keywords: ['h'] },
  { id: 'I', label: 'I', displayAr: 'I (آي)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Raise only the pinky finger straight up while keeping the rest of the hand in a closed fist.', explanationAr: 'ارفع إصبع الخنصر فقط بشكل مستقيم بينما تبقى بقية الأصابع مغلقة.', exampleEn: 'Spell "IDEA" — I · D · E · A', exampleAr: 'تهجئة "IDEA" — I · D · E · A', pose: P(0.18, 0, 0, 0, 1, { thumbTuck: true }), keywords: ['i'] },
  { id: 'J', label: 'J', displayAr: 'J (جيه)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Start in the "I" handshape and scoop your pinky downward in a graceful "J" curve.', explanationAr: 'ابدأ بشكل الحرف I ثم ارسم بالخنصر منحنى الحرف J للأسفل.', exampleEn: 'Spell "JOY" — J · O · Y', exampleAr: 'تهجئة "JOY" — J · O · Y', pose: P(0.18, 0, 0, 0, 1, { thumbTuck: true, wristTilt: 14, motionCue: 'arc' }), keywords: ['j'] },
  { id: 'K', label: 'K', displayAr: 'K (ك)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Extend index and middle fingers in a V while placing the thumb between them.', explanationAr: 'افتح السبابة والوسطى على شكل V مع وضع الإبهام بينهما.', exampleEn: 'Spell "KEY" — K · E · Y', exampleAr: 'تهجئة "KEY" — K · E · Y', pose: P(0.68, 1, 0.92, 0, 0, { spread: 0.45 }), keywords: ['k'] },
  { id: 'L', label: 'L', displayAr: 'L (ل)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Extend index straight up and thumb straight sideways to form a sharp right angle.', explanationAr: 'ارفع السبابة للأعلى ومدّ الإبهام جانبياً لتشكيل زاوية قائمة واضحة.', exampleEn: 'Spell "LOVE" — L · O · V · E', exampleAr: 'تهجئة "LOVE" — L · O · V · E', pose: P(1, 1, 0, 0, 0, { spread: 0.65 }), keywords: ['l'] },
  { id: 'M', label: 'M', displayAr: 'M (م)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Tuck your thumb beneath the folded index, middle, and ring fingers.', explanationAr: 'أدخل الإبهام أسفل الأصابع الثلاثة المثنية (السبابة والوسطى والبنصر).', exampleEn: 'Spell "MAP" — M · A · P', exampleAr: 'تهجئة "MAP" — M · A · P', pose: P(0.08, 0.14, 0.14, 0.14, 0, { thumbTuck: true, spread: 0.08 }), keywords: ['m'] },
  { id: 'N', label: 'N', displayAr: 'N (ن)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Tuck your thumb neatly underneath the folded index and middle fingers.', explanationAr: 'أدخل الإبهام أسفل إصبعي السبابة والوسطى المثنيين.', exampleEn: 'Spell "NAME" — N · A · M · E', exampleAr: 'تهجئة "NAME" — N · A · M · E', pose: P(0.1, 0.16, 0.16, 0, 0, { thumbTuck: true, spread: 0.06 }), keywords: ['n'] },
  { id: 'O', label: 'O', displayAr: 'O (أو)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Curve all four fingertips forward to meet the tip of the thumb, forming an even oval.', explanationAr: 'اجعل أطراف الأصابع الأربعة تلتقي بطرف الإبهام لتكوين دائرة متناسقة.', exampleEn: 'Spell "OPEN" — O · P · E · N', exampleAr: 'تهجئة "OPEN" — O · P · E · N', pose: P(0.5, 0.45, 0.45, 0.42, 0.4, { pinch: true, spread: 0.12 }), keywords: ['o'] },
  { id: 'P', label: 'P', displayAr: 'P (ب ثقيلة)', category: 'alphabet', difficulty: 'advanced', explanationEn: 'Form a "K" handshape and tilt the wrist downward so the index finger points lower.', explanationAr: 'شكّل الحرف K ثم أمِل المعصم للأسفل بحيث تتجه السبابة للأسفل.', exampleEn: 'Spell "PLAY" — P · L · A · Y', exampleAr: 'تهجئة "PLAY" — P · L · A · Y', pose: P(0.65, 0.95, 0.85, 0, 0, { wristTilt: 28, spread: 0.35 }), keywords: ['p'] },
  { id: 'Q', label: 'Q', displayAr: 'Q (كيو)', category: 'alphabet', difficulty: 'advanced', explanationEn: 'Like "G" rotated downward so thumb and index point straight toward the floor.', explanationAr: 'مثل الحرف G لكن باتجاه الأسفل نحو الأرض.', exampleEn: 'Spell "QUIZ" — Q · U · I · Z', exampleAr: 'تهجئة "QUIZ" — Q · U · I · Z', pose: P(0.82, 0.95, 0, 0, 0, { wristTilt: 32, spread: 0.2 }), keywords: ['q'] },
  { id: 'R', label: 'R', displayAr: 'R (ر)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Extend index and middle fingers upright and cross the middle finger over the index.', explanationAr: 'ارفع السبابة والوسطى مع وضع الإصبع الوسطى متقاطعاً خلف/فوق السبابة.', exampleEn: 'Spell "READ" — R · E · A · D', exampleAr: 'تهجئة "READ" — R · E · A · D', pose: P(0.18, 1, 1, 0, 0, { crossIndexMiddle: true, spread: 0.02, thumbTuck: true }), keywords: ['r'] },
  { id: 'S', label: 'S', displayAr: 'S (س)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Close all four fingers tightly into a fist and wrap the thumb across the front of the fingers.', explanationAr: 'أغلق الأصابع الأربعة في قبضة محكمة وضع الإبهام فوق واجهة الأصابع.', exampleEn: 'Spell "SIGN" — S · I · G · N', exampleAr: 'تهجئة "SIGN" — S · I · G · N', pose: P(0.15, 0, 0, 0, 0, { thumbTuck: true, spread: 0.04 }), keywords: ['s'] },
  { id: 'T', label: 'T', displayAr: 'T (ت)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Make a fist with your thumb peeking upward between the index and middle fingers.', explanationAr: 'كوّن قبضة مع إظهار طرف الإبهام بين السبابة والوسطى.', exampleEn: 'Spell "TEAM" — T · E · A · M', exampleAr: 'تهجئة "TEAM" — T · E · A · M', pose: P(0.45, 0.1, 0, 0, 0, { thumbTuck: true, spread: 0.05 }), keywords: ['t'] },
  { id: 'U', label: 'U', displayAr: 'U (يو)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Raise the index and middle fingers straight up pressed tightly together.', explanationAr: 'ارفع السبابة والوسطى مستقيمتين ومضموماً بعضهما إلى بعض.', exampleEn: 'Spell "UNIT" — U · N · I · T', exampleAr: 'تهجئة "UNIT" — U · N · I · T', pose: P(0.15, 1, 1, 0, 0, { spread: 0.03, thumbTuck: true }), keywords: ['u'] },
  { id: 'V', label: 'V', displayAr: 'V (ڤ)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Raise index and middle fingers separated in a clear "V" shape while curling the rest.', explanationAr: 'ارفع السبابة والوسطى متباعدتين على شكل حرف V واضح.', exampleEn: 'Spell "VOICE" — V · O · I · C · E', exampleAr: 'تهجئة "VOICE" — V · O · I · C · E', pose: P(0.18, 1, 1, 0, 0, { spread: 0.65, thumbTuck: true }), keywords: ['v'] },
  { id: 'W', label: 'W', displayAr: 'W (و)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Extend index, middle, and ring fingers upward spread apart; thumb holds pinky down.', explanationAr: 'ارفع السبابة والوسطى والبنصر متفرقة مع تثبيت الخنصر بالإبهام.', exampleEn: 'Spell "WAVE" — W · A · V · E', exampleAr: 'تهجئة "WAVE" — W · A · V · E', pose: P(0.2, 1, 1, 1, 0, { spread: 0.58, thumbTuck: true }), keywords: ['w'] },
  { id: 'X', label: 'X', displayAr: 'X (إكس)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Close the fist and raise the index finger slightly hooked at the middle joint.', explanationAr: 'أغلق القبضة وارفع السبابة مثنية قليلاً من المفصل الأوسط كالخطاف.', exampleEn: 'Spell "XRAY" — X · R · A · Y', exampleAr: 'تهجئة "XRAY" — X · R · A · Y', pose: P(0.2, 0.58, 0, 0, 0, { thumbTuck: true }), keywords: ['x'] },
  { id: 'Y', label: 'Y', displayAr: 'Y (واي)', category: 'alphabet', difficulty: 'beginner', explanationEn: 'Extend thumb and pinky outward generously while keeping the middle three fingers curled.', explanationAr: 'مدّ الإبهام والخنصر للخارج بوضوح مع ثني الأصابع الثلاثة الوسطى.', exampleEn: 'Spell "YES" — Y · E · S', exampleAr: 'تهجئة "YES" — Y · E · S', pose: P(1, 0, 0, 0, 1, { spread: 0.72 }), keywords: ['y'] },
  { id: 'Z', label: 'Z', displayAr: 'Z (ز)', category: 'alphabet', difficulty: 'intermediate', explanationEn: 'Point your index finger forward and trace a crisp "Z" path through the air.', explanationAr: 'ارفع السبابة وارسم بها شكل الحرف Z في الهواء بوضوح.', exampleEn: 'Spell "ZERO" — Z · E · R · O', exampleAr: 'تهجئة "ZERO" — Z · E · R · O', pose: P(0.18, 1, 0, 0, 0, { thumbTuck: true, motionCue: 'arc' }), keywords: ['z'] },
];

const NUMBER_SIGNS: SignEntry[] = [
  { id: 'NUM_0', label: '0', displayAr: '٠ (صفر)', category: 'numbers', difficulty: 'beginner', explanationEn: 'Curve all fingertips to meet the thumb forming an even circle.', explanationAr: 'قرّب أطراف الأصابع من الإبهام لتكوين دائرة متناسقة.', exampleEn: 'Count from 0 to 5.', exampleAr: 'العد من 0 إلى 5.', pose: P(0.5, 0.45, 0.45, 0.42, 0.4, { pinch: true, spread: 0.1 }), keywords: ['0', 'zero'] },
  { id: 'NUM_1', label: '1', displayAr: '١ (واحد)', category: 'numbers', difficulty: 'beginner', explanationEn: 'Raise only the index finger upright, palm facing slightly outward.', explanationAr: 'ارفع السبابة فقط للأعلى مع توجيه راحة اليد للأمام قليلاً.', exampleEn: 'Room 1 · First turn', exampleAr: 'غرفة 1 · الدور الأول', pose: P(0.2, 1, 0, 0, 0, { thumbTuck: true }), keywords: ['1', 'one'] },
  { id: 'NUM_2', label: '2', displayAr: '٢ (اثنان)', category: 'numbers', difficulty: 'beginner', explanationEn: 'Raise index and middle fingers separated clearly in a V shape.', explanationAr: 'ارفع السبابة والوسطى متباعدتين على شكل V.', exampleEn: '2 minutes away', exampleAr: 'بعد دقيقتين', pose: P(0.2, 1, 1, 0, 0, { spread: 0.62, thumbTuck: true }), keywords: ['2', 'two'] },
  { id: 'NUM_3', label: '3', displayAr: '٣ (ثلاثة)', category: 'numbers', difficulty: 'beginner', explanationEn: 'In ASL, extend the thumb, index, and middle fingers together.', explanationAr: 'في لغة الإشارة الأمريكية، مدّ الإبهام والسبابة والوسطى معاً.', exampleEn: '3 lessons remaining', exampleAr: 'تبقى 3 دروس', pose: P(1, 1, 1, 0, 0, { spread: 0.62 }), keywords: ['3', 'three'] },
  { id: 'NUM_4', label: '4', displayAr: '٤ (أربعة)', category: 'numbers', difficulty: 'beginner', explanationEn: 'Extend all four fingers apart with the thumb folded across the palm.', explanationAr: 'مدّ الأصابع الأربعة متباعدة مع ثني الإبهام داخل راحة اليد.', exampleEn: 'Meet at 4 PM', exampleAr: 'اللقاء الساعة 4 مساءً', pose: P(0.1, 1, 1, 1, 1, { spread: 0.55, thumbTuck: true }), keywords: ['4', 'four'] },
  { id: 'NUM_5', label: '5', displayAr: '٥ (خمسة)', category: 'numbers', difficulty: 'beginner', explanationEn: 'Spread all five fingers wide open comfortably.', explanationAr: 'افتح جميع الأصابع الخمسة بشكل مريح ومتباعد.', exampleEn: '5 out of 5 score', exampleAr: 'نتيجة 5 من 5', pose: P(1, 1, 1, 1, 1, { spread: 0.72 }), keywords: ['5', 'five'] },
];

const GREETING_SIGNS: SignEntry[] = [
  { id: 'HELLO', label: 'Hello', displayAr: 'مرحباً', category: 'greetings', difficulty: 'beginner', explanationEn: 'Place your open flat hand near your temple like a friendly salute and sweep outward.', explanationAr: 'ضع يدك المفتوحة قرب الجبهة كتحية ودية ثم حركها للخارج.', exampleEn: 'Hello, nice to meet you!', exampleAr: 'مرحباً، سررت بلقائك!', pose: P(0.85, 1, 1, 1, 1, { spread: 0.14, wristTilt: 14, motionCue: 'wave' }), keywords: ['hello', 'hi', 'hey', 'welcome'] },
  { id: 'GOOD_MORNING', label: 'Good Morning', displayAr: 'صباح الخير', category: 'greetings', difficulty: 'beginner', explanationEn: 'Sign "good" from the chin forward, then rise your flat palm upward like the sunrise.', explanationAr: 'ابدأ بإشارة "جيد" من الذقن للأمام، ثم ارفع يدك المسطحة للأعلى كشروق الشمس.', exampleEn: 'Good morning, how are you?', exampleAr: 'صباح الخير، كيف حالك؟', pose: P(0.9, 1, 1, 1, 1, { spread: 0.25, twoHandHint: true, motionCue: 'forward' }), keywords: ['good morning', 'morning'] },
  { id: 'THANK_YOU', label: 'Thank You', displayAr: 'شكراً لك', category: 'greetings', difficulty: 'beginner', explanationEn: 'Touch fingertips of a flat open hand to your chin and move smoothly forward toward the person.', explanationAr: 'المس ذقنك بأطراف يدك المفتوحة ثم حركها للأمام بلطف نحو الشخص.', exampleEn: 'Thank you for your help.', exampleAr: 'شكراً لك على مساعدتك.', pose: P(0.82, 1, 1, 1, 1, { spread: 0.08, motionCue: 'forward' }), keywords: ['thank you', 'thanks', 'thank'] },
  { id: 'GOODBYE', label: 'Goodbye', displayAr: 'مع السلامة', category: 'greetings', difficulty: 'beginner', explanationEn: 'Raise an open palm and gently fold the four fingers down twice in a wave.', explanationAr: 'ارفع راحة يدك المفتوحة ولوّح بثني الأصابع الأربعة مرتين.', exampleEn: 'Goodbye, see you tomorrow!', exampleAr: 'مع السلامة، أراك غداً!', pose: P(0.9, 0.85, 0.85, 0.85, 0.85, { spread: 0.48, motionCue: 'wave' }), keywords: ['goodbye', 'bye', 'see you'] },
  { id: 'PLEASE', label: 'Please', displayAr: 'من فضلك', category: 'greetings', difficulty: 'beginner', explanationEn: 'Place your open palm flat over your chest and move it in a gentle clockwise circle.', explanationAr: 'ضع راحة يدك المفتوحة على صدرك وحرّكها بحركة دائرية لطيفة.', exampleEn: 'Please speak slowly.', exampleAr: 'من فضلك تحدث ببطء.', pose: P(0.8, 1, 1, 1, 1, { spread: 0.06, motionCue: 'circle' }), keywords: ['please'] },
  { id: 'SORRY', label: 'Sorry', displayAr: 'آسف', category: 'greetings', difficulty: 'intermediate', explanationEn: 'Make an "A" fist and gently circle it over your chest with a sincere facial expression.', explanationAr: 'كوّن قبضة A وحرّكها دائرياً بلطف على الصدر مع تعبير وجه صادق.', exampleEn: 'Sorry, I missed that sign.', exampleAr: 'آسف، لم ألاحظ تلك الإشارة.', pose: P(0.75, 0, 0, 0, 0, { spread: 0.08, motionCue: 'circle' }), keywords: ['sorry', 'apologize', 'excuse'] },
];

const COMMON_WORD_SIGNS: SignEntry[] = [
  { id: 'YES', label: 'Yes', displayAr: 'نعم', category: 'common-words', difficulty: 'beginner', explanationEn: 'Form an "S" fist and nod it gently up and down at the wrist like a head nodding.', explanationAr: 'كوّن قبضة S وحركها للأعلى والأسفل من المعصم كإيماءة الرأس.', exampleEn: 'Yes, I understand.', exampleAr: 'نعم، أنا أفهم.', pose: P(0.18, 0, 0, 0, 0, { thumbTuck: true, motionCue: 'tap' }), keywords: ['yes', 'yeah', 'yep', 'correct'] },
  { id: 'NO', label: 'No', displayAr: 'لا', category: 'common-words', difficulty: 'beginner', explanationEn: 'Tap the index and middle fingertips together against the thumb tip twice.', explanationAr: 'قرّب طرفي السبابة والوسطى من طرف الإبهام مرتين.', exampleEn: 'No problem at all.', exampleAr: 'لا توجد مشكلة إطلاقاً.', pose: P(0.65, 0.72, 0.72, 0, 0, { pinch: true, motionCue: 'tap' }), keywords: ['no', 'nope', 'not'] },
  { id: 'HELP', label: 'Help', displayAr: 'مساعدة', category: 'common-words', difficulty: 'intermediate', explanationEn: 'Place a thumbs-up "A" fist resting on the opposite open palm and lift both upward together.', explanationAr: 'ضع قبضة الإبهام المرفوع على راحة اليد الأخرى المفتوحة وارفعهما معاً.', exampleEn: 'Can you help me learn?', exampleAr: 'هل يمكنك مساعدتي في التعلم؟', pose: P(1, 0, 0, 0, 0, { twoHandHint: true, motionCue: 'forward' }), keywords: ['help', 'assist', 'support'] },
  { id: 'WATER', label: 'Water', displayAr: 'ماء', category: 'common-words', difficulty: 'beginner', explanationEn: 'Shape your hand into a "W" and gently tap your index finger against your chin twice.', explanationAr: 'شكّل يدك على هيئة حرف W والمس ذقنك بالسبابة مرتين.', exampleEn: 'I would like some water.', exampleAr: 'أود بعض الماء من فضلك.', pose: P(0.2, 1, 1, 1, 0, { spread: 0.55, thumbTuck: true, motionCue: 'tap' }), keywords: ['water', 'drink'] },
  { id: 'LEARN', label: 'Learn', displayAr: 'تعلّم', category: 'common-words', difficulty: 'intermediate', explanationEn: 'Pick knowledge up from your flat palm with your fingertips and lift it toward your forehead.', explanationAr: 'التقط المعرفة بأطراف أصابعك من راحة اليد الأخرى وارفعها نحو الجبهة.', exampleEn: 'I love to learn ASL.', exampleAr: 'أحب تعلّم لغة الإشارة الأمريكية.', pose: P(0.65, 0.5, 0.5, 0.5, 0.5, { twoHandHint: true, motionCue: 'forward' }), keywords: ['learn', 'study', 'practice', 'education'] },
  { id: 'LOVE', label: 'I Love You', displayAr: 'أحبك', category: 'common-words', difficulty: 'beginner', explanationEn: 'Combine I, L, and Y: extend thumb, index, and pinky while folding middle and ring fingers.', explanationAr: 'اجمع بين I و L و Y: مدّ الإبهام والسبابة والخنصر واثنِ الوسطى والبنصر.', exampleEn: 'I love you — the iconic ILY sign.', exampleAr: 'أحبك — إشارة ILY الشهيرة.', pose: P(1, 1, 0, 0, 1, { spread: 0.65 }), keywords: ['love', 'ily', 'i love you'] },
];

const CONVERSATION_SIGNS: SignEntry[] = [
  { id: 'HOW_ARE_YOU', label: 'How are you?', displayAr: 'كيف حالك؟', category: 'conversations', difficulty: 'intermediate', explanationEn: 'Cup both hands together knuckles-in and roll them forward open, then point gently toward the listener.', explanationAr: 'قرّب اليدين مقوستين ثم افتحهما للأمام وأشِر بلطف إلى المخاطب.', exampleEn: 'Hello! How are you today?', exampleAr: 'مرحباً! كيف حالك اليوم؟', pose: P(0.75, 0.65, 0.65, 0.65, 0.65, { twoHandHint: true, motionCue: 'arc' }), keywords: ['how are you', 'how'] },
  { id: 'MY_NAME', label: 'My name is', displayAr: 'اسمي هو', category: 'conversations', difficulty: 'intermediate', explanationEn: 'Extend index and middle fingers on both hands ("H" shape) and tap them gently in a cross.', explanationAr: 'مدّ السبابة والوسطى في كلتا اليدين (شكل H) واضربهما معاً بلطف بشكل متقاطع.', exampleEn: 'My name is Sara — then fingerspell.', exampleAr: 'اسمي سارة — ثم تهجئة الاسم.', pose: P(0.2, 1, 1, 0, 0, { twoHandHint: true, spread: 0.04, wristTilt: -22, motionCue: 'tap' }), keywords: ['name', 'my name'] },
  { id: 'UNDERSTAND', label: 'Understand', displayAr: 'أفهم', category: 'conversations', difficulty: 'intermediate', explanationEn: 'Hold a closed fist near your temple and flick your index finger straight up like a lightbulb.', explanationAr: 'ضع قبضة مغلقة قرب الجبهة ثم ارفع السبابة بسرعة للأعلى كفكرة مضيئة.', exampleEn: 'Yes, I understand the lesson.', exampleAr: 'نعم، فهمت الدرس جيداً.', pose: P(0.2, 1, 0, 0, 0, { thumbTuck: true, motionCue: 'tap' }), keywords: ['understand', 'got it', 'know'] },
  { id: 'FRIEND', label: 'Friend', displayAr: 'صديق', category: 'conversations', difficulty: 'intermediate', explanationEn: 'Hook both index fingers together like a friendly link, flip wrists, and hook once more.', explanationAr: 'شبّك إصبعي السبابة معاً كرابطة صداقة ثم اعكسهما وشبّكهما مجدداً.', exampleEn: 'You are a good friend.', exampleAr: 'أنت صديق رائع.', pose: P(0.25, 0.62, 0, 0, 0, { twoHandHint: true, motionCue: 'tap' }), keywords: ['friend', 'friends'] },
];

const PHRASE_SIGNS: SignEntry[] = [
  { id: 'NICE_TO_MEET_YOU', label: 'Nice to meet you', displayAr: 'تشرفت بلقائك', category: 'phrases', difficulty: 'advanced', explanationEn: 'Slide your flat hand over the other ("nice"), then bring two upright index fingers together ("meet").', explanationAr: 'مرّر يدك المسطحة فوق الأخرى، ثم قرّب إصبعي السبابة المرفوعين معاً.', exampleEn: 'Hello, nice to meet you!', exampleAr: 'مرحباً، تشرفت بلقائك!', pose: P(0.25, 1, 0, 0, 0, { twoHandHint: true, motionCue: 'forward' }), keywords: ['nice to meet you', 'meet'] },
  { id: 'SLOW_DOWN', label: 'Please sign slowly', displayAr: 'أشِر ببطء من فضلك', category: 'phrases', difficulty: 'advanced', explanationEn: 'Drag your dominant open palm slowly up the back of your opposite hand.', explanationAr: 'مرّر راحة يدك المفتوحة ببطء على ظهر اليد الأخرى للأعلى.', exampleEn: 'Could you please sign slowly?', exampleAr: 'هل يمكنك الإشارة ببطء من فضلك؟', pose: P(0.85, 1, 1, 1, 1, { twoHandHint: true, spread: 0.14, motionCue: 'forward' }), keywords: ['slow', 'slowly', 'repeat'] },
  { id: 'THANK_HELP', label: 'Thank you for helping', displayAr: 'شكراً لمساعدتك', category: 'phrases', difficulty: 'advanced', explanationEn: 'Pair the forward chin sweep of "thank you" with the lifted fist-on-palm sign for "help".', explanationAr: 'ادمج إشارة "شكراً" من الذقن للأمام مع إشارة "مساعدة" برفع اليدين معاً.', exampleEn: 'Thank you for helping me practice.', exampleAr: 'شكراً لمساعدتي في التدريب.', pose: P(1, 0.9, 0.9, 0.9, 0.9, { twoHandHint: true, motionCue: 'forward' }), keywords: ['thank you for helping', 'grateful'] },
  { id: 'GOOD_QUESTION', label: 'Good question', displayAr: 'سؤال جيد', category: 'phrases', difficulty: 'intermediate', explanationEn: 'Extend the index finger and curve it swiftly into a subtle hook representing a question mark.', explanationAr: 'مدّ السبابة واثنِها بسرعة على شكل علامة استفهام واضحة.', exampleEn: 'That is a very good question.', exampleAr: 'هذا سؤال جيد جداً.', pose: P(0.2, 0.65, 0, 0, 0, { motionCue: 'arc' }), keywords: ['question', 'ask'] },
];

export const ALL_SIGNS: SignEntry[] = [
  ...ALPHABET_SIGNS,
  ...GREETING_SIGNS,
  ...COMMON_WORD_SIGNS,
  ...CONVERSATION_SIGNS,
  ...NUMBER_SIGNS,
  ...PHRASE_SIGNS,
];

export const ALPHABET_ONLY = ALPHABET_SIGNS;

export function findSignById(id: string): SignEntry | undefined {
  return ALL_SIGNS.find((s) => s.id.toLowerCase() === id.toLowerCase());
}

/**
 * Converts spoken or typed text into a meaningful ASL sign sequence:
 * matches known phrases/words first, then gracefully falls back to
 * fingerspelling letters A–Z so no speech input gets random animations.
 */
export function textToSignSequence(input: string): SignEntry[] {
  const raw = input.trim().toLowerCase();
  if (!raw) return [];

  // Map common Arabic spoken/typed phrases directly to corresponding ASL signs
  const arMap: Array<[RegExp, string]> = [
    [/صباح الخير/g, 'good morning'],
    [/كيف حالك/g, 'how are you'],
    [/تشرفت بلقائك/g, 'nice to meet you'],
    [/شكراً لك|شكرا لك|شكراً|شكرا|مشكور/g, 'thank you'],
    [/مع السلامة|وداعاً|وداعا|باي/g, 'goodbye'],
    [/من فضلك|لو سمحت/g, 'please'],
    [/مرحباً|مرحبا|أهلاً|اهلا|السلام عليكم|هلا/g, 'hello'],
    [/آسف|اسف|اعذرني/g, 'sorry'],
    [/نعم|ايه|أيوه|صحيح/g, 'yes'],
    [/لا|مب|مش/g, 'no'],
    [/مساعدة|ساعدني/g, 'help'],
    [/ماء|ماي|مويه/g, 'water'],
    [/أحبك|احبك/g, 'love'],
    [/تعلّم|تعلم|أتعلم/g, 'learn'],
    [/صديق/g, 'friend'],
    [/أفهم|افهم|فهمت/g, 'understand'],
    [/اسمي/g, 'my name'],
    [/ببطء/g, 'slowly'],
    [/سؤال/g, 'question'],
  ];

  let normalized = raw;
  for (const [pattern, replacement] of arMap) {
    normalized = normalized.replace(pattern, ` ${replacement} `);
  }

  const cleaned = normalized.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const phraseMatches = [...ALL_SIGNS]
    .filter((s) => s.category !== 'alphabet' && s.category !== 'numbers')
    .sort((a, b) => Math.max(...b.keywords.map((k) => k.length)) - Math.max(...a.keywords.map((k) => k.length)));

  const results: SignEntry[] = [];
  let remaining = cleaned;

  while (remaining.length > 0) {
    remaining = remaining.trimStart();
    if (!remaining) break;

    let matched: SignEntry | null = null;
    let matchedLen = 0;

    for (const sign of phraseMatches) {
      for (const kw of sign.keywords) {
        if (
          remaining === kw ||
          remaining.startsWith(kw + ' ')
        ) {
          if (kw.length > matchedLen) {
            matched = sign;
            matchedLen = kw.length;
          }
        }
      }
    }

    if (matched) {
      results.push(matched);
      remaining = remaining.slice(matchedLen);
      continue;
    }

    // Take next word and fingerspell letter by letter
    const spaceIdx = remaining.indexOf(' ');
    const word = spaceIdx === -1 ? remaining : remaining.slice(0, spaceIdx);
    remaining = spaceIdx === -1 ? '' : remaining.slice(spaceIdx + 1);

    for (const ch of word.toUpperCase()) {
      const letterSign =
        ALPHABET_SIGNS.find((s) => s.id === ch) ||
        NUMBER_SIGNS.find((s) => s.label === ch);
      if (letterSign) results.push(letterSign);
    }
  }

  return results.slice(0, 18);
}

export const QUICK_VOICE_PHRASES = [
  { textEn: 'Hello, thank you for helping', textAr: 'Hello, thank you for helping' },
  { textEn: 'Good morning, how are you?', textAr: 'Good morning, how are you?' },
  { textEn: 'Please sign slowly', textAr: 'Please sign slowly' },
  { textEn: 'Nice to meet you friend', textAr: 'Nice to meet you friend' },
  { textEn: 'I love to learn', textAr: 'I love to learn' },
  { textEn: 'Yes I understand', textAr: 'Yes I understand' },
];
