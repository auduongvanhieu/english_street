import type { CareerId } from '@es/shared';
import { tk } from '../../../i18n';

/**
 * What the Career Centre games say, per job (Career.tsx draws them with careerGames.tsx). Every job has three solo
 * games, reported as `career_<job>_<game>_done {pass}` (ids in shared/journey.ts CAREER_GAMES):
 *  - choice: someone says something, pick the right and polite answer;
 *  - word: tap the one wrong word in a work sentence;
 *  - order: put the words of a sentence in order (stand-up / handover).
 * Item ids are words of the Career Centre content (packages/quests/content/areas/career.yaml).
 */
export type Kind = 'ok' | 'fix' | 'rude' | 'grammar';
export interface Ticket {
  icon: string;
  who: string;
  /** what they say (a tk() key: translated under the English) */
  en: string;
  options: [string, Kind][];
  item: string;
}
/** [sentence, index of the wrong word, the right word, item id] */
export type WrongWordItem = [string, number, string, string];
/** [part (key of the game's parts), sentence, item id] */
export type OrderItem = [string, string, string];

export type CareerGame =
  | { type: 'choice'; id: string; icon: string; title: string; desc: string; color: string; count: string; ask: string; tips: Record<Exclude<Kind, 'ok'>, string>; ok: string; items: Ticket[] }
  | { type: 'word'; id: string; icon: string; title: string; desc: string; color: string; count: string; ask: string; items: WrongWordItem[] }
  | { type: 'order'; id: string; icon: string; title: string; desc: string; color: string; count: string; speaker: string; parts: Record<string, string>; items: OrderItem[] };

// ---------------------------------------------------------------- 💻 IT
const IT_TICKETS: Ticket[] = [
  {
    icon: '🔑',
    who: 'Anna',
    en: tk("I can't log in. It says my password is wrong."),
    options: [
      ["No problem. I'll reset your password and send you a link by email.", 'ok'],
      ['Please restart the printer.', 'fix'],
      ['You must to change the password.', 'grammar'],
    ],
    item: 'password',
  },
  {
    icon: '🐢',
    who: 'Tom',
    en: tk('My computer is very slow today.'),
    options: [
      ["Let's close the programs you don't need and restart the computer.", 'ok'],
      ['Buy a new keyboard.', 'fix'],
      ['Slow computer is not my problem.', 'rude'],
    ],
    item: 'restart',
  },
  {
    icon: '🖨️',
    who: 'Lucy',
    en: tk("The printer doesn't print my document."),
    options: [
      ["Let's check that the printer has paper and is connected to the network.", 'ok'],
      ['Delete the document and write it again.', 'fix'],
      ['The printer are broken always.', 'grammar'],
    ],
    item: 'printer',
  },
  {
    icon: '📶',
    who: 'Sam',
    en: tk("I can't connect to the Wi-Fi."),
    options: [
      ['Click the Wi-Fi icon, choose "Office" and type the Wi-Fi password.', 'ok'],
      ['Turn off your screen.', 'fix'],
      ['Wi-Fi? Ask somebody else.', 'rude'],
    ],
    item: 'wifi',
  },
  {
    icon: '🗑️',
    who: 'Maria',
    en: tk('I deleted an important file by mistake!'),
    options: [
      ["Don't worry. We make a backup every night, so I can get it back.", 'ok'],
      ['Install a new app.', 'fix'],
      ['Why you delete it?', 'grammar'],
    ],
    item: 'backup',
  },
  {
    icon: '🎧',
    who: 'David',
    en: tk('Nobody can hear me in the online meeting.'),
    options: [
      ["Check that your headset is plugged in and your microphone isn't muted.", 'ok'],
      ['Change your password.', 'fix'],
      ['Speak louder, then!', 'rude'],
    ],
    item: 'headset',
  },
  {
    icon: '⚠️',
    who: 'Emma',
    en: tk('There is an error message on my screen.'),
    options: [
      ['Can you read me the error message, please?', 'ok'],
      ['Unplug the server.', 'fix'],
      ['Read me it now.', 'rude'],
    ],
    item: 'error-message',
  },
  {
    icon: '🔋',
    who: 'Leo',
    en: tk('My laptop turns off after ten minutes.'),
    options: [
      ['The battery is probably low. Please plug in the charger.', 'ok'],
      ['Open a new folder.', 'fix'],
      ['Your laptop are very old.', 'grammar'],
    ],
    item: 'charger',
  },
  {
    icon: '🎣',
    who: 'Nina',
    en: tk('I got a strange email that asks for my password.'),
    options: [
      ["Don't click the link and never send your password. Delete the email, please.", 'ok'],
      ['Send them your password, it is OK.', 'fix'],
      ['That is a stupid question.', 'rude'],
    ],
    item: 'email',
  },
  {
    icon: '🔄',
    who: 'Paul',
    en: tk('My computer wants to install an update now.'),
    options: [
      ['Save your work first, then install the update.', 'ok'],
      ['Never install updates.', 'fix'],
      ['You should installing it.', 'grammar'],
    ],
    item: 'update',
  },
];

const IT_BUGS: WrongWordItem[] = [
  ['Yesterday I fix the login bug.', 2, 'fixed', 'fix'],
  ["The Pay button don't work on phones.", 3, "doesn't", 'bug'],
  ['Please restart you computer.', 2, 'your', 'restart'],
  ['The website is very slowly today.', 4, 'slow', 'website'],
  ['She have a new laptop.', 1, 'has', 'laptop'],
  ['I sended the report to Ken.', 1, 'sent', 'email'],
  ['We have a meeting in Monday.', 4, 'on', 'meeting'],
  ['Save the file before you closes it.', 5, 'close', 'save'],
  ['The tester founded three bugs.', 2, 'found', 'tester'],
  ['Never share you password.', 2, 'your', 'password'],
  ['There is two bugs in the app.', 1, 'are', 'bug'],
  ['The deadline is in Friday.', 3, 'on', 'deadline'],
  ['Can you sends me the file?', 2, 'send', 'file'],
  ['He work in the IT team.', 1, 'works', 'team-lead'],
];

const IT_PARTS: Record<string, string> = {
  yesterday: tk('What did you do yesterday?'),
  today: tk('What will you do today?'),
  blocker: tk('Is anything blocking you?'),
  help: tk('Ask for help or offer help.'),
};
const IT_STANDUP: OrderItem[] = [
  ['yesterday', 'Yesterday I tested the booking page.', 'test'],
  ['yesterday', 'Yesterday I fixed two small bugs.', 'fix'],
  ['yesterday', 'Yesterday I wrote a bug report.', 'bug'],
  ['today', "Today I'm going to update the app.", 'update'],
  ['today', 'Today I will help Tom with the printers.', 'printer'],
  ['today', "Today I'm going to test the Pay button.", 'test'],
  ['blocker', "I'm blocked because the server is down.", 'server'],
  ['blocker', 'Nothing is blocking me right now.', 'stand-up'],
  ['help', 'Can anyone help me with the database?', 'database'],
  ['help', 'I can help you after lunch.', 'colleague'],
];

// ---------------------------------------------------------------- 🩺 nurse
const NURSE_TICKETS: Ticket[] = [
  {
    icon: '🤕',
    who: 'Mr. Brown',
    en: tk('My head really hurts.'),
    options: [
      ["I'm sorry to hear that. On a scale of 0 to 10, how bad is the pain?", 'ok'],
      ['Drink some coffee and go for a run.', 'fix'],
      ['Everybody has headaches. Stop complaining.', 'rude'],
    ],
    item: 'pain',
  },
  {
    icon: '🥶',
    who: 'Mrs. Lee',
    en: tk('I feel cold and shaky.'),
    options: [
      ["Let me take your temperature, and I'll bring you another blanket.", 'ok'],
      ['Open all the windows, please.', 'fix'],
      ['You is cold? I bring blanket.', 'grammar'],
    ],
    item: 'temperature',
  },
  {
    icon: '💊',
    who: 'Mr. Brown',
    en: tk('When do I take my tablets?'),
    options: [
      ["Take two tablets after lunch, at two o'clock. I'll remind you.", 'ok'],
      ['Take all of them now.', 'fix'],
      ['Read the box yourself.', 'rude'],
    ],
    item: 'medicine',
  },
  {
    icon: '🚶',
    who: 'Mrs. Lee',
    en: tk("I need to go to the toilet, but I can't walk well."),
    options: [
      ["Of course. Hold my arm and we'll walk there slowly together.", 'ok'],
      ['Run there quickly.', 'fix'],
      ["Can't you wait? I'm busy.", 'rude'],
    ],
    item: 'wheelchair',
  },
  {
    icon: '😰',
    who: 'Sam',
    en: tk("I'm scared of the injection."),
    options: [
      ["It's OK to feel scared. It will be very quick, and you can hold my hand.", 'ok'],
      ["Then you won't get any medicine at all.", 'fix'],
      ["Don't scared, it not hurt.", 'grammar'],
    ],
    item: 'injection',
  },
  {
    icon: '🤧',
    who: 'Mrs. Lee',
    en: tk("Am I allergic to anything? I don't remember."),
    options: [
      ["Let me check your chart. Yes, you're allergic to penicillin.", 'ok'],
      ["Allergies aren't important.", 'fix'],
      ['I am not know.', 'grammar'],
    ],
    item: 'allergy',
  },
  {
    icon: '😮‍💨',
    who: 'Mr. Brown',
    en: tk("I can't breathe very well."),
    options: [
      ["Sit up, please. I'm calling the doctor right now.", 'ok'],
      ['Lie down and have a nap.', 'fix'],
      ['Breathe better, then.', 'rude'],
    ],
    item: 'pulse',
  },
  {
    icon: '🍽️',
    who: 'Mrs. Lee',
    en: tk('Can I eat something before my operation?'),
    options: [
      ["I'm sorry, you can't eat before the operation. I'll bring you something after it.", 'ok'],
      ['Yes, have a big pizza.', 'fix'],
      ["No, you can't eating.", 'grammar'],
    ],
    item: 'patient',
  },
  {
    icon: '👋',
    who: 'Sam',
    en: tk('Who are you?'),
    options: [
      ["Hello, I'm your nurse today. Can you tell me your full name and date of birth?", 'ok'],
      ['Just answer my questions.', 'rude'],
      ['I am nurse of you.', 'grammar'],
    ],
    item: 'patient',
  },
  {
    icon: '🌙',
    who: 'Mr. Brown',
    en: tk("I can't sleep. The ward is too noisy."),
    options: [
      ["I'm sorry. I'll close the door and bring you some earplugs.", 'ok'],
      ['Turn the TV up louder.', 'fix'],
      ["That's life in a hospital.", 'rude'],
    ],
    item: 'patient',
  },
];

const NURSE_CHART: WrongWordItem[] = [
  ['The patient have a high temperature.', 2, 'has', 'temperature'],
  ['Her temperature is 38.6 degree.', 4, 'degrees.', 'temperature'],
  ['He takes his tablets two time a day.', 5, 'times', 'medicine'],
  ['She is allergic of penicillin.', 3, 'to', 'allergy'],
  ['I checked his blood pressure a hour ago.', 5, 'an', 'blood-pressure'],
  ['The doctor is coming in ten minute.', 6, 'minutes.', 'patient'],
  ['Please wash you hands before every patient.', 2, 'your', 'patient'],
  ['Sam feel much better today.', 1, 'feels', 'patient'],
  ['Give him the medicine after he eat.', 6, 'eats.', 'medicine'],
  ['Yesterday she walk to the window.', 2, 'walked', 'wheelchair'],
  ["The patient in bed 5 don't want breakfast.", 5, "doesn't", 'patient'],
  ["Call the doctor if he can't breath.", 6, 'breathe.', 'pulse'],
  ['We gave her an ice pack for she ankle.', 7, 'her', 'pain'],
];

const NURSE_PARTS: Record<string, string> = {
  patient: tk('Which patient are you talking about?'),
  happened: tk('What happened during your shift?'),
  now: tk('How is the patient now?'),
  next: tk('What does the next nurse need to do?'),
};
const NURSE_HANDOVER: OrderItem[] = [
  ['patient', 'Mr. Brown is in bed three.', 'patient'],
  ['patient', 'Mrs. Lee is in bed five.', 'chart'],
  ['happened', 'She had a fever last night.', 'temperature'],
  ['happened', 'He slept well after his tablets.', 'medicine'],
  ['happened', 'The doctor saw her at ten.', 'patient'],
  ['now', 'Her temperature is normal now.', 'temperature'],
  ['now', 'His pain is four out of ten.', 'pain'],
  ['next', 'He needs his tablets at two.', 'medicine'],
  ['next', 'Please check her every hour.', 'chart'],
  ['next', 'Sam can go home this afternoon.', 'handover'],
];

export const JOB_GAMES: Record<CareerId, CareerGame[]> = {
  it: [
    {
      type: 'choice',
      id: 'helpdesk',
      icon: '🎧',
      title: tk('Help desk'),
      desc: tk('Colleagues have computer problems. Choose the right and polite answer.'),
      color: 'border-indigo-300 bg-indigo-50',
      count: tk('Ticket {n} of {total}'),
      ask: tk('You are IT support. What do you answer?'),
      tips: {
        fix: tk("That won't fix the problem. Think about what is really wrong."),
        rude: tk('That sounds rude. Be kind to your colleague: "Let\'s…", "Please…", "Don\'t worry".'),
        grammar: tk('There is a grammar mistake in that sentence.'),
      },
      ok: tk('Problem solved! {name} is happy.'),
      items: IT_TICKETS,
    },
    { type: 'word', id: 'bug', icon: '🐞', title: tk('Bug hunt'), desc: tk('Find the wrong word in each work sentence.'), color: 'border-amber-300 bg-amber-50', count: tk('Bug {n} of {total}'), ask: tk('There is one wrong word in this sentence. Tap it!'), items: IT_BUGS },
    { type: 'order', id: 'standup', icon: '🗣️', title: tk('Stand-up meeting'), desc: tk('Tell the team about yesterday, today and problems: put the words in order.'), color: 'border-emerald-300 bg-emerald-50', count: tk('Stand-up {n} of {total}'), speaker: '🧑‍💼 Ken', parts: IT_PARTS, items: IT_STANDUP },
  ],
  nurse: [
    {
      type: 'choice',
      id: 'ward',
      icon: '🛏️',
      title: tk('Ward round'),
      desc: tk('Patients tell you how they feel. Choose the right and kind answer.'),
      color: 'border-sky-300 bg-sky-50',
      count: tk('Patient {n} of {total}'),
      ask: tk('You are the nurse. What do you say?'),
      tips: {
        fix: tk("That won't help the patient. Think about what they really need."),
        rude: tk('That sounds unkind. Be gentle with patients: "I\'m sorry…", "Let me…", "Don\'t worry".'),
        grammar: tk('There is a grammar mistake in that sentence.'),
      },
      ok: tk('Well done! {name} feels better.'),
      items: NURSE_TICKETS,
    },
    { type: 'word', id: 'chart', icon: '📋', title: tk('Patient chart'), desc: tk('Find the wrong word in each note on the patient chart.'), color: 'border-rose-300 bg-rose-50', count: tk('Note {n} of {total}'), ask: tk('There is one wrong word in this note. Tap it!'), items: NURSE_CHART },
    { type: 'order', id: 'handover', icon: '🔁', title: tk('Shift handover'), desc: tk('Tell the next nurse about your patients: put the words in order.'), color: 'border-teal-300 bg-teal-50', count: tk('Handover {n} of {total}'), speaker: '👩🏾‍⚕️ Amara', parts: NURSE_PARTS, items: NURSE_HANDOVER },
  ],
};

/** Why you want the job (the registration form). */
export const REASONS: Record<CareerId, string[]> = {
  it: ["I'm good at computers.", 'I like solving problems.', 'I want to build apps and websites.', 'I like helping people.'],
  nurse: ['I like caring for people.', 'I want to work in a hospital.', 'I stay calm when there is a problem.', 'I like working in a team.'],
};
