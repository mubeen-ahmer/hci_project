// talkboard/src/lib/emergency.js
// Fixed emergency phrases. They are spoken immediately and never need the internet.
export const EMERGENCY = [
  { key: 'pain', icon: 'bolt', labelEn: 'Pain', labelUr: 'درد', phraseEn: 'I am in pain.', phraseUr: 'مجھے درد ہے۔' },
  { key: 'emergency', icon: 'alert', labelEn: 'Emergency', labelUr: 'ایمرجنسی', phraseEn: 'This is an emergency. Please come now.', phraseUr: 'ایمرجنسی ہے۔ براہ کرم فوراً آئیں۔' },
  { key: 'toilet', icon: 'toilet', labelEn: 'Toilet', labelUr: 'بیت الخلا', phraseEn: 'I need the toilet.', phraseUr: 'مجھے بیت الخلا جانا ہے۔' },
  { key: 'water', icon: 'drop', labelEn: 'Water', labelUr: 'پانی', phraseEn: 'I need water.', phraseUr: 'مجھے پانی چاہیے۔' },
  { key: 'sick', icon: 'sick', labelEn: 'Feel sick', labelUr: 'طبیعت خراب', phraseEn: 'I feel sick.', phraseUr: 'میری طبیعت خراب ہے۔' },
  { key: 'breathing', icon: 'wind', labelEn: 'Breathing', labelUr: 'سانس', phraseEn: 'I cannot breathe well.', phraseUr: 'مجھے سانس لینے میں مشکل ہے۔' },
  { key: 'hot', icon: 'thermo', labelEn: 'Too hot', labelUr: 'بہت گرمی', phraseEn: 'I am too hot.', phraseUr: 'مجھے بہت گرمی لگ رہی ہے۔' },
  { key: 'cold', icon: 'snow', labelEn: 'Too cold', labelUr: 'بہت سردی', phraseEn: 'I am too cold.', phraseUr: 'مجھے بہت سردی لگ رہی ہے۔' },
  { key: 'reposition', icon: 'rotate', labelEn: 'Reposition', labelUr: 'پوزیشن بدلیں', phraseEn: 'Please help me change position.', phraseUr: 'براہ کرم میری پوزیشن بدلیں۔' },
  { key: 'carer', icon: 'bell', labelEn: 'Call carer', labelUr: 'نگہبان کو بلائیں', phraseEn: 'Please call my carer.', phraseUr: 'براہ کرم میرے نگہبان کو بلائیں۔' },
]

export const BAR_KEYS = ['pain', 'carer', 'toilet']
export const BAR_ITEMS = BAR_KEYS.map((k) => EMERGENCY.find((e) => e.key === k))
