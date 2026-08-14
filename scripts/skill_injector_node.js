/**
 * ==============================================================================
 * INYECTOR DINÁMICO DE SKILLS Y CONTEXTO (.MD) (n8n Code Node - Fase 2)
 * Modo: "Run Once for All Items"
 * ==============================================================================
 * Combina el requerimiento original, los 3 documentos .md generados en la Fase 1
 * y las directrices especializadas de las Skills seleccionadas para alimentar a Gemini Coder.
 */

const items = $input.all();
const outputItems = [];

// Base de directrices rápidas por Skill ID (para inyección instantánea sin latencia I/O)
const SKILL_RULES_REGISTRY = {
  'n8n-workflow-patterns': `[SKILL: n8n Workflow Patterns]
- Usa el patrón Webhook -> Validar -> Transformar -> Ejecutar -> Manejo de Errores.
- Maximiza el uso de nodos All-Items para transforms de alto rendimiento.
- Asegura que los objetos devueltos cumplan con la estructura [{ json: {...} }].`,

  'n8n-code-javascript': `[SKILL: n8n Code JavaScript & Regex]
- Usa sintaxis moderna Node.js (ESM / CommonJS seguro).
- Sanitiza todos los accesos a propiedades usando optional chaining (ej: item.json?.field).
- Valida entradas y previene excepciones no controladas.`,

  'sec-threat-modeling': `[SKILL: Threat Modeling & Defensive Security]
- Aplica el principio de mínimo privilegio en todos los módulos.
- Bloquea cualquier comando que pueda comprometer el host.
- Aísla la ejecución en contenedores efímeros no-root.`,

  'sec-api-security': `[SKILL: Secure API Design]
- Valida tipos de datos con esquemas estrictos (Zod/Joi o Pydantic).
- Nunca expongas stack traces detallados a clientes finales en producción.
- Emplea autenticación robusta mediante Bearer Tokens o JWT con verificación estricta.`,

  'frontend-react-best-practices': `[SKILL: React & TypeScript Best Practices]
- Componentes funcionales puros con hooks tipados estrictamente.
- Gestión de estado inmutable y prevención de re-renders innecesarios.
- Separación clara de componentes de presentación y hooks de lógica.`,

  'frontend-design-aesthetics': `[SKILL: Premium UI/UX & Glassmorphism]
- Emplea paletas armónicas con contrastes WCAG AA/AAA.
- Añade micro-animaciones fluidas (transitions de 200-300ms con ease-out).
- Diseños modernos con sombras suaves, bordes redondeados y glassmorphism sutil.`
};

for (const item of items) {
  const data = item.json;
  const taskId = data.taskId;
  const userPrompt = data.userPrompt;
  const selectedSkills = data.selectedSkills || [];
  const markdownDocs = data.markdownDocs || [];

  // 1. Extraer directrices de las skills seleccionadas
  let skillsContext = '';
  for (const skillId of selectedSkills) {
    if (SKILL_RULES_REGISTRY[skillId]) {
      skillsContext += `\n${SKILL_RULES_REGISTRY[skillId]}\n`;
    }
  }

  // 2. Extraer el contenido de la triada .md
  let docsContext = '';
  for (const doc of markdownDocs) {
    docsContext += `\n========================================\n`;
    docsContext += `DOCUMENTO DE PLANIFICACIÓN: ${doc.fileName}\n`;
    docsContext += `========================================\n`;
    docsContext += `${doc.content}\n`;
  }

  // 3. Ensamblar el super-prompt enriquecido para Gemini Coder
  const enrichedCoderPrompt = `
TAREA TÉCNICA A IMPLEMENTAR:
${userPrompt}

==================================================
SKILLS ESPECIALIZADAS ACTIVADAS PARA ESTA TAREA:
==================================================
${skillsContext || '[Skills Base de Desarrollo Seguro Activas]'}

==================================================
DOCUMENTOS DE ARQUITECTURA Y REQUERIMIENTOS:
==================================================
${docsContext}

==================================================
INSTRUCCIONES DE GENERACIÓN:
==================================================
Genera la solución de código fuente 100% completa y los archivos de pruebas unitarias respetando fielmente la arquitectura, las precauciones de seguridad y los requerimientos especificados arriba.
CERO PLACEHOLDERS. CERO OMISIONES.
`.trim();

  outputItems.push({
    json: {
      ...data,
      phase: 'READY_FOR_CODING',
      enrichedCoderPrompt,
      skillsCount: selectedSkills.length,
      timestamp: new Date().toISOString()
    }
  });
}

return outputItems;
