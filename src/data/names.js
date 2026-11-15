// Names used across the app. Every entry is [English, Tamil].
export const RASI = [
  ['Mesha (Aries)', 'மேஷம்'], ['Rishabha (Taurus)', 'ரிஷபம்'], ['Mithuna (Gemini)', 'மிதுனம்'], ['Kataka (Cancer)', 'கடகம்'],
  ['Simha (Leo)', 'சிம்மம்'], ['Kanni (Virgo)', 'கன்னி'], ['Thula (Libra)', 'துலாம்'], ['Vrischika (Scorpio)', 'விருச்சிகம்'],
  ['Dhanus (Sagittarius)', 'தனுசு'], ['Makara (Capricorn)', 'மகரம்'], ['Kumbha (Aquarius)', 'கும்பம்'], ['Meena (Pisces)', 'மீனம்'],
];
export const RASI_SHORT = ['Mesha', 'Rishabha', 'Mithuna', 'Kataka', 'Simha', 'Kanni', 'Thula', 'Vrischika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'];
// two-letter chart labels (Tamil convention uses full words in boxes; these are compact)
export const PLANET = [
  ['Sun', 'சூரியன்'], ['Moon', 'சந்திரன்'], ['Mars', 'செவ்வாய்'], ['Mercury', 'புதன்'], ['Jupiter', 'குரு'],
  ['Venus', 'சுக்கிரன்'], ['Saturn', 'சனி'], ['Rahu', 'ராகு'], ['Ketu', 'கேது'],
];
export const PLANET_ABBR = [['Su', 'சூ'], ['Mo', 'சந்'], ['Ma', 'செ'], ['Me', 'புத'], ['Ju', 'குரு'], ['Ve', 'சுக்'], ['Sa', 'சனி'], ['Ra', 'ராகு'], ['Ke', 'கேது']];
export const LAGNA_ABBR = ['Asc', 'லக்'];
export const NAK = [
  ['Ashwini', 'அசுவினி'], ['Bharani', 'பரணி'], ['Krittika', 'கிருத்திகை'], ['Rohini', 'ரோகிணி'], ['Mrigashira', 'மிருகசீரிடம்'],
  ['Ardra', 'திருவாதிரை'], ['Punarvasu', 'புனர்பூசம்'], ['Pushya', 'பூசம்'], ['Ashlesha', 'ஆயில்யம்'], ['Magha', 'மகம்'],
  ['Purva Phalguni', 'பூரம்'], ['Uttara Phalguni', 'உத்திரம்'], ['Hasta', 'அஸ்தம்'], ['Chitra', 'சித்திரை'], ['Swati', 'சுவாதி'],
  ['Vishakha', 'விசாகம்'], ['Anuradha', 'அனுஷம்'], ['Jyeshtha', 'கேட்டை'], ['Moola', 'மூலம்'], ['Purva Ashadha', 'பூராடம்'],
  ['Uttara Ashadha', 'உத்திராடம்'], ['Shravana', 'திருவோணம்'], ['Dhanishta', 'அவிட்டம்'], ['Shatabhisha', 'சதயம்'],
  ['Purva Bhadrapada', 'பூரட்டாதி'], ['Uttara Bhadrapada', 'உத்திரட்டாதி'], ['Revati', 'ரேவதி'],
];
export const NAK_DEITY = [
  ['Ashwini Kumaras', 'அசுவினி தேவர்கள்'], ['Yama', 'எமன்'], ['Agni', 'அக்னி'], ['Brahma', 'பிரம்மா'], ['Soma (Chandra)', 'சோமன்'],
  ['Rudra', 'ருத்திரன்'], ['Aditi', 'அதிதி'], ['Brihaspati', 'பிருகஸ்பதி'], ['The Nagas', 'நாகர்கள்'], ['The Pitris (ancestors)', 'பிதுர்க்கள்'],
  ['Bhaga', 'பகன்'], ['Aryaman', 'அர்யமான்'], ['Savitar (Surya)', 'சவிதா'], ['Vishwakarma', 'விஸ்வகர்மா'], ['Vayu', 'வாயு'],
  ['Indra-Agni', 'இந்திராக்னி'], ['Mitra', 'மித்திரன்'], ['Indra', 'இந்திரன்'], ['Nirriti', 'நிருதி'], ['Apas (Water)', 'அப்பு'],
  ['Vishvadevas', 'விஸ்வேதேவர்'], ['Vishnu', 'விஷ்ணு'], ['The Vasus', 'வசுக்கள்'], ['Varuna', 'வருணன்'],
  ['Aja Ekapada', 'அஜ ஏகபாதன்'], ['Ahirbudhnya', 'அஹிர்புத்ன்யன்'], ['Pushan', 'பூஷன்'],
];
export const VAARA = [['Sunday', 'ஞாயிறு'], ['Monday', 'திங்கள்'], ['Tuesday', 'செவ்வாய்'], ['Wednesday', 'புதன்'], ['Thursday', 'வியாழன்'], ['Friday', 'வெள்ளி'], ['Saturday', 'சனி']];
export const TITHI = [
  ['Prathamai', 'பிரதமை'], ['Dwitiyai', 'துதியை'], ['Tritiyai', 'திருதியை'], ['Chaturthi', 'சதுர்த்தி'], ['Panchami', 'பஞ்சமி'],
  ['Shashti', 'சஷ்டி'], ['Saptami', 'சப்தமி'], ['Ashtami', 'அஷ்டமி'], ['Navami', 'நவமி'], ['Dasami', 'தசமி'],
  ['Ekadasi', 'ஏகாதசி'], ['Dwadasi', 'துவாதசி'], ['Trayodasi', 'திரயோதசி'], ['Chaturdasi', 'சதுர்த்தசி'], ['Pournami', 'பௌர்ணமி'],
];
export const AMAVASYA = ['Amavasya', 'அமாவாசை'];
export const PAKSHA = [['Shukla Paksha (waxing)', 'வளர்பிறை (சுக்ல பட்சம்)'], ['Krishna Paksha (waning)', 'தேய்பிறை (கிருஷ்ண பட்சம்)']];
export const YOGA = [
  ['Vishkambham', 'விஷ்கம்பம்'], ['Preethi', 'ப்ரீதி'], ['Ayushman', 'ஆயுஷ்மான்'], ['Saubhagyam', 'சௌபாக்யம்'], ['Sobhanam', 'சோபனம்'],
  ['Atiganda', 'அதிகண்டம்'], ['Sukarma', 'சுகர்மம்'], ['Dhriti', 'திருதி'], ['Shulam', 'சூலம்'], ['Gandam', 'கண்டம்'],
  ['Vriddhi', 'விருத்தி'], ['Dhruvam', 'துருவம்'], ['Vyaghatam', 'வியாகாதம்'], ['Harshanam', 'ஹர்ஷணம்'], ['Vajram', 'வஜ்ரம்'],
  ['Siddhi', 'சித்தி'], ['Vyatipatam', 'வியதீபாதம்'], ['Variyan', 'வரீயான்'], ['Parigham', 'பரிகம்'], ['Sivam', 'சிவம்'],
  ['Siddham', 'சித்தம்'], ['Sadhyam', 'சாத்தியம்'], ['Subham', 'சுபம்'], ['Sukla', 'சுப்ரம்'], ['Brahmam', 'பிராமம்'],
  ['Aindram', 'ஐந்திரம்'], ['Vaidhriti', 'வைதிருதி'],
];
export const KARANA = [
  ['Bava', 'பவம்'], ['Balava', 'பாலவம்'], ['Kaulava', 'கௌலவம்'], ['Taitila', 'தைதுலம்'], ['Gara', 'கரசை'], ['Vanija', 'வணிசை'],
  ['Vishti (Bhadra)', 'பத்திரை'], ['Shakuni', 'சகுனி'], ['Chatushpada', 'சதுஷ்பாதம்'], ['Naga', 'நாகவம்'], ['Kimstughna', 'கிம்ஸ்துக்னம்'],
];
export const TAMIL_MONTH = [
  ['Chithirai', 'சித்திரை'], ['Vaikasi', 'வைகாசி'], ['Aani', 'ஆனி'], ['Aadi', 'ஆடி'], ['Aavani', 'ஆவணி'], ['Purattasi', 'புரட்டாசி'],
  ['Aippasi', 'ஐப்பசி'], ['Karthigai', 'கார்த்திகை'], ['Margazhi', 'மார்கழி'], ['Thai', 'தை'], ['Maasi', 'மாசி'], ['Panguni', 'பங்குனி'],
];
export const TAMIL_YEAR = [
  ['Prabhava', 'பிரபவ'], ['Vibhava', 'விபவ'], ['Sukla', 'சுக்ல'], ['Pramoduta', 'பிரமோதூத'], ['Prajotpatti', 'பிரஜோத்பத்தி'],
  ['Angirasa', 'ஆங்கீரச'], ['Srimukha', 'ஸ்ரீமுக'], ['Bhava', 'பவ'], ['Yuva', 'யுவ'], ['Dhatu', 'தாது'],
  ['Ishvara', 'ஈஸ்வர'], ['Bahudhanya', 'வெகுதான்ய'], ['Pramathi', 'பிரமாதி'], ['Vikrama', 'விக்கிரம'], ['Vrisha', 'விஷு'],
  ['Chitrabhanu', 'சித்திரபானு'], ['Subhanu', 'சுபானு'], ['Tarana', 'தாரண'], ['Parthiva', 'பார்த்திப'], ['Viya', 'விய'],
  ['Sarvajit', 'சர்வஜித்'], ['Sarvadhari', 'சர்வதாரி'], ['Virodhi', 'விரோதி'], ['Vikriti', 'விக்ருதி'], ['Khara', 'கர'],
  ['Nandana', 'நந்தன'], ['Vijaya', 'விஜய'], ['Jaya', 'ஜய'], ['Manmatha', 'மன்மத'], ['Durmukhi', 'துன்முகி'],
  ['Hevilambi', 'ஹேவிளம்பி'], ['Vilambi', 'விளம்பி'], ['Vikari', 'விகாரி'], ['Sarvari', 'சார்வரி'], ['Plava', 'பிலவ'],
  ['Subhakrit', 'சுபகிருது'], ['Sobhakrit', 'சோபகிருது'], ['Krodhi', 'குரோதி'], ['Viswavasu', 'விசுவாவசு'], ['Parabhava', 'பராபவ'],
  ['Plavanga', 'பிலவங்க'], ['Kilaka', 'கீலக'], ['Saumya', 'சௌமிய'], ['Sadharana', 'சாதாரண'], ['Virodhikrit', 'விரோதிகிருது'],
  ['Paridhabi', 'பரிதாபி'], ['Pramadhisa', 'பிரமாதீச'], ['Ananda', 'ஆனந்த'], ['Rakshasa', 'ராட்சச'], ['Nala', 'நள'],
  ['Pingala', 'பிங்கள'], ['Kalayukti', 'காளயுக்தி'], ['Siddharthi', 'சித்தார்த்தி'], ['Raudri', 'ரௌத்திரி'], ['Durmathi', 'துன்மதி'],
  ['Dundubhi', 'துந்துபி'], ['Rudhirodgari', 'ருதிரோத்காரி'], ['Raktakshi', 'ரக்தாட்சி'], ['Krodhana', 'குரோதன'], ['Akshaya', 'அட்சய'],
];
TAMIL_YEAR[14] = ['Vishu', 'விஷு'];
export const MONTHS = [
  ['Jan', 'ஜன'], ['Feb', 'பிப்'], ['Mar', 'மார்'], ['Apr', 'ஏப்'], ['May', 'மே'], ['Jun', 'ஜூன்'],
  ['Jul', 'ஜூலை'], ['Aug', 'ஆக'], ['Sep', 'செப்'], ['Oct', 'அக்'], ['Nov', 'நவ'], ['Dec', 'டிச'],
];
export const MONTHS_FULL = [
  ['January', 'ஜனவரி'], ['February', 'பிப்ரவரி'], ['March', 'மார்ச்'], ['April', 'ஏப்ரல்'], ['May', 'மே'], ['June', 'ஜூன்'],
  ['July', 'ஜூலை'], ['August', 'ஆகஸ்ட்'], ['September', 'செப்டம்பர்'], ['October', 'அக்டோபர்'], ['November', 'நவம்பர்'], ['December', 'டிசம்பர்'],
];
export const DIGNITY = {
  exalted: ['Exalted', 'உச்சம்'], moolatrikona: ['Moolatrikona', 'மூலத்திரிகோணம்'], own: ['Own sign', 'ஆட்சி'],
  friend: ['Friend\'s sign', 'நட்பு'], neutral: ['Neutral sign', 'சமம்'], enemy: ['Enemy\'s sign', 'பகை'], debilitated: ['Debilitated', 'நீசம்'],
};
export const HOUSE = [
  ['Tanu Bhava (Self)', 'தனு பாவம் (லக்னம்)'], ['Dhana Bhava (Wealth)', 'தன பாவம்'], ['Sahaja Bhava (Courage)', 'சகோதர பாவம்'],
  ['Sukha Bhava (Happiness)', 'சுக பாவம்'], ['Putra Bhava (Children)', 'புத்திர பாவம்'], ['Ripu Bhava (Enemies)', 'ருண ரோக சத்ரு பாவம்'],
  ['Kalatra Bhava (Marriage)', 'களத்திர பாவம்'], ['Ayur Bhava (Transformation)', 'ஆயுள் பாவம்'], ['Bhagya Bhava (Fortune)', 'பாக்கிய பாவம்'],
  ['Karma Bhava (Career)', 'கர்ம பாவம்'], ['Labha Bhava (Gains)', 'லாப பாவம்'], ['Vyaya Bhava (Expenses)', 'விரய பாவம்'],
];
export const LEVEL = {
  excellent: ['Excellent', 'மிகச் சிறப்பு'], good: ['Good', 'நன்று'], mixed: ['Mixed', 'கலவையான பலன்'], weak: ['Needs care', 'கவனம் தேவை'],
};
