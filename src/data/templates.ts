import type {
  AttendanceKey,
  ClosingKey,
  EngagementKey,
  LearningSkillId,
  LSLevel,
  Level,
  ParticipationKey,
  Tone,
} from '../types';
import type { Template } from '../utils/grammar';

/*
 * All comment wording lives here. See src/utils/grammar.ts for the token syntax.
 * Variables filled before grammar rendering:
 *   {list}       Oxford-comma list of topics, e.g. "A, B, and C"
 *   {area}       "this area" / "these areas"   ({Area} capitalised)
 *   {strengths}  learning-skill strength phrases (conjugated verb phrases)
 *   {nexts}      learning-skill next steps (base-form verb phrases)
 *   {skills}     learning-skill names, e.g. "organization and collaboration"
 */

export type Band = 'strong' | 'solid' | 'developing' | 'support';
export const BANDS: Band[] = ['strong', 'solid', 'developing', 'support'];

export const LEVELS: Level[] = ['M', '4', '3', '2', '1', 'R'];
export const LS_LEVELS: LSLevel[] = ['E', 'G', 'S', 'N'];

export const LEVEL_INFO: Record<Level, { label: string; band: Band }> = {
  M: { label: 'Mastery / Exceeding', band: 'strong' },
  '4': { label: 'Level 4: Thorough', band: 'strong' },
  '3': { label: 'Level 3: Considerable', band: 'solid' },
  '2': { label: 'Level 2: Some', band: 'developing' },
  '1': { label: 'Level 1: Limited', band: 'support' },
  R: { label: 'R: Remedial / below Level 1', band: 'support' },
};

export const LS_INFO: Record<LSLevel, string> = {
  E: 'Excellent',
  G: 'Good',
  S: 'Satisfactory',
  N: 'Needs Improvement',
};

export const TONES: { id: Tone; label: string; hint: string }[] = [
  { id: 'professional', label: 'Professional', hint: 'Polished, formal, objective' },
  { id: 'warm', label: 'Warm & encouraging', hint: 'Supportive, celebratory, personal' },
  { id: 'direct', label: 'Direct', hint: 'Clear and straightforward' },
  { id: 'concise', label: 'Concise', hint: 'Shortest wording for tight limits' },
];

export const CLOSINGS: { id: ClosingKey; label: string }[] = [
  { id: 'ahead', label: 'Looking ahead to next term' },
  { id: 'keepup', label: 'Keep up the great work' },
  { id: 'growth', label: 'Continued growth & practice' },
  { id: 'help', label: 'Invitation to extra help' },
  { id: 'pleasure', label: 'Pleasure to have in class' },
  { id: 'none', label: 'No closing' },
];

/* ------------------------------------------------------------------ */
/* Opening: what the class has studied                                  */
/* ------------------------------------------------------------------ */

export const OPENING: Record<Tone, Template[]> = {
  professional: [
    'This term, our class has studied {list}.',
    'Our learning this term has focused on {list}.',
    'This reporting period, students explored {list}.',
    'Topics covered so far this term include {list}.',
    'This term, the class has worked on {list}.',
  ],
  warm: [
    "We've had a busy term exploring {list}!",
    "This term, we've been learning all about {list}.",
    'Our class has enjoyed working through {list} this term.',
    "It's been a full term of learning, covering {list}.",
    'We have had a great time digging into {list} this term.',
  ],
  direct: [
    'This term covered {list}.',
    'We studied {list} this term.',
    'Topics this term: {list}.',
    'Units covered so far: {list}.',
    'This term focused on {list}.',
  ],
  concise: [
    'Topics: {list}.',
    'This term: {list}.',
    'Covered: {list}.',
    'Term topics: {list}.',
    'Studied: {list}.',
  ],
};

/* ------------------------------------------------------------------ */
/* Achievement bands                                                    */
/* ------------------------------------------------------------------ */

export const ACHIEVEMENT: Record<Tone, Record<Band, Template[]>> = {
  professional: {
    strong: [
      '{Subj} {v:demonstrate|demonstrates} a thorough understanding of {list} and {v:apply|applies} this knowledge accurately.',
      '{Subj} {v:show|shows} excellent command of {list}, consistently producing clear and accurate work.',
      {
        p: 'In {list}, {subj} {v:work|works} with confidence and {v:communicate|communicates} {pos} thinking clearly.',
        n: 'In {list}, {subj} {v:work|works} with confidence and {v:explain|explains} ideas clearly.',
      },
      '{Subj} {v:have|has} developed a strong grasp of {list} and {v:extend|extends} this understanding to new tasks.',
      {
        p: '{Subj} {v:apply|applies} {pos} knowledge of {list} with insight and precision.',
        n: '{Subj} {v:apply|applies} knowledge of {list} with insight and precision.',
      },
    ],
    solid: [
      '{Subj} {v:demonstrate|demonstrates} a considerable understanding of {list}, with occasional minor errors.',
      {
        p: '{Subj} {v:show|shows} a solid grasp of {list}; careful review of {pos} work will help {obj} reach the next level.',
        n: '{Subj} {v:show|shows} a solid grasp of {list}, and careful review of completed work will lead to even greater accuracy.',
      },
      'In {list}, {subj} {v:work|works} competently and {v:are|is} becoming increasingly accurate.',
      {
        p: '{Subj} {v:have|has} a good understanding of {list} and {v:are|is} encouraged to check {pos} work carefully to avoid small errors.',
        n: '{Subj} {v:have|has} a good understanding of {list} and {v:are|is} encouraged to check all work carefully to avoid small errors.',
      },
      '{Subj} {v:apply|applies} the key ideas of {list} effectively and would benefit from attempting more challenging tasks.',
    ],
    developing: [
      {
        p: '{Subj} {v:demonstrate|demonstrates} some understanding of {list}; regular practice will help strengthen {pos} skills in {area}.',
        n: '{Subj} {v:demonstrate|demonstrates} some understanding of {list}; regular practice will help strengthen skills in {area}.',
      },
      {
        p: '{Subj} {v:are|is} developing {pos} understanding of {list} and would benefit from reviewing class examples and notes.',
        n: '{Subj} {v:are|is} developing an understanding of {list} and would benefit from reviewing class examples and notes.',
      },
      'In {list}, {subj} can complete familiar tasks but {v:find|finds} it challenging to carry out every step independently; continued practice is recommended.',
      '{Subj} {v:have|has} a developing grasp of {list}, and a next step is to practise these skills more consistently.',
      '{Subj} {v:are|is} making progress in {list}; reviewing feedback and correcting errors will help consolidate this learning.',
    ],
    support: [
      '{Subj} {v:are|is} finding {list} challenging at this time and would benefit from additional support and practice.',
      '{Subj} {v:demonstrate|demonstrates} limited understanding of {list}; attending extra help sessions is strongly recommended.',
      'In {list}, {subj} {v:require|requires} further support to complete tasks independently, and regular check-ins will help close gaps in understanding.',
      {
        p: '{Subj} {v:need|needs} to strengthen {pos} foundational skills in {list}, and regular review with teacher support is recommended.',
        n: '{Subj} {v:need|needs} to strengthen foundational skills in {list}, and regular review with teacher support is recommended.',
      },
      'Further work is needed in {list}; with consistent practice and support, {subj} can build the understanding needed to succeed.',
    ],
  },

  warm: {
    strong: [
      {
        p: "{Subj} {v:have|has} done a wonderful job with {list}, and it's been lovely to watch {pos} confidence grow.",
        n: "{Subj} {v:have|has} done a wonderful job with {list}, and it's been lovely to see such growing confidence.",
      },
      {
        p: '{Subj} truly {v:shine|shines} in {list}! {Pos} work is thoughtful, accurate, and a joy to see.',
        n: '{Subj} truly {v:shine|shines} in {list}, producing work that is thoughtful, accurate, and a joy to see.',
      },
      'It has been a pleasure to watch {objR} tackle {list} with such enthusiasm and skill.',
      '{Subj} {v:have|has} developed a wonderful understanding of {list} and {v:approach|approaches} new challenges with curiosity and confidence.',
      {
        p: 'I am so proud of the way {subj} {v:have|has} mastered {list}; {pos} hard work really shows.',
        n: 'I am so proud of the way {subj} {v:have|has} mastered {list}; that hard work really shows.',
      },
    ],
    solid: [
      {
        p: '{Subj} {v:have|has} built a solid understanding of {list}, and with a little extra care checking {pos} work, {sub} will go even further.',
        n: '{Subj} {v:have|has} built a solid understanding of {list}, and with a little extra care in checking work, even greater success is within reach.',
      },
      "It's been great to see {objR} grow more confident with {list} as the term has gone on.",
      '{Subj} {v:are|is} doing well with {list} and {v:are|is} becoming more accurate with every lesson.',
      '{Subj} {v:have|has} a good handle on {list} and {v:take|takes} on new challenges in {area} with a positive attitude.',
      {
        p: '{Subj} {v:understand|understands} {list} well, and small habits like double-checking answers will help {obj} shine even brighter.',
        n: '{Subj} {v:understand|understands} {list} well, and small habits like double-checking answers will make that understanding shine even brighter.',
      },
    ],
    developing: [
      {
        p: "{Subj} {v:are|is} working hard to build {pos} understanding of {list}, and I'm confident that steady practice will help it all click.",
        n: "{Subj} {v:are|is} working hard to build an understanding of {list}, and I'm confident that steady practice will help it all click.",
      },
      '{Subj} {v:have|has} made a good start with {list}; reviewing class examples at home would be a great next step.',
      {
        p: '{Subj} {v:are|is} growing in {list}, and every bit of practice is helping {obj} feel more comfortable with {area}.',
        n: '{Subj} {v:are|is} growing in {list}, and every bit of practice is building comfort and confidence with {area}.',
      },
      {
        p: 'I can see {objR} putting real effort into {list}; with continued practice, {pos} skills will keep getting stronger.',
        n: 'I can see {objR} putting real effort into {list}; with continued practice, these skills will keep getting stronger.',
      },
      {
        p: '{Subj} {v:are|is} on {pos} way with {list}, and I encourage {obj} to keep practising because the progress is real.',
        n: '{Subj} {v:are|is} making steady progress with {list}, and continued practice will keep that progress going.',
      },
    ],
    support: [
      {
        p: "{Subj} {v:are|is} finding {list} tricky right now, and I'd love to work through {area} with {obj} during extra help.",
        n: '{Subj} {v:are|is} finding {list} tricky right now, and extra help sessions would be a wonderful way to work through {area} together.',
      },
      {
        p: '{Subj} {v:are|is} still building confidence with {list}; with some extra support and practice, I know {sub} can get there.',
        n: '{Subj} {v:are|is} still building confidence with {list}; with some extra support and practice, real progress is within reach.',
      },
      'This term has brought some challenges in {list} for {objR}, and regular check-ins together will help build a stronger foundation.',
      "{Subj} {v:need|needs} a bit more support with {list}, and I'm here to help; extra help sessions would make a real difference.",
      'I know {subj} can grow in {list} with extra practice and support, and I look forward to helping along the way.',
    ],
  },

  direct: {
    strong: [
      '{Subj} {v:are|is} strong in {list}.',
      '{Subj} {v:have|has} a thorough understanding of {list}.',
      '{Subj} {v:excel|excels} in {list} and {v:produce|produces} accurate work.',
      '{Subj} {v:show|shows} excellent skills in {list}.',
      '{Subj} {v:handle|handles} {list} accurately and independently.',
    ],
    solid: [
      '{Subj} {v:are|is} capable in {list} but {v:make|makes} occasional errors.',
      '{Subj} {v:have|has} a good understanding of {list}; checking work carefully will improve accuracy.',
      '{Subj} {v:do|does} well in {list} and should now try more challenging tasks.',
      '{Subj} {v:understand|understands} {list} well, with minor errors.',
      '{Subj} {v:show|shows} solid skills in {list}.',
    ],
    developing: [
      '{Subj} {v:are|is} developing skills in {list} and {v:need|needs} more practice.',
      '{Subj} {v:have|has} some understanding of {list}; regular practice is needed.',
      '{Subj} {v:find|finds} parts of {list} difficult and should review class notes and examples.',
      '{Subj} {v:need|needs} more consistent practice with {list}.',
      'In {list}, {subj} can complete basic tasks but {v:make|makes} errors on more complex work.',
    ],
    support: [
      '{Subj} {v:are|is} struggling with {list} and should attend extra help.',
      '{Subj} {v:have|has} limited understanding of {list}; extra help is recommended.',
      '{Subj} {v:need|needs} significant support in {list}.',
      '{Subj} {v:are|is} not yet meeting expectations in {list} and should seek extra help.',
      'Gaps remain in {list}; {subj} should attend extra help regularly.',
    ],
  },

  concise: {
    strong: [
      '{Subj} {v:excel|excels} in {list}.',
      '{Subj} {v:are|is} strong in {list}.',
      '{Subj} {v:show|shows} thorough understanding of {list}.',
      '{Subj} {v:work|works} confidently in {list}.',
      '{Subj} {v:produce|produces} excellent work in {list}.',
    ],
    solid: [
      '{Subj} {v:are|is} capable in {list}.',
      '{Subj} {v:understand|understands} {list} well.',
      '{Subj} {v:do|does} solid work in {list}.',
      '{Subj} {v:show|shows} good skill in {list}.',
      '{Subj} {v:are|is} accurate in {list}, with minor errors.',
    ],
    developing: [
      '{Subj} {v:are|is} developing in {list}.',
      '{Subj} {v:need|needs} more practice with {list}.',
      '{Subj} {v:show|shows} some understanding of {list}.',
      '{Subj} {v:are|is} building skills in {list}.',
      '{Subj} should practise {list} regularly.',
    ],
    support: [
      '{Subj} {v:need|needs} support in {list}.',
      '{Subj} {v:find|finds} {list} challenging.',
      '{Subj} should attend extra help for {list}.',
      '{Subj} {v:have|has} limited understanding of {list}.',
      '{Subj} {v:are|is} not yet secure in {list}.',
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Learning skills                                                      */
/* ------------------------------------------------------------------ */

export interface LearningSkillDef {
  id: LearningSkillId;
  abbr: string;
  label: string;
  /** Noun used in concise lists. */
  noun: string;
  /** Conjugated verb phrases (no pronouns) for E and G. */
  E: string;
  G: string;
  /** Base-form verb phrases (no pronouns) for S and N. */
  S: string;
  N: string;
  /** Short base-form next step for the concise tone. */
  short: string;
}

export const LEARNING_SKILLS: LearningSkillDef[] = [
  {
    id: 'resp',
    abbr: 'Resp',
    label: 'Responsibility',
    noun: 'responsibility',
    E: '{v:take|takes} full responsibility for completing work on time',
    G: '{v:complete|completes} most assignments on time',
    S: 'submit assignments on time more consistently',
    N: 'come to class prepared with completed work',
    short: 'submit work on time',
  },
  {
    id: 'org',
    abbr: 'Org',
    label: 'Organization',
    noun: 'organization',
    E: '{v:keep|keeps} notes and materials exceptionally well organized',
    G: '{v:keep|keeps} work well organized',
    S: 'keep notes more organized',
    N: 'use a planner to keep track of materials and deadlines',
    short: 'stay organized',
  },
  {
    id: 'ind',
    abbr: 'Indep',
    label: 'Independent Work',
    noun: 'independent work',
    E: '{v:make|makes} excellent use of class time',
    G: '{v:work|works} independently on most tasks',
    S: 'use class time more productively',
    N: 'work independently during class time',
    short: 'use class time well',
  },
  {
    id: 'col',
    abbr: 'Collab',
    label: 'Collaboration',
    noun: 'collaboration',
    E: '{v:collaborate|collaborates} respectfully and effectively with peers',
    G: '{v:work|works} well with classmates',
    S: 'contribute more actively during group work',
    N: 'work cooperatively with peers during group tasks',
    short: 'contribute to group work',
  },
  {
    id: 'ini',
    abbr: 'Init',
    label: 'Initiative',
    noun: 'initiative',
    E: '{v:approach|approaches} new learning with curiosity',
    G: '{v:ask|asks} questions when clarification is needed',
    S: 'seek help when something is unclear',
    N: 'take the initiative to ask questions',
    short: 'ask for help when needed',
  },
  {
    id: 'sr',
    abbr: 'Self-Reg',
    label: 'Self-Regulation',
    noun: 'self-regulation',
    E: '{v:set|sets} meaningful goals based on feedback',
    G: '{v:respond|responds} well to feedback',
    S: 'use feedback to set goals',
    N: 'reflect on feedback to improve future work',
    short: 'act on feedback',
  },
];

/** Wrappers for learning-skill strengths. {strengths} = verb phrases, {skills} = nouns. */
export const LS_STRENGTHS: Record<Tone, Template[]> = {
  professional: [
    'In terms of learning skills, {subj} {strengths}.',
    'As a learner, {subj} {strengths}.',
    'With regard to learning skills, {subj} {strengths}.',
    'In class, {subj} {strengths}.',
    '{Subj} consistently {strengths}.',
  ],
  warm: [
    'In class, {subj} {strengths}, which is wonderful to see.',
    "I've really appreciated how {subj} {strengths}.",
    "It's been a pleasure to see how {subj} {strengths}.",
    '{Subj} {strengths}, and that sets a great example for the class.',
    'One of the things I enjoy most is how {subj} {strengths}.',
  ],
  direct: [
    '{Subj} {strengths}.',
    'In class, {subj} {strengths}.',
    'As a learner, {subj} {strengths}.',
    'Learning skills: {subj} {strengths}.',
    'In terms of work habits, {subj} {strengths}.',
  ],
  concise: [
    '{Subj} {v:show|shows} strong {skills}.',
    'Learning skill strengths: {skills}.',
    'Strengths include {skills}.',
    '{Subj} {v:demonstrate|demonstrates} good {skills}.',
    'Strong {skills}.',
  ],
};

/** Wrappers for learning-skill next steps. {nexts} = base-form verb phrases. */
export const LS_NEXT: Record<Tone, Template[]> = {
  professional: [
    'As a next step, {subj} should {nexts}.',
    '{Subj} {v:are|is} encouraged to {nexts}.',
    'To continue growing as a learner, {subj} should {nexts}.',
    'Going forward, {subj} would benefit from making an effort to {nexts}.',
    'A next step for {objR} is to {nexts}.',
  ],
  warm: [
    "As a next step, I'd love to see {objR} {nexts}.",
    '{Subj} can keep growing by making an effort to {nexts}.',
    'A great goal for next term would be for {objR} to {nexts}.',
    'I encourage {objR} to {nexts}; small changes here will make a big difference.',
    "Going forward, I'd love for {objR} to {nexts}.",
  ],
  direct: [
    '{Subj} {v:need|needs} to {nexts}.',
    'Next step: {subj} should {nexts}.',
    '{Subj} should {nexts}.',
    'Going forward, {subj} must {nexts}.',
    'To improve, {subj} should {nexts}.',
  ],
  concise: [
    'Next steps: {nexts}.',
    'Goal: {nexts}.',
    '{Subj} should {nexts}.',
    'Next: {nexts}.',
    'Work on: {nexts}.',
  ],
};

/* ------------------------------------------------------------------ */
/* Attendance, participation & engagement                               */
/* ------------------------------------------------------------------ */

export const ATTENDANCE_OPTIONS: { id: AttendanceKey; label: string; short: string }[] = [
  { id: 'consistent', label: 'Consistent', short: 'Consistent' },
  { id: 'occasional', label: 'Occasional absences or lates', short: 'Occasional' },
  { id: 'frequent', label: 'Frequent absences affecting progress', short: 'Frequent' },
];
export const PARTICIPATION_OPTIONS: { id: ParticipationKey; label: string; short: string }[] = [
  { id: 'active', label: 'Active contributor', short: 'Active' },
  { id: 'listener', label: 'Thoughtful listener', short: 'Listener' },
  { id: 'encourage', label: 'Encouraged to share more', short: 'Share more' },
];
export const ENGAGEMENT_OPTIONS: { id: EngagementKey; label: string; short: string }[] = [
  { id: 'engaged', label: 'Highly engaged & curious', short: 'Engaged' },
  { id: 'ontask', label: 'Consistently on task', short: 'On task' },
  { id: 'redirect', label: 'Benefits from redirection to stay focused', short: 'Redirect' },
];

export const ATTENDANCE: Record<Tone, Record<AttendanceKey, Template[]>> = {
  professional: {
    consistent: [
      '{Subj} {v:attend|attends} class regularly and punctually, which has supported steady progress.',
      '{Subj} {v:have|has} maintained excellent attendance this term.',
      'Consistent attendance has allowed {objR} to build on each lesson.',
    ],
    occasional: [
      'Occasional absences and late arrivals have affected continuity; regular, punctual attendance will support further progress.',
      {
        p: '{Subj} {v:have|has} missed some classes this term, and consistent attendance will help {obj} stay on track.',
        n: '{Subj} {v:have|has} missed some classes this term, and consistent attendance will make it easier to stay on track.',
      },
      'Some absences and lates this term have interrupted learning; more consistent attendance is encouraged.',
    ],
    frequent: [
      {
        p: '{Subj} {v:have|has} missed a significant amount of class time, which has limited {pos} opportunities to learn and practise new material.',
        n: '{Subj} {v:have|has} missed a significant amount of class time, which has limited opportunities to learn and practise new material.',
      },
      'Frequent absences have affected progress this term, and regular attendance is essential going forward.',
      'Regular attendance is essential for continued progress, and frequent absences this term have made it difficult for {objR} to keep pace.',
    ],
  },
  warm: {
    consistent: [
      '{Subj} {v:are|is} here and ready to learn every day, and that consistency really pays off.',
      'I appreciate how reliably {subj} {v:attend|attends} class; it makes a real difference.',
      "It's wonderful to have {objR} in class so consistently.",
    ],
    occasional: [
      "We've missed {objR} on a few days this term, and being here every day will help keep the momentum going.",
      'A few absences and late arrivals have made it harder to keep up at times, and I know {subj} will benefit from being here every day.',
      'Being in class a little more consistently will help {objR} stay connected with everything we are learning.',
    ],
    frequent: [
      'We have missed {objR} quite a bit this term, and those absences have made it harder to keep up; being here more often will make a big difference.',
      "Frequent absences have made it tough to keep up with new material, and I'd love to see {objR} in class more regularly.",
      'Attending class more regularly will help {objR} feel more confident and connected to our learning.',
    ],
  },
  direct: {
    consistent: [
      '{Subj} {v:attend|attends} class consistently.',
      '{Subj} {v:have|has} excellent attendance.',
      'Attendance has been consistent and punctual.',
    ],
    occasional: [
      '{Subj} {v:have|has} missed or been late to several classes; attendance needs to be more consistent.',
      'Occasional absences and lates are affecting progress, and {subj} should attend more consistently.',
      'Attendance needs to be more consistent.',
    ],
    frequent: [
      '{Subj} {v:have|has} missed many classes, and this is affecting progress; regular attendance is required.',
      'Frequent absences are limiting progress, and {subj} must attend regularly.',
      'Frequent absences are a concern and are affecting achievement.',
    ],
  },
  concise: {
    consistent: ['{Subj} {v:attend|attends} regularly.', 'Attendance is excellent.', 'Consistent attendance.'],
    occasional: ['Some absences and lates noted.', 'Attendance needs to be more consistent.', 'Occasional absences noted.'],
    frequent: ['Frequent absences are affecting progress.', '{Subj} must attend more regularly.', 'Attendance is a concern.'],
  },
};

export const PARTICIPATION: Record<Tone, Record<ParticipationKey, Template[]>> = {
  professional: {
    active: [
      '{Subj} {v:contribute|contributes} thoughtfully to class discussions and {v:share|shares} ideas readily.',
      '{Subj} {v:are|is} an active participant whose contributions enrich class discussions.',
      '{Subj} regularly {v:offer|offers} insightful contributions during class activities.',
    ],
    listener: [
      '{Subj} {v:are|is} an attentive listener who contributes thoughtfully when called upon.',
      {
        p: '{Subj} {v:listen|listens} attentively in class, and sharing ideas more often would further strengthen {pos} learning.',
        n: '{Subj} {v:listen|listens} attentively in class, and sharing ideas more often would further strengthen this learning.',
      },
      'While {subj} {v:listen|listens} carefully during lessons, more frequent contributions to discussions are encouraged.',
    ],
    encourage: [
      '{Subj} {v:are|is} encouraged to participate more actively in class discussions and activities.',
      'Increased participation in class discussions would help {objR} consolidate learning and build confidence.',
      'Contributing more often during lessons will help {objR} deepen understanding.',
    ],
  },
  warm: {
    active: [
      {
        p: '{Subj} {v:bring|brings} great energy to our class discussions, and I always enjoy hearing {pos} ideas.',
        n: '{Subj} {v:bring|brings} great energy to our class discussions, and I always enjoy hearing those ideas.',
      },
      'I love how readily {subj} {v:jump|jumps} into discussions and {v:share|shares} ideas with the class.',
      'Class discussions are richer thanks to the thoughtful contributions {subj} {v:make|makes}.',
    ],
    listener: [
      {
        p: "{Subj} {v:are|is} a thoughtful listener, and I'd love to hear {pos} ideas more often, since those ideas are always worth hearing.",
        n: "{Subj} {v:are|is} a thoughtful listener, and I'd love to hear more of those insightful ideas shared aloud.",
      },
      'When {subj} {v:share|shares}, the ideas are insightful, and I encourage more frequent contributions to our discussions.',
      '{Subj} {v:listen|listens} so carefully in class, and I hope to hear even more great ideas shared aloud.',
    ],
    encourage: [
      "I'd love to hear {objR} share ideas more often during class, since every voice adds something to our discussions.",
      'Participating a little more in discussions will help {objR} build confidence, and every contribution is welcome.',
      'I encourage {objR} to speak up more in class; those ideas deserve to be heard.',
    ],
  },
  direct: {
    active: [
      '{Subj} {v:participate|participates} actively in class.',
      '{Subj} {v:contribute|contributes} regularly to discussions.',
      '{Subj} {v:are|is} an active contributor in class.',
    ],
    listener: [
      '{Subj} {v:listen|listens} well but should share ideas more often.',
      '{Subj} {v:are|is} attentive in class and should contribute more to discussions.',
      '{Subj} {v:are|is} a good listener and should participate more.',
    ],
    encourage: [
      '{Subj} should participate more in class discussions.',
      '{Subj} {v:need|needs} to contribute more during class.',
      'More participation in class is needed.',
    ],
  },
  concise: {
    active: ['{Subj} {v:participate|participates} actively.', 'Active class participant.', '{Subj} {v:contribute|contributes} often.'],
    listener: ['Attentive listener; encouraged to share more.', '{Subj} {v:are|is} attentive and should share more.', 'Listens well; should contribute more.'],
    encourage: ['{Subj} should participate more.', 'More class participation needed.', 'Encouraged to share ideas more often.'],
  },
};

export const ENGAGEMENT: Record<Tone, Record<EngagementKey, Template[]>> = {
  professional: {
    engaged: [
      '{Subj} {v:are|is} highly engaged in learning and {v:demonstrate|demonstrates} genuine curiosity.',
      '{Subj} {v:approach|approaches} learning with enthusiasm and sustained focus.',
      '{Subj} {v:show|shows} a strong interest in the material and consistently {v:seek|seeks} to deepen understanding.',
    ],
    ontask: [
      '{Subj} consistently {v:remain|remains} focused and on task during lessons.',
      '{Subj} {v:settle|settles} into tasks promptly and {v:stay|stays} on task.',
      '{Subj} {v:maintain|maintains} focus throughout lessons and activities.',
    ],
    redirect: [
      '{Subj} {v:benefit|benefits} from occasional reminders to remain focused during lessons.',
      '{Subj} would benefit from strategies to stay focused during class time.',
      'Maintaining focus during lessons is an area for growth for {objR}.',
    ],
  },
  warm: {
    engaged: [
      '{Subj} {v:bring|brings} wonderful curiosity and enthusiasm to every lesson.',
      "It's a joy to see how engaged and curious {subj} {v:are|is} in class.",
      '{Subj} {v:dive|dives} into new learning with such enthusiasm, and it is contagious.',
    ],
    ontask: [
      '{Subj} {v:do|does} a great job of staying focused and on task during lessons.',
      'I appreciate how reliably {subj} {v:stay|stays} on task in class.',
      '{Subj} {v:settle|settles} into tasks quickly and {v:stay|stays} focused.',
    ],
    redirect: [
      'With a few gentle reminders, {subj} can get back on track, and building that focus independently will be a great goal.',
      "Staying focused can be tricky at times, and I'm working with {objR} on strategies to stay on task.",
      'Building focus during lessons is a great goal, and I know {subj} can do it with a little practice.',
    ],
  },
  direct: {
    engaged: ['{Subj} {v:are|is} highly engaged and curious.', '{Subj} {v:stay|stays} focused and engaged in lessons.', '{Subj} {v:show|shows} strong engagement in class.'],
    ontask: ['{Subj} {v:stay|stays} on task.', '{Subj} {v:are|is} consistently focused in class.', '{Subj} {v:remain|remains} focused during lessons.'],
    redirect: ['{Subj} {v:need|needs} reminders to stay on task.', '{Subj} should work on staying focused during lessons.', 'Focus during lessons needs improvement.'],
  },
  concise: {
    engaged: ['{Subj} {v:are|is} highly engaged.', '{Subj} {v:show|shows} strong curiosity.', 'Highly engaged in class.'],
    ontask: ['{Subj} {v:stay|stays} on task.', '{Subj} {v:are|is} consistently focused.', 'Consistently on task.'],
    redirect: ['{Subj} {v:need|needs} reminders to stay focused.', 'Focus in class needs improvement.', 'Needs redirection to stay on task.'],
  },
};

/* ------------------------------------------------------------------ */
/* Closings                                                             */
/* ------------------------------------------------------------------ */

export const CLOSING_TEXT: Record<Tone, Record<Exclude<ClosingKey, 'none'>, Template[]>> = {
  professional: {
    ahead: [
      'I look forward to seeing {objR} continue to succeed next term.',
      'I look forward to working with {objR} next term.',
      'I am confident {subj} will build on this progress next term.',
    ],
    keepup: [
      '{Subj} should continue to work with the same dedication.',
      'Keep up the excellent work, {Name}.',
      'I encourage {objR} to maintain this excellent effort.',
    ],
    growth: [
      'With continued practice and effort, {subj} will continue to make steady progress.',
      'Consistent practice and review will support continued growth.',
      'Ongoing review and practice will help {objR} continue to grow.',
    ],
    help: [
      'I encourage {objR} to attend extra help sessions and to check in whenever clarification is needed.',
      'Extra help is available, and I encourage {objR} to make use of it.',
      'Please feel free to contact me with any questions about this report.',
    ],
    pleasure: [
      '{Subj} {v:are|is} a pleasure to have in class.',
      'It is a pleasure to teach {objR}.',
      '{Subj} {v:are|is} a valued member of our class.',
    ],
  },
  warm: {
    ahead: [
      "I can't wait to see what {subj} will accomplish next term!",
      "I'm excited to keep learning with {objR} next term!",
      "Here's to an even better term ahead, {Name}!",
    ],
    keepup: ['Keep up the great work, {Name}!', 'Keep shining, {Name}!', "Keep up the fantastic effort, {Name}; I'm so proud of you!"],
    growth: [
      'With continued practice, I know {subj} will keep growing!',
      "Every bit of practice counts, and I'm excited to watch {objR} keep growing.",
      'Keep practising, {Name}, because great things are ahead!',
    ],
    help: [
      "My door is always open, and I'd love to see {objR} at extra help!",
      "Please don't hesitate to reach out; I'm always happy to help.",
      'I encourage {objR} to come see me anytime for extra support.',
    ],
    pleasure: [
      '{Subj} {v:are|is} an absolute pleasure to have in class!',
      'It is a joy to teach {objR}; thank you for a wonderful term!',
      'Our class is lucky to have {objR}!',
    ],
  },
  direct: {
    ahead: ['I expect continued progress next term.', 'Next term, {subj} should build on this progress.', 'I look forward to next term.'],
    keepup: ['Keep up the good work.', 'Keep it up, {Name}.', 'Continue this level of effort.'],
    growth: ['Regular practice is needed to keep improving.', '{Subj} should continue to practise regularly.', 'Continued effort and practice will lead to improvement.'],
    help: ['{Subj} should attend extra help.', 'Extra help is available and recommended.', 'Please contact me with any questions.'],
    pleasure: ['{Subj} {v:are|is} a pleasure to have in class.', '{Subj} {v:are|is} a positive presence in class.', '{Subj} {v:contribute|contributes} positively to the class.'],
  },
  concise: {
    ahead: ['Best wishes for next term.', 'Continued progress expected next term.', 'Looking forward to next term.'],
    keepup: ['Keep up the great work!', 'Well done!', 'Keep it up!'],
    growth: ['Continued practice will help.', 'Keep practising.', 'Regular practice recommended.'],
    help: ['Extra help recommended.', 'Extra help is available.', 'Please check in for help.'],
    pleasure: ['A pleasure to teach.', 'A pleasure to have in class.', 'Great to have in class.'],
  },
};
