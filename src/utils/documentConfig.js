export const DOCUMENT_TYPES = {
    INSTRUCCION: 'Instrucción',
    BOCETOS: 'Bocetos',
    CLICHE: 'Cliché',
    FICHA_IMPRESION: 'Ficha Impresión',
    PRUEBA_COLOR: 'Prueba de Color'
};

export const DOCUMENT_STATUSES = {
    [DOCUMENT_TYPES.INSTRUCCION]: ['Pendiente', 'Enviar al Proveedor'],
    [DOCUMENT_TYPES.BOCETOS]: ['En gestión', 'Enviado solicitante', 'No conforme', 'Revisado OK'],
    [DOCUMENT_TYPES.CLICHE]: ['Solicitado', 'Recibido', 'No conforme', 'Revisado OK'],
    [DOCUMENT_TYPES.FICHA_IMPRESION]: ['Pendiente', 'En Progreso', 'Bloqueada', 'Completa'],
    [DOCUMENT_TYPES.PRUEBA_COLOR]: ['Solicitado', 'Enviado solicitante', 'Rechazado', 'Conforme']
};
