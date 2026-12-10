import type { VaultErrorCode } from '@/features/backup/vtsk/errors'
import type { vaultEn } from './en-vault'

function plural(value: number, one: string, other: string): string {
  return `${value} ${value === 1 ? one : other}`
}

interface Totals {
  tasks: number
  projects: number
  attachments: number
}

const summary = (totals: Totals): string =>
  [
    plural(totals.tasks, 'tarea', 'tareas'),
    plural(totals.projects, 'proyecto', 'proyectos'),
    plural(totals.attachments, 'archivo', 'archivos'),
  ].join(' · ')

const errors: Record<VaultErrorCode, string> = {
  'not-vtsk': 'Este archivo no es una copia de Vault Task.',
  unsupported: 'Esta copia se hizo con una versión más nueva de Vault Task.',
  'wrong-secret': 'Esa contraseña o clave de recuperación no abre esta copia.',
  corrupt: 'El archivo está dañado o se ha modificado.',
  'too-large': 'La copia es demasiado grande para abrirla aquí.',
}

export const vaultEs: typeof vaultEn = {
  summary,
  errors,
  steps: {
    key: 'Preparando la clave…',
    encrypt: 'Cifrando…',
    verify: 'Verificando la copia…',
    decrypt: 'Descifrando…',
    save: 'Guardando…',
    apply: 'Importando…',
  },
  password: 'Contraseña',
  confirm: 'Repite la contraseña',
  show: 'Mostrar contraseña',
  hide: 'Ocultar contraseña',
  suggest: 'Sugerir una frase',
  copy: 'Copiar',
  copied: 'Copiado',
  strength: ['Muy débil', 'Débil', 'Aceptable', 'Fuerte', 'Muy fuerte'],
  strengthLabel: (label: string): string => `Fortaleza: ${label}`,
  tooShort: 'Usa al menos 8 caracteres',
  tooWeak: 'Demasiado fácil de adivinar. Añade más palabras o usa la sugerencia.',
  mismatch: 'Las contraseñas no coinciden',
  continue: 'Continuar',
  close: 'Cerrar',
  retry: 'Reintentar',
  back: 'Atrás',
  exportTitle: 'Exportar copia',
  exportBody: 'La contraseña cifra la copia y no se guarda en ningún sitio. Usa una que recuerdes.',
  exportAction: 'Exportar',
  includedTitle: 'Se incluye en la copia',
  rowTasks: 'Tareas',
  tasksValue: (tasks: number, subtasks: number): string =>
    subtasks === 0 ? `${tasks}` : `${tasks} · ${plural(subtasks, 'subtarea', 'subtareas')}`,
  rowTrash: 'En la papelera',
  rowProjects: 'Proyectos',
  projectsValue: (projects: number, archived: number): string =>
    archived === 0 ? `${projects}` : `${projects} · ${plural(archived, 'archivado', 'archivados')}`,
  rowFiles: 'Archivos adjuntos',
  filesValue: (files: number, size: string): string => (files === 0 ? '0' : `${files} · ${size}`),
  rowSize: 'Tamaño aproximado',
  measuring: 'Calculando…',
  includedNote: 'La copia siempre es completa. No incluye los ajustes de la app (tema, idioma, vistas e inicio).',
  recoveryTitle: 'Guarda tu clave de recuperación',
  recoveryBody:
    'Si olvidas la contraseña, esta clave abre todas las copias que hagas a partir de ahora. Guárdala fuera del ordenador, en un lugar seguro. Solo se muestra esta vez.',
  recoveryDownload: 'Descargar .txt',
  recoverySaved: 'He guardado mi clave de recuperación',
  recoveryFile: (code: string, date: string): string =>
    `Clave de recuperación de Vault Task\n\n${code}\n\nCreada el ${date}. Abre tus copias .vtsk si olvidas su contraseña.\nGuárdala en privado y fuera del ordenador.\n`,
  exportDoneTitle: 'Copia guardada',
  exportDoneBody: (name: string): string => `${name} se ha verificado y guardado.`,
  exportFailed: 'No se pudo exportar',
  importTitle: 'Importar copia',
  importBody: 'Elige un archivo .vtsk creado con Vault Task.',
  chooseFile: 'Elegir archivo',
  backupFrom: (date: string): string => `Copia del ${date}`,
  useRecovery: 'Usar clave de recuperación',
  usePassword: 'Usar contraseña',
  recoveryKey: 'Clave de recuperación',
  noRecoverySlot: 'Esta copia no tiene clave de recuperación.',
  unlock: 'Desbloquear',
  contains: (totals: Totals): string => `La copia contiene ${summary(totals)}.`,
  merge: 'Combinar con mis datos',
  mergeHint: (added: number, updated: number): string =>
    `${plural(added, 'tarea nueva', 'tareas nuevas')} y ${plural(updated, 'cambio', 'cambios')}. No pierdes nada tuyo: gana la edición más reciente de cada campo.`,
  replace: 'Reemplazar mis datos',
  replaceHint: (totals: Totals): string => `Tus datos actuales (${summary(totals)}) se sustituyen por los de la copia.`,
  changes: {
    tasksAdded: 'Tareas nuevas',
    tasksUpdated: 'Tareas que cambian',
    tasksRemoved: 'Tareas que se eliminan',
    projectsAdded: 'Proyectos nuevos',
    projectsUpdated: 'Proyectos que cambian',
    projectsRemoved: 'Proyectos que se eliminan',
    filesAdded: 'Archivos nuevos',
    filesRemoved: 'Archivos que se eliminan',
  },
  noChanges: 'No cambia nada: tus datos ya tienen todo lo de esta copia.',
  more: (count: number): string => `y ${count} más`,
  fieldNames: {
    projectId: 'proyecto',
    type: 'tipo',
    title: 'título',
    notes: 'notas',
    status: 'estado',
    completedAt: 'completada',
    dueDate: 'fecha',
    priority: 'prioridad',
    tags: 'etiquetas',
    order: 'posición',
    parentId: 'tarea madre',
    trashedAt: 'papelera',
    name: 'nombre',
    color: 'color',
    archivedAt: 'archivado',
  },
  undoNote: 'Podrás deshacer la importación desde Copias de seguridad.',
  importAction: 'Importar',
  importDoneTitle: 'Copia importada',
  importDoneBody: 'Tus datos están al día.',
  importFailed: 'No se pudo importar',
  keyCardTitle: 'Clave de recuperación',
  keyOutdated:
    'Tu clave actual es de un formato de copia anterior y solo abre las copias hechas con ella. Se creará una nueva con tu próxima copia.',
  keyNone: 'Se crea con tu primera copia.',
  keyCreated: (date: string): string => `Creada el ${date}.`,
  keyRenew: 'Crear otra clave',
  keyRenewBody:
    'Solo se muestra una vez y no se guarda en este navegador. Si la pierdes o alguien la ha visto, crea otra.',
  renewTitle: '¿Crear una nueva clave de recuperación?',
  renewBody:
    'La nueva clave solo abrirá las copias que hagas a partir de ahora. Las anteriores se seguirán abriendo con su contraseña o con la clave antigua, así que guárdala mientras tengas esas copias. Conviene exportar una copia nueva después.',
  renewCreate: 'Crear clave',
  renewShowTitle: 'Guarda tu nueva clave de recuperación',
  renewSave: 'Guardar clave',
  renewDoneTitle: 'Nueva clave guardada',
  renewDoneBody:
    'Las copias que exportes a partir de ahora la incluirán. Exporta una ahora para que tus datos actuales se abran con ella.',
  renewFailed: 'No se pudo crear la clave. Inténtalo de nuevo.',
  exportNow: 'Exportar ahora',
  security: {
    title: 'Cómo se protegen tus copias',
    hint: 'Todo el cifrado ocurre en este navegador. Nada sale de tu equipo.',
    cipher: 'Cifrado',
    cipherBody:
      'AES-256-GCM con una clave aleatoria distinta para cada copia. Cualquier cambio en el fichero se detecta.',
    password: 'Contraseña',
    passwordBody:
      'Argon2id con 256 MiB de memoria y unos dos segundos por intento, para frenar a quien intente adivinarla. No se guarda en ningún sitio.',
    recovery: 'Clave de recuperación',
    recoveryBody:
      'Híbrida P-384 + ML-KEM-1024, preparada para ordenadores cuánticos. En este navegador solo se guarda su parte pública.',
    privacy: 'Privacidad',
    privacyBody: 'Sin la contraseña no se puede saber la fecha, de quién es ni el tamaño exacto de su contenido.',
    check: 'Verificación',
    checkBody: 'Cada copia se abre y se comprueba nada más crearla. Si falla, se descarta.',
    note: 'Si pierdes la contraseña y la clave de recuperación, la copia no se puede abrir de ninguna forma.',
  },
  erase: {
    title: 'Borrar todos los datos',
    hint: 'Borra de este navegador todas las tareas, proyectos, archivos y ajustes. No se puede deshacer.',
    action: 'Borrar todo',
    confirmTitle: '¿Borrar todos los datos?',
    confirmBody: (contents: string): string =>
      `Este navegador perderá ${contents} y todos los ajustes. No se puede deshacer. Si quieres conservarlos, exporta una copia antes.`,
    word: 'BORRAR',
    typeToConfirm: (word: string): string => `Escribe ${word} para confirmar`,
    erasing: 'Borrando…',
  },
  undoTitle: 'Última importación',
  undoBody: (date: string, until: string): string =>
    `Importada ${date}. Puedes volver a tus datos tal como estaban antes hasta el ${until}.`,
  undoConfirmTitle: '¿Deshacer la importación?',
  undoConfirmBody: (changes: number): string =>
    `Has hecho ${plural(changes, 'cambio', 'cambios')} después de importar. Al deshacer también se ${changes === 1 ? 'perderá' : 'perderán'}.`,
  undo: 'Deshacer importación',
  discard: 'Descartar',
  undoDone: 'Importación deshecha',
}
