/*
  Dumb Charades — title list
  --------------------------
  One title per line inside each list. To add one, copy a line and change it.

  ADULT_FILMS   [title, level]          level: 1 easy (everyone knows it), 2 medium, 3 tough or classic
  ADULT_SONGS   [title, film, level]
  KIDS          [title, kind]           kind: animal, bird, action, job, sport, film

  The game also adds every film and song answer from the Bollywood Emoji Quiz
  (emojiquiz/questions.js) as medium titles, so new quiz questions show up here too.
  Keep titles family-friendly: kids play this.
*/
window.CHARADES_TITLES = {
  ADULT_FILMS: [
    // ── easy: hits almost everyone has seen ──
    ["Sholay", 1], ["Dilwale Dulhania Le Jayenge", 1], ["Kuch Kuch Hota Hai", 1], ["3 Idiots", 1], ["Lagaan", 1],
    ["Dangal", 1], ["PK", 1], ["Kabhi Khushi Kabhie Gham", 1], ["Don", 1], ["Kal Ho Naa Ho", 1],
    ["Chak De India", 1], ["Taare Zameen Par", 1], ["Munna Bhai MBBS", 1], ["Hum Aapke Hain Koun", 1], ["Bajrangi Bhaijaan", 1],
    ["Dhoom", 1], ["Krrish", 1], ["Koi Mil Gaya", 1], ["Om Shanti Om", 1], ["Main Hoon Na", 1],
    ["Jab We Met", 1], ["Zindagi Na Milegi Dobara", 1], ["Yeh Jawaani Hai Deewani", 1], ["Queen", 1], ["Baahubali", 1],
    ["RRR", 1], ["Pathaan", 1], ["Jawan", 1], ["Gadar", 1], ["Hera Pheri", 1],
    ["Golmaal", 1], ["Chennai Express", 1], ["Dabangg", 1], ["Singham", 1], ["Sultan", 1],
    ["Stree", 1], ["Bhool Bhulaiyaa", 1], ["Welcome", 1], ["Housefull", 1], ["Rang De Basanti", 1],
    ["Gully Boy", 1], ["Drishyam", 1], ["Uri", 1], ["Shershaah", 1], ["Toilet Ek Prem Katha", 1],
    ["Padman", 1], ["12th Fail", 1], ["Rocky Aur Rani Kii Prem Kahaani", 1], ["Brahmastra", 1], ["My Name Is Khan", 1],
    ["Ghajini", 1], ["Bhaag Milkha Bhaag", 1], ["MS Dhoni The Untold Story", 1], ["Rab Ne Bana Di Jodi", 1], ["Tiger Zinda Hai", 1],
    ["Kabir Singh", 1], ["Animal", 1], ["Chhichhore", 1], ["Super 30", 1], ["Mission Mangal", 1],
    ["Devdas", 1], ["Padmaavat", 1], ["Bajirao Mastani", 1], ["Lage Raho Munna Bhai", 1], ["Barfi", 1],
    // ── medium: 90s and 2000s favourites ──
    ["Dil Chahta Hai", 2], ["Andaz Apna Apna", 2], ["Jodhaa Akbar", 2], ["Swades", 2], ["Piku", 2],
    ["Andhadhun", 2], ["Airlift", 2], ["Baby", 2], ["Kesari", 2], ["Sooryavanshi", 2],
    ["Hum Saath Saath Hain", 2], ["Mohabbatein", 2], ["Kabhi Alvida Naa Kehna", 2], ["Veer-Zaara", 2], ["Fanaa", 2],
    ["Black", 2], ["Sanju", 2], ["Mary Kom", 2], ["Jaane Tu Ya Jaane Na", 2], ["Wake Up Sid", 2],
    ["Tamasha", 2], ["Rockstar", 2], ["Jab Tak Hai Jaan", 2], ["Race", 2], ["Ek Tha Tiger", 2],
    ["Tanu Weds Manu", 2], ["Badhaai Ho", 2], ["Kahaani", 2], ["Border", 2], ["Karan Arjun", 2],
    ["Baazigar", 2], ["Darr", 2], ["Dil To Pagal Hai", 2], ["Rangeela", 2], ["Dil Se", 2],
    ["Taal", 2], ["Hum Dil De Chuke Sanam", 2], ["Kaho Naa Pyaar Hai", 2], ["Mohra", 2], ["Mr. India", 2],
    ["Qayamat Se Qayamat Tak", 2], ["Maine Pyar Kiya", 2], ["Tezaab", 2], ["Ram Lakhan", 2], ["Khalnayak", 2],
    ["Satya", 2], ["Company", 2], ["Dil", 2], ["Raazi", 2], ["Lootera", 3],
    // ── tough: classics and cult films ──
    ["Mughal-e-Azam", 3], ["Mother India", 3], ["Deewaar", 3], ["Anand", 3], ["Guide", 3],
    ["Pyaasa", 3], ["Shree 420", 3], ["Awaara", 3], ["Bobby", 3], ["Zanjeer", 3],
    ["Amar Akbar Anthony", 3], ["Chupke Chupke", 3], ["Padosan", 3], ["Chalti Ka Naam Gaadi", 3], ["Naya Daur", 3],
    ["Kaagaz Ke Phool", 3], ["Pakeezah", 3], ["Umrao Jaan", 3], ["Silsila", 3], ["Trishul", 3],
    ["Namak Halaal", 3], ["Gangs of Wasseypur", 3], ["Masaan", 3], ["Haider", 3], ["Omkara", 3],
    ["Jaane Bhi Do Yaaro", 3], ["Teesri Manzil", 3], ["Aradhana", 3], ["Kati Patang", 3], ["Abhimaan", 3],
    ["Bawarchi", 3], ["Khoobsurat", 3], ["Ijaazat", 3], ["Masoom", 3], ["Chashme Buddoor", 3],
    ["Angoor", 3], ["Do Bigha Zamin", 3], ["Madhumati", 3], ["Jewel Thief", 3], ["Waqt", 3],
    ["Upkar", 3], ["Roti Kapda Aur Makaan", 3], ["Kranti", 3], ["Coolie", 3], ["Agneepath", 3],
    ["Shahenshah", 3], ["Sadma", 3], ["Kaala Patthar", 3], ["Mr. and Mrs. 55", 3]
  ],

  ADULT_SONGS: [
    ["Chaiyya Chaiyya", "Dil Se", 1], ["Tujhe Dekha To", "Dilwale Dulhania Le Jayenge", 1], ["Lungi Dance", "Chennai Express", 1],
    ["Ek Do Teen", "Tezaab", 1], ["Yeh Dosti", "Sholay", 1], ["Badtameez Dil", "Yeh Jawaani Hai Deewani", 1],
    ["Kajra Re", "Bunty Aur Babli", 1], ["Desi Girl", "Dostana", 1], ["Kun Faya Kun", "Rockstar", 2],
    ["Chak De India", "Chak De India", 1], ["Masakali", "Delhi-6", 2], ["Tum Hi Ho", "Aashiqui 2", 1],
    ["Gerua", "Dilwale", 2], ["Kesariya", "Brahmastra", 1], ["Naatu Naatu", "RRR", 1],
    ["Jhoome Jo Pathaan", "Pathaan", 1], ["Malhari", "Bajirao Mastani", 2], ["Ghoomar", "Padmaavat", 1],
    ["Dola Re Dola", "Devdas", 1], ["Mehndi Laga Ke Rakhna", "Dilwale Dulhania Le Jayenge", 1], ["Shava Shava", "Kabhi Khushi Kabhie Gham", 1],
    ["Bole Chudiyan", "Kabhi Khushi Kabhie Gham", 1], ["Kuch Kuch Hota Hai", "Kuch Kuch Hota Hai", 1], ["Dil To Pagal Hai", "Dil To Pagal Hai", 1],
    ["Koi Mil Gaya", "Kuch Kuch Hota Hai", 1], ["Tujhe Yaad Na Meri Aayi", "Kuch Kuch Hota Hai", 2], ["Kal Ho Naa Ho", "Kal Ho Naa Ho", 1],
    ["It's the Time to Disco", "Kal Ho Naa Ho", 2], ["Pehla Nasha", "Jo Jeeta Wohi Sikandar", 2], ["Didi Tera Devar Deewana", "Hum Aapke Hain Koun", 2],
    ["Tujh Mein Rab Dikhta Hai", "Rab Ne Bana Di Jodi", 2], ["Ainvayi Ainvayi", "Band Baaja Baaraat", 2], ["Balam Pichkari", "Yeh Jawaani Hai Deewani", 1],
    ["London Thumakda", "Queen", 1], ["Gallan Goodiyaan", "Dil Dhadakne Do", 2], ["Kar Gayi Chull", "Kapoor & Sons", 2],
    ["Zingaat", "Dhadak", 2], ["Senorita", "Zindagi Na Milegi Dobara", 2], ["Dhoom Machale", "Dhoom", 1],
    ["Kabira", "Yeh Jawaani Hai Deewani", 2], ["Channa Mereya", "Ae Dil Hai Mushkil", 2], ["Apna Time Aayega", "Gully Boy", 1],
    ["Kala Chashma", "Baar Baar Dekho", 1], ["Swag Se Swagat", "Tiger Zinda Hai", 1], ["Ilahi", "Yeh Jawaani Hai Deewani", 2],
    ["Dilbaro", "Raazi", 2], ["Chammak Challo", "Ra.One", 1], ["Phir Bhi Dil Hai Hindustani", "Phir Bhi Dil Hai Hindustani", 2],
    ["Yeh Jo Desh Hai Tera", "Swades", 2], ["Dard-e-Disco", "Om Shanti Om", 2], ["Tune Maari Entriyaan", "Gunday", 2],
    ["Ghungroo", "War", 2], ["Jai Jai Shivshankar", "War", 2], ["Tera Ban Jaunga", "Kabir Singh", 2],
    ["Raataan Lambiyan", "Shershaah", 1], ["What Jhumka", "Rocky Aur Rani Kii Prem Kahaani", 1], ["Chaleya", "Jawan", 1],
    ["Mauja Hi Mauja", "Jab We Met", 1], ["Radha Kaise Na Jale", "Lagaan", 2], ["Taal Se Taal Mila", "Taal", 2],
    ["Jiya Jale", "Dil Se", 2], ["Main Hoon Na", "Main Hoon Na", 2], ["Nagada Sang Dhol", "Goliyon Ki Raasleela Ram-Leela", 2],
    ["Pal Pal Dil Ke Paas", "Blackmail", 3], ["Mere Sapno Ki Rani", "Aradhana", 3], ["Zindagi Ek Safar Hai Suhana", "Andaz", 3],
    ["Chura Liya Hai Tumne Jo Dil Ko", "Yaadon Ki Baaraat", 3], ["Mehbooba Mehbooba", "Sholay", 2], ["Lag Ja Gale", "Woh Kaun Thi?", 3],
    ["Pyar Hua Iqrar Hua", "Shree 420", 3], ["Mera Naam Chin Chin Chu", "Howrah Bridge", 3], ["O Haseena Zulfon Wali", "Teesri Manzil", 3],
    ["Aao Twist Karein", "Bhoot Bungla", 3], ["Tamma Tamma Loge", "Thanedaar", 3], ["Hawa Hawai", "Mr. India", 2],
    ["Ek Ladki Bheegi Bhaagi Si", "Chalti Ka Naam Gaadi", 3], ["Eena Meena Deeka", "Aasha", 3], ["Ajeeb Dastaan Hai Yeh", "Dil Apna Aur Preet Parai", 3],
    ["Aaj Kal Tere Mere Pyar Ke Charche", "Brahmachari", 3], ["Bachna Ae Haseeno", "Hum Kisise Kum Naheen", 3], ["Yamma Yamma", "Shaan", 3]
  ],

  KIDS: [
    // animals
    ["Elephant", "animal"], ["Monkey", "animal"], ["Lion", "animal"], ["Tiger", "animal"], ["Snake", "animal"],
    ["Kangaroo", "animal"], ["Penguin", "animal"], ["Giraffe", "animal"], ["Crocodile", "animal"], ["Rabbit", "animal"],
    ["Frog", "animal"], ["Cat", "animal"], ["Dog", "animal"], ["Cow", "animal"], ["Horse", "animal"],
    ["Fish", "animal"], ["Butterfly", "animal"], ["Spider", "animal"], ["Bear", "animal"], ["Camel", "animal"],
    ["Donkey", "animal"], ["Goat", "animal"], ["Dolphin", "animal"], ["Shark", "animal"], ["Octopus", "animal"],
    ["Crab", "animal"], ["Turtle", "animal"], ["Bat", "animal"], ["Squirrel", "animal"], ["Mouse", "animal"],
    ["Zebra", "animal"], ["Deer", "animal"], ["Ant", "animal"], ["Bee", "animal"], ["Mosquito", "animal"],
    ["Gorilla", "animal"], ["Snail", "animal"], ["Caterpillar", "animal"], ["Jellyfish", "animal"], ["Dinosaur", "animal"],
    // Indian birds
    ["Peacock", "bird"], ["Parrot", "bird"], ["Crow", "bird"], ["Sparrow", "bird"], ["Owl", "bird"],
    ["Woodpecker", "bird"], ["Kingfisher", "bird"], ["Eagle", "bird"], ["Flamingo", "bird"], ["Pigeon", "bird"],
    ["Hornbill", "bird"], ["Mynah", "bird"], ["Koel", "bird"], ["Heron", "bird"], ["Vulture", "bird"],
    ["Duck", "bird"], ["Rooster", "bird"], ["Hen", "bird"], ["Sarus Crane", "bird"], ["Weaver Bird", "bird"],
    ["Hoopoe", "bird"], ["Kite", "bird"], ["Bulbul", "bird"],
    // everyday actions
    ["Brushing your teeth", "action"], ["Taking a bath", "action"], ["Riding a bicycle", "action"], ["Flying a kite", "action"],
    ["Eating a mango", "action"], ["Eating golgappa", "action"], ["Making rotis", "action"], ["Combing your hair", "action"],
    ["Tying shoelaces", "action"], ["Sneezing", "action"], ["Yawning", "action"], ["Climbing a tree", "action"],
    ["Skipping rope", "action"], ["Talking on the phone", "action"], ["Taking a selfie", "action"], ["Driving a car", "action"],
    ["Blowing up a balloon", "action"], ["Blowing out birthday candles", "action"], ["Cutting a cake", "action"], ["Opening an umbrella", "action"],
    ["Reading a book", "action"], ["Doing homework", "action"], ["Watering plants", "action"], ["Ironing clothes", "action"],
    ["Sweeping the floor", "action"], ["Doing yoga", "action"], ["Eating ice cream", "action"], ["Drinking hot chai", "action"],
    ["Carrying a heavy school bag", "action"], ["Walking a dog", "action"], ["Catching a fish", "action"], ["Playing the guitar", "action"],
    ["Playing the drums", "action"], ["Playing video games", "action"], ["Flying like a superhero", "action"], ["Stepping on a toy", "action"],
    ["Waiting for the bus", "action"], ["Playing Holi", "action"], ["Lighting a diya", "action"], ["Feeling very cold", "action"],
    // jobs
    ["Doctor", "job"], ["Teacher", "job"], ["Police officer", "job"], ["Firefighter", "job"], ["Chef", "job"],
    ["Pilot", "job"], ["Farmer", "job"], ["Dentist", "job"], ["Barber", "job"], ["Magician", "job"],
    ["Photographer", "job"], ["Astronaut", "job"], ["Postman", "job"], ["Tailor", "job"], ["Painter", "job"],
    ["Waiter", "job"], ["Traffic police", "job"], ["Delivery person", "job"], ["Carpenter", "job"], ["Plumber", "job"],
    ["Security guard", "job"], ["Clown", "job"], ["Bus driver", "job"], ["Scientist", "job"],
    // sports and games
    ["Cricket", "sport"], ["Football", "sport"], ["Badminton", "sport"], ["Tennis", "sport"], ["Swimming", "sport"],
    ["Kabaddi", "sport"], ["Kho-kho", "sport"], ["Boxing", "sport"], ["Archery", "sport"], ["Basketball", "sport"],
    ["Hockey", "sport"], ["Table tennis", "sport"], ["Skating", "sport"], ["Golf", "sport"], ["Weightlifting", "sport"],
    ["High jump", "sport"], ["Bowling", "sport"], ["Carrom", "sport"], ["Chess", "sport"], ["Surfing", "sport"],
    ["Skiing", "sport"], ["Gymnastics", "sport"], ["Karate", "sport"],
    // films and cartoons
    ["The Lion King", "film"], ["The Jungle Book", "film"], ["Frozen", "film"], ["Finding Nemo", "film"], ["Toy Story", "film"],
    ["Cars", "film"], ["Kung Fu Panda", "film"], ["Shrek", "film"], ["Madagascar", "film"], ["Ice Age", "film"],
    ["Minions", "film"], ["Spider-Man", "film"], ["Harry Potter", "film"], ["Moana", "film"], ["Coco", "film"],
    ["Inside Out", "film"], ["Up", "film"], ["Zootopia", "film"], ["The Incredibles", "film"], ["Home Alone", "film"],
    ["Jurassic Park", "film"], ["Koi Mil Gaya", "film"], ["Taare Zameen Par", "film"], ["Chillar Party", "film"], ["Stanley Ka Dabba", "film"],
    ["Chhota Bheem", "film"], ["Motu Patlu", "film"], ["Doraemon", "film"], ["Tom and Jerry", "film"], ["Peppa Pig", "film"],
    ["Shin-chan", "film"], ["Mr. Bean", "film"], ["Ben 10", "film"], ["Oggy and the Cockroaches", "film"], ["Krrish", "film"],
    ["Bhoothnath", "film"]
  ]
};
