import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validarPubmed,
  compilarPubmed,
  armarTermino,
  pmidsDelIndice,
  pmidsDeEntradas,
  asignarModulos,
  patronExcluido,
  tierRevista,
  disenoDe,
  normalizarResumen,
  clasificar,
  tildadosDelMd,
  contarCola,
  fusionarCola,
  ordenarCola,
  armarMarkdown,
} from './barrido.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');

const CONFIG = {
  modulos: { A03: {}, A04: {}, A05: {}, A09: {}, A12: {} },
  pubmed: {
    consulta: '("atrial fibrillation"[tiab]) AND randomized controlled trial[pt]',
    excluir: ['\\b(child|children|pediatric)', '\\b(mice|rats?)\\b', 'pulmonary vein isolation'],
    reglasModulos: [
      { modulo: 'A04', patrones: ['atrial fibrillation'], requiere: ['critically ill', 'septic', 'new[- ]onset'] },
      { modulo: 'A03', patrones: ['atrial fibrillation', 'flutter'] },
      { modulo: 'A09', patrones: ['cardiac arrest'] },
      { modulo: 'A05', patrones: ['ventricular tachycardia'] },
      { modulo: 'A12', patrones: ['amiodarone', 'landiolol'] },
    ],
    revistasTier: { 1: ['N Engl J Med', 'Lancet'], 2: ['Crit Care Med', 'Resuscitation'] },
  },
};
const P = compilarPubmed(CONFIG.pubmed);

const registro = (pmid, titulo, extra = {}) => ({
  pmid,
  doi: `10.1000/${pmid}`,
  titulo,
  revista: 'Crit Care Med',
  fecha: '2026 Nov 1',
  tipos: ['Randomized Controlled Trial'],
  ...extra,
});

describe('validarPubmed', () => {
  it('acepta una configuración correcta', () => {
    expect(validarPubmed(CONFIG.pubmed, CONFIG)).toEqual([]);
  });

  it('marca regex rotas, módulos inexistentes y consulta vacía', () => {
    const errores = validarPubmed(
      { consulta: '', excluir: ['(abierto'], reglasModulos: [{ modulo: 'Z99', patrones: ['x'] }], revistasTier: {} },
      CONFIG
    );
    expect(errores.join('\n')).toMatch(/consulta/);
    expect(errores.join('\n')).toMatch(/\(abierto/);
    expect(errores.join('\n')).toMatch(/Z99/);
  });

  it('la configuración real de arritmias es válida y cubre A02 a A12', () => {
    const config = JSON.parse(fs.readFileSync(path.join(REPO, 'atlas', 'arritmias', 'atlas.config.json'), 'utf8'));
    expect(validarPubmed(config.pubmed, config)).toEqual([]);
    const cubiertos = new Set(config.pubmed.reglasModulos.map((r) => r.modulo));
    for (let i = 2; i <= 12; i++) expect(cubiertos.has(`A${String(i).padStart(2, '0')}`)).toBe(true);
  });

  it('las reglas reales asignan títulos típicos al módulo esperado', () => {
    const config = JSON.parse(fs.readFileSync(path.join(REPO, 'atlas', 'arritmias', 'atlas.config.json'), 'utf8'));
    const p = compilarPubmed(config.pubmed);
    const primero = (t) => asignarModulos(t, p.reglas)[0];
    expect(primero('Landiolol for new-onset atrial fibrillation in septic shock: a randomized trial')).toBe('A04');
    expect(primero('Electrical versus pharmacological cardioversion for atrial fibrillation in the emergency department')).toBe('A03');
    expect(asignarModulos('Modified Valsalva manoeuvre for supraventricular tachycardia', p.reglas)).toEqual(['A02']);
    expect(patronExcluido('Is coffee consumption associated with increased risk of atrial fibrillation', p.excluir)).not.toBeNull();
    expect(patronExcluido('Risk of atrial fibrillation after cardiac surgery', p.excluir)).toBeNull();
    expect(primero('Procainamide versus amiodarone for stable wide-complex tachycardia')).toBe('A05');
    expect(primero('Magnesium for torsade de pointes and drug-induced QT prolongation')).toBe('A06');
    expect(primero('Stellate ganglion block for electrical storm')).toBe('A07');
    expect(primero('Transcutaneous pacing for symptomatic bradycardia')).toBe('A08');
    expect(primero('Double sequential external defibrillation for refractory ventricular fibrillation in out-of-hospital cardiac arrest')).toBe('A09');
    expect(primero('Ibutilide in Wolff-Parkinson-White syndrome during pregnancy')).toBe('A10');
    expect(primero('Calcium for hyperkalemia-induced arrhythmias')).toBe('A11');
    expect(primero('Pharmacokinetics of intravenous amiodarone loading')).toBe('A12');
    expect(asignarModulos('Fluid resuscitation in septic shock', p.reglas)).toEqual([]);
    // Cirugía cardíaca, ECMO o marcapasos solos no alcanzan: hace falta la arritmia o el contexto agudo.
    expect(asignarModulos('Dapagliflozin and acute kidney injury following cardiac surgery', p.reglas)).toEqual([]);
    expect(asignarModulos('Comparison of pacing lead design on left bundle branch pacing outcomes', p.reglas)).toEqual([]);
    expect(primero('Temporary transvenous pacing in the emergency department')).toBe('A08');
    expect(primero('Colchicine to prevent post-CABG arrhythmias')).toBe('A04');
    expect(primero('Thiamine in post-arrest patients')).toBe('A09');
    expect(patronExcluido('Video-assisted CPR: a randomized controlled simulation trial', p.excluir)).not.toBeNull();
    expect(patronExcluido('Edoxaban versus warfarin for cardioversion of atrial fibrillation', p.excluir)).toBeNull();
    expect(patronExcluido('Apixaban for stroke prevention in subclinical atrial fibrillation', p.excluir)).not.toBeNull();
    expect(patronExcluido('Anticoagulation for new-onset atrial fibrillation in sepsis', p.excluir)).toBeNull();
    expect(patronExcluido('Subcutaneous defibrillator implantation with or without defibrillation test', p.excluir)).not.toBeNull();
    expect(patronExcluido('Implantable cardioverter-defibrillator shocks during electrical storm', p.excluir)).toBeNull();
    expect(patronExcluido('Pulsed field ablation versus cryoballoon for paroxysmal atrial fibrillation', p.excluir)).not.toBeNull();
    expect(patronExcluido('Amiodarone in children after cardiac surgery', p.excluir)).not.toBeNull();
    expect(patronExcluido('Amiodarone in a porcine model of VF', p.excluir)).not.toBeNull();
  });

  it('revisión 1: los títulos fuera de foco quedan afuera y los de ritmo en el paro se quedan', () => {
    const config = JSON.parse(fs.readFileSync(path.join(REPO, 'atlas', 'arritmias', 'atlas.config.json'), 'utf8'));
    const p = compilarPubmed(config.pubmed);
    const mods = (t) => (patronExcluido(t, p.excluir) ? 'excluido' : asignarModulos(t, p.reglas));
    // Cardioversión electiva: "shock" eléctrico no es shock circulatorio → A03, nunca A04.
    expect(mods('Pragmatic Randomized Clinical Trial Comparing Rectilinear Biphasic Waveform and Biphasic Truncated Exponential Waveform Shocks for Cardioversion of Atrial Fibrillation.')).toEqual(['A03']);
    expect(mods('Transient Lung-Volume Reduction Improves First-Shock Cardioversion Success by Reducing Transthoracic Impedance in Patients With Persistent Atrial Fibrillation.')).toEqual(['A03']);
    // DAI crónico: "acute safety" ya no lo rescata.
    expect(mods('Retrosternal extravascular implantable cardioverter-defibrillators: a systematic review of implant characteristics, defibrillation testing, and acute safety.')).toBe('excluido');
    // Paro sin ritmo ni UTI: afuera.
    for (const t of [
      'Neuroprognostication After Cardiac Arrest Using Glial Fibrillary Acidic Protein: A Systematic Review and Meta-Analysis.',
      'Effect of Bystander CPR on Survival After Out-of-Hospital Cardiac Arrest: A Systematic Review and Meta-Analysis.',
      'Prehospital resuscitative endovascular balloon occlusion of the aorta in non-traumatic out-of-hospital cardiac arrest (REBOARREST)',
      'Extreme temperatures and out-of-hospital cardiac arrest: a systematic review and narrative synthesis.',
      'Digoxin in Patients With Symptomatic Rheumatic Heart Disease: A Randomized Clinical Trial.',
      'Immediate Ambulatory Electrocardiographic Monitoring in Syncope.',
      'Pre-participation cardiovascular screening among NCAA athletes: a systematic review and meta-analysis',
      'Weight Loss in Older Patients With Persistent Atrial Fibrillation: The LOSE-AF Randomized Clinical Trial.',
      'Effects of ablation versus drug therapy on clinical outcomes and quality of life by frailty status in atrial fibrillation',
      'Atrial Fibrillation in Patients Treated With Semaglutide: A Systematic Review and Meta-Analysis.',
    ]) {
      const r = mods(t);
      expect(r === 'excluido' || r.length === 0, t).toBe(true);
    }
    // Los cuatro de ritmo en el paro se quedan en A09.
    for (const t of [
      'A randomised controlled trial of defibrillation with manual pressure augmentation during out-of-hospital cardiac arrest.',
      'The impact of defibrillation current and pad position on return of spontaneous circulation during refractory ventricular fibrillation.',
      'On-scene selective brain cooling in ventricular fibrillation cardiac arrest: pilot results from the PRINCESS2 randomised trial.',
      'Sodium Bicarbonate for In-Hospital Cardiac Arrest: A Randomized Clinical Trial.',
    ]) {
      expect(mods(t), t).not.toBe('excluido');
      expect(mods(t)[0], t).toBe('A09');
    }
    expect(mods('Conservative Oxygen for Unresponsive Patients after Cardiac Arrest.')[0]).toBe('A09');
    // Drogas del paro solo con contexto de paro; el calcio de la FA no va a A09.
    expect(mods('Calcium channel blockers for rate control of atrial fibrillation in the emergency department')).not.toContain('A09');
    expect(mods('Stellate ganglion block for preventing perioperative arrhythmias: a systematic review')).not.toContain('A07');
    expect(mods('Stellate ganglion block for refractory ventricular arrhythmias')[0]).toBe('A07');
    expect(mods('Effectiveness of treatments for propranolol toxicity: a systematic review')).toEqual(['A11']);
    expect(mods('Ablation for electrical storm')).toEqual(['A07']);
  });

  it('revisión 2: intervenciones del paro, radioablación de la tormenta y FA aguda en ICFEr se quedan', () => {
    const config = JSON.parse(fs.readFileSync(path.join(REPO, 'atlas', 'arritmias', 'atlas.config.json'), 'utf8'));
    const p = compilarPubmed(config.pubmed);
    const mods = (t) => (patronExcluido(t, p.excluir) ? 'excluido' : asignarModulos(t, p.reglas));
    const a09 = [
      'Hypothermia versus Normothermia after Out-of-Hospital Cardiac Arrest',
      'Intraosseous versus intravenous vascular access in adult out-of-hospital cardiac arrest: the PARAMEDIC-3 randomised trial',
      'Mechanical CPR during transport to the hospital for extracorporeal resuscitation: a randomized trial',
      'Head-up CPR in out-of-hospital cardiac arrest: a randomized trial',
    ];
    for (const t of a09) {
      expect(mods(t), t).not.toBe('excluido');
      expect(mods(t)[0], t).toBe('A09');
    }
    expect(mods('Stereotactic arrhythmia radiotherapy for ventricular tachycardia storm: a randomized trial')[0]).toBe('A07');
    expect(mods('Landiolol for acute atrial fibrillation with rapid ventricular response in heart failure with reduced ejection fraction')).toContain('A03');
    // Lo que ya salía sigue afuera.
    expect(mods('Sports activity and implantable cardioverter-defibrillator: when is it still possible?')).toBe('excluido');
    expect(mods('Out-of-Hospital Cardiac Arrests in Sporting Events: A Systematic Review')).toEqual([]);
    expect(mods('Associations between reported atrial fibrillation burden and cardiac substructure dosimetric variables in patients receiving radiotherapy')).toBe('excluido');
    expect(mods('Neuroprognostication After Cardiac Arrest Using Glial Fibrillary Acidic Protein')).toEqual([]);
  });

  it('una regla con "excluye" no se aplica si el título coincide', () => {
    const p = compilarPubmed({
      consulta: 'x',
      reglasModulos: [
        { modulo: 'A09', patrones: ['cardiac arrest'], excluye: ['bystander'] },
        { modulo: 'A12', patrones: ['amiodarone'] },
      ],
      revistasTier: {},
    });
    expect(asignarModulos('Bystander CPR in cardiac arrest', p.reglas)).toEqual([]);
    expect(asignarModulos('Bystander amiodarone in cardiac arrest', p.reglas)).toEqual(['A12']);
    expect(validarPubmed({ consulta: 'x', reglasModulos: [{ modulo: 'A09', patrones: ['a'], excluye: ['(roto'] }], revistasTier: {} }, CONFIG).join()).toMatch(/excluye/);
  });

  it('la configuración pública no lleva las reglas de PubMed', async () => {
    const { configPublica } = await import('./atlasConfig.mjs');
    expect(configPublica(CONFIG)).not.toHaveProperty('pubmed');
  });
});

describe('armarTermino', () => {
  it('agrega el rango de fechas de ingreso a PubMed', () => {
    const t = armarTermino(CONFIG.pubmed.consulta, '2025-12-17', '2026-12-17');
    expect(t).toBe(`(${CONFIG.pubmed.consulta}) AND ("2025/12/17"[edat] : "2026/12/17"[edat])`);
  });
});

describe('PMIDs conocidos', () => {
  it('saca los PMID del índice de la bóveda en sus dos formatos', () => {
    const md = [
      '- 2026-12-11 — [[Nota A]] — algo · PMID 43167898',
      '- 2026-12-10 — [[Nota B]] — PMID: [42972412](https://pubmed.ncbi.nlm.nih.gov/42972412/)',
      '- 2026-12-09 — [[Nota C]] — sin identificador 12345678',
      '- 2026-12-08 — [[Nota D]] — pmid:41111111 y PMID 43167898 repetido',
    ].join('\n');
    expect(pmidsDelIndice(md)).toEqual(['43167898', '42972412', '41111111']);
  });

  it('toma el PMID del nombre de las entradas aprobadas', () => {
    expect(pmidsDeEntradas(['12345678-landiolol.md', 'leeme.md', '987-x.md', '555-y.txt'])).toEqual(['12345678', '987']);
  });
});

describe('asignarModulos y filtros', () => {
  it('respeta el orden de las reglas y los requisitos', () => {
    expect(asignarModulos('Landiolol for atrial fibrillation in septic shock', P.reglas)).toEqual(['A04', 'A03', 'A12']);
    expect(asignarModulos('Rate control in atrial fibrillation', P.reglas)).toEqual(['A03']);
    expect(asignarModulos('Amiodarone in CARDIAC ARREST', P.reglas)).toEqual(['A09', 'A12']);
    expect(asignarModulos('Sepsis fluids', P.reglas)).toEqual([]);
  });

  it('devuelve el patrón de exclusión que coincide', () => {
    expect(patronExcluido('Amiodarone in children', P.excluir)).toBe('\\b(child|children|pediatric)');
    expect(patronExcluido('Amiodarone in adults', P.excluir)).toBeNull();
  });

  it('tier por nombre exacto de revista', () => {
    expect(tierRevista('N Engl J Med', P.tiers)).toBe(1);
    expect(tierRevista('Crit Care Med.', P.tiers)).toBe(2);
    expect(tierRevista('Crit Care Med Explor', P.tiers)).toBe(3);
    expect(tierRevista('Lancet Oncol', P.tiers)).toBe(3);
  });

  it('diseño según los tipos de publicación', () => {
    expect(disenoDe(['Journal Article', 'Practice Guideline'])).toBe('guía');
    expect(disenoDe(['Systematic Review', 'Randomized Controlled Trial'])).toBe('metaanálisis/RS');
    expect(disenoDe(['Randomized Controlled Trial'])).toBe('ECA');
    expect(disenoDe(['Journal Article'])).toBe('otro');
  });

  it('normaliza un registro de esummary', () => {
    const r = normalizarResumen('111', {
      title: 'Un título.',
      source: 'Lancet',
      pubdate: '2026 Oct',
      pubtype: ['Randomized Controlled Trial'],
      articleids: [{ idtype: 'pubmed', value: '111' }, { idtype: 'doi', value: '10.1/ABC' }],
    });
    expect(r).toEqual({ pmid: '111', doi: '10.1/abc', titulo: 'Un título.', revista: 'Lancet', fecha: '2026 Oct', tipos: ['Randomized Controlled Trial'] });
  });
});

describe('clasificar', () => {
  const registros = [
    registro('1', 'Landiolol for new-onset atrial fibrillation in critically ill patients', { revista: 'N Engl J Med' }),
    registro('2', 'Amiodarone in cardiac arrest'),
    registro('3', 'Amiodarone for atrial fibrillation in children'),
    registro('4', 'Pulmonary vein isolation for atrial fibrillation'),
    registro('5', 'Vitamin D and bone health'),
    registro('6', 'Ventricular tachycardia in rats'),
    registro('7', 'Rate control in atrial flutter', { revista: 'Some Journal', tipos: ['Journal Article'] }),
    registro('8', 'Already approved amiodarone trial'),
  ];
  const conocidos = { citados: new Set(['2']), entradas: new Set(['8']), descartados: new Set(['7']) };

  it('separa conocidos, excluidos y no pertinentes, y marca el índice', () => {
    const { candidatos, conteo } = clasificar({ registros, conocidos, indice: new Set(['1']), pubmed: P, hoy: '2026-12-17' });
    expect(candidatos.map((c) => c.pmid)).toEqual(['1']);
    expect(candidatos[0]).toMatchObject({ modulos: ['A04', 'A03', 'A12'], tier: 1, diseno: 'ECA', en_indice: true, primera_vez: '2026-12-17', visto: '2026-12-17' });
    expect(conteo).toEqual({
      encontrados: 8,
      ya_citados: 1,
      ya_en_entradas: 1,
      ya_descartados: 1,
      excluidos: 3,
      excluidos_por_patron: { '\\b(child|children|pediatric)': 1, 'pulmonary vein isolation': 1, '\\b(mice|rats?)\\b': 1 },
      no_pertinentes: 1,
      nuevos: 1,
    });
  });
});

describe('cola', () => {
  const c = (pmid, extra = {}) => ({
    pmid,
    doi: '',
    titulo: `Título ${pmid}`,
    revista: 'Crit Care Med',
    fecha: '2026 Nov 1',
    diseno: 'ECA',
    tier: 2,
    modulos: ['A03'],
    en_indice: false,
    primera_vez: '2026-11-01',
    visto: '2026-11-01',
    ...extra,
  });

  it('lee los PMID tildados del markdown', () => {
    const md = [
      '- [x] **A** — *X* · ECA · [PMID 111](https://pubmed.ncbi.nlm.nih.gov/111/)',
      '- [X] **B** — [PMID 222](https://pubmed.ncbi.nlm.nih.gov/222/) · 📧 visto en tu correo/índice',
      '- [ ] **C** — [PMID 333](https://pubmed.ncbi.nlm.nih.gov/333/)',
    ].join('\n');
    expect([...tildadosDelMd(md)].sort()).toEqual(['111', '222']);
  });

  it('acumula: arrastra lo previo, manda los tildados a descartados y saca lo que ya se citó', () => {
    const previa = [c('111'), c('222'), c('333'), c('444', { primera_vez: '2026-10-01' })];
    const nuevos = [c('444', { visto: '2026-12-17', primera_vez: '2026-12-17', en_indice: true }), c('555', { visto: '2026-12-17', primera_vez: '2026-12-17' })];
    const { cola, descartados } = fusionarCola({
      previa,
      nuevos,
      tildados: new Set(['111']),
      conocidos: { citados: new Set(['222']), entradas: new Set(), descartados: new Set() },
      hoy: '2026-12-17',
    });
    expect(cola.map((x) => x.pmid).sort()).toEqual(['333', '444', '555']);
    const x444 = cola.find((x) => x.pmid === '444');
    expect(x444.primera_vez).toBe('2026-10-01');
    expect(x444.en_indice).toBe(true);
    expect(descartados).toEqual([{ pmid: '111', titulo: 'Título 111', fecha: '2026-12-17' }]);
  });

  it('un tildado que vuelve a aparecer en PubMed no reentra', () => {
    const { cola, descartados } = fusionarCola({
      previa: [c('111')],
      nuevos: [c('111')],
      tildados: new Set(['111']),
      conocidos: { citados: new Set(), entradas: new Set(), descartados: new Set() },
      hoy: '2026-12-17',
    });
    expect(cola).toEqual([]);
    expect(descartados.map((d) => d.pmid)).toEqual(['111']);
  });

  it('vuelve a filtrar la cola previa con las reglas actuales, sin mandarla a descartados', () => {
    const { cola, descartados } = fusionarCola({
      previa: [
        c('1', { titulo: 'Amiodarone in cardiac arrest', modulos: ['A03'], tier: 3, revista: 'Lancet' }),
        c('2', { titulo: 'Vitamin D and bones' }),
        c('3', { titulo: 'Amiodarone for atrial fibrillation in children' }),
      ],
      nuevos: [],
      tildados: new Set(['999']),
      conocidos: { citados: new Set(), entradas: new Set(), descartados: new Set() },
      hoy: '2026-12-17',
      pubmed: P,
    });
    expect(cola.map((x) => [x.pmid, x.modulos, x.tier])).toEqual([['1', ['A09', 'A12'], 1]]);
    // Un tildado que ya no está en la cola previa igual queda descartado.
    expect(descartados).toEqual([{ pmid: '999', titulo: '', fecha: '2026-12-17' }]);
  });

  it('ordena por tier, luego índice, diseño y fecha', () => {
    const orden = ordenarCola([
      c('1', { tier: 3, diseno: 'guía' }),
      c('2', { tier: 2, diseno: 'metaanálisis/RS' }),
      c('3', { tier: 2, diseno: 'guía' }),
      c('4', { tier: 1, diseno: 'otro' }),
      c('5', { tier: 2, diseno: 'metaanálisis/RS', en_indice: true }),
    ]);
    expect(orden.map((x) => x.pmid)).toEqual(['4', '5', '3', '2', '1']);
  });

  it('arma el markdown agrupado por módulo, primero tier 1–2, con casilla y enlace', () => {
    const cola = [
      c('10', { modulos: ['A04', 'A03'], tier: 1, en_indice: true, titulo: 'Landiolol en FA séptica' }),
      c('11', { modulos: ['A03'], tier: 3, titulo: 'Rate control' }),
      c('12', { modulos: ['A03'], tier: 2, titulo: 'Cardioversion' }),
    ];
    const md = armarMarkdown({
      cola,
      resumen: { desde: '2025-12-17', hasta: '2026-12-17', encontrados: 30, ya_citados: 2, ya_en_entradas: 0, ya_descartados: 1, excluidos: 4, no_pertinentes: 5, nuevos: 2, arrastrados: 1, del_indice: 1 },
      config: { nombre: 'Arritmias Atlas UTI', modulos: { A03: { corto: 'FA y flutter en la guardia' }, A04: { corto: 'FA de novo en el crítico' } } },
    });
    expect(md).toMatch(/^---\n/);
    expect(md).toContain('## A03 · FA y flutter en la guardia (2)');
    expect(md).toContain('## A04 · FA de novo en el crítico (1)');
    expect(md.indexOf('PMID 12')).toBeLessThan(md.indexOf('PMID 11'));
    expect(md).toContain(
      '- [ ] **Landiolol en FA séptica** — *Crit Care Med* 2026 Nov 1 · ECA · tier 1 · [PMID 10](https://pubmed.ncbi.nlm.nih.gov/10/) · también A03 · 📧 visto en tu correo/índice'
    );
    expect(md).toContain('### Tier 3');
    expect(tildadosDelMd(md.replace('- [ ] **Rate control**', '- [x] **Rate control**'))).toEqual(new Set(['11']));
  });
});

describe('contarCola', () => {
  it('no cuenta como nuevo lo que ya estaba en la cola aunque vuelva a aparecer', () => {
    const previa = [{ pmid: '1' }, { pmid: 2 }];
    expect(contarCola({ previa, cola: [{ pmid: '1' }, { pmid: '2' }] })).toEqual({ nuevos: 0, arrastrados: 2 });
    expect(contarCola({ previa, cola: [{ pmid: '1' }, { pmid: '3' }] })).toEqual({ nuevos: 1, arrastrados: 1 });
  });
});
