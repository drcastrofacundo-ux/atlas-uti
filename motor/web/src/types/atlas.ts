export type DepthMode = 'base' | 'frontera' | 'dual';

export type ModuleAxis = string;

export interface McqOption {
  letra: string;
  texto: string;
}

export interface McqItem {
  id: string;
  numero: number;
  etiqueta: string;
  enunciado: string;
  opciones: McqOption[];
  correcta: string;
  justificacion: string;
  nivel: 'pfo' | 'residente' | 'especialista';
}

export interface ErrorCaseItem {
  id: string;
  numero: number;
  titulo: string;
  escenario: string;
  resolucion: string;
}

export interface FlashcardItem {
  id: string;
  numero: number;
  frente: string;
  dorso: string;
}

export interface ReferenciaModulo {
  pmid: string | null;
  doi: string | null;
  estado: 'verificada' | 'pendiente';
  texto: string;
}

export interface AtlasModule {
  id: string;
  slug: string;
  fileName: string;
  titulo: string;
  subtitulo: string;
  ultimaActualizacion: string;
  pilotoFase2: boolean;
  fuentesNlm: string[];
  fuentesVault: string[];
  palabrasClave: string[];
  capaBaseMd: string;
  capaFronteraMd: string;
  mitosMd: string;
  simuladorSpecMd: string;
  actividadesMd: string;
  referenciasMd: string;
  casoTMd?: string;
  monitorMienteMd?: string;
  mcqs: McqItem[];
  casosError: ErrorCaseItem[];
  flashcards: FlashcardItem[];
  citas: { verificadas: number; pendientes: number };
  referencias: ReferenciaModulo[];
}

export interface LivingEvidenceEntry {
  id: string;
  fecha_radar: string;
  fechas_radar: string[];
  titulo: string;
  cita: string;
  pmid: string | null;
  doi: string | null;
  tipo_pregunta: string;
  poblacion: string;
  resultado_clave: string;
  limitaciones: string;
  impacto_uti: string;
  no_sobreinterpretar: string;
  archivo_origen: string;
  seccion_radar: string;
  senal_practica: boolean;
  es_alerta_metodologica: boolean;
  relevancia_sepsis: string;
  modulos: string[];
}

export interface LivingEvidenceData {
  ultima_actualizacion: string | null;
  radars_procesados: number;
  rango_fechas: {
    desde: string | null;
    hasta: string | null;
  };
  total_entradas: number;
  omitidas_solo_cardiologia: number;
  conteo_por_modulo: Record<string, number>;
  chequeo_pubmed: unknown;
  entradas: LivingEvidenceEntry[];
}

export interface AuditEntry {
  numero: number;
  fuenteError: string;
  afirmacionErronea: string;
  correccionVerificada: string;
  modulos: string[];
}

export type ActiveRoute =
  | { kind: 'dashboard' }
  | { kind: 'evidence' }
  | { kind: 'audit' }
  | { kind: 'module'; moduleId: string; tab?: ModuleTab };

export type ModuleTab = 'simulador' | 'estudio' | 'entrenamiento' | 'evidencia' | 'referencias';

export interface EjeConfig { id: string; titulo: string; tab: string; desc: string }

export interface ModuloConfig {
  eje: string;
  corto: string;
  motivo?: string;
  simulador?: string | null;
  publicado: boolean;
}

export interface AtlasPublico {
  id: string;
  nombre: string;
  nombreCorto: string;
  descripcion: string;
  /** A quién apunta el atlas (se muestra en el encabezado de la portada). */
  publico?: string;
  colorPrincipal: string;
  storageKey: string;
  moduloEntrenamiento: string;
  ejes: EjeConfig[];
  modulos: Record<string, ModuloConfig>;
  utiTools: {
    baseUrl: string;
    tools: Record<string, { nombre: string; path: string; descripcion: string }>;
    modulos: Record<string, string[]>;
  };
}
