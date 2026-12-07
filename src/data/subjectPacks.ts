/**
 * Starter topic lists for common subjects. Teachers add one with a click and
 * then edit, reorder, or switch off topics. Phrases are written so they read
 * naturally inside comments ("Maya is strong in reading comprehension").
 * Strands follow the general shape of the Ontario curriculum.
 */
export interface SubjectPack {
  id: string;
  label: string;
  group: 'Elementary' | 'Secondary' | 'Any subject';
  topics: string[];
}

export const SUBJECT_PACKS: SubjectPack[] = [
  {
    id: 'categories',
    label: 'Achievement categories (any subject)',
    group: 'Any subject',
    topics: ['knowledge and understanding', 'thinking and inquiry', 'communication', 'application'],
  },
  {
    id: 'language',
    label: 'Language / English',
    group: 'Elementary',
    topics: ['oral communication', 'reading comprehension', 'writing', 'media literacy', 'spelling and grammar'],
  },
  {
    id: 'math-elem',
    label: 'Mathematics',
    group: 'Elementary',
    topics: ['number sense', 'algebra and patterning', 'data management', 'spatial sense and measurement', 'financial literacy', 'problem solving'],
  },
  {
    id: 'science-elem',
    label: 'Science & Technology',
    group: 'Elementary',
    topics: ['scientific inquiry', 'life systems', 'matter and energy', 'structures and mechanisms', 'earth and space systems'],
  },
  {
    id: 'social',
    label: 'Social Studies / History & Geography',
    group: 'Elementary',
    topics: ['inquiry skills', 'heritage and identity', 'people and environments', 'map and globe skills', 'communicating findings'],
  },
  {
    id: 'arts',
    label: 'The Arts',
    group: 'Elementary',
    topics: ['dance', 'drama', 'music', 'visual arts', 'the creative process', 'reflecting on art'],
  },
  {
    id: 'hpe',
    label: 'Health & Physical Education',
    group: 'Elementary',
    topics: ['active living', 'movement skills', 'teamwork and fair play', 'healthy living', 'safety'],
  },
  {
    id: 'fsl',
    label: 'French as a Second Language',
    group: 'Elementary',
    topics: ['listening in French', 'speaking in French', 'reading in French', 'writing in French', 'vocabulary'],
  },
  {
    id: 'english-sec',
    label: 'English',
    group: 'Secondary',
    topics: ['literary analysis', 'essay writing', 'reading comprehension', 'oral presentations', 'media studies'],
  },
  {
    id: 'math-sec',
    label: 'Mathematics',
    group: 'Secondary',
    topics: ['algebraic reasoning', 'functions and relations', 'solving equations', 'graphing', 'problem solving', 'communicating mathematical thinking'],
  },
  {
    id: 'science-sec',
    label: 'Science',
    group: 'Secondary',
    topics: ['scientific investigation', 'lab skills and safety', 'chemistry', 'biology', 'physics', 'communicating results'],
  },
  {
    id: 'history-sec',
    label: 'History / Civics',
    group: 'Secondary',
    topics: ['historical inquiry', 'source analysis', 'historical significance', 'research skills', 'communicating arguments'],
  },
  {
    id: 'arts-sec',
    label: 'Visual Arts / Music / Drama',
    group: 'Secondary',
    topics: ['technical skills', 'the creative process', 'performance', 'critical analysis', 'portfolio work'],
  },
  {
    id: 'pe-sec',
    label: 'Health & Physical Education',
    group: 'Secondary',
    topics: ['movement competence', 'fitness', 'teamwork and sportsmanship', 'healthy living', 'safety and fair play'],
  },
  {
    id: 'business-tech',
    label: 'Business / Technology / Computer Studies',
    group: 'Secondary',
    topics: ['technical skills', 'design process', 'project planning', 'problem solving', 'presenting work'],
  },
];
