export const FACEBOOK_REVIEWS_URL =
  "https://www.facebook.com/profile.php?id=61564225803369&sk=reviews";

export const FACEBOOK_RECOMMEND_SUMMARY = "96% recommend on Facebook (48 reviews)";

export const REVIEWS_SUBHEADING = "Real reviews from our clients on Facebook, Google & Yelp";

export const INITIAL_REVIEW_COUNT = 9;

export type ReviewSource = "Facebook" | "Google" | "Yelp";

export type ClientReview = {
  name: string;
  date: string;
  quote: string;
  source: ReviewSource;
  stars: number;
};

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    name: "Trinidy M.",
    date: "Dec 2026",
    source: "Facebook",
    stars: 5,
    quote:
      "absolutely love getting my nails done here! he does an amazing job and keeps you entertained as well! if your lucky his cute receptionist (Macaroni the cat) will greet you at the door!",
  },
  {
    name: "W. R.",
    date: "2026",
    source: "Google",
    stars: 5,
    quote: "Tony did a great job on my mom's and my pedicures. We walked out so relaxed. Thank you, Tony!",
  },
  {
    name: "Brenda F.",
    date: "Dec 2026",
    source: "Facebook",
    stars: 5,
    quote: "Wonderful pedicure and made my nails, toes, feet, legs feel great! Highly recommend!",
  },
  {
    name: "Angie B.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote:
      "You absolutely have to try Anthony's 60 minute hot stone foot massage! 60 minutes of totally being pampered and massaged! So relaxing you don't want to leave! 10 out of 10!",
  },
  {
    name: "Camille N.",
    date: "Sep 2025",
    source: "Yelp",
    stars: 5,
    quote: "Great service, very thorough! Will be back! Super knowledgeable, cares about the health of the nail!",
  },
  {
    name: "Lula M.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote:
      "It is so nice to get a completely professional pedicure in Barnesville. Anthony did the best pedicure I've ever had, and he was respectful, friendly, and professional. Great job!",
  },
  {
    name: "Sandra P.",
    date: "Feb 2026",
    source: "Facebook",
    stars: 5,
    quote:
      "He did my skincare become awesome jobs, he is very experienced. He's a good coach in a prestige healthy way. I feel my skin become younger and smoothers since I see him. I would recommend Anthony anytime.",
  },
  {
    name: "Nikki J.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote:
      "I was a walk in and he immediately got to me. Very attentive and friendly. It's been a long time since I've actually enjoyed my pedicures!",
  },
  {
    name: "Donna L.",
    date: "Oct 2025",
    source: "Yelp",
    stars: 4,
    quote: "Anthony gave an amazing pedicure!! Very relaxing! I will definitely go back!!",
  },
  {
    name: "Stacey T.",
    date: "Nov 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Amazing place. Does great work and very good with tweens very patient and caring!! Great work. Thank you!!!",
  },
  {
    name: "Page M.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote: "Best pedicure I've had in a long time!",
  },
  {
    name: "Missy P.",
    date: "Nov 2025",
    source: "Facebook",
    stars: 5,
    quote: "Great experience! Very courteous & accommodating",
  },
  {
    name: "Marilyn M.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote: "Love this place, very professional does great job on my nails, definitely will be back. Highly Recommend.",
  },
  {
    name: "Elizabeth W.",
    date: "May 2025",
    source: "Yelp",
    stars: 5,
    quote: "This is a fabulous salon. The pedicures are wonderful. I leave feeling like I am walking on air.",
  },
  {
    name: "Elizabeth I.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "It was perfect and so relaxing. The best pedicure I have ever had. I'll be back every month!",
  },
  {
    name: "Dawn R.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote: "Anthony was amazing! I would highly recommend!!",
  },
  {
    name: "Misty B.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Anthony is really very knowledgeable in health and beauty products. The basic pedicure is amazing. He takes his time and is very friendly. I will be back!",
  },
  {
    name: "Austin M.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote: "Great establishment, very clean, very friendly! Pedicure was amazing and great prices to match!",
  },
  {
    name: "Natalie M.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "My friend and I were looking at getting our toes done after class and we found this salon!! We are so happy we found Tony!! He is so sweet and so personable. We just walked in because we weren't sure how they worked and he got us in right away. He welcomed us with open arms! It felt like I've been going to him for years, he was just so kind and welcoming! I will definitely be going back here!",
  },
  {
    name: "Cassidy W.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote: "This is my go to nail salon! They have great service and prices! Very clean and friendly! I love my nails",
  },
  {
    name: "Betsy R.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote: "I got a pedicure today and it was the best ever!! Highly recommend!!",
  },
  {
    name: "Brenda B.",
    date: "2025",
    source: "Google",
    stars: 5,
    quote: "Manicure with collagen wax excellent service! I recommend it to anybody you will be satisfied.",
  },
  {
    name: "Candace P.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Anthony is a true delight and a professional. He fixed what another salon did wrong and exceeded customer service expectations. You have a new Loyal client!",
  },
  {
    name: "Dawn B.",
    date: "2024",
    source: "Google",
    stars: 5,
    quote: "Passionately care for your nails and friendly in a good atmosphere. I enjoyed it with Anthony friendship.",
  },
  {
    name: "Direacshon M.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "He devote himself and take pride in what he does he walks you through the health Tips for nails and skin cares. He is very friendly!",
  },
  {
    name: "Wendy W.",
    date: "2024",
    source: "Google",
    stars: 5,
    quote:
      "I went to CT Nails and Beauty Spa for a pedicure. Anthony was phenomenal!! He is passionate about what he does and he is very knowledgeable. I will keep going back to see him.",
  },
  {
    name: "Lorna P.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote: "I feel very good about my feet. Job well done!!!!!!!",
  },
  {
    name: "Cara B.",
    date: "Oct 2025",
    source: "Facebook",
    stars: 5,
    quote: "Excellent nail care. Knowledge of nurturing",
  },
  {
    name: "Marcie S.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Best pedicure I have ever had! Not only does Anthony really know what he's doing, but it brings him joy to help his customers feel their best. The basic pedicure included exfoliation, hot towel, foot massage and hot stone leg massage!",
  },
  {
    name: "Corrin B.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Great foot massage and very knowledgeable about what he is doing! Will be back!",
  },
  {
    name: "Jean N.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Fantastic experience. They care about the client not just the money. I'll definitely be coming back",
  },
  {
    name: "Green Pastures F.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Had a great experience today!!! Thank you Tony!",
  },
  {
    name: "Nancy T.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Anthony gives good advice for healthy nail nurturing!",
  },
  {
    name: "Christy G.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Clean, friendly, and a great foot massage! Thank you Anthony!!",
  },
  {
    name: "Camille S.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Very thorough with nail care, promotes healthy nails and wellness, great spot!",
  },
  {
    name: "Melissa W.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Great customer service very knowledgeable about skin care and nails nurturing",
  },
  {
    name: "Britanie T.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote: "Tony is super awesome and I never leave his salon unhappy. He has a great personality and is very funny!!!",
  },
  {
    name: "Hannah M.",
    date: "Sep 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Customer service was AMAZING. I didn't feel like just a customer, I felt like a friend. Anthony was super friendly and knowledgeable and took very good care of my nails. I look forward to going back!",
  },
  {
    name: "Albertine M.",
    date: "Aug 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Love his work, and he is very professional. He treated me with respect, kindness and showed me much love.",
  },
  {
    name: "Cherry M.",
    date: "Aug 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "The service he provides at this business is great. He is very professional, friendly and well knowledge about the products that he uses at his business.",
  },
  {
    name: "Nikki M.",
    date: "Aug 2025",
    source: "Facebook",
    stars: 5,
    quote: "Customer service was top notch. Will definitely be back!",
  },
  {
    name: "Pamela S.",
    date: "Aug 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Anthony is the best! He took his time and was very knowledgeable about skin and nail care! I'll definitely be back!!",
  },
  {
    name: "Kylie L.",
    date: "Aug 2025",
    source: "Facebook",
    stars: 5,
    quote: "Amazing work and very attentive.",
  },
  {
    name: "Angie B.",
    date: "Jul 2025",
    source: "Facebook",
    stars: 5,
    quote:
      "Best services I've ever had as far as a nail salon goes! Anthony goes above and beyond to care for his clients!",
  },
];
