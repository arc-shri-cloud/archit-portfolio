/*
  Bollywood Emoji Quiz — question bank
  ------------------------------------
  One line per question. To add a question, copy a line and change it.

  id     unique short name, never reused (lowercase, hyphens)
  cat    "movie" or "song"
  clue   the emoji puzzle. Separate parts with spaces.
         +  =  ×  &  ,   are shown as joining signs.
         {से} shows Hindi or English letters as part of the clue.
  answer the title players must guess
  film   for songs, the film the song is from
  year   release year of the film
  hint   shown when the host taps Hint (halves the points)
  src    "pdf" = from Arc's EMOJI 1 slides, "new" = written for this game
*/
window.EMOJI_QUIZ = [
  // ── Songs from the EMOJI 1 slides ──
  { id: "suraj-hua-maddham", cat: "song", clue: "☀️🌆 + 🌙🔥", answer: "Suraj Hua Maddham", film: "Kabhi Khushi Kabhie Gham", year: 2001, hint: "Shah Rukh and Kajol, by the pyramids", src: "pdf" },
  { id: "gulabi-aankhen", cat: "song", clue: "🌹 = 👁️👁️", answer: "Gulabi Aankhen", film: "The Train", year: 1970, hint: "Rajesh Khanna classic, Rafi sings", src: "pdf" },
  { id: "dil-ka-telephone", cat: "song", clue: "❤️☎️ + 🔔", answer: "Dil Ka Telephone", film: "Dream Girl", year: 2019, hint: "Ayushmann Khurrana answers calls in a girl's voice", src: "pdf" },
  { id: "mera-joota-hai-japani", cat: "song", clue: "☝️ + 👞 + 🇯🇵", answer: "Mera Joota Hai Japani", film: "Shree 420", year: 1955, hint: "Raj Kapoor walks the road with a bundle", src: "pdf" },
  { id: "saat-samundar-paar", cat: "song", clue: "7️⃣ + 🌊 + 🏃‍♀️", answer: "Saat Samundar Paar", film: "Vishwatma", year: 1992, hint: "Divya Bharti's dance number", src: "pdf" },
  { id: "ek-ladki-ko-dekha", cat: "song", clue: "1️⃣ + 💃 + 👁️ = 😇", answer: "Ek Ladki Ko Dekha", film: "1942: A Love Story", year: 1994, hint: "Anil Kapoor sees Manisha Koirala", src: "pdf" },
  { id: "yeh-kaali-kaali-aankhen", cat: "song", clue: "👉 + ⚫ + ⚫ + 👀", answer: "Yeh Kaali Kaali Aankhen", film: "Baazigar", year: 1993, hint: "Shah Rukh Khan, Kajol, a car and a bonnet", src: "pdf" },
  { id: "beedi", cat: "song", clue: "🚬 + ❤️ + 🔥", answer: "Beedi", film: "Omkara", year: 2006, hint: "Bipasha Basu, a village night, Gulzar's words", src: "pdf" },
  { id: "tu-cheez-badi-hai", cat: "song", clue: "2️⃣ + 🧀 = 👌👌", answer: "Tu Cheez Badi Hai Mast Mast", film: "Mohra", year: 1994, hint: "Akshay Kumar and Raveena Tandon", src: "pdf" },
  { id: "dil-to-bachcha-hai-ji", cat: "song", clue: "❤️ = 👶", answer: "Dil To Bachcha Hai Ji", film: "Ishqiya", year: 2010, hint: "Naseeruddin Shah falls in love again", src: "pdf" },
  { id: "selfie-le-le-re", cat: "song", clue: "🤳", answer: "Selfie Le Le Re", film: "Bajrangi Bhaijaan", year: 2015, hint: "Salman Khan dances with a crowd", src: "pdf" },
  { id: "tip-tip-barsa-paani", cat: "song", clue: "💧 × 💧 = 🔥", answer: "Tip Tip Barsa Paani", film: "Mohra", year: 1994, hint: "Raveena Tandon in a yellow saree, in the rain", src: "pdf" },
  { id: "chal-chal-chal-mere-haathi", cat: "song", clue: "🚶 🚶 🚶 🐘", answer: "Chal Chal Chal Mere Haathi", film: "Haathi Mere Saathi", year: 1971, hint: "Rajesh Khanna and his elephant friends", src: "pdf" },
  { id: "kitaben-bahut-si", cat: "song", clue: "📕 📖 🤓 👉", answer: "Kitaben Bahut Si", film: "Baazigar", year: 1993, hint: "Shah Rukh Khan teases Shilpa Shetty", src: "pdf" },
  { id: "phool-tumhe-bheja-hai", cat: "song", clue: "🌺 👉 ✉️ ❤️", answer: "Phool Tumhe Bheja Hai Khat Mein", film: "Saraswatichandra", year: 1968, hint: "A love letter, sung by Lata and Mukesh", src: "pdf" },
  { id: "kate-nahin-kat-te", cat: "song", clue: "✂️ ❌ ✂️ ☀️ 🌙", answer: "Kate Nahin Kat Te", film: "Mr. India", year: 1987, hint: "Sridevi in a blue saree, with an invisible man", src: "pdf" },
  { id: "ek-main-aur-ek-tu", cat: "song", clue: "☝️🙋‍♂️ & ☝️👉 , 👫🤝", answer: "Ek Main Aur Ek Tu", film: "Khel Khel Mein", year: 1975, hint: "Rishi Kapoor and Neetu Singh", src: "pdf" },
  { id: "aankh-marey", cat: "song", clue: "😉 + 👩 + 😉", answer: "Aankh Marey", film: "Simmba", year: 2018, hint: "Ranveer Singh's remake of a 1996 hit", src: "pdf" },

  // ── New songs ──
  { id: "chaiyya-chaiyya", cat: "song", clue: "⛱️⛱️ + 🚂", answer: "Chaiyya Chaiyya", film: "Dil Se..", year: 1998, hint: "Danced on the roof of a moving train", src: "new" },
  { id: "kajra-re", cat: "song", clue: "🖤👁️ + 💃", answer: "Kajra Re", film: "Bunty Aur Babli", year: 2005, hint: "Aishwarya with Abhishek and Amitabh Bachchan", src: "new" },
  { id: "munni-badnaam-hui", cat: "song", clue: "👧 + 📰👎", answer: "Munni Badnaam Hui", film: "Dabangg", year: 2010, hint: "Malaika Arora, with Salman Khan", src: "new" },
  { id: "mehndi-laga-ke-rakhna", cat: "song", clue: "🌿✋ + 👰", answer: "Mehndi Laga Ke Rakhna", film: "Dilwale Dulhania Le Jayenge", year: 1995, hint: "Every wedding sangeet plays it", src: "new" },
  { id: "tujhe-dekha-to", cat: "song", clue: "👉👀 + 💡", answer: "Tujhe Dekha To", film: "Dilwale Dulhania Le Jayenge", year: 1995, hint: "Mustard fields, Raj and Simran", src: "new" },
  { id: "mere-sapno-ki-rani", cat: "song", clue: "☝️ + 💭 + 👸", answer: "Mere Sapno Ki Rani", film: "Aradhana", year: 1969, hint: "Rajesh Khanna in an open jeep, a toy train alongside", src: "new" },
  { id: "pardesi-pardesi", cat: "song", clue: "✈️🧳 + ✈️🧳 + 🚫🚶", answer: "Pardesi Pardesi", film: "Raja Hindustani", year: 1996, hint: "Aamir Khan and Karisma Kapoor", src: "new" },
  { id: "ek-do-teen", cat: "song", clue: "1️⃣ 2️⃣ 3️⃣", answer: "Ek Do Teen", film: "Tezaab", year: 1988, hint: "Madhuri Dixit counts on stage", src: "new" },
  { id: "tum-hi-ho", cat: "song", clue: "👉 + ☝️", answer: "Tum Hi Ho", film: "Aashiqui 2", year: 2013, hint: "Arijit Singh, a singer and his love", src: "new" },
  { id: "kala-chashma", cat: "song", clue: "⚫ + 🕶️", answer: "Kala Chashma", film: "Baar Baar Dekho", year: 2016, hint: "Sidharth Malhotra and Katrina Kaif", src: "new" },
  { id: "badtameez-dil", cat: "song", clue: "😝 + ❤️", answer: "Badtameez Dil", film: "Yeh Jawaani Hai Deewani", year: 2013, hint: "Ranbir Kapoor at a wedding", src: "new" },
  { id: "chikni-chameli", cat: "song", clue: "✨ + 🌼", answer: "Chikni Chameli", film: "Agneepath", year: 2012, hint: "Katrina Kaif's dance number", src: "new" },
  { id: "london-thumakda", cat: "song", clue: "💂🇬🇧 + 💃", answer: "London Thumakda", film: "Queen", year: 2014, hint: "Kangana Ranaut's wedding dance", src: "new" },
  { id: "desi-girl", cat: "song", clue: "🇮🇳 + 👧", answer: "Desi Girl", film: "Dostana", year: 2008, hint: "Priyanka Chopra in Miami", src: "new" },
  { id: "hawa-hawai", cat: "song", clue: "💨 + 💨", answer: "Hawa Hawai", film: "Mr. India", year: 1987, hint: "Sridevi in a glittering costume", src: "new" },
  { id: "chura-liya-hai-tumne", cat: "song", clue: "🦹 + ❤️ + 👉", answer: "Chura Liya Hai Tumne", film: "Yaadon Ki Baaraat", year: 1973, hint: "Asha Bhosle, and a glass tapped with a spoon", src: "new" },
  { id: "chaand-chhupa-badal-mein", cat: "song", clue: "🌙 + 🙈 + ☁️", answer: "Chaand Chhupa Badal Mein", film: "Hum Dil De Chuke Sanam", year: 1999, hint: "Salman Khan and Aishwarya Rai on a terrace", src: "new" },
  { id: "yeh-dosti", cat: "song", clue: "🤝 + 🚫 + 💔", answer: "Yeh Dosti", film: "Sholay", year: 1975, hint: "Jai and Veeru on a motorbike with a sidecar", src: "new" },
  { id: "hum-tum-ek-kamre-mein", cat: "song", clue: "👫 + 1️⃣ + 🚪🔒", answer: "Hum Tum Ek Kamre Mein Band Ho", film: "Bobby", year: 1973, hint: "Rishi Kapoor and Dimple Kapadia", src: "new" },
  { id: "barso-re", cat: "song", clue: "🌧️ + 🌧️", answer: "Barso Re", film: "Guru", year: 2007, hint: "Aishwarya Rai dances in the monsoon", src: "new" },

  // ── New movies ──
  { id: "golmaal", cat: "movie", clue: "⭕ + 💰", answer: "Golmaal", year: 1979, hint: "Amol Palekar, and a moustache that matters", src: "new" },
  { id: "hera-pheri", cat: "movie", clue: "💎 + 🔄", answer: "Hera Pheri", year: 2000, hint: "Raju, Shyam and Baburao", src: "new" },
  { id: "do-aankhen-barah-haath", cat: "movie", clue: "2️⃣👁️ + 1️⃣2️⃣✋", answer: "Do Aankhen Barah Haath", year: 1957, hint: "V. Shantaram, a jailer and six prisoners", src: "new" },
  { id: "andhadhun", cat: "movie", clue: "🕶️🦯 + 🎵", answer: "Andhadhun", year: 2018, hint: "Ayushmann Khurrana plays piano, or does he see?", src: "new" },
  { id: "kuch-kuch-hota-hai", cat: "movie", clue: "🤏🤏 + 💓", answer: "Kuch Kuch Hota Hai", year: 1998, hint: "Rahul, Anjali and Tina", src: "new" },
  { id: "ddlj", cat: "movie", clue: "❤️👨 + 👰 + 🚂", answer: "Dilwale Dulhania Le Jayenge", year: 1995, hint: "Raj, Simran, and a train leaving Punjab", src: "new" },
  { id: "k3g", cat: "movie", clue: "🔁😀 + 🔁😢", answer: "Kabhi Khushi Kabhie Gham", year: 2001, hint: "\"It's all about loving your family\"", src: "new" },
  { id: "sholay", cat: "movie", clue: "🔥🔥 + 🤠🤠", answer: "Sholay", year: 1975, hint: "Gabbar Singh, Jai and Veeru", src: "new" },
  { id: "lagaan", cat: "movie", clue: "🏏 + 🌧️❌ + 💰", answer: "Lagaan", year: 2001, hint: "Villagers play cricket to cancel a tax", src: "new" },
  { id: "3-idiots", cat: "movie", clue: "3️⃣ + 🤪", answer: "3 Idiots", year: 2009, hint: "\"All is well\"", src: "new" },
  { id: "taare-zameen-par", cat: "movie", clue: "⭐⭐ + 🌏", answer: "Taare Zameen Par", year: 2007, hint: "Ishaan, and an art teacher who understands", src: "new" },
  { id: "chak-de-india", cat: "movie", clue: "🏑 + 🇮🇳", answer: "Chak De! India", year: 2007, hint: "Shah Rukh Khan coaches a women's team", src: "new" },
  { id: "kal-ho-naa-ho", cat: "movie", clue: "📅➡️ + ✅❌", answer: "Kal Ho Naa Ho", year: 2003, hint: "Aman, Naina and Rohit in New York", src: "new" },
  { id: "mr-india", cat: "movie", clue: "👨 + 🇮🇳 + ⌚", answer: "Mr. India", year: 1987, hint: "\"Mogambo khush hua\"", src: "new" },
  { id: "dhoom", cat: "movie", clue: "💥 + 🏍️", answer: "Dhoom", year: 2004, hint: "Bike thieves, and a cop played by Abhishek Bachchan", src: "new" },
  { id: "padosan", cat: "movie", clue: "🏠↔️🏠 + 👩", answer: "Padosan", year: 1968, hint: "Sunil Dutt, Kishore Kumar and Mehmood", src: "new" },
  { id: "chalti-ka-naam-gaadi", cat: "movie", clue: "🏃 + 📛 + 🚗", answer: "Chalti Ka Naam Gaadi", year: 1958, hint: "Three Ganguly brothers and a garage", src: "new" },
  { id: "ek-tha-tiger", cat: "movie", clue: "1️⃣ + 🐅", answer: "Ek Tha Tiger", year: 2012, hint: "Salman Khan as a spy", src: "new" },
  { id: "munna-bhai-mbbs", cat: "movie", clue: "👦 + 👨‍⚕️ + 🤗", answer: "Munna Bhai M.B.B.S.", year: 2003, hint: "Jaadu ki jhappi", src: "new" },
  { id: "queen", cat: "movie", clue: "👑 + 🇫🇷", answer: "Queen", year: 2014, hint: "Kangana Ranaut goes on her honeymoon alone", src: "new" },
  { id: "mother-india", cat: "movie", clue: "👩‍👦 + 🇮🇳", answer: "Mother India", year: 1957, hint: "Nargis, and an Oscar nomination", src: "new" },
  { id: "chennai-express", cat: "movie", clue: "🛕🌴 + 🚄", answer: "Chennai Express", year: 2013, hint: "Rahul boards the wrong train with Meenamma", src: "new" },
  { id: "hum-saath-saath-hain", cat: "movie", clue: "👨‍👩‍👧‍👦 + 🤝", answer: "Hum Saath-Saath Hain", year: 1999, hint: "A big joint family, by Sooraj Barjatya", src: "new" },
  { id: "badhaai-ho", cat: "movie", clue: "🎉 + 🤰👵", answer: "Badhaai Ho", year: 2018, hint: "Grown-up sons learn their mother is expecting", src: "new" },
  { id: "gully-boy", cat: "movie", clue: "🛣️ + 👦 + 🎤", answer: "Gully Boy", year: 2019, hint: "Ranveer Singh raps in Dharavi", src: "new" },
  { id: "barfi", cat: "movie", clue: "🍬", answer: "Barfi!", year: 2012, hint: "Ranbir Kapoor and Priyanka Chopra, in Darjeeling", src: "new" },
  { id: "om-shanti-om", cat: "movie", clue: "🕉️ + 🕊️ + 🕉️", answer: "Om Shanti Om", year: 2007, hint: "Shah Rukh Khan is reborn as a film star", src: "new" },
  { id: "kaho-naa-pyaar-hai", cat: "movie", clue: "🗣️ + 🚫 + 💏", answer: "Kaho Naa... Pyaar Hai", year: 2000, hint: "Hrithik Roshan's first film", src: "new" },
  { id: "mughal-e-azam", cat: "movie", clue: "👑 + 💃 + 🧱", answer: "Mughal-e-Azam", year: 1960, hint: "Salim and Anarkali", src: "new" },
  { id: "dil-chahta-hai", cat: "movie", clue: "❤️ + 🤲", answer: "Dil Chahta Hai", year: 2001, hint: "Three friends, a Goa trip", src: "new" },
  { id: "bajrangi-bhaijaan", cat: "movie", clue: "🐒🚩 + 👨 + 👧", answer: "Bajrangi Bhaijaan", year: 2015, hint: "Salman Khan takes a lost girl home to Pakistan", src: "new" }
];
