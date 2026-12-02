import { GradeLevel, MathProblem, Pet, PrincessRacer, StoryItem } from '../types';

export const SIGHT_WORDS: Record<GradeLevel, string[]> = {
  1: [
    'the', 'and', 'you', 'that', 'was', 'for', 'are', 'with', 'they', 'this',
    'have', 'from', 'one', 'had', 'but', 'not', 'what', 'all', 'were', 'when',
    'your', 'can', 'said', 'there', 'each', 'which', 'she', 'how', 'their', 'will',
    'other', 'about', 'out', 'many', 'then', 'them', 'these', 'some', 'her', 'would',
    'make', 'like', 'into', 'look', 'two', 'more', 'could', 'than', 'been', 'who',
    'now', 'come', 'down', 'made', 'over', 'new', 'little', 'play', 'jump', 'here',
    'help', 'went', 'pretty', 'good', 'give', 'walk', 'open', 'every', 'after', 'again',
    'know', 'think', 'round', 'going', 'fly', 'stop', 'take', 'thank', 'once', 'live',
  ],
  2: [
    'always', 'around', 'because', 'before', 'best', 'both', 'buy', 'call', 'cold', 'does',
    "don't", 'fast', 'first', 'five', 'found', 'gave', 'goes', 'green', 'made', 'many',
    'pull', 'read', 'right', 'sing', 'sleep', 'tell', 'their', 'these', 'those', 'upon',
    'very', 'wash', 'which', 'why', 'wish', 'work', 'would', 'write', 'again', 'another',
    'answer', 'away', 'friend', 'school', 'thought', 'together', 'every', 'laugh', 'enough',
    'only', 'once', 'people', 'really', 'should', 'special', 'where', 'whole', 'while',
    'world', 'young', 'eight', 'clothes', 'knew', 'kind', 'light', 'near', 'often', 'until',
    'learn', 'bright', 'castle', 'magic', 'sparkle', 'follow', 'garden', 'bridge',
  ],
  3: [
    'about', 'better', 'bring', 'carry', 'clean', 'done', 'draw', 'drink', 'eight', 'fall',
    'grow', 'hold', 'keep', 'kind', 'laugh', 'light', 'myself', 'never', 'only', 'own',
    'pick', 'seven', 'shall', 'show', 'small', 'start', 'today', 'together', 'try', 'warm',
    'although', 'beautiful', 'believe', 'brought', 'caught', 'different', 'especially',
    'finally', 'important', 'instead', 'knowledge', 'language', 'minute', 'neighbor',
    'ocean', 'probably', 'question', 'remember', 'since', 'surprise', 'thousand',
    'through', 'whether', 'favorite', 'enormous', 'journey', 'imagine', 'mysterious', 'treasure',
  ],
};

export const SENTENCES: Record<GradeLevel, string[]> = {
  1: [
    'The cat is on the bed.',
    'I can see a big dog.',
    'The princess has a gold crown.',
    'My kitten likes to play.',
    'We go to the sunny park.',
    'The puppy can jump up high.',
    'I like my sparkly pink cloak.',
    'She has a little white bunny.',
    'The pony is in the barn.',
    'Look at the pretty orange fish.',
    'The unicorn can run so fast.',
    'The duck can swim in the pond.',
    'I see two happy kittens.',
    'Come and race with me.',
    'The kind queen gave us tea.',
  ],
  2: [
    'The princess found a kitten under the oak tree.',
    'My puppy always wants to play after school.',
    'We read a book about a brave flying unicorn.',
    'The bunny hopped away because it heard thunder.',
    'Every morning I brush my hair and polish my crown.',
    'The kind queen gave each friend a golden lantern.',
    'Two little kittens slept on a soft velvet pillow.',
    'Our pony runs very fast across the green meadow.',
    'The castle has a tall library tower and a bridge.',
    'Please help me find the sparkly starlight key.',
    'Butterflies danced above the blooming rose garden.',
    'We shared warm berry cupcakes with our neighbors.',
  ],
  3: [
    'The brave princess crossed the rainbow bridge to rescue her lost puppy.',
    'Although it was raining, the friends had a joyful picnic inside the castle.',
    'The curious kitten climbed the tallest tower in the entire kingdom.',
    'My favorite part of the story was when the dragon became our friend.',
    'She remembered to feed the horses before the royal race began.',
    'The unicorn mane sparkled like a thousand bright stars at twilight.',
    'Our class learned that dolphins breathe air through a blowhole on top.',
    'The princess wrote a thoughtful letter to thank her neighbor for the flowers.',
  ],
};

export const STORIES: Record<GradeLevel, StoryItem[]> = {
  1: [
    {
      text: 'Mia has a soft kitten. The kitten is gray with white paws. It loves to nap in the warm sun by the window.',
      question: 'What color is Mia’s kitten?',
      answers: ['gray with white paws', 'bright pink', 'all black'],
    },
    {
      text: 'Biscuit the puppy ran to the meadow. He found a shiny red ball near the flowers. He wagged his tail and barked happily.',
      question: 'What did Biscuit find in the meadow?',
      answers: ['a shiny red ball', 'a gold hat', 'a big cake'],
    },
    {
      text: 'Princess Rosie has a bright gold crown. Before the royal tea party, she puts it on and smiles at her bunny.',
      question: 'When does Princess Rosie wear her crown?',
      answers: ['to the royal tea party', 'in the swimming pool', 'while sleeping'],
    },
    {
      text: 'Clover the bunny ate two sweet carrots. Then he hopped down the garden path to his cozy bed.',
      question: 'What did Clover eat?',
      answers: ['two sweet carrots', 'a lemon pie', 'a green apple'],
    },
    {
      text: 'It is a sunny summer day. Ava and her pony splash in the cool brook. Tiny blue butterflies flutter past.',
      question: 'Where do Ava and her pony splash?',
      answers: ['in the cool brook', 'in the castle library', 'inside the barn'],
    },
    {
      text: 'Twinkle the unicorn raced down the yellow road. She jumped over a small puddle and won a gold star!',
      question: 'What did Twinkle jump over?',
      answers: ['a small puddle', 'a tall mountain', 'a wooden bridge'],
    },
  ],
  2: [
    {
      text: 'Luna wanted to adopt a puppy. Her mom took her to the cozy animal shelter. A small fluffy white puppy licked her hand, so Luna named him Snowball.',
      question: 'Why did Luna name the puppy Snowball?',
      answers: ['Because he was small and white', 'Because it was snowing outside', 'Because he loved ice cream'],
    },
    {
      text: 'Whiskers climbed up a tall cherry tree to watch a bluebird. When it was time for lunch, she could not climb down. A kind firefighter used a tall ladder to bring her safely to the grass.',
      question: 'How did Whiskers get down from the tree?',
      answers: ['A firefighter used a ladder', 'She flew down with the bird', 'She jumped into a pond'],
    },
    {
      text: 'Princess Ivy planted tiny striped seeds in early spring. She watered her garden bed every morning before breakfast. By summer, golden sunflowers towered above the stone wall.',
      question: 'What grew in Princess Ivy’s garden?',
      answers: ['golden sunflowers', 'purple carrots', 'red tulips'],
    },
    {
      text: 'Every Saturday morning, Grace bakes berry muffins with her grandma in the sunlit kitchen. When the muffins cool, they pack a wicker basket and share them with their neighbors.',
      question: 'Who do Grace and her grandma share muffins with?',
      answers: ['their neighbors', 'the castle horses', 'the royal orchestra'],
    },
    {
      text: 'Daisy the pony ran her fastest race across the clover meadow. After crossing the ribbon, she drank cool spring water and rested in the cool shade of an old oak tree.',
      question: 'Why did Daisy rest under the oak tree?',
      answers: ['She was tired after the race', 'She was hiding from rain', 'She lost her horseshoe'],
    },
    {
      text: 'Before the Starlight Grand Prix, Princess Aria checked her unicorn’s saddle and packed three carrots. She told her pony, "Whether we finish first or second, we will do our best!"',
      question: 'What did Princess Aria pack for the race?',
      answers: ['three carrots', 'a silver umbrella', 'a storybook'],
    },
  ],
  3: [
    {
      text: 'Princess Nora loved exploring old maps. One morning she discovered a folded map tucked inside a castle library book. It revealed a secret orchid garden hidden behind the crystal waterfall.',
      question: 'Where was the secret orchid garden located?',
      answers: ['behind the crystal waterfall', 'under the dining hall', 'inside the library'],
    },
    {
      text: 'Cats sleep about 15 hours each day to save energy. They are naturally most awake at dawn and dusk, because their wild ancestors hunted when the sky was dim.',
      question: 'When are cats naturally most awake?',
      answers: ['at dawn and dusk', 'at bright noon', 'only at midnight'],
    },
    {
      text: 'Maya felt butterflies in her stomach before the school spelling bee. Every evening she practiced tricky words aloud with her older brother. On stage, she spelled "beautiful" cleanly and won a ribbon.',
      question: 'How did Maya prepare for the spelling bee?',
      answers: ['She practiced words every evening', 'She wrote a poem', 'She watched cartoons'],
    },
    {
      text: 'Dolphins live in the ocean, yet they are mammals rather than fish. They swim to the surface to breathe fresh air through a blowhole on top of their heads.',
      question: 'How do dolphins breathe air?',
      answers: ['through a blowhole on their heads', 'using underwater gills', 'through their flippers'],
    },
  ],
};

export const PRINCESS_RACERS: PrincessRacer[] = [
  {
    id: 'aria-unicorn',
    name: 'Princess Aria',
    mountName: 'Starlight Unicorn',
    mountType: 'unicorn',
    dressColor: '#C92A76',
    accentColor: '#F59E0B',
    maneColor: '#F472B6',
    speedRating: 4,
    boostRating: 5,
    unlockStars: 0,
    tagline: 'Rainbow horn turbo & silky meadow speed',
  },
  {
    id: 'maya-pegasus',
    name: 'Princess Maya',
    mountName: 'Cloud Pegasus',
    mountType: 'pegasus',
    dressColor: '#2574C8',
    accentColor: '#38BDF8',
    maneColor: '#93C5FD',
    speedRating: 5,
    boostRating: 4,
    unlockStars: 0,
    tagline: 'Feathered wings that glide over every puddle',
  },
  {
    id: 'chloe-pony',
    name: 'Princess Chloe',
    mountName: 'Buttercup Pony',
    mountType: 'pony',
    dressColor: '#0E9F8B',
    accentColor: '#FBBF24',
    maneColor: '#FDE047',
    speedRating: 4,
    boostRating: 4,
    unlockStars: 0,
    tagline: 'Agile turns & extra-lucky star magnet',
  },
  {
    id: 'luna-dragon',
    name: 'Princess Luna',
    mountName: 'Crystal Dragon',
    mountType: 'dragon',
    dressColor: '#7C3AED',
    accentColor: '#F59E0B',
    maneColor: '#C4B5FD',
    speedRating: 5,
    boostRating: 5,
    unlockStars: 25,
    tagline: 'Unlock at 25 Stars · Royal starfire turbo',
  },
];

export const PETS: Pet[] = [
  { id: 'whiskers', emoji: '🐱', name: 'Whiskers', kind: 'Kitten', cost: 0, sound: 'Meow! Let’s explore!', favoriteTreat: 'Warm Milk', trait: 'Loves cozy storybooks' },
  { id: 'biscuit', emoji: '🐶', name: 'Biscuit', kind: 'Puppy', cost: 5, sound: 'Woof woof! You are awesome!', favoriteTreat: 'Honey Biscuit', trait: 'Fastest tail wag in the castle' },
  { id: 'clover', emoji: '🐰', name: 'Clover', kind: 'Bunny', cost: 12, sound: 'Boing! Hop hop hooray!', favoriteTreat: 'Sweet Carrot', trait: 'Counts garden flowers' },
  { id: 'peanut', emoji: '🐹', name: 'Peanut', kind: 'Hamster', cost: 20, sound: 'Squeak! Great job!', favoriteTreat: 'Sunflower Seed', trait: 'Carries tiny secret notes' },
  { id: 'twinkle', emoji: '🦄', name: 'Twinkle', kind: 'Unicorn', cost: 30, sound: 'Neigh! Sparkle power!', favoriteTreat: 'Starlight Apple', trait: 'Champion of the Grand Prix' },
  { id: 'daisy', emoji: '🐴', name: 'Daisy', kind: 'Pony', cost: 42, sound: 'Neigh! Ready to gallop!', favoriteTreat: 'Sugar Cube', trait: 'Loves clover meadows' },
  { id: 'mittens', emoji: '🐈', name: 'Mittens', kind: 'Castle Cat', cost: 55, sound: 'Purr! So smart!', favoriteTreat: 'Salmon Bite', trait: 'Guards the Library Tower' },
  { id: 'rocket', emoji: '🐕', name: 'Rocket', kind: 'Speed Pup', cost: 70, sound: 'Arf! Full speed ahead!', favoriteTreat: 'Crunchy Bone', trait: 'Cheers at the finish line' },
  { id: 'flutter', emoji: '🦋', name: 'Flutter', kind: 'Butterfly', cost: 85, sound: 'Flitter flutter! Magical!', favoriteTreat: 'Rose Nectar', trait: 'Paints rainbows in the sky' },
  { id: 'bamboo', emoji: '🐼', name: 'Bamboo', kind: 'Panda', cost: 100, sound: 'Munch munch! Brilliant!', favoriteTreat: 'Crisp Bamboo', trait: 'Master of calm thinking' },
  { id: 'ginger', emoji: '🦊', name: 'Ginger', kind: 'Meadow Fox', cost: 120, sound: 'Yip yip! Clever thinker!', favoriteTreat: 'Wild Berries', trait: 'Finds hidden forest paths' },
  { id: 'splash', emoji: '🐬', name: 'Splash', kind: 'Dolphin', cost: 140, sound: 'Click whistle! Splashy win!', favoriteTreat: 'Sea Berry', trait: 'Leaps over Crystal River' },
  { id: 'grace', emoji: '🦢', name: 'Grace', kind: 'Royal Swan', cost: 165, sound: 'Honk softly! Graceful work!', favoriteTreat: 'Lily Treat', trait: 'Glides beneath the Rainbow Bridge' },
  { id: 'koko', emoji: '🐨', name: 'Koko', kind: 'Koala', cost: 190, sound: 'Snuggle! You solved it!', favoriteTreat: 'Sweet Leaf', trait: 'Loves reading chapter books' },
  { id: 'rosy', emoji: '🦩', name: 'Rosy', kind: 'Flamingo', cost: 220, sound: 'Fabulous balance, princess!', favoriteTreat: 'Pink Berry', trait: 'Stands on one leg while counting' },
  { id: 'sparkle', emoji: '🐉', name: 'Sparkle', kind: 'Friendly Dragon', cost: 260, sound: 'Roar gently! Warm sparkles!', favoriteTreat: 'Cinnamon Tart', trait: 'Lights the castle lanterns' },
  { id: 'jewel', emoji: '🦚', name: 'Jewel', kind: 'Peacock', cost: 300, sound: 'Shimmer and shine! Royal work!', favoriteTreat: 'Golden Pear', trait: 'Shows off dazzling emerald feathers' },
  { id: 'fifi', emoji: '🐩', name: 'Fifi', kind: 'Royal Poodle', cost: 350, sound: 'Ruff! Tres magnifique!', favoriteTreat: 'Vanilla Cupcake', trait: 'Hostess of the Royal Tea Party' },
  { id: 'midnight', emoji: '🐈‍⬛', name: 'Midnight', kind: 'Starlight Cat', cost: 400, sound: 'Meow! Constellation magic!', favoriteTreat: 'Moon Cookie', trait: 'Knows every star in the sky' },
  { id: 'crown', emoji: '👑', name: 'Crown of Sparkles', kind: 'Royal Heirloom', cost: 500, sound: 'Hail to the Grand Princess Scholar!', favoriteTreat: 'Golden Polish', trait: 'Ultimate treasure of Sparkle Kingdom' },
];

export const PRAISE_SHORT = [
  'Brilliant!',
  'Royal work!',
  'Sparkly job!',
  'Super star!',
  'Amazing!',
  'Purr-fect!',
  'Magical!',
  'You did it!',
];

export const CHEER_LINES = [
  'You are such a sharp thinker!',
  'Your brain is sparkling today!',
  'What a fantastic reader and math explorer!',
  'You worked it out all by yourself!',
  'Every puzzle makes your mind even stronger!',
  'Your pet friend is doing a happy dance!',
  'That was royal-level cleverness!',
  'You are brave, bright, and unstoppable!',
];

export const OOPS_LINES = [
  'So close! Let’s look again together.',
  'Good try! Mistakes help our brains grow stronger.',
  'Almost there! Give another choice a try.',
  'Take your time—you’ve got this!',
];

export function randInt(max: number): number {
  return Math.floor(Math.random() * max);
}

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[randInt(arr.length)];
}

export function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const VISUAL_EMOJIS = ['🧁', '🍓', '🌸', '⭐', '🦋', '💎', '🐰', '🐱'];

function buildNumericOptions(answer: number, spreadOverride?: number): number[] {
  const set = new Set<number>([answer]);
  const spread = spreadOverride ?? Math.max(3, Math.round(Math.abs(answer) * 0.25));
  let guard = 0;
  while (set.size < 4 && guard++ < 80) {
    const offset = randInt(spread * 2 + 1) - spread;
    const candidate = answer + offset;
    if (candidate >= 0 && candidate !== answer) {
      set.add(candidate);
    }
  }
  let fallback = answer + 1;
  while (set.size < 4) {
    set.add(fallback++);
  }
  return shuffleArray([...set]);
}

export function generateMathProblem(
  kind: 'add' | 'sub' | 'place-value' | 'tens-add' | 'missing' | 'compare' | 'story-math' | 'mix',
  grade: GradeLevel
): MathProblem {
  const effectiveKind =
    kind === 'mix'
      ? pickRandom(
          grade === 1
            ? (['add', 'sub', 'place-value', 'tens-add', 'missing', 'compare'] as const)
            : (['add', 'sub', 'place-value', 'tens-add', 'missing', 'compare', 'story-math'] as const)
        )
      : kind;

  const emoji = pickRandom(VISUAL_EMOJIS);

  if (effectiveKind === 'add') {
    let a: number;
    let b: number;
    if (grade === 1) {
      a = 1 + randInt(10);
      b = 1 + randInt(10); // Sums up to 20 — core 1st grade fluency!
    } else if (grade === 2) {
      a = 12 + randInt(48);
      b = 5 + randInt(35);
    } else {
      a = 110 + randInt(350);
      b = 25 + randInt(250);
    }
    const ans = a + b;
    return {
      question: `${a} + ${b} = ?`,
      answer: ans,
      options: buildNumericOptions(ans, grade === 1 ? 4 : 12),
      speak: `What is ${a} plus ${b}?`,
      visualType: grade === 1 && a <= 10 && b <= 10 ? 'cups' : 'none',
      visualA: a,
      visualB: b,
      visualEmoji: emoji,
      hint: grade === 1 ? `Start at ${Math.max(a, b)} and count up ${Math.min(a, b)}.` : `Try adding the tens first, then the ones!`,
    };
  }

  if (effectiveKind === 'sub') {
    let a: number;
    let b: number;
    if (grade === 1) {
      a = 4 + randInt(15); // within 18
      b = 1 + randInt(Math.min(a, 10));
    } else if (grade === 2) {
      a = 24 + randInt(65);
      b = 6 + randInt(Math.min(a - 5, 35));
    } else {
      a = 220 + randInt(580);
      b = 30 + randInt(180);
    }
    const ans = a - b;
    return {
      question: `${a} − ${b} = ?`,
      answer: ans,
      options: buildNumericOptions(ans, grade === 1 ? 4 : 12),
      speak: `What is ${a} minus ${b}?`,
      visualType: grade === 1 && a <= 14 ? 'sub' : 'none',
      visualA: a,
      visualB: b,
      visualEmoji: emoji,
      hint: `Count back ${b} from ${a}, or think: ${b} plus what equals ${a}?`,
    };
  }

  if (effectiveKind === 'tens-add') {
    let a: number;
    let b: number;
    if (grade === 1) {
      a = 10 * (1 + randInt(5));
      b = 10 * (1 + randInt(9 - a / 10));
    } else if (grade === 2) {
      if (randInt(3) === 0) {
        a = 100 * (1 + randInt(5));
        b = 10 * (1 + randInt(8));
      } else {
        a = 10 * (2 + randInt(7));
        b = 10 * (1 + randInt(8));
      }
    } else {
      a = 100 * (1 + randInt(6));
      b = 100 * (1 + randInt(5));
    }
    const ans = a + b;
    return {
      question: `${a} + ${b} = ?`,
      answer: ans,
      options: shuffleArray(
        Array.from(new Set([ans, ans + 10, Math.max(10, ans - 10), ans + 20])).slice(0, 4)
      ),
      speak: `What is ${a} plus ${b}?`,
      visualType: grade === 1 ? 'tens' : 'none',
      visualA: a / 10,
      visualB: b / 10,
      hint: 'Count by tens!',
    };
  }

  if (effectiveKind === 'place-value') {
    if (grade === 1) {
      if (randInt(2) === 0) {
        const tens = 1 + randInt(6);
        const ones = randInt(10);
        const ans = tens * 10 + ones;
        return {
          question: `${tens} tens and ${ones} ones`,
          answer: ans,
          options: shuffleArray(
            Array.from(
              new Set([
                ans,
                ones * 10 + tens === ans ? ans + 10 : ones * 10 + tens,
                ans + 1,
                Math.max(1, ans - 10),
              ])
            )
          ).slice(0, 4),
          speak: `${tens} tens and ${ones} ones makes what number?`,
          visualType: 'tens',
          visualA: tens,
          visualB: ones,
          hint: 'Each stack of ten is 10, plus the extra ones!',
        };
      }
      // Count visual items up to 18
      const count = 6 + randInt(12);
      return {
        question: 'How many royal treasures?',
        answer: count,
        options: buildNumericOptions(count, 3),
        speak: 'Count the treasures! How many are there?',
        visualType: 'count',
        visualA: count,
        visualEmoji: emoji,
        hint: 'Try counting in groups of 2 or 5!',
      };
    }

    if (grade === 2) {
      // Royal Coins (dimes = 10¢, nickels = 5¢, pennies = 1¢) OR Hundreds/Tens/Ones
      if (randInt(2) === 0) {
        const dimes = 1 + randInt(5);
        const nickels = randInt(3);
        const pennies = randInt(5);
        const ans = dimes * 10 + nickels * 5 + pennies;
        return {
          question: `${dimes} dimes, ${nickels} nickels, ${pennies} pennies`,
          answer: `${ans}¢`,
          options: buildNumericOptions(ans, 10).map((n) => `${n}¢`),
          speak: `How much is ${dimes} dimes, ${nickels} nickels, and ${pennies} pennies?`,
          visualType: 'coins',
          visualA: dimes * 100 + nickels * 10 + pennies,
          hint: 'Dimes are 10¢, nickels are 5¢, and pennies are 1¢!',
        };
      }
      const tens = 2 + randInt(8);
      const ones = randInt(10);
      const ans = tens * 10 + ones;
      return {
        question: `${tens} tens and ${ones} ones`,
        answer: ans,
        options: buildNumericOptions(ans, 12),
        speak: `What number has ${tens} tens and ${ones} ones?`,
        visualType: 'tens',
        visualA: tens,
        visualB: ones,
        hint: 'Put the tens digit first, then the ones digit!',
      };
    }

    // Grade 3: Early Multiplication
    const a = 2 + randInt(8);
    const b = 2 + randInt(8);
    const ans = a * b;
    return {
      question: `${a} × ${b} = ?`,
      answer: ans,
      options: buildNumericOptions(ans, 8),
      speak: `What is ${a} times ${b}?`,
      visualType: 'none',
      hint: `Think of ${a} equal groups of ${b}!`,
    };
  }

  if (effectiveKind === 'missing') {
    let a: number;
    let b: number;
    if (grade === 1) {
      a = 2 + randInt(9);
      b = 1 + randInt(9);
    } else if (grade === 2) {
      a = 10 + randInt(30);
      b = 3 + randInt(18);
    } else {
      a = 20 + randInt(60);
      b = 10 + randInt(40);
    }
    const sum = a + b;
    const isSub = grade >= 2 && randInt(3) === 0;
    if (isSub) {
      return {
        question: `${sum} − □ = ${a}`,
        answer: b,
        options: buildNumericOptions(b, grade === 1 ? 3 : 8),
        speak: `${sum} minus what mystery number equals ${a}?`,
        visualType: 'none',
        hint: `How far is it from ${a} up to ${sum}?`,
      };
    }
    const leftBlank = randInt(2) === 0;
    return {
      question: leftBlank ? `□ + ${b} = ${sum}` : `${a} + □ = ${sum}`,
      answer: leftBlank ? a : b,
      options: buildNumericOptions(leftBlank ? a : b, grade === 1 ? 3 : 8),
      speak: leftBlank
        ? `What mystery number plus ${b} equals ${sum}?`
        : `${a} plus what mystery number equals ${sum}?`,
      visualType: 'none',
      hint: `Count up to ${sum} to discover the mystery number!`,
    };
  }

  if (effectiveKind === 'compare') {
    const limit = grade === 1 ? 40 : grade === 2 ? 120 : 500;
    const a = 2 + randInt(limit);
    const b = randInt(5) === 0 ? a : 2 + randInt(limit);
    const ans = a > b ? '>' : a < b ? '<' : '=';
    return {
      question: `${a}   ○   ${b}`,
      answer: ans,
      options: ['>', '<', '='],
      speak: `Is ${a} greater than, less than, or equal to ${b}?`,
      visualType: 'compare',
      hint: 'The open mouth points toward the bigger number!',
    };
  }

  // Word Problems (story-math)
  const templates = [
    () => {
      const a = grade === 1 ? 3 + randInt(7) : 14 + randInt(25);
      const b = grade === 1 ? 2 + randInt(7) : 8 + randInt(20);
      const ans = a + b;
      const q = `Princess Aria collected ${a} golden stars on lap one and ${b} more stars on lap two. How many stars did she collect in all?`;
      return { q, ans };
    },
    () => {
      const a = grade === 1 ? 8 + randInt(9) : 25 + randInt(35);
      const b = grade === 1 ? 2 + randInt(6) : 7 + randInt(16);
      const ans = a - b;
      const q = `The Royal Bakery made ${a} frosted cupcakes. The unicorns ate ${b} of them before tea! How many cupcakes are left?`;
      return { q, ans };
    },
    () => {
      const a = grade === 1 ? 4 + randInt(6) : 12 + randInt(24);
      const b = grade === 1 ? 3 + randInt(6) : 10 + randInt(20);
      const ans = a + b;
      const q = `Whiskers found ${a} glowing fireflies in the meadow and Biscuit found ${b} more by the river. How many fireflies did they find together?`;
      return { q, ans };
    },
    () => {
      const groups = grade === 1 ? 2 + randInt(3) : 3 + randInt(4);
      const each = grade === 1 ? 2 : 3 + randInt(4);
      const ans = groups * each;
      const q =
        grade === 1
          ? `There are ${groups} bunnies in the garden. Each bunny gets 2 sweet carrots. How many carrots do they get in all?`
          : `There are ${groups} royal carriages. Each carriage carries ${each} golden lanterns. How many lanterns are there in all?`;
      return { q, ans };
    },
  ];
  const chosen = pickRandom(templates)();
  return {
    question: chosen.q,
    answer: chosen.ans,
    options: buildNumericOptions(chosen.ans, grade === 1 ? 4 : 10),
    speak: chosen.q,
    isWordProblem: true,
    hint: 'Look closely: are we putting numbers together or taking some away?',
  };
}
