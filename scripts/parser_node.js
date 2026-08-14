/**
 * ==============================================================================
 * PARSER REGEX Y VALIDADOR DE SEGURIDAD PARA NODO CODE (n8n)
 * Modo: "Run Once for All Items"
 * ==============================================================================
 * Este script procesa la respuesta devuelta por la API de Google Gemini,
 * extrae los bloques de archivos delimitados por:
 *   --- INICIO ARCHIVO: [ruta] ---
 *   [contenido completo]
 *   --- FIN ARCHIVO ---
 * y aplica filtros de ciberseguridad estrictos (Anti Path Traversal,
 * comandos destructivos y detección de placeholders).
 */

const items = $input.all();
const outputItems = [];

// Lista negra de patrones de comandos destructivos y peligrosos
const DANGEROUS_PATTERNS = [
  /rm\s+-rf/i,
  /mkfs/i,
  /dd\s+if=/i,
  /drop\s+database/i,
  /drop\s+table/i,
  /chmod\s+777/i,
  /chown\s+-R/i,
  /curl\s+[^|\n]+\|\s*(ba)?sh/i,
  /wget\s+[^|\n]+\|\s*(ba)?sh/i,
  /\/dev\/sd[a-z]/i,
  /docker\.sock/i
];

// Lista de directorios y archivos sensibles protegidos
const PROTECTED_PATHS = [
  /^\/?etc\//i,
  /^\/?root\//i,
  /^\/?home\//i,
  /^\/?var\/run\//i,
  /\.ssh\//i,
  /\.git\/hooks\//i,
  /\.env(\.production|\.local)?$/i,
  /docker-compose\.ya?ml$/i,
  /Dockerfile/i
];

// Patrones de código truncado o placeholders no permitidos (Cero Placeholders)
const PLACEHOLDER_PATTERNS = [
  /\/\/\s*(TODO|FIXME|rest of the code|resto del c[oó]digo)/i,
  /\/\*\s*.*\b(placeholder|insert code here|el resto permanece igual)\b.*\*\//i,
  /\.{3}\s*(c[oó]digo existente|existing code)\s*\.{3}/i,
  /pass\s*#\s*TODO/i
];

for (const item of items) {
  let rawText = '';

  // 1. Extraer el texto de la respuesta de Gemini en distintos formatos posibles
  if (item.json.candidates && item.json.candidates[0]?.content?.parts?.[0]?.text) {
    rawText = item.json.candidates[0].content.parts[0].text;
  } else if (item.json.text) {
    rawText = item.json.text;
  } else if (typeof item.json === 'string') {
    rawText = item.json;
  } else if (item.json.response) {
    rawText = item.json.response;
  } else {
    rawText = JSON.stringify(item.json);
  }

  // 2. Extraer Comando de Pruebas personalizado si fue especificado por Gemini
  let testCommand = 'npm test'; // Comando por defecto
  const testCmdRegex = /---\s*COMANDO PRUEBAS\s*---\r?\n([\s\S]*?)\r?\n---\s*FIN COMANDO\s*---/i;
  const testCmdMatch = rawText.match(testCmdRegex);
  if (testCmdMatch && testCmdMatch[1].trim()) {
    testCommand = testCmdMatch[1].trim();
  } else if (rawText.includes('pytest') || rawText.includes('.py')) {
    testCommand = 'pytest -v';
  }

  // 3. Extraer Explicación o Resumen del Plan
  let explanation = 'Generación de código completada.';
  const planRegex = /---\s*EXPLICACION\s*---\r?\n([\s\S]*?)\r?\n---\s*FIN EXPLICACION\s*---/i;
  const planMatch = rawText.match(planRegex);
  if (planMatch && planMatch[1].trim()) {
    explanation = planMatch[1].trim();
  }

  // 4. Regex principal para extraer todos los archivos
  const fileBlockRegex = /---\s*INICIO ARCHIVO:\s*([^\r\n]+?)\s*---\r?\n([\s\S]*?)\r?\n---\s*FIN ARCHIVO\s*---/g;
  
  const extractedFiles = [];
  const securityViolations = [];
  let match;

  while ((match = fileBlockRegex.exec(rawText)) !== null) {
    let filePath = match[1].trim();
    let fileContent = match[2];

    // Sanitización y normalización de ruta
    filePath = filePath.replace(/^[\.\/]+/, ''); // Eliminar './' o '/' inicial
    filePath = filePath.replace(/\\/g, '/'); // Unificar separadores Unix

    // A. Validar Path Traversal
    if (filePath.includes('..') || filePath.startsWith('/') || filePath.includes('~')) {
      securityViolations.push(`[Path Traversal Detectado] Intento de acceso a ruta no permitida: "${filePath}"`);
      continue;
    }

    // B. Validar Rutas Protegidas del Sistema
    const isProtected = PROTECTED_PATHS.some(regex => regex.test(filePath));
    if (isProtected) {
      securityViolations.push(`[Ruta Protegida] Modificación denegada para archivo del sistema: "${filePath}"`);
      continue;
    }

    // C. Validar Comandos Destructivos dentro del contenido
    for (const dangerPattern of DANGEROUS_PATTERNS) {
      if (dangerPattern.test(fileContent)) {
        securityViolations.push(`[Comando Destructivo] Se detectó patrón peligroso en "${filePath}": ${dangerPattern.toString()}`);
      }
    }

    // D. Validar Cero Placeholders
    for (const placeholder of PLACEHOLDER_PATTERNS) {
      if (placeholder.test(fileContent)) {
        securityViolations.push(`[Código Incompleto / Placeholder] Se detectó omisión en "${filePath}": ${placeholder.toString()}`);
      }
    }

    extractedFiles.push({
      filePath: filePath,
      content: fileContent,
      sizeBytes: Buffer.byteLength(fileContent, 'utf8'),
      action: 'WRITE_FILE'
    });
  }

  // Validar también el comando de test contra comandos destructivos
  for (const dangerPattern of DANGEROUS_PATTERNS) {
    if (dangerPattern.test(testCommand)) {
      securityViolations.push(`[Comando de Test Peligroso]: ${testCommand}`);
      testCommand = 'exit 1';
    }
  }

  const isValid = securityViolations.length === 0 && extractedFiles.length > 0;

  outputItems.push({
    json: {
      success: isValid,
      filesCount: extractedFiles.length,
      files: extractedFiles,
      testCommand: testCommand,
      explanation: explanation,
      securityViolations: securityViolations,
      rawLength: rawText.length,
      timestamp: new Date().toISOString()
    }
  });
}

return outputItems;
