/* ================================================
   AMCR Lab Portal — pdf.js
   Client-side PDF generation using jsPDF
   Generates official IIT Jammu permission forms
   ================================================ */

'use strict';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function _pdf() {
  return new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
}

function _hline(doc, y, x1, x2) {
  doc.setDrawColor(180);
  doc.setLineWidth(0.3);
  doc.line(x1 || 15, y, x2 || 195, y);
}

function _box(doc, x, y, w, h) {
  doc.setDrawColor(160);
  doc.setLineWidth(0.3);
  doc.rect(x, y, w, h);
}

function _text(doc, txt, x, y, opts) {
  doc.text(String(txt || ''), x, y, opts || {});
}

function _field(doc, label, value, x, y, lw, vw) {
  doc.setFont('helvetica','bold');
  doc.setFontSize(8);
  doc.setTextColor(80);
  _text(doc, label, x+2, y+4);
  doc.setFont('helvetica','normal');
  doc.setFontSize(9);
  doc.setTextColor(20);
  _text(doc, value || '', x + (lw||40) + 2, y+4);
  _box(doc, x, y, lw||40, 7);
  _box(doc, x+(lw||40), y, vw||80, 7);
}

// ─── IIT JAMMU HEADER ─────────────────────────────────────────────────────────
function _iitjHeader(doc, title) {
  // Blue header bar
  doc.setFillColor(26, 86, 168);
  doc.rect(0, 0, 210, 22, 'F');

  // Institute name
  doc.setFont('helvetica','bold');
  doc.setFontSize(13);
  doc.setTextColor(255,255,255);
  _text(doc, 'INDIAN INSTITUTE OF TECHNOLOGY JAMMU', 105, 9, {align:'center'});
  doc.setFontSize(8.5);
  doc.setFont('helvetica','normal');
  _text(doc, 'Jagti, NH-44, Nagrota, Jammu — 181221 | www.iitjammu.ac.in', 105, 15, {align:'center'});

  // Orange accent line
  doc.setFillColor(230, 126, 34);
  doc.rect(0, 22, 210, 1.5, 'F');

  // Form title
  doc.setFont('helvetica','bold');
  doc.setFontSize(11);
  doc.setTextColor(13, 61, 124);
  _text(doc, title, 105, 31, {align:'center'});

  doc.setFont('helvetica','normal');
  doc.setFontSize(8);
  doc.setTextColor(100);
  _text(doc, 'AMCR Lab (Antenna & Microwave Circuit Research Lab) — Room 11AC2014', 105, 37, {align:'center'});

  _hline(doc, 40, 15, 195);
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function _iitjFooter(doc, refno) {
  var pageH = 297;
  _hline(doc, pageH - 20, 15, 195);
  doc.setFont('helvetica','italic');
  doc.setFontSize(7.5);
  doc.setTextColor(130);
  _text(doc, 'AMCR Lab, IIT Jammu | amcr@iitjammu.ac.in | Reference: ' + (refno||'—'), 15, pageH-14);
  _text(doc, 'Generated: ' + new Date().toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}), 195, pageH-14, {align:'right'});
  _text(doc, 'This is a computer-generated form. Original signatures required for final approval.', 105, pageH-9, {align:'center'});
}

// ─── SECTION HEADING ─────────────────────────────────────────────────────────
function _sectionHead(doc, text, y) {
  doc.setFillColor(232, 240, 251);
  doc.rect(15, y, 180, 7, 'F');
  doc.setFont('helvetica','bold');
  doc.setFontSize(9);
  doc.setTextColor(13,61,124);
  _text(doc, text, 17, y+5);
  return y + 10;
}

// ─── INFO TABLE ROW ───────────────────────────────────────────────────────────
function _infoRow(doc, label, value, x, y, fullWidth) {
  doc.setFillColor(248,250,252);
  doc.rect(x, y, fullWidth ? 180 : 85, 7, 'F');
  doc.setDrawColor(200);
  doc.setLineWidth(0.2);
  doc.rect(x, y, fullWidth ? 180 : 85, 7);
  doc.setFont('helvetica','bold');
  doc.setFontSize(7.5);
  doc.setTextColor(80);
  _text(doc, label, x+2, y+4.8);
  doc.setFont('helvetica','normal');
  doc.setFontSize(8.5);
  doc.setTextColor(20);
  _text(doc, String(value||'').substring(0,60), x+42, y+4.8);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  GENERATE CHAMBER BOOKING PDF
// ═══════════════════════════════════════════════════════════════════════════════
function generateChamberPDF() {
  var d = window._chamberData || {};

  if (!d.name) {
    showToast('Please complete a chamber booking first', 'warn');
    return;
  }

  var doc   = _pdf();
  var ref   = d.ref || 'AMCR-2026-XXXX';
  var sup   = SUPERVISORS[d.supervisorKey] || { name: d.supervisor||'—', title:'', email:'', dept:'' };
  var startStr = d.start ? new Date(d.start).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}) : '—';
  var endStr   = d.end   ? new Date(d.end).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})   : '—';

  // ── HEADER ──
  _iitjHeader(doc, 'Permission Request Form for Use of Anechoic Chamber for Measurement');

  doc.setFont('helvetica','normal');
  doc.setFontSize(8);
  doc.setTextColor(100);
  _text(doc, '(Operating Hours: 9:00 AM to 5:00 PM, Monday to Saturday)', 105, 43, {align:'center'});

  var y = 48;

  // ── REFERENCE BADGE ──
  doc.setFillColor(26,86,168);
  doc.roundedRect(140, y-4, 55, 9, 2, 2, 'F');
  doc.setFont('helvetica','bold');
  doc.setFontSize(9);
  doc.setTextColor(255,255,255);
  _text(doc, ref, 167.5, y+1, {align:'center'});

  // ── STATUS BADGE ──
  doc.setFillColor(245, 166, 35);
  doc.roundedRect(140, y+7, 55, 8, 2, 2, 'F');
  doc.setFontSize(8);
  _text(doc, d.approved ? '✓ APPROVED' : '⏳ PENDING APPROVAL', 167.5, y+12, {align:'center'});

  // ── SECTION 1: APPLICANT INFO ──
  y = _sectionHead(doc, '1. Applicant Information', y+4);

  var rows1 = [
    ['Full Name',           d.name||'—'],
    ['Department',          d.dept||'—'],
    ['Email Address',       d.email||'—'],
    ['Phone Number',        d.phone||'—'],
    ['Start Date and Time', startStr],
    ['End Date and Time',   endStr],
  ];

  rows1.forEach(function(r) {
    _infoRow(doc, r[0], r[1], 15, y);
    _infoRow(doc, '',    '',   100, y);
    doc.setFont('helvetica','normal');
    doc.setFontSize(8.5);
    doc.setTextColor(20);
    _text(doc, String(r[1]).substring(0,50), 100+42, y+4.8);
    y += 7;
  });

  // Attempt + Reason side by side
  doc.setFillColor(248,250,252);
  doc.rect(15, y, 87, 7, 'F');
  doc.rect(15, y, 87, 7);
  doc.setFont('helvetica','bold');
  doc.setFontSize(7.5);
  doc.setTextColor(80);
  _text(doc, 'Attempt of measurement for same purpose', 17, y+4.8);
  doc.setFont('helvetica','normal');
  doc.setFontSize(9);
  doc.setTextColor(20);
  _text(doc, d.attempt||'1st', 80, y+4.8);

  doc.setFillColor(248,250,252);
  doc.rect(104, y, 91, 7, 'F');
  doc.rect(104, y, 91, 7);
  doc.setFont('helvetica','bold');
  doc.setFontSize(7.5);
  doc.setTextColor(80);
  _text(doc, 'Specify reason:', 106, y+4.8);
  doc.setFont('helvetica','normal');
  doc.setFontSize(9);
  doc.setTextColor(20);
  _text(doc, (d.reason||'N/A').substring(0,35), 130, y+4.8);
  y += 9;

  _infoRow(doc, 'Accompanied person name, if any', d.accompany||'Nil', 15, y, true);
  y += 10;

  // ── SECTION 2: RESEARCH ──
  y = _sectionHead(doc, '2. Research Details', y);

  doc.setFillColor(248,250,252);
  doc.rect(15, y, 180, 8, 'F');
  doc.rect(15, y, 180, 8);
  doc.setFont('helvetica','bold');
  doc.setFontSize(7.5);
  doc.setTextColor(80);
  _text(doc, 'Research Title:', 17, y+5.2);
  doc.setFont('helvetica','normal');
  doc.setFontSize(9);
  doc.setTextColor(20);
  _text(doc, (d.title||'—').substring(0,90), 42, y+5.2);
  y += 10;

  // Description box
  doc.setFillColor(248,250,252);
  doc.rect(15, y, 180, 20, 'F');
  doc.rect(15, y, 180, 20);
  doc.setFont('helvetica','bold');
  doc.setFontSize(7.5);
  doc.setTextColor(80);
  _text(doc, 'Description of Use (purpose and specific tests to be performed):', 17, y+5);
  doc.setFont('helvetica','normal');
  doc.setFontSize(8.5);
  doc.setTextColor(40);
  var descLines = doc.splitTextToSize(d.desc||'', 174);
  doc.text(descLines.slice(0,3), 17, y+10);
  y += 22;

  // ── SECTION 3: EQUIPMENT ──
  y = _sectionHead(doc, '3. Name Equipment / Antennas / Connectors / Cables to be used', y);

  var eq = d.equipment || [];
  var eqStr = eq.length ? eq.join(' | ') : d.eqNotes || '—';
  doc.setFillColor(248,250,252);
  doc.rect(15, y, 180, eq.length > 3 ? 22 : 14, 'F');
  doc.rect(15, y, 180, eq.length > 3 ? 22 : 14);
  doc.setFont('helvetica','normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30);
  var eqLines = doc.splitTextToSize(eqStr, 174);
  doc.text(eqLines.slice(0,4), 17, y+6);
  y += (eq.length > 3 ? 22 : 14) + 3;

  if (d.eqNotes) {
    doc.setFont('helvetica','italic');
    doc.setFontSize(8);
    doc.setTextColor(80);
    _text(doc, 'Notes: ' + d.eqNotes.substring(0,100), 15, y);
    y += 6;
  }

  // ── SECTION 4: TERMS ──
  y = _sectionHead(doc, '4. Terms of Use', y+2);

  var terms = [
    'I am aware of the measurement process and discussed the same with my supervisor.',
    'No eatables/shoes allowed inside the chamber.',
    'Adhering to all safety guidelines and protocols while using the anechoic chamber and its equipment.',
    'Reporting any issues, damages, or malfunctions that may occur during or after my use.',
    'Ensuring the equipment is properly handled and returned in the same condition.',
    'I agree to pay any fine or penalty, in any form, for any misconduct or mishandling of the anechoic chamber and/or its equipment during my use.',
  ];

  doc.setFont('helvetica','normal');
  doc.setFontSize(8);
  doc.setTextColor(60);
  _text(doc, 'By signing below, I confirm that I am responsible for:', 15, y);
  y += 5;

  terms.forEach(function(t) {
    _text(doc, '  ▸ ' + t, 15, y);
    y += 4.5;
  });
  y += 3;

  // ── SIGNATURES ──
  y = _sectionHead(doc, '5. Signatures', y);

  // Applicant signature
  doc.setDrawColor(160);
  doc.setLineWidth(0.4);
  doc.line(15, y+14, 85, y+14);
  doc.setFont('helvetica','bold');
  doc.setFontSize(8);
  doc.setTextColor(60);
  _text(doc, 'Signature of Applicant:', 15, y+4);
  _text(doc, 'Name:', 15, y+9);
  doc.setFont('helvetica','normal');
  _text(doc, d.name||'', 32, y+9);
  doc.setFont('helvetica','bold');
  _text(doc, 'Date:', 15, y+18);
  doc.setFont('helvetica','normal');
  _text(doc, new Date().toLocaleDateString('en-IN'), 28, y+18);

  // Supervisor approval box
  doc.setFillColor(240, 247, 255);
  doc.roundedRect(105, y-2, 90, 40, 2, 2, 'F');
  doc.setDrawColor(26,86,168);
  doc.setLineWidth(0.5);
  doc.roundedRect(105, y-2, 90, 40, 2, 2);
  doc.setFont('helvetica','bold');
  doc.setFontSize(8);
  doc.setTextColor(13,61,124);
  _text(doc, 'For Administrative Use Only', 150, y+4, {align:'center'});
  _hline(doc, y+6, 107, 193);
  doc.setTextColor(60);
  doc.setFontSize(7.5);
  _text(doc, 'Approved by (Name):', 108, y+12);
  doc.setFont('helvetica','bold');
  doc.setFontSize(8.5);
  doc.setTextColor(13,61,124);
  _text(doc, sup.name, 108, y+18);
  doc.setFont('helvetica','normal');
  doc.setFontSize(7);
  doc.setTextColor(80);
  _text(doc, sup.title, 108, y+22);
  _text(doc, sup.dept.substring(0,38), 108, y+26);

  doc.setLineWidth(0.4);
  doc.setDrawColor(100);
  doc.line(108, y+34, 192, y+34);
  doc.setFontSize(7);
  _text(doc, 'Signature of Approving Authority', 150, y+38, {align:'center'});

  if (d.approved) {
    doc.setFillColor(26,168,78);
    doc.roundedRect(108, y+7, 36, 9, 2, 2, 'F');
    doc.setFont('helvetica','bold');
    doc.setFontSize(9);
    doc.setTextColor(255,255,255);
    _text(doc, '✓ APPROVED', 126, y+13, {align:'center'});
  }

  // ── FOOTER ──
  _iitjFooter(doc, ref);

  doc.save('AMCR_Chamber_Booking_' + ref + '.pdf');
  showToast('Chamber booking PDF downloaded!');
}

// ═══════════════════════════════════════════════════════════════════════════════
//  GENERATE FABRICATION PDF
// ═══════════════════════════════════════════════════════════════════════════════
function generateFabPDF() {
  var d = window._fabData || {};

  if (!d.name) {
    showToast('Please complete a fabrication request first', 'warn');
    return;
  }

  var doc  = _pdf();
  var ref  = d.ref || 'FAB-2026-XXXX';
  var sup  = SUPERVISORS[d.supervisorKey] || { name: d.supervisor||'—', title:'', email:'', dept:'' };
  var startStr = d.start ? new Date(d.start).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}) : '—';
  var endStr   = d.end   ? new Date(d.end).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})   : '—';

  _iitjHeader(doc, 'Permission Request Form for Use of Consumables Items for the Fabrication');

  var y = 46;

  // Reference badge
  doc.setFillColor(230, 126, 34);
  doc.roundedRect(140, y-4, 55, 9, 2, 2, 'F');
  doc.setFont('helvetica','bold');
  doc.setFontSize(9);
  doc.setTextColor(255,255,255);
  _text(doc, ref, 167.5, y+1, {align:'center'});

  doc.setFillColor(d.approved ? 26 : 180, d.approved ? 122 : 150, d.approved ? 78 : 30);
  doc.roundedRect(140, y+7, 55, 8, 2, 2, 'F');
  doc.setFontSize(8);
  _text(doc, d.approved ? '✓ APPROVED' : '⏳ PENDING APPROVAL', 167.5, y+12, {align:'center'});

  // ── SECTION 1: APPLICANT ──
  y = _sectionHead(doc, '1. Applicant Information', y+4);

  var rows = [
    ['Full Name',       d.name||'—'],
    ['Department',      d.dept||'—'],
    ['Email Address',   d.email||'—'],
    ['Phone Number',    d.phone||'—'],
    ['Start Date and Time', startStr],
    ['End Date and Time',   endStr],
    ['Name of other person involved, if any', d.other||'Nil'],
    ['Have you fabricated same design/structure previously?', d.prev||'No'],
  ];

  rows.forEach(function(r) {
    doc.setFillColor(248,250,252);
    doc.rect(15, y, 65, 7, 'F');
    doc.rect(15, y, 65, 7);
    doc.setFont('helvetica','bold');
    doc.setFontSize(7.5);
    doc.setTextColor(80);
    _text(doc, r[0].substring(0,32), 17, y+4.8);

    doc.setFillColor(255,255,255);
    doc.rect(80, y, 115, 7, 'F');
    doc.rect(80, y, 115, 7);
    doc.setFont('helvetica','normal');
    doc.setFontSize(9);
    doc.setTextColor(20);
    _text(doc, String(r[1]).substring(0,55), 82, y+4.8);
    y += 7;
  });

  y += 4;

  // ── SECTION 2: CONSUMABLES ──
  y = _sectionHead(doc, '2. Consumables Required', y);

  // Table header
  doc.setFillColor(26, 86, 168);
  doc.rect(15, y, 180, 7, 'F');
  doc.setFont('helvetica','bold');
  doc.setFontSize(8);
  doc.setTextColor(255,255,255);
  _text(doc, 'S.No.', 17, y+4.8);
  _text(doc, 'Name of Consumable Item', 32, y+4.8);
  _text(doc, 'Qty', 110, y+4.8);
  _text(doc, 'Specification', 122, y+4.8);
  _text(doc, 'Remarks', 175, y+4.8);
  y += 7;

  var consumables = d.consumables || [];
  if (!consumables.length) consumables = [{name:'—',qty:'—',spec:'—',rem:'—'}];

  consumables.forEach(function(c, i) {
    var bg = i%2===0 ? [248,250,252] : [255,255,255];
    doc.setFillColor(bg[0],bg[1],bg[2]);
    doc.rect(15, y, 180, 8, 'F');
    doc.setDrawColor(200);
    doc.setLineWidth(0.2);
    doc.rect(15, y, 180, 8);

    doc.setFont('helvetica','normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30);
    _text(doc, String(i+1), 18, y+5.5);
    _text(doc, (c.name||'').substring(0,28), 32, y+5.5);
    _text(doc, String(c.qty||''), 110, y+5.5);
    _text(doc, (c.spec||'').substring(0,22), 122, y+5.5);
    _text(doc, (c.rem||'').substring(0,14), 175, y+5.5);
    y += 8;
  });

  // Empty rows to match physical form
  for (var ei = consumables.length; ei < 6; ei++) {
    doc.setFillColor(ei%2===0 ? 248 : 255, ei%2===0 ? 250 : 255, ei%2===0 ? 252 : 255);
    doc.rect(15, y, 180, 8, 'F');
    doc.rect(15, y, 180, 8);
    doc.setFont('helvetica','normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100);
    _text(doc, String(ei+1), 18, y+5.5);
    y += 8;
  }

  y += 3;
  doc.setFont('helvetica','italic');
  doc.setFontSize(7.5);
  doc.setTextColor(100);
  _text(doc, 'Note: For substrate used mention cross section, thickness, permittivity. For connectors/cables specify type and model no.', 15, y);
  y += 8;

  // ── SECTION 3: EQUIPMENT ──
  y = _sectionHead(doc, '3. Equipment Required / Fabrication Method', y);

  doc.setFillColor(26, 86, 168);
  doc.rect(15, y, 180, 7, 'F');
  doc.setFont('helvetica','bold');
  doc.setFontSize(8);
  doc.setTextColor(255,255,255);
  _text(doc, 'S.No.', 17, y+4.8);
  _text(doc, 'Name of Equipment', 32, y+4.8);
  _text(doc, 'Specification', 105, y+4.8);
  _text(doc, 'Remarks, if any', 162, y+4.8);
  y += 7;

  var equipment = d.fabEquipment || [];
  if (!equipment.length) equipment = [{name:'—',spec:'—',rem:'—'}];

  equipment.forEach(function(e, i) {
    var bg2 = i%2===0 ? [248,250,252] : [255,255,255];
    doc.setFillColor(bg2[0],bg2[1],bg2[2]);
    doc.rect(15, y, 180, 8, 'F');
    doc.rect(15, y, 180, 8);
    doc.setFont('helvetica','normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30);
    _text(doc, String(i+1), 18, y+5.5);
    _text(doc, (e.name||'').substring(0,26), 32, y+5.5);
    _text(doc, (e.spec||'').substring(0,26), 105, y+5.5);
    _text(doc, (e.rem||'').substring(0,16), 162, y+5.5);
    y += 8;
  });

  for (var ej = equipment.length; ej < 5; ej++) {
    doc.setFillColor(ej%2===0 ? 248 : 255, ej%2===0 ? 250 : 255, ej%2===0 ? 252 : 255);
    doc.rect(15, y, 180, 8, 'F');
    doc.rect(15, y, 180, 8);
    _text(doc, String(ej+1), 18, y+5.5);
    y += 8;
  }

  y += 5;

  // ── DECLARATION ──
  y = _sectionHead(doc, '4. Declaration by Applicant', y);

  doc.setFont('helvetica','normal');
  doc.setFontSize(8.5);
  doc.setTextColor(40);
  var declText = 'I declare that all requested items and processes will be used solely for RF design fabrication as described above. I agree to follow all lab protocols and ensure proper handling of materials and equipment.';
  var declLines = doc.splitTextToSize(declText, 178);
  doc.text(declLines, 15, y);
  y += declLines.length * 4.5 + 4;

  // Signatures
  doc.setFont('helvetica','bold');
  doc.setFontSize(8);
  doc.setTextColor(60);
  _text(doc, 'Signature of Applicant:', 15, y);
  doc.setLineWidth(0.4);
  doc.setDrawColor(100);
  doc.line(55, y, 100, y);
  _text(doc, 'Date:', 15, y+8);
  doc.setFont('helvetica','normal');
  _text(doc, new Date().toLocaleDateString('en-IN'), 28, y+8);

  // Approval box
  doc.setFillColor(240,247,255);
  doc.roundedRect(105, y-5, 90, 38, 2, 2, 'F');
  doc.setDrawColor(26,86,168);
  doc.setLineWidth(0.5);
  doc.roundedRect(105, y-5, 90, 38, 2, 2);
  doc.setFont('helvetica','bold');
  doc.setFontSize(8);
  doc.setTextColor(13,61,124);
  _text(doc, 'Approval Section (Administrative Use Only)', 150, y+1, {align:'center'});
  _hline(doc, y+3, 107, 193);
  doc.setFontSize(7.5);
  doc.setTextColor(60);
  _text(doc, 'Approved by (Name):', 108, y+10);
  doc.setFont('helvetica','bold');
  doc.setFontSize(8.5);
  doc.setTextColor(13,61,124);
  _text(doc, sup.name, 108, y+16);
  doc.setFont('helvetica','normal');
  doc.setFontSize(7);
  doc.setTextColor(80);
  _text(doc, sup.title, 108, y+20);
  doc.line(108, y+28, 192, y+28);
  doc.setFontSize(7);
  _text(doc, 'Date of Approval:', 108, y+32);

  if (d.approved) {
    doc.setFillColor(26,122,78);
    doc.roundedRect(140, y+8, 36, 10, 2, 2, 'F');
    doc.setFont('helvetica','bold');
    doc.setFontSize(9);
    doc.setTextColor(255,255,255);
    _text(doc, '✓ APPROVED', 158, y+14.5, {align:'center'});
  }

  _iitjFooter(doc, ref);

  doc.save('AMCR_Fabrication_' + ref + '.pdf');
  showToast('Fabrication request PDF downloaded!');
}

// ─── DOWNLOAD FOR EXISTING REQUESTS (My Requests page) ───────────────────────
function downloadExistingPDF(type, ref, title, dateStr, name) {
  if (type === 'chamber') {
    window._chamberData = {
      ref: ref, name: name, dept: 'ECE', email: name.toLowerCase().replace(' ','.')+'.'+ref.split('-')[2]+'@iitjammu.ac.in',
      phone:'', title: title, start: dateStr+'T10:00', end: dateStr+'T12:00',
      attempt:'1st', reason:'', accompany:'Nil',
      supervisorKey:'ks', supervisor:'Dr. Kushmanda Saurav',
      equipment:['📡 R&S ZNB VNA','📢 X-band Horn Pair','🔩 SMA Connectors','〰️ Coaxial Cable','🎯 Cal Kit'],
      eqNotes:'', desc:'Radiation pattern and gain measurement of prototype antenna.',
      approved: true,
    };
    generateChamberPDF();
  } else {
    window._fabData = {
      ref: ref, name: name, dept: 'ECE', email: name.toLowerCase().replace(' ','.')+'.'+ref.split('-')[2]+'@iitjammu.ac.in',
      phone:'', start: dateStr+'T09:00', end: dateStr+'T17:00',
      other:'Nil', prev:'No',
      supervisorKey:'ar', supervisor:'Dr. Archana Rajput',
      consumables:[{name:'Rogers RO4003C Substrate',qty:'2',spec:'εr=3.55, 0.508mm',rem:''}],
      fabEquipment:[{name:'Photoplotter',spec:'Gerber output',rem:''},{name:'UV Exposure Unit',spec:'365nm',rem:''},{name:'Spin Coater',spec:'3000 RPM',rem:''}],
      desc:'Fabricating microstrip patch antenna on Rogers RO4003C for X-band operation.',
      approved: true,
    };
    generateFabPDF();
  }
}
