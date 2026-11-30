/**
 * Backend-only seed data for the current user and 32 discoverable profiles.
 *
 * Frontend ids ("current-user", "p-01", ...) are kept as frontendId so the
 * database can use stable integer primary keys while the data stays traceable
 * back to the original profile records.
 *
 * likedYou is private: it is only used by the seeder to create incoming
 * LIKE rows in Swipes. It must never be returned by any API.
 */

const currentUser = {
  "id": 1,
  "frontendId": "current-user",
  "name": "Suman",
  "age": 25,
  "image": "https://i.pravatar.cc/512?img=1",
  "bio": "Building things on the internet, chasing good coffee and better sunsets.",
  "city": "Kathmandu, Nepal",
  "college": "Tribhuvan University",
  "interests": [
    "Coffee",
    "Travel",
    "Music",
    "Photography",
    "Tech"
  ]
};

const profiles = [
  {
    "id": 2,
    "frontendId": "p-01",
    "name": "Rahul",
    "age": 27,
    "image": "https://images.unsplash.com/photo-1757620765404-a1ee66df5e27?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Software engineer by day, terrible karaoke singer by night. Let’s find the best dosa in town.",
    "city": "Bengaluru, India",
    "college": "IIT Madras",
    "interests": [
      "Coding",
      "Cricket",
      "Foodie",
      "Live music"
    ],
    "likedYou": true
  },
  {
    "id": 3,
    "frontendId": "p-02",
    "name": "Ananya",
    "age": 24,
    "image": "https://images.unsplash.com/photo-1758600434473-b8694347de49?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Book lover, weekend hiker, and a firm believer that rain means chai and good conversation.",
    "city": "Pune, India",
    "college": "Symbiosis College",
    "interests": [
      "Reading",
      "Hiking",
      "Chai",
      "Art"
    ],
    "likedYou": false
  },
  {
    "id": 4,
    "frontendId": "p-03",
    "name": "Kabir",
    "age": 29,
    "image": "https://images.unsplash.com/photo-1776781205743-33b4c1106adc?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "I make playlists for every mood and will probably ask what you’re listening to first.",
    "city": "Delhi, India",
    "college": "Delhi University",
    "interests": [
      "Music",
      "Travel",
      "Guitar",
      "Movies"
    ],
    "likedYou": true
  },
  {
    "id": 5,
    "frontendId": "p-04",
    "name": "Meera",
    "age": 26,
    "image": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Designer who collects vinyl and houseplants. Both are slightly overwatered.",
    "city": "Mumbai, India",
    "college": "NID Ahmedabad",
    "interests": [
      "Design",
      "Vinyl",
      "Plants",
      "Coffee"
    ],
    "likedYou": false
  },
  {
    "id": 6,
    "frontendId": "p-05",
    "name": "Arjun",
    "age": 28,
    "image": "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Football on Sundays, board games on Fridays. Looking for someone to beat at Scrabble.",
    "city": "Hyderabad, India",
    "college": "BITS Pilani",
    "interests": [
      "Football",
      "Board games",
      "Travel",
      "Foodie"
    ],
    "likedYou": false
  },
  {
    "id": 7,
    "frontendId": "p-06",
    "name": "Priya",
    "age": 25,
    "image": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Always down for a spontaneous road trip or a very serious debate about pizza toppings.",
    "city": "Chennai, India",
    "college": "Anna University",
    "interests": [
      "Road trips",
      "Pizza",
      "Photography",
      "Dance"
    ],
    "likedYou": true
  },
  {
    "id": 8,
    "frontendId": "p-07",
    "name": "Dev",
    "age": 30,
    "image": "https://images.unsplash.com/photo-1757744705465-ea08b0ddc38a?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Product manager, amateur chef, professional overthinker. Ask me about my recipes.",
    "city": "Singapore",
    "college": "NUS",
    "interests": [
      "Cooking",
      "Running",
      "Tech",
      "Wine"
    ],
    "likedYou": false
  },
  {
    "id": 9,
    "frontendId": "p-08",
    "name": "Ishita",
    "age": 23,
    "image": "https://images.unsplash.com/photo-1604072366595-e75dc92d6bdc?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Final year student, poetry enthusiast, and the friend who always plans the group trips.",
    "city": "Jaipur, India",
    "college": "University of Rajasthan",
    "interests": [
      "Poetry",
      "Travel",
      "Yoga",
      "Cafe hopping"
    ],
    "likedYou": false
  },
  {
    "id": 10,
    "frontendId": "p-09",
    "name": "Vikram",
    "age": 31,
    "image": "https://images.unsplash.com/photo-1758335068076-7564a9ada09f?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "I’ll have the whole weekend planned by Friday morning. Adventure first, snacks always.",
    "city": "Shimla, India",
    "college": "IIT Delhi",
    "interests": [
      "Trekking",
      "Cycling",
      "Coffee",
      "Docs"
    ],
    "likedYou": true
  },
  {
    "id": 11,
    "frontendId": "p-10",
    "name": "Sneha",
    "age": 27,
    "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Doctor with a soft spot for stray dogs and terrible reality TV. Ask me about both.",
    "city": "Kolkata, India",
    "college": "AIIMS Delhi",
    "interests": [
      "Dogs",
      "Netflix",
      "Foodie",
      "Walking"
    ],
    "likedYou": false
  },
  {
    "id": 12,
    "frontendId": "p-11",
    "name": "Rohan",
    "age": 26,
    "image": "https://images.unsplash.com/photo-1525457136159-8878648a7ad0?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Front-end developer who cares way too much about button animations.",
    "city": "Remote",
    "college": "VIT Vellore",
    "interests": [
      "Code",
      "UI design",
      "Gaming",
      "Coffee"
    ],
    "likedYou": false
  },
  {
    "id": 13,
    "frontendId": "p-12",
    "name": "Aisha",
    "age": 28,
    "image": "https://images.unsplash.com/photo-1786555937872-66bf2c2bc4f3?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Marketing strategist, pottery beginner, sunset chaser. Three out of five hobbies are calm.",
    "city": "Dubai, UAE",
    "college": "University of Mumbai",
    "interests": [
      "Pottery",
      "Travel",
      "Brunch",
      "Sunsets"
    ],
    "likedYou": true
  },
  {
    "id": 14,
    "frontendId": "p-13",
    "name": "Aditya",
    "age": 29,
    "image": "https://images.unsplash.com/photo-1508341591423-4347099e1f19?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Cricket, old Bollywood songs, and long drives with no destination in mind.",
    "city": "Ahmedabad, India",
    "college": "IIT Bombay",
    "interests": [
      "Cricket",
      "Bollywood",
      "Road trips",
      "Foodie"
    ],
    "likedYou": false
  },
  {
    "id": 15,
    "frontendId": "p-14",
    "name": "Nisha",
    "age": 24,
    "image": "https://images.unsplash.com/photo-1632765854612-9b02b6ec2b15?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "I run on iced coffee and bad puns. Will judge your playlist, kindly.",
    "city": "Bengaluru, India",
    "college": "Christ University",
    "interests": [
      "Coffee",
      "Music",
      "Comedy",
      "Books"
    ],
    "likedYou": false
  },
  {
    "id": 16,
    "frontendId": "p-15",
    "name": "Siddharth",
    "age": 32,
    "image": "https://images.unsplash.com/photo-1577333715735-8fcb0359d906?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Founder, traveller, and someone who always books the window seat.",
    "city": "London, UK",
    "college": "IIT Kharagpur",
    "interests": [
      "Startups",
      "Travel",
      "Photography",
      "Whiskey"
    ],
    "likedYou": true
  },
  {
    "id": 17,
    "frontendId": "p-16",
    "name": "Tara",
    "age": 26,
    "image": "https://images.unsplash.com/photo-1758600587839-56ba05596c69?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Yoga teacher and smoothie experimenter. I make a mean avocado toast.",
    "city": "Goa, India",
    "college": "University of Delhi",
    "interests": [
      "Yoga",
      "Cooking",
      "Beach",
      "Wellness"
    ],
    "likedYou": false
  },
  {
    "id": 18,
    "frontendId": "p-17",
    "name": "Nikhil",
    "age": 27,
    "image": "https://images.unsplash.com/photo-1770058428099-f2d64ab34006?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Data scientist. I can explain anything with a chart, including why you should swipe right.",
    "city": "Pune, India",
    "college": "COEP Pune",
    "interests": [
      "Data",
      "Running",
      "Chess",
      "Podcasts"
    ],
    "likedYou": false
  },
  {
    "id": 19,
    "frontendId": "p-18",
    "name": "Diya",
    "age": 25,
    "image": "https://images.unsplash.com/photo-1762438473679-0a6a4de908b3?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Illustrator with a sketchbook full of cats and city corners. Coffee first, always.",
    "city": "Kochi, India",
    "college": "Raveesh Society",
    "interests": [
      "Illustration",
      "Cats",
      "Coffee",
      "Museums"
    ],
    "likedYou": true
  },
  {
    "id": 20,
    "frontendId": "p-19",
    "name": "Manav",
    "age": 30,
    "image": "https://images.unsplash.com/photo-1600486913747-55e5470d6f40?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Weekend climber, weekday spreadsheet warrior. Looking for a +1 for the next trip.",
    "city": "Rishikesh, India",
    "college": "DTU Delhi",
    "interests": [
      "Climbing",
      "Trekking",
      "Board games",
      "Music"
    ],
    "likedYou": false
  },
  {
    "id": 21,
    "frontendId": "p-20",
    "name": "Reema",
    "age": 29,
    "image": "https://images.unsplash.com/photo-1546961329-78bef0414d7c?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Architect, food blogger, and firm believer that every city is best explored on foot.",
    "city": "Mumbai, India",
    "college": "IIT Bombay",
    "interests": [
      "Architecture",
      "Foodie",
      "Walking",
      "Travel"
    ],
    "likedYou": false
  },
  {
    "id": 22,
    "frontendId": "p-21",
    "name": "Karan",
    "age": 28,
    "image": "https://images.unsplash.com/photo-1548372290-8d01b6c8e78c?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Guitar, garage band, and the world’s most enthusiastic air fryer chef.",
    "city": "Chandigarh, India",
    "college": "Punjab University",
    "interests": [
      "Guitar",
      "Cooking",
      "Movies",
      "Cycling"
    ],
    "likedYou": true
  },
  {
    "id": 23,
    "frontendId": "p-22",
    "name": "Lina",
    "age": 22,
    "image": "https://images.unsplash.com/photo-1527203561188-dae1bc1a417f?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "New in town, studying film, and looking for someone to explore galleries with.",
    "city": "Melbourne, Australia",
    "college": "RMIT",
    "interests": [
      "Film",
      "Art",
      "Cafes",
      "Travel"
    ],
    "likedYou": false
  },
  {
    "id": 24,
    "frontendId": "p-23",
    "name": "Aman",
    "age": 26,
    "image": "https://images.unsplash.com/photo-1611403119860-57c4937ef987?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Bad at small talk, great at recommending documentaries. Let’s skip the small talk.",
    "city": "Noida, India",
    "college": "Amity University",
    "interests": [
      "Documentaries",
      "Gaming",
      "Coffee",
      "Space"
    ],
    "likedYou": false
  },
  {
    "id": 25,
    "frontendId": "p-24",
    "name": "Riya",
    "age": 27,
    "image": "https://images.unsplash.com/photo-1610655507808-a59293f4e332?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Banker by day, stand-up comic in the shower. Send me your worst dad joke.",
    "city": "Bengaluru, India",
    "college": "Christ University",
    "interests": [
      "Comedy",
      "Reading",
      "Brunch",
      "Travel"
    ],
    "likedYou": true
  },
  {
    "id": 26,
    "frontendId": "p-25",
    "name": "Harsh",
    "age": 33,
    "image": "https://images.unsplash.com/photo-1611695434398-4f4b330623e6?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Triathlete with a soft spot for old bookstores and single-origin coffee.",
    "city": "Bangkok, Thailand",
    "college": "BITS Pilani",
    "interests": [
      "Running",
      "Books",
      "Coffee",
      "Swimming"
    ],
    "likedYou": false
  },
  {
    "id": 27,
    "frontendId": "p-26",
    "name": "Pooja",
    "age": 24,
    "image": "https://images.unsplash.com/photo-1525134479668-1bee5c7c6845?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Dance, dramas, and dum biryani. I’ll tell you where to find the best one.",
    "city": "Hyderabad, India",
    "college": "Osmania University",
    "interests": [
      "Dance",
      "Biryani",
      "Theatre",
      "Music"
    ],
    "likedYou": false
  },
  {
    "id": 28,
    "frontendId": "p-27",
    "name": "Yash",
    "age": 29,
    "image": "https://images.unsplash.com/photo-1776111842991-4a189c07e609?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Product designer who sketches on napkins and actually reads the terms and conditions.",
    "city": "Berlin, Germany",
    "college": "NID Ahmedabad",
    "interests": [
      "Design",
      "Cycling",
      "Photography",
      "Coffee"
    ],
    "likedYou": true
  },
  {
    "id": 29,
    "frontendId": "p-28",
    "name": "Sara",
    "age": 28,
    "image": "https://images.unsplash.com/photo-1536766768598-e09213fdcf22?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Therapist, plant parent, and an expert at finding the quietest corner in any cafe.",
    "city": "Toronto, Canada",
    "college": "McGill University",
    "interests": [
      "Psychology",
      "Plants",
      "Journaling",
      "Tea"
    ],
    "likedYou": false
  },
  {
    "id": 30,
    "frontendId": "p-29",
    "name": "Arnav",
    "age": 31,
    "image": "https://images.unsplash.com/photo-1790272687897-5576cd0dad30?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Chess, whiskey, and awful puns. I promise the first date won’t be a quiz.",
    "city": "Kolkata, India",
    "college": "Jadavpur University",
    "interests": [
      "Chess",
      "Whiskey",
      "Foodie",
      "Jazz"
    ],
    "likedYou": false
  },
  {
    "id": 31,
    "frontendId": "p-30",
    "name": "Naina",
    "age": 26,
    "image": "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Sunrise hiker, sunset painter. Currently learning to make the perfect cup of chai.",
    "city": "Darjeeling, India",
    "college": "University of Calcutta",
    "interests": [
      "Hiking",
      "Painting",
      "Chai",
      "Music"
    ],
    "likedYou": true
  },
  {
    "id": 32,
    "frontendId": "p-31",
    "name": "Neil",
    "age": 27,
    "image": "https://images.unsplash.com/photo-1710357956769-232ef8e9e1aa?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Trying to see every ocean, one weekend at a time. Surf lessons included.",
    "city": "Bali, Indonesia",
    "college": "Manipal University",
    "interests": [
      "Surfing",
      "Travel",
      "Beach",
      "Guitar"
    ],
    "likedYou": false
  },
  {
    "id": 33,
    "frontendId": "p-32",
    "name": "Avni",
    "age": 23,
    "image": "https://images.unsplash.com/photo-1777398560875-9d9711c7fcdb?fm=jpg&fit=crop&crop=faces&w=900&h=1200&q=85",
    "bio": "Final year med student. I know a lot about bones and very little about dancing.",
    "city": "Lucknow, India",
    "college": "King George’s Medical College",
    "interests": [
      "Medicine",
      "Dancing",
      "Podcasts",
      "Foodie"
    ],
    "likedYou": false
  }
];

module.exports = { currentUser, profiles };
