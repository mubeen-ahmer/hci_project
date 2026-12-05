// talkboard/src/lib/defaultBoards.js
// Starter vocabulary. Each new account gets its own copy, which the caregiver can then edit.
import { newId } from './ids'

export const CONTEXTS = [
  { key: 'hospital', icon: 'hospital', en: 'Hospital', ur: 'ہسپتال', subEn: 'Care & wellbeing', subUr: 'نگہداشت اور صحت' },
  { key: 'market', icon: 'cart', en: 'Market', ur: 'بازار', subEn: 'Shopping & groceries', subUr: 'خریداری اور سودا' },
  { key: 'home', icon: 'home', en: 'Home', ur: 'گھر', subEn: 'Daily life & family', subUr: 'روزمرہ زندگی اور گھر والے' },
  { key: 'school', icon: 'school', en: 'School', ur: 'اسکول', subEn: 'Learning & play', subUr: 'سیکھنا اور کھیل' },
]

const S = (labelEn, labelUr, icon, phraseEn, phraseUr, opensBoard = null) => ({
  id: newId(), labelEn, labelUr, phraseEn, phraseUr, icon, imagePath: null, image: null, opensBoard,
})
const B = (key, nameEn, nameUr, context, kind, symbols) => ({ id: newId(), key, nameEn, nameUr, context, kind, symbols })

export function buildDefaultBoards() {
  return [
    B('home-main', 'Everyday needs', 'روزمرہ ضروریات', 'home', 'main', [
      S('Drink', 'مشروب', 'drop', 'I want water', 'مجھے پانی چاہیے', 'drinks'),
      S('Food', 'کھانا', 'food', 'I am hungry', 'مجھے بھوک لگی ہے', 'food'),
      S('Help', 'مدد', 'help', 'I need help', 'مجھے مدد چاہیے'),
      S('Break', 'آرام', 'mug', 'I need a break', 'مجھے آرام چاہیے'),
    ]),
    B('hospital-main', 'Hospital', 'ہسپتال', 'hospital', 'main', [
      S('Doctor', 'ڈاکٹر', 'doctor', 'I need the doctor', 'مجھے ڈاکٹر چاہیے'),
      S('Medicine', 'دوا', 'pill', 'I need my medicine', 'مجھے اپنی دوا چاہیے'),
      S('Bed', 'بستر', 'bed', 'I want to lie down', 'مجھے لیٹنا ہے'),
      S('Tired', 'تھکاوٹ', 'tired', 'I feel tired', 'مجھے تھکاوٹ ہو رہی ہے'),
    ]),
    B('school-main', 'School', 'اسکول', 'school', 'main', [
      S('Teacher', 'استاد', 'user', 'I want the teacher', 'مجھے استاد سے بات کرنی ہے'),
      S('Book', 'کتاب', 'book', 'I want my book', 'مجھے اپنی کتاب چاہیے'),
      S('Play', 'کھیل', 'ball', 'I want to play', 'مجھے کھیلنا ہے'),
      S('Lunch', 'لنچ', 'lunch', 'I want my lunch', 'مجھے اپنا لنچ چاہیے'),
    ]),
    B('market-main', 'Market', 'بازار', 'market', 'main', [
      S('Buy', 'خریدیں', 'cart', 'I want to buy this', 'مجھے یہ خریدنا ہے'),
      S('Bag', 'تھیلا', 'bag', 'I need a bag', 'مجھے تھیلا چاہیے'),
      S('Price', 'قیمت', 'money', 'How much is it', 'یہ کتنے کا ہے'),
      S('Vegetables', 'سبزی', 'leaf', 'I want vegetables', 'مجھے سبزی چاہیے'),
    ]),
    B('drinks', 'Drinks', 'مشروبات', 'home', 'sub', [
      S('Water', 'پانی', 'drop', 'I want water', 'مجھے پانی چاہیے'),
      S('Juice', 'جوس', 'juice', 'I want juice', 'مجھے جوس چاہیے'),
      S('Milk', 'دودھ', 'milk', 'I want milk', 'مجھے دودھ چاہیے'),
      S('Tea', 'چائے', 'tea', 'I want tea', 'مجھے چائے چاہیے'),
      S('Coffee', 'کافی', 'coffee', 'I want coffee', 'مجھے کافی چاہیے'),
      S('Other', 'کچھ اور', 'dots', 'I want something else', 'مجھے کچھ اور چاہیے'),
    ]),
    B('food', 'Food choices', 'کھانے کے انتخاب', 'home', 'sub', [
      S('Rice', 'چاول', 'bowl', 'I want rice', 'مجھے چاول چاہییں'),
      S('Bread', 'روٹی', 'bread', 'I want bread', 'مجھے روٹی چاہیے'),
      S('Fruit', 'پھل', 'apple', 'I want fruit', 'مجھے پھل چاہیے'),
      S('Soup', 'سوپ', 'soup', 'I want soup', 'مجھے سوپ چاہیے'),
      S('Egg', 'انڈا', 'egg', 'I want an egg', 'مجھے انڈا چاہیے'),
      S('Biscuit', 'بسکٹ', 'biscuit', 'I want a biscuit', 'مجھے بسکٹ چاہیے'),
    ]),
  ]
}
