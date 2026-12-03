import ExcelJS from 'exceljs';
import { getSession } from '@/lib/auth/session';
import { listDevelopers, listProperties } from '@/lib/data/api';
import { dbErrorMessage } from '@/lib/data/dbErrors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GREEN = 'FF047857';

/**
 * Names of the projects visitors can see right now (published, not hidden, partner not hidden):
 * one sheet with the partner beside each project, one with project titles only.
 */
export async function GET() {
  const session = await getSession();
  if (!session) return new Response('Unauthorised', { status: 401 });
  try {
    const [properties, developers] = await Promise.all([listProperties({ status: 'published' }), listDevelopers()]);
    const partners = new Map(developers.map((d) => [d.id, d]));
    const rows = properties
      .filter((p) => !p.hidden && !partners.get(p.developerId)?.hidden)
      .map((p) => ({ partner: partners.get(p.developerId)?.name ?? p.developerName, title: p.title }));
    const byTitle = [...rows].sort((a, b) => a.title.localeCompare(b.title));
    const byPartner = [...rows].sort((a, b) => a.partner.localeCompare(b.partner) || a.title.localeCompare(b.title));

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'EstateNav Admin';
    const addSheet = (name: string, columns: { header: string; width: number }[], data: string[][]) => {
      const sheet = workbook.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
      sheet.columns = columns;
      sheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GREEN } };
      });
      data.forEach((row) => sheet.addRow(row));
      sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };
    };
    addSheet('By partner', [{ header: 'Partner', width: 32 }, { header: 'Project', width: 60 }], byPartner.map((r) => [r.partner, r.title]));
    addSheet('Project titles', [{ header: 'Project', width: 60 }], byTitle.map((r) => [r.title]));

    return new Response(await workbook.xlsx.writeBuffer(), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="estatenav-listed-properties-${new Date().toISOString().slice(0, 10)}.xlsx"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return new Response(dbErrorMessage(error, 'The list could not be created.'), { status: 500 });
  }
}
