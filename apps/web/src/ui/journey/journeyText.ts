import { AREA_INFO, type AreaId, type JourneyStep } from '@es/shared';
import { t, tk } from '../../i18n';

/**
 * What each journey step says (learner's language) and the English line it practises. Keys go through the
 * translations (tk / t), so `pnpm --filter @es/api i18n:translate` translates them.
 */
interface Text {
  title: string;
  how: string;
  /** an English sentence to try (spoken with 🔊) */
  say?: string;
}
const MAIN: Record<string, Text> = {
  'm01-hello': { title: tk('Hello, English Street!'), how: tk('Find Priya at the Tourist Info desk and talk to her.'), say: 'Hello! Where is the café, please?' },
  'm02-coffee': { title: tk('Your first coffee'), how: tk('Go to the café and finish a conversation with the barista: order a drink and pay.'), say: "I'd like a latte, please." },
  'm03-look': { title: tk('A new look'), how: tk('Change your character: try on clothes in the clothes shop, or open Character and save a new look.'), say: 'Can I try this on?' },
  'm04-shopping': { title: tk('Going shopping'), how: tk('Get a shopping list at the supermarket, find everything on the shelves and pay at the checkout.'), say: 'Two bottles of milk, please.' },
  'm05-dinner': { title: tk('Dinner time'), how: tk('Sit at a table in the restaurant, order from the waiter, eat, then ask for the bill and pay.'), say: 'Could I have the bill, please?' },
  'm06-chef': { title: tk('Little chef'), how: tk('Go into the restaurant kitchen (behind the bar) and cook a dish: read each step and use the right place.'), say: 'Chop the tomatoes.' },
  'm07-friend': { title: tk('Speak up!'), how: tk('Tap Start, listen to 5 short sentences and say each one into the microphone.'), say: 'Nice to meet you!' },
  'm08-river': { title: tk('Across the river'), how: tk('Take the ferry at the pier, or hire a boat at the boat kiosk by the river.'), say: 'When does the next ferry leave?' },
  'm09-hotel': { title: tk('A night at the hotel'), how: tk('In the Riverside Hotel panel, play Take a booking or Be a guest. Or check in at reception, find your room and check out.'), say: "I'd like to check in, please." },
  'm10-sports': { title: tk('Sports day'), how: tk('Play a game at the sports park: football, hoops, a race or "Coach says".'), say: 'Pass the ball!' },
  'm11-book': { title: tk('Bookworm'), how: tk('Read a chapter of a book in the library (in the cinema) and answer the questions.'), say: 'What happens next?' },
  'm12-citizen': { title: tk('English Street citizen'), how: tk('Collect 6 area stamps in your passport.') },
};
const DAILY: Record<string, Text> = {
  'd-listen': { title: tk('Listening: 6 questions'), how: tk('Listen to sentences from the street and pick what you heard or the missing word.') },
  'd-shadow': { title: tk('Shadowing: say 5 sentences'), how: tk('Listen to a sentence, then say it the same way into the microphone.') },
  'd-quest': { title: tk('Finish a conversation quest'), how: tk('Talk to any shopkeeper and finish one of their quests.') },
  'd-cards': { title: tk('Open 5 word cards'), how: tk('Tap things in any area to open their word cards.') },
  'd-fish': { title: tk('Catch 2 fish'), how: tk('Go fishing at the end of a boat pier on the river.') },
  'd-cook': { title: tk('Cook a dish'), how: tk('Cook something in the restaurant kitchen.') },
  'd-read': { title: tk('Read a chapter'), how: tk('Read a chapter of a book and answer the questions.') },
  'd-chat': { title: tk('Say hello to 3 shopkeepers'), how: tk('Walk up to any 3 shopkeepers or helpers and talk to them.') },
  'd-till': { title: tk('Pay at the supermarket checkout'), how: tk('Fill a trolley with your shopping list, pay Sam and check your change.') },
  'd-movie': { title: tk('Watch a film'), how: tk('Sit in Screen 1 at Star Cinema, watch the film and answer the questions.') },
  'd-class': { title: tk('Go to a class'), how: tk('Sit in the classroom at Maple School when the bell rings and answer the questions.') },
  'd-doctor': { title: tk('See a doctor'), how: tk('Check in at the hospital reception, see Dr. Chen and get your medicine at the pharmacy.') },
  'd-zoo-feed': { title: tk('Feed the zoo animals'), how: tk('Take the feeding list by the zookeeper hut and give each animal the right food.') },
  'd-farmhand': { title: tk('Help on the farm'), how: tk('Milk the cow or collect the eggs at Green Valley Farm.') },
  'd-room': { title: tk('Decorate your room'), how: tk('Go to My room by the house, buy a piece of furniture and put it in your room.') },
  'd-train': { title: tk('Take the train'), how: tk('Buy the right ticket at the station machine and ride the train.') },
  'd-sport': { title: tk('Play a sports game'), how: tk('Football, hoops, a race or "Coach says" at the sports park.') },
  'd-hug': { title: tk('Hug a pet'), how: tk('Walk up to a cat or a dog and give it a hug.') },
  'd-quiz': { title: tk('Pass an area quiz'), how: tk('Open an area guide (G) and take its quiz.') },
  'd-farm': { title: tk('Harvest on the farm'), how: tk('Plant seeds in your own farm (MY FARM gate at Green Valley Farm), wait, and harvest them.') },
};
/** Area tasks: by the part after the area in the id. */
const AREA: Record<string, Text> = {
  register: { title: tk('Register for a career'), how: tk('Go to the career desk in the Career Centre, fill in the form and sign it.'), say: "I'd like to work in IT." },
  cards: { title: tk('Learn 5 words here'), how: tk('Tap things in this area to open 5 word cards.') },
  quiz: { title: tk('Pass the area quiz'), how: tk("Open the area guide and take the quiz.") },
  keeper: { title: tk('Help the zookeeper'), how: tk('Finish a conversation quest with the zookeeper.') },
  grocer: { title: tk('Talk to the grocer'), how: tk('Pay Sam at the checkout after your shopping, or finish a conversation quest with Sam.') },
  mum: { title: tk('Talk to Mum'), how: tk('Finish a conversation quest with Mum at home.') },
  teacher: { title: tk('Go to class'), how: tk('Finish a conversation quest with the teacher.') },
  stylist: { title: tk('Talk to the stylist'), how: tk('Finish a conversation quest in the clothes shop.') },
  usher: { title: tk('At the cinema'), how: tk('Finish a conversation quest with the usher.') },
  master: { title: tk('Ask the station master'), how: tk('Finish a conversation quest at the station.') },
  doctor: { title: tk('See the doctor'), how: tk('Finish a conversation quest with the doctor.') },
  plant: { title: tk('Plant a seed'), how: tk('Plant something in your own farm: go through the MY FARM gate at Green Valley Farm.') },
  harvest: { title: tk('Harvest your crop'), how: tk('Harvest something you planted.') },
  visit: { title: tk("Visit a friend's farm"), how: tk("Visit another player's own farm (open your Friends list).") },
  order: { title: tk('Order a meal'), how: tk('Sit at a table and order from the waiter.') },
  cook: { title: tk('Cook in the kitchen'), how: tk('Cook a dish in the restaurant kitchen.') },
  tip: { title: tk('Leave a tip'), how: tk('Pay the bill with a 10, 15 or 20% tip and work out the right total.') },
  list: { title: tk('Shop from a list'), how: tk('Buy everything on a shopping list and pay.') },
  shelf: { title: tk('A book for your shelf'), how: tk('Buy a book in the library: it goes on your bookshelf at home.') },
  outfit: { title: tk('Save an outfit'), how: tk('Try on clothes and save a new outfit.') },
  read: { title: tk('Read in the library'), how: tk('Read a chapter of a book and answer the questions.') },
  tickets: { title: tk('Buy the right ticket'), how: tk('Buy train tickets at the ticket office.') },
  pharmacy: { title: tk('At the pharmacy'), how: tk('Get the right medicine at the pharmacy.') },
  checkin: { title: tk('Check in'), how: tk('Check in at the hotel reception, or play Take a booking in the Riverside Hotel panel.') },
  service: { title: tk('Room service'), how: tk('Call room service from your room, or play Be a guest in the Riverside Hotel panel.') },
  checkout: { title: tk('Check out'), how: tk('Check out at reception and check your bill.') },
  goal: { title: tk('Score a goal'), how: tk('Join a football team and score a goal.') },
  hoops: { title: tk('Shoot some hoops'), how: tk('Play hoops on the basketball court.') },
  coach: { title: tk('Play "Coach says"'), how: tk('Do what Coach says, but only when he says "Coach says"!') },
  ferry: { title: tk('Take the ferry'), how: tk('Board the ferry at a ferry pier when it is docked.') },
  row: { title: tk('Row a boat'), how: tk('Hire a boat at the kiosk, or get in as a passenger.') },
  fish: { title: tk('Catch 3 fish'), how: tk('Go fishing at the end of a boat pier.') },
};

/** "A day in English Street": morning to night. */
const STORY: Record<string, Text> = {
  's1-morning': { title: tk('Good morning!'), how: tk('Start your day at the café: say good morning to Maya, the barista.'), say: 'Good morning! A coffee, please.' },
  's2-work-it': { title: tk('The bus to work'), how: tk('Take a bus from any bus stop to the Career Centre, where the IT team works.'), say: 'Does this bus go to the Career Centre?' },
  's2-work-nurse': { title: tk('The bus to work'), how: tk('Take a bus from any bus stop to City Hospital, where you work as a nurse.'), say: 'Does this bus go to the hospital?' },
  's2-bus': { title: tk('The bus to school'), how: tk('Take a bus from any bus stop to Maple School.'), say: 'Does this bus go to the school?' },
  's3-class': { title: tk('Lesson time'), how: tk('Sit in the classroom when the bell rings, listen and answer the questions.'), say: 'Can I answer, please?' },
  's4-lunch': { title: tk('Lunch break'), how: tk('Have lunch at the restaurant: sit down and order a meal.'), say: "I'd like the soup of the day, please." },
  's5-shopping': { title: tk('Afternoon shopping'), how: tk('Buy what is on a shopping list at the supermarket and pay.'), say: 'Where can I find the milk?' },
  's6-play': { title: tk('Play time'), how: tk('Play a game at the sports park, or help at the zoo or the farm.'), say: "Let's play football!" },
  's7-film': { title: tk('An evening film'), how: tk('Watch a film in Screen 1 at Star Cinema and answer the questions.'), say: 'Two tickets for the seven o\'clock show, please.' },
  's8-night': { title: tk('Good night!'), how: tk('Go home to My room (or check in at the hotel) at the end of the day.'), say: 'Good night! See you tomorrow.' },
};

/** Career tasks (after registering at the Career Centre), by the part after "c-<job>-". */
const CAREER: Record<string, Text> = {
  helpdesk: { title: tk('Help desk: pass a round'), how: tk('In the Career desk panel, play Help desk and answer 3 of 5 colleagues well.'), say: 'Have you tried restarting it?' },
  bug: { title: tk('Bug hunt: pass a round'), how: tk('In the Career desk panel, play Bug hunt and find 3 of 5 wrong words.'), say: "The Pay button doesn't work." },
  standup: { title: tk('Stand-up: pass a round'), how: tk('In the Career desk panel, play Stand-up meeting and put 3 of 5 sentences in order.'), say: 'Yesterday I fixed two bugs.' },
  words: { title: tk('Learn 8 work words'), how: tk('Open 8 word cards in the Career Centre guide (Work words).') },
  firstday: { title: tk('First day in the IT team'), how: tk('Talk to Ken, the team lead in the IT office, and finish a conversation with him.'), say: 'What should I do first?' },
  overtime: { title: tk('Busy week: pass 6 IT games'), how: tk('Play any of the 3 games above (Help desk, Bug hunt, Stand-up meeting) and get 3 of 5 right. Each round you pass counts: 6 in all.') },
  interview: { title: tk('Job interview'), how: tk('Talk to Grace at the career desk and finish a conversation with her: practise a job interview.'), say: "I'm interested in IT because I enjoy solving problems." },
  // 🩺 nurse (full ids: the parts after "c-<job>-" are the same as IT's)
  'c-nurse-ward': { title: tk('Ward round: pass a round'), how: tk('In the Career desk panel (Nurse), play Ward round and answer 3 of 5 patients well.'), say: 'On a scale of 0 to 10, how bad is the pain?' },
  'c-nurse-chart': { title: tk('Patient chart: pass a round'), how: tk('In the Career desk panel (Nurse), play Patient chart and find 3 of 5 wrong words.'), say: 'She is allergic to penicillin.' },
  'c-nurse-handover': { title: tk('Shift handover: pass a round'), how: tk('In the Career desk panel (Nurse), play Shift handover and put 3 of 5 sentences in order.'), say: 'He needs his tablets at two.' },
  'c-nurse-words': { title: tk('Learn 8 hospital words'), how: tk('Open 8 word cards in the City Hospital guide.') },
  'c-nurse-firstday': { title: tk('First shift on the ward'), how: tk('Talk to Amara, the head nurse at City Hospital, and finish a conversation with her.'), say: "Hi, I'm the new nurse." },
  'c-nurse-overtime': { title: tk('Busy week: pass 6 nurse games'), how: tk('Play any of the 3 games above (Ward round, Patient chart, Shift handover) and get 3 of 5 right. Each round you pass counts: 6 in all.') },
  'c-nurse-interview': { title: tk('Nurse job interview'), how: tk('Talk to Grace at the career desk and practise the nurse job interview with her.'), say: 'I want to be a nurse because I like caring for people.' },
};

// career and rank names (shared/journey.ts CAREER_INFO, CAREER_SOON, CAREER_RANKS), shown with t()
void [tk('IT'), tk('Nurse'), tk('Chef'), tk('Designer'), tk('Teacher'), tk('Intern'), tk('Junior'), tk('Developer'), tk('Senior'), tk('Tech Lead'), tk('Student Nurse'), tk('Junior Nurse'), tk('Staff Nurse'), tk('Senior Nurse'), tk('Head Nurse'), tk('Talk to Ken, the team lead'), tk('Talk to Amara, the head nurse'), tk('Another job')];

const BONUS: Record<string, Text> = {
  'b-install-app': { title: tk('Install the game on your phone'), how: tk('Add English Street to your home screen, then open it from there.') },
};

export function stepText(s: JourneyStep): { title: string; how: string; say?: string } {
  const pick = s.kind === 'bonus' ? BONUS[s.id] : s.kind === 'main' ? MAIN[s.id] : s.kind === 'daily' ? DAILY[s.id] : s.kind === 'story' ? STORY[s.id] : s.kind === 'career' ? (CAREER[s.id] ?? CAREER[s.id.split('-').slice(2).join('-')]) : AREA[s.id.split('-').slice(2).join('-')];
  return pick ? { title: t(pick.title), how: t(pick.how), say: pick.say } : { title: s.id, how: '' };
}
export function areaName(a: AreaId | 'river') {
  return a === 'river' ? { icon: '🚣', name: 'River' } : { icon: AREA_INFO[a].icon, name: AREA_INFO[a].name };
}
