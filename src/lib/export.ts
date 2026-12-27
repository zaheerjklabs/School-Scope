import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  computeDashboardMetrics,
  computeSchemeAnalytics,
  computeSubjectAnalytics,
  summarizeSchoolDifficulty,
  summarizeSchoolSchemes,
} from '@/lib/analytics';
import type { SchoolRecord, SurveyRecord } from '@/types/survey';

export type ReportKind =
  | 'complete'
  | 'school'
  | 'subject'
  | 'scheme_availability'
  | 'scheme_utilization'
  | 'comparison'
  | 'field_survey'
  | 'dataset_summary';

export function buildExcelWorkbook(
  schools: SchoolRecord[],
  surveys: SurveyRecord[],
  filename = 'schoolscope-report.xlsx'
): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: School Summary
  const schoolRows = schools.map((s) => {
    const diff = summarizeSchoolDifficulty(s);
    const sch = summarizeSchoolSchemes(s);
    return {
      'School ID': s.schoolCode,
      'School Name': s.schoolName,
      'Village / Location': s.location,
      'Student Strength': s.studentStrength,
      'Dataset Type': s.datasetType,
      'Verification Status': s.verificationStatus,
      'Easy Subjects': diff.easy,
      'Medium Subjects': diff.medium,
      'Hard Subjects': diff.hard,
      'Not Assessed': diff.notAssessed,
      'Schemes Provided (Yes)': sch.providedYes,
      'Schemes Used (Yes)': sch.usedYes,
      'Provided But Not Used': sch.providedButNotUsed,
      'Survey Date': s.surveyDate ?? 'Not Verified',
    };
  });
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(schoolRows),
    'School Summary'
  );

  // Sheet 2: Subject Difficulty
  const subjectRows: Record<string, string | number | boolean>[] = [];
  for (const school of schools) {
    for (const subj of school.subjects) {
      subjectRows.push({
        'School ID': school.schoolCode,
        'School Name': school.schoolName,
        Location: school.location,
        'Subject Order': subj.displayOrder,
        Subject: subj.subjectName,
        'Difficulty Level': subj.difficultyLevel,
        'Assessment Status': subj.assessmentStatus,
        Verified: subj.verified,
        Notes: subj.notes,
      });
    }
  }
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(subjectRows),
    'Subject Difficulty'
  );

  // Sheet 3: Government Schemes
  const schemeRows: Record<string, string | number | boolean>[] = [];
  for (const school of schools) {
    for (const item of school.schemes) {
      schemeRows.push({
        'School ID': school.schoolCode,
        'School Name': school.schoolName,
        Location: school.location,
        'Scheme Order': item.displayOrder,
        'Scheme / Facility': item.schemeName,
        'Provided by Government?': item.providedStatus,
        'Being Used?': item.usageStatus,
        Verified: item.verified,
        Notes: item.notes,
      });
    }
  }
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(schemeRows),
    'Government Schemes'
  );

  // Sheet 4: Survey Records
  const surveyRows =
    surveys.length > 0
      ? surveys.map((sv) => ({
          'Survey ID': sv.id,
          'School ID': sv.schoolCode,
          'School Name': sv.schoolName,
          'Surveyor Name': sv.surveyorName,
          'Visit Date': sv.visitDate,
          'Verification Status': sv.verificationStatus,
          'Verification Source': sv.verificationSource,
          'Replaces Sample Data': sv.replacesSampleData,
          'Observation Notes': sv.observationNotes,
          'Updated At': sv.updatedAt,
        }))
      : [
          {
            Notice:
              'No field survey records submitted yet. Current schools remain Sample Dataset — Not Field Verified.',
          },
        ];
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(surveyRows),
    'Survey Records'
  );

  XLSX.writeFile(wb, filename);
}

export function exportSchoolsCsv(
  schools: SchoolRecord[],
  filename = 'schoolscope-schools.csv'
): void {
  const headers = [
    'School ID',
    'School Name',
    'Location',
    'Student Strength',
    'Verification Status',
    'Easy',
    'Medium',
    'Hard',
    'Schemes Provided',
    'Schemes Used',
  ];
  const lines = [
    headers.join(','),
    ...schools.map((s) => {
      const diff = summarizeSchoolDifficulty(s);
      const sch = summarizeSchoolSchemes(s);
      return [
        s.schoolCode,
        `"${s.schoolName.replace(/"/g, '""')}"`,
        `"${s.location.replace(/"/g, '""')}"`,
        s.studentStrength,
        `"${s.verificationStatus}"`,
        diff.easy,
        diff.medium,
        diff.hard,
        sch.providedYes,
        sch.usedYes,
      ].join(',');
    }),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function generatePdfReport(params: {
  reportKind: ReportKind;
  schools: SchoolRecord[];
  surveys: SurveyRecord[];
  selectedSchool?: SchoolRecord | null;
  filename?: string;
}): void {
  const { reportKind, schools, surveys, selectedSchool } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const metrics = computeDashboardMetrics(schools);
  const subjectStats = computeSubjectAnalytics(schools);
  const schemeStats = computeSchemeAnalytics(schools);

  const hasSample = schools.some(
    (s) => s.verificationStatus === 'Sample Dataset — Not Field Verified'
  );
  const verificationHeadline =
    metrics.verifiedCount === schools.length && schools.length > 0
      ? 'All Records Field Verified'
      : hasSample
        ? 'Contains Sample Dataset — Not Field Verified'
        : 'Field Survey Records (Mixed Verification Status)';

  // Title Header
  doc.setFillColor(15, 31, 61);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 86, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('SchoolScope — Government School Visit & Educational Facilities', 40, 34);
  doc.setFontSize(10);
  doc.text(
    `Report Type: ${reportKind.replace(/_/g, ' ').toUpperCase()} | Generated: ${new Date().toLocaleString()}`,
    40,
    54
  );
  doc.text(`Dataset Verification Status: ${verificationHeadline}`, 40, 70);

  doc.setTextColor(30, 41, 59);
  let cursorY = 108;

  // Data Limitations Statement
  doc.setFontSize(9);
  doc.setFillColor(254, 243, 199);
  doc.rect(40, cursorY, 515, 38, 'F');
  doc.setTextColor(120, 53, 15);
  doc.text(
    'Data Limitations Statement: Records marked "Sample Dataset — Not Field Verified" originate from the illustrative',
    48,
    cursorY + 14
  );
  doc.text(
    'PDF dataset (government_school_data_collection.pdf) and must not be presented as verified field findings.',
    48,
    cursorY + 28
  );
  doc.setTextColor(30, 41, 59);
  cursorY += 54;

  const targetSchools =
    reportKind === 'school' && selectedSchool ? [selectedSchool] : schools;

  if (
    reportKind === 'complete' ||
    reportKind === 'school' ||
    reportKind === 'comparison' ||
    reportKind === 'dataset_summary'
  ) {
    doc.setFontSize(12);
    doc.text(
      `1. School Summary (${targetSchools.length} Schools | Total Strength: ${targetSchools.reduce((a, b) => a + b.studentStrength, 0).toLocaleString()})`,
      40,
      cursorY
    );
    autoTable(doc, {
      startY: cursorY + 8,
      head: [['ID', 'School Name', 'Location', 'Strength', 'Status', 'E/M/H', 'Prov/Used']],
      body: targetSchools.map((s) => {
        const d = summarizeSchoolDifficulty(s);
        const sc = summarizeSchoolSchemes(s);
        return [
          s.schoolCode,
          s.schoolName,
          s.location,
          s.studentStrength,
          s.verificationStatus,
          `${d.easy}/${d.medium}/${d.hard}`,
          `${sc.providedYes}/${sc.usedYes}`,
        ];
      }),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [15, 31, 61] },
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 22;
  }

  if (
    reportKind === 'complete' ||
    reportKind === 'subject' ||
    reportKind === 'school' ||
    reportKind === 'comparison'
  ) {
    const subjSource = computeSubjectAnalytics(targetSchools);
    if (cursorY > 680) {
      doc.addPage();
      cursorY = 44;
    }
    doc.setFontSize(12);
    doc.text('2. Subject Difficulty Analysis', 40, cursorY);
    autoTable(doc, {
      startY: cursorY + 8,
      head: [['Order', 'Subject', 'Easy', 'Medium', 'Hard', 'Not Assessed', 'Hard %']],
      body: (reportKind === 'school' ? subjSource : subjectStats).map((row) => [
        row.displayOrder,
        row.subjectName,
        row.easyCount,
        row.mediumCount,
        row.hardCount,
        row.notAssessedCount,
        `${row.hardPct}%`,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235] },
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 22;
  }

  if (
    reportKind === 'complete' ||
    reportKind === 'scheme_availability' ||
    reportKind === 'scheme_utilization' ||
    reportKind === 'school' ||
    reportKind === 'comparison'
  ) {
    const schSource = computeSchemeAnalytics(targetSchools);
    if (cursorY > 660) {
      doc.addPage();
      cursorY = 44;
    }
    doc.setFontSize(12);
    doc.text('3. Government Scheme Availability & Utilization Analysis', 40, cursorY);
    autoTable(doc, {
      startY: cursorY + 8,
      head: [
        [
          'Scheme',
          'Provided Yes',
          'Being Used Yes',
          'Provided Not Used',
          'Not Provided',
          'Avail %',
          'Usage %',
        ],
      ],
      body: (reportKind === 'school' ? schSource : schemeStats).map((row) => [
        row.schemeName,
        row.providedYes,
        row.usedYes,
        row.providedButNotUsed,
        row.notProvidedAndNotUsed,
        `${row.availabilityPct}%`,
        `${row.utilizationPct}%`,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [5, 150, 105] },
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 22;
  }

  if (reportKind === 'complete' || reportKind === 'field_survey') {
    if (cursorY > 660) {
      doc.addPage();
      cursorY = 44;
    }
    doc.setFontSize(12);
    doc.text(`4. Field Survey Records (${surveys.length})`, 40, cursorY);
    autoTable(doc, {
      startY: cursorY + 8,
      head: [['School', 'Surveyor', 'Visit Date', 'Status', 'Source']],
      body:
        surveys.length > 0
          ? surveys.map((sv) => [
              sv.schoolName,
              sv.surveyorName,
              sv.visitDate,
              sv.verificationStatus,
              sv.verificationSource,
            ])
          : [['No field survey records submitted yet', '—', '—', 'Sample Only', '—']],
      styles: { fontSize: 8 },
      headStyles: { fillColor: [15, 31, 61] },
    });
  }

  doc.save(params.filename || `schoolscope-${reportKind}-report.pdf`);
}
