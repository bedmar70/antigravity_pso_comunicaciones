import { format } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Replaces variables in the text with values from context.
 * Supported variables:
 * - {nombre_proyecto}
 * - {fase}
 * - {estado_documento}
 * - {nombre_cliente}
 * - {nombre_proveedor}
 * - {nombre_comercial}
 * - {fecha_actual}
 * - {adjuntos}
 */
export const parseTemplate = (text, context) => {
    if (!text) return '';

    const {
        selectedProject,
        selectedDocumentType,
        documentStatus,
        stakeholders,
        type // 'client', 'provider', 'commercial' - current recipient type
    } = context;

    const replacements = {
        '{{nombre_proyecto}}': selectedProject?.name || '[[Proyecto]]',
        '{{tipo_documento}}': selectedDocumentType || '[[Documento]]',
        '{{estado_documento}}': documentStatus || '[[Estado]]',
        '{{nombre_cliente}}': stakeholders?.client?.selected?.name || '[[Cliente]]',
        '{{nombre_proveedor}}': stakeholders?.provider?.selected?.name || '[[Proveedor]]',
        '{{nombre_comercial}}': stakeholders?.commercial?.selected?.name || '[[Comercial]]',
        '{{fecha_actual}}': format(new Date(), 'dd/MM/yyyy', { locale: es }),
        '{{adjuntos}}': 'https://clickup.com/adjunto-1\nhttps://clickup.com/adjunto-2',
    };

    let parsedText = text;
    Object.entries(replacements).forEach(([key, value]) => {
        // Replace all occurrences using a global regex for robustness or split/join
        // Using split/join handles multiple strings simply without regex special char issues
        parsedText = parsedText.split(key).join(value);
    });

    return parsedText;
};
