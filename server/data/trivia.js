// Spin Trivia questions. d = decade, t = topic, a[0] is always the correct answer
// (the game shuffles the order), f = a fun fact shown after the reveal.
// Decades: '50s '60s '70s '80s '90s 2000s 2010s 2020s
// Topics: Music, Movies, TV, Sports, News, Pop Culture

const TRIVIA = [
  // ─── '50s ───────────────────────────────────────────────────────────────────
  { d: "'50s", t: 'Music', q: "Which singer was known as 'The King of Rock and Roll'?", a: ['Elvis Presley', 'Chuck Berry', 'Buddy Holly', 'Little Richard'], f: "Elvis's first No. 1 hit was 'Heartbreak Hotel' in 1956." },
  { d: "'50s", t: 'Music', q: "Buddy Holly's band on 'That'll Be the Day' (1957) was called the what?", a: ['The Crickets', 'The Comets', 'The Platters', 'The Drifters'] },
  { d: "'50s", t: 'Music', q: "Who sang 'Johnny B. Goode' in 1958?", a: ['Chuck Berry', 'Fats Domino', 'Jerry Lee Lewis', 'Bo Diddley'] },
  { d: "'50s", t: 'Music', q: "Jerry Lee Lewis had a 1957 hit with 'Great Balls of ___'?", a: ['Fire', 'Thunder', 'Steel', 'Glory'] },

  { d: "'50s", t: 'Movies', q: 'Which 1959 epic starring Charlton Heston won 11 Oscars?', a: ['Ben-Hur', 'The Ten Commandments', 'Spartacus', 'Cleopatra'], f: 'Its 11 Oscars stayed the record until Titanic tied it in 1998.' },
  { d: "'50s", t: 'Movies', q: "Which actress starred in 'Gentlemen Prefer Blondes' (1953)?", a: ['Marilyn Monroe', 'Grace Kelly', 'Audrey Hepburn', 'Doris Day'] },
  { d: "'50s", t: 'Movies', q: "Who played Jim Stark in 'Rebel Without a Cause' (1955)?", a: ['James Dean', 'Marlon Brando', 'Paul Newman', 'Elvis Presley'] },
  { d: "'50s", t: 'Movies', q: 'Which 1950 Disney movie features a glass slipper?', a: ['Cinderella', 'Snow White', 'Sleeping Beauty', 'Alice in Wonderland'] },

  { d: "'50s", t: 'TV', q: 'Lucy and Ricky Ricardo were the stars of which show?', a: ['I Love Lucy', 'The Honeymooners', 'Leave It to Beaver', 'Father Knows Best'] },
  { d: "'50s", t: 'TV', q: "On 'Leave It to Beaver', what was Beaver's older brother's name?", a: ['Wally', 'Eddie', 'Lumpy', 'Ward'], f: "Beaver's real name was Theodore Cleaver." },
  { d: "'50s", t: 'TV', q: "Which bus driver's catchphrase was 'To the moon, Alice!'?", a: ['Ralph Kramden', 'Ed Norton', 'Fred Mertz', 'Ward Cleaver'] },
  { d: "'50s", t: 'TV', q: 'Which freckled puppet had a show hosted by Buffalo Bob Smith?', a: ['Howdy Doody', 'Lamb Chop', 'Kermit the Frog', 'Charlie McCarthy'] },

  { d: "'50s", t: 'Sports', q: 'Which team did Jackie Robinson play his whole career for?', a: ['Brooklyn Dodgers', 'New York Yankees', 'Boston Red Sox', 'Chicago Cubs'] },
  { d: "'50s", t: 'Sports', q: 'In 1954, Roger Bannister was the first to run a mile in under how many minutes?', a: ['Four', 'Five', 'Three and a half', 'Four and a half'], f: 'His time was 3:59.4.' },
  { d: "'50s", t: 'Sports', q: 'Which Yankees pitcher threw a perfect game in the 1956 World Series?', a: ['Don Larsen', 'Whitey Ford', 'Yogi Berra', 'Mickey Mantle'] },
  { d: "'50s", t: 'Sports', q: 'Which heavyweight boxer retired undefeated at 49–0 in 1956?', a: ['Rocky Marciano', 'Joe Louis', 'Sugar Ray Robinson', 'Floyd Patterson'] },

  { d: "'50s", t: 'News', q: 'Which US president was in office for most of the 1950s?', a: ['Dwight D. Eisenhower', 'Harry Truman', 'John F. Kennedy', 'Franklin D. Roosevelt'] },
  { d: "'50s", t: 'News', q: 'What did the Soviet Union launch in 1957, the first ever satellite?', a: ['Sputnik 1', 'Explorer 1', 'Vostok 1', 'Telstar'] },
  { d: "'50s", t: 'News', q: 'Which state joined the US in January 1959?', a: ['Alaska', 'Hawaii', 'Arizona', 'New Mexico'], f: 'Hawaii followed in August 1959.' },
  { d: "'50s", t: 'News', q: 'Jonas Salk developed a vaccine in the 1950s against which disease?', a: ['Polio', 'Measles', 'Smallpox', 'Tuberculosis'] },

  { d: "'50s", t: 'Pop Culture', q: 'Which plastic toy you spin around your waist was a huge fad in 1958?', a: ['Hula Hoop', 'Frisbee', 'Slinky', 'Yo-yo'] },
  { d: "'50s", t: 'Pop Culture', q: 'Which doll did Mattel introduce in 1959?', a: ['Barbie', 'Raggedy Ann', 'Cabbage Patch Kid', 'G.I. Joe'] },
  { d: "'50s", t: 'Pop Culture', q: 'Which theme park opened in Anaheim, California, in 1955?', a: ['Disneyland', 'Universal Studios', 'Six Flags', 'SeaWorld'] },
  { d: "'50s", t: 'Pop Culture', q: 'Swanson started selling which meal in 1953, made for eating in front of the TV?', a: ['TV dinners', 'Pop-Tarts', 'Hot Pockets', 'Pizza rolls'] },

  // ─── '60s ───────────────────────────────────────────────────────────────────
  { d: "'60s", t: 'Music', q: "Which band sang 'I Want to Hold Your Hand'?", a: ['The Beatles', 'The Rolling Stones', 'The Beach Boys', 'The Monkees'] },
  { d: "'60s", t: 'Music', q: 'Which Motown group was led by Diana Ross?', a: ['The Supremes', 'The Temptations', 'The Ronettes', 'The Shirelles'] },
  { d: "'60s", t: 'Music', q: 'Which 1969 music festival was held on a dairy farm in New York?', a: ['Woodstock', 'Monterey Pop', 'Lollapalooza', 'Coachella'] },
  { d: "'60s", t: 'Music', q: "Which band sang 'Good Vibrations' (1966)?", a: ['The Beach Boys', 'The Byrds', 'The Doors', 'The Mamas & the Papas'] },

  { d: "'60s", t: 'Movies', q: 'Which 1965 musical starring Julie Andrews is set in Austria?', a: ['The Sound of Music', 'Mary Poppins', 'My Fair Lady', 'West Side Story'] },
  { d: "'60s", t: 'Movies', q: "Who played James Bond in the first Bond movie, 'Dr. No' (1962)?", a: ['Sean Connery', 'Roger Moore', 'George Lazenby', 'David Niven'] },
  { d: "'60s", t: 'Movies', q: "Who played Holly Golightly in 'Breakfast at Tiffany's' (1961)?", a: ['Audrey Hepburn', 'Marilyn Monroe', 'Natalie Wood', 'Elizabeth Taylor'] },
  { d: "'60s", t: 'Movies', q: 'Which 1960 Alfred Hitchcock movie has a famous shower scene?', a: ['Psycho', 'The Birds', 'Vertigo', 'Rear Window'] },

  { d: "'60s", t: 'TV', q: "On 'Gilligan's Island', what was the name of the boat?", a: ['The S.S. Minnow', 'The Love Boat', 'The Pequod', 'The Sea Breeze'] },
  { d: "'60s", t: 'TV', q: 'Which show featured Captain Kirk and Mr. Spock?', a: ['Star Trek', 'Lost in Space', 'The Twilight Zone', 'The Outer Limits'] },
  { d: "'60s", t: 'TV', q: 'Which TV family lived at 1313 Mockingbird Lane?', a: ['The Munsters', 'The Addams Family', 'The Flintstones', 'The Jetsons'] },
  { d: "'60s", t: 'TV', q: 'Which talking horse had his own 1960s sitcom?', a: ['Mister Ed', 'Black Beauty', 'Trigger', 'Silver'] },

  { d: "'60s", t: 'Sports', q: 'Cassius Clay beat Sonny Liston in 1964 and soon changed his name to what?', a: ['Muhammad Ali', 'Joe Frazier', 'George Foreman', 'Sugar Ray Leonard'] },
  { d: "'60s", t: 'Sports', q: 'Which team won the first Super Bowl in January 1967?', a: ['Green Bay Packers', 'Kansas City Chiefs', 'New York Jets', 'Dallas Cowboys'] },
  { d: "'60s", t: 'Sports', q: 'Which quarterback guaranteed a Jets win in Super Bowl III, and delivered?', a: ['Joe Namath', 'Johnny Unitas', 'Bart Starr', 'Joe Montana'] },
  { d: "'60s", t: 'Sports', q: 'Which Boston Celtics center won 11 NBA championships?', a: ['Bill Russell', 'Wilt Chamberlain', 'Kareem Abdul-Jabbar', 'Jerry West'] },

  { d: "'60s", t: 'News', q: 'In what year did Neil Armstrong first walk on the moon?', a: ['1969', '1965', '1967', '1971'] },
  { d: "'60s", t: 'News', q: 'The 13-day standoff over Soviet missiles in 1962 is known as what?', a: ['The Cuban Missile Crisis', 'The Bay of Pigs', 'The Berlin Airlift', 'The Suez Crisis'] },
  { d: "'60s", t: 'News', q: "Who gave the 'I Have a Dream' speech in 1963?", a: ['Martin Luther King Jr.', 'Malcolm X', 'John Lewis', 'Jesse Jackson'] },
  { d: "'60s", t: 'News', q: 'Which wall went up in 1961, splitting a German city in two?', a: ['The Berlin Wall', "Hadrian's Wall", 'The Western Wall', 'The Great Wall'] },

  { d: "'60s", t: 'Pop Culture', q: 'Which action figure did Hasbro launch for boys in 1964?', a: ['G.I. Joe', 'He-Man', 'Ken', 'Big Jim'] },
  { d: "'60s", t: 'Pop Culture', q: 'What was the fan frenzy called when the Beatles arrived in America in 1964?', a: ['Beatlemania', 'Elvismania', 'Hulkamania', 'Monkeemania'] },
  { d: "'60s", t: 'Pop Culture', q: 'Which drawing toy with two white knobs came out in 1960?', a: ['Etch A Sketch', 'Spirograph', 'Lite-Brite', 'Magna Doodle'] },
  { d: "'60s", t: 'Pop Culture', q: 'What kind of dog is Snoopy?', a: ['Beagle', 'Dachshund', 'Basset Hound', 'Poodle'] },

  // ─── '70s ───────────────────────────────────────────────────────────────────
  { d: "'70s", t: 'Music', q: "Which Swedish group won Eurovision in 1974 with 'Waterloo'?", a: ['ABBA', 'Roxette', 'Ace of Base', 'The Cardigans'] },
  { d: "'70s", t: 'Music', q: 'Which 1975 Queen song is almost six minutes long and has an opera section?', a: ['Bohemian Rhapsody', 'We Will Rock You', "Don't Stop Me Now", 'Somebody to Love'] },
  { d: "'70s", t: 'Music', q: "The Bee Gees' 'Stayin' Alive' was on which movie's soundtrack?", a: ['Saturday Night Fever', 'Grease', 'Footloose', 'Dirty Dancing'] },
  { d: "'70s", t: 'Music', q: "Which 1977 Fleetwood Mac album has 'Dreams' and 'Go Your Own Way'?", a: ['Rumours', 'Tusk', 'Tango in the Night', 'Mirage'] },

  { d: "'70s", t: 'Movies', q: "In 'Jaws' (1975), what terrorizes Amity Island?", a: ['A great white shark', 'A killer whale', 'A giant squid', 'A crocodile'] },
  { d: "'70s", t: 'Movies', q: "What is the name of the main villain in the original 'Star Wars' (1977)?", a: ['Darth Vader', 'Darth Maul', 'Count Dooku', 'Kylo Ren'] },
  { d: "'70s", t: 'Movies', q: "Who played Rocky Balboa in 'Rocky' (1976)?", a: ['Sylvester Stallone', 'Arnold Schwarzenegger', 'Robert De Niro', 'Al Pacino'] },
  { d: "'70s", t: 'Movies', q: "What is John Travolta's character called in 'Grease' (1978)?", a: ['Danny Zuko', 'Tony Manero', 'Kenickie', 'Vinnie Barbarino'] },

  { d: "'70s", t: 'TV', q: 'Which show starred the Fonz and was set in Milwaukee?', a: ['Happy Days', 'The Brady Bunch', 'Welcome Back, Kotter', "Three's Company"] },
  { d: "'70s", t: 'TV', q: 'Which TV family had a dad named Mike who worked as an architect?', a: ['The Brady Bunch', 'The Partridge Family', 'Family Ties', 'Eight Is Enough'] },
  { d: "'70s", t: 'TV', q: 'Which TV show followed an army hospital unit during the Korean War?', a: ['M*A*S*H', "Hogan's Heroes", 'China Beach', 'Baa Baa Black Sheep'] },
  { d: "'70s", t: 'TV', q: 'Which sketch comedy show premiered on NBC in 1975?', a: ['Saturday Night Live', 'SCTV', 'In Living Color', 'MADtv'] },

  { d: "'70s", t: 'Sports', q: 'Which swimmer won seven gold medals at the 1972 Olympics?', a: ['Mark Spitz', 'Michael Phelps', 'Johnny Weissmuller', 'Matt Biondi'] },
  { d: "'70s", t: 'Sports', q: "Billie Jean King beat whom in 1973's 'Battle of the Sexes'?", a: ['Bobby Riggs', 'Jimmy Connors', 'John McEnroe', 'Arthur Ashe'] },
  { d: "'70s", t: 'Sports', q: 'Which NFL team went 17–0 in 1972, the only perfect season ever?', a: ['Miami Dolphins', 'Pittsburgh Steelers', 'Dallas Cowboys', 'New England Patriots'] },
  { d: "'70s", t: 'Sports', q: "In 1974, Hank Aaron broke whose career home run record?", a: ['Babe Ruth', 'Willie Mays', 'Mickey Mantle', 'Lou Gehrig'] },

  { d: "'70s", t: 'News', q: 'Which scandal led President Nixon to resign in 1974?', a: ['Watergate', 'Iran-Contra', 'Teapot Dome', 'Whitewater'] },
  { d: "'70s", t: 'News', q: 'The US celebrated its 200th birthday in what year?', a: ['1976', '1974', '1975', '1977'] },
  { d: "'70s", t: 'News', q: 'Which Apollo mission had an oxygen tank explode in 1970 but made it home safely?', a: ['Apollo 13', 'Apollo 11', 'Apollo 1', 'Apollo 17'] },
  { d: "'70s", t: 'News', q: 'Which company did Steve Jobs and Steve Wozniak start in 1976?', a: ['Apple', 'Microsoft', 'IBM', 'Atari'] },

  { d: "'70s", t: 'Pop Culture', q: 'Studio 54 was the most famous club for which late-70s dance craze?', a: ['Disco', 'Swing', 'Grunge', 'Punk'] },
  { d: "'70s", t: 'Pop Culture', q: 'Which 1975 fad was literally a rock sold in a box?', a: ['The Pet Rock', 'The Chia Pet', 'The Tamagotchi', 'Sea-Monkeys'] },
  { d: "'70s", t: 'Pop Culture', q: 'In which 1978 arcade game do you shoot rows of descending aliens?', a: ['Space Invaders', 'Pac-Man', 'Asteroids', 'Galaga'] },
  { d: "'70s", t: 'Pop Culture', q: 'Which famous six-sided puzzle was invented in Hungary in 1974?', a: ["Rubik's Cube", 'Tetris', 'Jenga', 'Simon'] },

  // ─── '80s ───────────────────────────────────────────────────────────────────
  { d: "'80s", t: 'Music', q: 'Which 1982 Michael Jackson album is the best-selling album of all time?', a: ['Thriller', 'Bad', 'Off the Wall', 'Dangerous'] },
  { d: "'80s", t: 'Music', q: "Which singer is known as the 'Material Girl'?", a: ['Madonna', 'Cyndi Lauper', 'Whitney Houston', 'Pat Benatar'] },
  { d: "'80s", t: 'Music', q: "Which band sang 'Livin' on a Prayer' (1986)?", a: ['Bon Jovi', 'Def Leppard', 'Journey', 'Poison'] },
  { d: "'80s", t: 'Music', q: "Which 1984 Ray Parker Jr. song asks 'Who you gonna call?'", a: ['Ghostbusters', 'Thriller', 'Footloose', 'Eye of the Tiger'] },

  { d: "'80s", t: 'Movies', q: 'Which 1985 movie sent Marty McFly back in time in a DeLorean?', a: ['Back to the Future', 'The Terminator', 'Ghostbusters', "Ferris Bueller's Day Off"] },
  { d: "'80s", t: 'Movies', q: "In 'E.T.' (1982), what does E.T. famously want to do?", a: ['Phone home', 'Find his dog', 'Eat pizza', 'Fly a kite'] },
  { d: "'80s", t: 'Movies', q: "Which movie has the line 'Nobody puts Baby in a corner'?", a: ['Dirty Dancing', 'Footloose', 'Pretty in Pink', 'Flashdance'] },
  { d: "'80s", t: 'Movies', q: "In 'The Goonies' (1985), the kids hunt for which pirate's treasure?", a: ['One-Eyed Willy', 'Blackbeard', 'Captain Hook', 'Long John Silver'], f: 'It was filmed in Astoria, Oregon.' },
  { d: "'80s", t: 'Movies', q: 'Which Indiana Jones movie came out first?', a: ['Raiders of the Lost Ark', 'Temple of Doom', 'The Last Crusade', 'Kingdom of the Crystal Skull'] },

  { d: "'80s", t: 'TV', q: "Which sitcom was set in a Boston bar 'where everybody knows your name'?", a: ['Cheers', 'Frasier', 'Taxi', 'Night Court'] },
  { d: "'80s", t: 'TV', q: "On 'Full House', which city did the Tanner family live in?", a: ['San Francisco', 'Seattle', 'Chicago', 'Los Angeles'] },
  { d: "'80s", t: 'TV', q: 'Which detective show starred Tom Selleck in Hawaii?', a: ['Magnum, P.I.', 'Hawaii Five-O', 'Miami Vice', 'Simon & Simon'] },
  { d: "'80s", t: 'TV', q: "What was the name of the talking car in 'Knight Rider'?", a: ['KITT', 'Herbie', 'General Lee', 'Christine'] },

  { d: "'80s", t: 'Sports', q: "Which country's team did the US beat in 1980's 'Miracle on Ice'?", a: ['The Soviet Union', 'Canada', 'Finland', 'Sweden'] },
  { d: "'80s", t: 'Sports', q: "Magic Johnson's Lakers had an '80s rivalry with Larry Bird's what?", a: ['Boston Celtics', 'Detroit Pistons', 'Philadelphia 76ers', 'Chicago Bulls'] },
  { d: "'80s", t: 'Sports', q: 'Which 49ers quarterback won four Super Bowls between 1982 and 1990?', a: ['Joe Montana', 'Steve Young', 'John Elway', 'Dan Marino'] },
  { d: "'80s", t: 'Sports', q: "Which hockey player was nicknamed 'The Great One'?", a: ['Wayne Gretzky', 'Mario Lemieux', 'Gordie Howe', 'Mark Messier'] },
  { d: "'80s", t: 'Sports', q: 'In the 1984 NBA Draft, the Trail Blazers took which center one pick before Michael Jordan?', a: ['Sam Bowie', 'Hakeem Olajuwon', 'Patrick Ewing', 'Clyde Drexler'] },

  { d: "'80s", t: 'News', q: 'Which Washington volcano erupted on May 18, 1980?', a: ['Mount St. Helens', 'Mount Rainier', 'Mount Hood', 'Mount Baker'] },
  { d: "'80s", t: 'News', q: 'Which space shuttle broke apart shortly after launch in January 1986?', a: ['Challenger', 'Columbia', 'Discovery', 'Atlantis'] },
  { d: "'80s", t: 'News', q: 'Which wall came down in November 1989?', a: ['The Berlin Wall', "Hadrian's Wall", 'The Western Wall', 'The Great Wall'] },
  { d: "'80s", t: 'News', q: 'Which former movie actor became US president in 1981?', a: ['Ronald Reagan', 'Jimmy Carter', 'George H. W. Bush', 'Gerald Ford'] },

  { d: "'80s", t: 'Pop Culture', q: 'Which yellow character ate dots and dodged ghosts in a 1980 arcade game?', a: ['Pac-Man', 'Q*bert', 'Frogger', 'Donkey Kong'] },
  { d: "'80s", t: 'Pop Culture', q: "Which dolls came with 'adoption papers' and caused store fights in 1983?", a: ['Cabbage Patch Kids', 'Care Bears', 'My Little Pony', 'Strawberry Shortcake'] },
  { d: "'80s", t: 'Pop Culture', q: "What is the name of Mario's taller brother who wears green?", a: ['Luigi', 'Wario', 'Toad', 'Yoshi'] },
  { d: "'80s", t: 'Pop Culture', q: 'What did Michael Jackson famously wear on just one hand?', a: ['A sequined glove', 'A watch', 'A ring', 'A wristband'] },

  // ─── '90s ───────────────────────────────────────────────────────────────────
  { d: "'90s", t: 'Music', q: "Which Seattle-area band released 'Nevermind' in 1991?", a: ['Nirvana', 'Pearl Jam', 'Soundgarden', 'Alice in Chains'] },
  { d: "'90s", t: 'Music', q: "Which girl group sang 'Wannabe' (1996)?", a: ['Spice Girls', 'TLC', "Destiny's Child", 'All Saints'] },
  { d: "'90s", t: 'Music', q: "Who sang 'My Heart Will Go On' from 'Titanic'?", a: ['Céline Dion', 'Whitney Houston', 'Mariah Carey', 'Shania Twain'] },
  { d: "'90s", t: 'Music', q: "Which boy band sang 'I Want It That Way' (1999)?", a: ['Backstreet Boys', 'NSYNC', '98 Degrees', 'Boyz II Men'] },

  { d: "'90s", t: 'Movies', q: 'Which 1997 James Cameron movie won 11 Oscars?', a: ['Titanic', 'Avatar', 'The Abyss', 'Terminator 2'] },
  { d: "'90s", t: 'Movies', q: "In 'Toy Story' (1995), what is the space ranger toy called?", a: ['Buzz Lightyear', 'Woody', 'Rex', 'Zurg'] },
  { d: "'90s", t: 'Movies', q: 'Which 1994 Disney animated movie stars Simba?', a: ['The Lion King', 'Aladdin', 'The Jungle Book', 'Tarzan'] },
  { d: "'90s", t: 'Movies', q: "In 'Jurassic Park' (1993), which dinosaur chases the jeep?", a: ['Tyrannosaurus rex', 'Velociraptor', 'Triceratops', 'Brachiosaurus'] },
  { d: "'90s", t: 'Movies', q: 'Who played Forrest Gump?', a: ['Tom Hanks', 'Robin Williams', 'Jim Carrey', 'Kevin Costner'] },

  { d: "'90s", t: 'TV', q: "What is the name of the coffee shop in 'Friends'?", a: ['Central Perk', "Monk's Café", 'The Max', 'The Peach Pit'] },
  { d: "'90s", t: 'TV', q: "Which sitcom was famously 'a show about nothing'?", a: ['Seinfeld', 'Friends', 'Frasier', 'Mad About You'] },
  { d: "'90s", t: 'TV', q: "On 'The Fresh Prince of Bel-Air', what is Will's preppy cousin called?", a: ['Carlton', 'Philip', 'Jazz', 'Geoffrey'] },
  { d: "'90s", t: 'TV', q: 'Which cartoon family lives in Springfield?', a: ['The Simpsons', 'The Griffins', 'The Hills', 'The Belchers'] },

  { d: "'90s", t: 'Sports', q: 'Which team did Michael Jordan win six NBA titles with?', a: ['Chicago Bulls', 'Washington Wizards', 'Charlotte Hornets', 'Detroit Pistons'] },
  { d: "'90s", t: 'Sports', q: 'The Portland Trail Blazers lost the 1992 NBA Finals to which team?', a: ['Chicago Bulls', 'Detroit Pistons', 'Los Angeles Lakers', 'Houston Rockets'] },
  { d: "'90s", t: 'Sports', q: 'Which golfer won the 1997 Masters at age 21?', a: ['Tiger Woods', 'Phil Mickelson', 'Jack Nicklaus', 'Ernie Els'] },
  { d: "'90s", t: 'Sports', q: 'In 1998, Mark McGwire and which Cubs slugger chased the home run record?', a: ['Sammy Sosa', 'Barry Bonds', 'Ken Griffey Jr.', 'Ryne Sandberg'] },

  { d: "'90s", t: 'News', q: 'Which search engine company was founded in 1998?', a: ['Google', 'Yahoo', 'AltaVista', 'Ask Jeeves'] },
  { d: "'90s", t: 'News', q: "What was the 'Y2K bug' worry about?", a: ['Computers mishandling the year 2000', 'A flu outbreak', 'A stock market crash', 'A solar storm'] },
  { d: "'90s", t: 'News', q: 'Which space telescope was launched in 1990?', a: ['Hubble', 'James Webb', 'Kepler', 'Spitzer'] },
  { d: "'90s", t: 'News', q: 'Which South African leader was released from prison in 1990?', a: ['Nelson Mandela', 'Desmond Tutu', 'F. W. de Klerk', 'Steve Biko'] },

  { d: "'90s", t: 'Pop Culture', q: 'Which virtual pet on a keychain was a 1997 craze?', a: ['Tamagotchi', 'Furby', 'Beanie Baby', 'Pog'] },
  { d: "'90s", t: 'Pop Culture', q: "Which furry talking toy was 1998's must-have gift?", a: ['Furby', 'Tickle Me Elmo', 'Teddy Ruxpin', 'Talking Barney'] },
  { d: "'90s", t: 'Pop Culture', q: 'Which Pokémon is yellow and electric?', a: ['Pikachu', 'Charmander', 'Jigglypuff', 'Psyduck'] },
  { d: "'90s", t: 'Pop Culture', q: 'Which small stuffed animals with heart-shaped tags were collected like crazy in the late \'90s?', a: ['Beanie Babies', 'Care Bears', 'Pound Puppies', 'Polly Pocket'] },

  // ─── 2000s ──────────────────────────────────────────────────────────────────
  { d: '2000s', t: 'Music', q: "Who released 'Crazy in Love' in 2003?", a: ['Beyoncé', 'Rihanna', 'Shakira', 'Alicia Keys'] },
  { d: '2000s', t: 'Music', q: "Kelly Clarkson's career started by winning which TV show in 2002?", a: ['American Idol', 'The Voice', 'The X Factor', 'Star Search'] },
  { d: '2000s', t: 'Music', q: "Which rapper starred in the 2002 movie '8 Mile'?", a: ['Eminem', '50 Cent', 'Jay-Z', 'Kanye West'] },
  { d: '2000s', t: 'Music', q: "Which band sang 'Mr. Brightside'?", a: ['The Killers', 'Coldplay', 'Maroon 5', 'Green Day'] },
  { d: '2000s', t: 'Music', q: "Which 2001 Apple device promised '1,000 songs in your pocket'?", a: ['The iPod', 'The iPhone', 'The iPad', 'The Zune'] },

  { d: '2000s', t: 'Movies', q: "In the Harry Potter movies, what is Harry's owl named?", a: ['Hedwig', 'Errol', 'Crookshanks', 'Scabbers'] },
  { d: '2000s', t: 'Movies', q: 'Which green ogre starred in a 2001 DreamWorks movie?', a: ['Shrek', 'The Grinch', 'Mike Wazowski', 'Kermit'] },
  { d: '2000s', t: 'Movies', q: 'Which 2003 Pixar movie follows a clownfish searching for his son?', a: ['Finding Nemo', 'Shark Tale', 'The Little Mermaid', 'Luca'] },
  { d: '2000s', t: 'Movies', q: "Who played Captain Jack Sparrow in 'Pirates of the Caribbean'?", a: ['Johnny Depp', 'Orlando Bloom', 'Brad Pitt', 'Leonardo DiCaprio'] },
  { d: '2000s', t: 'Movies', q: 'Which 2009 movie set on the moon Pandora became the highest-grossing film ever?', a: ['Avatar', 'Titanic', 'The Avengers', 'Star Wars'] },

  { d: '2000s', t: 'TV', q: "In 'The Office' (US), what is the name of the paper company?", a: ['Dunder Mifflin', 'Wernham Hogg', 'Vance Refrigeration', 'Sabre'] },
  { d: '2000s', t: 'TV', q: "Which reality show had contestants 'voted off the island'?", a: ['Survivor', 'Big Brother', 'The Amazing Race', 'Lost'] },
  { d: '2000s', t: 'TV', q: 'Which 2004 show followed plane crash survivors on a mysterious island?', a: ['Lost', 'Survivor', "Gilligan's Island", 'Fringe'] },
  { d: '2000s', t: 'TV', q: 'Where does SpongeBob SquarePants work?', a: ['The Krusty Krab', 'The Chum Bucket', 'Bikini Bottom Burger', 'The Salty Spitoon'] },

  { d: '2000s', t: 'Sports', q: 'Which swimmer won eight gold medals at the 2008 Olympics?', a: ['Michael Phelps', 'Ryan Lochte', 'Mark Spitz', 'Ian Thorpe'] },
  { d: '2000s', t: 'Sports', q: 'Which Boston team ended an 86-year championship drought in 2004?', a: ['Red Sox', 'Celtics', 'Bruins', 'Patriots'] },
  { d: '2000s', t: 'Sports', q: 'Which Jamaican sprinter set a 100-meter world record at the 2008 Olympics?', a: ['Usain Bolt', 'Asafa Powell', 'Yohan Blake', 'Carl Lewis'] },
  { d: '2000s', t: 'Sports', q: "What is Serena Williams' older sister, also a tennis champion, named?", a: ['Venus', 'Vanessa', 'Victoria', 'Valerie'] },

  { d: '2000s', t: 'News', q: 'Which social network did Mark Zuckerberg launch in 2004?', a: ['Facebook', 'MySpace', 'Twitter', 'Friendster'] },
  { d: '2000s', t: 'News', q: 'Which phone did Apple introduce in 2007?', a: ['iPhone', 'BlackBerry', 'iPod Touch', 'Razr'] },
  { d: '2000s', t: 'News', q: 'Which hurricane devastated New Orleans in 2005?', a: ['Katrina', 'Sandy', 'Andrew', 'Harvey'] },
  { d: '2000s', t: 'News', q: 'Which video site was founded in 2005 and bought by Google in 2006?', a: ['YouTube', 'Vimeo', 'Netflix', 'Hulu'] },

  { d: '2000s', t: 'Pop Culture', q: 'Which Nintendo console with motion controls came out in 2006?', a: ['Wii', 'GameCube', 'Switch', 'DS'] },
  { d: '2000s', t: 'Pop Culture', q: 'Which block-building video game was first released in 2009?', a: ['Minecraft', 'Roblox', 'Fortnite', 'Terraria'] },
  { d: '2000s', t: 'Pop Culture', q: "Which social site let you rank your 'Top 8' friends?", a: ['MySpace', 'Facebook', 'Friendster', 'Xanga'] },
  { d: '2000s', t: 'Pop Culture', q: "Which hotel heiress starred in 'The Simple Life'?", a: ['Paris Hilton', 'Kim Kardashian', 'Lindsay Lohan', 'Jessica Simpson'] },

  // ─── 2010s ──────────────────────────────────────────────────────────────────
  { d: '2010s', t: 'Music', q: 'Which 2012 song by Psy was the first YouTube video to reach 1 billion views?', a: ['Gangnam Style', 'Baby', 'Despacito', 'Call Me Maybe'] },
  { d: '2010s', t: 'Music', q: "Which singer had the hits 'Rolling in the Deep' and 'Hello'?", a: ['Adele', 'Sia', 'Lorde', 'Ellie Goulding'] },
  { d: '2010s', t: 'Music', q: "Which Canadian singer was discovered on YouTube and released 'Baby' in 2010?", a: ['Justin Bieber', 'Shawn Mendes', 'The Weeknd', 'Drake'] },
  { d: '2010s', t: 'Music', q: 'Which Lil Nas X song spent a then-record 19 weeks at No. 1 in 2019?', a: ['Old Town Road', 'Despacito', 'Uptown Funk', 'Happy'] },

  { d: '2010s', t: 'Movies', q: "Which 2013 Disney movie features the song 'Let It Go'?", a: ['Frozen', 'Moana', 'Tangled', 'Encanto'] },
  { d: '2010s', t: 'Movies', q: 'Which 2019 Marvel movie wrapped up the Thanos story?', a: ['Avengers: Endgame', 'Avengers: Infinity War', 'Age of Ultron', 'Captain America: Civil War'] },
  { d: '2010s', t: 'Movies', q: "In 'Toy Story 4' (2019), what is the new toy made from a spork called?", a: ['Forky', 'Sporky', 'Spoony', 'Pokey'] },
  { d: '2010s', t: 'Movies', q: "Which 2015 'Star Wars' movie introduced Rey and Finn?", a: ['The Force Awakens', 'The Last Jedi', 'Rogue One', 'The Rise of Skywalker'] },

  { d: '2010s', t: 'TV', q: 'Which HBO show was about the fight for the Iron Throne?', a: ['Game of Thrones', 'The Witcher', 'Vikings', 'The Last Kingdom'] },
  { d: '2010s', t: 'TV', q: 'Which Netflix show is set in Hawkins, Indiana?', a: ['Stranger Things', 'The Umbrella Academy', 'Riverdale', 'Dark'] },
  { d: '2010s', t: 'TV', q: 'Which show followed chemistry teacher Walter White?', a: ['Breaking Bad', 'Ozark', 'Better Call Saul', 'Weeds'] },
  { d: '2010s', t: 'TV', q: "In 'Parks and Recreation', which town's parks department does Leslie Knope work for?", a: ['Pawnee', 'Scranton', 'Eagleton', 'Springfield'] },
  { d: '2010s', t: 'TV', q: 'Which baking competition takes place in a big white tent?', a: ['The Great British Bake Off', 'MasterChef', 'Cupcake Wars', 'Chopped'] },

  { d: '2010s', t: 'Sports', q: 'Which team won the 2016 NBA title after being down 3–1 in the Finals?', a: ['Cleveland Cavaliers', 'Golden State Warriors', 'Miami Heat', 'San Antonio Spurs'] },
  { d: '2010s', t: 'Sports', q: 'Which team won the 2016 World Series to end a 108-year drought?', a: ['Chicago Cubs', 'Cleveland Indians', 'Boston Red Sox', 'San Francisco Giants'] },
  { d: '2010s', t: 'Sports', q: 'Which team won Super Bowl XLVIII in February 2014?', a: ['Seattle Seahawks', 'Denver Broncos', 'New England Patriots', 'Green Bay Packers'] },
  { d: '2010s', t: 'Sports', q: 'Which Trail Blazers guard hit a series-winning buzzer-beater against Oklahoma City in 2019?', a: ['Damian Lillard', 'CJ McCollum', 'Brandon Roy', 'LaMarcus Aldridge'] },
  { d: '2010s', t: 'Sports', q: 'Which country won the 2014 World Cup in Brazil?', a: ['Germany', 'Argentina', 'Brazil', 'Spain'] },

  { d: '2010s', t: 'News', q: 'Which royal couple married in April 2011?', a: ['Prince William and Kate Middleton', 'Prince Harry and Meghan Markle', 'Prince Charles and Camilla', 'Prince Edward and Sophie'] },
  { d: '2010s', t: 'News', q: "In 2016's 'Brexit' vote, the UK chose to leave what?", a: ['The European Union', 'NATO', 'The United Nations', 'The Commonwealth'] },
  { d: '2010s', t: 'News', q: 'Which NASA rover landed on Mars in 2012?', a: ['Curiosity', 'Perseverance', 'Opportunity', 'Sojourner'] },
  { d: '2010s', t: 'News', q: 'The 2014 Ice Bucket Challenge raised money to fight which disease?', a: ['ALS', 'Cancer', 'Diabetes', 'Malaria'] },

  { d: '2010s', t: 'Pop Culture', q: 'Which 2016 phone game had people chasing virtual creatures around town?', a: ['Pokémon Go', 'Angry Birds', 'Candy Crush', 'Clash of Clans'] },
  { d: '2010s', t: 'Pop Culture', q: 'Which battle royale game with 100 players exploded in 2018?', a: ['Fortnite', 'Minecraft', 'Among Us', 'Rocket League'] },
  { d: '2010s', t: 'Pop Culture', q: 'Which spinning toy was a huge 2017 fad?', a: ['The fidget spinner', 'The Pop It', 'The Beyblade', 'The yo-yo'] },
  { d: '2010s', t: 'Pop Culture', q: 'Which dance move, dropping your face into your elbow, was a craze around 2015?', a: ['The dab', 'The floss', 'The Macarena', 'The Nae Nae'] },

  // ─── 2020s ──────────────────────────────────────────────────────────────────
  { d: '2020s', t: 'Music', q: 'Which Taylor Swift tour (2023–24) became the highest-grossing tour ever?', a: ['The Eras Tour', 'The Reputation Tour', 'The 1989 Tour', 'The Red Tour'] },
  { d: '2020s', t: 'Music', q: "Who released 'drivers license' in 2021?", a: ['Olivia Rodrigo', 'Billie Eilish', 'Ariana Grande', 'Doja Cat'] },
  { d: '2020s', t: 'Music', q: "Who sang the huge 2020 hit 'Blinding Lights'?", a: ['The Weeknd', 'Harry Styles', 'Dua Lipa', 'Post Malone'] },
  { d: '2020s', t: 'Music', q: 'Which Doja Cat song became a TikTok dance sensation in 2020?', a: ['Say So', 'Levitating', 'Savage Love', 'Watermelon Sugar'] },
  { d: '2020s', t: 'Music', q: 'Who headlined the Super Bowl LIX halftime show in February 2025?', a: ['Kendrick Lamar', 'Usher', 'Rihanna', 'The Weeknd'] },

  { d: '2020s', t: 'Movies', q: 'In which 2023 movie did Margot Robbie play a famous doll?', a: ['Barbie', 'Polly Pocket', 'Bratz', 'American Girl'] },
  { d: '2020s', t: 'Movies', q: "In 'Top Gun: Maverick' (2022), what is Maverick's real name?", a: ['Pete Mitchell', 'Nick Bradshaw', 'Tom Kazansky', 'Bradley Bradshaw'] },
  { d: '2020s', t: 'Movies', q: "Which 2021 Disney movie has the song 'We Don't Talk About Bruno'?", a: ['Encanto', 'Coco', 'Luca', 'Turning Red'] },
  { d: '2020s', t: 'Movies', q: 'In which 2024 movie musical did Ariana Grande play Glinda?', a: ['Wicked', 'Mean Girls', 'Aladdin', 'Matilda'] },
  { d: '2020s', t: 'Movies', q: 'Which 2023 Christopher Nolan movie is about the father of the atomic bomb?', a: ['Oppenheimer', 'Tenet', 'Interstellar', 'Dunkirk'] },

  { d: '2020s', t: 'TV', q: "Which 2021 South Korean Netflix show featured deadly versions of kids' games?", a: ['Squid Game', 'Alice in Borderland', 'Kingdom', 'Sweet Home'] },
  { d: '2020s', t: 'TV', q: 'Which show follows a Kansas football coach who ends up coaching soccer in England?', a: ['Ted Lasso', 'Shrinking', 'The Morning Show', 'Welcome to Wrexham'] },
  { d: '2020s', t: 'TV', q: "Which 'Star Wars' show introduced Grogu, aka 'Baby Yoda'?", a: ['The Mandalorian', 'Andor', 'The Book of Boba Fett', 'Ahsoka'] },
  { d: '2020s', t: 'TV', q: "On the kids' show 'Bluey', what kind of dog is Bluey?", a: ['Blue Heeler', 'Border Collie', 'Kelpie', 'Australian Shepherd'] },
  { d: '2020s', t: 'TV', q: 'Which sitcom is set at a public elementary school in Philadelphia?', a: ['Abbott Elementary', 'The Bear', 'Young Sheldon', 'Ted Lasso'] },

  { d: '2020s', t: 'Sports', q: 'Which team won Super Bowl LVIII in February 2024?', a: ['Kansas City Chiefs', 'San Francisco 49ers', 'Philadelphia Eagles', 'Buffalo Bills'] },
  { d: '2020s', t: 'Sports', q: 'Which country won the 2022 World Cup in Qatar?', a: ['Argentina', 'France', 'Brazil', 'Croatia'] },
  { d: '2020s', t: 'Sports', q: 'Which pop star was often shown cheering for Travis Kelce at Chiefs games in 2023?', a: ['Taylor Swift', 'Selena Gomez', 'Beyoncé', 'Ariana Grande'] },
  { d: '2020s', t: 'Sports', q: 'Which city hosted the 2024 Summer Olympics?', a: ['Paris', 'Los Angeles', 'Tokyo', 'London'] },
  { d: '2020s', t: 'Sports', q: 'Which team won Super Bowl LIX in February 2025?', a: ['Philadelphia Eagles', 'Kansas City Chiefs', 'Buffalo Bills', 'Detroit Lions'] },

  { d: '2020s', t: 'News', q: 'Which video meeting app became a household name in 2020?', a: ['Zoom', 'Skype', 'FaceTime', 'Slack'] },
  { d: '2020s', t: 'News', q: 'Which NASA space telescope launched on Christmas Day 2021?', a: ['James Webb', 'Hubble', 'Kepler', 'Chandra'] },
  { d: '2020s', t: 'News', q: 'Which little helicopter made the first powered flight on another planet, in 2021?', a: ['Ingenuity', 'Perseverance', 'Curiosity', 'Spirit'] },
  { d: '2020s', t: 'News', q: 'In what year was King Charles III crowned?', a: ['2023', '2021', '2022', '2024'] },
  { d: '2020s', t: 'News', q: 'Which AI chatbot, released in November 2022, quickly became famous?', a: ['ChatGPT', 'Siri', 'Alexa', 'Cortana'] },

  { d: '2020s', t: 'Pop Culture', q: 'Which short-video app took off with dance trends in 2020?', a: ['TikTok', 'Vine', 'Snapchat', 'Instagram'] },
  { d: '2020s', t: 'Pop Culture', q: 'Which game about crewmates and impostors blew up in 2020?', a: ['Among Us', 'Fall Guys', 'Fortnite', 'Roblox'] },
  { d: '2020s', t: 'Pop Culture', q: 'Which daily word-guessing game with six tries went viral in early 2022?', a: ['Wordle', 'Spelling Bee', 'Connections', 'Words With Friends'] },
  { d: '2020s', t: 'Pop Culture', q: 'Which Stanley product became a must-have trend in 2023?', a: ['The Quencher tumbler', 'A camping lantern', 'A cooler', 'A lunchbox'] },
];

module.exports = { TRIVIA };
