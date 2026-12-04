import type { ClassRoom, Level, Student } from '../types';
import { newClass, newStudent, newTopic } from '../utils/factories';

/** A realistic sample class so teachers can see the tool working right away. */
export function demoClass(): ClassRoom {
  const c = newClass('Demo: Period 2 Math');
  const topics = [
    newTopic('domain and range'),
    newTopic('solving quadratic equations'),
    newTopic('graphing transformations'),
    newTopic('inverse functions'),
    newTopic('exponential growth and decay'),
    newTopic('sequences and series', false),
  ];
  const [dr, qe, gt, inv, exp] = topics.map((t) => t.id);
  const L = (d: Level, q: Level, g: Level, i: Level, e: Level) => ({ [dr]: d, [qe]: q, [gt]: g, [inv]: i, [exp]: e });

  const students: Student[] = [
    newStudent({
      firstName: 'Maya', lastName: 'Chen', pronoun: 'she',
      levels: L('4', 'M', '4', '3', '4'),
      skills: { resp: 'E', org: 'E', ind: 'G', col: 'E', ini: 'G', sr: 'E' },
      attendance: 'consistent', participation: 'active', engagement: 'engaged',
      closing: 'keepup', note: 'Her Desmos project on population growth was a class highlight',
    }, 0),
    newStudent({
      firstName: 'Daniel', lastName: 'Ross', pronoun: 'he',
      levels: L('3', '2', '3', '2', '3'),
      skills: { resp: 'S', org: 'G', ind: 'S', col: 'E', ini: 'N', sr: 'S' },
      attendance: 'occasional', participation: 'active', engagement: 'redirect',
      closing: 'help',
    }, 1),
    newStudent({
      firstName: 'Alex', lastName: 'Rivera', pronoun: 'they',
      levels: L('4', '3', '3', '4', '3'),
      skills: { resp: 'G', org: 'G', ind: 'E', col: 'G', ini: 'G', sr: 'G' },
      participation: 'listener', engagement: 'ontask',
      tone: 'warm',
    }, 2),
    newStudent({
      firstName: 'Priya', lastName: 'Shah', preferredName: 'Pri', pronoun: 'name',
      levels: L('2', '1', '2', 'R', '2'),
      skills: { resp: 'N', org: 'S', ind: 'S', col: 'G', ini: 'S', sr: 'N' },
      attendance: 'frequent', participation: 'encourage',
      closing: 'growth',
    }, 3),
    newStudent({
      firstName: 'Owen', lastName: 'Martin', pronoun: 'he',
      levels: L('3', '3', '4', '3', 'M'),
      skills: { resp: 'G', org: 'S', ind: 'G', col: 'G', ini: 'E', sr: 'G' },
      engagement: 'engaged',
      tone: 'direct',
    }, 4),
    newStudent({
      firstName: 'Sofia', lastName: 'Haddad', pronoun: 'she',
      levels: L('4', '4', '3', '4', '4'),
      skills: { resp: 'E', org: 'G', ind: 'E', col: 'G', ini: 'G', sr: 'G' },
      attendance: 'consistent',
      tone: 'concise', closing: 'pleasure',
    }, 5),
  ];

  return { ...c, topics, students, defaultTone: 'professional', defaultClosing: 'ahead', charLimit: 1000 };
}
