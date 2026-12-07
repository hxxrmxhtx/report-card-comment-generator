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
    'This term, the class has studied {list}.',
    'Learning this term has focused on {list}.',
    'This reporting period, students explored {list}.',
    'Topics covered so far this term include {list}.',
    'This term, the class has worked on {list}.',
  ],
  warm: [
    "It has been a busy term exploring {list}!",
    'This term, the class has been learning all about {list}.',
    'The class has enjoyed working through {list} this term.',
    "It's been a full term of learning, covering {list}.",
    'The class has had a great time digging into {list} this term.',
  ],
  direct: [
    'This term covered {list}.',
    'The class studied {list} this term.',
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
      '{Subj} {v:demonstrate|demonstrates} a thorough understanding of {list} and {v:apply|applies} this knowledge with skill.',
      '{Subj} {v:show|shows} excellent command of {list}, consistently producing work of high quality.',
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
        n: '{Subj} {v:show|shows} a solid grasp of {list}, and careful review of completed work will lead to even stronger results.',
      },
      'In {list}, {subj} {v:work|works} competently and {v:are|is} becoming increasingly consistent.',
      {
        p: '{Subj} {v:have|has} a good understanding of {list} and {v:are|is} encouraged to review {pos} work carefully to catch small errors.',
        n: '{Subj} {v:have|has} a good understanding of {list} and {v:are|is} encouraged to review all work carefully to catch small errors.',
      },
      '{Subj} {v:apply|applies} the key ideas of {list} effectively and would benefit from attempting more challenging tasks.',
    ],
    developing: [
      {
        p: '{Subj} {v:demonstrate|demonstrates} some understanding of {list}; regular practice will help strengthen {pos} skills in {area}.',
        n: '{Subj} {v:demonstrate|demonstrates} some understanding of {list}; regular practice will help strengthen skills in {area}.',
      },
      {
        p: '{Subj} {v:are|is} developing {pos} understanding of {list} and would benefit from revisiting class examples and feedback.',
        n: '{Subj} {v:are|is} developing an understanding of {list} and would benefit from revisiting class examples and feedback.',
      },
      'In {list}, {subj} can complete familiar tasks but {v:find|finds} it challenging to work through every part independently; continued practice is recommended.',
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
        p: '{Subj} truly {v:shine|shines} in {list}! {Pos} work is thoughtful, skilful, and a joy to see.',
        n: '{Subj} truly {v:shine|shines} in {list}, producing work that is thoughtful, skilful, and a joy to see.',
      },
      'It has been a pleasure to watch {objR} tackle {list} with such enthusiasm and skill.',
      '{Subj} {v:have|has} developed a wonderful understanding of {list} and {v:approach|approaches} new challenges with curiosity and confidence.',
      {
        p: '{Subj} {v:have|has} truly mastered {list}, and {pos} hard work really shows.',
        n: '{Subj} {v:have|has} truly mastered {list}, and that hard work really shows.',
      },
    ],
    solid: [
      {
        p: '{Subj} {v:have|has} built a solid understanding of {list}, and with a little extra care checking {pos} work, {sub} will go even further.',
        n: '{Subj} {v:have|has} built a solid understanding of {list}, and with a little extra care in checking work, even greater success is within reach.',
      },
      "It's been great to see {objR} grow more confident with {list} as the term has gone on.",
      '{Subj} {v:are|is} doing well with {list} and {v:are|is} becoming more confident with every lesson.',
      '{Subj} {v:have|has} a good handle on {list} and {v:take|takes} on new challenges in {area} with a positive attitude.',
      {
        p: '{Subj} {v:understand|understands} {list} well, and small habits like reviewing work before handing it in will help {obj} shine even brighter.',
        n: '{Subj} {v:understand|understands} {list} well, and small habits like reviewing work before handing it in will make that understanding shine even brighter.',
      },
    ],
    developing: [
      {
        p: '{Subj} {v:are|is} working hard to build {pos} understanding of {list}, and steady practice will help it all click.',
        n: '{Subj} {v:are|is} working hard to build an understanding of {list}, and steady practice will help it all click.',
      },
      '{Subj} {v:have|has} made a good start with {list}; revisiting class examples and feedback would be a great next step.',
      {
        p: '{Subj} {v:are|is} growing in {list}, and every bit of practice is helping {obj} feel more comfortable with {area}.',
        n: '{Subj} {v:are|is} growing in {list}, and every bit of practice is building comfort and confidence with {area}.',
      },
      {
        p: '{Subj} {v:are|is} putting real effort into {list}; with continued practice, {pos} skills will keep getting stronger.',
        n: '{Subj} {v:are|is} putting real effort into {list}; with continued practice, these skills will keep getting stronger.',
      },
      {
        p: '{Subj} {v:are|is} well on {pos} way with {list}, and continued practice will keep that progress going.',
        n: '{Subj} {v:are|is} making steady progress with {list}, and continued practice will keep that progress going.',
      },
    ],
    support: [
      {
        p: '{Subj} {v:are|is} finding {list} tricky right now, and extra help sessions would be a great way for {obj} to work through {area}.',
        n: '{Subj} {v:are|is} finding {list} tricky right now, and extra help sessions would be a wonderful way to work through {area} together.',
      },
      {
        p: '{Subj} {v:are|is} still building confidence with {list}; with some extra support and practice, {sub} can get there.',
        n: '{Subj} {v:are|is} still building confidence with {list}; with some extra support and practice, real progress is within reach.',
      },
      'This term has brought some challenges in {list} for {objR}, and regular check-ins together will help build a stronger foundation.',
      '{Subj} {v:need|needs} a bit more support with {list}, and extra help sessions would make a real difference.',
      'With extra practice and support, {subj} can continue to grow in {list}.',
    ],
  },

  direct: {
    strong: [
      '{Subj} {v:are|is} strong in {list}.',
      '{Subj} {v:have|has} a thorough understanding of {list}.',
      '{Subj} {v:excel|excels} in {list} and {v:produce|produces} high-quality work.',
      '{Subj} {v:show|shows} excellent skills in {list}.',
      '{Subj} {v:handle|handles} {list} skilfully and independently.',
    ],
    solid: [
      '{Subj} {v:are|is} capable in {list} but {v:make|makes} occasional errors.',
      '{Subj} {v:have|has} a good understanding of {list}; reviewing work carefully will strengthen results.',
      '{Subj} {v:do|does} well in {list} and should now try more challenging tasks.',
      '{Subj} {v:understand|understands} {list} well, with minor errors.',
      '{Subj} {v:show|shows} solid skills in {list}.',
    ],
    developing: [
      '{Subj} {v:are|is} developing skills in {list} and {v:need|needs} more practice.',
      '{Subj} {v:have|has} some understanding of {list}; regular practice is needed.',
      '{Subj} {v:find|finds} parts of {list} difficult and should revisit class examples and feedback.',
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
      '{Subj} {v:are|is} consistent in {list}, with minor errors.',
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
    G: '{v:complete|completes} most tasks on time',
    S: 'complete tasks on time more consistently',
    N: 'come to class prepared with completed work',
    short: 'submit work on time',
  },
  {
    id: 'org',
    abbr: 'Org',
    label: 'Organization',
    noun: 'organization',
    E: '{v:keep|keeps} work and materials exceptionally well organized',
    G: '{v:keep|keeps} work well organized',
    S: 'keep work and materials more organized',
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
    'It is wonderful to see how {subj} {strengths}.',
    "It's been a pleasure to see how {subj} {strengths}.",
    '{Subj} {strengths}, and that sets a great example for the class.',
    'A real strength is the way {subj} {strengths}.',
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
    'As a next step, {subj} can work to {nexts}.',
    '{Subj} can keep growing by making an effort to {nexts}.',
    'A great goal for next term would be for {objR} to {nexts}.',
    '{Subj} {v:are|is} encouraged to {nexts}; small changes here will make a big difference.',
    'Going forward, a great goal for {objR} is to {nexts}.',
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
        p: '{Subj} {v:have|has} missed a significant amount of class time, which has limited {pos} opportunities to learn and practise new skills.',
        n: '{Subj} {v:have|has} missed a significant amount of class time, which has limited opportunities to learn and practise new skills.',
      },
      'Frequent absences have affected progress this term, and regular attendance is essential going forward.',
      'Regular attendance is essential for continued progress, and frequent absences this term have made it difficult for {objR} to keep pace.',
    ],
  },
  warm: {
    consistent: [
      '{Subj} {v:are|is} here and ready to learn every day, and that consistency really pays off.',
      '{Subj} {v:attend|attends} class reliably, and it makes a real difference.',
      "It's wonderful to have {objR} in class so consistently.",
    ],
    occasional: [
      '{Subj} {v:have|has} missed a few days this term, and being in class every day will help keep the momentum going.',
      'A few absences and late arrivals have made it harder to keep up at times, and {subj} will benefit from being in class every day.',
      'Being in class a little more consistently will help {objR} stay connected with everything the class is learning.',
    ],
    frequent: [
      '{Subj} {v:have|has} missed quite a bit of class this term, and those absences have made it harder to keep up; attending more often will make a big difference.',
      'Frequent absences have made it tough to keep up with new learning, and attending more regularly will help {objR} catch up.',
      'Attending class more regularly will help {objR} feel more confident and connected to the learning.',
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
        p: '{Subj} {v:bring|brings} great energy to class discussions, and {pos} ideas are always a highlight.',
        n: '{Subj} {v:bring|brings} great energy to class discussions and shares ideas that are always a highlight.',
      },
      '{Subj} readily {v:jump|jumps} into discussions and {v:share|shares} ideas with the class.',
      'Class discussions are richer thanks to the thoughtful contributions {subj} {v:make|makes}.',
    ],
    listener: [
      {
        p: '{Subj} {v:are|is} a thoughtful listener, and sharing {pos} ideas more often would be wonderful, since they are always worth hearing.',
        n: '{Subj} {v:are|is} a thoughtful listener, and those insightful ideas deserve to be shared aloud more often.',
      },
      'When {subj} {v:share|shares}, the ideas are insightful, and more frequent contributions to class discussions are encouraged.',
      '{Subj} {v:listen|listens} carefully in class, and sharing more of those great ideas aloud is a wonderful next step.',
    ],
    encourage: [
      'Sharing ideas more often during class is a great goal for {objR}, since every voice adds something to class discussions.',
      'Participating a little more in discussions will help {objR} build confidence, and every contribution is welcome.',
      '{Subj} {v:are|is} encouraged to speak up more in class; those ideas deserve to be heard.',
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
      '{Subj} {v:show|shows} a strong interest in the learning and consistently {v:seek|seeks} to deepen understanding.',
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
      '{Subj} reliably {v:stay|stays} on task in class.',
      '{Subj} {v:settle|settles} into tasks quickly and {v:stay|stays} focused.',
    ],
    redirect: [
      'With a few gentle reminders, {subj} can get back on track, and building that focus independently will be a great goal.',
      'Staying focused can be tricky at times, and using strategies to stay on task will help {objR} make the most of class time.',
      'Building focus during lessons is a great goal, and with a little practice {subj} can get there.',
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
      '{Subj} {v:are|is} well positioned for continued success next term.',
      'Continued effort will support further success next term.',
      '{Subj} can build on this progress next term.',
    ],
    keepup: [
      '{Subj} should continue to work with the same dedication.',
      '{Subj} {v:are|is} encouraged to keep up the excellent work.',
      'Maintaining this excellent effort will serve {objR} well.',
    ],
    growth: [
      'With continued practice and effort, {subj} will continue to make steady progress.',
      'Consistent practice and review will support continued growth.',
      'Ongoing review and practice will help {objR} continue to grow.',
    ],
    help: [
      '{Subj} {v:are|is} encouraged to attend extra help sessions and to ask for clarification whenever needed.',
      'Extra help is available, and {subj} {v:are|is} encouraged to make use of it.',
      'Regular use of extra help will support continued progress.',
    ],
    pleasure: [
      '{Subj} {v:are|is} a pleasure to have in class.',
      'It is a pleasure to teach {objR}.',
      '{Subj} {v:are|is} a valued member of the class.',
    ],
  },
  warm: {
    ahead: [
      'Exciting things are ahead for {objR} next term!',
      '{Subj} {v:are|is} set up for a great term ahead!',
      'Here is to an even better term ahead for {objR}!',
    ],
    keepup: ['{Subj} should be proud of this great work!', '{Subj} {v:are|is} encouraged to keep shining!', '{Subj} {v:have|has} put in fantastic effort this term and should keep it up!'],
    growth: [
      'With continued practice, {subj} will keep growing!',
      'Every bit of practice counts, and {subj} {v:are|is} on a great path of growth.',
      'With continued practice, great things are ahead for {objR}!',
    ],
    help: [
      'Extra help is always available, and it would be a great support for {objR}!',
      'Reaching out for help whenever something is unclear will make a big difference.',
      '{Subj} {v:are|is} encouraged to seek extra support anytime it is needed.',
    ],
    pleasure: [
      '{Subj} {v:are|is} an absolute pleasure to have in class!',
      '{Subj} {v:have|has} been a joy to have in class this term!',
      '{Subj} {v:are|is} a wonderful part of the class!',
    ],
  },
  direct: {
    ahead: ['Continued progress is expected next term.', 'Next term, {subj} should build on this progress.', '{Subj} {v:are|is} ready for next term.'],
    keepup: ['{Subj} should keep up the good work.', '{Subj} should continue this level of effort.', 'This level of effort should continue.'],
    growth: ['Regular practice is needed to keep improving.', '{Subj} should continue to practise regularly.', 'Continued effort and practice will lead to improvement.'],
    help: ['{Subj} should attend extra help.', 'Extra help is available and recommended.', 'Regular extra help is recommended.'],
    pleasure: ['{Subj} {v:are|is} a pleasure to have in class.', '{Subj} {v:are|is} a positive presence in class.', '{Subj} {v:contribute|contributes} positively to the class.'],
  },
  concise: {
    ahead: ['Best wishes for next term.', 'Continued progress expected next term.', 'Looking forward to next term.'],
    keepup: ['Excellent effort this term.', 'Strong work overall.', 'Consistently strong effort.'],
    growth: ['Continued practice will help.', 'Ongoing practice recommended.', 'Regular practice recommended.'],
    help: ['Extra help recommended.', 'Extra help is available.', 'Please check in for help.'],
    pleasure: ['A pleasure to teach.', 'A pleasure to have in class.', 'Great to have in class.'],
  },
};
