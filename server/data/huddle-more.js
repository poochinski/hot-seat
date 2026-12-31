// More Team Huddle lists, in a compact form.
// L(decade, topic, prompt, seconds or null, "Answer|other way to type it|another; Next answer; ...")

const L = (d, t, prompt, secs, list) => ({
  d, t, prompt, ...(secs ? { secs } : {}),
  answers: list.split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
    const [a, ...alias] = x.split('|').map((s) => s.trim());
    return alias.length ? { a, alias } : { a };
  }),
});

const MORE = [
  // ─── '50s ───────────────────────────────────────────────────────────────────
  L("'50s", 'Music', 'Name Elvis Presley songs', null, `
    Heartbreak Hotel; Hound Dog; Don't Be Cruel; Love Me Tender; All Shook Up; Jailhouse Rock; Teddy Bear|let me be your teddy bear;
    Blue Suede Shoes; Can't Help Falling in Love|falling in love with you|cant help falling in love with you; Suspicious Minds;
    Burning Love|hunka burning love|hunk of burning love; Return to Sender; It's Now or Never; Are You Lonesome Tonight?|are you lonesome;
    Viva Las Vegas; Blue Christmas; A Little Less Conversation; In the Ghetto; Love Me; Stuck on You; Good Luck Charm; Always on My Mind;
    That's All Right|thats alright mama|thats all right mama; Devil in Disguise|youre the devil in disguise; Blue Moon of Kentucky; Mystery Train;
    Kentucky Rain; King Creole`),
  L("'50s", 'Music', 'Name Christmas songs', null, `
    Jingle Bells; Silent Night; White Christmas; Rudolph the Red-Nosed Reindeer|rudolph; Frosty the Snowman|frosty; Jingle Bell Rock;
    Rockin' Around the Christmas Tree|rocking around the christmas tree; All I Want for Christmas Is You|all i want for christmas;
    Last Christmas; Deck the Halls; Joy to the World; O Holy Night|holy night; Silver Bells; Winter Wonderland; Let It Snow|let it snow let it snow let it snow;
    Feliz Navidad; Santa Claus Is Comin' to Town|santa claus is coming to town; Here Comes Santa Claus; Santa Baby;
    The Christmas Song|chestnuts roasting on an open fire; The Little Drummer Boy|drummer boy; Away in a Manger;
    We Wish You a Merry Christmas; The Twelve Days of Christmas|12 days of christmas; O Christmas Tree;
    Have Yourself a Merry Little Christmas|merry little christmas; I'll Be Home for Christmas; Blue Christmas; Holly Jolly Christmas|a holly jolly christmas;
    It's the Most Wonderful Time of the Year|most wonderful time of the year; Baby, It's Cold Outside; Hark! The Herald Angels Sing|hark the herald;
    The First Noel; O Come, All Ye Faithful; Grandma Got Run Over by a Reindeer; I Saw Mommy Kissing Santa Claus; Sleigh Ride; Up on the Housetop;
    You're a Mean One, Mr. Grinch|mr grinch|mean one mr grinch; Carol of the Bells`),
  L("'50s", 'Music', 'Name instruments you can find in an orchestra', 75, `
    Violin|fiddle; Viola; Cello; Double Bass|upright bass|string bass|bass; Harp; Flute; Piccolo; Clarinet; Bass Clarinet; Oboe; English Horn|cor anglais;
    Bassoon; Contrabassoon; Trumpet; Trombone; French Horn|horn; Tuba; Timpani|kettle drum; Snare Drum|snare; Bass Drum; Cymbals; Triangle;
    Xylophone; Glockenspiel|bells; Marimba; Tambourine; Gong; Chimes|tubular bells; Piano; Castanets`),
  L("'50s", 'TV', "Name the five members of the Ricardo and Mertz families on 'I Love Lucy'", 45, `
    Lucy|lucy ricardo; Ricky|ricky ricardo; Ethel|ethel mertz; Fred|fred mertz; Little Ricky`),
  L("'50s", 'TV', 'Name Looney Tunes characters', null, `
    Bugs Bunny|bugs; Daffy Duck|daffy; Porky Pig|porky; Tweety|tweety bird; Sylvester|sylvester the cat; Elmer Fudd|elmer; Yosemite Sam;
    Foghorn Leghorn|foghorn; Marvin the Martian|marvin; Road Runner; Wile E. Coyote|coyote|wiley coyote|wily coyote; Tasmanian Devil|taz|tazmanian devil;
    Pepé Le Pew|pepe; Speedy Gonzales|speedy; Lola Bunny|lola; Granny; Petunia Pig|petunia; Michigan J. Frog|michigan frog; Gossamer; Witch Hazel;
    Henery Hawk|henry hawk|chicken hawk; Beaky Buzzard; Hector the Bulldog|hector; Slowpoke Rodriguez|slowpoke; Marc Antony; Penelope Pussycat|penelope`),
  L("'50s", 'Movies', "Name the Disney animated movies from 'Snow White' (1937) to 'The Jungle Book' (1967)", null, `
    Snow White and the Seven Dwarfs|snow white; Pinocchio; Fantasia; Dumbo; Bambi; Saludos Amigos; The Three Caballeros; Make Mine Music;
    Fun and Fancy Free; Melody Time; The Adventures of Ichabod and Mr. Toad|ichabod and mr toad|sleepy hollow|mr toad; Cinderella;
    Alice in Wonderland; Peter Pan; Lady and the Tramp; Sleeping Beauty; 101 Dalmatians|one hundred and one dalmatians; The Sword in the Stone; The Jungle Book`),
  L("'50s", 'Movies', 'Name Alfred Hitchcock movies', null, `
    Psycho; The Birds; Vertigo; Rear Window; North by Northwest; Dial M for Murder; Rope; Strangers on a Train; Rebecca; Notorious; To Catch a Thief;
    The Man Who Knew Too Much; The Trouble with Harry; Marnie; Torn Curtain; Topaz; Frenzy; Family Plot; Spellbound; Suspicion; Shadow of a Doubt;
    Lifeboat; Saboteur; The 39 Steps|thirty nine steps; The Lady Vanishes; The Wrong Man; I Confess; Foreign Correspondent`),
  L("'50s", 'Movies', "Name the seven dwarfs from 'Snow White'", 45, `Doc; Grumpy; Happy; Sleepy; Bashful; Sneezy; Dopey`),
  L("'50s", 'News', 'Alaska and Hawaii became states in 1959. Name the 50 states!', 120, `
    Alabama; Alaska; Arizona; Arkansas; California; Colorado; Connecticut; Delaware; Florida; Georgia; Hawaii; Idaho; Illinois; Indiana; Iowa; Kansas;
    Kentucky; Louisiana; Maine; Maryland; Massachusetts; Michigan; Minnesota; Mississippi; Missouri; Montana; Nebraska; Nevada; New Hampshire; New Jersey;
    New Mexico; New York; North Carolina; North Dakota; Ohio; Oklahoma; Oregon; Pennsylvania; Rhode Island; South Carolina; South Dakota; Tennessee; Texas;
    Utah; Vermont; Virginia; Washington; West Virginia; Wisconsin; Wyoming`),
  L("'50s", 'Sports', "Name the NHL's 'Original Six' hockey teams", 45, `
    Boston Bruins|bruins|boston; Chicago Blackhawks|blackhawks|chicago; Detroit Red Wings|red wings|detroit;
    Montreal Canadiens|canadiens|montreal|canadians; New York Rangers|rangers|new york; Toronto Maple Leafs|maple leafs|toronto|leafs`),
  L("'50s", 'Pop Culture', 'Name the suspects, weapons and rooms in the classic game Clue', null, `
    Colonel Mustard|mustard|col mustard; Miss Scarlet|scarlet|scarlett; Professor Plum|plum|prof plum; Mr. Green|green|reverend green; Mrs. White|white;
    Mrs. Peacock|peacock; Candlestick; Knife|dagger; Lead Pipe|pipe; Revolver|gun|pistol; Rope; Wrench; Kitchen; Ballroom; Conservatory; Dining Room;
    Billiard Room|pool room|billiards; Library; Lounge; Hall; Study`),
  L("'50s", 'Pop Culture', 'Name Dr. Seuss books', null, `
    The Cat in the Hat; The Cat in the Hat Comes Back; Green Eggs and Ham; How the Grinch Stole Christmas!|the grinch|grinch;
    Horton Hears a Who!|horton; Horton Hatches the Egg; One Fish Two Fish Red Fish Blue Fish|one fish two fish; Hop on Pop; Fox in Socks; The Lorax;
    Oh, the Places You'll Go!; Yertle the Turtle; If I Ran the Zoo; If I Ran the Circus; And to Think That I Saw It on Mulberry Street|mulberry street;
    There's a Wocket in My Pocket!|wocket in my pocket; Mr. Brown Can Moo! Can You?|mr brown can moo; Dr. Seuss's ABC|abc; The Sneetches;
    Thidwick the Big-Hearted Moose|thidwick; Bartholomew and the Oobleck|oobleck; McElligot's Pool; The Butter Battle Book; I Can Read with My Eyes Shut!;
    Marvin K. Mooney Will You Please Go Now!|marvin k mooney; Oh, the Thinks You Can Think!; The Foot Book; Ten Apples Up on Top!`),
  L("'50s", 'Pop Culture', 'Name the properties, railroads and utilities on a classic Monopoly board', null, `
    Mediterranean Avenue|mediterranean; Baltic Avenue|baltic; Oriental Avenue|oriental; Vermont Avenue|vermont; Connecticut Avenue|connecticut;
    St. Charles Place|st charles; States Avenue|states; Virginia Avenue|virginia; St. James Place|st james; Tennessee Avenue|tennessee; New York Avenue|new york;
    Kentucky Avenue|kentucky; Indiana Avenue|indiana; Illinois Avenue|illinois; Atlantic Avenue|atlantic; Ventnor Avenue|ventnor; Marvin Gardens;
    Pacific Avenue|pacific; North Carolina Avenue|north carolina; Pennsylvania Avenue|pennsylvania; Park Place; Boardwalk; Reading Railroad|reading;
    Pennsylvania Railroad; B&O Railroad|b o railroad|b&o; Short Line|short line railroad; Electric Company; Water Works`),

  // ─── '60s ───────────────────────────────────────────────────────────────────
  L("'60s", 'Music', "Name the Beatles' 20 songs that hit No. 1 in America", null, `
    I Want to Hold Your Hand; She Loves You; Can't Buy Me Love; Love Me Do; A Hard Day's Night; I Feel Fine; Eight Days a Week; Ticket to Ride; Help!;
    Yesterday; We Can Work It Out; Paperback Writer; Penny Lane; All You Need Is Love; Hello, Goodbye; Hey Jude; Get Back; Come Together|something;
    Let It Be; The Long and Winding Road|long winding road`),
  L("'60s", 'TV', "Name characters from 'The Addams Family'", 60, `
    Gomez; Morticia; Wednesday; Pugsley; Uncle Fester|fester; Lurch; Grandmama|grandma|granny; Thing|the hand; Cousin Itt|it|itt|cousin it`),
  L("'60s", 'TV', "Name the members of Mystery Inc. from 'Scooby-Doo'", 45, `
    Scooby-Doo|scooby; Shaggy|shaggy rogers; Fred|fred jones; Daphne|daphne blake; Velma|velma dinkley`),
  L("'60s", 'TV', 'Name Batman villains', null, `
    The Joker; The Penguin; The Riddler; Catwoman; Mr. Freeze; Two-Face; Poison Ivy; Harley Quinn; Bane; Scarecrow; Ra's al Ghul|ras al gul;
    Killer Croc; Mad Hatter; Clayface; Egghead; King Tut; Man-Bat; Deadshot; Black Mask; Hugo Strange; Carmine Falcone|falcone; Firefly; Red Hood;
    Talia al Ghul|talia; Hush; Bookworm; Deathstroke; Ventriloquist|scarface`),
  L("'60s", 'TV', "Name 'Peanuts' characters", null, `
    Charlie Brown; Snoopy; Woodstock; Linus; Lucy; Sally; Schroeder; Peppermint Patty; Marcie; Pig-Pen; Franklin; Rerun; Violet; Patty; Shermy;
    Spike; Frieda; Little Red-Haired Girl|red haired girl; The Teacher|teacher|mrs othmar`),
  L("'60s", 'TV', "Name Santa's nine reindeer", 45, `Dasher; Dancer; Prancer; Vixen; Comet; Cupid; Donner|donder; Blitzen; Rudolph|rudolf`),
  L("'60s", 'Movies', "Name the James Bond movies, from 'Dr. No' to 'No Time to Die'", 100, `
    Dr. No|doctor no; From Russia with Love; Goldfinger; Thunderball; You Only Live Twice; On Her Majesty's Secret Service; Diamonds Are Forever;
    Live and Let Die; The Man with the Golden Gun; The Spy Who Loved Me; Moonraker; For Your Eyes Only; Octopussy; A View to a Kill; The Living Daylights;
    Licence to Kill|license to kill; GoldenEye; Tomorrow Never Dies; The World Is Not Enough; Die Another Day; Casino Royale; Quantum of Solace; Skyfall;
    Spectre; No Time to Die`),
  L("'60s", 'Movies', "Name the seven von Trapp children from 'The Sound of Music'", 60, `Liesl|liesel; Friedrich|frederick; Louisa; Kurt; Brigitta; Marta|martha; Gretl|gretel`),
  L("'60s", 'Movies', "Name characters from 'Winnie the Pooh'", 60, `
    Winnie the Pooh|pooh|pooh bear|winnie; Piglet; Tigger; Eeyore; Rabbit; Owl; Kanga; Roo; Christopher Robin; Gopher; Heffalump|lumpy; Woozle`),
  L("'60s", 'News', 'The Space Race is on! Name the 8 planets and 5 dwarf planets', 60, `
    Mercury; Venus; Earth; Mars; Jupiter; Saturn; Uranus; Neptune; Pluto; Ceres; Eris; Haumea; Makemake`),
  L("'60s", 'Sports', 'Name the nine fielding positions in baseball', 45, `
    Pitcher; Catcher; First Base|1st base|first baseman; Second Base|2nd base|second baseman; Third Base|3rd base|third baseman; Shortstop;
    Left Field|left fielder; Center Field|center fielder; Right Field|right fielder`),
  L("'60s", 'Pop Culture', 'Name the eight colors in a classic 8-pack of Crayola crayons', 45, `Red; Orange; Yellow; Green; Blue; Violet|purple; Brown; Black`),

  // ─── '70s ───────────────────────────────────────────────────────────────────
  L("'70s", 'Music', "Name the songs on Fleetwood Mac's 'Rumours' album", null, `
    Second Hand News; Dreams; Never Going Back Again; Don't Stop|dont stop thinking about tomorrow; Go Your Own Way; Songbird; The Chain;
    You Make Loving Fun; I Don't Want to Know; Oh Daddy; Gold Dust Woman`),
  L("'70s", 'Music', 'Name songs by Queen', null, `
    Bohemian Rhapsody; We Will Rock You; We Are the Champions; Another One Bites the Dust; Don't Stop Me Now; Somebody to Love;
    Crazy Little Thing Called Love; Killer Queen; Under Pressure; Radio Ga Ga; I Want to Break Free; Fat Bottomed Girls; Bicycle Race|bicycle;
    You're My Best Friend; A Kind of Magic; Who Wants to Live Forever; The Show Must Go On; I Want It All; Tie Your Mother Down; Hammer to Fall;
    One Vision; Now I'm Here; Save Me; Flash|flash gordon; Love of My Life; Keep Yourself Alive`),
  L("'70s", 'Music', 'Name the nine Jackson brothers and sisters', 60, `
    Rebbie|reebie; Jackie; Tito; Jermaine; La Toya; Marlon; Michael; Randy; Janet`),
  L("'70s", 'TV', 'Name Muppets', null, `
    Kermit|kermit the frog; Miss Piggy|piggy; Fozzie Bear|fozzie; Gonzo; Animal; Scooter; Rowlf|ralph; Statler; Waldorf; Swedish Chef; Beaker;
    Dr. Bunsen Honeydew|bunsen|honeydew; Rizzo the Rat|rizzo; Sam Eagle|sam the eagle; Pepe the King Prawn|pepe; Camilla|camilla the chicken;
    Dr. Teeth; Floyd Pepper|floyd; Janice; Zoot; Sweetums; Crazy Harry; Walter; Robin; Lew Zealand`),
  L("'70s", 'TV', "Name 'Sesame Street' characters", null, `
    Big Bird; Elmo; Cookie Monster; Oscar the Grouch|oscar; Bert; Ernie; Grover; Count von Count|the count; Abby Cadabby|abby; Rosita; Zoe;
    Mr. Snuffleupagus|snuffy|snuffleupagus; Telly|telly monster; Julia; Prairie Dawn; Guy Smiley; Kermit; Baby Bear; Slimey|slimey the worm;
    Mr. Noodle; Herry Monster|herry; Two-Headed Monster; Mr. Hooper; Yip Yips|martians|the aliens`),
  L("'70s", 'TV', "Name characters from 'M*A*S*H'", null, `
    Hawkeye|hawkeye pierce; Trapper John|trapper; B.J. Hunnicutt|bj|hunnicutt; Radar|radar oreilly; Klinger; Hot Lips Houlihan|hot lips|margaret|houlihan;
    Frank Burns|burns|frank; Colonel Potter|potter; Colonel Blake|henry blake|blake; Father Mulcahy|mulcahy; Charles Winchester|winchester|charles`),
  L("'70s", 'TV', "Name characters from 'Happy Days'", 60, `
    Richie Cunningham|richie; The Fonz|fonzie; Potsie; Ralph Malph|ralph; Joanie; Howard Cunningham|howard|mr c|mr cunningham;
    Marion Cunningham|marion|mrs c|mrs cunningham; Chachi; Al|arnold; Chuck; Pinky Tuscadero|pinky; Laverne; Shirley; Mork`),
  L("'70s", 'Movies', "Name songs from the movie 'Grease'", null, `
    Summer Nights; You're the One That I Want; Greased Lightnin'|greased lightning; Hopelessly Devoted to You|hopelessly devoted;
    Look at Me, I'm Sandra Dee|sandra dee; Beauty School Dropout; We Go Together; There Are Worse Things I Could Do|worse things i could do;
    Born to Hand Jive|hand jive; Grease|grease is the word; Sandy; Blue Moon; Hound Dog; Those Magic Changes;
    Rock 'n' Roll Is Here to Stay; Tears on My Pillow; Rock 'n' Roll Party Queen`),
  L("'70s", 'Movies', "Name the five kids who found golden tickets in 'Willy Wonka'", 45, `
    Charlie Bucket|charlie; Augustus Gloop|augustus; Veruca Salt|veruca; Violet Beauregarde|violet; Mike Teavee|mike|mike tv`),
  L("'70s", 'News', 'The first Earth Day was in 1970. Name the 7 continents and 5 oceans', 60, `
    North America; South America; Europe; Asia; Africa; Australia|oceania; Antarctica; Atlantic Ocean|atlantic; Pacific Ocean|pacific; Indian Ocean|indian;
    Arctic Ocean|arctic; Southern Ocean|southern|antarctic ocean`),
  L("'70s", 'Sports', "Name golf's majors and tennis's Grand Slam tournaments", 60, `
    The Masters; U.S. Open; British Open|the open|open championship; PGA Championship|pga; Wimbledon; French Open|roland garros; Australian Open`),
  L("'70s", 'Pop Culture', 'Name the 12 zodiac signs', 60, `
    Aries; Taurus; Gemini; Cancer; Leo; Virgo; Libra; Scorpio; Sagittarius; Capricorn; Aquarius; Pisces`),
  L("'70s", 'Pop Culture', "Name characters from McDonald's 'McDonaldland' commercials", 60, `
    Ronald McDonald|ronald; Grimace; Hamburglar; Mayor McCheese; Birdie|birdie the early bird; Officer Big Mac|big mac;
    Fry Kids|fry guys|fry goblins|fry girls; Captain Crook; The Professor; McNugget Buddies|mcnuggets|chicken mcnuggets`),

  // ─── '80s ───────────────────────────────────────────────────────────────────
  L("'80s", 'Music', 'Name Madonna songs', null, `
    Like a Virgin; Material Girl; Vogue; Like a Prayer; Holiday; Borderline; Lucky Star; Papa Don't Preach; La Isla Bonita; Express Yourself;
    Into the Groove; Live to Tell; Open Your Heart; Crazy for You; Cherish; Ray of Light; Music; Hung Up; Take a Bow; Secret; Frozen; 4 Minutes|four minutes;
    Don't Tell Me; Who's That Girl; Dress You Up; True Blue; Die Another Day; Beautiful Stranger; This Used to Be My Playground; American Pie`),
  L("'80s", 'TV', "Name characters from 'Full House'", null, `
    Danny Tanner|danny; Uncle Jesse|jesse; Joey Gladstone|joey|uncle joey; D.J.|dj tanner|donna jo; Stephanie|steph; Michelle; Aunt Becky|becky|rebecca;
    Kimmy Gibbler|kimmy; Nicky; Alex; Steve; Comet|the dog`),
  L("'80s", 'TV', "Name characters from 'Cheers'", 75, `
    Sam Malone|sam; Diane Chambers|diane; Norm Peterson|norm; Cliff Clavin|cliff; Carla Tortelli|carla; Coach; Woody Boyd|woody; Frasier Crane|frasier;
    Rebecca Howe|rebecca; Lilith`),
  L("'80s", 'TV', "Name characters from 'The Smurfs'", null, `
    Papa Smurf|papa; Smurfette; Brainy|brainy smurf; Hefty|hefty smurf; Handy|handy smurf; Jokey|jokey smurf; Grouchy|grouchy smurf;
    Clumsy|clumsy smurf; Vanity|vanity smurf; Greedy|greedy smurf|baker smurf; Lazy|lazy smurf|sleepy smurf; Harmony|harmony smurf; Baby Smurf; Grandpa Smurf|grandpa;
    Sassette; Dreamy|dreamy smurf; Farmer|farmer smurf; Tailor|tailor smurf; Painter|painter smurf; Poet|poet smurf; Scaredy|scaredy smurf; Gargamel; Azrael`),
  L("'80s", 'TV', "Name characters from 'Teenage Mutant Ninja Turtles'", 60, `
    Leonardo|leo; Donatello|donnie; Michelangelo|mikey; Raphael|raph; Splinter|master splinter; Shredder; April O'Neil|april; Casey Jones; Bebop;
    Rocksteady; Krang; Foot Clan|foot soldiers; Baxter Stockman`),
  L("'80s", 'Movies', "Name characters from 'The Goonies'", 75, `
    Mikey|mikey walsh; Brand|brandon; Mouth; Data; Chunk; Andy; Stef; Sloth; Mama Fratelli|ma fratelli; Jake Fratelli|jake; Francis Fratelli|francis;
    One-Eyed Willy|willy; Troy; Rosalita`),
  L("'80s", 'Movies', 'Name the five Indiana Jones movies', 45, `
    Raiders of the Lost Ark|raiders|lost ark; Temple of Doom; The Last Crusade; Kingdom of the Crystal Skull|crystal skull; Dial of Destiny`),
  L("'80s", 'Movies', "Name characters from 'Ghostbusters'", 75, `
    Peter Venkman|venkman|peter; Ray Stantz|ray|stantz; Egon Spengler|egon|spengler; Winston Zeddemore|winston; Janine|janine melnitz; Dana Barrett|dana;
    Louis Tully|louis; Slimer; Stay Puft Marshmallow Man|stay puft|marshmallow man; Gozer; Zuul; Vinz Clortho|keymaster; Walter Peck|peck`),
  L("'80s", 'Movies', "Name characters from 'The Princess Bride'", 75, `
    Westley|wesley|dread pirate roberts|the man in black|farm boy; Buttercup|princess buttercup; Inigo Montoya|inigo; Fezzik|the giant;
    Vizzini; Prince Humperdinck|humperdinck; Count Rugen|six fingered man|rugen; Miracle Max; Valerie; The Albino; The Grandfather|grandpa; The Grandson|the boy|the kid;
    Impressive Clergyman|priest|the bishop; Rodents of Unusual Size|rous`),
  L("'80s", 'News', 'Mount St. Helens erupted in 1980. Name mountains in the Cascades', 75, `
    Mount Hood|hood|mt hood; Mount St. Helens|st helens|mt st helens; Mount Rainier|rainier|mt rainier; Mount Adams|adams|mt adams; Mount Baker|baker|mt baker;
    Mount Jefferson|jefferson|mt jefferson; Three Sisters|north sister|south sister|middle sister; Mount Bachelor|bachelor|mt bachelor; Mount Shasta|shasta|mt shasta;
    Lassen Peak|lassen|mt lassen; Mount Mazama|crater lake|mt mazama; Mount McLoughlin|mcloughlin|mt mcloughlin; Glacier Peak; Three Fingered Jack;
    Mount Washington|mt washington; Mount Thielsen|thielsen|mt thielsen; Broken Top; Mount Stuart|mt stuart`),
  L("'80s", 'Sports', "Name pro wrestling stars of the '80s and '90s", null, `
    Hulk Hogan|hogan; Macho Man Randy Savage|macho man|randy savage; Andre the Giant|andre; Ultimate Warrior; The Undertaker; Rowdy Roddy Piper|roddy piper|piper;
    Ric Flair; Jake 'The Snake' Roberts|jake the snake; Bret Hart|bret the hitman hart|hitman; Shawn Michaels|heartbreak kid; Stone Cold Steve Austin|stone cold|steve austin;
    The Rock|dwayne johnson; Mankind|mick foley|cactus jack; Iron Sheik; Junkyard Dog; Sgt. Slaughter|sergeant slaughter; Ted DiBiase|million dollar man; British Bulldog|british bulldogs;
    Razor Ramon|scott hall; Diesel|kevin nash; Yokozuna; Sting; Triple H|hhh; Kane; King Kong Bundy; Ricky 'The Dragon' Steamboat|ricky steamboat; Mr. Perfect|curt hennig;
    Honky Tonk Man; Big Boss Man; Hacksaw Jim Duggan|hacksaw|jim duggan; Goldberg; The Bushwhackers; Dusty Rhodes; Owen Hart; Lex Luger`),
  L("'80s", 'Pop Culture', "Name toys kids loved in the '80s", null, `
    Cabbage Patch Kids|cabbage patch dolls; Transformers; He-Man|masters of the universe; My Little Pony; Care Bears; Rubik's Cube; Teddy Ruxpin; G.I. Joe;
    Nintendo|nes; Atari; Speak & Spell; Lite-Brite; Simon; Strawberry Shortcake; Glo Worm; Pound Puppies; Micro Machines; Garbage Pail Kids; Ninja Turtles|tmnt;
    Star Wars Figures|star wars; Hot Wheels; LEGO; Play-Doh; Etch A Sketch; Slinky; Popples; Barbie; Rainbow Brite; Game Boy; Koosh Ball; Pogo Ball; ThunderCats;
    Easy-Bake Oven; Fisher-Price; Matchbox Cars|matchbox`),
  L("'80s", 'Pop Culture', 'Name characters from the Super Mario games', null, `
    Mario; Luigi; Princess Peach|peach; Toad; Bowser|king koopa; Yoshi; Princess Daisy|daisy; Rosalina; Wario; Waluigi; Donkey Kong; Diddy Kong; Goomba;
    Koopa Troopa|koopa; Boo; King Boo; Birdo; Toadette; Bowser Jr.|bowser junior; Shy Guy; Lakitu; Dry Bones; Bullet Bill; Piranha Plant; Chain Chomp;
    Hammer Bro|hammer brothers; Kamek|magikoopa; Luma; Bob-omb; Captain Toad; Wiggler; Pauline`),
  L("'80s", 'Pop Culture', 'Saturday morning! Name breakfast cereals', null, `
    Cheerios; Honey Nut Cheerios; Lucky Charms; Froot Loops|fruit loops; Frosted Flakes; Cinnamon Toast Crunch; Cap'n Crunch|captain crunch; Trix; Cocoa Puffs;
    Cocoa Pebbles; Fruity Pebbles; Rice Krispies; Corn Flakes; Raisin Bran; Apple Jacks; Corn Pops|sugar pops; Honeycomb; Golden Grahams; Life; Kix; Wheaties; Chex;
    Special K; Frosted Mini-Wheats|mini wheats; Count Chocula; Franken Berry; Boo Berry; Honey Smacks|sugar smacks; Honey Bunches of Oats; Cookie Crisp;
    Reese's Puffs; Grape-Nuts; Total; Cracklin' Oat Bran; Golden Crisp; Alpha-Bits; Waffle Crisp; Oreo O's; Shredded Wheat; Krave`),

  // ─── '90s ───────────────────────────────────────────────────────────────────
  L("'90s", 'Music', 'Name the members of *NSYNC, Backstreet Boys and New Kids on the Block', null, `
    Justin Timberlake|justin; JC Chasez|jc; Joey Fatone|joey; Lance Bass|lance; Chris Kirkpatrick|chris; Nick Carter|nick; Brian Littrell|brian; AJ McLean|aj;
    Howie Dorough|howie|howie d; Kevin Richardson|kevin; Jordan Knight|jordan; Jonathan Knight|jonathan|jon; Joey McIntyre|joe mcintyre; Donnie Wahlberg|donnie; Danny Wood|danny`),
  L("'90s", 'Music', 'Name the five Spice Girls', 45, `
    Scary Spice|mel b|scary|melanie brown; Sporty Spice|mel c|sporty|melanie chisholm; Baby Spice|emma|baby|emma bunton; Ginger Spice|geri|ginger|geri halliwell;
    Posh Spice|victoria|posh|victoria beckham`),
  L("'90s", 'TV', "Name characters from 'The Simpsons'", null, `
    Homer; Marge; Bart; Lisa; Maggie; Grampa Simpson|grandpa|abe simpson|grampa; Ned Flanders|flanders|ned; Mr. Burns|burns; Smithers; Moe; Barney; Apu; Krusty the Clown|krusty;
    Milhouse; Nelson; Ralph Wiggum|ralph; Chief Wiggum|wiggum; Principal Skinner|skinner; Mrs. Krabappel|krabappel|edna; Sideshow Bob; Lenny; Carl; Patty; Selma;
    Itchy; Scratchy; Santa's Little Helper; Snowball; Groundskeeper Willie|willie; Otto; Reverend Lovejoy; Comic Book Guy; Mayor Quimby; Troy McClure; Dr. Hibbert;
    Professor Frink; Fat Tony; Cletus; Kang; Kodos`),
  L("'90s", 'TV', "Name characters from 'SpongeBob SquarePants'", null, `
    SpongeBob|spongebob squarepants; Patrick|patrick star; Squidward|squidward tentacles; Mr. Krabs|eugene krabs; Sandy Cheeks|sandy; Plankton; Gary|gary the snail; Pearl;
    Mrs. Puff; Karen; Mermaid Man; Barnacle Boy; The Flying Dutchman; Larry the Lobster|larry; Bubble Bass; Squilliam Fancyson|squilliam;
    Patchy the Pirate|patchy; Potty the Parrot|potty; Perch Perkins; Old Man Jenkins; King Neptune|neptune; Man Ray; The Dirty Bubble; Bubble Buddy; DoodleBob`),
  L("'90s", 'TV', "Name characters from 'Rugrats'", null, `
    Tommy Pickles|tommy; Chuckie Finster|chuckie; Phil; Lil; Angelica; Susie Carmichael|susie; Dil; Kimi; Spike; Reptar; Stu; Didi; Grandpa Lou|grandpa;
    Grandpa Boris|boris; Grandma Minka|minka; Chas; Drew; Charlotte; Betty; Howard; Cynthia; Fluffy; Kira`),
  L("'90s", 'TV', "Name characters from 'Saved by the Bell'", 60, `
    Zack Morris|zack; A.C. Slater|slater; Screech|screech powers; Kelly Kapowski|kelly; Jessie Spano|jessie; Lisa Turtle|lisa; Mr. Belding|belding;
    Max; Tori`),
  L("'90s", 'TV', "Name characters from 'Seinfeld'", 75, `
    Jerry|jerry seinfeld; George|george costanza; Elaine|elaine benes; Kramer|cosmo kramer; Newman; Frank Costanza|frank; Estelle Costanza|estelle; Morty Seinfeld|morty;
    Helen Seinfeld|helen; Uncle Leo; J. Peterman|peterman; David Puddy|puddy; Soup Nazi|soup man; Susan|susan ross; Tim Whatley|whatley; Jackie Chiles;
    Mr. Pitt; Kenny Bania|bania; George Steinbrenner|steinbrenner; Babu|babu bhatt`),
  L("'90s", 'Movies', "Name the 10 'Disney Renaissance' animated movies (1989 to 1999)", 75, `
    The Little Mermaid; The Rescuers Down Under|rescuers; Beauty and the Beast; Aladdin; The Lion King; Pocahontas; The Hunchback of Notre Dame|hunchback; Hercules; Mulan; Tarzan`),
  L("'90s", 'Movies', "Name characters from the 'Toy Story' movies", null, `
    Woody; Buzz Lightyear|buzz; Rex; Hamm; Slinky Dog|slinky; Mr. Potato Head|potato head; Mrs. Potato Head; Bo Peep|little bo peep; Jessie; Bullseye; Stinky Pete|the prospector;
    Emperor Zurg|zurg; Lotso; Forky; Andy; Sid; Bonnie; Duke Caboom; Gabby Gabby; Ducky; Bunny; RC; Wheezy; The Aliens|little green men; Lenny; Sarge|army men;
    Ken; Barbie; Al; Mr. Pricklepants; Molly; Buttercup; Trixie`),
  L("'90s", 'Movies', 'Name Tom Hanks movies', 100, `
    Forrest Gump; Big; Cast Away; Saving Private Ryan; Toy Story; Apollo 13; The Green Mile; Splash; Sleepless in Seattle; You've Got Mail; A League of Their Own; Philadelphia;
    Catch Me If You Can; The Terminal; The Da Vinci Code; Captain Phillips; Sully; Bridge of Spies; The Polar Express; Turner & Hooch; The 'Burbs; Bachelor Party;
    The Money Pit; Joe Versus the Volcano; Saving Mr. Banks; A Beautiful Day in the Neighborhood; Elvis; A Man Called Otto; The Post; Road to Perdition;
    That Thing You Do!; Charlie Wilson's War; Angels & Demons; Greyhound; Finch; News of the World; Dragnet; Cloud Atlas; The Ladykillers; Larry Crowne`),
  L("'90s", 'Movies', 'Name Jim Carrey movies', null, `
    Ace Ventura: Pet Detective|ace ventura|pet detective; Ace Ventura: When Nature Calls|when nature calls|ace ventura 2; The Mask; Dumb and Dumber; Dumb and Dumber To|dumb and dumber 2;
    Liar Liar; The Truman Show; The Cable Guy; Batman Forever; How the Grinch Stole Christmas|the grinch|grinch; Bruce Almighty; Eternal Sunshine of the Spotless Mind|eternal sunshine;
    A Series of Unfortunate Events|lemony snicket; Yes Man; Fun with Dick and Jane; Horton Hears a Who!; A Christmas Carol; Mr. Popper's Penguins;
    Me, Myself & Irene; Man on the Moon; Sonic the Hedgehog|sonic; Sonic the Hedgehog 2|sonic 2; Sonic the Hedgehog 3|sonic 3; The Majestic; The Number 23; Kick-Ass 2`),
  L("'90s", 'News', 'The Soviet Union broke up in 1991. Name the 15 countries it became', null, `
    Russia; Ukraine; Belarus; Estonia; Latvia; Lithuania; Moldova; Georgia; Armenia; Azerbaijan; Kazakhstan; Uzbekistan; Turkmenistan; Kyrgyzstan; Tajikistan`),
  L("'90s", 'Sports', "Name the 12 players on the 1992 basketball 'Dream Team'", 75, `
    Michael Jordan|jordan; Magic Johnson|magic; Larry Bird|bird; Charles Barkley|barkley; Scottie Pippen|pippen; Karl Malone|malone; John Stockton|stockton; Patrick Ewing|ewing;
    David Robinson|robinson; Clyde Drexler|drexler; Chris Mullin|mullin; Christian Laettner|laettner`),
  L("'90s", 'Sports', 'Rip City! Name anyone who has played for the Portland Trail Blazers', null, `
    Clyde Drexler|drexler; Bill Walton|walton; Damian Lillard|lillard|dame; CJ McCollum|mccollum; Brandon Roy|roy; LaMarcus Aldridge|aldridge; Greg Oden|oden;
    Rasheed Wallace|rasheed|wallace|sheed; Terry Porter|porter; Jerome Kersey|kersey; Buck Williams; Kevin Duckworth|duckworth; Clifford Robinson|cliff robinson;
    Arvydas Sabonis|sabonis; Damon Stoudamire|stoudamire; Bonzi Wells|bonzi; Scottie Pippen|pippen; Drazen Petrovic|petrovic; Maurice Lucas|lucas; Geoff Petrie|petrie;
    Sidney Wicks|wicks; Jusuf Nurkic|nurkic; Nicolas Batum|batum; Zach Randolph|randolph|z bo; Steve Smith; Carmelo Anthony|carmelo|melo; Wesley Matthews|matthews;
    Anfernee Simons|simons|ant; Jerami Grant|grant; Scoot Henderson|scoot|henderson; Shaedon Sharpe|sharpe; Deni Avdija|avdija|deni; Donovan Clingan|clingan; Martell Webster;
    Travis Outlaw|outlaw; Jim Paxson|paxson; Mychal Thompson; Isaiah Rider|jr rider|rider; Danny Ainge|ainge; Brian Grant`),
  L("'90s", 'Pop Culture', 'Name the 18 Pokémon types', 75, `
    Normal; Fire; Water; Grass; Electric|lightning; Ice; Fighting; Poison; Ground; Flying; Psychic; Bug; Rock; Ghost; Dragon; Dark; Steel|metal; Fairy`),
  L("'90s", 'Pop Culture', 'Name candy bars', null, `
    Snickers; Milky Way; Twix; Kit Kat; Butterfinger; Baby Ruth; Hershey's|hershey bar; 3 Musketeers|three musketeers; Mounds; Almond Joy; Crunch|nestle crunch; Mr. Goodbar; Krackel;
    PayDay; 100 Grand; Heath|heath bar; Skor; Reese's|reeses fast break|nutrageous; York Peppermint Pattie|york; Whatchamacallit; 5th Avenue; Charleston Chew; Zero;
    Clark Bar; Oh Henry!; Take 5; Toblerone; Symphony; Mars; Dove; Cadbury; Zagnut; Big Hunk; Milka; Cookies 'n' Creme`),
  L("'90s", 'Pop Culture', 'Name pizza toppings', 60, `
    Pepperoni; Sausage; Mushrooms; Onions|red onion; Green Peppers|peppers|bell peppers; Black Olives|olives; Pineapple; Ham|canadian bacon; Bacon; Extra Cheese|cheese|mozzarella; Chicken;
    Jalapeños; Tomatoes; Spinach; Garlic; Basil; Anchovies; Beef|ground beef|hamburger; Salami; Artichokes|artichoke hearts; Feta; Banana Peppers|pepperoncini; Meatballs; Ricotta; Parmesan; Arugula; Prosciutto`),

  // ─── 2000s ──────────────────────────────────────────────────────────────────
  L('2000s', 'Music', 'Name Britney Spears songs', null, `
    ...Baby One More Time|hit me baby one more time; Oops!... I Did It Again; Toxic; Womanizer; Circus; Gimme More; Piece of Me; Stronger; Lucky; Sometimes;
    (You Drive Me) Crazy|crazy|you drive me crazy; I'm a Slave 4 U|slave for you; Everytime; Me Against the Music; Till the World Ends; Hold It Against Me; I Wanna Go;
    3|three; Scream & Shout; Overprotected; I'm Not a Girl, Not Yet a Woman|not a girl not yet a woman|not a girl; My Prerogative; Radar; I Love Rock 'n' Roll; Boys;
    From the Bottom of My Broken Heart; Hold Me Closer`),
  L('2000s', 'TV', "Name the 'American Idol' winners from seasons 1 to 9 (2002 to 2010)", 60, `
    Kelly Clarkson|kelly; Ruben Studdard|ruben; Fantasia Barrino|fantasia; Carrie Underwood|carrie; Taylor Hicks|taylor; Jordin Sparks|jordin; David Cook; Kris Allen|kris; Lee DeWyze|lee`),
  L('2000s', 'Movies', "Name the eight 'Harry Potter' movies", 75, `
    The Sorcerer's Stone|philosophers stone|harry potter and the sorcerers stone; The Chamber of Secrets|harry potter and the chamber of secrets;
    The Prisoner of Azkaban|harry potter and the prisoner of azkaban; The Goblet of Fire|harry potter and the goblet of fire;
    The Order of the Phoenix|harry potter and the order of the phoenix; The Half-Blood Prince|harry potter and the half blood prince;
    The Deathly Hallows Part 1|deathly hallows|deathly hallows 1|harry potter and the deathly hallows; The Deathly Hallows Part 2|deathly hallows 2`),
  L('2000s', 'Movies', "Name characters from the 'Shrek' movies", 75, `
    Shrek; Donkey; Princess Fiona|fiona; Puss in Boots|puss; Lord Farquaad|farquaad; Gingerbread Man|gingy; Pinocchio; Dragon; Fairy Godmother; Prince Charming|charming;
    King Harold|the king|harold; Queen Lillian|the queen|lillian; Big Bad Wolf|wolf; Three Little Pigs|the pigs; Three Blind Mice|blind mice; Magic Mirror|mirror; Dronkeys|donkey babies;
    Arthur|artie; Captain Hook; Rumpelstiltskin|rumplestiltskin; Doris; Merlin; Monsieur Hood|robin hood; Snow White; Cinderella; Sleeping Beauty; Rapunzel; Shrek's Babies|the babies|ogre babies|triplets`),
  L('2000s', 'Movies', "Name the nine members of the Fellowship in 'The Lord of the Rings'", 60, `
    Frodo|frodo baggins; Sam|samwise|samwise gamgee; Merry; Pippin; Aragorn|strider; Gandalf; Legolas; Gimli; Boromir`),
  L('2000s', 'Movies', 'Name Christmas movies', null, `
    Elf; Home Alone; Home Alone 2|home alone 2 lost in new york; A Christmas Story; It's a Wonderful Life; Christmas Vacation|national lampoons christmas vacation; The Santa Clause; The Santa Clause 2;
    The Polar Express; How the Grinch Stole Christmas|the grinch|grinch; Miracle on 34th Street; White Christmas; Die Hard; The Nightmare Before Christmas; Love Actually; Scrooged;
    A Christmas Carol; The Muppet Christmas Carol|muppets christmas carol; Rudolph the Red-Nosed Reindeer|rudolph; Frosty the Snowman|frosty; A Charlie Brown Christmas|charlie brown christmas;
    Jingle All the Way; The Holiday; Four Christmases; Fred Claus; Bad Santa; Krampus; Gremlins; Klaus; The Christmas Chronicles; Violent Night; Christmas with the Kranks; Deck the Halls;
    Jack Frost; Arthur Christmas; Red One; Santa Claus Is Comin' to Town|santa claus is coming to town; The Family Stone; Holiday Inn; Spirited`),
  L('2000s', 'News', "Name the 'New Seven Wonders of the World' picked in 2007", 60, `
    Great Wall of China|great wall; Petra; Christ the Redeemer|christ statue; Machu Picchu; Chichen Itza; The Colosseum|roman colosseum|coliseum; Taj Mahal`),
  L('2000s', 'Sports', 'Name all 30 NBA teams (team names are fine)', 100, `
    Atlanta Hawks|hawks|atlanta; Boston Celtics|celtics|boston; Brooklyn Nets|nets|brooklyn; Charlotte Hornets|hornets|charlotte; Chicago Bulls|bulls|chicago; Cleveland Cavaliers|cavaliers|cavs|cleveland;
    Dallas Mavericks|mavericks|mavs|dallas; Denver Nuggets|nuggets|denver; Detroit Pistons|pistons|detroit; Golden State Warriors|warriors|golden state; Houston Rockets|rockets|houston;
    Indiana Pacers|pacers|indiana; LA Clippers|clippers|los angeles clippers; Los Angeles Lakers|lakers|la lakers; Memphis Grizzlies|grizzlies|memphis; Miami Heat|heat|miami;
    Milwaukee Bucks|bucks|milwaukee; Minnesota Timberwolves|timberwolves|wolves|minnesota; New Orleans Pelicans|pelicans|new orleans; New York Knicks|knicks|new york;
    Oklahoma City Thunder|thunder|okc|okc thunder|oklahoma city; Orlando Magic|magic|orlando; Philadelphia 76ers|76ers|sixers|philadelphia; Phoenix Suns|suns|phoenix;
    Portland Trail Blazers|trail blazers|blazers|portland|portland blazers; Sacramento Kings|kings|sacramento; San Antonio Spurs|spurs|san antonio; Toronto Raptors|raptors|toronto; Utah Jazz|jazz|utah;
    Washington Wizards|wizards|washington`),
  L('2000s', 'Sports', 'Name all 30 Major League Baseball teams (team names are fine)', 100, `
    Arizona Diamondbacks|diamondbacks|dbacks|arizona; Atlanta Braves|braves|atlanta; Baltimore Orioles|orioles|baltimore; Boston Red Sox|red sox|boston; Chicago Cubs|cubs; Chicago White Sox|white sox;
    Cincinnati Reds|reds|cincinnati; Cleveland Guardians|guardians|cleveland|indians|cleveland indians; Colorado Rockies|rockies|colorado; Detroit Tigers|tigers|detroit; Houston Astros|astros|houston;
    Kansas City Royals|royals|kansas city; Los Angeles Angels|angels|anaheim angels; Los Angeles Dodgers|dodgers|la dodgers; Miami Marlins|marlins|miami|florida marlins; Milwaukee Brewers|brewers|milwaukee;
    Minnesota Twins|twins|minnesota; New York Mets|mets; New York Yankees|yankees; Athletics|as|oakland|oakland as|oakland athletics; Philadelphia Phillies|phillies|philadelphia; Pittsburgh Pirates|pirates|pittsburgh;
    San Diego Padres|padres|san diego; San Francisco Giants|giants|san francisco; Seattle Mariners|mariners|seattle; St. Louis Cardinals|cardinals|st louis; Tampa Bay Rays|rays|tampa bay|devil rays;
    Texas Rangers|rangers|texas; Toronto Blue Jays|blue jays|toronto; Washington Nationals|nationals|nats|washington`),
  L('2000s', 'Pop Culture', 'Name the 13 official Disney Princesses', 60, `
    Snow White; Cinderella; Aurora|sleeping beauty; Ariel|little mermaid; Belle; Jasmine; Pocahontas; Mulan; Tiana; Rapunzel; Merida; Moana; Raya`),
  L('2000s', 'Pop Culture', 'Name social media sites and apps, past or present', 60, `
    Facebook; Instagram; MySpace; Twitter|x; Snapchat; TikTok; YouTube; Reddit; Pinterest; LinkedIn; Tumblr; Vine; Threads; Bluesky; Discord; WhatsApp; Friendster; BeReal; Twitch;
    Truth Social; Google+|google plus; Quora; Nextdoor; Clubhouse; Mastodon; Telegram; Periscope; WeChat; Messenger|facebook messenger; Skype; Musical.ly|musically; LiveJournal; Flickr`),

  // ─── 2010s ──────────────────────────────────────────────────────────────────
  L('2010s', 'Music', 'Name Bruno Mars songs', null, `
    Just the Way You Are; Grenade; The Lazy Song; Locked Out of Heaven; When I Was Your Man; Treasure; Uptown Funk; 24K Magic; That's What I Like; Finesse; Versace on the Floor; Marry You;
    Leave the Door Open; Smokin Out the Window|smoking out the window; Die With a Smile; APT.|apartment; It Will Rain; Count on Me; Nothin' on You|nothing on you; Billionaire; Talking to the Moon;
    Runaway Baby; Gorilla; Young Girls; Skate; Moonshine; Chunky; Natalie`),
  L('2010s', 'Music', 'Name the five members of One Direction', 45, `
    Harry Styles|harry; Niall Horan|niall; Liam Payne|liam; Louis Tomlinson|louis; Zayn Malik|zayn`),
  L('2010s', 'TV', "Name characters from 'Stranger Things'", null, `
    Eleven|el|jane; Mike Wheeler|mike; Dustin; Lucas; Will Byers|will; Max|max mayfield; Steve Harrington|steve; Nancy; Jonathan; Jim Hopper|hopper; Joyce; Robin; Erica; Billy; Eddie Munson|eddie; Vecna|henry creel;
    Demogorgon; Mind Flayer; Bob Newby|bob; Barb; Murray; Dr. Brenner|papa|brenner; Dr. Owens|owens; Argyle; Karen Wheeler|karen; Ted Wheeler|ted; Holly Wheeler|holly; Kali|eight; Suzie; Alexei; Chrissy; D'Artagnan|dart`),
  L('2010s', 'TV', "Name characters from 'Paw Patrol'", 60, `
    Ryder; Chase; Marshall; Skye; Rubble; Rocky; Zuma; Everest; Tracker; Liberty; Rex; Mayor Goodway; Chickaletta; Cap'n Turbot|captain turbot; Mayor Humdinger|humdinger; Farmer Yumi; Katie; Alex; Robo-Dog`),
  L('2010s', 'TV', "Name characters from 'Modern Family'", 75, `
    Phil|phil dunphy; Claire; Haley; Alex; Luke; Jay|jay pritchett; Gloria; Manny; Joe; Mitchell|mitch; Cameron|cam; Lily; Dylan; Stella; DeDe; Andy; Pepper; Sal`),
  L('2010s', 'TV', "Name characters from 'Parks and Recreation'", 75, `
    Leslie Knope|leslie; Ron Swanson|ron; April Ludgate|april; Andy Dwyer|andy|burt macklin; Ben Wyatt|ben; Ann Perkins|ann; Tom Haverford|tom; Donna Meagle|donna; Jerry|garry|larry|terry|jerry gergich;
    Chris Traeger|chris; Jean-Ralphio; Mona-Lisa; Tammy|tammy 2; Perd Hapley|perd; Mark Brendanawicz|mark; Li'l Sebastian|little sebastian; Craig; Joan Callamezzo|joan; Councilman Jamm|jamm; Bobby Newport`),
  L('2010s', 'Movies', "Name superheroes who fight in the 'Avengers' movies", null, `
    Iron Man|tony stark; Captain America|steve rogers|cap; Thor; Hulk|bruce banner|incredible hulk; Black Widow|natasha romanoff; Hawkeye|clint barton; Spider-Man|peter parker; Black Panther|tchalla; Doctor Strange|dr strange;
    Ant-Man|scott lang; The Wasp; Captain Marvel|carol danvers; Scarlet Witch|wanda; Vision; Falcon|sam wilson; Winter Soldier|bucky|bucky barnes|white wolf; War Machine|rhodey; Quicksilver|pietro;
    Star-Lord|peter quill; Gamora; Drax; Rocket|rocket raccoon; Groot; Nebula; Mantis; Wong; Shuri; Okoye; Valkyrie; Korg; Loki; Pepper Potts|rescue`),
  L('2010s', 'Movies', "Name characters from the 'Frozen' movies", 60, `
    Elsa; Anna; Olaf; Kristoff; Sven; Hans|prince hans; Duke of Weselton|the duke|weselton; Marshmallow|snow monster; Oaken; Bruni|the salamander; Honeymaren; Ryder; Grand Pabbie|pabbie|troll king; Mattias|lieutenant mattias;
    Queen Iduna|iduna|the mother; King Agnarr|agnarr|the father; Bulda; The Nokk|nokk|water horse; Snowgies`),
  L('2010s', 'Movies', "Name the 10 emotions from the 'Inside Out' movies", 60, `
    Joy; Sadness; Anger; Fear; Disgust; Anxiety; Envy; Ennui|boredom; Embarrassment; Nostalgia`),
  L('2010s', 'News', 'Brazil hosted the 2014 World Cup. Name the 12 countries of South America', 75, `
    Argentina; Bolivia; Brazil; Chile; Colombia|columbia; Ecuador; Guyana; Paraguay; Peru; Suriname; Uruguay; Venezuela`),
  L('2010s', 'News', 'Name members of the British royal family from the past 50 years', 75, `
    Queen Elizabeth II|queen elizabeth|elizabeth|the queen; Prince Philip|philip; King Charles III|charles|prince charles|king charles; Princess Diana|diana|lady di; Queen Camilla|camilla; Prince William|william;
    Catherine, Princess of Wales|kate|catherine|kate middleton; Prince Harry|harry; Meghan Markle|meghan; Prince George|george; Princess Charlotte|charlotte; Prince Louis|louis; Archie; Lilibet; Princess Anne|anne;
    Andrew|prince andrew; Prince Edward|edward; Sophie; Princess Beatrice|beatrice; Princess Eugenie|eugenie; Zara Tindall|zara; Princess Margaret|margaret; Sarah Ferguson|fergie; The Queen Mother|queen mum; Peter Phillips; Lady Louise|lady louise windsor`),
  L('2010s', 'Sports', 'Name the teams that won the Super Bowls played from 2010 to 2019', 60, `
    New Orleans Saints|saints; Green Bay Packers|packers; New York Giants|giants; Baltimore Ravens|ravens; Seattle Seahawks|seahawks; New England Patriots|patriots|pats; Denver Broncos|broncos; Philadelphia Eagles|eagles`),
  L('2010s', 'Sports', 'Name the teams that won an NBA championship from 2010 to 2019', 60, `
    Los Angeles Lakers|lakers; Dallas Mavericks|mavericks|mavs; Miami Heat|heat; San Antonio Spurs|spurs; Golden State Warriors|warriors; Cleveland Cavaliers|cavaliers|cavs; Toronto Raptors|raptors`),
  L('2010s', 'Pop Culture', 'Name fast food chains', null, `
    McDonald's; Burger King; Wendy's; Taco Bell; Subway; KFC|kentucky fried chicken; Chick-fil-A; Arby's; Sonic; Jack in the Box; Carl's Jr.|carls junior|hardees; Dairy Queen|dq; Popeyes; Chipotle; Panda Express;
    Domino's; Pizza Hut; Little Caesars; Papa John's; Papa Murphy's; Five Guys; In-N-Out|in n out burger; Whataburger; White Castle; Jimmy John's; Jersey Mike's; Burgerville; Raising Cane's|canes; Panera|panera bread;
    Dunkin'|dunkin donuts; Starbucks; Dutch Bros; Del Taco; Long John Silver's; A&W; Quiznos; Wingstop; Shake Shack; Culver's; Qdoba`),

  // ─── 2020s ──────────────────────────────────────────────────────────────────
  L('2020s', 'Music', 'Name the Super Bowl halftime show headliners from 2010 to 2026', null, `
    The Who; The Black Eyed Peas; Madonna; Beyoncé; Bruno Mars; Katy Perry; Coldplay; Lady Gaga; Justin Timberlake; Maroon 5; Shakira; Jennifer Lopez|j lo; The Weeknd|the weekend; Dr. Dre|dre;
    Snoop Dogg|snoop; Eminem; Mary J. Blige; Kendrick Lamar|kendrick; Rihanna; Usher; Bad Bunny`),
  L('2020s', 'TV', "Name characters from 'Bluey'", 75, `
    Bluey; Bingo; Bandit|dad; Chilli|mum|mom|chili; Muffin; Socks; Uncle Stripe|stripe; Aunt Trixie|trixie; Nana; Grandad|mort|grandpa; Uncle Rad|rad; Frisky|aunt frisky; Lucky; Lucky's Dad|pat; Rusty; Mackenzie; Snickers; Coco; Honey;
    Judo; Indy; Winton; Calypso; Jack; Chloe; Wendy; Unicorse; The Terrier Twins|terriers`),
  L('2020s', 'TV', "Name characters from 'Ted Lasso'", 75, `
    Ted Lasso|ted; Coach Beard|beard; Roy Kent|roy; Jamie Tartt|jamie; Keeley Jones|keeley; Rebecca Welton|rebecca; Leslie Higgins|higgins; Nate Shelley|nate; Sam Obisanya|sam; Dani Rojas|dani; Trent Crimm|trent;
    Dr. Sharon|sharon; Isaac McAdoo|isaac; Colin Hughes|colin; Rupert Mannion|rupert; Zava; Mae; Jan Maas; Henry; Michelle`),
  L('2020s', 'Movies', "Name the members of the Madrigal family from 'Encanto'", 60, `
    Mirabel; Isabela; Luisa; Bruno; Abuela Alma|abuela|alma; Pepa; Julieta; Dolores; Camilo; Antonio; Agustín; Félix; Pedro|abuelo pedro|abuelo`),
  L('2020s', 'Movies', 'Name the Pixar movies released from 2011 to 2025', null, `
    Cars 2; Brave; Monsters University|monsters u; Inside Out; The Good Dinosaur; Finding Dory; Cars 3; Coco; Incredibles 2|the incredibles 2; Toy Story 4; Onward; Soul; Luca; Turning Red; Lightyear; Elemental;
    Inside Out 2; Elio`),
  L('2020s', 'Movies', "Name characters from 'KPop Demon Hunters'", 60, `
    Rumi; Mira; Zoey; Jinu; Gwi-Ma; Celine; Bobby; Abby Saja|abby; Mystery Saja|mystery; Romance Saja|romance; Baby Saja|baby; Derpy|derpy tiger|the tiger; Sussie|the bird|the magpie`),
  L('2020s', 'News', 'Name every U.S. president from 1950 to 2025', 75, `
    Harry Truman|truman; Dwight Eisenhower|eisenhower|ike; John F. Kennedy|kennedy|jfk; Lyndon Johnson|johnson|lbj; Richard Nixon|nixon; Gerald Ford|ford; Jimmy Carter|carter; Ronald Reagan|reagan;
    George H.W. Bush|bush|hw bush|bush sr|george bush|bush senior; Bill Clinton|clinton; George W. Bush|w bush|bush jr|dubya|bush junior; Barack Obama|obama; Donald Trump|trump; Joe Biden|biden`),
  L('2020s', 'Sports', 'Name the 16 sports at the 2026 Winter Olympics', 75, `
    Alpine Skiing|downhill skiing|skiing; Biathlon; Bobsled|bobsleigh; Cross-Country Skiing|cross country; Curling; Figure Skating|ice skating; Freestyle Skiing|freestyle|moguls; Ice Hockey|hockey; Luge; Nordic Combined;
    Short Track Speed Skating|short track; Skeleton; Ski Jumping|ski jump; Ski Mountaineering|skimo; Snowboarding|halfpipe; Speed Skating`),
  L('2020s', 'Pop Culture', 'Name streaming services', 60, `
    Netflix; Hulu; Disney+|disney plus; HBO Max|max|hbo; Prime Video|amazon prime|amazon; Apple TV|apple tv plus|apple; Peacock; Paramount+|paramount plus; ESPN+|espn plus|espn; YouTube TV; Tubi; Pluto TV|pluto;
    The Roku Channel|roku; Crunchyroll; Discovery+|discovery plus; Starz; AMC+|amc plus; Fubo|fubotv; Sling|sling tv; Shudder; BritBox; MGM+|mgm plus; Philo; Freevee; Showtime; Vudu|fandango at home; Crackle; Hallmark+|hallmark plus|hallmark;
    Quibi; DirecTV Stream|directv; Spotify; Acorn TV|acorn`),
  L('2020s', 'Pop Culture', 'Name dog breeds', 75, `
    Labrador Retriever|lab|labrador; Golden Retriever; German Shepherd; Poodle; French Bulldog|frenchie; Bulldog|english bulldog; Beagle; Rottweiler; Dachshund|wiener dog|weiner dog; Corgi|welsh corgi; Boxer; Husky|siberian husky; Great Dane;
    Doberman|doberman pinscher; Australian Shepherd|aussie; Chihuahua; Shih Tzu; Pug; Pomeranian; Yorkshire Terrier|yorkie; Boston Terrier; Border Collie; Collie; Cocker Spaniel; Dalmatian; Pit Bull|pitbull|pit bull terrier; Saint Bernard|st bernard;
    Maltese; Basset Hound; Bernese Mountain Dog|bernese|berner; Goldendoodle; Labradoodle; Greyhound; Bloodhound; Akita; Shiba Inu; Chow Chow|chow; Jack Russell Terrier|jack russell; Schnauzer; Mastiff`),
];

module.exports = { MORE };
