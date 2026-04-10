/* ================================================
   AMCR Lab Portal — data.js
   Master inventory for chamber equipment,
   fabrication consumables, and lab equipment
   ================================================ */

'use strict';

// ─── SUPERVISORS ──────────────────────────────────────────────────────────────
var SUPERVISORS = {
  ks: {
    name:       'Dr. Kushmanda Saurav',
    title:      'Assistant Professor',
    dept:       'Department of Electrical Engineering',
    institute:  'Indian Institute of Technology Jammu',
    email:      'kushmanda.saurav@iitjammu.ac.in',
    area:       'Microwave Antennas, MIMO, Characteristic Mode Theory, FSS',
    profile:    'https://iitjammu.ac.in/faculty/~kushmandasaurav',
    role:       'AMCR Lab Head / Chamber Supervisor',
  },
  ar: {
    name:       'Dr. Archana Rajput',
    title:      'Assistant Professor',
    dept:       'Department of Electrical Engineering',
    institute:  'Indian Institute of Technology Jammu',
    email:      'archana.rajput@iitjammu.ac.in',
    area:       'Transformation Electromagnetics, Invisibility/Cloaking, Metamaterials',
    profile:    'https://www.iitjammu.ac.in/Physics/faculty.html?faculty=~archanarajput',
    role:       'Co-supervisor / Fabrication Approver',
  },
  av: {
    name:       'Mr. Ashutosh Verma',
    title:      'Lab Incharge',
    dept:       'AMCR Lab, Department of Electrical Engineering',
    institute:  'Indian Institute of Technology Jammu',
    email:      'ashutosh.verma@iitjammu.ac.in',
    area:       'Lab Operations, Equipment Maintenance',
    profile:    '',
    role:       'Lab Incharge',
  },
};

// ─── CHAMBER EQUIPMENT INVENTORY ─────────────────────────────────────────────
var CHAMBER_EQUIPMENT = [
  // VNA & Sources
  { id:'vna_rs',    cat:'VNA',        name:'R&S ZNB VNA',            icon:'📡', desc:'2-Port, 100 kHz–20 GHz', qty:1,  status:'Available' },
  { id:'vna_ag',    cat:'VNA',        name:'Agilent E5071C VNA',     icon:'📡', desc:'2-Port, 300 kHz–20 GHz', qty:1,  status:'Available' },
  { id:'sig_gen',   cat:'Source',     name:'Signal Generator',       icon:'⚡', desc:'100 kHz–3 GHz RF source', qty:1, status:'Available' },

  // Horn Antennas
  { id:'xhorn_s',   cat:'Antenna',    name:'X-band Horn (Single)',   icon:'📢', desc:'8–12 GHz, standard gain',  qty:2, status:'Available' },
  { id:'xhorn_p',   cat:'Antenna',    name:'X-band Horn Pair',       icon:'📢', desc:'Matched pair, back-to-back',qty:1, status:'Available' },
  { id:'kuhorn',    cat:'Antenna',    name:'Ku-band Horn',           icon:'📢', desc:'12–18 GHz',                qty:2, status:'Available' },
  { id:'kahorn',    cat:'Antenna',    name:'Ka-band Horn',           icon:'📢', desc:'26–40 GHz',                qty:1, status:'Available' },
  { id:'shorn',     cat:'Antenna',    name:'S-band Horn',            icon:'📢', desc:'2–4 GHz',                  qty:1, status:'Available' },
  { id:'wbhorn',    cat:'Antenna',    name:'Wideband Log-Periodic',  icon:'📢', desc:'0.8–6 GHz broadband',      qty:1, status:'Available' },

  // Connectors & Adapters
  { id:'sma_m',     cat:'Connector',  name:'SMA Connectors (M)',     icon:'🔩', desc:'2.92 mm male, pack of 10', qty:20, status:'Available' },
  { id:'sma_f',     cat:'Connector',  name:'SMA Connectors (F)',     icon:'🔩', desc:'2.92 mm female, pack of 10',qty:20,status:'Available' },
  { id:'smamm',     cat:'Adapter',    name:'SMA M-M Adapter',        icon:'🔌', desc:'Barrel adapter',           qty:10, status:'Available' },
  { id:'smaff',     cat:'Adapter',    name:'SMA F-F Adapter',        icon:'🔌', desc:'Barrel adapter',           qty:10, status:'Available' },
  { id:'sma_n',     cat:'Adapter',    name:'SMA to N-type Adapter',  icon:'🔌', desc:'50Ω, DC–18 GHz',           qty:5,  status:'Available' },
  { id:'sma_292',   cat:'Adapter',    name:'SMA to 2.92mm Adapter',  icon:'🔌', desc:'DC–40 GHz',                qty:4,  status:'Available' },
  { id:'nconn',     cat:'Connector',  name:'N-type Connectors',      icon:'🔩', desc:'Male/female, DC–18 GHz',   qty:10, status:'Available' },

  // Cables
  { id:'coax_sr',   cat:'Cable',      name:'Semi-rigid Coax Cable',  icon:'〰️', desc:'0.086", SMA-SMA, 30cm',    qty:5,  status:'Available' },
  { id:'coax_fl',   cat:'Cable',      name:'Flexible Coax Cable',    icon:'〰️', desc:'SMA-SMA, 1m, LMR-100',     qty:6,  status:'Available' },
  { id:'coax_gpr',  cat:'Cable',      name:'GPIB Cable',             icon:'〰️', desc:'IEEE-488 instrument cable',qty:2,  status:'Available' },

  // Positioners
  { id:'turntable', cat:'Positioner', name:'AUT Positioner/Turntable',icon:'🔄',desc:'360° azimuth, motorized',   qty:1,  status:'Available' },
  { id:'tripod',    cat:'Stand',      name:'Antenna Tripod',         icon:'📐', desc:'0.5–2m height adjust.',     qty:2,  status:'Available' },
  { id:'mast',      cat:'Stand',      name:'Antenna Mast',           icon:'📐', desc:'Fixed mast, 1.5m',          qty:1,  status:'Available' },

  // Accessories
  { id:'calkit',    cat:'Calibration',name:'Cal Kit (SOLT/TRL)',     icon:'🎯', desc:'0.01–26.5 GHz standards',  qty:1,  status:'Available' },
  { id:'absorber',  cat:'Absorber',   name:'Extra Absorber Wedges',  icon:'🧱', desc:'Pyramidal foam, 30×30cm',   qty:20, status:'Available' },
  { id:'lna',       cat:'Amplifier',  name:'Low-Noise Amplifier',    icon:'📶', desc:'0.1–6 GHz, NF 1.5 dB',     qty:1,  status:'Available' },
  { id:'power_mtr', cat:'Instrument', name:'Power Meter',            icon:'🔋', desc:'R&S NRV-Z, 10 MHz–40 GHz', qty:1,  status:'Available' },
  { id:'spec_an',   cat:'Instrument', name:'Spectrum Analyzer',      icon:'📊', desc:'100 Hz–6 GHz',              qty:1,  status:'Available' },
];

// ─── FABRICATION CONSUMABLES INVENTORY ───────────────────────────────────────
var CONSUMABLES = [
  // Substrates
  { id:'rog6880',  cat:'Substrate',   name:'Rogers RO6880',          icon:'📋', desc:'εr=6.15, 0.787mm, 420×620mm', qty:5,  status:'Available', spec:'Cross-section: 420×620mm, Thickness: 0.787mm, εr=6.15' },
  { id:'rog4003',  cat:'Substrate',   name:'Rogers RO4003C',         icon:'📋', desc:'εr=3.55, 0.508mm',            qty:4,  status:'Available', spec:'εr=3.55, tan δ=0.0027, 0.508mm' },
  { id:'rog5880',  cat:'Substrate',   name:'Rogers RT/duroid 5880',  icon:'📋', desc:'εr=2.2, 0.787mm, low loss',  qty:3,  status:'Available', spec:'εr=2.2, tan δ=0.0009, 0.787mm' },
  { id:'fr4',      cat:'Substrate',   name:'FR-4 PCB Sheet',         icon:'📋', desc:'εr≈4.4, 1.6mm, standard',    qty:20, status:'Available', spec:'εr≈4.4, 1.6mm thickness, 1oz Cu' },
  { id:'alumina',  cat:'Substrate',   name:'Alumina Ceramic',        icon:'📋', desc:'εr=9.8, 0.635mm, microwave', qty:3,  status:'Available', spec:'εr=9.8, 0.635mm, 99.5% purity' },
  { id:'taconic',  cat:'Substrate',   name:'Taconic TLX-8',          icon:'📋', desc:'εr=2.55, 1.52mm',            qty:2,  status:'Low Stock',  spec:'εr=2.55, tan δ=0.0019, 1.52mm' },

  // Chemicals & Etchants
  { id:'fecl3',    cat:'Chemical',    name:'Ferric Chloride (FeCl₃)',icon:'🧪', desc:'PCB etching solution, 500ml', qty:3,  status:'Available', spec:'40% solution, 500ml bottle' },
  { id:'acetone',  cat:'Chemical',    name:'Acetone (Solvent)',      icon:'🧪', desc:'PCB cleaning, 500ml',         qty:5,  status:'Available', spec:'99.5% purity, 500ml' },
  { id:'ipa',      cat:'Chemical',    name:'Isopropyl Alcohol (IPA)',icon:'🧪', desc:'Surface cleaning, 500ml',    qty:5,  status:'Available', spec:'99.9% purity, 500ml' },
  { id:'developer',cat:'Chemical',    name:'PCB Developer Solution', icon:'🧪', desc:'Na₂CO₃ based, 1L',           qty:2,  status:'Available', spec:'1% Na₂CO₃ aqueous, 1L' },
  { id:'photoresist',cat:'Chemical',  name:'Photoresist (Positive)', icon:'🧪', desc:'AZ-1512, 100ml',              qty:2,  status:'Available', spec:'AZ-1512 positive PR, 100ml' },
  { id:'stripper', cat:'Chemical',    name:'Photoresist Stripper',   icon:'🧪', desc:'NaOH based, 500ml',           qty:2,  status:'Available', spec:'5% NaOH, 500ml' },

  // Film & Masks
  { id:'photofilm',cat:'Film',        name:'Photomask Film',         icon:'🎞️', desc:'Transparency film, A3, laser',qty:50, status:'Available', spec:'Transparency film, 1200 DPI compatible' },
  { id:'dryfilm',  cat:'Film',        name:'Dry Film Photoresist',   icon:'🎞️', desc:'Laminate type, 25µm',        qty:3,  status:'Available', spec:'Laminate dry film, 25µm thick, A4' },

  // Connectors for Fabrication
  { id:'sma_edge', cat:'Connector',   name:'SMA Edge-Mount Connector',icon:'🔩',desc:'50Ω PCB edge-mount',         qty:20, status:'Available', spec:'50Ω, DC–18 GHz, PCB edge mount' },
  { id:'sma_endlaunch',cat:'Connector',name:'SMA End-Launch',        icon:'🔩', desc:'0.787mm substrate',           qty:10, status:'Available', spec:'End-launch, for 0.787mm substrate' },
  { id:'u_fl',     cat:'Connector',   name:'U.FL / IPEX Connector',  icon:'🔩', desc:'Micro RF coax',               qty:15, status:'Available', spec:'50Ω, DC–6 GHz, soldertype' },
];

// ─── FABRICATION EQUIPMENT INVENTORY ─────────────────────────────────────────
var FAB_EQUIPMENT = [
  { id:'phplot',   cat:'Lithography', name:'Photoplotter',           icon:'🖨️', desc:'Gerber film output, 2540 DPI',qty:1, status:'Available' },
  { id:'uvexp',    cat:'Lithography', name:'UV Exposure Unit',       icon:'💡', desc:'365 nm, 30×30cm exposure area',qty:1,status:'Available' },
  { id:'spincoat', cat:'Processing',  name:'Spin Coater',            icon:'🌀', desc:'500–8000 RPM, 4" wafer',      qty:1, status:'Available' },
  { id:'hotplate', cat:'Processing',  name:'Hot Plate',              icon:'🔥', desc:'RT–400°C, magnetic stir',     qty:2, status:'Available' },
  { id:'oven',     cat:'Processing',  name:'Baking Oven',            icon:'🔲', desc:'50–250°C, forced air',        qty:1, status:'Available' },
  { id:'etch_tank',cat:'Etching',     name:'Etching Tank',           icon:'🪣', desc:'PCB etch bath, heated',       qty:1, status:'Available' },
  { id:'lamdrill', cat:'Drilling',    name:'PCB Drill Press',        icon:'🔩', desc:'0.3–3.5mm carbide bits',      qty:1, status:'Available' },
  { id:'laminator',cat:'Processing',  name:'Laminator',              icon:'📄', desc:'Dry film lamination, 120°C',  qty:1, status:'Available' },
  { id:'microscope',cat:'Inspection', name:'Optical Microscope',     icon:'🔬', desc:'4×–100× magnification',       qty:1, status:'Available' },
  { id:'multimeter',cat:'Inspection', name:'Digital Multimeter',     icon:'📏', desc:'Continuity, resistance check',qty:2, status:'Available' },
  { id:'solderstat',cat:'Assembly',   name:'Soldering Station',      icon:'🔧', desc:'Temperature controlled, Hakko',qty:2,status:'Available' },
  { id:'hotair',   cat:'Assembly',    name:'Hot Air Rework Station', icon:'🌬️', desc:'SMD rework, 100–500°C',       qty:1, status:'Available' },
  { id:'pcbclamp', cat:'Fixture',     name:'PCB Clamp/Holder',       icon:'🗜️', desc:'Adjustable PCB fixture',      qty:3, status:'Available' },
  { id:'fume_hood',cat:'Safety',      name:'Fume Hood',              icon:'🛡️', desc:'Chemical handling, ventilated',qty:1,status:'Available' },
  { id:'ultrasonic',cat:'Cleaning',   name:'Ultrasonic Cleaner',     icon:'🔊', desc:'40 kHz, 2L bath',             qty:1, status:'Available' },
];

// ─── AI SUGGESTION RULES — CHAMBER ───────────────────────────────────────────
var CHAMBER_AI_RULES = [
  { kw:['x band','x-band','8 ghz','10 ghz','12 ghz','siw','substrate integrated'],
    suggest:['vna_rs','xhorn_p','sma_m','sma_292','coax_fl','calkit','turntable'] },
  { kw:['ku band','ku-band','14 ghz','15 ghz','17 ghz','vivaldi','ku'],
    suggest:['vna_rs','kuhorn','sma_m','sma_292','coax_fl','calkit','turntable','tripod'] },
  { kw:['ka band','ka-band','28 ghz','35 ghz','40 ghz','mmwave','mm-wave'],
    suggest:['vna_ag','kahorn','sma_292','coax_sr','sig_gen','calkit'] },
  { kw:['s band','s-band','2 ghz','3 ghz','4 ghz'],
    suggest:['vna_rs','shorn','nconn','sma_n','coax_fl','calkit'] },
  { kw:['radiation pattern','far field','far-field','directivity','beamwidth','3db'],
    suggest:['turntable','tripod','coax_fl'] },
  { kw:['gain','boresight','peak gain','realized gain'],
    suggest:['turntable','tripod','vna_rs','coax_fl','calkit'] },
  { kw:['s11','s-parameter','s21','reflection','transmission','return loss','insertion loss'],
    suggest:['vna_rs','sma_m','smamm','coax_fl','calkit'] },
  { kw:['patch','microstrip','printed antenna'],
    suggest:['vna_rs','sma_m','coax_fl','turntable','tripod','calkit'] },
  { kw:['mimo','array','phased array','mimo antenna'],
    suggest:['vna_rs','sma_m','smaff','coax_fl','turntable','calkit'] },
  { kw:['uwb','ultra wideband','wideband'],
    suggest:['vna_rs','wbhorn','sma_m','coax_fl','turntable','calkit'] },
  { kw:['dipole','monopole','wire antenna'],
    suggest:['tripod','vna_rs','coax_fl','turntable','nconn'] },
  { kw:['low noise','lna','amplifier','sensitive','weak signal'],
    suggest:['lna','power_mtr','vna_rs','sma_m','coax_fl'] },
  { kw:['spectrum','spectral','frequency sweep'],
    suggest:['spec_an','sig_gen','coax_fl','sma_m'] },
];

// ─── AI SUGGESTION RULES — FABRICATION ───────────────────────────────────────
var FAB_AI_RULES = [
  { kw:['rogers','ro4003','ro5880','ro6880','duroid','taconic'],
    suggest:['fecl3','acetone','ipa','developer','photoresist','photofilm','sma_edge'] },
  { kw:['fr4','fr-4','standard pcb','double sided'],
    suggest:['fr4','fecl3','acetone','ipa','developer','photoresist'] },
  { kw:['photolithography','photo','uv exposure','mask'],
    suggest:['photoresist','photofilm','dryfilm','developer','stripper','uvexp','spincoat'] },
  { kw:['etching','etch','ferric chloride'],
    suggest:['fecl3','ipa','acetone','etch_tank'] },
  { kw:['x band','x-band','10 ghz','8 ghz','siw'],
    suggest:['rog6880','rog4003','sma_edge','sma_endlaunch','photoresist','photofilm'] },
  { kw:['ku band','ku-band','millimeter','mm wave'],
    suggest:['rog5880','rog4003','sma_292','photoresist','photofilm'] },
  { kw:['microstrip','patch','planar'],
    suggest:['rog4003','fr4','sma_edge','photoresist','photofilm','fecl3'] },
  { kw:['clean','cleaning','solvent','surface preparation'],
    suggest:['acetone','ipa','stripper','ultrasonic'] },
  { kw:['spin coat','spincoat','photoresist coating'],
    suggest:['photoresist','spincoat','hotplate','acetone'] },
  { kw:['sma','connector','edge mount','soldering'],
    suggest:['sma_edge','sma_endlaunch','solderstat'] },
];

// ─── INVENTORY TABLE RENDER ───────────────────────────────────────────────────
function renderInventory(items, extraCols) {
  var html = '<div class="inv-table-wrap"><table class="inv-table">'
    + '<thead><tr><th>#</th><th>Item</th><th>Category</th><th>Description</th><th>Qty</th><th>Status</th>'
    + (extraCols||'')+'</tr></thead><tbody>';
  items.forEach(function(item,i){
    var st = item.status==='Available'
      ? '<span class="badge badge-green">Available</span>'
      : item.status==='Low Stock'
        ? '<span class="badge badge-orange">Low Stock</span>'
        : '<span class="badge badge-red">'+item.status+'</span>';
    html += '<tr><td>'+(i+1)+'</td>'
      + '<td><strong>'+item.icon+' '+item.name+'</strong></td>'
      + '<td><span class="badge badge-gray">'+item.cat+'</span></td>'
      + '<td style="font-size:12px;color:var(--gray600)">'+item.desc+'</td>'
      + '<td style="font-weight:600">'+item.qty+'</td>'
      + '<td>'+st+'</td></tr>';
  });
  html += '</tbody></table></div>';
  return html;
}
