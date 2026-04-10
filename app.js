/* ================================================
   AMCR Lab Portal — app.js
   Main application logic
   ================================================ */

'use strict';

// ─── STATE ────────────────────────────────────────────────────────────────────
var currentUser    = null;
var chamberStep    = 1;
var fabStep_state  = 1;
var suggestedChamberEq = [];
var suggestedFabCons   = [];
var toastTimer         = null;
var chamberCounter     = 47;
var fabCounter         = 11;
var consumableRowCount = 1;
var equipmentRowCount  = 1;

// ─── AI ENGINE ────────────────────────────────────────────────────────────────
function _matchAI(rules, text) {
  var matched = [];
  rules.forEach(function(rule) {
    rule.kw.forEach(function(kw) {
      if (text.indexOf(kw) >= 0) {
        rule.suggest.forEach(function(id) {
          if (matched.indexOf(id) < 0) matched.push(id);
        });
      }
    });
  });
  return matched;
}

function chamberAI() {
  var text = (document.getElementById('c-desc').value||'').toLowerCase();
  suggestedChamberEq = _matchAI(CHAMBER_AI_RULES, text);
  var box = document.getElementById('c-ai-box');
  if (!suggestedChamberEq.length) { box.innerHTML=''; return; }

  var html = '<div class="ai-box"><h4>🤖 AI Equipment Suggestions — based on your description</h4><div class="ai-chip-wrap">';
  suggestedChamberEq.forEach(function(id) {
    var eq = CHAMBER_EQUIPMENT.find(function(e){return e.id===id;});
    if (eq) html += '<span class="ai-chip">' + eq.icon + ' ' + eq.name + '</span>';
  });
  html += '</div><p class="ai-hint">These will be pre-selected on the next step. Adjust as needed.</p></div>';
  box.innerHTML = html;
}

function fabAI() {
  var text = (document.getElementById('f-desc').value||'').toLowerCase();
  suggestedFabCons = _matchAI(FAB_AI_RULES, text);
  var box = document.getElementById('f-ai-box');
  if (!suggestedFabCons.length) { box.innerHTML=''; return; }

  var allSugg = [];
  suggestedFabCons.forEach(function(id) {
    var c = CONSUMABLES.find(function(e){return e.id===id;}) || FAB_EQUIPMENT.find(function(e){return e.id===id;});
    if (c) allSugg.push(c);
  });

  var html = '<div class="ai-box"><h4>🤖 AI Suggestions — consumables &amp; equipment for your process</h4><div class="ai-chip-wrap">';
  allSugg.forEach(function(c) {
    html += '<span class="ai-chip">' + c.icon + ' ' + c.name + '</span>';
  });
  html += '</div><p class="ai-hint">These will be pre-highlighted in the next steps.</p></div>';
  box.innerHTML = html;
}

// ─── EQUIPMENT GRID BUILDER ───────────────────────────────────────────────────
function buildEqGrid(containerId, items, suggested) {
  var grid = document.getElementById(containerId);
  if (!grid) return;
  grid.innerHTML = '';
  items.forEach(function(eq) {
    var isSug = suggested.indexOf(eq.id) >= 0;
    var div = document.createElement('div');
    div.className = 'eq-card' + (isSug ? ' selected' : '');
    div.dataset.id = eq.id;
    div.innerHTML =
      '<div class="eq-icon">' + eq.icon + '</div>'
      + '<div class="eq-name">' + eq.name + '</div>'
      + '<div class="eq-desc">' + eq.desc + '</div>'
      + (isSug ? '<div class="eq-ai-tag">✓ AI recommended</div>' : '');
    div.onclick = function() { this.classList.toggle('selected'); };
    grid.appendChild(div);
  });
}

// ─── CHAMBER STEPPER ──────────────────────────────────────────────────────────
function chamberStep(n) {
  if (n > 1 && chamberStep === 1) {
    if (!v('c-name'))       { showToast('Please enter your full name','warn'); return; }
    if (!v('c-email'))      { showToast('Please enter your email','warn'); return; }
    if (!v('c-start'))      { showToast('Please select start date/time','warn'); return; }
    if (!v('c-end'))        { showToast('Please select end date/time','warn'); return; }
    if (!v('c-supervisor')) { showToast('Please select a supervisor','warn'); return; }
    if (!v('c-title'))      { showToast('Please enter your research title','warn'); return; }
  }
  if (n === 2) buildEqGrid('c-eq-grid', CHAMBER_EQUIPMENT, suggestedChamberEq);
  if (n === 3) buildChamberReview();
  _setStep('c', n, 4);
  chamberStep = n;
  window.scrollTo({top:0,behavior:'smooth'});
}

function buildChamberReview() {
  var selEq = _selectedEq('c-eq-grid', CHAMBER_EQUIPMENT);
  var startStr = v('c-start') ? new Date(v('c-start')).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}) : '—';
  var endStr   = v('c-end')   ? new Date(v('c-end')).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})   : '—';
  var supEl    = document.getElementById('c-supervisor');
  var supText  = supEl && supEl.selectedIndex > 0 ? supEl.options[supEl.selectedIndex].text : '—';

  var html = _reviewTable([
    ['Full Name',   v('c-name')],   ['Department',    v('c-dept')],
    ['Email',       v('c-email')],  ['Phone',         v('c-phone')||'—'],
    ['Start',       startStr],      ['End',           endStr],
    ['Attempt',     v('c-attempt')],['Supervisor',    supText],
    ['Research Title', v('c-title')],
    ['Accompanied', v('c-accompany')||'Nil'],
  ]);
  html += _eqBadges(selEq, 'Selected Equipment / Antennas / Connectors');
  if (v('c-desc')) html += _descBox('Measurement Description', v('c-desc'));
  document.getElementById('c-review').innerHTML = html;
}

function submitChamber() {
  if (!document.getElementById('c-agree').checked) {
    showToast('Please agree to the Terms of Use','warn'); return;
  }
  chamberCounter++;
  var ref = 'AMCR-2026-00' + chamberCounter;
  var supEl = document.getElementById('c-supervisor');
  var supKey = supEl ? supEl.value : 'ks';
  var sup = SUPERVISORS[supKey] || {};

  // Store data for PDF generation
  window._chamberData = {
    ref:           ref,
    name:          v('c-name'),
    dept:          v('c-dept'),
    email:         v('c-email'),
    phone:         v('c-phone'),
    start:         v('c-start'),
    end:           v('c-end'),
    attempt:       v('c-attempt'),
    reason:        v('c-reason'),
    accompany:     v('c-accompany')||'Nil',
    title:         v('c-title'),
    desc:          v('c-desc'),
    supervisorKey: supKey,
    supervisor:    sup.name || v('c-supervisor'),
    equipment:     _selectedEq('c-eq-grid', CHAMBER_EQUIPMENT),
    eqNotes:       v('c-eq-notes'),
    approved:      false,
  };

  // Fill ticket
  document.getElementById('c-ref').textContent  = ref;
  document.getElementById('ct-name').textContent = v('c-name')||'—';
  document.getElementById('ct-sup').textContent  = (sup.name||'—').split(' (')[0];
  document.getElementById('ct-att').textContent  = v('c-attempt')||'1st';
  var t = v('c-title')||'—';
  document.getElementById('ct-title').textContent = t.length>50 ? t.slice(0,50)+'…' : t;

  var sd = v('c-start') ? new Date(v('c-start')) : new Date();
  var ed = v('c-end')   ? new Date(v('c-end'))   : new Date(sd.getTime()+7200000);
  document.getElementById('ct-date').textContent = sd.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
  var mins = Math.round((ed-sd)/60000);
  document.getElementById('ct-dur').textContent  = Math.floor(mins/60)+'h '+(mins%60>0?mins%60+'m':'');

  // Update My Requests
  document.getElementById('my-c-title').textContent = v('c-title')||'New Booking';
  document.getElementById('my-c-meta').textContent  = ref + ' · ' + sd.toLocaleDateString('en-IN');

  _setStep('c', 4, 4);
  chamberStep = 4;
  showToast('Booking submitted! Supervisor notified via email.');
  _logToSheet(ref, 'chamber', window._chamberData);
  window.scrollTo({top:0,behavior:'smooth'});
}

function resetChamber() {
  ['c-name','c-dept','c-email','c-phone','c-title','c-desc','c-eq-notes','c-reason','c-accompany'].forEach(function(id){
    var el = document.getElementById(id); if(el) el.value='';
  });
  document.getElementById('c-supervisor').value = '';
  document.getElementById('c-agree').checked = false;
  document.getElementById('c-ai-box').innerHTML = '';
  suggestedChamberEq = [];
  _setDefaultDatetimes('c-start','c-end');
  _setStep('c',1,4);
  chamberStep = 1;
}

// ─── FABRICATION STEPPER ──────────────────────────────────────────────────────
function fabStep(n) {
  if (n > 1 && fabStep_state === 1) {
    if (!v('f-name'))       { showToast('Please enter your full name','warn'); return; }
    if (!v('f-email'))      { showToast('Please enter your email','warn'); return; }
    if (!v('f-start'))      { showToast('Please select start date/time','warn'); return; }
    if (!v('f-end'))        { showToast('Please select end date/time','warn'); return; }
    if (!v('f-supervisor')) { showToast('Please select a supervisor','warn'); return; }
  }
  if (n === 2) {
    var consSugg = suggestedFabCons.filter(function(id){return CONSUMABLES.find(function(c){return c.id===id;});});
    buildEqGrid('f-cons-grid', CONSUMABLES, consSugg);
    // Pre-fill first consumable row from AI if desc was given
    if (v('f-desc') && consSugg.length && !document.querySelector('.crow-name').value) {
      var first = CONSUMABLES.find(function(c){return c.id===consSugg[0];});
      if (first) {
        document.querySelector('.crow-name').value = first.name;
        document.querySelector('.crow-spec').value = first.spec||first.desc;
      }
    }
  }
  if (n === 3) {
    var eqSugg = suggestedFabCons.filter(function(id){return FAB_EQUIPMENT.find(function(e){return e.id===id;});});
    buildEqGrid('f-eq-grid', FAB_EQUIPMENT, eqSugg);
  }
  _setStep('f', n, 4);
  fabStep_state = n;
  window.scrollTo({top:0,behavior:'smooth'});
}

function submitFab() {
  if (!document.getElementById('f-agree').checked) {
    showToast('Please confirm the declaration','warn'); return;
  }
  fabCounter++;
  var ref = 'FAB-2026-00' + fabCounter;
  var supEl  = document.getElementById('f-supervisor');
  var supKey = supEl ? supEl.value : 'ks';
  var sup    = SUPERVISORS[supKey] || {};

  // Collect consumable rows
  var cons = [];
  document.querySelectorAll('.consumable-row').forEach(function(row) {
    var nm = row.querySelector('.crow-name');
    if (nm && nm.value.trim()) {
      cons.push({
        name: nm.value,
        qty:  row.querySelector('.crow-qty')  ? row.querySelector('.crow-qty').value  : '1',
        spec: row.querySelector('.crow-spec') ? row.querySelector('.crow-spec').value : '',
        rem:  row.querySelector('.crow-rem')  ? row.querySelector('.crow-rem').value  : '',
      });
    }
  });
  // Also add selected from grid
  document.querySelectorAll('#f-cons-grid .eq-card.selected').forEach(function(el){
    var c = CONSUMABLES.find(function(e){return e.id===el.dataset.id;});
    if (c && !cons.find(function(x){return x.name===c.name;})) {
      cons.push({name:c.name, qty:'1', spec:c.spec||c.desc, rem:''});
    }
  });

  // Collect equipment rows
  var fabEq = [];
  document.querySelectorAll('#equipment-rows .consumable-row').forEach(function(row) {
    var nm = row.querySelector('.erow-name');
    if (nm && nm.value.trim()) {
      fabEq.push({
        name: nm.value,
        spec: row.querySelector('.erow-spec') ? row.querySelector('.erow-spec').value : '',
        rem:  row.querySelector('.erow-rem')  ? row.querySelector('.erow-rem').value  : '',
      });
    }
  });
  document.querySelectorAll('#f-eq-grid .eq-card.selected').forEach(function(el){
    var e = FAB_EQUIPMENT.find(function(x){return x.id===el.dataset.id;});
    if (e && !fabEq.find(function(x){return x.name===e.name;})) {
      fabEq.push({name:e.name, spec:e.desc, rem:''});
    }
  });

  var sd = v('f-start') ? new Date(v('f-start')) : new Date();

  window._fabData = {
    ref:           ref,
    name:          v('f-name'),
    dept:          v('f-dept'),
    email:         v('f-email'),
    phone:         v('f-phone'),
    start:         v('f-start'),
    end:           v('f-end'),
    other:         v('f-other')||'Nil',
    prev:          v('f-prev')||'No',
    supervisorKey: supKey,
    supervisor:    sup.name || '',
    desc:          v('f-desc'),
    consumables:   cons,
    fabEquipment:  fabEq,
    approved:      false,
  };

  document.getElementById('f-ref').textContent  = ref;
  document.getElementById('ft-name').textContent = v('f-name')||'—';
  document.getElementById('ft-date').textContent = sd.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
  document.getElementById('ft-sup').textContent  = (sup.name||'—').split(' (')[0];

  _setStep('f',4,4);
  fabStep_state = 4;
  showToast('Fabrication request submitted! Supervisor notified.');
  _logToSheet(ref, 'fabrication', window._fabData);
  window.scrollTo({top:0,behavior:'smooth'});
}

function resetFab() {
  ['f-name','f-dept','f-email','f-phone','f-other','f-desc'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.value='';
  });
  document.getElementById('f-supervisor').value='';
  document.getElementById('f-prev').value='No';
  document.getElementById('f-agree').checked=false;
  document.getElementById('f-ai-box').innerHTML='';
  suggestedFabCons=[];
  consumableRowCount=1;
  equipmentRowCount=1;
  document.getElementById('consumables-rows').innerHTML = _makeConsumableRow(0);
  document.getElementById('equipment-rows').innerHTML   = _makeEquipmentRow(0);
  _setDefaultDatetimes('f-start','f-end');
  _setStep('f',1,4);
  fabStep_state=1;
}

// ─── CONSUMABLE / EQUIPMENT ROW BUILDERS ─────────────────────────────────────
function _makeConsumableRow(idx) {
  return '<div class="consumable-row" id="crow-'+idx+'">'
    + '<div class="crow-num">'+(idx+1)+'</div>'
    + '<div class="form-group flex1"><label>Name of Consumable</label><input class="crow-name" type="text" placeholder="e.g. Rogers RO6880 Substrate"/></div>'
    + '<div class="form-group" style="width:80px"><label>Qty</label><input class="crow-qty" type="number" min="1" value="1"/></div>'
    + '<div class="form-group flex1"><label>Specification</label><input class="crow-spec" type="text" placeholder="Thickness, εr, dimensions…"/></div>'
    + '<div class="form-group flex1"><label>Remarks</label><input class="crow-rem" type="text"/></div>'
    + '<button class="crow-del" onclick="removeCRow('+idx+')" title="Remove">✕</button></div>';
}

function _makeEquipmentRow(idx) {
  return '<div class="consumable-row" id="erow-'+idx+'">'
    + '<div class="crow-num">'+(idx+1)+'</div>'
    + '<div class="form-group flex1"><label>Name of Equipment</label><input class="erow-name" type="text" placeholder="e.g. Photoplotter, Spin Coater…"/></div>'
    + '<div class="form-group flex1"><label>Specification</label><input class="erow-spec" type="text" placeholder="Model, settings…"/></div>'
    + '<div class="form-group flex1"><label>Remarks</label><input class="erow-rem" type="text"/></div>'
    + '<button class="crow-del" onclick="removeERow('+idx+')" title="Remove">✕</button></div>';
}

function addConsumableRow() {
  var cont = document.getElementById('consumables-rows');
  cont.insertAdjacentHTML('beforeend', _makeConsumableRow(consumableRowCount++));
}

function addEquipmentRow() {
  var cont = document.getElementById('equipment-rows');
  cont.insertAdjacentHTML('beforeend', _makeEquipmentRow(equipmentRowCount++));
}

function removeCRow(idx) {
  var el = document.getElementById('crow-'+idx);
  if (el && document.querySelectorAll('.consumable-row').length > 1) el.remove();
}
function removeERow(idx) {
  var el = document.getElementById('erow-'+idx);
  if (el && document.querySelectorAll('#equipment-rows .consumable-row').length > 1) el.remove();
}

// ─── INVENTORY PAGE ───────────────────────────────────────────────────────────
function invTab(tab, btn) {
  document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('active');});
  btn.classList.add('active');
  var content = document.getElementById('inv-content');
  if (tab === 'chamber')    content.innerHTML = renderInventory(CHAMBER_EQUIPMENT);
  else if (tab === 'consumables') content.innerHTML = renderInventory(CONSUMABLES);
  else if (tab === 'fab-eq')      content.innerHTML = renderInventory(FAB_EQUIPMENT);
}

// ─── MY REQUESTS TABS ─────────────────────────────────────────────────────────
function myTab(tab, btn) {
  document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('active');});
  btn.classList.add('active');
  var cards = document.querySelectorAll('#my-list .req-card');
  cards.forEach(function(c) {
    var isChamber = c.querySelector('.badge-blue') !== null;
    var isFab     = c.querySelector('.badge-orange') !== null;
    if (tab === 'all')     c.style.display = '';
    if (tab === 'chamber') c.style.display = isChamber ? '' : 'none';
    if (tab === 'fab')     c.style.display = isFab     ? '' : 'none';
  });
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function adminTab(tab, btn) {
  document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('active');});
  btn.classList.add('active');
  var content = document.getElementById('admin-content');

  if (tab === 'sheet') {
    content.innerHTML =
      '<div class="card" style="text-align:center;padding:40px">'
      + '<div style="font-size:40px;margin-bottom:12px">📊</div>'
      + '<div style="font-family:var(--font-head);font-size:17px;font-weight:600;color:var(--iit-blue-dark);margin-bottom:8px">Google Sheet Integration</div>'
      + '<p style="font-size:13px;color:var(--gray500);max-width:420px;margin:0 auto 20px">All booking and fabrication requests are automatically logged. Share this sheet with faculty and admin for real-time visibility.</p>'
      + '<a href="https://docs.google.com/spreadsheets" target="_blank" class="btn btn-primary" style="display:inline-flex">Open Shared Sheet ↗</a>'
      + '<p style="font-size:11px;color:var(--gray400);margin-top:14px">Connect in app.js → _logToSheet(). See README for full integration guide.</p></div>';

  } else if (tab === 'approved') {
    content.innerHTML = _approvedCards();
  } else {
    content.innerHTML = _pendingCards();
  }
}

function _pendingCards() {
  return _adminCard('apc1','AMCR-2026-0047','📡 Chamber','Umair Bin Farooq','ECE · 2021UEE0012','Apr 10, 2026 · 12:25 PM – 1:00 PM',
    'Back-to-Back Validation of SIW with Microstrip Taper (X-Band)',
    'Equipment: R&S VNA, X-band Horn Pair, 2.92mm Connectors (×2), SMA Adapters · Attempt: 1st',
    'ks','umair.farooq@iitjammu.ac.in')
    + _adminCard('apc2','AMCR-2026-0048','📡 Chamber','Rohit Sharma','ECE · 2022UEE0031','Apr 11, 2026 · 2:00 PM – 4:00 PM',
    'Gain Measurement of Wideband Vivaldi Antenna (Ku-Band)',
    'Equipment: R&S VNA, Ku-band Horn, SMA to 2.92mm Adapters, Coaxial Cables · Attempt: 2nd',
    'ar','rohit.sharma@iitjammu.ac.in')
    + _adminCard('apc3','FAB-2026-0012','🔬 Fabrication','Priya Singh','ECE · 2022UEE0045','Apr 10, 2026 · 10:00 AM – 5:00 PM',
    'Microstrip BPF Fabrication on RO4003C for X-Band',
    'Consumables: Rogers RO4003C, FeCl₃, Acetone, IPA · Equipment: Photoplotter, UV Exposure, Spin Coater',
    'ks','priya.singh@iitjammu.ac.in');
}

function _adminCard(id, ref, type, name, meta, schedule, title, details, supKey, email) {
  var sup = SUPERVISORS[supKey]||{};
  return '<div class="approval-card" id="'+id+'">'
    + '<div class="approval-top"><div>'
    + '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px">'
    + '<span class="badge badge-orange">⏳ Pending</span>'
    + '<span class="badge badge-blue">'+type+'</span>'
    + '<span class="badge badge-gray" style="font-size:10px">'+ref+'</span></div>'
    + '<h4 class="approval-title">'+title+'</h4>'
    + '<p class="approval-meta">'+name+' · '+meta+' · '+schedule+'</p></div></div>'
    + '<div class="approval-detail">'+details+'<br><strong>Assigned Supervisor:</strong> '+sup.name+'</div>'
    + '<div class="approval-actions">'
    + '<button class="btn btn-green btn-sm" onclick="approveReq(\''+id+'\',\''+name+'\',\''+email+'\',\''+ref+'\')">✓ Approve</button>'
    + '<button class="btn btn-red btn-sm" onclick="rejectReq(\''+id+'\',\''+name+'\')">✗ Reject</button>'
    + '<button class="btn btn-outline btn-sm">Request Revision</button>'
    + '</div></div>';
}

function _approvedCards() {
  return '<div class="approval-card" style="border-left:4px solid var(--success)">'
    + '<div class="approval-top"><div><span class="badge badge-green">✓ Approved</span> <span class="badge badge-blue">📡 Chamber</span>'
    + '<h4 class="approval-title" style="margin-top:5px">Radiation Pattern — Microstrip Patch Antenna</h4>'
    + '<p class="approval-meta">Umair Bin Farooq · AMCR-2026-0041 · Apr 8, 2026 · 10:00 AM – 12:00 PM</p></div>'
    + '<button class="btn btn-outline btn-sm" onclick="downloadExistingPDF(\'chamber\',\'AMCR-2026-0041\',\'Radiation Pattern\',\'2026-04-08\',\'Umair Bin Farooq\')">PDF</button></div></div>'
    + '<div class="approval-card" style="border-left:4px solid var(--success)">'
    + '<div class="approval-top"><div><span class="badge badge-green">✓ Approved</span> <span class="badge badge-orange">🔬 Fabrication</span>'
    + '<h4 class="approval-title" style="margin-top:5px">Rogers RO4003C Microstrip PCB Fabrication</h4>'
    + '<p class="approval-meta">Priya Singh · FAB-2026-0009 · Mar 22, 2026 · Dr. Archana Rajput</p></div>'
    + '<button class="btn btn-outline btn-sm" onclick="downloadExistingPDF(\'fab\',\'FAB-2026-0009\',\'Microstrip Fab\',\'2026-03-22\',\'Priya Singh\')">PDF</button></div></div>';
}

function approveReq(cardId, name, email, ref) {
  var card = document.getElementById(cardId);
  if (!card) return;
  card.style.borderLeft = '4px solid var(--success)';
  var badge = card.querySelector('.badge-orange');
  if (badge) { badge.className='badge badge-green'; badge.textContent='✓ Approved'; }
  var actions = card.querySelector('.approval-actions');
  if (actions) {
    actions.innerHTML = '<span style="font-size:12px;color:var(--success);font-weight:500">✓ Approved — Confirmation email sent to '+name+'</span>'
      +'<button class="btn btn-outline btn-sm" style="margin-left:8px" onclick="downloadApprovalPDF(\''+ref+'\',\''+name+'\')">Download PDF</button>';
  }
  showToast('Request '+ref+' approved! Email sent to '+name+'.');
  _simulateEmail(name, email, 'approved', ref);

  // Update the booking data as approved for PDF
  if (ref.startsWith('AMCR') && window._chamberData && window._chamberData.ref===ref) {
    window._chamberData.approved = true;
  }
  if (ref.startsWith('FAB') && window._fabData && window._fabData.ref===ref) {
    window._fabData.approved = true;
  }
}

function rejectReq(cardId, name) {
  var card = document.getElementById(cardId);
  if (!card) return;
  card.style.borderLeft = '4px solid var(--danger)';
  var badge = card.querySelector('.badge-orange');
  if (badge) { badge.className='badge badge-red'; badge.textContent='✗ Rejected'; }
  var actions = card.querySelector('.approval-actions');
  if (actions) actions.remove();
  showToast(name+' has been notified — request rejected.','error');
}

function downloadApprovalPDF(ref, name) {
  if (ref.startsWith('AMCR')) {
    if (!window._chamberData) window._chamberData = {ref:ref,name:name,approved:true,dept:'ECE',email:'',phone:'',title:'Chamber Measurement',start:'',end:'',attempt:'1st',reason:'',accompany:'Nil',supervisorKey:'ks',supervisor:'Dr. Kushmanda Saurav',equipment:[],eqNotes:'',desc:''};
    window._chamberData.approved = true;
    generateChamberPDF();
  } else {
    if (!window._fabData) window._fabData = {ref:ref,name:name,approved:true,dept:'ECE',email:'',phone:'',start:'',end:'',other:'Nil',prev:'No',supervisorKey:'ks',supervisor:'Dr. Kushmanda Saurav',desc:'',consumables:[],fabEquipment:[]};
    window._fabData.approved = true;
    generateFabPDF();
  }
}

// ─── LOGIN / LOGOUT ───────────────────────────────────────────────────────────
var DEMO_USERS = [
  {id:'2021UEE0012',pass:'iitj2024', name:'Umair Bin Farooq', role:'student'},
  {id:'2022UEE0031',pass:'iitj2024', name:'Rohit Sharma',     role:'student'},
  {id:'2022UEE0045',pass:'iitj2024', name:'Priya Singh',      role:'student'},
  {id:'FAC001',     pass:'supervisor',name:'Dr. Kushmanda Saurav', role:'faculty'},
  {id:'FAC002',     pass:'supervisor',name:'Dr. Archana Rajput',   role:'faculty'},
  {id:'LAB001',     pass:'labincharge',name:'Mr. Ashutosh Verma',  role:'faculty'},
];

function doLogin() {
  var id   = (document.getElementById('login-id').value||'').trim();
  var pass = (document.getElementById('login-pass').value||'').trim();
  var role =  document.getElementById('login-role').value;

  if (!id || !pass) { showToast('Please enter your ID and password','warn'); return; }

  var found = DEMO_USERS.find(function(u){return u.id===id;});
  var name  = found ? found.name : (role==='faculty' ? 'Dr. Faculty' : 'Researcher');
  var userRole = found ? found.role : role;

  currentUser = {id:id, name:name, role:userRole};

  document.getElementById('login-section').style.display    = 'none';
  document.getElementById('dashboard-section').style.display = 'block';
  document.getElementById('dash-name').textContent  = name.split(' ')[0];
  document.getElementById('user-name-tag').textContent = name.split(' ')[0];

  var chip = document.getElementById('user-chip');
  chip.style.display = 'flex';
  document.getElementById('user-initials').textContent =
    name.split(' ').map(function(w){return w[0];}).join('').slice(0,2).toUpperCase();

  if (userRole === 'faculty') {
    document.getElementById('nav-admin').style.removeProperty('display');
  }

  // Pre-fill forms
  document.getElementById('c-name').value  = name;
  document.getElementById('c-email').value = id.toLowerCase()+'@iitjammu.ac.in';
  document.getElementById('f-name').value  = name;
  document.getElementById('f-email').value = id.toLowerCase()+'@iitjammu.ac.in';

  // Load inventory default tab
  var invContent = document.getElementById('inv-content');
  if (invContent && !invContent.innerHTML) {
    invContent.innerHTML = renderInventory(CHAMBER_EQUIPMENT);
  }

  showToast('Welcome, '+name.split(' ')[0]+'! Signed in successfully.');
}

function logout() {
  currentUser = null;
  document.getElementById('login-section').style.display    = 'flex';
  document.getElementById('dashboard-section').style.display = 'none';
  document.getElementById('user-chip').style.display         = 'none';
  document.getElementById('nav-admin').style.display         = 'none';
  showPage('home');
  showToast('Signed out.','warn');
}

// ─── PAGE NAVIGATION ──────────────────────────────────────────────────────────
function showPage(p) {
  if (['chamber','fabrication','inventory','my-requests','admin'].indexOf(p) >= 0 && !currentUser) {
    showToast('Please sign in to continue','warn'); return;
  }
  if (p==='admin' && currentUser && currentUser.role!=='faculty') {
    showToast('Supervisor access only','error'); return;
  }
  document.querySelectorAll('.page').forEach(function(el){el.classList.remove('active');});
  document.querySelectorAll('.nav-btn').forEach(function(el){el.classList.remove('active');});
  var pg = document.getElementById('page-'+p);
  if (pg) pg.classList.add('active');
  var idx = {home:0,chamber:1,fabrication:2,inventory:3,'my-requests':4,admin:5};
  var btns = document.querySelectorAll('.nav-btn');
  if (idx[p]!==undefined && btns[idx[p]]) btns[idx[p]].classList.add('active');

  // Lazy-load inventory
  if (p==='inventory') {
    var inv = document.getElementById('inv-content');
    if (!inv.innerHTML) inv.innerHTML = renderInventory(CHAMBER_EQUIPMENT);
  }
  // Default admin tab
  if (p==='admin') {
    var ac = document.getElementById('admin-content');
    if (!ac.innerHTML) ac.innerHTML = _pendingCards();
  }

  window.scrollTo({top:0,behavior:'smooth'});
}

// ─── UTILITIES ────────────────────────────────────────────────────────────────
function v(id) { var el=document.getElementById(id); return el?el.value.trim():''; }

function _setStep(prefix, n, total) {
  for (var i=1;i<=total;i++) {
    var step=document.getElementById(prefix+'step'+i);
    if(step) step.style.display=(i===n?'block':'none');
    var sc=document.getElementById(prefix+'sc'+i);
    if(sc) {
      sc.className='step-circle '+(i<n?'done':i===n?'active':'todo');
      var lbl=sc.parentElement.querySelector('.step-label');
      if(lbl) lbl.className='step-label'+(i===n?' active':'');
    }
    var sl=document.getElementById(prefix+'sl'+i);
    if(sl) sl.className='step-line'+(i<n?' done':'');
  }
}

function _selectedEq(gridId, catalogue) {
  return Array.from(document.querySelectorAll('#'+gridId+' .eq-card.selected')).map(function(el){
    var eq=catalogue.find(function(e){return e.id===el.dataset.id;});
    return eq ? eq.icon+' '+eq.name : '';
  }).filter(Boolean);
}

function _reviewTable(rows) {
  var html='<div class="review-grid">';
  rows.forEach(function(r){
    html+='<div class="rv-label">'+r[0]+'</div><div class="rv-value">'+(r[1]||'—')+'</div>';
  });
  return html+'</div>';
}

function _eqBadges(items, label) {
  var html='<div style="margin-top:12px"><div style="font-size:11.5px;font-weight:600;color:var(--gray500);text-transform:uppercase;letter-spacing:0.3px;margin-bottom:6px">'+label+'</div><div class="review-eq-wrap">';
  if (!items.length) html+='<span style="font-size:12px;color:var(--gray400)">None selected</span>';
  else items.forEach(function(e){html+='<span class="badge badge-blue">'+e+'</span>';});
  return html+'</div></div>';
}

function _descBox(label, text) {
  return '<div style="margin-top:12px"><div style="font-size:11.5px;font-weight:600;color:var(--gray500);text-transform:uppercase;letter-spacing:0.3px;margin-bottom:6px">'+label+'</div>'
    +'<div style="font-size:13px;color:var(--gray700);background:var(--gray50);border-radius:6px;padding:10px;line-height:1.7">'+text+'</div></div>';
}

function _setDefaultDatetimes(startId, endId) {
  var now=new Date(), plus2=new Date(now.getTime()+7200000);
  var pad=function(n){return String(n).padStart(2,'0');};
  var fmt=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());};
  var s=document.getElementById(startId), e=document.getElementById(endId);
  if(s) s.value=fmt(now);
  if(e) e.value=fmt(plus2);
}

function _logToSheet(ref, type, data) {
  console.log('[AMCR] Logged to sheet:', ref, type, data);
  /* PRODUCTION — Uncomment and add your Google Apps Script Web App URL:
  fetch('https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec', {
    method:'POST', mode:'no-cors',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({ref:ref, type:type, timestamp:new Date().toISOString(), ...data})
  });
  */
}

function _simulateEmail(name, email, action, ref) {
  console.log('[AMCR] Email →', email, '| Action:', action, '| Ref:', ref);
  /* PRODUCTION — EmailJS (free):
  emailjs.send('SERVICE_ID','TEMPLATE_ID',{to_name:name,to_email:email,ref:ref,action:action});
  */
}

function showToast(msg, type) {
  var t=document.getElementById('toast');
  t.textContent=msg;
  t.className='toast'+(type?' '+type:'')+' show';
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){t.className='toast';},3400);
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  _setDefaultDatetimes('c-start','c-end');
  _setDefaultDatetimes('f-start','f-end');
  document.getElementById('consumables-rows').innerHTML = _makeConsumableRow(0);
  document.getElementById('equipment-rows').innerHTML   = _makeEquipmentRow(0);
});
