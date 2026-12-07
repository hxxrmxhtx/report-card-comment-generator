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
/* Style rules (from Ontario's Growing Success and board/department     */
/* guides on report card comments):                                     */
/*  - third person, plain parent-friendly language, no jargon            */
/*  - strengths first, then needs, each need paired with a next step     */
/*  - next steps are specific and start from what the student can do    */
/*  - no absolutes (always / never / best), no cheering ("Well done!"),  */
/*    no predictions ("will"); prefer "can", "could", "would benefit"    */
/* Tests enforce the voice rules for every string in this file.          */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Opening: what the class has studied (optional, off by default)       */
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
    'It has been a busy term exploring {list}.',
    'This term, the class has been learning about {list}.',
    'The class has enjoyed working through {list} this term.',
    'It has been a full term of learning, covering {list}.',
    'The class has had a great time digging into {list} this term.',
  ],
  direct: [
    'This term covered {list}.',
    'The class studied {list} this term.',
    'Topics this term: {list}.',
    'Units covered so far: {list}.',
    'This term focused on {list}.',
  ],
  concise: ['Topics: {list}.', 'This term: {list}.', 'Covered: {list}.', 'Term topics: {list}.', 'Studied: {list}.'],
};

/* ------------------------------------------------------------------ */
/* Achievement bands                                                    */
/*   strong = M / 4 (exceeds), solid = 3 (meets), developing = 2         */
/*   (approaching), support = 1 / R (below)                              */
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
      '{Subj} {v:are|is} highly proficient in {list} and can apply these skills independently in a range of situations.',
      '{Subj} {v:demonstrate|demonstrates} a clear and confident understanding of {list}, making insightful connections in {area}.',
      'Work in {list} reflects a high degree of skill, and {subj} consistently {v:exceed|exceeds} expectations.',
    ],
    solid: [
      '{Subj} {v:demonstrate|demonstrates} a considerable understanding of {list}, with occasional minor errors.',
      {
        p: '{Subj} {v:show|shows} a solid grasp of {list}; careful review of {pos} work can help {obj} reach the next level.',
        n: '{Subj} {v:show|shows} a solid grasp of {list}, and careful review of completed work can lead to even stronger results.',
      },
      'In {list}, {subj} {v:work|works} competently and {v:are|is} becoming increasingly consistent.',
      {
        p: '{Subj} {v:have|has} a good understanding of {list} and {v:are|is} encouraged to review {pos} work carefully to catch small errors.',
        n: '{Subj} {v:have|has} a good understanding of {list} and {v:are|is} encouraged to review all work carefully to catch small errors.',
      },
      '{Subj} {v:apply|applies} the key ideas of {list} effectively and would benefit from attempting more challenging tasks.',
      '{Subj} {v:have|has} a good grasp of {list} and can complete most tasks independently.',
      '{Subj} {v:are|is} able to apply skills in {list} with growing confidence; applying these skills more consistently would strengthen this work.',
      'In {list}, {subj} {v:meet|meets} expectations and would benefit from taking on more complex tasks to deepen understanding.',
    ],
    developing: [
      {
        p: '{Subj} {v:demonstrate|demonstrates} some understanding of {list}; regular practice can help strengthen {pos} skills in {area}.',
        n: '{Subj} {v:demonstrate|demonstrates} some understanding of {list}; regular practice can help strengthen skills in {area}.',
      },
      {
        p: '{Subj} {v:are|is} developing {pos} understanding of {list} and would benefit from revisiting class examples and feedback.',
        n: '{Subj} {v:are|is} developing an understanding of {list} and would benefit from revisiting class examples and feedback.',
      },
      'In {list}, {subj} can complete familiar tasks but {v:find|finds} it challenging to work through every part independently; continued practice is recommended.',
      '{Subj} {v:have|has} a developing grasp of {list}, and a next step is to practise these skills more consistently.',
      '{Subj} {v:are|is} making progress in {list}; reviewing feedback and correcting errors can help consolidate this learning.',
      '{Subj} {v:are|is} working toward a fuller understanding of {list} and would benefit from more practice applying these skills independently.',
      'With support, {subj} can complete tasks in {list}; building greater independence in {area} is an important next step.',
      {
        p: '{Subj} {v:are|is} beginning to build confidence in {list}, and asking questions when something is unclear can support {pos} progress.',
        n: '{Subj} {v:are|is} beginning to build confidence in {list}, and asking questions when something is unclear can support further progress.',
      },
    ],
    support: [
      '{Subj} {v:are|is} finding {list} challenging at this time and would benefit from additional support and practice.',
      '{Subj} {v:demonstrate|demonstrates} limited understanding of {list}; attending extra help sessions is strongly recommended.',
      'In {list}, {subj} {v:require|requires} further support to complete tasks independently, and regular check-ins can help close gaps in understanding.',
      {
        p: '{Subj} {v:need|needs} to strengthen {pos} foundational skills in {list}, and regular review with teacher support is recommended.',
        n: '{Subj} {v:need|needs} to strengthen foundational skills in {list}, and regular review with teacher support is recommended.',
      },
      'Further work is needed in {list}; with consistent practice and support, {subj} can build the understanding needed to succeed.',
      '{Subj} {v:have|has} difficulty with {list} at this time and would benefit from reviewing key ideas with teacher support.',
      'Building a stronger foundation in {list} is an important next step for {objR}, and regular practice with support is recommended.',
      '{Subj} {v:are|is} not yet meeting expectations in {list}; targeted practice and regular check-ins are recommended.',
    ],
  },

  warm: {
    strong: [
      {
        p: "{Subj} {v:have|has} done a wonderful job with {list}, and it's been lovely to watch {pos} confidence grow.",
        n: "{Subj} {v:have|has} done a wonderful job with {list}, and it's been lovely to see such growing confidence.",
      },
      {
        p: '{Subj} truly {v:shine|shines} in {list}. {Pos} work is thoughtful, skilful, and a joy to see.',
        n: '{Subj} truly {v:shine|shines} in {list}, producing work that is thoughtful, skilful, and a joy to see.',
      },
      'It has been a pleasure to watch {objR} tackle {list} with such enthusiasm and skill.',
      '{Subj} {v:have|has} developed a wonderful understanding of {list} and {v:approach|approaches} new challenges with curiosity and confidence.',
      {
        p: '{Subj} {v:have|has} truly mastered {list}, and {pos} hard work really shows.',
        n: '{Subj} {v:have|has} truly mastered {list}, and that hard work really shows.',
      },
      '{Subj} {v:approach|approaches} {list} with enthusiasm, and the results are impressive.',
      {
        p: '{Subj} {v:have|has} grown into a confident learner in {list}, and {pos} skills continue to flourish.',
        n: '{Subj} {v:have|has} grown into a confident learner in {list}, and those skills continue to flourish.',
      },
      'The work {subj} {v:produce|produces} in {list} is thoughtful and of excellent quality.',
    ],
    solid: [
      {
        p: '{Subj} {v:have|has} built a solid understanding of {list}, and with a little extra care checking {pos} work, {sub} can go even further.',
        n: '{Subj} {v:have|has} built a solid understanding of {list}, and with a little extra care in checking work, even greater success is within reach.',
      },
      "It's been great to see {objR} grow more confident with {list} as the term has gone on.",
      '{Subj} {v:are|is} doing well with {list} and {v:are|is} becoming more confident with each lesson.',
      '{Subj} {v:have|has} a good handle on {list} and {v:take|takes} on new challenges in {area} with a positive attitude.',
      {
        p: '{Subj} {v:understand|understands} {list} well, and small habits like reviewing work before handing it in can help {obj} shine even brighter.',
        n: '{Subj} {v:understand|understands} {list} well, and small habits like reviewing work before handing it in can make that understanding shine even brighter.',
      },
      '{Subj} {v:are|is} building real confidence in {list}, and that steady effort is paying off.',
      {
        p: '{Subj} {v:have|has} worked well in {list}, and stretching {ref} with more challenging tasks could take this learning even further.',
        n: '{Subj} {v:have|has} worked well in {list}, and taking on more challenging tasks could take this learning even further.',
      },
      'Good progress in {list} this term shows how hard {subj} {v:have|has} been working.',
    ],
    developing: [
      {
        p: '{Subj} {v:are|is} working hard to build {pos} understanding of {list}, and steady practice can help it all click.',
        n: '{Subj} {v:are|is} working hard to build an understanding of {list}, and steady practice can help it all click.',
      },
      '{Subj} {v:have|has} made a good start with {list}; revisiting class examples and feedback would be a great next step.',
      {
        p: '{Subj} {v:are|is} growing in {list}, and each bit of practice is helping {obj} feel more comfortable with {area}.',
        n: '{Subj} {v:are|is} growing in {list}, and each bit of practice is building comfort and confidence with {area}.',
      },
      {
        p: '{Subj} {v:are|is} putting real effort into {list}; with continued practice, {pos} skills can keep getting stronger.',
        n: '{Subj} {v:are|is} putting real effort into {list}; with continued practice, these skills can keep getting stronger.',
      },
      {
        p: '{Subj} {v:are|is} well on {pos} way with {list}, and continued practice can keep that progress going.',
        n: '{Subj} {v:are|is} making steady progress with {list}, and continued practice can keep that progress going.',
      },
      '{Subj} {v:are|is} taking positive steps in {list}, and regular practice can help these skills grow.',
      {
        p: '{Subj} {v:have|has} shown real persistence in {list}; revisiting tricky ideas with support can help {obj} feel more confident.',
        n: '{Subj} {v:have|has} shown real persistence in {list}; revisiting tricky ideas with support can build further confidence.',
      },
      'Each week brings new progress in {list} for {objR}, and continued practice can keep that momentum going.',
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
      'This term has brought some challenges in {list} for {objR}, and regular check-ins can help build a stronger foundation.',
      '{Subj} {v:need|needs} a bit more support with {list}, and extra help sessions would make a real difference.',
      'With extra practice and support, {subj} can continue to grow in {list}.',
      '{Subj} {v:are|is} working hard on {list}, and extra support can help these skills come together.',
      'Small, steady steps in {list} can make a big difference for {objR}, and regular extra help is a great way to get there.',
      {
        p: '{Subj} {v:are|is} still finding {pos} footing in {list}; practising key ideas with support can help build confidence.',
        n: '{Subj} {v:are|is} still finding a footing in {list}; practising key ideas with support can help build confidence.',
      },
    ],
  },

  direct: {
    strong: [
      '{Subj} {v:are|is} strong in {list}.',
      '{Subj} {v:have|has} a thorough understanding of {list}.',
      '{Subj} {v:excel|excels} in {list} and {v:produce|produces} high-quality work.',
      '{Subj} {v:show|shows} excellent skills in {list}.',
      '{Subj} {v:handle|handles} {list} skilfully and independently.',
      '{Subj} {v:are|is} proficient in {list}.',
      '{Subj} {v:exceed|exceeds} expectations in {list}.',
    ],
    solid: [
      '{Subj} {v:are|is} capable in {list} but {v:make|makes} occasional errors.',
      '{Subj} {v:have|has} a good understanding of {list}; reviewing work carefully can strengthen results.',
      '{Subj} {v:do|does} well in {list} and should now try more challenging tasks.',
      '{Subj} {v:understand|understands} {list} well, with minor errors.',
      '{Subj} {v:show|shows} solid skills in {list}.',
      '{Subj} {v:meet|meets} expectations in {list}.',
      '{Subj} {v:are|is} competent in {list} and can complete most tasks independently.',
    ],
    developing: [
      '{Subj} {v:are|is} developing skills in {list} and {v:need|needs} more practice.',
      '{Subj} {v:have|has} some understanding of {list}; regular practice is needed.',
      '{Subj} {v:find|finds} parts of {list} difficult and should revisit class examples and feedback.',
      '{Subj} {v:need|needs} more consistent practice with {list}.',
      'In {list}, {subj} can complete basic tasks but {v:make|makes} errors on more complex work.',
      '{Subj} {v:are|is} approaching expectations in {list}.',
      '{Subj} {v:require|requires} more practice to work independently in {list}.',
    ],
    support: [
      '{Subj} {v:are|is} struggling with {list} and should attend extra help.',
      '{Subj} {v:have|has} limited understanding of {list}; extra help is recommended.',
      '{Subj} {v:need|needs} significant support in {list}.',
      '{Subj} {v:are|is} not yet meeting expectations in {list} and should seek extra help.',
      'Gaps remain in {list}; {subj} should attend extra help regularly.',
      '{Subj} {v:have|has} difficulty with {list} and {v:need|needs} additional support.',
      '{Subj} {v:are|is} working below expectations in {list}.',
    ],
  },

  concise: {
    strong: [
      '{Subj} {v:excel|excels} in {list}.',
      '{Subj} {v:are|is} strong in {list}.',
      '{Subj} {v:show|shows} thorough understanding of {list}.',
      '{Subj} {v:work|works} confidently in {list}.',
      '{Subj} {v:produce|produces} excellent work in {list}.',
      '{Subj} {v:are|is} proficient in {list}.',
      '{Subj} {v:exceed|exceeds} expectations in {list}.',
    ],
    solid: [
      '{Subj} {v:are|is} capable in {list}.',
      '{Subj} {v:understand|understands} {list} well.',
      '{Subj} {v:do|does} solid work in {list}.',
      '{Subj} {v:show|shows} good skill in {list}.',
      '{Subj} {v:are|is} consistent in {list}, with minor errors.',
      '{Subj} {v:meet|meets} expectations in {list}.',
      '{Subj} {v:are|is} competent in {list}.',
    ],
    developing: [
      '{Subj} {v:are|is} developing in {list}.',
      '{Subj} {v:need|needs} more practice with {list}.',
      '{Subj} {v:show|shows} some understanding of {list}.',
      '{Subj} {v:are|is} building skills in {list}.',
      '{Subj} should practise {list} regularly.',
      '{Subj} {v:are|is} approaching expectations in {list}.',
      '{Subj} {v:need|needs} to consolidate {list}.',
    ],
    support: [
      '{Subj} {v:need|needs} support in {list}.',
      '{Subj} {v:find|finds} {list} challenging.',
      '{Subj} should attend extra help for {list}.',
      '{Subj} {v:have|has} limited understanding of {list}.',
      '{Subj} {v:are|is} not yet secure in {list}.',
      '{Subj} {v:require|requires} support in {list}.',
      '{Subj} {v:are|is} below expectations in {list}.',
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Stretch next step: for students with no weaker area, so every        */
/* comment still includes a next step (as Growing Success expects).     */
/* ------------------------------------------------------------------ */

export const STRETCH: Record<Tone, Template[]> = {
  professional: [
    'As a next step, {subj} could extend this learning by taking on more complex, open-ended tasks.',
    '{Subj} {v:are|is} encouraged to deepen this learning by explaining ideas in greater detail and applying those ideas in new situations.',
    'A next step is for {objR} to keep seeking out challenges that stretch this understanding further.',
    'To continue growing, {subj} could take on leadership roles in group work and share strategies with peers.',
    'It is recommended that {subj} continue to pursue extension tasks to build on these strengths.',
  ],
  warm: [
    'A great next step is for {objR} to explore more challenging, open-ended tasks to stretch this learning even further.',
    '{Subj} {v:are|is} ready for new challenges, and applying these skills in fresh situations can make this learning even richer.',
    'To keep growing, {subj} could share strategies with classmates and take on extension tasks.',
    'Exploring topics in even greater depth would be a wonderful next step for {objR}.',
  ],
  direct: [
    'Next step: {subj} should take on more complex tasks.',
    '{Subj} should apply these skills in new situations.',
    'To extend learning, {subj} should attempt extension tasks.',
    '{Subj} should continue to seek out greater challenges.',
  ],
  concise: ['Next step: extension tasks.', 'Next: apply skills in new situations.', 'Goal: take on more complex tasks.', 'Next step: greater challenges.'],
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
  /** Conjugated verb phrases (no pronouns) for E and G; one is chosen per student. */
  E: string[];
  G: string[];
  /** Base-form verb phrases (no pronouns) for S and N. */
  S: string[];
  N: string[];
  /** Short base-form next step for the concise tone. */
  short: string;
}

export const LEARNING_SKILLS: LearningSkillDef[] = [
  {
    id: 'resp',
    abbr: 'Resp',
    label: 'Responsibility',
    noun: 'responsibility',
    E: [
      '{v:take|takes} full responsibility for completing work on time',
      '{v:complete|completes} tasks thoroughly and on time',
      '{v:fulfil|fulfils} responsibilities and commitments reliably',
    ],
    G: ['{v:complete|completes} most tasks on time', '{v:are|is} generally reliable in completing work on time'],
    S: ['complete tasks on time more consistently', 'manage time so that work is completed by deadlines'],
    N: ['come to class prepared with completed work', 'complete and submit work by agreed-upon deadlines'],
    short: 'submit work on time',
  },
  {
    id: 'org',
    abbr: 'Org',
    label: 'Organization',
    noun: 'organization',
    E: [
      '{v:keep|keeps} work and materials exceptionally well organized',
      '{v:manage|manages} time and materials very effectively',
      '{v:plan|plans} work carefully and {v:follow|follows} through',
    ],
    G: ['{v:keep|keeps} work well organized', '{v:organize|organizes} work and materials effectively'],
    S: ['keep work and materials more organized', 'plan ahead to manage tasks and deadlines'],
    N: ['use a planner to keep track of materials and deadlines', 'develop a routine for organizing work and materials'],
    short: 'stay organized',
  },
  {
    id: 'ind',
    abbr: 'Indep',
    label: 'Independent Work',
    noun: 'independent work',
    E: [
      '{v:make|makes} excellent use of class time',
      '{v:work|works} independently with focus and purpose',
      '{v:follow|follows} instructions and {v:complete|completes} tasks with minimal supervision',
    ],
    G: ['{v:work|works} independently on most tasks', '{v:use|uses} class time productively'],
    S: ['use class time more productively', 'work through tasks with less prompting'],
    N: ['work independently during class time', 'stay on task and complete work during class'],
    short: 'use class time well',
  },
  {
    id: 'col',
    abbr: 'Collab',
    label: 'Collaboration',
    noun: 'collaboration',
    E: [
      '{v:collaborate|collaborates} respectfully and effectively with peers',
      '{v:work|works} well in a variety of group settings and {v:share|shares} ideas generously',
      '{v:build|builds} positive working relationships with peers',
    ],
    G: ['{v:work|works} well with classmates', '{v:contribute|contributes} positively to group work'],
    S: ['contribute more actively during group work', 'share ideas and responsibilities more evenly in group tasks'],
    N: ['work cooperatively with peers during group tasks', 'listen to and build on the ideas of others'],
    short: 'contribute to group work',
  },
  {
    id: 'ini',
    abbr: 'Init',
    label: 'Initiative',
    noun: 'initiative',
    E: [
      '{v:approach|approaches} new learning with curiosity',
      '{v:seek|seeks} out new challenges with enthusiasm',
      '{v:show|shows} initiative in extending learning',
    ],
    G: ['{v:ask|asks} questions when clarification is needed', '{v:show|shows} interest in new learning'],
    S: ['seek help when something is unclear', 'take more risks when trying new tasks'],
    N: ['take the initiative to ask questions', 'approach new tasks with a willingness to try'],
    short: 'ask for help when needed',
  },
  {
    id: 'sr',
    abbr: 'Self-Reg',
    label: 'Self-Regulation',
    noun: 'self-regulation',
    E: [
      '{v:set|sets} meaningful goals based on feedback',
      '{v:reflect|reflects} thoughtfully on progress and {v:adjust|adjusts} strategies',
      '{v:persevere|perseveres} when tasks are challenging',
    ],
    G: ['{v:respond|responds} well to feedback', '{v:persevere|perseveres} with most tasks'],
    S: ['use feedback to set goals', 'persevere when tasks become challenging'],
    N: ['reflect on feedback to improve future work', 'monitor progress and ask for help when needed'],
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
    'Regarding work habits, {subj} {strengths}.',
    '{Subj} {strengths}, which supports success in class.',
  ],
  warm: [
    'In class, {subj} {strengths}, which is wonderful to see.',
    'It is wonderful to see how {subj} {strengths}.',
    "It's been a pleasure to see how {subj} {strengths}.",
    '{Subj} {strengths}, and that sets a great example for the class.',
    'A real strength is the way {subj} {strengths}.',
    '{Subj} {strengths}, and that effort really shows.',
    'It is great to see that {subj} {strengths}.',
  ],
  direct: [
    '{Subj} {strengths}.',
    'In class, {subj} {strengths}.',
    'As a learner, {subj} {strengths}.',
    'Learning skills: {subj} {strengths}.',
    'In terms of work habits, {subj} {strengths}.',
    'Work habits: {subj} {strengths}.',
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
    'It is recommended that {subj} {nexts}.',
    '{Subj} would benefit from making a consistent effort to {nexts}.',
  ],
  warm: [
    'As a next step, {subj} can work to {nexts}.',
    '{Subj} can keep growing by making an effort to {nexts}.',
    'A great goal for next term would be for {objR} to {nexts}.',
    '{Subj} {v:are|is} encouraged to {nexts}; small changes here can make a big difference.',
    'Going forward, a great goal for {objR} is to {nexts}.',
    'A helpful next step would be for {objR} to {nexts}.',
  ],
  direct: [
    '{Subj} {v:need|needs} to {nexts}.',
    'Next step: {subj} should {nexts}.',
    '{Subj} should {nexts}.',
    'Going forward, {subj} must {nexts}.',
    'To improve, {subj} should {nexts}.',
    'It is recommended that {subj} {nexts}.',
  ],
  concise: ['Next steps: {nexts}.', 'Goal: {nexts}.', '{Subj} should {nexts}.', 'Next: {nexts}.', 'Work on: {nexts}.'],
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
      'Regular, punctual attendance has supported {objR} in keeping up with new learning.',
    ],
    occasional: [
      'Occasional absences and late arrivals have affected continuity; regular, punctual attendance can support further progress.',
      {
        p: '{Subj} {v:have|has} missed some classes this term, and consistent attendance can help {obj} stay on track.',
        n: '{Subj} {v:have|has} missed some classes this term, and consistent attendance can make it easier to stay on track.',
      },
      'Some absences and lates this term have interrupted learning; more consistent attendance is encouraged.',
      'More regular attendance is recommended so that {subj} can build on each lesson.',
    ],
    frequent: [
      {
        p: '{Subj} {v:have|has} missed a significant amount of class time, which has limited {pos} opportunities to learn and practise new skills.',
        n: '{Subj} {v:have|has} missed a significant amount of class time, which has limited opportunities to learn and practise new skills.',
      },
      'Frequent absences have affected progress this term, and regular attendance is essential going forward.',
      'Regular attendance is essential for continued progress, and frequent absences this term have made it difficult for {objR} to keep pace.',
      'Attendance has been a barrier to progress this term; regular attendance is strongly recommended for {objR}.',
    ],
  },
  warm: {
    consistent: [
      '{Subj} {v:are|is} here and ready to learn each day, and that consistency really pays off.',
      '{Subj} {v:attend|attends} class reliably, and it makes a real difference.',
      "It's wonderful to have {objR} in class so consistently.",
      'Strong attendance has helped {objR} stay connected with all the learning this term.',
    ],
    occasional: [
      '{Subj} {v:have|has} missed a few days this term, and being in class each day can help keep the momentum going.',
      'A few absences and late arrivals have made it harder to keep up at times, and {subj} would benefit from being in class each day.',
      'Being in class a little more consistently can help {objR} stay connected with everything the class is learning.',
      'Coming to class each day can help {objR} build on the great work already underway.',
    ],
    frequent: [
      '{Subj} {v:have|has} missed quite a bit of class this term, and those absences have made it harder to keep up; attending more often can make a big difference.',
      'Frequent absences have made it tough to keep up with new learning, and attending more regularly can help {objR} catch up.',
      'Attending class more regularly can help {objR} feel more confident and connected to the learning.',
      'More regular attendance would give {objR} the chance to build on each lesson and grow in confidence.',
    ],
  },
  direct: {
    consistent: ['{Subj} {v:attend|attends} class consistently.', '{Subj} {v:have|has} excellent attendance.', 'Attendance has been consistent and punctual.'],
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
      '{Subj} {v:participate|participates} actively and {v:support|supports} the learning of others.',
    ],
    listener: [
      '{Subj} {v:are|is} an attentive listener who contributes thoughtfully when called upon.',
      {
        p: '{Subj} {v:listen|listens} attentively in class, and sharing ideas more often would further strengthen {pos} learning.',
        n: '{Subj} {v:listen|listens} attentively in class, and sharing ideas more often would further strengthen this learning.',
      },
      'While {subj} {v:listen|listens} carefully during lessons, more frequent contributions to discussions are encouraged.',
      '{Subj} {v:are|is} encouraged to share ideas more often, as these contributions are valuable to class discussions.',
    ],
    encourage: [
      '{Subj} {v:are|is} encouraged to participate more actively in class discussions and activities.',
      'Increased participation in class discussions would help {objR} consolidate learning and build confidence.',
      'Contributing more often during lessons would help {objR} deepen understanding.',
      'More active participation in class activities is recommended for {objR}.',
    ],
  },
  warm: {
    active: [
      {
        p: '{Subj} {v:bring|brings} great energy to class discussions, and {pos} ideas are a highlight.',
        n: '{Subj} {v:bring|brings} great energy to class discussions and shares ideas that are a highlight.',
      },
      '{Subj} readily {v:jump|jumps} into discussions and {v:share|shares} ideas with the class.',
      'Class discussions are richer thanks to the thoughtful contributions {subj} {v:make|makes}.',
      '{Subj} {v:are|is} an enthusiastic participant who helps make class discussions lively.',
    ],
    listener: [
      {
        p: '{Subj} {v:are|is} a thoughtful listener, and sharing {pos} ideas more often would be wonderful, since they are worth hearing.',
        n: '{Subj} {v:are|is} a thoughtful listener, and those insightful ideas deserve to be shared aloud more often.',
      },
      'When {subj} {v:share|shares}, the ideas are insightful, and more frequent contributions to class discussions are encouraged.',
      '{Subj} {v:listen|listens} carefully in class, and sharing more of those great ideas aloud is a wonderful next step.',
      '{Subj} {v:are|is} a careful listener with lots to offer, and speaking up more often can help others learn too.',
    ],
    encourage: [
      'Sharing ideas more often during class is a great goal for {objR}, since every voice adds something to class discussions.',
      'Participating a little more in discussions can help {objR} build confidence, and every contribution is welcome.',
      '{Subj} {v:are|is} encouraged to speak up more in class; those ideas deserve to be heard.',
      'Taking part more often in class activities can help {objR} feel even more connected to the learning.',
    ],
  },
  direct: {
    active: ['{Subj} {v:participate|participates} actively in class.', '{Subj} {v:contribute|contributes} regularly to discussions.', '{Subj} {v:are|is} an active contributor in class.'],
    listener: [
      '{Subj} {v:listen|listens} well but should share ideas more often.',
      '{Subj} {v:are|is} attentive in class and should contribute more to discussions.',
      '{Subj} {v:are|is} a good listener and should participate more.',
    ],
    encourage: ['{Subj} should participate more in class discussions.', '{Subj} {v:need|needs} to contribute more during class.', 'More participation in class is needed.'],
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
      '{Subj} {v:bring|brings} curiosity and commitment to class activities.',
    ],
    ontask: [
      '{Subj} consistently {v:remain|remains} focused and on task during lessons.',
      '{Subj} {v:settle|settles} into tasks promptly and {v:stay|stays} on task.',
      '{Subj} {v:maintain|maintains} focus throughout lessons and activities.',
      '{Subj} {v:use|uses} class time with focus and purpose.',
    ],
    redirect: [
      '{Subj} {v:benefit|benefits} from occasional reminders to remain focused during lessons.',
      '{Subj} would benefit from strategies to stay focused during class time.',
      'Maintaining focus during lessons is an area for growth for {objR}.',
      'Staying focused for longer periods is a next step for {objR}.',
    ],
  },
  warm: {
    engaged: [
      '{Subj} {v:bring|brings} wonderful curiosity and enthusiasm to each lesson.',
      "It's a joy to see how engaged and curious {subj} {v:are|is} in class.",
      '{Subj} {v:dive|dives} into new learning with such enthusiasm, and it is contagious.',
      'The curiosity {subj} {v:bring|brings} to class adds so much to the learning.',
    ],
    ontask: [
      '{Subj} {v:do|does} a great job of staying focused and on task during lessons.',
      '{Subj} reliably {v:stay|stays} on task in class.',
      '{Subj} {v:settle|settles} into tasks quickly and {v:stay|stays} focused.',
      '{Subj} {v:make|makes} great use of class time and {v:stay|stays} focused on the task at hand.',
    ],
    redirect: [
      'With a few gentle reminders, {subj} can get back on track, and building that focus independently would be a great goal.',
      'Staying focused can be tricky at times, and using strategies to stay on task can help {objR} make the most of class time.',
      'Building focus during lessons is a great goal, and with a little practice {subj} can get there.',
      'Finding strategies to stay focused can help {objR} get even more out of each lesson.',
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
      'Next term offers new opportunities for {objR} to build on this work.',
      'Continued effort can support further success next term.',
      '{Subj} can build on this progress next term.',
      'Continued effort and engagement can help {objR} achieve further success next term.',
    ],
    keepup: [
      '{Subj} {v:are|is} encouraged to keep up the excellent work.',
      'Maintaining this excellent effort can serve {objR} well.',
      '{Subj} should continue to work with the same dedication.',
      "{Subj} should be proud of this term's achievements.",
    ],
    growth: [
      'With continued practice and effort, {subj} can continue to make steady progress.',
      'Consistent practice and review can support continued growth.',
      'Ongoing review and practice can help {objR} continue to grow.',
      'Regular practice and use of feedback can support continued growth next term.',
    ],
    help: [
      '{Subj} {v:are|is} encouraged to attend extra help sessions and to ask for clarification whenever needed.',
      'Extra help is available, and {subj} {v:are|is} encouraged to make use of it.',
      'Regular use of extra help can support continued progress.',
      'Attending extra help when needed can support further progress.',
    ],
    pleasure: [
      '{Subj} {v:are|is} a pleasure to have in class.',
      'It is a pleasure to teach {objR}.',
      '{Subj} {v:are|is} a valued member of the class.',
      '{Subj} {v:contribute|contributes} positively to the classroom community.',
    ],
  },
  warm: {
    ahead: [
      'Exciting things are ahead for {objR} next term.',
      '{Subj} can look forward to a great term ahead.',
      'Here is to an even better term ahead for {objR}.',
      'There is so much to look forward to for {objR} next term.',
    ],
    keepup: [
      '{Subj} should be proud of this great work.',
      '{Subj} {v:are|is} encouraged to keep shining.',
      '{Subj} {v:have|has} put in fantastic effort this term and should keep it up.',
      '{Subj} can be very proud of this term.',
    ],
    growth: [
      'With continued practice, {subj} can keep growing.',
      'Every bit of practice counts, and {subj} {v:are|is} on a great path of growth.',
      'With continued practice, great things are ahead for {objR}.',
      'Steady practice can help {objR} keep building on this progress.',
    ],
    help: [
      'Extra help is available, and it would be a great support for {objR}.',
      'Reaching out for help whenever something is unclear can make a big difference.',
      '{Subj} {v:are|is} encouraged to seek extra support anytime it is needed.',
      'Extra help sessions can be a great boost for {objR}.',
    ],
    pleasure: [
      '{Subj} {v:are|is} an absolute pleasure to have in class.',
      '{Subj} {v:have|has} been a joy to have in class this term.',
      '{Subj} {v:are|is} a wonderful part of the class.',
      '{Subj} {v:bring|brings} a positive spirit to the classroom.',
    ],
  },
  direct: {
    ahead: ['Next term, {subj} should build on this work.', '{Subj} should continue this effort next term.', 'Next term is an opportunity to build on this work.'],
    keepup: ['{Subj} should keep up the good work.', '{Subj} should continue this level of effort.', 'This level of effort should continue.'],
    growth: ['Regular practice is needed to keep improving.', '{Subj} should continue to practise regularly.', 'Continued effort and practice can lead to improvement.'],
    help: ['{Subj} should attend extra help.', 'Extra help is available and recommended.', 'Regular extra help is recommended.'],
    pleasure: ['{Subj} {v:are|is} a pleasure to have in class.', '{Subj} {v:are|is} a positive presence in class.', '{Subj} {v:contribute|contributes} positively to the class.'],
  },
  concise: {
    ahead: ['Looking ahead to next term.', 'Next term: build on this work.', 'More growth ahead next term.'],
    keepup: ['Excellent effort this term.', 'Strong work overall.', 'Consistently strong effort.'],
    growth: ['Continued practice can help.', 'Ongoing practice recommended.', 'Regular practice recommended.'],
    help: ['Extra help recommended.', 'Extra help is available.', 'Check-ins for extra help recommended.'],
    pleasure: ['A pleasure to teach.', 'A pleasure to have in class.', 'Great to have in class.'],
  },
};
