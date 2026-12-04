import * as XLSX from 'xlsx-js-style';
import type { ClassRoom } from '../types';
import { finalComment, fullName } from './commentGenerator';
import { safeFileName, today } from './storage';

/** Build and download the class comments as an .xlsx file, entirely in the browser. */
export function exportClassXlsx(c: ClassRoom) {
  const header = ['Student Name', 'Comment', 'Character Count'];
  const rows = c.students.map((s) => {
    const text = finalComment(c, s);
    return [fullName(s), text, text.length];
  });
  const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
  ws['!cols'] = [{ wch: 26 }, { wch: 100 }, { wch: 16 }];
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };

  const range = XLSX.utils.decode_range(ws['!ref'] ?? 'A1:C1');
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let col = 0; col <= 2; col++) {
      const ref = XLSX.utils.encode_cell({ r, c: col });
      const cell = ws[ref];
      if (!cell) continue;
      cell.s = {
        alignment: { wrapText: true, vertical: 'top', horizontal: col === 2 ? 'center' : 'left' },
        font: r === 0 ? { bold: true, color: { rgb: 'FFFFFF' } } : { color: { rgb: '1E293B' } },
        fill: r === 0 ? { patternType: 'solid', fgColor: { rgb: '4F46E5' } } : undefined,
        border: { bottom: { style: 'thin', color: { rgb: 'E2E8F0' } } },
      };
      if (r > 0 && col === 2 && c.charLimit && typeof cell.v === 'number' && cell.v > c.charLimit) {
        cell.s.font = { bold: true, color: { rgb: 'B91C1C' } };
      }
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Comments');
  XLSX.writeFile(wb, `${safeFileName(c.name)}_ReportComments_${today()}.xlsx`);
}
