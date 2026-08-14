/**
 * ==============================================================================
 * PARSER DEL PLAN Y ENRUTADOR DE SKILLS (n8n Code Node - Fase 1)
 * Modo: "Run Once for All Items"
 * ==============================================================================
 * Extrae los 3 documentos .md generados por Gemini Planner, el resumen ejecutivo
 * para Telegram y la lista de skills seleccionadas dinámicamente.
 */

const items = $input.all();
const outputItems = [];

for (const item of items) {
  let rawText = '';
  if (item.json.candidates && item.json.candidates[0]?.content?.parts?.[0]?.text) {
    rawText = item.json.candidates[0].content.parts[0].text;
  } else if (item.json.text) {
    rawText = item.json.text;
  } else {
    rawText = typeof item.json === 'string' ? item.json : JSON.stringify(item.json);
  }

  const session = item.json.session || $('Inicializar Sesión & Ramas').first().json;
  const taskId = session.taskId;

  // 1. Extraer Resumen Ejecutivo para Telegram
  let telegramSummary = 'Plan técnico generado satisfactoriamente.';
  const summaryMatch = rawText.match(/---\s*RESUMEN TELEGRAM\s*---\r?\n([\s\S]*?)\r?\n---\s*FIN RESUMEN TELEGRAM\s*---/i);
  if (summaryMatch && summaryMatch[1].trim()) {
    telegramSummary = summaryMatch[1].trim();
  }

  // 2. Extraer Skills Seleccionadas
  let selectedSkills = [];
  const skillsMatch = rawText.match(/---\s*SKILLS SELECCIONADAS\s*---\r?\n([\s\S]*?)\r?\n---\s*FIN SKILLS SELECCIONADAS\s*---/i);
  if (skillsMatch && skillsMatch[1].trim()) {
    try {
      selectedSkills = JSON.parse(skillsMatch[1].trim());
    } catch (e) {
      selectedSkills = skillsMatch[1].trim().split(',').map(s => s.trim().replace(/["'\[\]]/g, ''));
    }
  }

  // 3. Extraer los 3 Archivos .md de Planificación
  const fileBlockRegex = /---\s*INICIO ARCHIVO:\s*([^\r\n]+?)\s*---\r?\n([\s\S]*?)\r?\n---\s*FIN ARCHIVO\s*---/g;
  const markdownDocs = [];
  let match;

  while ((match = fileBlockRegex.exec(rawText)) !== null) {
    const rawFileName = match[1].trim().replace(/^[\.\/]+/, '');
    const content = match[2];
    const targetPath = `docs/tasks/${taskId}/${rawFileName}`;

    markdownDocs.push({
      fileName: rawFileName,
      targetPath: targetPath,
      content: content,
      sizeBytes: Buffer.byteLength(content, 'utf8')
    });
  }

  outputItems.push({
    json: {
      ...session,
      phase: 'PLANNING_COMPLETED',
      telegramSummary,
      selectedSkills,
      markdownDocs,
      docsCount: markdownDocs.length,
      timestamp: new Date().toISOString()
    }
  });
}

return outputItems;
