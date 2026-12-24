import type { MovieInput, ScreenInput, SnackInput } from '@repo/shared';

const photo = (id: string, width: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
const images = (posterId: string, stillId = posterId) => ({
  posterUrl: photo(posterId, 1000),
  stillUrl: photo(stillId, 2200)
});

/** `releaseOffset` is in days from today, so the sample films never go out of date. */
export type SeedMovie = Omit<MovieInput, 'releaseDate'> & {
  slug: string;
  releaseOffset: number;
  reviews: { by: string; rating: number; body: string; daysAgo: number }[];
};

export const MOVIES: SeedMovie[] = [
  {
    slug: 'the-himalayan-odyssey',
    title: 'The Himalayan Odyssey',
    tagline: '8,848 meters between earth and sky.',
    synopsis:
      'Based on true expeditions, a team of Sherpa mountaineers and international climbers brave an unprecedented winter storm on Everest.',
    genres: ['Drama', 'Adventure', 'Biography'],
    language: 'Nepali / English',
    durationMinutes: 132,
    certificate: 'PG',
    status: 'now_showing',
    releaseOffset: -8,
    director: 'Nima Sherpa',
    castNames: ['Dayahang Rai', 'Tenzing Norgay Jr.', 'Miruna Magar'],
    formats: ['Dolby Atmos', 'Standard'],
    ...images('1486911278844-a81c5267e227'),
    trailerUrl: '',
    accent: '#ffffff',
    titleLayout: 'bottom',
    featured: true,
    reviews: [
      {
        by: 'sita@nextgencinema.app',
        rating: 10,
        body: 'Heart-stopping cinematography and deeply emotional tribute to Sherpas.',
        daysAgo: 3
      }
    ]
  },
  {
    slug: 'dune-messiah-of-arrakis',
    title: 'Dune: Messiah of Arrakis',
    tagline: 'Beyond the horizon lies destiny.',
    synopsis:
      'Paul Atreides faces the political and spiritual consequences of his ascension as Emperor of the Known Universe while a conspiracy brews among the Great Houses and the Bene Gesserit.',
    genres: ['Sci-Fi', 'Adventure', 'Drama'],
    language: 'English',
    durationMinutes: 168,
    certificate: 'PG-13',
    status: 'now_showing',
    releaseOffset: -12,
    director: 'Denis Villeneuve',
    castNames: ['Timothée Chalamet', 'Zendaya', 'Florence Pugh', 'Javier Bardem'],
    formats: ['IMAX 2D', 'IMAX 3D', 'Dolby Atmos'],
    ...images('1542401886-65d6c61db217', '1473580044384-7ba9967e16a0'),
    trailerUrl: '',
    accent: '#f7dcae',
    titleLayout: 'bottom',
    featured: false,
    reviews: [
      {
        by: 'aarav@nextgencinema.app',
        rating: 10,
        body: 'Visual masterpiece! IMAX sound shook the entire theater.',
        daysAgo: 2
      },
      {
        by: 'maya@nextgencinema.app',
        rating: 9,
        body: 'Hans Zimmer score is transcendent. Must watch on the biggest screen.',
        daysAgo: 5
      }
    ]
  },
  {
    slug: 'cyberpunk-neon-requiem',
    title: 'Cyberpunk: Neon Requiem',
    tagline: 'Every memory has a price.',
    synopsis:
      'In 2099 Neo-Kyoto, a rogue memory-archivist uncovers a corporate syndicate rewriting human consciousness through neural implants.',
    genres: ['Action', 'Sci-Fi', 'Thriller'],
    language: 'English',
    durationMinutes: 138,
    certificate: 'R',
    status: 'now_showing',
    releaseOffset: -5,
    director: 'Katsuhiro Sato',
    castNames: ['Keanu Reeves', 'Rinko Kikuchi', 'Oscar Isaac'],
    formats: ['IMAX 3D', 'Dolby Atmos', 'Standard'],
    ...images('1503899036084-c55cdd92da26', '1542051841857-5f90071e7989'),
    trailerUrl: '',
    accent: '#ffe14a',
    titleLayout: 'bottom',
    featured: false,
    reviews: [
      {
        by: 'rohan@nextgencinema.app',
        rating: 9,
        body: 'Relentless neon-drenched action from start to finish.',
        daysAgo: 1
      }
    ]
  },
  {
    slug: 'velvet-shadows',
    title: 'Velvet Shadows',
    tagline: 'Trust no reflection.',
    synopsis:
      'A Parisian jazz pianist becomes the prime suspect in an art heist after discovering a painting that predicts tomorrow’s headlines.',
    genres: ['Mystery', 'Thriller', 'Crime'],
    language: 'French / English',
    durationMinutes: 124,
    certificate: 'PG-13',
    status: 'now_showing',
    releaseOffset: -15,
    director: 'Claire Moreau',
    castNames: ['Léa Seydoux', 'Mads Mikkelsen', 'Dev Patel'],
    formats: ['Standard', 'Dolby Atmos'],
    ...images('1552422535-c45813c61732', '1499856871958-5b9627545d1a'),
    trailerUrl: '',
    accent: '#f9d3c0',
    titleLayout: 'bottom',
    featured: false,
    reviews: []
  },
  {
    slug: 'astral-vanguard',
    title: 'Astral Vanguard',
    tagline: 'Humanity’s last fleet awakens.',
    synopsis:
      'When deep-space relays go silent across the Orion Arm, a retired frigate captain leads a crew of rookies into uncharted territory.',
    genres: ['Sci-Fi', 'Action'],
    language: 'English',
    durationMinutes: 152,
    certificate: 'PG-13',
    status: 'coming_soon',
    releaseOffset: 10,
    director: 'Gareth Edwards',
    castNames: ['John Boyega', 'Rebecca Ferguson', 'Pedro Pascal'],
    formats: ['IMAX 3D', 'Dolby Atmos'],
    ...images('1454789548928-9efd52dc4031', '1462331940025-496dfbfc7564'),
    trailerUrl: '',
    accent: '#ffffff',
    titleLayout: 'bottom',
    featured: false,
    reviews: []
  },
  {
    slug: 'monsoon-melodies',
    title: 'Monsoon Melodies',
    tagline: 'Two cities. One song.',
    synopsis:
      'Two rival classical musicians separated by borders collaborate anonymously online, sparking a cultural phenomenon.',
    genres: ['Romance', 'Drama', 'Music'],
    language: 'Hindi',
    durationMinutes: 135,
    certificate: 'U',
    status: 'coming_soon',
    releaseOffset: 18,
    director: 'Zoya Akhtar',
    castNames: ['Vikrant Massey', 'Triptii Dimri', 'A.R. Rahman'],
    formats: ['Dolby Atmos', 'Standard'],
    ...images('1515694346937-94d85e41e6f0'),
    trailerUrl: '',
    accent: '#ffd9e4',
    titleLayout: 'bottom',
    featured: false,
    reviews: []
  }
];

export type SeedCinema = {
  slug: string;
  name: string;
  city: string;
  address: string;
  amenities: string[];
  imageUrl: string;
  screens: ScreenInput[];
};

export const CINEMAS: SeedCinema[] = [
  {
    slug: 'city-center',
    name: 'NextGen City Center',
    city: 'Bharatpur',
    address: 'Level 4, CG Landmark Mall, Bharatpur',
    amenities: ['IMAX Laser', 'Dolby Atmos', 'Recliners', 'Gourmet lounge'],
    imageUrl: photo('1595769816263-9b910be24d5f', 1600),
    screens: [
      {
        name: 'Audi 1',
        format: 'IMAX 2D',
        rows: 8,
        cols: 12,
        premiumRows: [3, 4, 5],
        reclinerRows: [6, 7],
        blockedSeats: ['D6', 'D7']
      },
      {
        name: 'Audi 2',
        format: 'Dolby Atmos',
        rows: 7,
        cols: 10,
        premiumRows: [2, 3, 4],
        reclinerRows: [5, 6],
        blockedSeats: []
      }
    ]
  },
  {
    slug: 'narayani-riverside',
    name: 'NextGen Luxe Riverside',
    city: 'Bharatpur',
    address: 'Riverside Plaza, Narayangarh',
    amenities: ['4K projection', 'Dolby 7.1', 'Couple loungers', 'Free parking'],
    imageUrl: photo('1513106580091-1d82408b8cd6', 1600),
    screens: [
      {
        name: 'Gold Class 1',
        format: 'Dolby Atmos',
        rows: 6,
        cols: 10,
        premiumRows: [2, 3],
        reclinerRows: [4, 5],
        blockedSeats: ['B5']
      }
    ]
  },
  {
    slug: 'kathmandu-hub',
    name: 'NextGen Grand Kathmandu',
    city: 'Kathmandu',
    address: 'Durbar Marg, Kathmandu',
    amenities: ['IMAX 3D', 'VIP skybox', 'Valet parking'],
    imageUrl: photo('1489599849927-2ee91cede3ba', 1600),
    screens: [
      {
        name: 'Grand Hall',
        format: 'IMAX 3D',
        rows: 8,
        cols: 12,
        premiumRows: [3, 4, 5],
        reclinerRows: [6, 7],
        blockedSeats: []
      }
    ]
  }
];

/** Films by screen and start time. Gaps are long enough for the longest film plus cleaning. */
export const PROGRAMME: {
  screen: string;
  shows: { time: string; movie: string; price: number }[];
}[] = [
  {
    screen: 'Audi 1',
    shows: [
      { time: '11:00', movie: 'the-himalayan-odyssey', price: 1000 },
      { time: '14:30', movie: 'dune-messiah-of-arrakis', price: 1200 },
      { time: '18:00', movie: 'dune-messiah-of-arrakis', price: 1500 },
      { time: '21:30', movie: 'cyberpunk-neon-requiem', price: 1400 }
    ]
  },
  {
    screen: 'Audi 2',
    shows: [
      { time: '10:30', movie: 'velvet-shadows', price: 900 },
      { time: '13:15', movie: 'the-himalayan-odyssey', price: 1000 },
      { time: '16:15', movie: 'cyberpunk-neon-requiem', price: 1300 },
      { time: '19:30', movie: 'the-himalayan-odyssey', price: 1200 },
      { time: '22:15', movie: 'velvet-shadows', price: 1000 }
    ]
  },
  {
    screen: 'Gold Class 1',
    shows: [
      { time: '12:00', movie: 'velvet-shadows', price: 1000 },
      { time: '15:00', movie: 'the-himalayan-odyssey', price: 1100 },
      { time: '18:15', movie: 'dune-messiah-of-arrakis', price: 1300 },
      { time: '21:45', movie: 'the-himalayan-odyssey', price: 1100 }
    ]
  },
  {
    screen: 'Grand Hall',
    shows: [
      { time: '11:30', movie: 'cyberpunk-neon-requiem', price: 1200 },
      { time: '15:00', movie: 'dune-messiah-of-arrakis', price: 1400 },
      { time: '18:30', movie: 'cyberpunk-neon-requiem', price: 1600 },
      { time: '21:30', movie: 'dune-messiah-of-arrakis', price: 1600 }
    ]
  }
];

export const SNACKS: SnackInput[] = [
  {
    name: 'Duo Blockbuster Combo',
    category: 'Combos',
    description: 'One large popcorn, two cold sodas and loaded jalapeño nachos.',
    basePriceCents: 1450,
    sizes: [
      { label: 'Standard duo', deltaCents: 0 },
      { label: 'Refillable duo', deltaCents: 400 }
    ],
    flavours: ['Caramel and cola', 'Butter and lemon-lime', 'Cheese and iced tea'],
    imageUrl: photo('1585647347483-22b66260dfff', 900),
    available: true
  },
  {
    name: 'Signature Caramel Tub',
    category: 'Popcorn',
    description: 'Warm popcorn, hand-glazed with golden caramel and sea salt.',
    basePriceCents: 650,
    sizes: [
      { label: 'Regular', deltaCents: 0 },
      { label: 'Large tub', deltaCents: 250 },
      { label: 'Mega bucket', deltaCents: 450 }
    ],
    flavours: ['Golden caramel', 'Classic salted butter', 'White cheddar'],
    imageUrl: photo('1578849278619-e73505e9610f', 900),
    available: true
  },
  {
    name: 'Loaded Queso Nachos',
    category: 'Hot food',
    description: 'Corn tortilla chips with warm aged cheddar and pico.',
    basePriceCents: 800,
    sizes: [
      { label: 'Classic tray', deltaCents: 0 },
      { label: 'XL to share', deltaCents: 300 }
    ],
    flavours: ['Mild queso', 'Spicy jalapeño', 'BBQ pulled jackfruit'],
    imageUrl: photo('1582169296194-e4d644c48063', 900),
    available: true
  },
  {
    name: 'Sliders and Truffle Fries',
    category: 'Hot food',
    description: 'Brioche sliders with parmesan and truffle waffle fries.',
    basePriceCents: 1600,
    sizes: [
      { label: 'Three sliders', deltaCents: 0 },
      { label: 'Six sliders', deltaCents: 750 }
    ],
    flavours: ['Smoky chipotle', 'Herb garlic aioli'],
    imageUrl: photo('1550547660-d9450f859349', 900),
    available: true
  },
  {
    name: 'Cold Brew or Berry Fizz',
    category: 'Drinks',
    description: 'Cold, with a lid that fits the cupholder.',
    basePriceCents: 450,
    sizes: [
      { label: 'Medium, 16 oz', deltaCents: 0 },
      { label: 'Large, 24 oz', deltaCents: 150 }
    ],
    flavours: ['Himalayan berry fizz', 'Nitro vanilla cold brew', 'Classic cola'],
    imageUrl: photo('1461023058943-07fcbe16d735', 900),
    available: true
  }
];

export const PROMOS = [
  { code: 'NEXTGEN20', label: '20% off your first visit', percentOff: 20 },
  { code: 'IMAX15', label: '15% off the big screen', percentOff: 15 },
  { code: 'SNACK10', label: '10% off tickets and snacks', percentOff: 10 }
];
