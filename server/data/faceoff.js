// Face-Off picture decks. Each picture is an emoji (e) with its name (n).
// The host judges spoken answers on the iPad, so alias is a hint for the host.

const DECKS = [
  {
    id: 'office', name: 'Office Supplies', icon: '📎',
    items: [
      { e: '📎', n: 'Paperclip' }, { e: '✂️', n: 'Scissors' }, { e: '📌', n: 'Pushpin', alias: ['thumbtack', 'tack'] },
      { e: '✏️', n: 'Pencil' }, { e: '🖊️', n: 'Pen' }, { e: '🖍️', n: 'Crayon' }, { e: '📏', n: 'Ruler' },
      { e: '📐', n: 'Triangle ruler', alias: ['set square', 'triangle'] }, { e: '📓', n: 'Notebook' },
      { e: '📅', n: 'Calendar' }, { e: '📋', n: 'Clipboard' }, { e: '📁', n: 'Folder' }, { e: '🗑️', n: 'Trash can', alias: ['wastebasket', 'garbage can'] },
      { e: '✉️', n: 'Envelope' }, { e: '🖇️', n: 'Linked paperclips', alias: ['paperclips'] }, { e: '📦', n: 'Box', alias: ['package'] },
      { e: '🏷️', n: 'Tag', alias: ['label', 'price tag'] }, { e: '🔖', n: 'Bookmark' }, { e: '🗄️', n: 'Filing cabinet' },
      { e: '⌨️', n: 'Keyboard' }, { e: '🖱️', n: 'Mouse' }, { e: '🖨️', n: 'Printer' }, { e: '💼', n: 'Briefcase' },
      { e: '📚', n: 'Books' }, { e: '📰', n: 'Newspaper' }, { e: '🧮', n: 'Abacus' }, { e: '🖋️', n: 'Fountain pen' },
      { e: '📇', n: 'Rolodex', alias: ['card file'] }, { e: '💻', n: 'Laptop', alias: ['computer'] }, { e: '☎️', n: 'Telephone', alias: ['phone'] },
    ],
  },
  {
    id: 'tools', name: 'Tools & Garage', icon: '🔨',
    items: [
      { e: '🔨', n: 'Hammer' }, { e: '🪛', n: 'Screwdriver' }, { e: '🔧', n: 'Wrench' }, { e: '🪚', n: 'Saw' },
      { e: '🪓', n: 'Axe' }, { e: '⛏️', n: 'Pickaxe' }, { e: '🔩', n: 'Nut and bolt', alias: ['bolt', 'screw'] },
      { e: '🧲', n: 'Magnet' }, { e: '🪜', n: 'Ladder' }, { e: '🧰', n: 'Toolbox' }, { e: '🔦', n: 'Flashlight' },
      { e: '🧹', n: 'Broom' }, { e: '🪣', n: 'Bucket' }, { e: '🔗', n: 'Chain', alias: ['link'] },
      { e: '🧯', n: 'Fire extinguisher' }, { e: '🔋', n: 'Battery' }, { e: '💡', n: 'Light bulb' }, { e: '🔌', n: 'Plug' },
      { e: '🗜️', n: 'Clamp', alias: ['vise'] }, { e: '🪝', n: 'Hook' }, { e: '🧱', n: 'Brick' }, { e: '🪤', n: 'Mousetrap' },
      { e: '⚙️', n: 'Gear' }, { e: '🛞', n: 'Tire', alias: ['wheel'] }, { e: '🧪', n: 'Test tube' }, { e: '⛽', n: 'Gas pump' },
      { e: '🪵', n: 'Wood', alias: ['log'] }, { e: '🔒', n: 'Lock', alias: ['padlock'] }, { e: '🔑', n: 'Key' }, { e: '🧽', n: 'Sponge' },
    ],
  },
  {
    id: 'food', name: 'Food', icon: '🍕',
    items: [
      { e: '🍕', n: 'Pizza' }, { e: '🍔', n: 'Hamburger', alias: ['burger'] }, { e: '🌭', n: 'Hot dog' }, { e: '🌮', n: 'Taco' },
      { e: '🍿', n: 'Popcorn' }, { e: '🍩', n: 'Donut', alias: ['doughnut'] }, { e: '🍪', n: 'Cookie' }, { e: '🧁', n: 'Cupcake' },
      { e: '🥞', n: 'Pancakes' }, { e: '🥓', n: 'Bacon' }, { e: '🥚', n: 'Egg' }, { e: '🧀', n: 'Cheese' }, { e: '🍞', n: 'Bread' },
      { e: '🥐', n: 'Croissant' }, { e: '🥨', n: 'Pretzel' }, { e: '🍦', n: 'Ice cream', alias: ['soft serve'] },
      { e: '🍎', n: 'Apple' }, { e: '🍌', n: 'Banana' }, { e: '🍓', n: 'Strawberry' }, { e: '🍇', n: 'Grapes' },
      { e: '🍉', n: 'Watermelon' }, { e: '🍍', n: 'Pineapple' }, { e: '🥕', n: 'Carrot' }, { e: '🌽', n: 'Corn' },
      { e: '🥦', n: 'Broccoli' }, { e: '🍄', n: 'Mushroom' }, { e: '🥑', n: 'Avocado' }, { e: '🍋', n: 'Lemon' },
      { e: '🥥', n: 'Coconut' }, { e: '🍝', n: 'Spaghetti', alias: ['pasta'] },
    ],
  },
  {
    id: 'animals', name: 'Animals', icon: '🦁',
    items: [
      { e: '🐶', n: 'Dog' }, { e: '🐱', n: 'Cat' }, { e: '🐭', n: 'Mouse' }, { e: '🐰', n: 'Rabbit', alias: ['bunny'] },
      { e: '🦊', n: 'Fox' }, { e: '🐻', n: 'Bear' }, { e: '🐼', n: 'Panda' }, { e: '🐨', n: 'Koala' }, { e: '🐯', n: 'Tiger' },
      { e: '🦁', n: 'Lion' }, { e: '🐮', n: 'Cow' }, { e: '🐷', n: 'Pig' }, { e: '🐸', n: 'Frog' }, { e: '🐵', n: 'Monkey' },
      { e: '🐔', n: 'Chicken' }, { e: '🐧', n: 'Penguin' }, { e: '🦆', n: 'Duck' }, { e: '🦉', n: 'Owl' }, { e: '🐴', n: 'Horse' },
      { e: '🦄', n: 'Unicorn' }, { e: '🐝', n: 'Bee' }, { e: '🐢', n: 'Turtle' }, { e: '🐍', n: 'Snake' }, { e: '🐙', n: 'Octopus' },
      { e: '🦀', n: 'Crab' }, { e: '🐬', n: 'Dolphin' }, { e: '🦈', n: 'Shark' }, { e: '🐘', n: 'Elephant' }, { e: '🦒', n: 'Giraffe' },
      { e: '🦓', n: 'Zebra' }, { e: '🦘', n: 'Kangaroo' }, { e: '🦋', n: 'Butterfly' },
    ],
  },
  {
    id: 'sports', name: 'Sports & Games', icon: '🏈',
    items: [
      { e: '⚽', n: 'Soccer ball' }, { e: '🏀', n: 'Basketball' }, { e: '🏈', n: 'Football' }, { e: '⚾', n: 'Baseball' },
      { e: '🎾', n: 'Tennis ball', alias: ['tennis'] }, { e: '🏐', n: 'Volleyball' }, { e: '🎱', n: 'Pool ball', alias: ['8 ball', 'eight ball', 'billiards'] },
      { e: '🏓', n: 'Ping pong', alias: ['table tennis'] }, { e: '🏒', n: 'Hockey stick', alias: ['hockey'] }, { e: '🥊', n: 'Boxing glove' },
      { e: '🎳', n: 'Bowling' }, { e: '⛳', n: 'Golf', alias: ['golf flag'] }, { e: '🏹', n: 'Bow and arrow', alias: ['archery'] },
      { e: '🎣', n: 'Fishing pole', alias: ['fishing'] }, { e: '🛹', n: 'Skateboard' }, { e: '⛸️', n: 'Ice skate' }, { e: '🎿', n: 'Skis' },
      { e: '🛷', n: 'Sled' }, { e: '🏆', n: 'Trophy' }, { e: '🥇', n: 'Gold medal', alias: ['medal'] }, { e: '🎯', n: 'Darts', alias: ['bullseye', 'dartboard'] },
      { e: '🎲', n: 'Dice', alias: ['die'] }, { e: '♟️', n: 'Chess', alias: ['pawn'] }, { e: '🃏', n: 'Joker', alias: ['playing card'] },
      { e: '🧩', n: 'Puzzle piece', alias: ['puzzle'] }, { e: '🪁', n: 'Kite' }, { e: '🥏', n: 'Frisbee', alias: ['flying disc'] },
      { e: '🏏', n: 'Cricket' }, { e: '🪀', n: 'Yo-yo' }, { e: '🎮', n: 'Video game controller', alias: ['controller'] },
    ],
  },
  {
    id: 'house', name: 'Around the House', icon: '🛋️',
    items: [
      { e: '🛏️', n: 'Bed' }, { e: '🛋️', n: 'Couch', alias: ['sofa'] }, { e: '🪑', n: 'Chair' }, { e: '🚪', n: 'Door' },
      { e: '🪟', n: 'Window' }, { e: '🚽', n: 'Toilet' }, { e: '🛁', n: 'Bathtub' }, { e: '🚿', n: 'Shower' }, { e: '🪞', n: 'Mirror' },
      { e: '🧸', n: 'Teddy bear' }, { e: '🖼️', n: 'Picture frame', alias: ['painting'] }, { e: '🕯️', n: 'Candle' },
      { e: '⏰', n: 'Alarm clock', alias: ['clock'] }, { e: '📺', n: 'Television', alias: ['tv'] }, { e: '🧺', n: 'Basket' },
      { e: '🧻', n: 'Toilet paper' }, { e: '🧼', n: 'Soap' }, { e: '🪥', n: 'Toothbrush' }, { e: '🪴', n: 'Potted plant', alias: ['plant'] },
      { e: '🎈', n: 'Balloon' }, { e: '☂️', n: 'Umbrella' }, { e: '🎁', n: 'Present', alias: ['gift'] }, { e: '🛒', n: 'Shopping cart' },
      { e: '🧦', n: 'Socks' }, { e: '👟', n: 'Sneaker', alias: ['shoe'] }, { e: '🧢', n: 'Baseball cap', alias: ['hat', 'cap'] },
      { e: '👓', n: 'Glasses' }, { e: '🔔', n: 'Bell' }, { e: '🧴', n: 'Lotion bottle', alias: ['lotion'] }, { e: '🍽️', n: 'Plate' },
    ],
  },
  {
    id: 'vehicles', name: 'Things That Go', icon: '🚗',
    items: [
      { e: '🚗', n: 'Car' }, { e: '🚕', n: 'Taxi', alias: ['cab'] }, { e: '🚌', n: 'Bus' }, { e: '🚑', n: 'Ambulance' },
      { e: '🚒', n: 'Fire truck', alias: ['fire engine'] }, { e: '🚓', n: 'Police car', alias: ['cop car'] }, { e: '🚚', n: 'Truck', alias: ['delivery truck'] },
      { e: '🚜', n: 'Tractor' }, { e: '🏍️', n: 'Motorcycle' }, { e: '🚲', n: 'Bicycle', alias: ['bike'] }, { e: '🛴', n: 'Scooter' },
      { e: '🚂', n: 'Train', alias: ['locomotive', 'steam engine'] }, { e: '🚁', n: 'Helicopter' }, { e: '✈️', n: 'Airplane', alias: ['plane'] },
      { e: '🚀', n: 'Rocket' }, { e: '🛸', n: 'UFO', alias: ['flying saucer'] }, { e: '⛵', n: 'Sailboat' }, { e: '🚤', n: 'Speedboat' },
      { e: '🛶', n: 'Canoe' }, { e: '🚢', n: 'Ship' }, { e: '🛻', n: 'Pickup truck' }, { e: '🏎️', n: 'Race car' },
      { e: '🛵', n: 'Moped' }, { e: '🚦', n: 'Traffic light' }, { e: '🛹', n: 'Skateboard' }, { e: '🚠', n: 'Gondola', alias: ['cable car'] },
      { e: '🚐', n: 'Van', alias: ['minivan'] }, { e: '🚛', n: 'Semi truck', alias: ['big rig'] }, { e: '🛺', n: 'Rickshaw', alias: ['tuk tuk'] }, { e: '🛼', n: 'Roller skate' },
    ],
  },
];

module.exports = { DECKS };
