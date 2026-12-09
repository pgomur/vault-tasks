import type { Messages } from './en'

export const trashEs: Messages['trash'] = {
  title: 'Tarea eliminada',
  deleted: 'Eliminada',
  deletedOn: (date: string): string => `Eliminada el ${date}`,
  erasedOn: (date: string): string => `Se borrará el ${date}`,
  restore: 'Restaurar',
  purge: 'Borrar',
  purgeTitle: '¿Borrar para siempre esta tarea?',
  purgeBody: (key: string): string =>
    `${key}, sus subtareas y sus archivos se borrarán para siempre. No se puede deshacer.`,
  empty: 'Vaciar',
  emptyTitle: '¿Vaciar las tareas eliminadas?',
  emptyBody: (total: number): string =>
    `${total} ${total === 1 ? 'tarea eliminada' : 'tareas eliminadas'}, con sus subtareas y archivos, se borrarán para siempre. No se puede deshacer.`,
  autoPurge: 'Se borran solas a los 30 días',
  left: (days: number): string => {
    if (days === 0) {
      return 'Se borra hoy'
    }
    return days === 1 ? 'Se borra mañana' : `Se borra en ${days} días`
  },
  leftShort: (days: number): string => {
    if (days === 0) {
      return 'Hoy'
    }
    return days === 1 ? '1 día' : `${days} días`
  },
  cancel: 'Cancelar',
}

export const projectsEs: Messages['projects'] = {
  title: 'Proyectos',
  active: 'Activos',
  archived: 'Archivados',
  empty: 'Aún no hay proyectos. Crea uno para agrupar tus tareas.',
  counts: (pending: number, done: number): string =>
    `${pending} ${pending === 1 ? 'pendiente' : 'pendientes'} · ${done} ${done === 1 ? 'hecha' : 'hechas'}`,
  actionsFor: (name: string): string => `Acciones de ${name}`,
  dragHandle: (name: string): string => `Mover ${name}`,
  edit: 'Editar',
  moveUp: 'Subir',
  moveDown: 'Bajar',
  archive: 'Archivar',
  unarchive: 'Desarchivar',
  remove: 'Eliminar',
  editTitle: 'Editar proyecto',
  save: 'Guardar',
  removeTitle: (name: string): string => `¿Eliminar «${name}»?`,
  removeBody: (total: number): string =>
    total === 0
      ? 'El proyecto no tiene tareas. No se puede deshacer.'
      : `El proyecto tiene ${total} ${total === 1 ? 'tarea' : 'tareas'}. ¿Qué quieres hacer con ${total === 1 ? 'ella' : 'ellas'}?`,
  keepTasks: (total: number): string => (total === 1 ? 'Mantenerla sin proyecto' : 'Mantenerlas sin proyecto'),
  trashTasks: (total: number): string => (total === 1 ? 'Enviarla a Eliminadas' : 'Enviarlas a Eliminadas'),
  trashHint: (total: number): string =>
    total === 1
      ? 'Podrás restaurarla desde Todas durante 30 días.'
      : 'Podrás restaurarlas desde Todas durante 30 días.',
  unassignNote: (total: number): string =>
    total === 1
      ? 'En los dos casos la tarea deja de pertenecer a este proyecto: si la restauras desde Eliminadas, volverá sin proyecto.'
      : 'En los dos casos las tareas dejan de pertenecer a este proyecto: si restauras alguna desde Eliminadas, volverá sin proyecto.',
  confirmRemove: 'Eliminar proyecto',
  archivedHint: 'Los archivados no aparecen en el menú ni en los filtros. Sus tareas siguen donde están.',
}

export const selectionEs: Messages['selection'] = {
  select: (title: string): string => `Seleccionar ${title}`,
  selectGroup: (group: string): string => `Seleccionar todas en ${group}`,
  count: (total: number): string => `${total} ${total === 1 ? 'seleccionada' : 'seleccionadas'}`,
  bar: 'Acciones para las tareas seleccionadas',
  status: 'Estado',
  type: 'Tipo',
  priority: 'Prioridad',
  project: 'Proyecto',
  date: 'Fecha',
  clearDate: 'Quitar fecha',
  trash: 'Eliminar',
  restore: 'Restaurar',
  erase: 'Borrar',
  eraseTitle: (total: number): string => `¿Borrar para siempre ${total} ${total === 1 ? 'tarea' : 'tareas'}?`,
  eraseBody: 'Se borrarán con sus subtareas y archivos. No se puede deshacer.',
  close: 'Quitar selección',
  start: 'Seleccionar',
  stop: 'Cancelar',
  subtaskProject: 'Las subtareas mantienen el proyecto de su tarea madre.',
}

export const storageEs: Messages['storage'] = {
  title: 'Datos de este navegador',
  hint: 'Todo se guarda solo en este navegador.',
  storageUsed: 'Espacio usado',
  storageOf: (used: string, quota: string): string => `${used} de ${quota}`,
  storageUnknown: 'No disponible en este navegador',
  quotaNote:
    'Incluye la propia app, guardada para funcionar sin conexión, y tus datos. El total lo indica el navegador y puede no ser real: Chrome muestra siempre lo usado más 10 GB.',
}

export const appEs: Messages['app'] = {
  updateReady: 'Hay una versión nueva de Vault Task lista.',
  update: 'Actualizar',
  later: 'Más tarde',
  errorTitle: 'Algo ha fallado',
  errorBody:
    'La app no ha podido cargar esta pantalla. Tus datos siguen en este navegador. Recarga para intentarlo de nuevo; si sigue fallando, puede que el navegador esté bloqueando el almacenamiento local (por ejemplo, en modo privado estricto o sin espacio libre).',
  reload: 'Recargar',
}
