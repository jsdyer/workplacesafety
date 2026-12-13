export const sectors={'*':'All industries',11:'Agriculture, forestry, fishing and hunting',21:'Mining, quarrying, oil and gas',22:'Utilities',23:'Construction',31:'Manufacturing',41:'Wholesale trade',44:'Retail trade',48:'Transportation and warehousing',51:'Information and culture',52:'Finance and insurance',53:'Real estate and leasing',54:'Professional, scientific and technical services',55:'Company management',56:'Administrative services and waste',61:'Education',62:'Health care and social assistance',71:'Arts, recreation and entertainment',72:'Accommodation and food',81:'Other services',91:'Public administration','?':'Unclassified industry'};
export const regions={'*':'All Ontario',K:'K · Eastern Ontario',L:'L · Central Ontario',M:'M · Toronto',N:'N · Southwestern Ontario',P:'P · Northern Ontario','?':'Other or missing postal code'};
export const cases={'*':'All case types',1:'Inspection',2:'Investigation',3:'Consultation',4:'Other'};
export const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const labels=['No type recorded','Stop orders','Time based orders','Forthwith orders','Time unknown orders','Plan orders','Requirements','Other entries'];
export const metrics={stop:'Stop orders',share:'Stop share of selected orders',orders:'Selected orders',immediate:'Forthwith orders',timed:'Time based orders',requests:'Requirements',rows:'All file rows'};
export const bcMetrics={penalties:'Net penalties',amount:'Net penalties in CAD',reports:'Inspection reports',orders:'Orders',work:'Orders to stop work',use:'Orders to stop use',citations:'Net citations',average:'Mean amount per net penalty in CAD'};
export const starts=[
 ['Construction & manufacturing',{a:'23',b:'31',measure:'stop',case:'*',ra:'*',rb:'*'}],
 ['Toronto & northern Ontario',{a:'*',b:'*',measure:'share',case:'1',ra:'M',rb:'P'}],
 ['Health care & retail',{a:'62',b:'44',measure:'immediate',case:'*',ra:'*',rb:'*'}]
];
