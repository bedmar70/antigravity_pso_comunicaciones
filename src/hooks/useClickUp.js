import { useState, useCallback } from 'react';
import { clickupService } from '../services/clickupService';
import { n8nService } from '../services/n8nService';

// Hardcoded IDs for Lists based on prompt description - in real app these might be in env or fetched dynamically
// The user prompt mentions specialized lists: Plantillas, Comerciales, Proveedores, Clientes.
// We might need to ask the user for these IDs or find them by name. 
// For now, we will add them as arguments or generic lookups.

export const useClickUp = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchProjects = useCallback(async (folderId) => {
        setLoading(true);
        try {
            // Call N8N Webhook to get projects
            const data = await n8nService.getProjects();
            console.log("HOOK DATA RECEIVED:", data);

            // Check if it's wrapped in { data: [...] } or just [...]
            let lists = data;
            if (data && data.data && Array.isArray(data.data)) {
                lists = data.data;
            } else if (data && data.json && Array.isArray(data.json)) {
                lists = data.json;
            }

            // Handle Single Object Response from N8N (Last Node execution mode often returns single JSON)
            if (!Array.isArray(lists) && lists && (lists.id || lists.name || (lists.json && lists.json.id))) {
                console.log("Single object detected from N8N, wrapping in array.");
                lists = [lists];
            }

            if (Array.isArray(lists)) {
                return lists.map(item => {
                    // Handle N8N wrapping if items are like { json: { id, name } }
                    const actualItem = item.json ? item.json : item;

                    // Normalize custom_fields: Convert Object { "Key": "Value" } to ClickUp-style Array [{ name: "Key", value: "Value" }]
                    let normalizedCustomFields = [];
                    const fields = actualItem.custom_fields;

                    if (Array.isArray(fields)) {
                        normalizedCustomFields = fields;
                    } else if (typeof fields === 'object' && fields !== null) {
                        normalizedCustomFields = Object.entries(fields).map(([key, value]) => ({
                            name: key,
                            value: value
                        }));
                    }

                    return {
                        id: actualItem.id,
                        name: actualItem.name,
                        status: actualItem.status, // Preserve status object/string
                        custom_fields: normalizedCustomFields // Always return array
                    };
                });
            }
            console.warn("Expected array but got:", data);
            return [];

        } catch (err) {
            console.error("Failed to fetch projects via N8N", err);
            // Fallback to empty or keep error?
            // setError(err.message); 
            // For now, let's allow fallback to empty list to prevent crash
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchProjectDetails = useCallback(async (projectId) => {
        setLoading(true);
        try {
            console.log("Fetching details via N8N for:", projectId);
            const data = await n8nService.getProjectDetails(projectId);
            console.log("Details Data from Hook:", data);

            // Robust unwrapping of N8N response
            let items = data;
            if (data && data.data) {
                items = data.data;
            } else if (data && data.json) {
                items = data.json;
            }

            // If wrapped in array
            console.log("Is Items Array?", Array.isArray(items));
            if (Array.isArray(items)) {
                console.log("Items Length:", items.length);
                // If items are wrapped in { json: ... }
                items = items.map(i => {
                    const actualItem = i.json ? i.json : i;

                    // Normalize custom_fields: Convert Object { "Key": "Value" } to ClickUp-style Array [{ name: "Key", value: "Value" }]
                    let normalizedCustomFields = [];
                    const fields = actualItem.custom_fields;

                    if (Array.isArray(fields)) {
                        normalizedCustomFields = fields;
                    } else if (typeof fields === 'object' && fields !== null) {
                        normalizedCustomFields = Object.entries(fields).map(([key, value]) => ({
                            name: key,
                            value: value
                        }));
                    }

                    return {
                        ...actualItem,
                        custom_fields: normalizedCustomFields
                    };
                });
            } else {
                // Single object rule - apply same normalization if needed (though usually array check covers it)
                const actualItem = items;
                let normalizedCustomFields = [];
                const fields = actualItem.custom_fields;
                if (Array.isArray(fields)) {
                    normalizedCustomFields = fields;
                } else if (typeof fields === 'object' && fields !== null) {
                    normalizedCustomFields = Object.entries(fields).map(([key, value]) => ({
                        name: key,
                        value: value
                    }));
                }

                items = [{
                    ...actualItem,
                    custom_fields: normalizedCustomFields
                }];
            }

            // Flatten if we got an array of arrays (common in some aggregation patterns)
            if (items.length > 0 && Array.isArray(items[0])) {
                items = items.flat();
            }

            return items;

        } catch (err) {
            console.error("Failed to fetch project details", err);
            // Return empty array on error to be safe
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchHelpers = useCallback(async (type) => {
        try {
            const data = await n8nService.getHelpers(type);
            // Unwrap standardized logic
            let items = data;
            if (data && data.json) items = data.json;
            if (Array.isArray(items)) items = items.map(i => i.json ? i.json : i);
            return items;
        } catch (e) {
            console.error(e);
            return [];
        }
    }, []);

    const fetchTemplatesN8N = useCallback(async (docType) => {
        try {
            const data = await n8nService.getTemplates(docType);
            let items = data;
            if (data && data.json) items = data.json;
            if (Array.isArray(items)) items = items.map(i => i.json ? i.json : i);
            return items;
        } catch (e) {
            console.error(e);
            return [];
        }
    }, []);

    const fetchStakeholders = useCallback(async (type) => {
        setLoading(true);
        try {
            console.log(`Fetching Stakeholders (${type}) via N8N...`);
            const n8nData = await n8nService.getHelpers(type);
            console.log(`[hooks/useClickUp.js] getHelpers(${type}) Received:`, n8nData);

            // Normalize N8N response types (Mock usually returns { json: ... })
            let items = n8nData;
            // 1. Check for wrapped { data: [...] } (Code Node fix)
            if (n8nData && n8nData.data && Array.isArray(n8nData.data)) {
                items = n8nData.data;
            }
            // 2. Check for standard n8n { json: [...] } or { json: { data: [] } }
            else if (n8nData && n8nData.json) {
                if (n8nData.json.data && Array.isArray(n8nData.json.data)) {
                    items = n8nData.json.data;
                } else {
                    items = n8nData.json;
                }
            }
            // 3. Fallback for single item execution (Webhook default)
            else if (n8nData && n8nData.data && !Array.isArray(n8nData.data)) {
                items = [n8nData.data];
            }

            // Ensure array
            if (!Array.isArray(items)) {
                items = [items];
            } else {
                // Map internal .json if needed, though our code node fix returns clean objects inside .data
                items = items.map(i => i.json ? i.json : i);
            }

            // Filter empty items
            items = items.filter(i => i && i.id);

            // Mapper to Frontend structure
            // Note: N8N Code Node provided (v1) returns id, name, email, phone, role.
            // We now map 'Emails CC' and 'Emails CCO' from custom_fields if available.
            return items.map(item => {
                const cf = item.custom_fields || {};
                // Handle both direct property access and array format from ClickUp
                const getVal = (key) => {
                    if (cf[key]) return cf[key];
                    if (Array.isArray(cf)) {
                        const found = cf.find(f => f.name === key);
                        return found ? found.value : '';
                    }
                    return '';
                };

                return {
                    id: item.id,
                    name: item.name,
                    email: item.email || '',
                    phone: item.phone || '',
                    cc: item.cc || getVal('Emails CC') || '',
                    bcc: item.bcc || getVal('Emails CCO') || '',
                    role: item.role || ''
                };
            });

        } catch (err) {
            console.error(err);
            setError(err.message);
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchTemplates = useCallback(async (listId) => {
        // Fetch email templates
        // if (!listId) return []; // Allow mock without ID
        setLoading(true);
        try {
            // MOCK:
            // const tasks = await clickupService.getTasks(listId);
            await new Promise(r => setTimeout(r, 600));

            // Simulating ClickUp Response based on Image 3
            // Simulating ClickUp Response based on Image 3 + Tone of Voice requirements
            const tasks = [
                // Boceto - En Gestión
                {
                    id: 't1_cl', name: 'boceto_en_gestion_client', custom_fields: [
                        { name: 'Asunto Email', value: 'Proyecto {{nombre_proyecto}} - Boceto en Gestión' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_cliente}},\n\nLe informamos que estamos gestionando su boceto y pronto recibirá noticias.\n\nAtentamente,\nEquipo de Diseño.' },
                        { name: 'Email CC', value: 'design_lead@pso.com' }
                    ]
                },
                {
                    id: 't1_pr', name: 'boceto_en_gestion_provider', custom_fields: [
                        { name: 'Asunto Email', value: 'Proyecto {{nombre_proyecto}} - Solicitud de Boceto' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_proveedor}},\n\nIniciamos gestión de boceto. Por favor, revisad especificaciones.\n\nSaludos.' }
                    ]
                },
                {
                    id: 't1_co', name: 'boceto_en_gestion_commercial', custom_fields: [
                        { name: 'Asunto Email', value: '{{nombre_proyecto}} - Boceto en marcha' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_comercial}},\n\nEstamos a tope con el boceto de {{nombre_cliente}}.\n\nSeguimos!' }
                    ]
                },
                // Boceto - Enviado Solicitante
                {
                    id: 't2_cl', name: 'boceto_enviado_solicitante_client', custom_fields: [
                        { name: 'Asunto Email', value: 'Boceto Listo para Revisión - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_cliente}},\n\nAdjuntamos el boceto para su revisión formal.\n\nQuedamos a la espera de su conformidad para proceder.\n\nSaludos cordiales.' },
                        { name: 'Email CC', value: 'comercial_asignado@pso.com' }
                    ]
                },
                {
                    id: 't2_co', name: 'boceto_enviado_solicitante_commercial', custom_fields: [
                        { name: 'Asunto Email', value: 'Boceto enviado a {{nombre_cliente}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_comercial}},\n\nYa hemos enviado el boceto al cliente. Estad atentos a su feedback.\n\nUn saludo.' }
                    ]
                },
                // Boceto - No Conforme
                {
                    id: 't1_nc_cl', name: 'boceto_no_conforme_client', custom_fields: [
                        { name: 'Asunto Email', value: 'Revisión Boceto: No Conforme - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_cliente}},\n\nSegún sus comentarios, el boceto requiere cambios. Procedemos a revisarlo.\n\nSaludos.' }
                    ]
                },
                {
                    id: 't1_nc_co', name: 'boceto_no_conforme_commercial', custom_fields: [
                        { name: 'Asunto Email', value: 'Cambios en boceto - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_comercial}},\n\nEl cliente ha pedido cambios. Toca iterar.\n\nÁnimo equipo.' }
                    ]
                },

                // Cliché - No Conforme
                {
                    id: 't4_nc_cl', name: 'cliche_no_conforme_client', custom_fields: [
                        { name: 'Asunto Email', value: 'Cliché No Conforme - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_cliente}},\n\nHemos detectado incidencias en el cliché. Adjuntamos reporte de No Conformidad.\n\nQuedamos a la espera de instrucciones.\n\nAtentamente,\nCalidad PSO.' },
                        { name: 'Email CCO', value: 'calidad@pso.com' }
                    ]
                },
                {
                    id: 't4_nc_pr', name: 'cliche_no_conforme_provider', custom_fields: [
                        { name: 'Asunto Email', value: 'URGENTE: Cliché No Conforme - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_proveedor}},\n\nEl cliché recibido no cumple estándares. Ver adjunto.\n\nEsperamos reposición.\n\nSaludos.' }
                    ]
                },
                {
                    id: 't4_nc_co', name: 'cliche_no_conforme_commercial', custom_fields: [
                        { name: 'Asunto Email', value: 'Incidencia Cliché - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_comercial}},\n\nOjo, el cliché tiene problemas. Avisad al cliente urgente.\n\nSaludos.' }
                    ]
                },

                // Cliché - Validado (OK)
                {
                    id: 't4_ok_cl', name: 'cliche_revisado_ok_client', custom_fields: [
                        { name: 'Asunto Email', value: 'Cliché Aprobado - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_cliente}},\n\nEl cliché ha sido validado correctamente. Procedemos con la siguiente fase.\n\nGracias,\nEquipo PSO.' }
                    ]
                },
                {
                    id: 't4_ok_co', name: 'cliche_revisado_ok_commercial', custom_fields: [
                        { name: 'Asunto Email', value: 'Cliché OK - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_comercial}},\n\nTodo correcto con el cliché. Seguimos.\n\nUn abrazo.' }
                    ]
                },

                // INSTRUCCIÓN (Standardized)
                {
                    id: 't3_cl', name: 'instruccion_pendiente_client', custom_fields: [
                        { name: 'Asunto Email', value: 'Instrucciones Pendientes - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_cliente}},\n\nEstamos preparando la instrucción. Le avisaremos en breve.\n\nSaludos.' },
                        { name: 'Email CC', value: 'tecnico@pso.com' }
                    ]
                },
                {
                    id: 't3_pr', name: 'instruccion_pendiente_provider', custom_fields: [
                        { name: 'Asunto Email', value: 'Nueva Instrucción de Trabajo - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_proveedor}},\n\nAdjuntamos instrucción técnica para el proyecto {{nombre_proyecto}}.\n\nConfirmar recepción.\n\nGracias.' },
                        { name: 'Email CC', value: 'produccion@pso.com' }
                    ]
                },
                {
                    id: 't3_co', name: 'instruccion_pendiente_commercial', custom_fields: [
                        { name: 'Asunto Email', value: 'Instrucción Generada - {{nombre_proyecto}}' },
                        { name: 'Cuerpo Email', value: 'Estimado {{nombre_comercial}},\n\nLa instrucción técnica ya está en marcha para {{nombre_cliente}}.\n\nSeguimos.' }
                    ]
                }
            ];

            return tasks.map(task => {
                const getField = (name) => task.custom_fields.find(f => f.name === name)?.value || '';

                return {
                    id: task.id,
                    name: task.name, // Key like 'boceto_en_gestion'
                    subject: getField('Asunto Email') || task.name,
                    body: getField('Cuerpo Email') || '',
                    cc: getField('Email CC') || '',
                    bcc: getField('Email CCO') || ''
                };
            });
        } catch (err) {
            setError(err.message);
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const updateTemplate = useCallback(async (taskId, data) => {
        setLoading(true);
        try {
            await clickupService.updateTask(taskId, data);
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const updateStakeholder = useCallback(async (id, data, type) => {
        setLoading(true);
        try {
            // Transform flat data back to Custom Fields structure
            // This requires knowing the Custom Field IDs. 
            // For now, we simulate the update by logging.
            // In real app:
            // const customFields = [];
            // if (type === 'client') {
            //    customFields.push({ id: 'FIELD_ID_EMAIL', value: data.email });
            //    customFields.push({ id: 'FIELD_ID_VARIOS', value: data.cc });
            // }
            // await clickupService.updateTask(id, { custom_fields: customFields });

            console.log(`[Mock] Updating stakeholder ${id}:`, data);
            await new Promise(r => setTimeout(r, 500));
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        fetchProjects,
        fetchTemplates,
        fetchTemplatesN8N,
        fetchStakeholders,
        fetchHelpers,
        fetchProjectDetails,
        updateTemplate,
        updateStakeholder,
    };
};
