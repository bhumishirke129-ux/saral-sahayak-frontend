import type { SampleNoticeKey } from '@/types/document';

interface SampleTemplate {
  fileName: string;
  heading: string;
  subHeading: string;
  lines: string[];
}

const SAMPLE_TEMPLATES: Record<SampleNoticeKey, SampleTemplate> = {
  propertyTax: {
    fileName: 'sample-property-tax-notice.png',
    heading: 'PUNE MUNICIPAL CORPORATION — PROPERTY TAX NOTICE',
    subHeading: 'Demand Notice No: PMC/PT/2026-27/44812',
    lines: [
      'Property Holder: Shri. Ramesh Kulkarni (Ward 14, Kothrud)',
      'Assessment Year: 2026-2027 | Annual Tax Amount: Rs. 4,850/-',
      'Early Payment Rebate (5%): Pay on or before 31 May 2026',
      'Last Date Without Penalty: 30 June 2026',
      'Late Payment Penalty: 2% per month after due date',
      'Pay online at propertytax.punecorporation.org or Ward Citizen Center.',
    ],
  },
  electricityBill: {
    fileName: 'sample-electricity-bill.png',
    heading: 'MAHADISCOM (MSEDCL) — ELECTRICITY BILL',
    subHeading: 'Consumer No: 170042891045 | Billing Month: Nov 2026',
    lines: [
      'Consumer Name: Smt. Sunita Deshmukh (Residential LT-1)',
      'Units Consumed: 184 kWh | Previous Reading: 5210 | Current: 5394',
      'Total Payable Amount: Rs. 1,640/-',
      'Due Date: 20 December 2026',
      'After Due Date Payable: Rs. 1,680/- (Disconnection warning after 15 days)',
      'Pay via Mahavitaran App, UPI, or nearest Bill Collection Center.',
    ],
  },
};

export function createSampleNoticeImage(sampleKey: SampleNoticeKey): {
  dataUrl: string;
  fileName: string;
} {
  const template = SAMPLE_TEMPLATES[sampleKey];
  const canvas = document.createElement('canvas');
  canvas.width = 860;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return { dataUrl: '', fileName: template.fileName };
  }

  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#0D746B';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  ctx.fillStyle = '#0D746B';
  ctx.fillRect(20, 20, canvas.width - 40, 74);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(template.heading, 44, 65);

  ctx.fillStyle = '#7A540E';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(template.subHeading, 44, 130);

  ctx.strokeStyle = '#D9A441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, 148);
  ctx.lineTo(canvas.width - 44, 148);
  ctx.stroke();

  ctx.fillStyle = '#252525';
  ctx.font = '19px sans-serif';
  template.lines.forEach((line, index) => {
    ctx.fillText(line, 44, 196 + index * 48);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    fileName: template.fileName,
  };
}
