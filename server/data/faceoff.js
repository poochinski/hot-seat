// Face-Off decks. Built from Jayson's Face-Off list (tools/ in the faceoff build notes).
// Pictures: Microsoft Fluent Emoji (MIT), OpenMoji (CC BY-SA 4.0), flag-icons (MIT),
// state and country outlines drawn from US Census / Natural Earth data (public domain).
// Each item: n = answer (host sees it), img = picture or text = fill-in-the-blank clue,
// alias = other answers the host can accept. These seed the database the first time it starts.

const DECKS = [
 {
  "id": "veggies",
  "name": "Veggies",
  "kind": "picture",
  "icon": "/fo/f/broccoli.webp",
  "items": [
   {
    "n": "Broccoli",
    "img": "/fo/f/broccoli.webp"
   },
   {
    "n": "Corn",
    "img": "/fo/f/ear-of-corn.webp",
    "alias": [
     "corn on the cob"
    ]
   },
   {
    "n": "Peas",
    "img": "/fo/f/pea-pod.webp",
    "alias": [
     "pea pod",
     "snap peas"
    ]
   },
   {
    "n": "Carrot",
    "img": "/fo/f/carrot.webp"
   },
   {
    "n": "Onion",
    "img": "/fo/f/onion.webp"
   },
   {
    "n": "Lettuce",
    "img": "/fo/f/leafy-green.webp",
    "alias": [
     "kale",
     "cabbage",
     "leafy greens"
    ]
   },
   {
    "n": "Sweet Potato",
    "img": "/fo/f/roasted-sweet-potato.webp",
    "alias": [
     "yam"
    ]
   },
   {
    "n": "Potato",
    "img": "/fo/f/potato.webp"
   },
   {
    "n": "Cucumber",
    "img": "/fo/f/cucumber.webp",
    "alias": [
     "pickle"
    ]
   },
   {
    "n": "Eggplant",
    "img": "/fo/f/eggplant.webp",
    "alias": [
     "aubergine"
    ]
   },
   {
    "n": "Tomato",
    "img": "/fo/f/tomato.webp"
   },
   {
    "n": "Garlic",
    "img": "/fo/f/garlic.webp"
   },
   {
    "n": "Bell Pepper",
    "img": "/fo/f/bell-pepper.webp",
    "alias": [
     "pepper"
    ]
   },
   {
    "n": "Chili Pepper",
    "img": "/fo/f/hot-pepper.webp",
    "alias": [
     "jalapeno",
     "hot pepper"
    ]
   },
   {
    "n": "Mushroom",
    "img": "/fo/f/brown-mushroom.webp"
   },
   {
    "n": "Avocado",
    "img": "/fo/f/avocado.webp"
   },
   {
    "n": "Olive",
    "img": "/fo/f/olive.webp"
   },
   {
    "n": "Ginger",
    "img": "/fo/f/ginger-root.webp"
   },
   {
    "n": "Beans",
    "img": "/fo/f/beans.webp",
    "alias": [
     "kidney beans"
    ]
   }
  ]
 },
 {
  "id": "fruits",
  "name": "Fruits",
  "kind": "picture",
  "icon": "/fo/f/strawberry.webp",
  "items": [
   {
    "n": "Banana",
    "img": "/fo/f/banana.webp"
   },
   {
    "n": "Orange",
    "img": "/fo/f/tangerine.webp",
    "alias": [
     "tangerine",
     "clementine"
    ]
   },
   {
    "n": "Apple",
    "img": "/fo/f/red-apple.webp"
   },
   {
    "n": "Grapes",
    "img": "/fo/f/grapes.webp"
   },
   {
    "n": "Strawberry",
    "img": "/fo/f/strawberry.webp"
   },
   {
    "n": "Pineapple",
    "img": "/fo/f/pineapple.webp"
   },
   {
    "n": "Pear",
    "img": "/fo/f/pear.webp"
   },
   {
    "n": "Blueberries",
    "img": "/fo/f/blueberries.webp"
   },
   {
    "n": "Kiwi",
    "img": "/fo/f/kiwi-fruit.webp"
   },
   {
    "n": "Lemon",
    "img": "/fo/f/lemon.webp"
   },
   {
    "n": "Cherries",
    "img": "/fo/f/cherries.webp"
   },
   {
    "n": "Peach",
    "img": "/fo/f/peach.webp"
   },
   {
    "n": "Mango",
    "img": "/fo/f/mango.webp"
   },
   {
    "n": "Lime",
    "img": "/fo/f/lime.webp"
   },
   {
    "n": "Watermelon",
    "img": "/fo/f/watermelon.webp"
   },
   {
    "n": "Coconut",
    "img": "/fo/f/coconut.webp"
   },
   {
    "n": "Honeydew",
    "img": "/fo/f/melon.webp",
    "alias": [
     "melon",
     "cantaloupe"
    ]
   },
   {
    "n": "Pomegranate",
    "img": "/fo/o/E0C4.svg"
   },
   {
    "n": "Green Apple",
    "img": "/fo/f/green-apple.webp"
   }
  ]
 },
 {
  "id": "bugs",
  "name": "Bugs",
  "kind": "picture",
  "icon": "/fo/f/lady-beetle.webp",
  "items": [
   {
    "n": "Ladybug",
    "img": "/fo/f/lady-beetle.webp",
    "alias": [
     "lady beetle"
    ]
   },
   {
    "n": "Ant",
    "img": "/fo/f/ant.webp"
   },
   {
    "n": "Mosquito",
    "img": "/fo/f/mosquito.webp"
   },
   {
    "n": "Bee",
    "img": "/fo/f/honeybee.webp",
    "alias": [
     "honeybee",
     "bumblebee"
    ]
   },
   {
    "n": "Cockroach",
    "img": "/fo/f/cockroach.webp",
    "alias": [
     "roach"
    ]
   },
   {
    "n": "Fly",
    "img": "/fo/f/fly.webp",
    "alias": [
     "housefly"
    ]
   },
   {
    "n": "Butterfly",
    "img": "/fo/f/butterfly.webp"
   },
   {
    "n": "Cricket",
    "img": "/fo/f/cricket.webp",
    "alias": [
     "grasshopper"
    ]
   },
   {
    "n": "Beetle",
    "img": "/fo/f/beetle.webp"
   },
   {
    "n": "Spider",
    "img": "/fo/f/spider.webp",
    "alias": [
     "tarantula"
    ]
   },
   {
    "n": "Scorpion",
    "img": "/fo/f/scorpion.webp"
   },
   {
    "n": "Caterpillar",
    "img": "/fo/f/bug.webp"
   },
   {
    "n": "Snail",
    "img": "/fo/f/snail.webp"
   },
   {
    "n": "Worm",
    "img": "/fo/f/worm.webp",
    "alias": [
     "earthworm"
    ]
   },
   {
    "n": "Spider Web",
    "img": "/fo/f/spider-web.webp",
    "alias": [
     "cobweb",
     "web"
    ]
   },
   {
    "n": "Microbe",
    "img": "/fo/f/microbe.webp",
    "alias": [
     "germ",
     "bacteria",
     "virus"
    ]
   }
  ]
 },
 {
  "id": "animals",
  "name": "Wild Animals",
  "kind": "picture",
  "icon": "/fo/f/lion.webp",
  "items": [
   {
    "n": "Cow",
    "img": "/fo/f/cow.webp"
   },
   {
    "n": "Koala",
    "img": "/fo/f/koala.webp"
   },
   {
    "n": "Wolf",
    "img": "/fo/f/wolf.webp"
   },
   {
    "n": "Rhinoceros",
    "img": "/fo/f/rhinoceros.webp",
    "alias": [
     "rhino"
    ]
   },
   {
    "n": "Owl",
    "img": "/fo/f/owl.webp"
   },
   {
    "n": "Polar Bear",
    "img": "/fo/f/polar-bear.webp"
   },
   {
    "n": "Octopus",
    "img": "/fo/f/octopus.webp"
   },
   {
    "n": "Pig",
    "img": "/fo/f/pig.webp"
   },
   {
    "n": "Dolphin",
    "img": "/fo/f/dolphin.webp"
   },
   {
    "n": "Snake",
    "img": "/fo/f/snake.webp"
   },
   {
    "n": "Lion",
    "img": "/fo/f/lion.webp"
   },
   {
    "n": "Deer",
    "img": "/fo/f/deer.webp"
   },
   {
    "n": "Raccoon",
    "img": "/fo/f/raccoon.webp"
   },
   {
    "n": "Hedgehog",
    "img": "/fo/f/hedgehog.webp"
   },
   {
    "n": "Otter",
    "img": "/fo/f/otter.webp"
   },
   {
    "n": "Elephant",
    "img": "/fo/f/elephant.webp"
   },
   {
    "n": "Giraffe",
    "img": "/fo/f/giraffe.webp"
   },
   {
    "n": "Zebra",
    "img": "/fo/f/zebra.webp"
   },
   {
    "n": "Kangaroo",
    "img": "/fo/f/kangaroo.webp"
   },
   {
    "n": "Gorilla",
    "img": "/fo/f/gorilla.webp"
   },
   {
    "n": "Tiger",
    "img": "/fo/f/tiger.webp"
   },
   {
    "n": "Panda",
    "img": "/fo/f/panda.webp"
   },
   {
    "n": "Hippopotamus",
    "img": "/fo/f/hippopotamus.webp",
    "alias": [
     "hippo"
    ]
   },
   {
    "n": "Crocodile",
    "img": "/fo/f/crocodile.webp",
    "alias": [
     "alligator"
    ]
   },
   {
    "n": "Sloth",
    "img": "/fo/f/sloth.webp"
   },
   {
    "n": "Skunk",
    "img": "/fo/f/skunk.webp"
   },
   {
    "n": "Beaver",
    "img": "/fo/f/beaver.webp"
   },
   {
    "n": "Bison",
    "img": "/fo/f/bison.webp",
    "alias": [
     "buffalo"
    ]
   },
   {
    "n": "Llama",
    "img": "/fo/f/llama.webp",
    "alias": [
     "alpaca"
    ]
   },
   {
    "n": "Moose",
    "img": "/fo/f/moose.webp"
   },
   {
    "n": "Penguin",
    "img": "/fo/f/penguin.webp"
   },
   {
    "n": "Shark",
    "img": "/fo/f/shark.webp"
   },
   {
    "n": "Turtle",
    "img": "/fo/f/turtle.webp",
    "alias": [
     "tortoise"
    ]
   },
   {
    "n": "Frog",
    "img": "/fo/f/frog.webp",
    "alias": [
     "toad"
    ]
   },
   {
    "n": "Fox",
    "img": "/fo/f/fox.webp"
   },
   {
    "n": "Bat",
    "img": "/fo/f/bat.webp"
   },
   {
    "n": "Chipmunk",
    "img": "/fo/f/chipmunk.webp",
    "alias": [
     "squirrel"
    ]
   },
   {
    "n": "Camel",
    "img": "/fo/f/two-hump-camel.webp"
   },
   {
    "n": "Seal",
    "img": "/fo/f/seal.webp"
   },
   {
    "n": "Leopard",
    "img": "/fo/f/leopard.webp",
    "alias": [
     "cheetah",
     "jaguar"
    ]
   },
   {
    "n": "Orangutan",
    "img": "/fo/f/orangutan.webp",
    "alias": [
     "ape"
    ]
   }
  ]
 },
 {
  "id": "birds",
  "name": "Birds",
  "kind": "picture",
  "icon": "/fo/f/flamingo.webp",
  "items": [
   {
    "n": "Flamingo",
    "img": "/fo/f/flamingo.webp"
   },
   {
    "n": "Eagle",
    "img": "/fo/f/eagle.webp",
    "alias": [
     "bald eagle"
    ]
   },
   {
    "n": "Rooster",
    "img": "/fo/f/rooster.webp"
   },
   {
    "n": "Duck",
    "img": "/fo/f/duck.webp"
   },
   {
    "n": "Peacock",
    "img": "/fo/f/peacock.webp"
   },
   {
    "n": "Turkey",
    "img": "/fo/f/turkey.webp"
   },
   {
    "n": "Dove",
    "img": "/fo/f/dove.webp"
   },
   {
    "n": "Blackbird",
    "img": "/fo/f/blackbird.webp",
    "alias": [
     "crow",
     "raven"
    ]
   },
   {
    "n": "Parrot",
    "img": "/fo/f/parrot.webp",
    "alias": [
     "macaw"
    ]
   },
   {
    "n": "Penguin",
    "img": "/fo/f/penguin.webp"
   },
   {
    "n": "Swan",
    "img": "/fo/f/swan.webp"
   },
   {
    "n": "Goose",
    "img": "/fo/f/goose.webp"
   },
   {
    "n": "Chick",
    "img": "/fo/f/baby-chick.webp",
    "alias": [
     "baby chicken"
    ]
   },
   {
    "n": "Pigeon",
    "img": "/fo/o/E009.svg"
   },
   {
    "n": "Dodo",
    "img": "/fo/f/dodo.webp"
   },
   {
    "n": "Owl",
    "img": "/fo/f/owl.webp"
   },
   {
    "n": "Chicken",
    "img": "/fo/f/chicken.webp",
    "alias": [
     "hen"
    ]
   }
  ]
 },
 {
  "id": "brunch",
  "name": "Brunch",
  "kind": "picture",
  "icon": "/fo/f/pancakes.webp",
  "items": [
   {
    "n": "Pancakes",
    "img": "/fo/f/pancakes.webp"
   },
   {
    "n": "Waffles",
    "img": "/fo/f/waffle.webp"
   },
   {
    "n": "Bacon",
    "img": "/fo/f/bacon.webp"
   },
   {
    "n": "Fried Egg",
    "img": "/fo/f/cooking.webp",
    "alias": [
     "eggs",
     "sunny side up"
    ]
   },
   {
    "n": "Croissant",
    "img": "/fo/f/croissant.webp"
   },
   {
    "n": "Bagel",
    "img": "/fo/f/bagel.webp"
   },
   {
    "n": "Doughnut",
    "img": "/fo/f/doughnut.webp",
    "alias": [
     "donut"
    ]
   },
   {
    "n": "Breakfast Burrito",
    "img": "/fo/f/burrito.webp",
    "alias": [
     "burrito"
    ]
   },
   {
    "n": "Oatmeal",
    "img": "/fo/f/bowl-with-spoon.webp",
    "alias": [
     "cereal",
     "porridge"
    ]
   },
   {
    "n": "Coffee",
    "img": "/fo/f/hot-beverage.webp"
   },
   {
    "n": "Butter",
    "img": "/fo/f/butter.webp"
   },
   {
    "n": "Cheese",
    "img": "/fo/f/cheese-wedge.webp"
   },
   {
    "n": "Bread",
    "img": "/fo/f/bread.webp",
    "alias": [
     "toast",
     "loaf"
    ]
   },
   {
    "n": "Baguette",
    "img": "/fo/f/baguette-bread.webp",
    "alias": [
     "french bread"
    ]
   },
   {
    "n": "Hard-Boiled Egg",
    "img": "/fo/f/egg.webp",
    "alias": [
     "egg"
    ]
   },
   {
    "n": "Tea",
    "img": "/fo/f/teapot.webp",
    "alias": [
     "teapot"
    ]
   },
   {
    "n": "Milk",
    "img": "/fo/f/glass-of-milk.webp"
   },
   {
    "n": "Mimosa",
    "img": "/fo/f/bottle-with-popping-cork.webp",
    "alias": [
     "champagne"
    ]
   }
  ]
 },
 {
  "id": "desserts",
  "name": "Desserts",
  "kind": "picture",
  "icon": "/fo/f/shortcake.webp",
  "items": [
   {
    "n": "Apple Pie",
    "img": "/fo/f/pie.webp",
    "alias": [
     "pie"
    ]
   },
   {
    "n": "Chocolate Chip Cookie",
    "img": "/fo/f/cookie.webp",
    "alias": [
     "cookie"
    ]
   },
   {
    "n": "Ice Cream Sundae",
    "img": "/fo/f/ice-cream.webp",
    "alias": [
     "ice cream"
    ]
   },
   {
    "n": "Strawberry Shortcake",
    "img": "/fo/f/shortcake.webp",
    "alias": [
     "shortcake",
     "cake"
    ]
   },
   {
    "n": "Frozen Yogurt",
    "img": "/fo/f/soft-ice-cream.webp",
    "alias": [
     "soft serve",
     "ice cream cone"
    ]
   },
   {
    "n": "Shaved Ice",
    "img": "/fo/f/shaved-ice.webp",
    "alias": [
     "snow cone"
    ]
   },
   {
    "n": "Flan",
    "img": "/fo/f/custard.webp",
    "alias": [
     "custard",
     "creme brulee",
     "pudding"
    ]
   },
   {
    "n": "Birthday Cake",
    "img": "/fo/f/birthday-cake.webp"
   },
   {
    "n": "Cupcake",
    "img": "/fo/f/cupcake.webp"
   },
   {
    "n": "Doughnut",
    "img": "/fo/f/doughnut.webp",
    "alias": [
     "donut"
    ]
   },
   {
    "n": "Fortune Cookie",
    "img": "/fo/f/fortune-cookie.webp"
   },
   {
    "n": "Lollipop",
    "img": "/fo/f/lollipop.webp",
    "alias": [
     "sucker"
    ]
   },
   {
    "n": "Chocolate Bar",
    "img": "/fo/f/chocolate-bar.webp",
    "alias": [
     "chocolate"
    ]
   },
   {
    "n": "Candy",
    "img": "/fo/f/candy.webp"
   },
   {
    "n": "Moon Cake",
    "img": "/fo/f/moon-cake.webp"
   },
   {
    "n": "Dango",
    "img": "/fo/f/dango.webp",
    "alias": [
     "mochi"
    ]
   }
  ]
 },
 {
  "id": "cookout",
  "name": "BBQ",
  "kind": "picture",
  "icon": "/fo/f/hamburger.webp",
  "items": [
   {
    "n": "Burger",
    "img": "/fo/f/hamburger.webp",
    "alias": [
     "hamburger",
     "cheeseburger"
    ]
   },
   {
    "n": "Hot Dog",
    "img": "/fo/f/hot-dog.webp"
   },
   {
    "n": "Watermelon",
    "img": "/fo/f/watermelon.webp"
   },
   {
    "n": "Steak",
    "img": "/fo/f/cut-of-meat.webp"
   },
   {
    "n": "Chicken Leg",
    "img": "/fo/f/poultry-leg.webp",
    "alias": [
     "drumstick",
     "chicken"
    ]
   },
   {
    "n": "Corn on the Cob",
    "img": "/fo/f/ear-of-corn.webp",
    "alias": [
     "corn"
    ]
   },
   {
    "n": "Ribs",
    "img": "/fo/f/meat-on-bone.webp"
   },
   {
    "n": "Baked Potato",
    "img": "/fo/f/potato.webp",
    "alias": [
     "potato"
    ]
   },
   {
    "n": "French Fries",
    "img": "/fo/f/french-fries.webp",
    "alias": [
     "fries"
    ]
   },
   {
    "n": "Beer",
    "img": "/fo/f/beer-mug.webp"
   },
   {
    "n": "Pickle",
    "img": "/fo/f/cucumber.webp"
   },
   {
    "n": "Salad",
    "img": "/fo/f/green-salad.webp"
   },
   {
    "n": "Frisbee",
    "img": "/fo/f/flying-disc.webp",
    "alias": [
     "flying disc"
    ]
   },
   {
    "n": "Ice",
    "img": "/fo/f/ice.webp",
    "alias": [
     "ice cubes"
    ]
   },
   {
    "n": "Fire",
    "img": "/fo/f/fire.webp",
    "alias": [
     "charcoal",
     "flames"
    ]
   },
   {
    "n": "Lemonade",
    "img": "/fo/f/cup-with-straw.webp"
   }
  ]
 },
 {
  "id": "intl",
  "name": "International Foods",
  "kind": "picture",
  "icon": "/fo/f/sushi.webp",
  "items": [
   {
    "n": "Paella",
    "img": "/fo/f/shallow-pan-of-food.webp"
   },
   {
    "n": "Falafel",
    "img": "/fo/f/falafel.webp"
   },
   {
    "n": "Sushi",
    "img": "/fo/f/sushi.webp"
   },
   {
    "n": "Tamale",
    "img": "/fo/f/tamale.webp"
   },
   {
    "n": "Tacos",
    "img": "/fo/f/taco.webp",
    "alias": [
     "taco"
    ]
   },
   {
    "n": "Burrito",
    "img": "/fo/f/burrito.webp"
   },
   {
    "n": "Dumplings",
    "img": "/fo/f/dumpling.webp",
    "alias": [
     "dim sum",
     "potstickers"
    ]
   },
   {
    "n": "Spaghetti",
    "img": "/fo/f/spaghetti.webp",
    "alias": [
     "pasta",
     "cacio e pepe"
    ]
   },
   {
    "n": "Pizza",
    "img": "/fo/f/pizza.webp"
   },
   {
    "n": "Curry",
    "img": "/fo/f/curry-rice.webp",
    "alias": [
     "curry rice"
    ]
   },
   {
    "n": "Bento Box",
    "img": "/fo/f/bento-box.webp",
    "alias": [
     "bento"
    ]
   },
   {
    "n": "Fondue",
    "img": "/fo/f/fondue.webp"
   },
   {
    "n": "Ramen",
    "img": "/fo/f/steaming-bowl.webp",
    "alias": [
     "pho",
     "noodle soup",
     "miso soup"
    ]
   },
   {
    "n": "Pretzel",
    "img": "/fo/f/pretzel.webp"
   },
   {
    "n": "Gyro",
    "img": "/fo/f/stuffed-flatbread.webp",
    "alias": [
     "pita",
     "wrap"
    ]
   },
   {
    "n": "Naan",
    "img": "/fo/f/flatbread.webp",
    "alias": [
     "flatbread"
    ]
   },
   {
    "n": "Onigiri",
    "img": "/fo/f/rice-ball.webp",
    "alias": [
     "rice ball"
    ]
   },
   {
    "n": "Hot Pot",
    "img": "/fo/f/pot-of-food.webp",
    "alias": [
     "stew"
    ]
   },
   {
    "n": "Fortune Cookie",
    "img": "/fo/f/fortune-cookie.webp"
   },
   {
    "n": "Croissant",
    "img": "/fo/f/croissant.webp"
   }
  ]
 },
 {
  "id": "drinks",
  "name": "Drinks",
  "kind": "picture",
  "icon": "/fo/f/tropical-drink.webp",
  "items": [
   {
    "n": "Coffee",
    "img": "/fo/f/hot-beverage.webp"
   },
   {
    "n": "Milk",
    "img": "/fo/f/glass-of-milk.webp"
   },
   {
    "n": "Beer",
    "img": "/fo/f/beer-mug.webp"
   },
   {
    "n": "Red Wine",
    "img": "/fo/f/wine-glass.webp",
    "alias": [
     "wine"
    ]
   },
   {
    "n": "Martini",
    "img": "/fo/f/cocktail-glass.webp",
    "alias": [
     "cocktail"
    ]
   },
   {
    "n": "Piña Colada",
    "img": "/fo/f/tropical-drink.webp",
    "alias": [
     "tropical drink",
     "mai tai"
    ]
   },
   {
    "n": "Champagne",
    "img": "/fo/f/bottle-with-popping-cork.webp",
    "alias": [
     "mimosa"
    ]
   },
   {
    "n": "Tea",
    "img": "/fo/f/teacup-without-handle.webp",
    "alias": [
     "green tea"
    ]
   },
   {
    "n": "Bubble Tea",
    "img": "/fo/f/bubble-tea.webp",
    "alias": [
     "boba"
    ]
   },
   {
    "n": "Sake",
    "img": "/fo/f/sake.webp"
   },
   {
    "n": "Whiskey",
    "img": "/fo/f/tumbler-glass.webp",
    "alias": [
     "old fashioned",
     "scotch",
     "bourbon"
    ]
   },
   {
    "n": "Soda",
    "img": "/fo/f/cup-with-straw.webp",
    "alias": [
     "pop",
     "soft drink"
    ]
   },
   {
    "n": "Juice Box",
    "img": "/fo/f/beverage-box.webp",
    "alias": [
     "capri sun"
    ]
   },
   {
    "n": "Coconut Water",
    "img": "/fo/f/coconut.webp"
   },
   {
    "n": "Baby Bottle",
    "img": "/fo/f/baby-bottle.webp",
    "alias": [
     "formula"
    ]
   },
   {
    "n": "Mate",
    "img": "/fo/f/mate.webp"
   },
   {
    "n": "Cheers!",
    "img": "/fo/f/clinking-glasses.webp",
    "alias": [
     "toast",
     "clinking glasses"
    ]
   }
  ]
 },
 {
  "id": "junk",
  "name": "Junk Drawer Items",
  "kind": "picture",
  "icon": "/fo/f/paperclip.webp",
  "items": [
   {
    "n": "Batteries",
    "img": "/fo/f/battery.webp"
   },
   {
    "n": "Flashlight",
    "img": "/fo/f/flashlight.webp"
   },
   {
    "n": "Scissors",
    "img": "/fo/f/scissors.webp"
   },
   {
    "n": "Pen",
    "img": "/fo/f/pen.webp"
   },
   {
    "n": "Pencil",
    "img": "/fo/f/pencil.webp"
   },
   {
    "n": "Receipt",
    "img": "/fo/f/receipt.webp"
   },
   {
    "n": "Notebook",
    "img": "/fo/f/notebook.webp"
   },
   {
    "n": "Sunglasses",
    "img": "/fo/f/sunglasses.webp"
   },
   {
    "n": "Keys",
    "img": "/fo/f/key.webp",
    "alias": [
     "key"
    ]
   },
   {
    "n": "Dice",
    "img": "/fo/f/game-die.webp",
    "alias": [
     "die"
    ]
   },
   {
    "n": "Paperclip",
    "img": "/fo/f/paperclip.webp"
   },
   {
    "n": "Thumbtack",
    "img": "/fo/f/pushpin.webp",
    "alias": [
     "pushpin"
    ]
   },
   {
    "n": "Safety Pin",
    "img": "/fo/f/safety-pin.webp"
   },
   {
    "n": "Magnifying Glass",
    "img": "/fo/f/magnifying-glass-tilted-left.webp"
   },
   {
    "n": "Playing Card",
    "img": "/fo/f/joker.webp",
    "alias": [
     "joker",
     "playing cards"
    ]
   },
   {
    "n": "Coin",
    "img": "/fo/f/coin.webp",
    "alias": [
     "penny",
     "pennies"
    ]
   },
   {
    "n": "Candle",
    "img": "/fo/f/candle.webp",
    "alias": [
     "birthday candle"
    ]
   },
   {
    "n": "Ruler",
    "img": "/fo/f/straight-ruler.webp"
   },
   {
    "n": "Crayon",
    "img": "/fo/f/crayon.webp"
   },
   {
    "n": "Envelope",
    "img": "/fo/f/envelope.webp"
   },
   {
    "n": "Thread",
    "img": "/fo/f/thread.webp",
    "alias": [
     "spool"
    ]
   },
   {
    "n": "Sewing Needle",
    "img": "/fo/f/sewing-needle.webp",
    "alias": [
     "needle"
    ]
   },
   {
    "n": "Light Bulb",
    "img": "/fo/f/light-bulb.webp",
    "alias": [
     "lightbulb"
    ]
   },
   {
    "n": "Lighter",
    "img": "/fo/o/E143.svg"
   },
   {
    "n": "Plug",
    "img": "/fo/f/electric-plug.webp",
    "alias": [
     "charger"
    ]
   },
   {
    "n": "Old Key",
    "img": "/fo/f/old-key.webp",
    "alias": [
     "skeleton key"
    ]
   },
   {
    "n": "Yo-Yo",
    "img": "/fo/f/yo-yo.webp"
   },
   {
    "n": "Credit Card",
    "img": "/fo/f/credit-card.webp"
   }
  ]
 },
 {
  "id": "clothing",
  "name": "Clothing & Accessories",
  "kind": "picture",
  "icon": "/fo/f/dress.webp",
  "items": [
   {
    "n": "Dress",
    "img": "/fo/f/dress.webp"
   },
   {
    "n": "Jeans",
    "img": "/fo/f/jeans.webp"
   },
   {
    "n": "Safety Vest",
    "img": "/fo/f/safety-vest.webp",
    "alias": [
     "vest"
    ]
   },
   {
    "n": "Baseball Cap",
    "img": "/fo/f/billed-cap.webp",
    "alias": [
     "cap",
     "hat"
    ]
   },
   {
    "n": "Socks",
    "img": "/fo/f/socks.webp"
   },
   {
    "n": "Kimono",
    "img": "/fo/f/kimono.webp",
    "alias": [
     "robe"
    ]
   },
   {
    "n": "Glasses",
    "img": "/fo/f/glasses.webp",
    "alias": [
     "eyeglasses"
    ]
   },
   {
    "n": "Handbag",
    "img": "/fo/f/handbag.webp",
    "alias": [
     "purse"
    ]
   },
   {
    "n": "Bikini",
    "img": "/fo/f/bikini.webp"
   },
   {
    "n": "Backpack",
    "img": "/fo/f/backpack.webp"
   },
   {
    "n": "Ring",
    "img": "/fo/f/ring.webp",
    "alias": [
     "wedding ring"
    ]
   },
   {
    "n": "Scarf",
    "img": "/fo/f/scarf.webp"
   },
   {
    "n": "T-Shirt",
    "img": "/fo/f/t-shirt.webp",
    "alias": [
     "shirt"
    ]
   },
   {
    "n": "Shorts",
    "img": "/fo/f/shorts.webp"
   },
   {
    "n": "Coat",
    "img": "/fo/f/coat.webp",
    "alias": [
     "jacket"
    ]
   },
   {
    "n": "Necktie",
    "img": "/fo/f/necktie.webp",
    "alias": [
     "tie"
    ]
   },
   {
    "n": "Gloves",
    "img": "/fo/f/gloves.webp"
   },
   {
    "n": "Top Hat",
    "img": "/fo/f/top-hat.webp"
   },
   {
    "n": "Sun Hat",
    "img": "/fo/f/womans-hat.webp",
    "alias": [
     "hat"
    ]
   },
   {
    "n": "Crown",
    "img": "/fo/f/crown.webp"
   },
   {
    "n": "Swimsuit",
    "img": "/fo/f/one-piece-swimsuit.webp",
    "alias": [
     "bathing suit"
    ]
   },
   {
    "n": "Briefs",
    "img": "/fo/f/briefs.webp",
    "alias": [
     "underwear"
    ]
   },
   {
    "n": "Sari",
    "img": "/fo/f/sari.webp"
   },
   {
    "n": "Lab Coat",
    "img": "/fo/f/lab-coat.webp"
   },
   {
    "n": "Graduation Cap",
    "img": "/fo/f/graduation-cap.webp",
    "alias": [
     "mortarboard"
    ]
   },
   {
    "n": "Goggles",
    "img": "/fo/f/goggles.webp"
   },
   {
    "n": "Clutch",
    "img": "/fo/f/clutch-bag.webp",
    "alias": [
     "purse"
    ]
   },
   {
    "n": "Watch",
    "img": "/fo/f/watch.webp",
    "alias": [
     "wristwatch"
    ]
   },
   {
    "n": "Tuxedo",
    "img": "/fo/f/man-in-tuxedo.webp",
    "alias": [
     "suit"
    ]
   }
  ]
 },
 {
  "id": "shoes",
  "name": "Shoes",
  "kind": "picture",
  "icon": "/fo/f/high-heeled-shoe.webp",
  "items": [
   {
    "n": "Flip-Flops",
    "img": "/fo/f/thong-sandal.webp",
    "alias": [
     "sandals",
     "thongs"
    ]
   },
   {
    "n": "High Heels",
    "img": "/fo/f/high-heeled-shoe.webp",
    "alias": [
     "heels",
     "pumps",
     "stilettos"
    ]
   },
   {
    "n": "Hiking Boots",
    "img": "/fo/f/hiking-boot.webp",
    "alias": [
     "boots"
    ]
   },
   {
    "n": "Ballet Shoes",
    "img": "/fo/f/ballet-shoes.webp",
    "alias": [
     "ballet slippers"
    ]
   },
   {
    "n": "Sneakers",
    "img": "/fo/f/running-shoe.webp",
    "alias": [
     "running shoes",
     "tennis shoes"
    ]
   },
   {
    "n": "Dress Shoes",
    "img": "/fo/f/mans-shoe.webp",
    "alias": [
     "loafers",
     "oxfords"
    ]
   },
   {
    "n": "Boots",
    "img": "/fo/f/womans-boot.webp",
    "alias": [
     "riding boots",
     "cowboy boots"
    ]
   },
   {
    "n": "Sandals",
    "img": "/fo/f/womans-sandal.webp"
   },
   {
    "n": "Flats",
    "img": "/fo/f/flat-shoe.webp",
    "alias": [
     "slippers"
    ]
   },
   {
    "n": "Ice Skates",
    "img": "/fo/f/ice-skate.webp"
   },
   {
    "n": "Roller Skates",
    "img": "/fo/f/roller-skate.webp"
   },
   {
    "n": "Socks",
    "img": "/fo/f/socks.webp"
   }
  ]
 },
 {
  "id": "instruments",
  "name": "Instruments",
  "kind": "picture",
  "icon": "/fo/f/guitar.webp",
  "items": [
   {
    "n": "Piano",
    "img": "/fo/f/musical-keyboard.webp",
    "alias": [
     "keyboard",
     "keys"
    ]
   },
   {
    "n": "Violin",
    "img": "/fo/f/violin.webp",
    "alias": [
     "fiddle"
    ]
   },
   {
    "n": "Accordion",
    "img": "/fo/f/accordion.webp"
   },
   {
    "n": "Flute",
    "img": "/fo/f/flute.webp",
    "alias": [
     "recorder"
    ]
   },
   {
    "n": "Trumpet",
    "img": "/fo/f/trumpet.webp"
   },
   {
    "n": "Banjo",
    "img": "/fo/f/banjo.webp"
   },
   {
    "n": "Saxophone",
    "img": "/fo/f/saxophone.webp",
    "alias": [
     "sax"
    ]
   },
   {
    "n": "Guitar",
    "img": "/fo/f/guitar.webp"
   },
   {
    "n": "Drum",
    "img": "/fo/f/drum.webp",
    "alias": [
     "snare drum"
    ]
   },
   {
    "n": "Bongos",
    "img": "/fo/f/long-drum.webp",
    "alias": [
     "conga",
     "bongo drum"
    ]
   },
   {
    "n": "Maracas",
    "img": "/fo/f/maracas.webp"
   },
   {
    "n": "Bell",
    "img": "/fo/f/bell.webp"
   },
   {
    "n": "Horn",
    "img": "/fo/f/postal-horn.webp",
    "alias": [
     "french horn"
    ]
   },
   {
    "n": "Microphone",
    "img": "/fo/f/microphone.webp",
    "alias": [
     "mic"
    ]
   }
  ]
 },
 {
  "id": "kitchen",
  "name": "Kitchenware",
  "kind": "picture",
  "icon": "/fo/f/cooking.webp",
  "items": [
   {
    "n": "Fork and Knife",
    "img": "/fo/f/fork-and-knife.webp",
    "alias": [
     "silverware",
     "utensils"
    ]
   },
   {
    "n": "Spoon",
    "img": "/fo/f/spoon.webp"
   },
   {
    "n": "Chef's Knife",
    "img": "/fo/f/kitchen-knife.webp",
    "alias": [
     "knife"
    ]
   },
   {
    "n": "Chopsticks",
    "img": "/fo/f/chopsticks.webp"
   },
   {
    "n": "Frying Pan",
    "img": "/fo/f/cooking.webp",
    "alias": [
     "skillet",
     "pan"
    ]
   },
   {
    "n": "Pot",
    "img": "/fo/f/pot-of-food.webp",
    "alias": [
     "stock pot"
    ]
   },
   {
    "n": "Teapot",
    "img": "/fo/f/teapot.webp",
    "alias": [
     "kettle"
    ]
   },
   {
    "n": "Jar",
    "img": "/fo/f/jar.webp",
    "alias": [
     "mason jar"
    ]
   },
   {
    "n": "Bowl",
    "img": "/fo/f/bowl-with-spoon.webp"
   },
   {
    "n": "Plate",
    "img": "/fo/f/fork-and-knife-with-plate.webp"
   },
   {
    "n": "Paper Towels",
    "img": "/fo/f/roll-of-paper.webp"
   },
   {
    "n": "Sponge",
    "img": "/fo/f/sponge.webp"
   },
   {
    "n": "Broom",
    "img": "/fo/f/broom.webp"
   },
   {
    "n": "Bucket",
    "img": "/fo/f/bucket.webp",
    "alias": [
     "mop bucket"
    ]
   },
   {
    "n": "French Press",
    "img": "/fo/o/E151.svg"
   },
   {
    "n": "Coffee Grinder",
    "img": "/fo/o/E156.svg"
   },
   {
    "n": "Espresso Machine",
    "img": "/fo/o/E150.svg"
   },
   {
    "n": "Coffee Maker",
    "img": "/fo/o/E155.svg",
    "alias": [
     "coffee pot"
    ]
   },
   {
    "n": "Kitchen Scale",
    "img": "/fo/o/E243.svg",
    "alias": [
     "scale"
    ]
   },
   {
    "n": "Milk Jug",
    "img": "/fo/o/E153.svg",
    "alias": [
     "pitcher"
    ]
   },
   {
    "n": "Moka Pot",
    "img": "/fo/o/E152.svg"
   }
  ]
 },
 {
  "id": "sports",
  "name": "Sports Equipment",
  "kind": "picture",
  "icon": "/fo/f/basketball.webp",
  "items": [
   {
    "n": "Baseball",
    "img": "/fo/f/baseball.webp"
   },
   {
    "n": "Basketball",
    "img": "/fo/f/basketball.webp"
   },
   {
    "n": "Football",
    "img": "/fo/f/american-football.webp"
   },
   {
    "n": "Soccer Ball",
    "img": "/fo/f/soccer-ball.webp"
   },
   {
    "n": "Tennis Racket",
    "img": "/fo/f/tennis.webp",
    "alias": [
     "tennis"
    ]
   },
   {
    "n": "Shuttlecock",
    "img": "/fo/f/badminton.webp",
    "alias": [
     "birdie",
     "badminton"
    ]
   },
   {
    "n": "Hockey Stick",
    "img": "/fo/f/ice-hockey.webp",
    "alias": [
     "hockey puck"
    ]
   },
   {
    "n": "Field Hockey Stick",
    "img": "/fo/f/field-hockey.webp"
   },
   {
    "n": "Lacrosse Stick",
    "img": "/fo/f/lacrosse.webp"
   },
   {
    "n": "Cricket Bat",
    "img": "/fo/f/cricket-game.webp"
   },
   {
    "n": "Golf Flag",
    "img": "/fo/f/flag-in-hole.webp",
    "alias": [
     "golf",
     "hole"
    ]
   },
   {
    "n": "Boxing Gloves",
    "img": "/fo/f/boxing-glove.webp"
   },
   {
    "n": "Ping-Pong Paddle",
    "img": "/fo/f/ping-pong.webp",
    "alias": [
     "table tennis"
    ]
   },
   {
    "n": "Bowling Ball",
    "img": "/fo/f/bowling.webp",
    "alias": [
     "bowling pins"
    ]
   },
   {
    "n": "Volleyball",
    "img": "/fo/f/volleyball.webp"
   },
   {
    "n": "Rugby Ball",
    "img": "/fo/f/rugby-football.webp"
   },
   {
    "n": "Softball",
    "img": "/fo/f/softball.webp"
   },
   {
    "n": "Pool Ball",
    "img": "/fo/f/pool-8-ball.webp",
    "alias": [
     "eight ball",
     "billiards"
    ]
   },
   {
    "n": "Skis",
    "img": "/fo/f/skis.webp"
   },
   {
    "n": "Ice Skate",
    "img": "/fo/f/ice-skate.webp"
   },
   {
    "n": "Sled",
    "img": "/fo/f/sled.webp",
    "alias": [
     "toboggan"
    ]
   },
   {
    "n": "Skateboard",
    "img": "/fo/f/skateboard.webp"
   },
   {
    "n": "Frisbee",
    "img": "/fo/f/flying-disc.webp"
   },
   {
    "n": "Fishing Pole",
    "img": "/fo/f/fishing-pole.webp",
    "alias": [
     "fishing rod"
    ]
   },
   {
    "n": "Soccer Goal",
    "img": "/fo/f/goal-net.webp",
    "alias": [
     "goal",
     "net"
    ]
   },
   {
    "n": "Snorkel Mask",
    "img": "/fo/f/diving-mask.webp",
    "alias": [
     "scuba mask",
     "goggles"
    ]
   },
   {
    "n": "Curling Stone",
    "img": "/fo/f/curling-stone.webp"
   },
   {
    "n": "Bow and Arrow",
    "img": "/fo/f/bow-and-arrow.webp",
    "alias": [
     "archery"
    ]
   },
   {
    "n": "Trophy",
    "img": "/fo/f/trophy.webp"
   },
   {
    "n": "Gold Medal",
    "img": "/fo/f/1st-place-medal.webp",
    "alias": [
     "medal"
    ]
   }
  ]
 },
 {
  "id": "olympics",
  "name": "Olympic Events",
  "kind": "picture",
  "icon": "/fo/f/sports-medal.webp",
  "items": [
   {
    "n": "Fencing",
    "img": "/fo/f/person-fencing.webp"
   },
   {
    "n": "Weightlifting",
    "img": "/fo/f/person-lifting-weights.webp"
   },
   {
    "n": "Rowing",
    "img": "/fo/f/person-rowing-boat.webp"
   },
   {
    "n": "Swimming",
    "img": "/fo/f/person-swimming.webp"
   },
   {
    "n": "Cycling",
    "img": "/fo/f/person-biking.webp"
   },
   {
    "n": "Mountain Biking",
    "img": "/fo/f/person-mountain-biking.webp"
   },
   {
    "n": "Gymnastics",
    "img": "/fo/f/person-cartwheeling.webp"
   },
   {
    "n": "Skiing",
    "img": "/fo/f/skier.webp"
   },
   {
    "n": "Snowboarding",
    "img": "/fo/f/snowboarder.webp"
   },
   {
    "n": "Equestrian",
    "img": "/fo/f/horse-racing.webp",
    "alias": [
     "horse racing",
     "horseback riding"
    ]
   },
   {
    "n": "Golf",
    "img": "/fo/f/person-golfing.webp"
   },
   {
    "n": "Surfing",
    "img": "/fo/f/person-surfing.webp"
   },
   {
    "n": "Basketball",
    "img": "/fo/f/person-bouncing-ball.webp"
   },
   {
    "n": "Water Polo",
    "img": "/fo/f/person-playing-water-polo.webp"
   },
   {
    "n": "Handball",
    "img": "/fo/f/person-playing-handball.webp"
   },
   {
    "n": "Climbing",
    "img": "/fo/f/person-climbing.webp",
    "alias": [
     "rock climbing"
    ]
   },
   {
    "n": "Archery",
    "img": "/fo/f/bow-and-arrow.webp"
   },
   {
    "n": "Boxing",
    "img": "/fo/f/boxing-glove.webp"
   },
   {
    "n": "Curling",
    "img": "/fo/f/curling-stone.webp"
   },
   {
    "n": "Table Tennis",
    "img": "/fo/f/ping-pong.webp",
    "alias": [
     "ping pong"
    ]
   },
   {
    "n": "Judo",
    "img": "/fo/f/martial-arts-uniform.webp",
    "alias": [
     "karate",
     "taekwondo"
    ]
   },
   {
    "n": "Figure Skating",
    "img": "/fo/f/ice-skate.webp",
    "alias": [
     "skating"
    ]
   },
   {
    "n": "Running",
    "img": "/fo/f/person-running.webp",
    "alias": [
     "track",
     "sprinting",
     "marathon"
    ]
   },
   {
    "n": "Soccer",
    "img": "/fo/f/soccer-ball.webp"
   },
   {
    "n": "Volleyball",
    "img": "/fo/f/volleyball.webp"
   }
  ]
 },
 {
  "id": "transport",
  "name": "Transportation",
  "kind": "picture",
  "icon": "/fo/f/airplane.webp",
  "items": [
   {
    "n": "Airplane",
    "img": "/fo/f/airplane.webp",
    "alias": [
     "plane",
     "jet"
    ]
   },
   {
    "n": "Skateboard",
    "img": "/fo/f/skateboard.webp"
   },
   {
    "n": "Motorcycle",
    "img": "/fo/f/motorcycle.webp"
   },
   {
    "n": "Taxi",
    "img": "/fo/f/taxi.webp",
    "alias": [
     "cab"
    ]
   },
   {
    "n": "Helicopter",
    "img": "/fo/f/helicopter.webp"
   },
   {
    "n": "Sled",
    "img": "/fo/f/sled.webp"
   },
   {
    "n": "Bus",
    "img": "/fo/f/bus.webp"
   },
   {
    "n": "Horse",
    "img": "/fo/f/horse.webp"
   },
   {
    "n": "Sailboat",
    "img": "/fo/f/sailboat.webp"
   },
   {
    "n": "Subway",
    "img": "/fo/f/metro.webp",
    "alias": [
     "metro",
     "train"
    ]
   },
   {
    "n": "Ferry",
    "img": "/fo/f/ferry.webp"
   },
   {
    "n": "Cable Car",
    "img": "/fo/f/aerial-tramway.webp",
    "alias": [
     "gondola",
     "tram"
    ]
   },
   {
    "n": "Ski Lift",
    "img": "/fo/f/mountain-cableway.webp",
    "alias": [
     "chairlift"
    ]
   },
   {
    "n": "Tuk-Tuk",
    "img": "/fo/f/auto-rickshaw.webp",
    "alias": [
     "rickshaw"
    ]
   },
   {
    "n": "Bicycle",
    "img": "/fo/f/bicycle.webp",
    "alias": [
     "bike"
    ]
   },
   {
    "n": "Scooter",
    "img": "/fo/f/kick-scooter.webp",
    "alias": [
     "kick scooter"
    ]
   },
   {
    "n": "Moped",
    "img": "/fo/f/motor-scooter.webp",
    "alias": [
     "vespa",
     "scooter"
    ]
   },
   {
    "n": "Rocket",
    "img": "/fo/f/rocket.webp"
   },
   {
    "n": "Canoe",
    "img": "/fo/f/canoe.webp",
    "alias": [
     "kayak"
    ]
   },
   {
    "n": "Speedboat",
    "img": "/fo/f/speedboat.webp",
    "alias": [
     "motorboat"
    ]
   },
   {
    "n": "Tractor",
    "img": "/fo/f/tractor.webp"
   },
   {
    "n": "Ambulance",
    "img": "/fo/f/ambulance.webp"
   },
   {
    "n": "Fire Truck",
    "img": "/fo/f/fire-engine.webp",
    "alias": [
     "fire engine"
    ]
   },
   {
    "n": "Police Car",
    "img": "/fo/f/police-car.webp"
   },
   {
    "n": "Train",
    "img": "/fo/f/locomotive.webp",
    "alias": [
     "steam engine"
    ]
   },
   {
    "n": "Monorail",
    "img": "/fo/f/monorail.webp"
   },
   {
    "n": "Pickup Truck",
    "img": "/fo/f/pickup-truck.webp",
    "alias": [
     "truck"
    ]
   },
   {
    "n": "Race Car",
    "img": "/fo/f/racing-car.webp"
   },
   {
    "n": "UFO",
    "img": "/fo/f/flying-saucer.webp",
    "alias": [
     "flying saucer"
    ]
   },
   {
    "n": "Parachute",
    "img": "/fo/f/parachute.webp"
   },
   {
    "n": "Cruise Ship",
    "img": "/fo/f/passenger-ship.webp",
    "alias": [
     "ship"
    ]
   },
   {
    "n": "Camel",
    "img": "/fo/f/camel.webp"
   },
   {
    "n": "Wheelchair",
    "img": "/fo/f/manual-wheelchair.webp"
   },
   {
    "n": "Semi Truck",
    "img": "/fo/f/articulated-lorry.webp",
    "alias": [
     "18-wheeler",
     "big rig"
    ]
   }
  ]
 },
 {
  "id": "tech",
  "name": "Technology",
  "kind": "picture",
  "icon": "/fo/f/light-bulb.webp",
  "items": [
   {
    "n": "Light Bulb",
    "img": "/fo/f/light-bulb.webp",
    "alias": [
     "lightbulb"
    ]
   },
   {
    "n": "Television",
    "img": "/fo/f/television.webp",
    "alias": [
     "tv"
    ]
   },
   {
    "n": "Fax Machine",
    "img": "/fo/f/fax-machine.webp"
   },
   {
    "n": "Pager",
    "img": "/fo/f/pager.webp",
    "alias": [
     "beeper"
    ]
   },
   {
    "n": "Floppy Disk",
    "img": "/fo/f/floppy-disk.webp"
   },
   {
    "n": "Radio",
    "img": "/fo/f/radio.webp"
   },
   {
    "n": "Camera",
    "img": "/fo/f/camera.webp"
   },
   {
    "n": "Telephone",
    "img": "/fo/f/telephone.webp",
    "alias": [
     "phone"
    ]
   },
   {
    "n": "VHS Tape",
    "img": "/fo/f/videocassette.webp",
    "alias": [
     "vhs",
     "video tape"
    ]
   },
   {
    "n": "Cell Phone",
    "img": "/fo/f/mobile-phone.webp",
    "alias": [
     "smartphone",
     "iphone"
    ]
   },
   {
    "n": "Laptop",
    "img": "/fo/f/laptop.webp"
   },
   {
    "n": "Desktop Computer",
    "img": "/fo/f/desktop-computer.webp",
    "alias": [
     "computer"
    ]
   },
   {
    "n": "Computer Mouse",
    "img": "/fo/f/computer-mouse.webp",
    "alias": [
     "mouse"
    ]
   },
   {
    "n": "Keyboard",
    "img": "/fo/f/keyboard.webp"
   },
   {
    "n": "Printer",
    "img": "/fo/f/printer.webp"
   },
   {
    "n": "Headphones",
    "img": "/fo/f/headphone.webp"
   },
   {
    "n": "Joystick",
    "img": "/fo/f/joystick.webp"
   },
   {
    "n": "Game Controller",
    "img": "/fo/f/video-game.webp",
    "alias": [
     "controller"
    ]
   },
   {
    "n": "Satellite",
    "img": "/fo/f/satellite.webp"
   },
   {
    "n": "Battery",
    "img": "/fo/f/battery.webp"
   },
   {
    "n": "Movie Camera",
    "img": "/fo/f/movie-camera.webp",
    "alias": [
     "camcorder"
    ]
   },
   {
    "n": "Film Projector",
    "img": "/fo/f/film-projector.webp",
    "alias": [
     "projector"
    ]
   },
   {
    "n": "CD",
    "img": "/fo/f/optical-disk.webp",
    "alias": [
     "compact disc"
    ]
   },
   {
    "n": "Drone",
    "img": "/fo/o/E1D2.svg"
   },
   {
    "n": "Smartwatch",
    "img": "/fo/o/E1CE.svg"
   },
   {
    "n": "Microscope",
    "img": "/fo/f/microscope.webp"
   },
   {
    "n": "Telescope",
    "img": "/fo/f/telescope.webp"
   },
   {
    "n": "Robot",
    "img": "/fo/f/robot.webp"
   },
   {
    "n": "Abacus",
    "img": "/fo/f/abacus.webp"
   }
  ]
 },
 {
  "id": "medical",
  "name": "Medical Devices",
  "kind": "picture",
  "icon": "/fo/f/stethoscope.webp",
  "items": [
   {
    "n": "Syringe",
    "img": "/fo/f/syringe.webp",
    "alias": [
     "needle",
     "shot"
    ]
   },
   {
    "n": "Thermometer",
    "img": "/fo/f/thermometer.webp"
   },
   {
    "n": "Stethoscope",
    "img": "/fo/f/stethoscope.webp"
   },
   {
    "n": "Bandage",
    "img": "/fo/f/adhesive-bandage.webp",
    "alias": [
     "band-aid"
    ]
   },
   {
    "n": "Crutch",
    "img": "/fo/f/crutch.webp",
    "alias": [
     "crutches"
    ]
   },
   {
    "n": "Pill",
    "img": "/fo/f/pill.webp",
    "alias": [
     "capsule"
    ]
   },
   {
    "n": "X-Ray",
    "img": "/fo/f/x-ray.webp"
   },
   {
    "n": "Wheelchair",
    "img": "/fo/f/manual-wheelchair.webp"
   },
   {
    "n": "Forceps",
    "img": "/fo/o/E318.svg",
    "alias": [
     "tweezers"
    ]
   },
   {
    "n": "Gurney",
    "img": "/fo/o/E328.svg",
    "alias": [
     "stretcher"
    ]
   },
   {
    "n": "IV Bag",
    "img": "/fo/o/E30C.svg",
    "alias": [
     "saline bag",
     "iv drip"
    ]
   },
   {
    "n": "First Aid Kit",
    "img": "/fo/o/E140.svg"
   },
   {
    "n": "Medical Gloves",
    "img": "/fo/o/E0B4.svg",
    "alias": [
     "gloves"
    ]
   },
   {
    "n": "Microscope",
    "img": "/fo/f/microscope.webp"
   },
   {
    "n": "Test Tube",
    "img": "/fo/f/test-tube.webp"
   },
   {
    "n": "Petri Dish",
    "img": "/fo/f/petri-dish.webp"
   },
   {
    "n": "Pill Bottle",
    "img": "/fo/o/E305.svg",
    "alias": [
     "pills"
    ]
   },
   {
    "n": "Ambulance",
    "img": "/fo/f/ambulance.webp"
   },
   {
    "n": "Clinical Thermometer",
    "img": "/fo/o/E324.svg"
   }
  ]
 },
 {
  "id": "body",
  "name": "Human Body",
  "kind": "picture",
  "icon": "/fo/f/anatomical-heart.webp",
  "items": [
   {
    "n": "Lungs",
    "img": "/fo/f/lungs.webp"
   },
   {
    "n": "Heart",
    "img": "/fo/f/anatomical-heart.webp"
   },
   {
    "n": "Brain",
    "img": "/fo/f/brain.webp"
   },
   {
    "n": "Tooth",
    "img": "/fo/f/tooth.webp"
   },
   {
    "n": "Bone",
    "img": "/fo/f/bone.webp"
   },
   {
    "n": "Eye",
    "img": "/fo/f/eye.webp"
   },
   {
    "n": "Ear",
    "img": "/fo/f/ear.webp"
   },
   {
    "n": "Nose",
    "img": "/fo/f/nose.webp"
   },
   {
    "n": "Lips",
    "img": "/fo/f/mouth.webp",
    "alias": [
     "mouth"
    ]
   },
   {
    "n": "Tongue",
    "img": "/fo/f/tongue.webp"
   },
   {
    "n": "Leg",
    "img": "/fo/f/leg.webp"
   },
   {
    "n": "Foot",
    "img": "/fo/f/foot.webp"
   },
   {
    "n": "Bicep",
    "img": "/fo/f/flexed-biceps.webp",
    "alias": [
     "arm",
     "muscle"
    ]
   },
   {
    "n": "Hand",
    "img": "/fo/f/raised-hand.webp",
    "alias": [
     "palm"
    ]
   },
   {
    "n": "Liver",
    "img": "/fo/o/E312.svg"
   },
   {
    "n": "Stomach",
    "img": "/fo/o/E313.svg"
   },
   {
    "n": "Kidney",
    "img": "/fo/o/E316.svg"
   },
   {
    "n": "Intestines",
    "img": "/fo/o/E315.svg",
    "alias": [
     "guts",
     "bowels"
    ]
   },
   {
    "n": "Blood",
    "img": "/fo/f/drop-of-blood.webp"
   },
   {
    "n": "DNA",
    "img": "/fo/f/dna.webp"
   }
  ]
 },
 {
  "id": "bathroom",
  "name": "Bathroom Items",
  "kind": "picture",
  "icon": "/fo/f/toilet.webp",
  "items": [
   {
    "n": "Soap",
    "img": "/fo/f/soap.webp"
   },
   {
    "n": "Plunger",
    "img": "/fo/f/plunger.webp"
   },
   {
    "n": "Nail Polish",
    "img": "/fo/f/nail-polish.webp"
   },
   {
    "n": "Toothbrush",
    "img": "/fo/f/toothbrush.webp"
   },
   {
    "n": "Toilet",
    "img": "/fo/f/toilet.webp"
   },
   {
    "n": "Bathtub",
    "img": "/fo/f/bathtub.webp",
    "alias": [
     "tub"
    ]
   },
   {
    "n": "Shower",
    "img": "/fo/f/shower.webp",
    "alias": [
     "shower head"
    ]
   },
   {
    "n": "Razor",
    "img": "/fo/f/razor.webp"
   },
   {
    "n": "Lotion",
    "img": "/fo/f/lotion-bottle.webp",
    "alias": [
     "shampoo"
    ]
   },
   {
    "n": "Sponge",
    "img": "/fo/f/sponge.webp",
    "alias": [
     "loofah"
    ]
   },
   {
    "n": "Toilet Paper",
    "img": "/fo/f/roll-of-paper.webp"
   },
   {
    "n": "Mirror",
    "img": "/fo/f/mirror.webp"
   },
   {
    "n": "Lipstick",
    "img": "/fo/f/lipstick.webp"
   },
   {
    "n": "Comb",
    "img": "/fo/f/hair-pick.webp",
    "alias": [
     "pick"
    ]
   },
   {
    "n": "Hand Sanitizer",
    "img": "/fo/o/E0B1.svg",
    "alias": [
     "spray bottle"
    ]
   },
   {
    "n": "Bubbles",
    "img": "/fo/f/bubbles.webp",
    "alias": [
     "bubble bath"
    ]
   },
   {
    "n": "Trash Can",
    "img": "/fo/f/wastebasket.webp",
    "alias": [
     "wastebasket"
    ]
   }
  ]
 },
 {
  "id": "tools",
  "name": "Tools & Garage",
  "kind": "picture",
  "icon": "/fo/f/hammer.webp",
  "items": [
   {
    "n": "Hammer",
    "img": "/fo/f/hammer.webp"
   },
   {
    "n": "Axe",
    "img": "/fo/f/axe.webp",
    "alias": [
     "hatchet"
    ]
   },
   {
    "n": "Screwdriver",
    "img": "/fo/f/screwdriver.webp"
   },
   {
    "n": "Wrench",
    "img": "/fo/f/wrench.webp"
   },
   {
    "n": "Clamp",
    "img": "/fo/f/clamp.webp",
    "alias": [
     "vise"
    ]
   },
   {
    "n": "Saw",
    "img": "/fo/f/carpentry-saw.webp",
    "alias": [
     "handsaw"
    ]
   },
   {
    "n": "Pickaxe",
    "img": "/fo/f/pick.webp"
   },
   {
    "n": "Toolbox",
    "img": "/fo/f/toolbox.webp"
   },
   {
    "n": "Ladder",
    "img": "/fo/f/ladder.webp"
   },
   {
    "n": "Nut and Bolt",
    "img": "/fo/f/nut-and-bolt.webp",
    "alias": [
     "bolt",
     "nut"
    ]
   },
   {
    "n": "Magnet",
    "img": "/fo/f/magnet.webp"
   },
   {
    "n": "Hook",
    "img": "/fo/f/hook.webp"
   },
   {
    "n": "Chain",
    "img": "/fo/f/chains.webp"
   },
   {
    "n": "Wheelbarrow",
    "img": "/fo/o/E344.svg"
   },
   {
    "n": "Lawn Mower",
    "img": "/fo/o/E343.svg"
   },
   {
    "n": "Trowel",
    "img": "/fo/o/E346.svg"
   },
   {
    "n": "Paintbrush",
    "img": "/fo/f/paintbrush.webp"
   },
   {
    "n": "Fire Extinguisher",
    "img": "/fo/f/fire-extinguisher.webp"
   },
   {
    "n": "Mouse Trap",
    "img": "/fo/f/mouse-trap.webp"
   },
   {
    "n": "Gear",
    "img": "/fo/f/gear.webp",
    "alias": [
     "cog"
    ]
   },
   {
    "n": "Brick",
    "img": "/fo/f/brick.webp"
   },
   {
    "n": "Oil Drum",
    "img": "/fo/f/oil-drum.webp",
    "alias": [
     "barrel"
    ]
   },
   {
    "n": "Flashlight",
    "img": "/fo/f/flashlight.webp"
   }
  ]
 },
 {
  "id": "plants",
  "name": "Plants",
  "kind": "picture",
  "icon": "/fo/f/sunflower.webp",
  "items": [
   {
    "n": "Tulip",
    "img": "/fo/f/tulip.webp"
   },
   {
    "n": "Sunflower",
    "img": "/fo/f/sunflower.webp"
   },
   {
    "n": "Palm Tree",
    "img": "/fo/f/palm-tree.webp"
   },
   {
    "n": "Cactus",
    "img": "/fo/f/cactus.webp"
   },
   {
    "n": "Maple Leaf",
    "img": "/fo/f/maple-leaf.webp",
    "alias": [
     "maple"
    ]
   },
   {
    "n": "Rose",
    "img": "/fo/f/rose.webp",
    "alias": [
     "roses"
    ]
   },
   {
    "n": "Hibiscus",
    "img": "/fo/f/hibiscus.webp"
   },
   {
    "n": "Cherry Blossom",
    "img": "/fo/f/cherry-blossom.webp"
   },
   {
    "n": "Lotus",
    "img": "/fo/f/lotus.webp",
    "alias": [
     "water lily"
    ]
   },
   {
    "n": "Hyacinth",
    "img": "/fo/f/hyacinth.webp",
    "alias": [
     "lilac",
     "lavender"
    ]
   },
   {
    "n": "Four-Leaf Clover",
    "img": "/fo/f/four-leaf-clover.webp",
    "alias": [
     "clover"
    ]
   },
   {
    "n": "Pine Tree",
    "img": "/fo/f/evergreen-tree.webp",
    "alias": [
     "evergreen",
     "christmas tree"
    ]
   },
   {
    "n": "Oak Tree",
    "img": "/fo/f/deciduous-tree.webp",
    "alias": [
     "tree"
    ]
   },
   {
    "n": "Sprout",
    "img": "/fo/f/seedling.webp",
    "alias": [
     "seedling"
    ]
   },
   {
    "n": "Potted Plant",
    "img": "/fo/f/potted-plant.webp",
    "alias": [
     "houseplant"
    ]
   },
   {
    "n": "Basil",
    "img": "/fo/f/herb.webp",
    "alias": [
     "herbs"
    ]
   },
   {
    "n": "Poppy",
    "img": "/fo/o/E002.svg"
   },
   {
    "n": "Daisy",
    "img": "/fo/f/blossom.webp",
    "alias": [
     "flower"
    ]
   },
   {
    "n": "Wheat",
    "img": "/fo/f/sheaf-of-rice.webp",
    "alias": [
     "rice"
    ]
   },
   {
    "n": "Bouquet",
    "img": "/fo/f/bouquet.webp",
    "alias": [
     "flowers"
    ]
   },
   {
    "n": "Shamrock",
    "img": "/fo/f/shamrock.webp"
   },
   {
    "n": "Fallen Leaf",
    "img": "/fo/f/fallen-leaf.webp",
    "alias": [
     "autumn leaf"
    ]
   }
  ]
 },
 {
  "id": "flags",
  "name": "Flags",
  "kind": "picture",
  "icon": "/fo/flags/us.svg",
  "items": [
   {
    "n": "USA",
    "img": "/fo/flags/us.svg",
    "alias": [
     "united states",
     "america"
    ]
   },
   {
    "n": "Canada",
    "img": "/fo/flags/ca.svg"
   },
   {
    "n": "China",
    "img": "/fo/flags/cn.svg"
   },
   {
    "n": "Japan",
    "img": "/fo/flags/jp.svg"
   },
   {
    "n": "Mexico",
    "img": "/fo/flags/mx.svg"
   },
   {
    "n": "Brazil",
    "img": "/fo/flags/br.svg"
   },
   {
    "n": "United Kingdom",
    "img": "/fo/flags/gb.svg",
    "alias": [
     "uk",
     "britain",
     "england",
     "great britain"
    ]
   },
   {
    "n": "Italy",
    "img": "/fo/flags/it.svg"
   },
   {
    "n": "South Africa",
    "img": "/fo/flags/za.svg"
   },
   {
    "n": "France",
    "img": "/fo/flags/fr.svg"
   },
   {
    "n": "India",
    "img": "/fo/flags/in.svg"
   },
   {
    "n": "Germany",
    "img": "/fo/flags/de.svg"
   },
   {
    "n": "Sweden",
    "img": "/fo/flags/se.svg"
   },
   {
    "n": "Spain",
    "img": "/fo/flags/es.svg"
   },
   {
    "n": "Belgium",
    "img": "/fo/flags/be.svg"
   },
   {
    "n": "Israel",
    "img": "/fo/flags/il.svg"
   },
   {
    "n": "Kenya",
    "img": "/fo/flags/ke.svg"
   },
   {
    "n": "Australia",
    "img": "/fo/flags/au.svg"
   },
   {
    "n": "Jamaica",
    "img": "/fo/flags/jm.svg"
   },
   {
    "n": "South Korea",
    "img": "/fo/flags/kr.svg",
    "alias": [
     "korea"
    ]
   },
   {
    "n": "Austria",
    "img": "/fo/flags/at.svg"
   },
   {
    "n": "Ireland",
    "img": "/fo/flags/ie.svg"
   },
   {
    "n": "Chile",
    "img": "/fo/flags/cl.svg"
   },
   {
    "n": "Cuba",
    "img": "/fo/flags/cu.svg"
   },
   {
    "n": "Greece",
    "img": "/fo/flags/gr.svg"
   },
   {
    "n": "Switzerland",
    "img": "/fo/flags/ch.svg"
   },
   {
    "n": "Norway",
    "img": "/fo/flags/no.svg"
   },
   {
    "n": "Argentina",
    "img": "/fo/flags/ar.svg"
   },
   {
    "n": "Puerto Rico",
    "img": "/fo/flags/pr.svg"
   },
   {
    "n": "Netherlands",
    "img": "/fo/flags/nl.svg",
    "alias": [
     "holland"
    ]
   }
  ]
 },
 {
  "id": "states",
  "name": "U.S. States",
  "kind": "picture",
  "icon": "/fo/states/texas.svg",
  "items": [
   {
    "n": "California",
    "img": "/fo/states/california.svg"
   },
   {
    "n": "Texas",
    "img": "/fo/states/texas.svg"
   },
   {
    "n": "Florida",
    "img": "/fo/states/florida.svg"
   },
   {
    "n": "Alaska",
    "img": "/fo/states/alaska.svg"
   },
   {
    "n": "Pennsylvania",
    "img": "/fo/states/pennsylvania.svg"
   },
   {
    "n": "Idaho",
    "img": "/fo/states/idaho.svg"
   },
   {
    "n": "Louisiana",
    "img": "/fo/states/louisiana.svg"
   },
   {
    "n": "New Hampshire",
    "img": "/fo/states/new-hampshire.svg"
   },
   {
    "n": "Illinois",
    "img": "/fo/states/illinois.svg"
   },
   {
    "n": "Georgia",
    "img": "/fo/states/georgia.svg"
   },
   {
    "n": "North Carolina",
    "img": "/fo/states/north-carolina.svg"
   },
   {
    "n": "Ohio",
    "img": "/fo/states/ohio.svg"
   },
   {
    "n": "Massachusetts",
    "img": "/fo/states/massachusetts.svg"
   },
   {
    "n": "Delaware",
    "img": "/fo/states/delaware.svg"
   },
   {
    "n": "New Jersey",
    "img": "/fo/states/new-jersey.svg"
   },
   {
    "n": "Washington",
    "img": "/fo/states/washington.svg"
   },
   {
    "n": "Michigan",
    "img": "/fo/states/michigan.svg"
   },
   {
    "n": "Wisconsin",
    "img": "/fo/states/wisconsin.svg"
   },
   {
    "n": "Virginia",
    "img": "/fo/states/virginia.svg"
   },
   {
    "n": "Rhode Island",
    "img": "/fo/states/rhode-island.svg"
   },
   {
    "n": "Arizona",
    "img": "/fo/states/arizona.svg"
   },
   {
    "n": "Tennessee",
    "img": "/fo/states/tennessee.svg"
   },
   {
    "n": "Indiana",
    "img": "/fo/states/indiana.svg"
   },
   {
    "n": "Maryland",
    "img": "/fo/states/maryland.svg"
   },
   {
    "n": "Missouri",
    "img": "/fo/states/missouri.svg"
   },
   {
    "n": "Colorado",
    "img": "/fo/states/colorado.svg"
   },
   {
    "n": "Minnesota",
    "img": "/fo/states/minnesota.svg"
   },
   {
    "n": "Oklahoma",
    "img": "/fo/states/oklahoma.svg"
   },
   {
    "n": "Vermont",
    "img": "/fo/states/vermont.svg"
   },
   {
    "n": "Wyoming",
    "img": "/fo/states/wyoming.svg"
   },
   {
    "n": "Kentucky",
    "img": "/fo/states/kentucky.svg"
   },
   {
    "n": "Hawaii",
    "img": "/fo/states/hawaii.svg"
   },
   {
    "n": "South Carolina",
    "img": "/fo/states/south-carolina.svg"
   },
   {
    "n": "Alabama",
    "img": "/fo/states/alabama.svg"
   },
   {
    "n": "Oregon",
    "img": "/fo/states/oregon.svg"
   },
   {
    "n": "Connecticut",
    "img": "/fo/states/connecticut.svg"
   },
   {
    "n": "Utah",
    "img": "/fo/states/utah.svg"
   },
   {
    "n": "North Dakota",
    "img": "/fo/states/north-dakota.svg"
   },
   {
    "n": "Mississippi",
    "img": "/fo/states/mississippi.svg"
   },
   {
    "n": "Nevada",
    "img": "/fo/states/nevada.svg"
   },
   {
    "n": "West Virginia",
    "img": "/fo/states/west-virginia.svg"
   },
   {
    "n": "Arkansas",
    "img": "/fo/states/arkansas.svg"
   },
   {
    "n": "New York",
    "img": "/fo/states/new-york.svg"
   },
   {
    "n": "Montana",
    "img": "/fo/states/montana.svg"
   },
   {
    "n": "Iowa",
    "img": "/fo/states/iowa.svg"
   },
   {
    "n": "Kansas",
    "img": "/fo/states/kansas.svg"
   },
   {
    "n": "Nebraska",
    "img": "/fo/states/nebraska.svg"
   },
   {
    "n": "South Dakota",
    "img": "/fo/states/south-dakota.svg"
   },
   {
    "n": "New Mexico",
    "img": "/fo/states/new-mexico.svg"
   },
   {
    "n": "Maine",
    "img": "/fo/states/maine.svg"
   }
  ]
 },
 {
  "id": "geography",
  "name": "Geography",
  "kind": "picture",
  "icon": "/fo/countries/italy.svg",
  "items": [
   {
    "n": "Mexico",
    "img": "/fo/countries/mexico.svg"
   },
   {
    "n": "Brazil",
    "img": "/fo/countries/brazil.svg"
   },
   {
    "n": "South Africa",
    "img": "/fo/countries/south-africa.svg"
   },
   {
    "n": "Cuba",
    "img": "/fo/countries/cuba.svg"
   },
   {
    "n": "Afghanistan",
    "img": "/fo/countries/afghanistan.svg"
   },
   {
    "n": "Ukraine",
    "img": "/fo/countries/ukraine.svg"
   },
   {
    "n": "Chile",
    "img": "/fo/countries/chile.svg"
   },
   {
    "n": "Dominican Republic",
    "img": "/fo/countries/dominican-republic.svg"
   },
   {
    "n": "Colombia",
    "img": "/fo/countries/colombia.svg"
   },
   {
    "n": "Jamaica",
    "img": "/fo/countries/jamaica.svg"
   },
   {
    "n": "Turkey",
    "img": "/fo/countries/turkey.svg"
   },
   {
    "n": "Portugal",
    "img": "/fo/countries/portugal.svg"
   },
   {
    "n": "Spain",
    "img": "/fo/countries/spain.svg"
   },
   {
    "n": "Guatemala",
    "img": "/fo/countries/guatemala.svg"
   },
   {
    "n": "Barbados",
    "img": "/fo/countries/barbados.svg"
   },
   {
    "n": "Iraq",
    "img": "/fo/countries/iraq.svg"
   },
   {
    "n": "Poland",
    "img": "/fo/countries/poland.svg"
   },
   {
    "n": "Ethiopia",
    "img": "/fo/countries/ethiopia.svg"
   },
   {
    "n": "Malaysia",
    "img": "/fo/countries/malaysia.svg"
   },
   {
    "n": "Italy",
    "img": "/fo/countries/italy.svg"
   },
   {
    "n": "Australia",
    "img": "/fo/countries/australia.svg"
   },
   {
    "n": "Canada",
    "img": "/fo/countries/canada.svg"
   },
   {
    "n": "Japan",
    "img": "/fo/countries/japan.svg"
   },
   {
    "n": "India",
    "img": "/fo/countries/india.svg"
   },
   {
    "n": "United Kingdom",
    "img": "/fo/countries/united-kingdom.svg",
    "alias": [
     "uk",
     "britain"
    ]
   },
   {
    "n": "France",
    "img": "/fo/countries/france.svg"
   },
   {
    "n": "Greece",
    "img": "/fo/countries/greece.svg"
   },
   {
    "n": "Egypt",
    "img": "/fo/countries/egypt.svg"
   },
   {
    "n": "China",
    "img": "/fo/countries/china.svg"
   },
   {
    "n": "Ireland",
    "img": "/fo/countries/ireland.svg"
   },
   {
    "n": "Madagascar",
    "img": "/fo/countries/madagascar.svg"
   },
   {
    "n": "Iceland",
    "img": "/fo/countries/iceland.svg"
   },
   {
    "n": "New Zealand",
    "img": "/fo/countries/new-zealand.svg"
   },
   {
    "n": "Argentina",
    "img": "/fo/countries/argentina.svg"
   },
   {
    "n": "Peru",
    "img": "/fo/countries/peru.svg"
   },
   {
    "n": "Vietnam",
    "img": "/fo/countries/vietnam.svg"
   },
   {
    "n": "Philippines",
    "img": "/fo/countries/philippines.svg"
   },
   {
    "n": "Germany",
    "img": "/fo/countries/germany.svg"
   },
   {
    "n": "Russia",
    "img": "/fo/countries/russia.svg"
   }
  ]
 },
 {
  "id": "songs-places",
  "name": "Songs About Places",
  "kind": "text",
  "icon": "/fo/f/musical-notes.webp",
  "items": [
   {
    "n": "Havana",
    "text": "\"______\"\n(Camila Cabello)"
   },
   {
    "n": "Africa",
    "text": "\"______\"\n(Toto)"
   },
   {
    "n": "Midnight Train to Georgia",
    "text": "\"Midnight Train to ______\"",
    "alias": [
     "georgia"
    ]
   },
   {
    "n": "Born in the U.S.A.",
    "text": "\"Born in the ______\"",
    "alias": [
     "usa",
     "america"
    ]
   },
   {
    "n": "I Took a Pill in Ibiza",
    "text": "\"I Took a Pill in ______\"",
    "alias": [
     "ibiza"
    ]
   },
   {
    "n": "I Love L.A.",
    "text": "\"I Love ______\"",
    "alias": [
     "la",
     "los angeles"
    ]
   },
   {
    "n": "Hotel California",
    "text": "\"Hotel ______\"",
    "alias": [
     "california"
    ]
   },
   {
    "n": "Istanbul (Not Constantinople)",
    "text": "\"______ (Not Constantinople)\"",
    "alias": [
     "istanbul"
    ]
   },
   {
    "n": "Werewolves of London",
    "text": "\"Werewolves of ______\"",
    "alias": [
     "london"
    ]
   },
   {
    "n": "No Sleep till Brooklyn",
    "text": "\"No Sleep till ______\"",
    "alias": [
     "brooklyn"
    ]
   },
   {
    "n": "Detroit Rock City",
    "text": "\"______ Rock City\"",
    "alias": [
     "detroit"
    ]
   },
   {
    "n": "Motownphilly",
    "text": "\"Motown______\"",
    "alias": [
     "philly"
    ]
   },
   {
    "n": "New York, New York",
    "text": "\"New York, ______\"",
    "alias": [
     "new york"
    ]
   },
   {
    "n": "Sweet Home Alabama",
    "text": "\"Sweet Home ______\"",
    "alias": [
     "alabama"
    ]
   },
   {
    "n": "Viva Las Vegas",
    "text": "\"Viva ______\"",
    "alias": [
     "las vegas"
    ]
   },
   {
    "n": "Kokomo",
    "text": "\"______\"\n(The Beach Boys)"
   },
   {
    "n": "Penny Lane",
    "text": "\"Penny ______\"\n(The Beatles)",
    "alias": [
     "lane"
    ]
   },
   {
    "n": "Empire State of Mind",
    "text": "\"Empire ______ of Mind\"",
    "alias": [
     "state"
    ]
   },
   {
    "n": "Jackson",
    "text": "\"______\"\n(Johnny Cash & June Carter)"
   }
  ]
 },
 {
  "id": "books",
  "name": "Popular Books",
  "kind": "text",
  "icon": "/fo/f/books.webp",
  "items": [
   {
    "n": "The Catcher in the Rye",
    "text": "The ______ in the Rye",
    "alias": [
     "catcher"
    ]
   },
   {
    "n": "Crazy Rich Asians",
    "text": "______ Rich Asians",
    "alias": [
     "crazy"
    ]
   },
   {
    "n": "The Color Purple",
    "text": "The ______ Purple",
    "alias": [
     "color"
    ]
   },
   {
    "n": "To Kill a Mockingbird",
    "text": "To ______ a Mockingbird",
    "alias": [
     "kill"
    ]
   },
   {
    "n": "The Da Vinci Code",
    "text": "The ______ Code",
    "alias": [
     "da vinci"
    ]
   },
   {
    "n": "Eat Pray Love",
    "text": "Eat ______ Love",
    "alias": [
     "pray"
    ]
   },
   {
    "n": "Twilight",
    "text": "T _ _ _ _ _ _ _\n(Stephenie Meyer)"
   },
   {
    "n": "Lord of the Flies",
    "text": "Lord of the ______",
    "alias": [
     "flies"
    ]
   },
   {
    "n": "The Great Gatsby",
    "text": "The ______ Gatsby",
    "alias": [
     "great"
    ]
   },
   {
    "n": "I Know Why the Caged Bird Sings",
    "text": "I Know Why the ______ Bird Sings",
    "alias": [
     "caged"
    ]
   },
   {
    "n": "The Kite Runner",
    "text": "The Kite ______",
    "alias": [
     "runner"
    ]
   },
   {
    "n": "Crying in H Mart",
    "text": "______ in H Mart",
    "alias": [
     "crying"
    ]
   },
   {
    "n": "Little Fires Everywhere",
    "text": "Little ______ Everywhere",
    "alias": [
     "fires"
    ]
   },
   {
    "n": "The Grapes of Wrath",
    "text": "The ______ of Wrath",
    "alias": [
     "grapes"
    ]
   },
   {
    "n": "Of Mice and Men",
    "text": "Of Mice and ______",
    "alias": [
     "men"
    ]
   },
   {
    "n": "Gone with the Wind",
    "text": "Gone with the ______",
    "alias": [
     "wind"
    ]
   },
   {
    "n": "The Hunger Games",
    "text": "The ______ Games",
    "alias": [
     "hunger"
    ]
   },
   {
    "n": "Pride and Prejudice",
    "text": "Pride and ______",
    "alias": [
     "prejudice"
    ]
   },
   {
    "n": "The Old Man and the Sea",
    "text": "The Old Man and the ______",
    "alias": [
     "sea"
    ]
   },
   {
    "n": "Charlotte's Web",
    "text": "Charlotte's ______",
    "alias": [
     "web"
    ]
   }
  ]
 },
 {
  "id": "kids-books",
  "name": "Kids' Books",
  "kind": "text",
  "icon": "/fo/f/open-book.webp",
  "items": [
   {
    "n": "Goodnight Moon",
    "text": "Goodnight ______",
    "alias": [
     "moon"
    ]
   },
   {
    "n": "James and the Giant Peach",
    "text": "James and the Giant ______",
    "alias": [
     "peach"
    ]
   },
   {
    "n": "Curious George",
    "text": "Curious ______",
    "alias": [
     "george"
    ]
   },
   {
    "n": "Diary of a Wimpy Kid",
    "text": "______ of a Wimpy Kid",
    "alias": [
     "diary"
    ]
   },
   {
    "n": "Winnie the Pooh",
    "text": "Winnie the ______",
    "alias": [
     "pooh"
    ]
   },
   {
    "n": "Where the Wild Things Are",
    "text": "Where the ______ Things Are",
    "alias": [
     "wild"
    ]
   },
   {
    "n": "The Very Hungry Caterpillar",
    "text": "The Very Hungry ______",
    "alias": [
     "caterpillar"
    ]
   },
   {
    "n": "How to Eat Fried Worms",
    "text": "How to Eat Fried ______",
    "alias": [
     "worms"
    ]
   },
   {
    "n": "Blueberries for Sal",
    "text": "______ for Sal",
    "alias": [
     "blueberries"
    ]
   },
   {
    "n": "Harriet the Spy",
    "text": "______ the Spy",
    "alias": [
     "harriet"
    ]
   },
   {
    "n": "This Is Not My Hat",
    "text": "This Is Not My ______",
    "alias": [
     "hat"
    ]
   },
   {
    "n": "The Little Engine That Could",
    "text": "The Little ______ That Could",
    "alias": [
     "engine"
    ]
   },
   {
    "n": "The Adventures of Captain Underpants",
    "text": "The Adventures of Captain ______",
    "alias": [
     "underpants"
    ]
   },
   {
    "n": "The Lion, the Witch and the Wardrobe",
    "text": "The Lion, the ______ and the Wardrobe",
    "alias": [
     "witch"
    ]
   },
   {
    "n": "Cloudy with a Chance of Meatballs",
    "text": "Cloudy with a Chance of ______",
    "alias": [
     "meatballs"
    ]
   },
   {
    "n": "The Wind in the Willows",
    "text": "The Wind in the ______",
    "alias": [
     "willows"
    ]
   },
   {
    "n": "Beezus and Ramona",
    "text": "Beezus and ______",
    "alias": [
     "ramona"
    ]
   },
   {
    "n": "Green Eggs and Ham",
    "text": "Green Eggs and ______",
    "alias": [
     "ham"
    ]
   },
   {
    "n": "The Cat in the Hat",
    "text": "The Cat in the ______",
    "alias": [
     "hat"
    ]
   },
   {
    "n": "Where the Sidewalk Ends",
    "text": "Where the ______ Ends",
    "alias": [
     "sidewalk"
    ]
   }
  ]
 },
 {
  "id": "idioms",
  "name": "Idioms",
  "kind": "text",
  "icon": "/fo/f/speech-balloon.webp",
  "items": [
   {
    "n": "Let the cat out of the bag",
    "text": "Let the ______ out of the bag",
    "alias": [
     "cat"
    ]
   },
   {
    "n": "Rome wasn't built in a day",
    "text": "______ wasn't built in a day",
    "alias": [
     "rome"
    ]
   },
   {
    "n": "It's not rocket science",
    "text": "It's not rocket ______",
    "alias": [
     "science"
    ]
   },
   {
    "n": "You scratch my back, I'll scratch yours",
    "text": "You scratch my ______, I'll scratch yours",
    "alias": [
     "back"
    ]
   },
   {
    "n": "Quitting cold turkey",
    "text": "Quitting ______ turkey",
    "alias": [
     "cold"
    ]
   },
   {
    "n": "That's the way the cookie crumbles",
    "text": "That's the way the ______ crumbles",
    "alias": [
     "cookie"
    ]
   },
   {
    "n": "Cleanliness is next to godliness",
    "text": "______ is next to godliness",
    "alias": [
     "cleanliness"
    ]
   },
   {
    "n": "Beat around the bush",
    "text": "Beat around the ______",
    "alias": [
     "bush"
    ]
   },
   {
    "n": "Barking up the wrong tree",
    "text": "Barking up the wrong ______",
    "alias": [
     "tree"
    ]
   },
   {
    "n": "Don't cry over spilled milk",
    "text": "Don't cry over spilled ______",
    "alias": [
     "milk"
    ]
   },
   {
    "n": "To make a long story short",
    "text": "To make a ______ story short",
    "alias": [
     "long"
    ]
   },
   {
    "n": "Objects in mirror are closer than they appear",
    "text": "Objects in mirror are ______ than they appear",
    "alias": [
     "closer"
    ]
   },
   {
    "n": "Caught between a rock and a hard place",
    "text": "Caught between a ______ and a hard place",
    "alias": [
     "rock"
    ]
   },
   {
    "n": "Don't judge a book by its cover",
    "text": "Don't judge a ______ by its cover",
    "alias": [
     "book"
    ]
   },
   {
    "n": "And Bob's your uncle",
    "text": "And Bob's your ______",
    "alias": [
     "uncle"
    ]
   },
   {
    "n": "No pain, no gain",
    "text": "No ______, no gain",
    "alias": [
     "pain"
    ]
   },
   {
    "n": "The early bird catches the worm",
    "text": "The ______ bird catches the worm",
    "alias": [
     "early"
    ]
   },
   {
    "n": "Bet your bottom dollar",
    "text": "Bet your bottom ______",
    "alias": [
     "dollar"
    ]
   },
   {
    "n": "In my humble opinion",
    "text": "In my humble ______",
    "alias": [
     "opinion"
    ]
   },
   {
    "n": "Too many cooks spoil the broth",
    "text": "Too many ______ spoil the broth",
    "alias": [
     "cooks"
    ]
   },
   {
    "n": "Carrying coals to Newcastle",
    "text": "Carrying ______ to Newcastle",
    "alias": [
     "coals"
    ]
   },
   {
    "n": "He's a chip off the old block",
    "text": "He's a ______ off the old block",
    "alias": [
     "chip"
    ]
   },
   {
    "n": "Shape up or ship out",
    "text": "______ up or ship out",
    "alias": [
     "shape"
    ]
   },
   {
    "n": "He threw me under the bus",
    "text": "He ______ me under the bus",
    "alias": [
     "threw"
    ]
   },
   {
    "n": "Dog days of summer",
    "text": "Dog days of ______",
    "alias": [
     "summer"
    ]
   },
   {
    "n": "I'm rubber, you're glue",
    "text": "I'm rubber, you're ______",
    "alias": [
     "glue"
    ]
   },
   {
    "n": "We'll cross that bridge when we come to it",
    "text": "We'll cross that ______ when we come to it",
    "alias": [
     "bridge"
    ]
   },
   {
    "n": "A picture is worth a thousand words",
    "text": "A ______ is worth a thousand words",
    "alias": [
     "picture"
    ]
   },
   {
    "n": "Walking on thin ice",
    "text": "Walking on thin ______",
    "alias": [
     "ice"
    ]
   },
   {
    "n": "A penny for your thoughts",
    "text": "A penny for your ______",
    "alias": [
     "thoughts"
    ]
   },
   {
    "n": "Don't hate the player, hate the game",
    "text": "Don't hate the player, hate the ______",
    "alias": [
     "game"
    ]
   },
   {
    "n": "Actions speak louder than words",
    "text": "______ speak louder than words",
    "alias": [
     "actions"
    ]
   },
   {
    "n": "Look before you leap",
    "text": "______ before you leap",
    "alias": [
     "look"
    ]
   },
   {
    "n": "Greatest thing since sliced bread",
    "text": "Greatest thing since ______ bread",
    "alias": [
     "sliced"
    ]
   },
   {
    "n": "There are other fish in the sea",
    "text": "There are other ______ in the sea",
    "alias": [
     "fish"
    ]
   },
   {
    "n": "Throwing caution to the wind",
    "text": "Throwing caution to the ______",
    "alias": [
     "wind"
    ]
   }
  ]
 },
 {
  "id": "movie-quotes",
  "name": "Movie Quotes",
  "kind": "text",
  "icon": "/fo/f/clapper-board.webp",
  "items": [
   {
    "n": "The Terminator",
    "text": "\"I'll be back\""
   },
   {
    "n": "Jerry Maguire",
    "text": "\"Show me the money!\""
   },
   {
    "n": "Dirty Dancing",
    "text": "\"Nobody puts Baby in a corner\""
   },
   {
    "n": "Star Wars",
    "text": "\"These aren't the droids you're looking for\""
   },
   {
    "n": "Jaws",
    "text": "\"You're gonna need a bigger boat\""
   },
   {
    "n": "Friday",
    "text": "\"Bye, Felicia\""
   },
   {
    "n": "Mean Girls",
    "text": "\"On Wednesdays we wear pink\""
   },
   {
    "n": "The Karate Kid",
    "text": "\"Wax on, wax off\""
   },
   {
    "n": "Casablanca",
    "text": "\"Here's looking at you, kid\""
   },
   {
    "n": "Cool Hand Luke",
    "text": "\"What we've got here is failure to communicate\""
   },
   {
    "n": "Anchorman",
    "text": "\"You stay classy, San Diego\""
   },
   {
    "n": "A League of Their Own",
    "text": "\"There's no crying in baseball!\""
   },
   {
    "n": "Field of Dreams",
    "text": "\"If you build it, he will come\""
   },
   {
    "n": "Apocalypse Now",
    "text": "\"I love the smell of napalm in the morning\""
   },
   {
    "n": "A Few Good Men",
    "text": "\"You can't handle the truth!\""
   },
   {
    "n": "The Godfather",
    "text": "\"Leave the gun. Take the cannoli.\""
   },
   {
    "n": "The Wizard of Oz",
    "text": "\"There's no place like home\""
   },
   {
    "n": "E.T.",
    "text": "\"E.T. phone home\""
   },
   {
    "n": "Titanic",
    "text": "\"I'm the king of the world!\""
   },
   {
    "n": "Forrest Gump",
    "text": "\"Life is like a box of chocolates\""
   },
   {
    "n": "Toy Story",
    "text": "\"To infinity and beyond!\""
   },
   {
    "n": "Finding Nemo",
    "text": "\"Just keep swimming\""
   },
   {
    "n": "Top Gun",
    "text": "\"I feel the need... the need for speed!\""
   },
   {
    "n": "Back to the Future",
    "text": "\"Great Scott!\""
   },
   {
    "n": "Ghostbusters",
    "text": "\"Who you gonna call?\""
   },
   {
    "n": "Home Alone",
    "text": "\"Keep the change, ya filthy animal\""
   }
  ]
 }
];

module.exports = { DECKS };
