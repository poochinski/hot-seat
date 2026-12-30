// Team Huddle prompts: "name as many as you can". Each answer can list other ways
// people might type it (alias). Matching also forgives "the", plurals and one typo.

const HUDDLE = [
  {
    d: "'60s", t: 'Music', prompt: "Name the Beatles' studio albums",
    answers: [
      { a: 'Please Please Me' }, { a: 'With the Beatles' }, { a: "A Hard Day's Night", alias: ['hard days night'] },
      { a: 'Beatles for Sale' }, { a: 'Help!', alias: ['help'] }, { a: 'Rubber Soul' }, { a: 'Revolver' },
      { a: "Sgt. Pepper's Lonely Hearts Club Band", alias: ['sgt pepper', 'sergeant pepper', 'sgt peppers', 'lonely hearts club band'] },
      { a: 'Magical Mystery Tour' }, { a: 'The White Album', alias: ['white album', 'the beatles'] },
      { a: 'Yellow Submarine' }, { a: 'Abbey Road' }, { a: 'Let It Be' },
    ],
  },
  {
    d: "'60s", t: 'TV', prompt: "Name the seven castaways on 'Gilligan's Island'",
    answers: [
      { a: 'Gilligan' }, { a: 'The Skipper', alias: ['skipper', 'jonas grumby'] },
      { a: 'Thurston Howell III', alias: ['mr howell', 'thurston', 'thurston howell'] },
      { a: 'Lovey Howell', alias: ['mrs howell', 'lovey', 'eunice'] }, { a: 'Ginger', alias: ['ginger grant'] },
      { a: 'The Professor', alias: ['professor', 'roy hinkley'] }, { a: 'Mary Ann', alias: ['maryann', 'mary ann summers'] },
    ],
  },
  {
    d: "'70s", t: 'TV', prompt: "Name the nine people in 'The Brady Bunch' household",
    answers: [
      { a: 'Mike' }, { a: 'Carol' }, { a: 'Greg' }, { a: 'Marcia' }, { a: 'Peter' },
      { a: 'Jan' }, { a: 'Bobby' }, { a: 'Cindy' }, { a: 'Alice', alias: ['alice nelson'] },
    ],
  },
  {
    d: "'70s", t: 'Movies', prompt: "Name the nine 'Star Wars' episode movies",
    answers: [
      { a: 'The Phantom Menace', alias: ['phantom menace', 'episode 1'] },
      { a: 'Attack of the Clones', alias: ['attack of clones', 'episode 2'] },
      { a: 'Revenge of the Sith', alias: ['episode 3'] },
      { a: 'A New Hope', alias: ['new hope', 'star wars', 'episode 4'] },
      { a: 'The Empire Strikes Back', alias: ['empire strikes back', 'episode 5'] },
      { a: 'Return of the Jedi', alias: ['episode 6'] },
      { a: 'The Force Awakens', alias: ['episode 7'] },
      { a: 'The Last Jedi', alias: ['episode 8'] },
      { a: 'The Rise of Skywalker', alias: ['rise of skywalker', 'episode 9'] },
    ],
  },
  {
    d: "'70s", t: 'News', prompt: 'Name the 12 Apollo astronauts who walked on the moon (last names are fine)',
    secs: 75,
    answers: [
      { a: 'Neil Armstrong', alias: ['armstrong'] }, { a: 'Buzz Aldrin', alias: ['aldrin'] },
      { a: 'Pete Conrad', alias: ['conrad'] }, { a: 'Alan Bean', alias: ['bean'] },
      { a: 'Alan Shepard', alias: ['shepard'] }, { a: 'Edgar Mitchell', alias: ['mitchell'] },
      { a: 'David Scott', alias: ['scott'] }, { a: 'James Irwin', alias: ['irwin', 'jim irwin'] },
      { a: 'John Young', alias: ['young'] }, { a: 'Charlie Duke', alias: ['duke'] },
      { a: 'Gene Cernan', alias: ['cernan'] }, { a: 'Harrison Schmitt', alias: ['schmitt', 'jack schmitt'] },
    ],
  },
  {
    d: "'80s", t: 'Music', prompt: "Name the songs on Michael Jackson's 'Thriller' album",
    answers: [
      { a: "Wanna Be Startin' Somethin'", alias: ['wanna be starting something', 'wanna be startin somethin'] },
      { a: 'Baby Be Mine' }, { a: 'The Girl Is Mine', alias: ['girl is mine'] }, { a: 'Thriller' },
      { a: 'Beat It' }, { a: 'Billie Jean', alias: ['billy jean'] }, { a: 'Human Nature' },
      { a: 'P.Y.T. (Pretty Young Thing)', alias: ['pyt', 'pretty young thing'] }, { a: 'The Lady in My Life', alias: ['lady in my life'] },
    ],
  },
  {
    d: "'90s", t: 'TV', prompt: "Name the six main 'Friends'",
    secs: 45,
    answers: [
      { a: 'Rachel', alias: ['rachel green'] }, { a: 'Monica', alias: ['monica geller'] },
      { a: 'Phoebe', alias: ['phoebe buffay'] }, { a: 'Joey', alias: ['joey tribbiani'] },
      { a: 'Chandler', alias: ['chandler bing'] }, { a: 'Ross', alias: ['ross geller'] },
    ],
  },
  {
    d: "'90s", t: 'Sports', prompt: 'Name every team that won a Super Bowl played in the 1990s',
    secs: 60,
    answers: [
      { a: 'San Francisco 49ers', alias: ['49ers', 'niners', 'forty niners', 'san francisco'] },
      { a: 'New York Giants', alias: ['giants', 'ny giants'] },
      { a: 'Washington Redskins', alias: ['redskins', 'washington', 'commanders', 'washington commanders'] },
      { a: 'Dallas Cowboys', alias: ['cowboys', 'dallas'] },
      { a: 'Green Bay Packers', alias: ['packers', 'green bay'] },
      { a: 'Denver Broncos', alias: ['broncos', 'denver'] },
    ],
  },
  {
    d: '2000s', t: 'Movies', prompt: 'Name the Pixar movies released from 1995 to 2010',
    answers: [
      { a: 'Toy Story' }, { a: "A Bug's Life", alias: ['bugs life'] }, { a: 'Toy Story 2', alias: ['toy story two'] },
      { a: 'Monsters, Inc.', alias: ['monsters inc', 'monsters incorporated'] }, { a: 'Finding Nemo' },
      { a: 'The Incredibles', alias: ['incredibles'] }, { a: 'Cars' }, { a: 'Ratatouille' },
      { a: 'WALL-E', alias: ['walle', 'wall e'] }, { a: 'Up' }, { a: 'Toy Story 3', alias: ['toy story three'] },
    ],
  },
  {
    d: '2000s', t: 'TV', prompt: "Name employees of Dunder Mifflin Scranton from 'The Office' (first or last name)",
    answers: [
      { a: 'Michael Scott', alias: ['michael'] }, { a: 'Dwight Schrute', alias: ['dwight', 'schrute'] },
      { a: 'Jim Halpert', alias: ['jim', 'halpert'] }, { a: 'Pam Beesly', alias: ['pam', 'beesly', 'pam halpert'] },
      { a: 'Ryan Howard', alias: ['ryan'] }, { a: 'Andy Bernard', alias: ['andy', 'bernard'] },
      { a: 'Angela Martin', alias: ['angela'] }, { a: 'Kevin Malone', alias: ['kevin', 'malone'] },
      { a: 'Oscar Martinez', alias: ['oscar', 'martinez'] }, { a: 'Stanley Hudson', alias: ['stanley', 'hudson'] },
      { a: 'Phyllis Vance', alias: ['phyllis', 'phyllis lapin'] }, { a: 'Meredith Palmer', alias: ['meredith'] },
      { a: 'Creed Bratton', alias: ['creed', 'bratton'] }, { a: 'Kelly Kapoor', alias: ['kelly', 'kapoor'] },
      { a: 'Toby Flenderson', alias: ['toby', 'flenderson'] }, { a: 'Darryl Philbin', alias: ['darryl', 'daryl', 'philbin'] },
      { a: 'Erin Hannon', alias: ['erin', 'hannon'] }, { a: 'Holly Flax', alias: ['holly', 'flax'] },
      { a: 'Roy Anderson', alias: ['roy'] }, { a: 'Gabe Lewis', alias: ['gabe'] },
    ],
  },
  {
    d: '2010s', t: 'TV', prompt: "Name the Stark children from 'Game of Thrones' (Jon Snow counts)",
    secs: 45,
    answers: [
      { a: 'Robb', alias: ['rob', 'robb stark'] }, { a: 'Sansa', alias: ['sansa stark'] },
      { a: 'Arya', alias: ['arya stark'] }, { a: 'Bran', alias: ['brandon', 'bran stark'] },
      { a: 'Rickon', alias: ['rickon stark'] }, { a: 'Jon Snow', alias: ['jon', 'john snow'] },
    ],
  },
  {
    d: '2010s', t: 'Pop Culture', prompt: 'Name the Kardashian and Jenner sisters',
    secs: 45,
    answers: [
      { a: 'Kourtney', alias: ['courtney'] }, { a: 'Kim' }, { a: 'Khloé', alias: ['khloe', 'chloe'] },
      { a: 'Kendall', alias: ['kendal'] }, { a: 'Kylie', alias: ['kylie jenner'] },
    ],
  },
  {
    d: '2020s', t: 'Music', prompt: "Name Taylor Swift's studio albums",
    answers: [
      { a: 'Taylor Swift', alias: ['self titled', 'debut'] }, { a: 'Fearless' }, { a: 'Speak Now' }, { a: 'Red' },
      { a: '1989', alias: ['nineteen eighty nine'] }, { a: 'Reputation', alias: ['rep'] }, { a: 'Lover' },
      { a: 'Folklore' }, { a: 'Evermore' }, { a: 'Midnights' },
      { a: 'The Tortured Poets Department', alias: ['tortured poets', 'ttpd', 'tortured poets department'] },
      { a: 'The Life of a Showgirl', alias: ['life of a showgirl', 'showgirl'] },
    ],
  },
  {
    d: '2020s', t: 'Sports', prompt: 'Name all 32 NFL teams (team names are fine)',
    secs: 100,
    answers: [
      { a: 'Cardinals', alias: ['arizona cardinals'] }, { a: 'Falcons', alias: ['atlanta falcons'] },
      { a: 'Ravens', alias: ['baltimore ravens'] }, { a: 'Bills', alias: ['buffalo bills'] },
      { a: 'Panthers', alias: ['carolina panthers'] }, { a: 'Bears', alias: ['chicago bears'] },
      { a: 'Bengals', alias: ['cincinnati bengals'] }, { a: 'Browns', alias: ['cleveland browns'] },
      { a: 'Cowboys', alias: ['dallas cowboys'] }, { a: 'Broncos', alias: ['denver broncos'] },
      { a: 'Lions', alias: ['detroit lions'] }, { a: 'Packers', alias: ['green bay packers'] },
      { a: 'Texans', alias: ['houston texans'] }, { a: 'Colts', alias: ['indianapolis colts'] },
      { a: 'Jaguars', alias: ['jacksonville jaguars', 'jags'] }, { a: 'Chiefs', alias: ['kansas city chiefs'] },
      { a: 'Raiders', alias: ['las vegas raiders', 'oakland raiders'] }, { a: 'Chargers', alias: ['los angeles chargers', 'la chargers'] },
      { a: 'Rams', alias: ['los angeles rams', 'la rams'] }, { a: 'Dolphins', alias: ['miami dolphins'] },
      { a: 'Vikings', alias: ['minnesota vikings'] }, { a: 'Patriots', alias: ['new england patriots', 'pats'] },
      { a: 'Saints', alias: ['new orleans saints'] }, { a: 'Giants', alias: ['new york giants', 'ny giants'] },
      { a: 'Jets', alias: ['new york jets', 'ny jets'] }, { a: 'Eagles', alias: ['philadelphia eagles'] },
      { a: 'Steelers', alias: ['pittsburgh steelers'] }, { a: '49ers', alias: ['san francisco 49ers', 'niners', 'forty niners'] },
      { a: 'Seahawks', alias: ['seattle seahawks', 'hawks'] }, { a: 'Buccaneers', alias: ['tampa bay buccaneers', 'bucs'] },
      { a: 'Titans', alias: ['tennessee titans'] }, { a: 'Commanders', alias: ['washington commanders'] },
    ],
  },
];

module.exports = { HUDDLE };
