// Offline places database: [English, Tamil, lat, lon]. Region/timezone are attached per block.
const IN = 'Asia/Kolkata';
const blocks = [
  // ---- Tamil Nadu
  ['Tamil Nadu, India', 'தமிழ்நாடு, இந்தியா', IN, [
    ['Chennai', 'சென்னை', 13.0827, 80.2707], ['Coimbatore', 'கோயம்புத்தூர்', 11.0168, 76.9558],
    ['Madurai', 'மதுரை', 9.9252, 78.1198], ['Tiruchirappalli (Trichy)', 'திருச்சிராப்பள்ளி', 10.7905, 78.7047],
    ['Salem', 'சேலம்', 11.6643, 78.146], ['Tirunelveli', 'திருநெல்வேலி', 8.7139, 77.7567],
    ['Erode', 'ஈரோடு', 11.341, 77.7172], ['Vellore', 'வேலூர்', 12.9165, 79.1325],
    ['Thoothukudi (Tuticorin)', 'தூத்துக்குடி', 8.7642, 78.1348], ['Thanjavur', 'தஞ்சாவூர்', 10.787, 79.1378],
    ['Dindigul', 'திண்டுக்கல்', 10.3673, 77.9803], ['Kanchipuram', 'காஞ்சிபுரம்', 12.8342, 79.7036],
    ['Tiruvannamalai', 'திருவண்ணாமலை', 12.2253, 79.0747], ['Cuddalore', 'கடலூர்', 11.748, 79.7714],
    ['Kumbakonam', 'கும்பகோணம்', 10.9617, 79.3881], ['Nagercoil', 'நாகர்கோவில்', 8.1833, 77.4119],
    ['Kanniyakumari (Kanyakumari)', 'கன்னியாகுமரி', 8.0883, 77.5385], ['Karur', 'கரூர்', 10.9601, 78.0766],
    ['Namakkal', 'நாமக்கல்', 11.2189, 78.1677], ['Tiruppur', 'திருப்பூர்', 11.1085, 77.3411],
    ['Hosur', 'ஓசூர்', 12.7409, 77.8253], ['Krishnagiri', 'கிருஷ்ணகிரி', 12.5186, 78.2137],
    ['Dharmapuri', 'தர்மபுரி', 12.1211, 78.1582], ['Villupuram', 'விழுப்புரம்', 11.9401, 79.4861],
    ['Ariyalur', 'அரியலூர்', 11.1401, 79.0786], ['Perambalur', 'பெரம்பலூர்', 11.2342, 78.8807],
    ['Pudukkottai', 'புதுக்கோட்டை', 10.3833, 78.8001], ['Sivaganga', 'சிவகங்கை', 9.8433, 78.4809],
    ['Ramanathapuram', 'இராமநாதபுரம்', 9.3639, 78.8395], ['Rameswaram', 'இராமேஸ்வரம்', 9.2876, 79.3129],
    ['Virudhunagar', 'விருதுநகர்', 9.585, 77.957], ['Sivakasi', 'சிவகாசி', 9.4533, 77.8024],
    ['Theni', 'தேனி', 10.0104, 77.4768], ['Nagapattinam', 'நாகப்பட்டினம்', 10.7672, 79.8449],
    ['Thiruvarur', 'திருவாரூர்', 10.7661, 79.6344], ['Mayiladuthurai', 'மயிலாடுதுறை', 11.1035, 79.655],
    ['Tenkasi', 'தென்காசி', 8.9594, 77.3152], ['Ranipet', 'இராணிப்பேட்டை', 12.9224, 79.3326],
    ['Tirupattur', 'திருப்பத்தூர்', 12.493, 78.573], ['Kallakurichi', 'கள்ளக்குறிச்சி', 11.7384, 78.9639],
    ['Chengalpattu', 'செங்கல்பட்டு', 12.6819, 79.9888], ['Tiruvallur', 'திருவள்ளூர்', 13.1431, 79.9085],
    ['Udhagamandalam (Ooty)', 'உதகமண்டலம்', 11.4102, 76.695], ['Palani', 'பழனி', 10.45, 77.52],
    ['Kodaikanal', 'கொடைக்கானல்', 10.2381, 77.4892], ['Chidambaram', 'சிதம்பரம்', 11.3993, 79.6914],
    ['Srirangam', 'ஸ்ரீரங்கம்', 10.8626, 78.6927], ['Karaikudi', 'காரைக்குடி', 10.0663, 78.7803],
    ['Pollachi', 'பொள்ளாச்சி', 10.6609, 77.0048], ['Tiruchendur', 'திருச்செந்தூர்', 8.495, 78.119],
    ['Rajapalayam', 'ராஜபாளையம்', 9.4528, 77.5563], ['Kovilpatti', 'கோவில்பட்டி', 9.1727, 77.8689],
    ['Paramakudi', 'பரமக்குடி', 9.547, 78.5909], ['Mettur', 'மேட்டூர்', 11.7894, 77.8008],
    ['Udumalpet', 'உடுமலைப்பேட்டை', 10.5878, 77.2506], ['Arakkonam', 'அரக்கோணம்', 13.084, 79.67],
    ['Ambur', 'ஆம்பூர்', 12.7916, 78.7167], ['Vaniyambadi', 'வாணியம்பாடி', 12.6826, 78.6208],
    ['Gobichettipalayam', 'கோபிசெட்டிபாளையம்', 11.454, 77.439], ['Bhavani', 'பவானி', 11.4455, 77.6822],
    ['Attur', 'ஆத்தூர்', 11.5983, 78.5959], ['Tindivanam', 'திண்டிவனம்', 12.233, 79.65],
    ['Neyveli', 'நெய்வேலி', 11.6094, 79.4813], ['Pattukkottai', 'பட்டுக்கோட்டை', 10.426, 79.318],
    ['Mannargudi', 'மன்னார்குடி', 10.666, 79.45], ['Vedaranyam', 'வேதாரண்யம்', 10.3722, 79.8506],
    ['Sankarankovil', 'சங்கரன்கோவில்', 9.1731, 77.5436], ['Aruppukottai', 'அருப்புக்கோட்டை', 9.5086, 78.0968],
    ['Devakottai', 'தேவகோட்டை', 9.9467, 78.8226], ['Cheyyar', 'செய்யாறு', 12.66, 79.54],
    ['Arani', 'ஆரணி', 12.6678, 79.2825], ['Gudiyatham', 'குடியாத்தம்', 12.9459, 78.8686],
    ['Palladam', 'பல்லடம்', 10.991, 77.287], ['Mettupalayam', 'மேட்டுப்பாளையம்', 11.299, 76.9395],
    ['Coonoor', 'குன்னூர்', 11.353, 76.7959], ['Rasipuram', 'ராசிபுரம்', 11.4604, 78.1773],
    ['Tiruchengode', 'திருச்செங்கோடு', 11.38, 77.894], ['Sathyamangalam', 'சத்தியமங்கலம்', 11.505, 77.238],
    ['Sirkazhi', 'சீர்காழி', 11.2394, 79.7367],
    ['Thiruvaiyaru', 'திருவையாறு', 10.8847, 79.1036], ['Usilampatti', 'உசிலம்பட்டி', 9.968, 77.785],
    ['Periyakulam', 'பெரியகுளம்', 10.12, 77.545], ['Bodinayakanur', 'போடிநாயக்கனூர்', 10.011, 77.35],
    ['Cumbum', 'கம்பம்', 9.735, 77.28], ['Thirumangalam', 'திருமங்கலம்', 9.823, 77.989],
    ['Manapparai', 'மணப்பாறை', 10.607, 78.423], ['Lalgudi', 'லால்குடி', 10.87, 78.82],
    ['Musiri', 'முசிறி', 10.95, 78.44], ['Jayankondam', 'ஜெயங்கொண்டம்', 11.21, 79.36],
    ['Vriddhachalam', 'விருத்தாசலம்', 11.5167, 79.3333], ['Panruti', 'பண்ருட்டி', 11.77, 79.55],
    ['Valparai', 'வால்பாறை', 10.327, 76.955], ['Melur', 'மேலூர்', 10.0333, 78.3361],
  ]],
  ['Puducherry, India', 'புதுச்சேரி, இந்தியா', IN, [
    ['Puducherry (Pondicherry)', 'புதுச்சேரி', 11.9416, 79.8083], ['Karaikal', 'காரைக்கால்', 10.9254, 79.838],
    ['Thirunallar', 'திருநள்ளாறு', 10.9178, 79.771],
  ]],
  ['Kerala, India', 'கேரளா, இந்தியா', IN, [
    ['Thiruvananthapuram (Trivandrum)', 'திருவனந்தபுரம்', 8.5241, 76.9366], ['Kochi (Cochin)', 'கொச்சி', 9.9312, 76.2673],
    ['Kozhikode (Calicut)', 'கோழிக்கோடு', 11.2588, 75.7804], ['Thrissur', 'திருச்சூர்', 10.5276, 76.2144],
    ['Palakkad', 'பாலக்காடு', 10.7867, 76.6548], ['Kollam', 'கொல்லம்', 8.8932, 76.6141],
    ['Kannur', 'கண்ணூர்', 11.8745, 75.3704], ['Alappuzha', 'ஆலப்புழா', 9.4981, 76.3388],
    ['Kottayam', 'கோட்டயம்', 9.5916, 76.5222],
  ]],
  ['Karnataka, India', 'கர்நாடகா, இந்தியா', IN, [
    ['Bengaluru (Bangalore)', 'பெங்களூரு', 12.9716, 77.5946], ['Mysuru (Mysore)', 'மைசூரு', 12.2958, 76.6394],
    ['Mangaluru (Mangalore)', 'மங்களூரு', 12.9141, 74.856], ['Hubballi', 'ஹுப்பள்ளி', 15.3647, 75.124],
    ['Belagavi', 'பெலகாவி', 15.8497, 74.4977], ['Udupi', 'உடுப்பி', 13.3409, 74.7421],
    ['Shivamogga', 'ஷிவமொக்கா', 13.9299, 75.5681], ['Kalaburagi', 'கலபுரகி', 17.3297, 76.8343],
    ['Ballari', 'பல்லாரி', 15.1394, 76.9214],
  ]],
  ['Andhra Pradesh / Telangana, India', 'ஆந்திரா / தெலங்கானா, இந்தியா', IN, [
    ['Hyderabad', 'ஹைதராபாத்', 17.385, 78.4867], ['Visakhapatnam', 'விசாகப்பட்டினம்', 17.6868, 83.2185],
    ['Vijayawada', 'விஜயவாடா', 16.5062, 80.648], ['Tirupati', 'திருப்பதி', 13.6288, 79.4192],
    ['Guntur', 'குண்டூர்', 16.3067, 80.4365], ['Warangal', 'வாரங்கல்', 17.9689, 79.5941],
    ['Nellore', 'நெல்லூர்', 14.4426, 79.9865], ['Kurnool', 'கர்னூல்', 15.8281, 78.0373],
  ]],
  ['India', 'இந்தியா', IN, [
    ['Mumbai (Bombay)', 'மும்பை', 19.076, 72.8777], ['Pune', 'புனே', 18.5204, 73.8567],
    ['New Delhi', 'புது டெல்லி', 28.6139, 77.209], ['Kolkata (Calcutta)', 'கொல்கத்தா', 22.5726, 88.3639],
    ['Ahmedabad', 'அகமதாபாத்', 23.0225, 72.5714], ['Jaipur', 'ஜெய்ப்பூர்', 26.9124, 75.7873],
    ['Lucknow', 'லக்னோ', 26.8467, 80.9462], ['Bhopal', 'போபால்', 23.2599, 77.4126],
    ['Patna', 'பாட்னா', 25.5941, 85.1376], ['Bhubaneswar', 'புவனேஸ்வர்', 20.2961, 85.8245],
    ['Chandigarh', 'சண்டிகர்', 30.7333, 76.7794], ['Nagpur', 'நாக்பூர்', 21.1458, 79.0882],
    ['Surat', 'சூரத்', 21.1702, 72.8311], ['Indore', 'இந்தூர்', 22.7196, 75.8577],
    ['Guwahati', 'குவஹாத்தி', 26.1445, 91.7362], ['Varanasi', 'வாரணாசி', 25.3176, 82.9739],
    ['Kanpur', 'கான்பூர்', 26.4499, 80.3319], ['Panaji (Goa)', 'பனாஜி', 15.4909, 73.8278],
    ['Raipur', 'ராய்ப்பூர்', 21.2514, 81.6296], ['Ranchi', 'ராஞ்சி', 23.3441, 85.3096],
    ['Dehradun', 'டேராடூன்', 30.3165, 78.0322], ['Amritsar', 'அமிர்தசரஸ்', 31.634, 74.8723],
    ['Agra', 'ஆக்ரா', 27.1767, 78.0081], ['Ujjain', 'உஜ்ஜைன்', 23.1765, 75.7885],
  ]],
  ['Sri Lanka', 'இலங்கை', 'Asia/Colombo', [
    ['Colombo', 'கொழும்பு', 6.9271, 79.8612], ['Jaffna', 'யாழ்ப்பாணம்', 9.6615, 80.0255],
    ['Kandy', 'கண்டி', 7.2906, 80.6337], ['Trincomalee', 'திருகோணமலை', 8.5874, 81.2152],
    ['Batticaloa', 'மட்டக்களப்பு', 7.7102, 81.6924], ['Vavuniya', 'வவுனியா', 8.7514, 80.4971],
    ['Mannar', 'மன்னார்', 8.981, 79.9044], ['Kilinochchi', 'கிளிநொச்சி', 9.3803, 80.377],
    ['Nuwara Eliya', 'நுவரெலியா', 6.9497, 80.7891], ['Galle', 'காலி', 6.0535, 80.221],
    ['Negombo', 'நீர்கொழும்பு', 7.2008, 79.8737],
  ]],
  ['Singapore', 'சிங்கப்பூர்', 'Asia/Singapore', [['Singapore', 'சிங்கப்பூர்', 1.3521, 103.8198]]],
  ['Malaysia', 'மலேசியா', 'Asia/Kuala_Lumpur', [
    ['Kuala Lumpur', 'கோலாலம்பூர்', 3.139, 101.6869], ['George Town (Penang)', 'ஜார்ஜ் டவுன் (பினாங்கு)', 5.4141, 100.3288],
    ['Ipoh', 'ஈப்போ', 4.5975, 101.0901], ['Johor Bahru', 'ஜொகூர் பாரு', 1.4927, 103.7414],
    ['Klang', 'கிளாங்', 3.0449, 101.4455], ['Seremban', 'சிரம்பான்', 2.7259, 101.9424],
    ['Malacca (Melaka)', 'மலாக்கா', 2.1896, 102.2501],
  ]],
  ['United Arab Emirates', 'ஐக்கிய அரபு அமீரகம்', 'Asia/Dubai', [
    ['Dubai', 'துபாய்', 25.2048, 55.2708], ['Abu Dhabi', 'அபுதாபி', 24.4539, 54.3773], ['Sharjah', 'ஷார்ஜா', 25.3463, 55.4209],
  ]],
  ['Qatar', 'கத்தார்', 'Asia/Qatar', [['Doha', 'தோஹா', 25.2854, 51.531]]],
  ['Kuwait', 'குவைத்', 'Asia/Kuwait', [['Kuwait City', 'குவைத் சிட்டி', 29.3759, 47.9774]]],
  ['Oman', 'ஓமன்', 'Asia/Muscat', [['Muscat', 'மஸ்கட்', 23.588, 58.3829]]],
  ['Saudi Arabia', 'சவுதி அரேபியா', 'Asia/Riyadh', [['Riyadh', 'ரியாத்', 24.7136, 46.6753], ['Jeddah', 'ஜெட்டா', 21.4858, 39.1925]]],
  ['Bahrain', 'பஹ்ரைன்', 'Asia/Bahrain', [['Manama', 'மனாமா', 26.2285, 50.586]]],
  ['United Kingdom', 'இங்கிலாந்து', 'Europe/London', [
    ['London', 'லண்டன்', 51.5074, -0.1278], ['Birmingham', 'பர்மிங்காம்', 52.4862, -1.8904], ['Manchester', 'மான்செஸ்டர்', 53.4808, -2.2426],
  ]],
  ['United States', 'அமெரிக்கா', 'America/New_York', [
    ['New York', 'நியூயார்க்', 40.7128, -74.006], ['Edison, New Jersey', 'எடிசன், நியூஜெர்சி', 40.5187, -74.4121],
    ['Atlanta', 'அட்லாண்டா', 33.749, -84.388], ['Boston', 'பாஸ்டன்', 42.3601, -71.0589],
    ['Washington DC', 'வாஷிங்டன் டிசி', 38.9072, -77.0369],
  ]],
  ['United States', 'அமெரிக்கா', 'America/Detroit', [['Detroit', 'டெட்ராய்ட்', 42.3314, -83.0458]]],
  ['United States', 'அமெரிக்கா', 'America/Chicago', [
    ['Chicago', 'சிகாகோ', 41.8781, -87.6298], ['Houston', 'ஹூஸ்டன்', 29.7604, -95.3698], ['Dallas', 'டல்லாஸ்', 32.7767, -96.797],
  ]],
  ['United States', 'அமெரிக்கா', 'America/Los_Angeles', [
    ['Los Angeles', 'லாஸ் ஏஞ்சலஸ்', 34.0522, -118.2437], ['San Francisco', 'சான் பிரான்சிஸ்கோ', 37.7749, -122.4194],
    ['San Jose', 'சான் ஜோஸ்', 37.3382, -121.8863], ['Seattle', 'சியாட்டில்', 47.6062, -122.3321],
  ]],
  ['Canada', 'கனடா', 'America/Toronto', [['Toronto', 'டொராண்டோ', 43.6532, -79.3832], ['Montreal', 'மாண்ட்ரீல்', 45.5017, -73.5673]]],
  ['Canada', 'கனடா', 'America/Vancouver', [['Vancouver', 'வான்கூவர்', 49.2827, -123.1207]]],
  ['Canada', 'கனடா', 'America/Edmonton', [['Calgary', 'கால்கரி', 51.0447, -114.0719]]],
  ['Australia', 'ஆஸ்திரேலியா', 'Australia/Sydney', [['Sydney', 'சிட்னி', -33.8688, 151.2093]]],
  ['Australia', 'ஆஸ்திரேலியா', 'Australia/Melbourne', [['Melbourne', 'மெல்பேர்ன்', -37.8136, 144.9631]]],
  ['Australia', 'ஆஸ்திரேலியா', 'Australia/Brisbane', [['Brisbane', 'பிரிஸ்பேன்', -27.4698, 153.0251]]],
  ['Australia', 'ஆஸ்திரேலியா', 'Australia/Perth', [['Perth', 'பெர்த்', -31.9505, 115.8605]]],
  ['Australia', 'ஆஸ்திரேலியா', 'Australia/Adelaide', [['Adelaide', 'அடிலெய்டு', -34.9285, 138.6007]]],
  ['Mauritius', 'மொரீசியஸ்', 'Indian/Mauritius', [['Port Louis', 'போர்ட் லூயிஸ்', -20.1609, 57.5012]]],
  ['South Africa', 'தென்னாப்பிரிக்கா', 'Africa/Johannesburg', [['Durban', 'டர்பன்', -29.8587, 31.0218], ['Johannesburg', 'ஜோகன்னஸ்பர்க்', -26.2041, 28.0473]]],
  ['Myanmar', 'மியான்மர்', 'Asia/Yangon', [['Yangon', 'யாங்கூன்', 16.8409, 96.1735]]],
  ['Thailand', 'தாய்லாந்து', 'Asia/Bangkok', [['Bangkok', 'பேங்காக்', 13.7563, 100.5018]]],
  ['Indonesia', 'இந்தோனேசியா', 'Asia/Jakarta', [['Jakarta', 'ஜகார்த்தா', -6.2088, 106.8456], ['Medan', 'மேடான்', 3.5952, 98.6722]]],
  ['Germany', 'ஜெர்மனி', 'Europe/Berlin', [['Frankfurt', 'பிராங்க்பர்ட்', 50.1109, 8.6821]]],
  ['France', 'பிரான்ஸ்', 'Europe/Paris', [['Paris', 'பாரிஸ்', 48.8566, 2.3522]]],
  ['Switzerland', 'சுவிட்சர்லாந்து', 'Europe/Zurich', [['Zurich', 'சூரிச்', 47.3769, 8.5417]]],
  ['Netherlands', 'நெதர்லாந்து', 'Europe/Amsterdam', [['Amsterdam', 'ஆம்ஸ்டர்டாம்', 52.3676, 4.9041]]],
  ['Norway', 'நார்வே', 'Europe/Oslo', [['Oslo', 'ஓஸ்லோ', 59.9139, 10.7522]]],
  ['Denmark', 'டென்மார்க்', 'Europe/Copenhagen', [['Copenhagen', 'கோபன்ஹேகன்', 55.6761, 12.5683]]],
  ['New Zealand', 'நியூசிலாந்து', 'Pacific/Auckland', [['Auckland', 'ஆக்லாந்து', -36.8485, 174.7633]]],
  ['Japan', 'ஜப்பான்', 'Asia/Tokyo', [['Tokyo', 'டோக்கியோ', 35.6762, 139.6503]]],
  ['Hong Kong', 'ஹாங்காங்', 'Asia/Hong_Kong', [['Hong Kong', 'ஹாங்காங்', 22.3193, 114.1694]]],
  ['Nepal', 'நேபாளம்', 'Asia/Kathmandu', [['Kathmandu', 'காத்மாண்டு', 27.7172, 85.324]]],
  ['Bangladesh', 'வங்காளதேசம்', 'Asia/Dhaka', [['Dhaka', 'டாக்கா', 23.8103, 90.4125]]],
  ['Pakistan', 'பாகிஸ்தான்', 'Asia/Karachi', [['Karachi', 'கராச்சி', 24.8607, 67.0011]]],
];

// ---- district and state for each place: shown as "Place, District, State"
const D = (en, ta) => [en, ta];
const TN_D = {
  Chennai: D('Chennai', 'சென்னை'), Coimbatore: D('Coimbatore', 'கோயம்புத்தூர்'), Madurai: D('Madurai', 'மதுரை'),
  Tiruchirappalli: D('Tiruchirappalli', 'திருச்சிராப்பள்ளி'), Salem: D('Salem', 'சேலம்'), Tirunelveli: D('Tirunelveli', 'திருநெல்வேலி'),
  Erode: D('Erode', 'ஈரோடு'), Vellore: D('Vellore', 'வேலூர்'), Thoothukudi: D('Thoothukudi', 'தூத்துக்குடி'), Thanjavur: D('Thanjavur', 'தஞ்சாவூர்'),
  Dindigul: D('Dindigul', 'திண்டுக்கல்'), Kanchipuram: D('Kanchipuram', 'காஞ்சிபுரம்'), Tiruvannamalai: D('Tiruvannamalai', 'திருவண்ணாமலை'),
  Cuddalore: D('Cuddalore', 'கடலூர்'), Kanniyakumari: D('Kanniyakumari', 'கன்னியாகுமரி'), Karur: D('Karur', 'கரூர்'), Namakkal: D('Namakkal', 'நாமக்கல்'),
  Tiruppur: D('Tiruppur', 'திருப்பூர்'), Krishnagiri: D('Krishnagiri', 'கிருஷ்ணகிரி'), Dharmapuri: D('Dharmapuri', 'தர்மபுரி'),
  Villupuram: D('Viluppuram', 'விழுப்புரம்'), Ariyalur: D('Ariyalur', 'அரியலூர்'), Perambalur: D('Perambalur', 'பெரம்பலூர்'),
  Pudukkottai: D('Pudukkottai', 'புதுக்கோட்டை'), Sivaganga: D('Sivaganga', 'சிவகங்கை'), Ramanathapuram: D('Ramanathapuram', 'இராமநாதபுரம்'),
  Virudhunagar: D('Virudhunagar', 'விருதுநகர்'), Theni: D('Theni', 'தேனி'), Nagapattinam: D('Nagapattinam', 'நாகப்பட்டினம்'),
  Thiruvarur: D('Tiruvarur', 'திருவாரூர்'), Mayiladuthurai: D('Mayiladuthurai', 'மயிலாடுதுறை'), Tenkasi: D('Tenkasi', 'தென்காசி'),
  Ranipet: D('Ranipet', 'இராணிப்பேட்டை'), Tirupattur: D('Tirupathur', 'திருப்பத்தூர்'), Kallakurichi: D('Kallakurichi', 'கள்ளக்குறிச்சி'),
  Chengalpattu: D('Chengalpattu', 'செங்கல்பட்டு'), Tiruvallur: D('Tiruvallur', 'திருவள்ளூர்'), Nilgiris: D('Nilgiris', 'நீலகிரி'),
};
const TN_TOWN_D = {
  Kumbakonam: 'Thanjavur', Nagercoil: 'Kanniyakumari', Hosur: 'Krishnagiri', Rameswaram: 'Ramanathapuram', Sivakasi: 'Virudhunagar',
  Udhagamandalam: 'Nilgiris', Palani: 'Dindigul', Kodaikanal: 'Dindigul', Chidambaram: 'Cuddalore', Srirangam: 'Tiruchirappalli',
  Karaikudi: 'Sivaganga', Pollachi: 'Coimbatore', Tiruchendur: 'Thoothukudi', Rajapalayam: 'Virudhunagar', Kovilpatti: 'Thoothukudi',
  Paramakudi: 'Ramanathapuram', Mettur: 'Salem', Udumalpet: 'Tiruppur', Arakkonam: 'Ranipet', Ambur: 'Tirupattur', Vaniyambadi: 'Tirupattur',
  Gobichettipalayam: 'Erode', Bhavani: 'Erode', Attur: 'Salem', Tindivanam: 'Villupuram', Neyveli: 'Cuddalore', Pattukkottai: 'Thanjavur',
  Mannargudi: 'Thiruvarur', Vedaranyam: 'Nagapattinam', Sankarankovil: 'Tenkasi', Aruppukottai: 'Virudhunagar', Devakottai: 'Sivaganga',
  Cheyyar: 'Tiruvannamalai', Arani: 'Tiruvannamalai', Gudiyatham: 'Vellore', Palladam: 'Tiruppur', Mettupalayam: 'Coimbatore', Coonoor: 'Nilgiris',
  Rasipuram: 'Namakkal', Tiruchengode: 'Namakkal', Sathyamangalam: 'Erode', Sirkazhi: 'Mayiladuthurai', Thiruvaiyaru: 'Thanjavur',
  Usilampatti: 'Madurai', Periyakulam: 'Theni', Bodinayakanur: 'Theni', Cumbum: 'Theni', Thirumangalam: 'Madurai', Manapparai: 'Tiruchirappalli',
  Lalgudi: 'Tiruchirappalli', Musiri: 'Tiruchirappalli', Jayankondam: 'Ariyalur', Vriddhachalam: 'Cuddalore', Panruti: 'Cuddalore',
  Valparai: 'Coimbatore', Melur: 'Madurai', 'Thoothukudi (Tuticorin)': 'Thoothukudi', 'Tiruchirappalli (Trichy)': 'Tiruchirappalli',
};
const ST = {
  TN: D('Tamil Nadu', 'தமிழ்நாடு'), PY: D('Puducherry', 'புதுச்சேரி'), KL: D('Kerala', 'கேரளா'), KA: D('Karnataka', 'கர்நாடகா'),
  AP: D('Andhra Pradesh', 'ஆந்திரப் பிரதேசம்'), TG: D('Telangana', 'தெலங்கானா'), MH: D('Maharashtra', 'மகாராஷ்டிரா'), DL: D('Delhi', 'டெல்லி'),
  WB: D('West Bengal', 'மேற்கு வங்காளம்'), GJ: D('Gujarat', 'குஜராத்'), RJ: D('Rajasthan', 'ராஜஸ்தான்'), UP: D('Uttar Pradesh', 'உத்தரப் பிரதேசம்'),
  MP: D('Madhya Pradesh', 'மத்தியப் பிரதேசம்'), BR: D('Bihar', 'பீகார்'), OD: D('Odisha', 'ஒடிசா'), CH: D('Chandigarh', 'சண்டிகர்'),
  AS: D('Assam', 'அசாம்'), GA: D('Goa', 'கோவா'), CG: D('Chhattisgarh', 'சத்தீஸ்கர்'), JH: D('Jharkhand', 'ஜார்க்கண்ட்'),
  UK: D('Uttarakhand', 'உத்தராகண்ட்'), PB: D('Punjab', 'பஞ்சாப்'),
};
// non-Tamil-Nadu Indian places: [state, district(en), district(ta)] ; district defaults to the place itself
const IN_EXTRA = {
  'Puducherry (Pondicherry)': ['PY', 'Puducherry', 'புதுச்சேரி'], Karaikal: ['PY'], Thirunallar: ['PY', 'Karaikal', 'காரைக்கால்'],
  'Thiruvananthapuram (Trivandrum)': ['KL', 'Thiruvananthapuram', 'திருவனந்தபுரம்'], 'Kochi (Cochin)': ['KL', 'Ernakulam', 'எர்ணாகுளம்'],
  'Kozhikode (Calicut)': ['KL', 'Kozhikode', 'கோழிக்கோடு'], Thrissur: ['KL'], Palakkad: ['KL'], Kollam: ['KL'], Kannur: ['KL'], Alappuzha: ['KL'], Kottayam: ['KL'],
  'Bengaluru (Bangalore)': ['KA', 'Bengaluru Urban', 'பெங்களூரு நகர்ப்புறம்'], 'Mysuru (Mysore)': ['KA', 'Mysuru', 'மைசூரு'],
  'Mangaluru (Mangalore)': ['KA', 'Dakshina Kannada', 'தட்சிண கன்னடா'], Hubballi: ['KA', 'Dharwad', 'தார்வாட்'], Belagavi: ['KA'], Udupi: ['KA'],
  Shivamogga: ['KA'], Kalaburagi: ['KA'], Ballari: ['KA'],
  Hyderabad: ['TG'], Warangal: ['TG'], Visakhapatnam: ['AP'], Vijayawada: ['AP', 'NTR', 'என்டிஆர்'], Tirupati: ['AP'], Guntur: ['AP'], Nellore: ['AP'], Kurnool: ['AP'],
  'Mumbai (Bombay)': ['MH', 'Mumbai', 'மும்பை'], Pune: ['MH'], Nagpur: ['MH'], 'New Delhi': ['DL'], 'Kolkata (Calcutta)': ['WB', 'Kolkata', 'கொல்கத்தா'],
  Ahmedabad: ['GJ'], Surat: ['GJ'], Jaipur: ['RJ'], Lucknow: ['UP'], Varanasi: ['UP'], Kanpur: ['UP', 'Kanpur Nagar', 'கான்பூர் நகர்'], Agra: ['UP'],
  Bhopal: ['MP'], Indore: ['MP'], Ujjain: ['MP'], Patna: ['BR'], Bhubaneswar: ['OD', 'Khordha', 'குர்தா'], Chandigarh: ['CH'],
  Guwahati: ['AS', 'Kamrup Metropolitan', 'காம்ரூப் பெருநகரம்'], 'Panaji (Goa)': ['GA', 'North Goa', 'வடக்கு கோவா'], Raipur: ['CG'], Ranchi: ['JH'],
  Dehradun: ['UK'], Amritsar: ['PB'],
};
const LK_PROV = { Colombo: 'Western', Negombo: 'Western', Galle: 'Southern', Kandy: 'Central', 'Nuwara Eliya': 'Central', Jaffna: 'Northern', Vavuniya: 'Northern', Mannar: 'Northern', Kilinochchi: 'Northern', Trincomalee: 'Eastern', Batticaloa: 'Eastern' };
const LK_PROV_TA = { Western: 'மேல் மாகாணம்', Southern: 'தென் மாகாணம்', Central: 'மத்திய மாகாணம்', Northern: 'வட மாகாணம்', Eastern: 'கிழக்கு மாகாணம்' };

const shortName = (en) => en.split(' (')[0];
export const PLACES = [];
for (const [regionEn, regionTa, tz, list] of blocks) {
  for (const [en, ta, lat, lon] of list) {
    const p = { en, ta, lat, lon, tz, regionEn, regionTa };
    const country = regionEn.includes('India') ? D('India', 'இந்தியா') : D(regionEn, regionTa);
    if (regionEn.startsWith('Tamil Nadu')) {
      const dk = TN_TOWN_D[en] || TN_TOWN_D[shortName(en)] || (TN_D[shortName(en)] ? shortName(en) : null) || (en === 'Udhagamandalam (Ooty)' ? 'Nilgiris' : null) || (en === 'Kanniyakumari (Kanyakumari)' ? 'Kanniyakumari' : null);
      p.district = TN_D[dk] || D(shortName(en), ta);
      p.state = ST.TN;
    } else if (IN_EXTRA[en]) {
      const [sc, de, dt] = IN_EXTRA[en];
      p.state = ST[sc];
      p.district = de ? D(de, dt) : D(shortName(en), ta);
    } else if (regionEn === 'Sri Lanka') {
      const pr = LK_PROV[en] || '';
      p.district = D(en === 'Negombo' ? 'Gampaha' : en, en === 'Negombo' ? 'கம்பஹா' : ta);
      p.state = pr ? D(`${pr} Province`, LK_PROV_TA[pr]) : null;
    } else {
      p.district = null; p.state = null;
    }
    p.country = country;
    PLACES.push(p);
  }
}

/** "Place, District, State" (India) or "Place, Province, Country" (abroad), in language lg. */
export function placeLabel(p, lg) {
  const name = lg ? p.ta || p.en : shortName(p.en);
  const parts = [name];
  if (p.district) parts.push(p.district[lg] || p.district[0]);
  if (p.state) parts.push(p.state[lg] || p.state[0]);
  if (p.country && p.country[0] !== 'India') parts.push(p.country[lg] || p.country[0]);
  return parts.join(', ');
}

const norm = (s) => s.toLowerCase().normalize('NFC');
/** Search by English or Tamil text (prefix of any word first, then substring). */
export function searchPlaces(query, limit = 8) {
  const q = norm(query.trim());
  if (q.length < 1) return [];
  const starts = [];
  const contains = [];
  for (const p of PLACES) {
    const e = norm(p.en);
    const t = p.ta;
    if (e.startsWith(q) || t.startsWith(query.trim()) || e.split(/[\s(),]+/).some((w) => w.startsWith(q))) starts.push(p);
    else if (e.includes(q) || t.includes(query.trim())) contains.push(p);
  }
  return starts.concat(contains).slice(0, limit);
}
