export type ModuleKey = 'tickets' | 'customers' | 'registrations' | 'workorders' | 'invoices' | 'estimates' | 'shipments' | 'products';

export interface Record {
  id: string;
  title: string;
  sub: string;
  serial?: string;
  status?: string;
  date?: string;
}

export interface Module {
  key: ModuleKey;
  label: string;
  prefix: string;
  records: Record[];
}

export interface FilterRule {
  attr: string;
  op: string;
  value: string;
}

export interface FilterAttr {
  key: string;
  label: string;
  ops: string[];
  values: string[];
}

export const MODULES: Module[] = [
  { key:'tickets', label:'Tickets', prefix:'TKT', records:[
    { id:'TKT-4',  title:'Damaged packaging',     sub:'John Doe · Wireless Mouse',          serial:'SN WM-44821',  status:'open',    date:'Mar 2' },
    { id:'TKT-12', title:'Missing components',     sub:'Jane Smith · Bluetooth Speaker',     serial:'SN BS-90142',  status:'open',    date:'Mar 5' },
    { id:'TKT-18', title:'Defective unit',         sub:'Alice Johnson · Gaming Keyboard',    serial:'SN GK-77310',  status:'open',    date:'Mar 9' },
    { id:'TKT-21', title:'Warranty inquiry',       sub:'Salmaan Ahmed · External Hard Drive',serial:'SN HD-22815',  status:'pending', date:'Mar 11' },
    { id:'TKT-24', title:'Item not as described',  sub:'Liang Wei · USB-C Hub',              serial:'SN UC-66190',  status:'pending', date:'Mar 12' },
    { id:'TKT-27', title:'Late delivery',          sub:'Priya Nair · Mechanical Keyboard',   serial:'SN MK-11204',  status:'open',    date:'Mar 13' },
    { id:'TKT-9',  title:'Wrong color shipped',    sub:'Tomás Ruiz · Webcam 1080p',          serial:'SN WC-30551',  status:'closed',  date:'Mar 8' }
  ]},
  { key:'customers', label:'Customers', prefix:'CUS', records:[
    { id:'CUS-2041', title:'John Doe',      sub:'john.doe@gmail.com · 4 tickets',  date:'Pune, IN' },
    { id:'CUS-2088', title:'Alice Johnson', sub:'alice.j@outlook.com · 2 tickets', date:'Austin, US' },
    { id:'CUS-2103', title:'Salmaan Ahmed', sub:'salmaan.a@dyrect.co · 1 ticket',  date:'Dubai, AE' },
    { id:'CUS-2117', title:'Priya Nair',    sub:'priya.nair@gmail.com · 3 tickets',date:'Kochi, IN' }
  ]},
  { key:'registrations', label:'Registrations', prefix:'REG', records:[
    { id:'REG-7712', title:'Bosch Series 6 washer', sub:'John Doe · SN WAJ2018SIN',   status:'active',  date:'Apr 2027' },
    { id:'REG-7720', title:'Sony Bravia X90L',      sub:'R. Okoye · SN BR90L4471',    status:'active',  date:'Jan 2026' },
    { id:'REG-7731', title:'Dyson V11 Absolute',    sub:'L. Fontaine · SN DYV11A902', status:'pending', date:'—' }
  ]},
  { key:'workorders', label:'Work Orders', prefix:'WO', records:[
    { id:'WO-5521', title:'On-site repair — drain pump', sub:'Tech: Ravi S. · Bosch washer', status:'pending', date:'Mar 14' },
    { id:'WO-5530', title:'Bench diagnostic — no power',  sub:'Tech: Mei L. · Sony TV',       status:'open',    date:'Mar 15' }
  ]},
  { key:'invoices', label:'Invoices', prefix:'INV', records:[
    { id:'INV-9041', title:'Repair labour + parts', sub:'John Doe · $148.00', status:'paid',    date:'Mar 6' },
    { id:'INV-9045', title:'Out-of-warranty fee',   sub:'R. Okoye · $89.50',  status:'pending', date:'Mar 10' }
  ]},
  { key:'estimates', label:'Estimates', prefix:'EST', records:[
    { id:'EST-3340', title:'Screen replacement quote', sub:'L. Fontaine · $212.00', status:'pending', date:'Mar 12' },
    { id:'EST-3351', title:'Battery service quote',    sub:'Priya Nair · $64.00',   status:'open',    date:'Mar 13' }
  ]},
  { key:'shipments', label:'Shipments', prefix:'SHP', records:[
    { id:'SHP-6612', title:'Replacement unit → John Doe',  sub:'DHL · 7741-8820-11',   status:'active',  date:'In transit' },
    { id:'SHP-6614', title:'Return label → Alice Johnson', sub:'FedEx · 9920-3312-04', status:'pending', date:'Label sent' }
  ]},
  { key:'products', label:'Products', prefix:'PRD', records:[
    { id:'PRD-0123', title:'Wireless Mouse',  sub:'SKU PHYS-00123 · 12 open tickets', date:'In catalog' },
    { id:'PRD-0987', title:'Gaming Keyboard', sub:'SKU PHYS-00987 · 5 open tickets',  date:'In catalog' }
  ]}
];

export const FILTER_ATTRS: FilterAttr[] = [
  { key:'status',   label:'Status',   ops:['is','is not'], values:['Open','Pending','Active','Closed','Paid'] },
  { key:'module',   label:'Module',   ops:['is','is not'], values:MODULES.map(m => m.label) },
  { key:'assignee', label:'Assignee', ops:['is','is not'], values:['Unassigned','Ravi S.','Mei L.','Priya N.','Sam A.'] },
  { key:'priority', label:'Priority', ops:['is','is not'], values:['Urgent','High','Medium','Low'] },
  { key:'created',  label:'Created',  ops:['before','after','is'], values:['Today','Last 7 days','Last 30 days','This year'] }
];

export function moduleByKey(k: string): Module | undefined {
  return MODULES.find(m => m.key === k);
}
export function attrByKey(k: string): FilterAttr {
  return FILTER_ATTRS.find(a => a.key === k) || FILTER_ATTRS[0];
}
