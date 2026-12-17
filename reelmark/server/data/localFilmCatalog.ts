export interface CatalogFilmEntry {
  title: string;
  aliases?: string[];
  director: string;
  releaseYear: number;
  runtimeMinutes: number;
  genre: 'Drama' | 'Sci-Fi' | 'Thriller' | 'Noir' | 'Mystery' | 'Romance' | 'Action';
  language: 'English' | 'Kannada' | 'Hindi' | 'Malayalam' | 'Tamil';
  synopsis: string;
  posterUrl: string;
}

export const LOCAL_FILM_CATALOG: CatalogFilmEntry[] = [
  // ENGLISH
  {
    title: 'Oppenheimer',
    aliases: ['oppen heimer', 'openheimer', 'oppenhimer'],
    director: 'Christopher Nolan',
    releaseYear: 2023,
    runtimeMinutes: 180,
    genre: 'Drama',
    language: 'English',
    synopsis:
      'Physicist J. Robert Oppenheimer leads the top-secret Manhattan Project during World War II to build the first atomic bomb, facing profound moral and political fallout afterward.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg',
  },
  {
    title: 'Interstellar',
    aliases: ['inter stelar', 'intersteller', 'interstelar'],
    director: 'Christopher Nolan',
    releaseYear: 2014,
    runtimeMinutes: 169,
    genre: 'Sci-Fi',
    language: 'English',
    synopsis:
      'When Earth becomes uninhabitable in the future, a former NASA pilot pilots a spacecraft through a newly discovered wormhole to search for a habitable planet for humanity.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg',
  },
  {
    title: 'The Dark Knight',
    aliases: ['dark knight', 'batman dark knight'],
    director: 'Christopher Nolan',
    releaseYear: 2008,
    runtimeMinutes: 152,
    genre: 'Action',
    language: 'English',
    synopsis:
      'Batman raises the stakes in his war on crime as the Joker unleashes chaos across Gotham City, forcing Bruce Wayne into an impossible moral test.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg',
  },
  {
    title: 'Inception',
    aliases: ['incepton', 'incepsion'],
    director: 'Christopher Nolan',
    releaseYear: 2010,
    runtimeMinutes: 148,
    genre: 'Sci-Fi',
    language: 'English',
    synopsis:
      'A skilled thief who steals corporate secrets through dream-sharing technology is offered a chance to erase his criminal record by planting an idea into a target’s subconscious.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg',
  },
  {
    title: 'Whiplash',
    aliases: ['whip lash', 'wiplash'],
    director: 'Damien Chazelle',
    releaseYear: 2014,
    runtimeMinutes: 107,
    genre: 'Drama',
    language: 'English',
    synopsis:
      'A promising young jazz drummer enrolls at a cut-throat Manhattan music conservatory where his dreams of greatness are pushed to the breaking point by an abusive instructor.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/0/01/Whiplash_poster.jpg',
  },
  {
    title: 'Dune',
    aliases: ['dune part 1', 'dune 2021'],
    director: 'Denis Villeneuve',
    releaseYear: 2021,
    runtimeMinutes: 155,
    genre: 'Sci-Fi',
    language: 'English',
    synopsis:
      'Paul Atreides, a brilliant young man born into a great destiny, must travel to the most dangerous planet in the universe to ensure the future of his family and people.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/8/8e/Dune_%282021_film%29.jpg',
  },
  {
    title: 'Dune: Part Two',
    aliases: ['dune 2', 'dune part 2', 'dune part two'],
    director: 'Denis Villeneuve',
    releaseYear: 2024,
    runtimeMinutes: 166,
    genre: 'Sci-Fi',
    language: 'English',
    synopsis:
      'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpeg',
  },
  {
    title: 'The Shawshank Redemption',
    aliases: ['shawshank', 'shawshank redemption'],
    director: 'Frank Darabont',
    releaseYear: 1994,
    runtimeMinutes: 142,
    genre: 'Drama',
    language: 'English',
    synopsis:
      'Over the course of several years, two convicts form a profound friendship at Shawshank State Penitentiary, finding solace and eventual redemption through hope.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/8/81/ShawshankRedemptionMoviePoster.jpg',
  },
  {
    title: 'The Godfather',
    aliases: ['godfather', 'god father'],
    director: 'Francis Ford Coppola',
    releaseYear: 1972,
    runtimeMinutes: 175,
    genre: 'Drama',
    language: 'English',
    synopsis:
      'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/1c/Godfather_ver1.jpg',
  },
  {
    title: 'Spider-Man: Across the Spider-Verse',
    aliases: ['spiderman across the spiderverse', 'across the spider verse', 'spider verse'],
    director: 'Joaquim Dos Santos',
    releaseYear: 2023,
    runtimeMinutes: 140,
    genre: 'Action',
    language: 'English',
    synopsis:
      'Miles Morales catapults across the Multiverse, encountering a team of Spider-People charged with protecting its very existence.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/b/b4/Spider-Man-_Across_the_Spider-Verse_poster.jpg',
  },
  {
    title: 'Se7en',
    aliases: ['seven', 'se7en'],
    director: 'David Fincher',
    releaseYear: 1995,
    runtimeMinutes: 127,
    genre: 'Noir',
    language: 'English',
    synopsis:
      'Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motives.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/6/68/Seven_%28movie%29_poster.jpg',
  },

  // KANNADA
  {
    title: 'Kantara',
    aliases: ['kantaraa', 'kanthara', 'kan tara'],
    director: 'Rishab Shetty',
    releaseYear: 2022,
    runtimeMinutes: 148,
    genre: 'Drama',
    language: 'Kannada',
    synopsis:
      'Set in a coastal Karnataka village surrounded by ancestral forest land, a fiery local youth clashes with a rigid forest officer as folklore and greed collide.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/8/84/Kantara_poster.jpeg',
  },
  {
    title: 'KGF: Chapter 1',
    aliases: ['kgf', 'kgf 1', 'kgf chapter 1'],
    director: 'Prashanth Neel',
    releaseYear: 2018,
    runtimeMinutes: 156,
    genre: 'Action',
    language: 'Kannada',
    synopsis:
      'Rocky, a young man raised in poverty, rises through the Mumbai underworld before taking on the brutal gold-mining empire of Kolar Gold Fields.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/c/cc/K.G.F_Chapter_1_poster.jpg',
  },
  {
    title: 'KGF: Chapter 2',
    aliases: ['kgf 2', 'kgf chapter 2'],
    director: 'Prashanth Neel',
    releaseYear: 2022,
    runtimeMinutes: 168,
    genre: 'Action',
    language: 'Kannada',
    synopsis:
      'In the blood-soaked Kolar Gold Fields, Rocky defends his newly won supremacy against ruthless rivals and government forces.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/d/d0/K.G.F_Chapter_2.jpg',
  },
  {
    title: 'Lucia',
    aliases: ['lucia kannada', 'lusia'],
    director: 'Pawan Kumar',
    releaseYear: 2013,
    runtimeMinutes: 135,
    genre: 'Sci-Fi',
    language: 'Kannada',
    synopsis:
      'An insomniac theater usher in Bengaluru begins taking a mysterious pill called Lucia that lets him live out his desired life in lucid dreams.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/e/ef/Lucia_kannada_film_poster1.jpg',
  },
  {
    title: 'Ulidavaru Kandanthe',
    aliases: ['ulidavaru', 'ulidavaru kandante'],
    director: 'Rakshit Shetty',
    releaseYear: 2014,
    runtimeMinutes: 154,
    genre: 'Thriller',
    language: 'Kannada',
    synopsis:
      'A journalist investigates a murder in coastal Malpe by piecing together conflicting accounts from five colorful locals.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/16/Ulidavaru_Kandanthe_poster.jpg',
  },
  {
    title: 'Sapta Sagaradaache Ello',
    aliases: ['sapta sagaradache ello', 'sse', 'saptha sagaradache ello'],
    director: 'Hemanth M. Rao',
    releaseYear: 2023,
    runtimeMinutes: 142,
    genre: 'Romance',
    language: 'Kannada',
    synopsis:
      'Manu and Priya dream of a quiet life by the sea, until a desperate decision lands Manu in prison—testing whether love can survive years of separation.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/5/53/Sapta_Saagaradaache_Ello_poster.jpeg',
  },
  {
    title: '777 Charlie',
    aliases: ['charlie 777', 'triple seven charlie'],
    director: 'Kiranraj K',
    releaseYear: 2022,
    runtimeMinutes: 164,
    genre: 'Drama',
    language: 'Kannada',
    synopsis:
      'A lonely, cynical factory worker finds renewed warmth and purpose when an energetic stray Labrador named Charlie enters his life.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/19/777_Charlie_official_poster.jpg',
  },
  {
    title: 'Garuda Gamana Vrishabha Vahana',
    aliases: ['ggvv', 'garuda gamana'],
    director: 'Raj B. Shetty',
    releaseYear: 2021,
    runtimeMinutes: 156,
    genre: 'Thriller',
    language: 'Kannada',
    synopsis:
      'Two childhood friends in Mangaluru rise together as feared underworld figures until ego and ambition tear their brotherhood apart.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/7/7c/Garuda_Gamana_Vrishabha_Vahana.jpg',
  },

  // HINDI
  {
    title: '3 Idiots',
    aliases: ['three idiots', '3idiots'],
    director: 'Rajkumar Hirani',
    releaseYear: 2009,
    runtimeMinutes: 170,
    genre: 'Drama',
    language: 'Hindi',
    synopsis:
      'Two friends embark on a road trip across India to find their long-lost college roommate Rancho, whose fearless curiosity once challenged their rigid university.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/d/df/3_idiots_poster.jpg',
  },
  {
    title: 'Tumbbad',
    aliases: ['tumbad', 'tummbad'],
    director: 'Rahi Anil Barve',
    releaseYear: 2018,
    runtimeMinutes: 104,
    genre: 'Mystery',
    language: 'Hindi',
    synopsis:
      'In rain-drenched early 20th-century Maharashtra, a man’s obsession with an ancestral hidden treasure guarded by a cursed deity consumes three generations.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/41/Tumbbad_poster.jpg',
  },
  {
    title: 'Gangs of Wasseypur',
    aliases: ['wasseypur', 'gangs of waseypur'],
    director: 'Anurag Kashyap',
    releaseYear: 2012,
    runtimeMinutes: 160,
    genre: 'Thriller',
    language: 'Hindi',
    synopsis:
      'Spanning decades in the coal-mining town of Dhanbad, a sprawling blood feud erupts between Sardar Khan’s family and a ruthless local mafia boss.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/6/6a/Gangs_of_Wasseypur_poster.jpg',
  },
  {
    title: 'Dangal',
    aliases: ['dangal movie'],
    director: 'Nitesh Tiwari',
    releaseYear: 2016,
    runtimeMinutes: 161,
    genre: 'Drama',
    language: 'Hindi',
    synopsis:
      'Former wrestler Mahavir Singh Phogat trains his daughters Geeta and Babita to become India’s first world-class female wrestlers.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/9/99/Dangal_Poster.jpg',
  },
  {
    title: 'Andhadhun',
    aliases: ['andha dhun', 'andhadun'],
    director: 'Sriram Raghavan',
    releaseYear: 2018,
    runtimeMinutes: 139,
    genre: 'Thriller',
    language: 'Hindi',
    synopsis:
      'A supposedly blind pianist becomes entangled in a web of deceit and murder after unwittingly witnessing a crime.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/47/Andhadhun_poster.jpg',
  },
  {
    title: 'Zindagi Na Milegi Dobara',
    aliases: ['znmd', 'zindagi na milegi'],
    director: 'Zoya Akhtar',
    releaseYear: 2011,
    runtimeMinutes: 155,
    genre: 'Drama',
    language: 'Hindi',
    synopsis:
      'Three childhood friends reunite for a bachelor road trip across Spain, confronting their deepest fears and rediscovering life.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/17/Zindagi_Na_Milegi_Dobara.jpg',
  },

  // MALAYALAM
  {
    title: 'Kumbalangi Nights',
    aliases: ['kumbalangi', 'kumbhalangi nights'],
    director: 'Madhu C. Narayanan',
    releaseYear: 2019,
    runtimeMinutes: 135,
    genre: 'Drama',
    language: 'Malayalam',
    synopsis:
      'Four dysfunctional brothers living in a ramshackle backwater house in Kochi slowly learn empathy and family warmth while a menacing brother-in-law lurks nearby.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/9/98/Kumbalangi_Nights_poster.jpg',
  },
  {
    title: 'Manichitrathazhu',
    aliases: ['manichitrathazu', 'manichitra thazhu'],
    director: 'Fazil',
    releaseYear: 1993,
    runtimeMinutes: 169,
    genre: 'Mystery',
    language: 'Malayalam',
    synopsis:
      'When a young couple moves into a locked ancestral mansion in Kerala, strange phenomena lead a psychiatrist to untangle folklore and the human mind.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/43/Manichitrathazhu.jpg',
  },
  {
    title: 'Aavesham',
    aliases: ['avesham', 'aavesam'],
    director: 'Jithu Madhavan',
    releaseYear: 2024,
    runtimeMinutes: 158,
    genre: 'Action',
    language: 'Malayalam',
    synopsis:
      'Three engineering freshers in Bengaluru befriend an eccentric, flamboyant local gangster named Ranga to settle a campus score.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/d/d1/Aavesham.jpg',
  },
  {
    title: 'Drishyam',
    aliases: ['drishym', 'drisyam'],
    director: 'Jeethu Joseph',
    releaseYear: 2013,
    runtimeMinutes: 160,
    genre: 'Thriller',
    language: 'Malayalam',
    synopsis:
      'A cable-TV operator uses his love of cinema to craft an airtight alibi and protect his family after an accidental crime.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/9/9e/DrishyamMovie.jpg',
  },
  {
    title: 'Premam',
    aliases: ['premam malayalam'],
    director: 'Alphonse Puthren',
    releaseYear: 2015,
    runtimeMinutes: 156,
    genre: 'Romance',
    language: 'Malayalam',
    synopsis:
      'Three stages of George’s romantic life unfold from teenage infatuation to college heartbreak and mature love.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/3/34/Premam_film_poster.jpg',
  },

  // TAMIL
  {
    title: 'Vikram',
    aliases: ['vikram 2022', 'vikram kamal'],
    director: 'Lokesh Kanagaraj',
    releaseYear: 2022,
    runtimeMinutes: 175,
    genre: 'Action',
    language: 'Tamil',
    synopsis:
      'A black-ops investigator probing a series of masked vigilante killings uncovers a sprawling drug syndicate and a legendary ghost from the past.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/9/93/Vikram_2022_poster.jpg',
  },
  {
    title: '96',
    aliases: ['96 movie', '96 tamil'],
    director: 'C. Prem Kumar',
    releaseYear: 2018,
    runtimeMinutes: 158,
    genre: 'Romance',
    language: 'Tamil',
    synopsis:
      'Twenty-two years after graduating high school, a travel photographer and his childhood sweetheart reunite at a school reunion in Chennai.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/c/c4/%2796_film_poster.jpg',
  },
  {
    title: 'Vada Chennai',
    aliases: ['vadachennai', 'vada chenai'],
    director: 'Vetrimaaran',
    releaseYear: 2018,
    runtimeMinutes: 164,
    genre: 'Thriller',
    language: 'Tamil',
    synopsis:
      'Anbu, a gifted carrom player from North Chennai, is pulled into a multi-decade turf war between rival gangsters protecting their neighborhood.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/2/2c/Vada_Chennai.jpg',
  },
  {
    title: 'Kaithi',
    aliases: ['kaidi', 'kaithi tamil'],
    director: 'Lokesh Kanagaraj',
    releaseYear: 2019,
    runtimeMinutes: 145,
    genre: 'Action',
    language: 'Tamil',
    synopsis:
      'A recently released prisoner trying to meet his daughter for the first time must help an injured cop transport poisoned officers through a night-long cartel siege.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/7/75/Kaithi_2019_poster.jpg',
  },
  {
    title: 'Maharaja',
    aliases: ['maharaja 2024', 'maharaja vijay sethupathi'],
    director: 'Nithilan Saminathan',
    releaseYear: 2024,
    runtimeMinutes: 141,
    genre: 'Thriller',
    language: 'Tamil',
    synopsis:
      'A quiet barber walks into a police station insisting his stolen metal dustbin "Lakshmi" be found, gradually revealing a shattering web of revenge.',
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/8/82/Maharaja_2024_film_poster.jpg',
  },
];

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/**
 * Finds the best fuzzy match in LOCAL_FILM_CATALOG without needing any external API.
 * Handles spacing mistakes ("oppen heimer"), double letters ("kantaraa"), and partial titles.
 */
export function findFuzzyCatalogMatch(rawQuery: string): CatalogFilmEntry | null {
  const qNorm = normalizeText(rawQuery);
  if (qNorm.length < 2) return null;

  let bestEntry: CatalogFilmEntry | null = null;
  let bestScore = Infinity;

  for (const entry of LOCAL_FILM_CATALOG) {
    const candidates = [entry.title, ...(entry.aliases || [])];
    for (const candidate of candidates) {
      const cNorm = normalizeText(candidate);
      if (!cNorm) continue;

      if (cNorm === qNorm) {
        return entry;
      }

      // Strong prefix/substring match (when user has typed >= 4 chars)
      if (qNorm.length >= 4 && (cNorm.startsWith(qNorm) || cNorm.includes(qNorm))) {
        const score = (cNorm.length - qNorm.length) * 0.15;
        if (score < bestScore) {
          bestScore = score;
          bestEntry = entry;
        }
        continue;
      }

      const dist = levenshtein(qNorm, cNorm);
      const maxAllowed = Math.max(2, Math.floor(cNorm.length * 0.35));
      if (dist <= maxAllowed && dist < bestScore) {
        bestScore = dist;
        bestEntry = entry;
      }
    }
  }

  return bestEntry;
}
