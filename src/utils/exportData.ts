import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { logoBase64 } from './logoBase64';

export function exportJSON(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function exportCSV(data: unknown[], filename: string) {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export interface PdfSummaryLine {
  text: string;
  color?: [number, number, number];
}

export function generateDetailedPDF(
  title: string,
  columns: string[],
  rows: (string | number)[][],
  filename: string,
  orientation: 'portrait' | 'landscape' = 'landscape',
  summaryLines?: PdfSummaryLine[]
) {
  const doc = new jsPDF(orientation, 'pt', 'a4');
  const pageWidth = doc.internal.pageSize.width;
  const primaryColor: [number, number, number] = [5, 150, 105];

  if (logoBase64) {
    doc.addImage(logoBase64, 'PNG', 40, 40, 40, 40);
  }

  doc.setFontSize(22);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('MINNATUL HUDA', 90, 55);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistem Informasi Akademik & Administrasi', 90, 70);
  doc.text('Dokumen di-generate secara otomatis', 90, 85);

  doc.setFontSize(16);
  doc.setTextColor(40);
  doc.setFont('helvetica', 'bold');
  doc.text(title, pageWidth / 2, 120, { align: 'center' });

  autoTable(doc, {
    head: [columns],
    body: rows,
    startY: 140,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 6,
      lineColor: [230, 230, 230],
      lineWidth: 0.5,
      textColor: [60, 60, 60],
      valign: 'middle',
    },
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    alternateRowStyles: {
      fillColor: [250, 250, 250],
    },
    margin: { top: 40, right: 40, bottom: 40, left: 40 },
    didDrawPage: (data) => {
      const str = 'Halaman ' + doc.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(str, data.settings.margin.left, doc.internal.pageSize.height - 20);
      doc.text(
        new Date().toLocaleString('id-ID'),
        pageWidth - data.settings.margin.right,
        doc.internal.pageSize.height - 20,
        { align: 'right' }
      );
    },
  });

  if (summaryLines && summaryLines.length > 0) {
    const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || 140;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    summaryLines.forEach((line, index) => {
      const color = line.color ?? [60, 60, 60];
      doc.setTextColor(...color);
      doc.text(line.text, 40, finalY + 20 + index * 15);
    });
  }

  doc.save(filename);
}
