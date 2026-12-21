import { jsPDF } from 'jspdf';
import { HoroscopeChart, YogaMatch } from '../engine/types';
import { formatDMS } from '../engine/constants';
import { formatDateShort } from '../engine/julian';
import { NAKSHATRA_NAMES, SIGN_NAMES } from '../i18n/labels';
import { computeVimshottari } from '../engine/dashas';

export function downloadTextFile(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports any rendered SVG element directly as a crisp 2x resolution PNG file.
 */
export async function exportSvgElementAsPng(svgEl: SVGSVGElement | null, filename: string): Promise<void> {
  if (!svgEl) return;
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  const width = 960;
  const height = 960;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  // Ensure crisp solid background
  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('x', '0');
  bgRect.setAttribute('y', '0');
  bgRect.setAttribute('width', '400');
  bgRect.setAttribute('height', '400');
  bgRect.setAttribute('fill', document.documentElement.classList.contains('dark') ? '#11192c' : '#fffaf0');
  clone.insertBefore(bgRect, clone.firstChild);

  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(clone);
  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  await new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = filename.endsWith('.png') ? filename : `${filename}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export interface PdfReportSections {
  summary: boolean;
  planets: boolean;
  shadbala: boolean;
  ashtakavarga: boolean;
  dashas: boolean;
  yogas: boolean;
}

/**
 * Generates a clean multi-page A4 PDF horoscope report completely offline via jsPDF.
 */
export function generateHoroscopePdf(
  chart: HoroscopeChart,
  yogas: YogaMatch[],
  sections: PdfReportSections,
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > 282) {
      doc.addPage();
      y = 16;
    }
  };

  const sectionHeader = (title: string) => {
    ensureSpace(12);
    doc.setFillColor(124, 45, 18);
    doc.rect(14, y, pageW - 28, 7, 'F');
    doc.setTextColor(255, 250, 240);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 17, y + 4.9);
    doc.setTextColor(39, 26, 18);
    y += 11;
  };

  // Header Banner
  doc.setFillColor(124, 45, 18);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setTextColor(253, 230, 138);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('JyotishSutra — Vedic Horoscope Report', 14, 12);
  doc.setTextColor(255, 245, 230);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`${chart.birth.name}  |  ${chart.birth.date}  ${chart.birth.time}  |  ${chart.birth.placeName}`, 14, 19);
  doc.text(`Ayanamsha: ${chart.ayanamshaName} (${chart.ayanamshaValue.toFixed(4)}°)  |  LMT: ${chart.localMeanTimeStr}`, 14, 24);
  doc.setTextColor(39, 26, 18);
  y = 35;

  if (sections.summary) {
    sectionHeader('1. Birth Summary & Panchang');
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const left = [
      `Lagna (Ascendant): ${SIGN_NAMES.en[chart.lagnaSign]} ${formatDMS(chart.lagnaDegreeInSign)}`,
      `Moon Sign (Rashi): ${SIGN_NAMES.en[chart.moonSign]}`,
      `Sun Sign: ${SIGN_NAMES.en[chart.sunSign]}`,
      `Nakshatra: ${NAKSHATRA_NAMES.en[chart.panchang.nakshatraIndex]} (Pada ${chart.panchang.nakshatraPada})`,
      `Coordinates: ${chart.birth.latitude.toFixed(4)}°, ${chart.birth.longitude.toFixed(4)}° (${chart.birth.timezone})`,
    ];
    const right = [
      `Tithi: ${chart.panchang.tithiName} (${chart.panchang.tithiPercentLeft}% left)`,
      `Vara (Day): ${chart.panchang.varaName}`,
      `Yoga: ${chart.panchang.yogaName}`,
      `Karana: ${chart.panchang.karanaName}`,
      `Sunrise / Sunset: ${chart.panchang.sunriseLocal} / ${chart.panchang.sunsetLocal}`,
    ];
    left.forEach((line, i) => doc.text(line, 15, y + i * 5));
    right.forEach((line, i) => doc.text(line, 110, y + i * 5));
    y += 30;
  }

  if (sections.planets) {
    sectionHeader('2. Planetary Positions (Sidereal D1 & Navamsha D9)');
    doc.setFontSize(8.2);
    doc.setFont('helvetica', 'bold');
    const cols = [15, 34, 58, 79, 92, 120, 141, 166];
    ['Planet', 'Sign', 'Degree', 'H', 'Nakshatra (Pada)', 'D9 Sign', 'Dignity', 'Flags'].forEach((h, i) =>
      doc.text(h, cols[i], y),
    );
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    chart.planetList.forEach((p) => {
      ensureSpace(6);
      const flags = [p.isRetrograde ? 'R' : '', p.isCombust ? 'C' : '', p.isVargottama ? 'V' : '']
        .filter(Boolean)
        .join(',');
      doc.text(p.id, cols[0], y);
      doc.text(SIGN_NAMES.en[p.sign], cols[1], y);
      doc.text(formatDMS(p.degreeInSign), cols[2], y);
      doc.text(String(p.house), cols[3], y);
      doc.text(`${NAKSHATRA_NAMES.en[p.nakshatraIndex]} (${p.nakshatraPada})`, cols[4], y);
      doc.text(SIGN_NAMES.en[p.navamshaSign], cols[5], y);
      doc.text(p.dignity, cols[6], y);
      doc.text(flags || '—', cols[7], y);
      y += 4.8;
    });
    y += 4;
  }

  if (sections.shadbala) {
    sectionHeader('3. Shadbala Strength Summary');
    doc.setFontSize(8.2);
    doc.setFont('helvetica', 'bold');
    const cols = [15, 38, 56, 73, 90, 108, 128, 148, 168];
    ['Planet', 'Sthana', 'Dig', 'Kala', 'Chesta', 'Drik', 'Total V.', 'Rupas', 'Ratio'].forEach((h, i) =>
      doc.text(h, cols[i], y),
    );
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    chart.shadbala.forEach((r) => {
      ensureSpace(6);
      doc.text(r.planet, cols[0], y);
      doc.text(String(r.sthana.total), cols[1], y);
      doc.text(String(r.dig), cols[2], y);
      doc.text(String(r.kala.total), cols[3], y);
      doc.text(String(r.chesta), cols[4], y);
      doc.text(String(r.drik), cols[5], y);
      doc.text(String(r.totalVirupas), cols[6], y);
      doc.text(`${r.totalRupas}/${r.requiredRupas}`, cols[7], y);
      doc.text(`${r.ratio}x ${r.isStrong ? 'OK' : 'Low'}`, cols[8], y);
      y += 4.8;
    });
    y += 4;
  }

  if (sections.ashtakavarga) {
    sectionHeader(`4. Sarvashtakavarga (Total: ${chart.ashtakavarga.sarvaTotal} Bindus)`);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    const signs = ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'];
    doc.text('Sign', 15, y);
    signs.forEach((s, i) => doc.text(s, 36 + i * 13, y));
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.text('SAV', 15, y);
    chart.ashtakavarga.sav.forEach((v, i) => doc.text(String(v), 36 + i * 13, y));
    y += 4.8;
    (['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as const).forEach((p) => {
      ensureSpace(5);
      doc.text(p, 15, y);
      chart.ashtakavarga.bav[p].forEach((v, i) => doc.text(String(v), 36 + i * 13, y));
      y += 4.5;
    });
    y += 4;
  }

  if (sections.dashas) {
    const vim = computeVimshottari(chart, new Date(), 2);
    sectionHeader(`5. Vimshottari Mahadashas (Balance: ${vim.balanceText})`);
    doc.setFontSize(8.2);
    doc.setFont('helvetica', 'normal');
    vim.periods.slice(0, 10).forEach((md) => {
      ensureSpace(5);
      doc.text(
        `${md.lord.padEnd(10)}  ${formatDateShort(md.startDate)}  —  ${formatDateShort(md.endDate)}`,
        16,
        y,
      );
      y += 4.6;
    });
    y += 4;
  }

  if (sections.yogas && yogas.length > 0) {
    sectionHeader(`6. Key Active Yogas (${yogas.length} detected)`);
    doc.setFontSize(8);
    yogas.slice(0, 24).forEach((yg) => {
      ensureSpace(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`${yg.name} [${yg.category} · ${yg.strength}]`, 15, y);
      y += 3.8;
      doc.setFont('helvetica', 'normal');
      const wrapped = doc.splitTextToSize(`${yg.placements}. ${yg.result}`, pageW - 32);
      doc.text(wrapped, 17, y);
      y += wrapped.length * 3.8 + 2.2;
    });
  }

  // Footer on last page
  doc.setFontSize(7.5);
  doc.setTextColor(120, 100, 85);
  doc.text('Generated offline by JyotishSutra (clean-room Vedic astrology engine) — for guidance, study & research.', 14, 290);

  const safeName = chart.birth.name.replace(/[^a-z0-9]+/gi, '_').slice(0, 40) || 'Horoscope';
  doc.save(`${safeName}_JyotishSutra_Report.pdf`);
}
