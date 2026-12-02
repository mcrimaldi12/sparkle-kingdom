import { AdventureChapter } from '../types';

export const ADVENTURE_CHAPTERS: AdventureChapter[] = [
  {
    id: 'whispering-woods',
    number: 1,
    title: 'The Whispering Woods Rescue',
    realm: 'Whispering Emerald Woods',
    summary: 'Follow glowing woodland clues to help Whiskers the Kitten find her way back to the Royal Castle.',
    relicName: 'Emerald Compass',
    relicEmoji: '🧭',
    themeColor: '#0E9F8B',
    mapPin: { x: 20, y: 42 },
    stages: [
      {
        id: 'ww-1',
        location: 'Mossy Trailhead',
        speaker: 'Princess Aria',
        speakerEmoji: '👸',
        storyText:
          'Early this morning, Whiskers chased a golden butterfly into the Whispering Emerald Woods! A friendly owl points to two sparkling woodland trails.',
        branchChoices: [
          {
            label: 'Follow the glowing fireflies',
            flavorOutcome: 'The fireflies dance in a shimmering ribbon and illuminate a wooden trail sign!',
            bonusEmoji: '✨',
          },
          {
            label: 'Follow the tiny pawprints',
            flavorOutcome: 'You spot little kitten pawprints curving neatly toward a mossy trail sign!',
            bonusEmoji: '🐾',
          },
        ],
        challengeKind: 'sight-hear',
        challengeIntro: 'Listen to the owl’s magic trail word and tap the matching lantern to light the path!',
        successLine: 'The woodland lanterns glow bright gold and the forest path opens!',
      },
      {
        id: 'ww-2',
        location: 'Stepping-Stone Brook',
        speaker: 'Clover the Bunny',
        speakerEmoji: '🐰',
        storyText:
          'You reach a bubbling silver brook! Clover hops up and says, "I saw Whiskers cross right here, Princess! Let’s count the stepping stones so we hop safely across."',
        challengeKind: 'math-add',
        challengeIntro: 'Solve the stepping-stone sum to hop across the silver brook!',
        successLine: 'Splash-free! You and your pet friend bound across every sunlit stone!',
      },
      {
        id: 'ww-3',
        location: 'The Hollow Oak Gate',
        speaker: 'Pip the Fairy',
        speakerEmoji: '🧚',
        storyText:
          'A carved wooden archway blocks the sunlit glade. Pip flutters down holding a tiny silver scroll with a scrambled password sentence.',
        challengeKind: 'sentence-order',
        challengeIntro: 'Put the fairy’s words in order to unlock the Hollow Oak Gate!',
        successLine: 'Click! Vine blossoms swirl apart and the carved gate swings open!',
      },
      {
        id: 'ww-4',
        location: 'Fern Treehouse',
        speaker: 'Whiskers the Kitten',
        speakerEmoji: '🐱',
        storyText:
          'Meow! High up in the cozy fern treehouse, Whiskers waves her fluffy tail! The rope-ladder lock needs one mystery number to lower the wooden steps.',
        challengeKind: 'math-missing',
        challengeIntro: 'Discover the mystery number to lower the treehouse ladder!',
        successLine: 'Whiskers scurries right into your arms, purring like a little teacup!',
      },
    ],
  },
  {
    id: 'crystal-river',
    number: 2,
    title: 'The Rainbow Bridge Quest',
    realm: 'Crystal River Rainbow Bridge',
    summary: 'Team up with Twinkle the Unicorn to restore the shimmering colors of the Crystal River Rainbow Bridge.',
    relicName: 'Prism Tiara Gem',
    relicEmoji: '💎',
    themeColor: '#2574C8',
    mapPin: { x: 46, y: 63 },
    stages: [
      {
        id: 'cr-1',
        location: 'Waterfall Landing',
        speaker: 'Twinkle the Unicorn',
        speakerEmoji: '🦄',
        storyText:
          'A playful gust of river wind blew three crystal planks off the Rainbow Bridge! Twinkle stamps her hoof, eager to help rebuild it before sunset.',
        branchChoices: [
          {
            label: 'Gather rosy sunset crystals',
            flavorOutcome: 'Your basket fills with warm pink crystals that hum with gentle music!',
            bonusEmoji: '🌸',
          },
          {
            label: 'Gather sky-blue river crystals',
            flavorOutcome: 'Cool shimmering blue crystals leap right out of the waterfall mist into your hands!',
            bonusEmoji: '💧',
          },
        ],
        challengeKind: 'math-compare',
        challengeIntro: 'Compare the two crystal plank numbers so the bridge balances cleanly!',
        successLine: 'The first rainbow arch snaps into place with a musical chime!',
      },
      {
        id: 'cr-2',
        location: 'Mid-River Arch',
        speaker: 'Grace the Royal Swan',
        speakerEmoji: '🦢',
        storyText:
          'Grace glides up in the turquoise river below. "A missing word floated off the bridge’s poem stone, Princess! Can you place the right word back?"',
        challengeKind: 'fill-word',
        challengeIntro: 'Choose the missing word to complete the Rainbow Bridge verse!',
        successLine: 'A golden beam of light arcs across the entire river!',
      },
      {
        id: 'cr-3',
        location: 'Crystal Toll Lanterns',
        speaker: 'Twinkle the Unicorn',
        speakerEmoji: '🦄',
        storyText:
          'To light up the bridge’s magical lanterns for evening travelers, we need to count the sparkling tens and ones bundles!',
        challengeKind: 'math-tens',
        challengeIntro: 'Solve the royal bundle count to ignite the Rainbow Bridge lanterns!',
        successLine: 'Every crystal lantern shines like a star over the sparkling water!',
      },
      {
        id: 'cr-4',
        location: 'Eastern Riverbank',
        speaker: 'Splash the Dolphin',
        speakerEmoji: '🐬',
        storyText:
          'Splash leaps out of the water and flips a tiny waterproof scroll onto the bridge! Answer the story riddle to claim the Prism Tiara Gem.',
        challengeKind: 'story-riddle',
        challengeIntro: 'Read or listen to the river scroll and answer the riddle!',
        successLine: 'The Crystal River Rainbow Bridge is brighter than ever—and the Prism Gem is yours!',
      },
    ],
  },
  {
    id: 'sunbeam-bakery',
    number: 3,
    title: 'The Runaway Cupcake Parade',
    realm: 'Sunbeam Royal Bakery Village',
    summary: 'Help Biscuit the Puppy and the Village Baker rescue floating fairy cupcakes in time for the Royal Tea Party.',
    relicName: 'Golden Whisk Medallion',
    relicEmoji: '🧁',
    themeColor: '#C92A76',
    mapPin: { x: 64, y: 56 },
    stages: [
      {
        id: 'sb-1',
        location: 'Sunbeam Village Square',
        speaker: 'Biscuit the Puppy',
        speakerEmoji: '🐶',
        storyText:
          'Oh my! Pip accidentally sprinkled levitation sugar on the strawberry cupcakes, and now they are floating above the village fountain!',
        branchChoices: [
          {
            label: 'Catch them with a butterfly net',
            flavorOutcome: 'Swoosh! You scoop three giggling cupcakes right out of the breeze!',
            bonusEmoji: '🦋',
          },
          {
            label: 'Ring the tea-party dinner bell',
            flavorOutcome: 'Ding-a-ling! The floating cupcakes swirl happily back toward the bakery awning!',
            bonusEmoji: '🔔',
          },
        ],
        challengeKind: 'math-add',
        challengeIntro: 'Count the rescued cupcakes on the bakery trays to keep track of every treat!',
        successLine: 'Hooray! The first ribbon tray is stacked neat and frosted!',
      },
      {
        id: 'sb-2',
        location: 'Cinnamon Oven Kitchen',
        speaker: 'Fifi the Poodle',
        speakerEmoji: '🐩',
        storyText:
          'Chef Fifi adjusts her tall baker hat. "We need to read the secret frosting word out loud so the sprinkles stick!"',
        challengeKind: 'sight-hear',
        challengeIntro: 'Listen to Chef Fifi’s secret baking word and tap the matching jar!',
        successLine: 'Sparkling berry sprinkles land gently on every single cupcake!',
      },
      {
        id: 'sb-3',
        location: 'Garden Tea Table',
        speaker: 'Biscuit the Puppy',
        speakerEmoji: '🐶',
        storyText:
          'Time to set the lace tea tables! Look closely at the missing number on the royal invitation card so every guest gets a chair.',
        challengeKind: 'math-missing',
        challengeIntro: 'Solve the missing number to set all the royal tea chairs!',
        successLine: 'Every cushion is fluffed and every teacup is filled with warm honey tea!',
      },
      {
        id: 'sb-4',
        location: 'Fountain Courtyard',
        speaker: 'Pip the Fairy',
        speakerEmoji: '🧚',
        storyText:
          'Before the tea party begins, let’s put the royal welcome banner words in the right order!',
        challengeKind: 'sentence-order',
        challengeIntro: 'Tap the words in order to hang the Royal Tea Party banner!',
        successLine: 'Cheers echo through Sunbeam Village! You earned the Golden Whisk Medallion!',
      },
    ],
  },
  {
    id: 'starlight-tower',
    number: 4,
    title: 'The Dragon’s Library Mystery',
    realm: 'Starlight Library Tower',
    summary: 'Climb the winding lantern steps to help Sparkle the Friendly Dragon unlock the ancient Starlight Storybook.',
    relicName: 'Starlight Crown Seal',
    relicEmoji: '👑',
    themeColor: '#7C3AED',
    mapPin: { x: 86, y: 24 },
    stages: [
      {
        id: 'st-1',
        location: 'Spiral Lantern Steps',
        speaker: 'Sparkle the Friendly Dragon',
        speakerEmoji: '🐉',
        storyText:
          'Sparkle sneezes a tiny puff of golden glitter! "I wanted to read tonight’s bedtime constellation story, Princess, but the library star-lock needs a clever scholar!"',
        branchChoices: [
          {
            label: 'Ride the spiral velvet lift',
            flavorOutcome: 'Up, up, up! Golden gears chime softly as you glide past glowing bookshelves!',
            bonusEmoji: '✨',
          },
          {
            label: 'Climb the glowing star stairs',
            flavorOutcome: 'Every step chimes a musical note under your royal slippers!',
            bonusEmoji: '🌟',
          },
        ],
        challengeKind: 'fill-word',
        challengeIntro: 'Complete the constellation sentence to open the observatory door!',
        successLine: 'The vaulted doors open onto a glittering sky dome!',
      },
      {
        id: 'st-2',
        location: 'Telescope Balcony',
        speaker: 'Midnight the Starlight Cat',
        speakerEmoji: '🐈‍⬛',
        storyText:
          'Midnight gazes through the brass telescope. "Count these star clusters with me so we aim the telescope at the Crown Nebula!"',
        challengeKind: 'math-tens',
        challengeIntro: 'Solve the star-cluster place value to focus the brass telescope!',
        successLine: 'Aha! A constellation shaped just like a royal crown appears in the lens!',
      },
      {
        id: 'st-3',
        location: 'Golden Bookcase',
        speaker: 'Sparkle the Friendly Dragon',
        speakerEmoji: '🐉',
        storyText:
          'Two glowing crystal keys rest on the reading desk. Choose the right comparison sign to pick the heavier golden key!',
        challengeKind: 'math-compare',
        challengeIntro: 'Compare the numbers on the starlight keys!',
        successLine: 'The Starlight Storybook flips open with a shower of shimmering stars!',
      },
      {
        id: 'st-4',
        location: 'Starlight Reading Nook',
        speaker: 'Sparkle the Friendly Dragon',
        speakerEmoji: '🐉',
        storyText:
          'You made it to the final page of the Starlight Storybook! Read the tale and answer the final question to earn the Grand Starlight Crown Seal.',
        challengeKind: 'story-riddle',
        challengeIntro: 'Read or listen to the story and choose the true answer!',
        successLine: 'Magnificent! Sparkle bows warmly and presents you with the Starlight Crown Seal!',
      },
    ],
  },
];
