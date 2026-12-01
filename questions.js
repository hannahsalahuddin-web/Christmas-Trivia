// Edit the questions here. `a` is the index (0-3) of the correct option.
// The correct answers stay on the server and are never sent to the browser
// until a player has submitted.
export const QUESTIONS = [
  { q: "Which country is credited with starting the Christmas tree tradition?", o: ["Germany", "Canada", "Italy", "Sweden"], a: 0 },
  { q: "How many reindeer pull Santa’s sleigh, not counting Rudolph?", o: ["6", "8", "9", "12"], a: 1 },
  { q: "What is the traditional Filipino star-shaped Christmas lantern called?", o: ["Parol", "Salakot", "Banderitas", "Tinikling"], a: 0 },
  { q: "What is the series of nine dawn masses before Christmas in the Philippines called?", o: ["Salubong", "Simbang Gabi", "Pasyon", "Flores de Mayo"], a: 1 },
  { q: "Which Dickens character famously says “Bah! Humbug!”?", o: ["Bob Cratchit", "Jacob Marley", "Ebenezer Scrooge", "Tiny Tim"], a: 2 },
  { q: "What do the Three Wise Men bring to baby Jesus?", o: ["Gold, frankincense and myrrh", "Silver, spices and silk", "Gold, incense and wine", "Frankincense, bread and oil"], a: 0 },
  { q: "On the first day of Christmas, my true love gave to me…", o: ["Two turtle doves", "A golden ring", "A partridge in a pear tree", "Three French hens"], a: 2 },
  { q: "Which movie features a boy named Kevin McCallister left home alone?", o: ["Elf", "Home Alone", "The Santa Clause", "Jingle All the Way"], a: 1 },
  { q: "Who wrote the music for the ballet “The Nutcracker”?", o: ["Mozart", "Beethoven", "Tchaikovsky", "Vivaldi"], a: 2 },
  { q: "The poinsettia, a popular Christmas plant, is native to which country?", o: ["Mexico", "Finland", "Brazil", "Australia"], a: 0 },
  { q: "Who created the Grinch?", o: ["Roald Dahl", "Dr. Seuss", "Hans Christian Andersen", "Clement Moore"], a: 1 },
  { q: "Which singer made the best-selling single “White Christmas” famous?", o: ["Frank Sinatra", "Elvis Presley", "Bing Crosby", "Nat King Cole"], a: 2 },
  { q: "What is the Filipino Christmas Eve midnight feast called?", o: ["Salu-salo", "Noche Buena", "Handaan", "Media Noche"], a: 1 },
  { q: "Which plant is traditionally hung overhead for a Christmas kiss?", o: ["Holly", "Ivy", "Mistletoe", "Pine"], a: 2 },
  { q: "Who stars as Buddy in the movie “Elf”?", o: ["Jim Carrey", "Will Ferrell", "Tim Allen", "Steve Martin"], a: 1 },
];

export function publicQuestions() {
  return QUESTIONS.map(({ q, o }) => ({ q, o }));
}

export function scoreAnswers(answers) {
  return answers.reduce((n, a, i) => n + (QUESTIONS[i] && a === QUESTIONS[i].a ? 1 : 0), 0);
}
