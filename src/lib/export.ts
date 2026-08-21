import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

/** A generic row shape: header label -> cell value (string/number). */
export type ExportRow = Record<string, string | number>;

function timestamp() {
  return new Date().toISOString().split('T')[0];
}

/** Downloads a set of rows as an .xlsx workbook — one sheet named `sheetName`. */
export function exportToExcel(filenameBase: string, sheetName: string, rows: ExportRow[]) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, `${filenameBase}-${timestamp()}.xlsx`);
}

/** Downloads a set of rows as a nicely formatted PDF table. */
export function exportToPDF(filenameBase: string, title: string, subtitle: string, rows: ExportRow[]) {
  const doc = new jsPDF({ orientation: rows.length && Object.keys(rows[0]).length > 6 ? 'landscape' : 'portrait' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title, 14, 18);
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(subtitle, 14, 25);
  }
  const columns = rows.length ? Object.keys(rows[0]) : [];
  const body = rows.map((row) => columns.map((col) => String(row[col] ?? '')));
  autoTable(doc, {
    startY: subtitle ? 31 : 24,
    head: [columns],
    body,
    theme: 'striped',
    headStyles: { fillColor: [169, 130, 95] },
    styles: { fontSize: 9, cellPadding: 3 },
    margin: { left: 14, right: 14 },
  });
  doc.save(`${filenameBase}-${timestamp()}.pdf`);
}
