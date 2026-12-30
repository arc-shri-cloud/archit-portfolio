/*
  Dumb Charades — title list
  --------------------------
  One title per line inside each list. To add one, copy a line and change it.

  ADULT_FILMS      Bollywood films: [title, level]   level: 1 easy (everyone knows it), 2 medium, 3 tough or classic
  HOLLYWOOD_FILMS  Hollywood films: [title, level]
  KIDS          [title, kind]           kind: animal, bird, action, job, sport, film

  The game also adds every film answer from the Bollywood Emoji Quiz
  (emojiquiz/questions.js) as a medium Bollywood title, so new quiz films show up here too.
  Film names only, no songs.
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
    ["Shahenshah", 3], ["Sadma", 3], ["Kaala Patthar", 3], ["Mr. and Mrs. 55", 3],
    // ── added 30 Dec 2026 ──
    ["Kick", 1], ["Ready", 1], ["Bodyguard", 1], ["Wanted", 1], ["Dhamaal", 1],
    ["Phir Hera Pheri", 1], ["War", 1], ["Fighter", 1], ["Raees", 1], ["Fan", 1],
    ["Hindi Medium", 1], ["Jolly LLB", 1], ["OMG Oh My God", 1], ["Special 26", 1], ["Fukrey", 1],
    ["Student of the Year", 1], ["Aashiqui 2", 1], ["Dunki", 1], ["Laapataa Ladies", 1], ["Judwaa", 1],
    ["Hum Tum", 2], ["Salaam Namaste", 2], ["Bunty Aur Babli", 2], ["Rock On", 2], ["Delhi Belly", 2],
    ["Kai Po Che", 2], ["English Vinglish", 2], ["Vicky Donor", 2], ["Bareilly Ki Barfi", 2], ["Pardes", 2],
    ["Jo Jeeta Wohi Sikandar", 2], ["Raja Hindustani", 2], ["Sarfarosh", 2], ["Chandni", 3], ["Lamhe", 3],
    ["Tumbbad", 3], ["A Wednesday", 3], ["Udaan", 3], ["Talvar", 3], ["Dum Laga Ke Haisha", 3]
  ],

  HOLLYWOOD_FILMS: [
    // ── easy ──
    ["Titanic", 1], ["Avatar", 1], ["Jurassic Park", 1], ["The Lion King", 1], ["Home Alone", 1],
    ["Harry Potter", 1], ["Spider-Man", 1], ["Batman", 1], ["Superman", 1], ["Iron Man", 1],
    ["Avengers", 1], ["Frozen", 1], ["Toy Story", 1], ["Finding Nemo", 1], ["Jaws", 1],
    ["Star Wars", 1], ["Pirates of the Caribbean", 1], ["The Jungle Book", 1], ["Kung Fu Panda", 1], ["Shrek", 1],
    ["Mission Impossible", 1], ["Fast and Furious", 1], ["Transformers", 1], ["Black Panther", 1], 
    ["King Kong", 1], ["Godzilla", 1], ["Mr. Bean's Holiday", 1], ["The Mummy", 1], ["Minions", 1],
    ["Ice Age", 1], ["Madagascar", 1], ["Barbie", 1], ["Aladdin", 1], ["Cinderella", 1],
    ["Beauty and the Beast", 1], ["Ratatouille", 2], ["Moana", 1], ["Night at the Museum", 1], ["Men in Black", 1],
    // ── medium ──
    ["The Matrix", 2], ["Inception", 2], ["Interstellar", 2], ["The Dark Knight", 2], ["Gladiator", 2],
    ["Forrest Gump", 2], ["The Terminator", 2], ["Rocky", 2], ["Top Gun", 2], ["Ghostbusters", 2],
    ["Back to the Future", 2], ["Indiana Jones", 2], ["E.T.", 2], ["The Lord of the Rings", 2], ["The Hunger Games", 2],
    ["Twilight", 2], ["Mamma Mia", 2], ["The Karate Kid", 2], ["Mrs. Doubtfire", 2], ["The Mask", 2],
    ["Life of Pi", 2], ["Jumanji", 2], ["Oppenheimer", 2], ["Joker", 2], ["Dune", 2],
    ["Cast Away", 2], ["The Truman Show", 2], ["Pretty Woman", 2], ["Grease", 2],
    ["Speed", 2], ["Armageddon", 2], ["Independence Day", 2], ["The Day After Tomorrow", 2], ["Tarzan", 2],
    ["Charlie and the Chocolate Factory", 2], ["The Lego Movie", 2], ["Up", 2], ["Inside Out", 2], ["Coco", 2],
    // ── tough and classics ──
    ["The Godfather", 3], ["Casablanca", 3], ["Psycho", 3], ["Gone with the Wind", 3], ["The Sound of Music", 3],
    ["Singin' in the Rain", 3], ["The Wizard of Oz", 3], ["Ben-Hur", 3], ["Jurassic World", 2], ["Pulp Fiction", 3],
    ["Fight Club", 3], ["The Shawshank Redemption", 3], ["Schindler's List", 3], ["Taxi Driver", 3], ["Apocalypse Now", 3],
    ["Raging Bull", 3], ["The Silence of the Lambs", 3], ["Modern Times", 3], ["The Great Dictator", 3],
    ["Lawrence of Arabia", 3], ["Some Like It Hot", 3], ["Dr. Strangelove", 3], ["A Clockwork Orange", 3], ["Alien", 3],
    ["The Exorcist", 3], ["Rear Window", 3], ["Edward Scissorhands", 3], ["The Usual Suspects", 3], ["Memento", 3],
    ["Gravity", 3], ["The Revenant", 3], ["La La Land", 3], ["Citizen Kane", 3], ["Everything Everywhere All at Once", 3],
    // ── added 30 Dec 2026 ──
    ["Despicable Me", 1], ["Tangled", 1], ["Zootopia", 1], ["The Incredibles", 1], ["Thor", 1],
    ["Captain America", 1], ["Wonder Woman", 1], ["Deadpool", 2], ["Guardians of the Galaxy", 2], ["John Wick", 2],
    ["Die Hard", 2], ["Mad Max", 2], ["Rambo", 2], ["Braveheart", 3], ["Kill Bill", 3]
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
