// Copy this file to my-defaults.local.js (ignored by git), edit it, then run:
//   node src/build.js --personal my-defaults.local.js my-prefiller.html
// to get a copy with your own team and units already filled in. Everyone else can use dist/ and Settings.
const DEFAULTS = {
  name:'Your Name', title:'Consultant Pharmacist',
  oncologists:[
    {name:'Dr Example', title:CLIN},     // CLIN = Consultant Clinical Oncologist
    {name:'Dr Sample', title:MED},       // MED  = Consultant Medical Oncologist
    {name:'Dr Haem', title:HAEM}         // HAEM = Consultant Haematologist
  ],
  lastOnc:0,
  units:[
    {name:'Example Hospital', trust:'Example NHS Foundation Trust', contact:''}
  ],
  lastUnit:0,
  favs:[], crukGroup:'', seen:{}, autoTick:false, clipAuto:true,
  teamMode:'consultant'   // or 'side': you and the consultant side by side in the Responsible consultant box
};
