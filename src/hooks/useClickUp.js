import { useState, useCallback } from 'react';
import { clickupService } from '../services/clickupService';

// Hardcoded IDs for Lists based on prompt description - in real app these might be in env or fetched dynamically
// The user prompt mentions specialized lists: Plantillas, Comerciales, Proveedores, Clientes.
// We might need to ask the user for these IDs or find them by name. 
// For now, we will add them as arguments or generic lookups.

export const useClickUp = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchProjects = useCallback(async (folderId) => {
        if (!folderId) return [];
        setLoading(true);
        try {
            // In ClickUp: "Proyectos" folder contains Lists. Each List is a Project according to prompt.
            // "Carpeta/Folder 'Proyectos' -> Contiene una lista por cada proyecto"
            // Wait, usually Lists contain Tasks. If "Each List is a Project", then tasks inside are project items?
            // Or maybe "List 'Proyectos'" contains tasks which are projects?
            // Prompt says: "Carpeta/Folder 'Proyectos' -> Contiene una lista por cada proyecto"
            // This implies: Folder = "Proyectos", List = "Proyecto A", "Proyecto B".
            // This is an unusual structure for many projects (Folder limit is 100 lists?).
            // BUT let's follow prompt: "Carpeta/Folder 'Proyectos' -> Contiene una lista por cada proyecto"
            const lists = await clickupService.getListsInFolder(folderId);
            return lists.map(list => ({
                id: list.id,
                name: list.name,
                // Add other metadata if needed
            }));
        } catch (err) {
            setError(err.message);
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchStakeholders = useCallback(async (type) => {
        setLoading(true);
        // Map type to List ID (mock or env)
        const listMap = {
            'client': 'CLIENT_LIST_ID',
            'provider': 'PROVIDER_LIST_ID',
            'commercial': 'COMMERCIAL_LIST_ID'
        };

        try {
            // MOCK: In real app, await clickupService.getTasks(listMap[type]);
            // Simulating API response with new structure
            await new Promise(r => setTimeout(r, 600));

            let data = [];
            if (type === 'client') {
                data = [
                    {
                        id: 'c1', name: 'Agrarsystem', custom_fields: [
                            { name: 'Email Cliente Directo', value: 'prueba@agrarsystem.es' },
                            { name: 'Email Clientes Varios', value: 'prueba@agrarsystem.es, bedmar70@gmail.com' },
                            { name: 'Whatsapp Cliente', value: '666 77 78 66' }
                        ]
                    },
                    {
                        id: 'c2', name: 'Jesús Bédmar Guerrero', custom_fields: [
                            { name: 'Email Clientes Varios', value: 'jesusbedmar.es@gmail.com' },
                            { name: 'Whatsapp Cliente', value: '625 37 08 94' }
                        ]
                    }
                ];
            } else if (type === 'provider') {
                data = [
                    {
                        id: 'p1', name: 'DIFLEX', custom_fields: [
                            { name: 'Email Proveedor', value: 'a.casa-do@diflex.es' },
                            { name: 'Email Proveedores Varios', value: 'b.otro@diflex.es, c.otro@diflex.es' },
                            { name: 'Teléfono', value: '961 57 25 37' }
                        ]
                    },
                    {
                        id: 'p2', name: 'PUNTES', custom_fields: [
                            { name: 'Email Proveedores Varios', value: 'prepressd1@puntes.es, sergio.cubero@puntes.es' },
                            { name: 'Teléfono', value: '976 46 31 06' }
                        ]
                    }
                ];
            } else if (type === 'commercial') {
                data = [
                    {
                        id: 'com1', name: 'Comercial 1', custom_fields: [
                            { name: 'Email Comercial Varios', value: 'comercial1@empresa.com' },
                            { name: 'Whatsapp', value: '600 00 00 01' }
                        ]
                    }
                ];
            }

            // Parsing Logic
            return data.map(task => {
                const getField = (name) => task.custom_fields.find(f => f.name === name)?.value || '';

                let email = '';
                let cc = '';
                let bcc = '';
                let phone = '';

                if (type === 'client') {
                    email = getField('Email Cliente Directo');
                    // "Email Clientes Varios" -> CC (comma separated)
                    // If "Email Cliente Directo" is empty, maybe take first from Varios? 
                    // Requirement: "De venir varios hay que enviarlos en CC". 
                    cc = getField('Email Clientes Varios');
                    phone = getField('Whatsapp Cliente');

                    // Allow email fallback if direct is missing but varying exists? 
                    // For now strict mapping.
                    if (!email && cc) {
                        // Optional: Strategy to pick one as main? 
                        // Leaving logic simple as requested: Direct -> To, Varios -> CC.
                    }
                } else if (type === 'provider') {
                    email = getField('Email Proveedor');
                    // "Email Proveedores Varios" -> BCC (CCO)
                    bcc = getField('Email Proveedores Varios');
                    phone = getField('Teléfono');
                } else if (type === 'commercial') {
                    // "Email Comercial Varios" -> Main Email (To/CC depends on context, usually CC for commercial)
                    email = getField('Email Comercial Varios');
                    phone = getField('Whatsapp');
                }

                return {
                    id: task.id,
                    name: task.name,
                    email,
                    cc,
                    bcc,
                    phone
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
        fetchStakeholders,
        fetchTemplates,
        updateTemplate,
        updateStakeholder
    };
};
