// Extra Face-Off cards, added to decks once (see store.js). Mostly from Jayson's own list.
// Picture cards have no picture here: the server finds a real photo for each one in the
// background (autophotos.js). "Answer=Wikipedia article" names the article to take it from;
// without "=", the answer itself is the article.
const cards = (s) => s.split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
  const [n, find] = x.split('=').map((y) => y.trim());
  return { n, find: find || n };
});
const B = '______';
const clue = (n, text, ...alias) => ({ n, text, ...(alias.length ? { alias } : {}) });

const EXTRA = [
  { deck: 'Shoes', hint: 'shoe', cards: cards(`Moccasins=Moccasin; Clogs=Clog; Ski Boots=Ski boot; Platform Shoes=Platform shoe; Bowling Shoes=Bowling shoe;
    Tap Shoes=Tap shoe; Slippers=Slipper; Loafers=Slip-on shoe; Cowboy Boots=Cowboy boot; Snowshoes=Snowshoe; Cleats=Cleat (shoe); Riding Boots=Riding boot;
    Espadrilles=Espadrille; Boat Shoes=Boat shoe; Rain Boots=Wellington boot; Mules=Mule (shoe); Slides=Slide (footwear)`) },
  { deck: 'Instruments', hint: 'instrument', cards: cards(`Triangle=Triangle (musical instrument); Xylophone; Castanets; Steel Drum=Steelpan; Sitar; Clarinet; Cello; Trombone;
    Didgeridoo; Cymbals=Cymbal; Kazoo; Harmonica; Sousaphone; Mandolin; Tambourine; Harp; Ukulele; Bagpipes`) },
  { deck: 'Bugs', hint: 'insect', cards: cards(`Dragonfly; Grasshopper; Praying Mantis=Mantis; Cicada; Stick Bug=Phasmatodea; Earwig; Tarantula; Silverfish; Wasp; Moth; Termite;
    Roly-Poly=Armadillidium vulgare; Firefly; Centipede; Flea; Bedbug=Bed bug`) },
  { deck: 'Desserts', hint: 'dessert', cards: cards(`Cheesecake; Brownies=Chocolate brownie; S'mores=S'more; Banana Split; Pumpkin Pie; Red Velvet Cake; Carrot Cake; Cobbler=Cobbler (food);
    Caramel Apple; Key Lime Pie; Funnel Cake; Pecan Pie; Crème Brûlée; Éclair; Tiramisu; Gingerbread Man; Lemon Meringue Pie; Cannoli; Macarons=Macaron; Fruitcake`) },
  { deck: 'BBQ', hint: 'food', cards: cards(`Charcoal; Tongs; Potato Salad; Coleslaw; Pulled Pork; Baked Beans; Kebab; Apron; Cooler; Brisket; Sausage; BBQ Sauce=Barbecue sauce;
    Mustard=Mustard (condiment); Ketchup; Corn Bread=Cornbread; Corn Hole=Cornhole; Horseshoes=Horseshoes (game); Grill=Barbecue grill; Mac and Cheese=Macaroni and cheese`) },
  { deck: 'Birds', hint: 'bird', cards: cards(`Hummingbird; Toucan; Seagull=Gull; Blue Jay; Woodpecker; Hawk=Red-tailed hawk; Kingfisher; Robin=American robin; Pelican; Roadrunner=Greater roadrunner;
    Falcon=Peregrine falcon; Cardinal=Northern cardinal; Goldfinch=American goldfinch; Ostrich=Common ostrich; Vulture=Turkey vulture; Puffin=Atlantic puffin; Emu`) },
  { deck: 'Drinks', hint: 'drink', cards: cards(`Orange Juice; Margarita; Water=Drinking water; Moscow Mule=Moscow mule; Mojito; Hot Chocolate; Iced Tea; Milkshake; Smoothie; Bloody Mary=Bloody Mary (cocktail);
    Eggnog; Espresso; Cranberry Juice; White Russian=White Russian (cocktail); Kombucha; Root Beer Float=Ice cream float; Apple Cider`) },
  { deck: 'Bathroom Items', hint: 'bathroom', cards: cards(`Mouthwash; Nail File; Curling Iron=Hair iron; Tweezers; Mascara; Dental Floss; Eyelash Curler; Bath Bomb; Pumice Stone=Pumice; Hair Brush=Hairbrush;
    Toothpaste; Hair Dryer; Q-Tips=Cotton swab; Towel; Bathrobe; Shower Curtain=Curtain; Faucet=Tap (valve); Nail Clippers=Nail clipper; Deodorant`) },
  { deck: 'Brunch', hint: 'food', cards: cards(`Omelette; Hash Browns; French Toast; Blueberry Muffin=Muffin; Scrambled Eggs; Eggs Benedict; Cinnamon Roll; English Muffin; Banana Bread; Deviled Eggs=Deviled egg;
    Quiche; Scone; Granola; Avocado Toast; Yogurt Parfait=Parfait; Frittata`) },
  { deck: 'Veggies', hint: 'vegetable', cards: cards(`Artichoke; Cauliflower; Spinach; Asparagus; Celery; Beet=Beetroot; Cabbage; Brussels Sprouts=Brussels sprout; Turnip; Green Beans=Green bean; Okra; Kale;
    Radish; Zucchini; Pumpkin; Leek`) },
  { deck: 'Fruits', hint: 'fruit', cards: cards(`Raspberries=Raspberry; Grapefruit; Persimmon; Passion Fruit=Passiflora edulis; Guava; Lychee; Cranberries=Cranberry; Blackberries=Blackberry; Papaya; Fig; Plum;
    Dragon Fruit=Pitaya; Apricot; Star Fruit=Carambola; Cantaloupe`) },
  { deck: 'Medical Devices', hint: 'medical', cards: cards(`Reflex Hammer; Medical Gown=Hospital gown; Braces=Dental braces; Prosthetic Leg=Prosthesis; Inhaler; Scalpel; Gauze; Pacemaker=Artificial cardiac pacemaker;
    Otoscope; Walker=Walker (mobility); Sling=Sling (medicine); Blood Pressure Cuff=Sphygmomanometer; Hearing Aid; Surgical Mask; Defibrillator; Eye Patch=Eyepatch; Cast=Orthopedic cast`) },
  { deck: 'International Foods', hint: 'food', cards: cards(`Escargot; Tabbouleh; Bibimbap; Tiramisu; Pho; Chicken Parmesan=Chicken parmesan; Spring Rolls=Spring roll; Ceviche; Kimchi; Tagine; Pad Thai=Pad thai; Hummus; Lasagna;
    Baklava; Poutine; Samosa; Pierogi; Fish and Chips=Fish and chips`) },
  { deck: 'Human Body', hint: 'anatomy', cards: cards(`Elbow; Knee; Toes=Toe; Rib Cage; Spine=Vertebral column; Skull; Thumb; Eyelashes=Eyelash; Chin; Belly Button=Navel; Shoulder; Fingerprint`) },
  { deck: 'Kitchenware', hint: 'kitchen', cards: cards(`Toaster; Rolling Pin; Blender; Ice Tray=Ice cube tray; Mixer=Mixer (appliance); Garlic Press; Can Opener; Cookie Cutter; Meat Tenderizer; Pizza Cutter; Cheese Grater=Grater;
    Spatula; Ladle=Ladle (spoon); Cleaver; Whisk; Colander; Measuring Cup; Cutting Board; Peeler`) },
  { deck: 'Plants', hint: 'plant', cards: cards(`Bamboo; Venus Flytrap; Orchid; Daffodil=Narcissus (plant); Poison Ivy=Toxicodendron radicans; Bonsai Tree=Bonsai; Hydrangea; Pansy; Birch Tree=Birch; Lily=Lilium; Willow Tree=Willow;
    Dandelion=Taraxacum officinale; Fern; Aloe Vera=Aloe vera; Chrysanthemum; Lavender=Lavandula`) },
  { deck: 'Tools & Garage', hint: 'tool', cards: cards(`Drill; Chainsaw; Nails=Nail (fastener); Pliers; Level=Spirit level; Sander; Shovel; Rake=Rake (tool); Tape Measure; Crowbar=Crowbar (tool); Staple Gun; Screw; Allen Wrench=Hex key;
    Leaf Blower; Garden Hose; Circular Saw`) },

  // decks from the list that didn't have enough 3D pictures before
  { deck: 'Dogs', also: ['dog', 'dogbreeds'], icon: '/fo/f/dog-face.webp', hint: 'dog', cards: cards(`Poodle; Bulldog; Doberman=Dobermann; German Shepherd; Dalmatian=Dalmatian dog; Golden Retriever; Dachshund; Chihuahua=Chihuahua (dog);
    Chow Chow; Boston Terrier; Pit Bull=American Pit Bull Terrier; Basset Hound; Greyhound; Corgi=Pembroke Welsh Corgi; Rottweiler; Labrador Retriever; Border Collie; Saint Bernard=St. Bernard (dog breed); Beagle;
    Yorkshire Terrier; Great Dane; Pomeranian=Pomeranian dog; Bull Terrier; Pug; Cocker Spaniel=English Cocker Spaniel; Boxer=Boxer (dog breed); Husky=Siberian Husky; Shih Tzu`) },
  { deck: 'Spices & Condiments', also: ['spices', 'condiments', 'spicesandcondiments'], icon: '/fo/f/salt.webp', hint: 'spice', cards: cards(`Garlic; Salt; Mayonnaise; Cinnamon; Honey; Cloves=Clove; Basil; Ginger; Rosemary; Dill; Pesto; Vinegar;
    Soy Sauce; Truffle; Star Anise=Illicium verum; Chili Pepper; Pepper=Black pepper; Tartar Sauce; Mint=Mentha; Saffron; Lemongrass=Cymbopogon citratus; Bay Leaf; Wasabi; Relish; Chutney; Ketchup; Mustard=Mustard (condiment);
    Paprika; Turmeric; Nutmeg; Vanilla`) },
  { deck: 'Snacks', also: ['snack'], icon: '/fo/f/popcorn.webp', hint: 'food', cards: cards(`Peanuts=Peanut; Potato Chips=Potato chip; Cheese Puffs; Guacamole; Popsicle=Ice pop; Mozzarella Sticks; Popcorn; Pretzel; Trail Mix; Beef Jerky=Jerky; Nachos;
    Granola Bar; Crackers=Cracker (food); Rice Cake=Puffed rice cakes; Sunflower Seeds=Sunflower seed; Cookies=Cookie; String Cheese; Hummus; Tortilla Chips=Tortilla chip; Marshmallows=Marshmallow; Gummy Bears=Gummy bear;
    Raisins=Raisin; Almonds=Almond; Cashews=Cashew; Edamame; Onion Rings=Onion ring; Fruit Snacks=Fruit snack`) },

  // fill-in-the-blank decks
  { deck: 'Songs About Places', cards: [
    clue('Walking in Memphis', `"Walking in ${B}"`, 'memphis'), clue('Georgia on My Mind', `"${B} on My Mind"`, 'georgia'), clue('Party in the U.S.A.', `"Party in the ${B}"`, 'usa'),
    clue('London Calling', `"${B} Calling"`, 'london'), clue('Streets of Philadelphia', `"Streets of ${B}"`, 'philadelphia'), clue('I Left My Heart in San Francisco', `"I Left My Heart in ${B}"`, 'san francisco'),
    clue('Waterloo', `"${B}"\n(ABBA)`)] },
  { deck: 'Popular Books', cards: [
    clue('Fahrenheit 451', `Fahrenheit ${B}`, '451'), clue('The Girl with the Dragon Tattoo', `The Girl with the ${B} Tattoo`, 'dragon'), clue('The Fault in Our Stars', `The Fault in Our ${B}`, 'stars'),
    clue('Animal Farm', `Animal ${B}`, 'farm'), clue('A Tale of Two Cities', `A Tale of Two ${B}`, 'cities'), clue("The Handmaid's Tale", `The ${B} Tale`, 'handmaids'),
    clue('Where the Crawdads Sing', `Where the ${B} Sing`, 'crawdads')] },
  { deck: "Kids' Books", cards: [
    clue('If You Give a Mouse a Cookie', `If You Give a Mouse a ${B}`, 'cookie'), clue('Harold and the Purple Crayon', `Harold and the Purple ${B}`, 'crayon'), clue('The Giving Tree', `The Giving ${B}`, 'tree'),
    clue('Charlie and the Chocolate Factory', `Charlie and the ${B} Factory`, 'chocolate'), clue("Don't Let the Pigeon Drive the Bus!", `Don't Let the ${B} Drive the Bus!`, 'pigeon'),
    clue('The Polar Express', `The Polar ${B}`, 'express'), clue('Stuart Little', `Stuart ${B}`, 'little')] },
];

module.exports = { EXTRA };
