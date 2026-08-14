# Guía Paso a Paso de Implementación: Sistema Autónomo de Desarrollo Diario v2.0
### *Con Planificación Inteligente (.MD) y Enrutamiento Dinámico de Skills*

Esta guía describe cómo desplegar, configurar y operar el sistema autónomo de desarrollo en **2 fases con aprobación táctica desde tu teléfono móvil**.

---

## 1. Arquitectura de 2 Fases con Control Táctico

```
[📱 Celular] Envías requerimiento
      │
      ▼
[🧠 FASE 1: Planificador & Selector de Skills]
      ├── 1. Clasifica la tarea y consulta 'skills_manifest.json'
      ├── 2. Selecciona de 1 a 3 Skills (Ciberseguridad, n8n, React/Vite, APIs, etc.)
      ├── 3. Genera la triada .MD:
      │       ├── 'idea_y_arquitectura.md'
      │       ├── 'precauciones.md'
      │       └── 'requerimientos.md'
      ├── 4. Guarda los 3 archivos en 'docs/tasks/[taskId]/' en la rama Git
      └── 5. Te envía un resumen ejecutivo a Telegram con el botón:
              👉 [ ✅ Aprobar Plan y Codificar ]
      │
      ▼ (Presionas el botón en Telegram)
[⚡ FASE 2: Generador de Código & Sandbox Docker]
      ├── 1. Inyecta el contexto de los 3 .MD + directrices de las Skills activadas
      ├── 2. Gemini Coder genera el código 100% completo (CERO placeholders)
      ├── 3. Parser Regex valida que no haya Path Traversal ni comandos peligrosos
      ├── 4. Docker ejecuta los tests en contenedor hermético (no-root, sin red, 2GB RAM)
      └── 5. Te notifica el resultado con botones interactivos:
              👉 [ 🚀 Aprobar & Merge PR ]  [ 🔄 Reintentar ]  [ 🛑 Kill Switch ]
```

---

## 2. Configuración de Variables de Entorno

Crea o edita tu archivo `.env` en la raíz del proyecto:

```bash
# ==============================================================================
# VARIABLES DE ENTORNO DEL AGENTE AUTÓNOMO
# ==============================================================================

# 1. Google Gemini API (https://aistudio.google.com/)
GEMINI_API_KEY=AIzaSyYourSecretKeyHere

# 2. Telegram Bot (de @BotFather)
TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrSTUvwxYZ

# 3. Tu ID numérico privado de Telegram (de @userinfobot)
TELEGRAM_ALLOWED_CHAT_ID=987654321

# 4. n8n Credentials
N8N_USER=admin
N8N_PASSWORD=SuperSecurePassword2026!
N8N_HOST=localhost
WEBHOOK_URL=http://localhost:5678/
```

---

## 3. Construcción del Sandbox y Despliegue con Docker Compose

```bash
# 1. Construir la imagen del sandbox seguro no-root (Node 20 + Python 3.11 + Jest + Pytest)
docker build -t autonomous-dev-sandbox:latest -f docker/Dockerfile.sandbox docker/

# 2. Crear carpetas persistentes del workspace
mkdir -p workspace_data

# 3. Levantar n8n en segundo plano
docker compose -f docker/docker-compose.sandbox.yml up -d
```

---

## 4. Importación del Flujo v2 en n8n

1. Ingresa a `http://localhost:5678` con tu usuario y contraseña.
2. Ve a **Workflows** -> **Import from File...**.
3. Selecciona [`n8n/workflow_autonomous_dev_v2.json`](file:///Users/rodrigonavarroalvarez/Desktop/projects/automatations/n8n/workflow_autonomous_dev_v2.json).
4. Configura tu credencial de **Telegram** con el token de tu bot.
5. Activa el workflow con el interruptor **Active**.

---

## 5. Simulación de Prueba Completa desde el Celular

Abre Telegram y escribe a tu bot:

> *"Crear un webhook en TypeScript para validar firmas HMAC de Stripe y procesar eventos de pago de forma idempotente con pruebas unitarias en Jest."*

### Lo que verás en tu móvil:

1. **Mensaje 1 (Inmediato):** 
   `🧠 Analizando requerimiento y seleccionando skills...`

2. **Mensaje 2 (Fase 1 completada en segundos):**
   ```text
   📋 Plan de Arquitectura y Skills Generado
   
   🎯 Skills Activadas: sec-api-security, n8n-workflow-patterns
   💡 Arquitectura: Módulo webhook con middleware de verificación crypto y caché en memoria para idempotencia.
   🛡️ Seguridad: Comparación en tiempo constante (crypto.timingSafeEqual) para mitigar ataques de timing.
   🧪 Pruebas: Cobertura de firmas inválidas, payloads corruptos y eventos duplicados.
   
   📂 Documentos creados en repo: docs/tasks/task-9k2a/
   - idea_y_arquitectura.md
   - precauciones.md
   - requerimientos.md
   
   [ ✅ Aprobar Plan y Codificar ]   [ 🛑 Cancelar ]
   ```

3. **Acción tuya:** Presionas `[ ✅ Aprobar Plan y Codificar ]`.

4. **Mensaje 3 (Fase 2 completada):**
   ```text
   🎉 ¡Código y Pruebas Completadas con Éxito!
   
   📌 Tarea: task-9k2a
   🌿 Rama Git: feature/auto-task-9k2a
   🧪 Resultado Sandbox: 0 errores (PASS - 8 tests superados)
   
   [ 🚀 Aprobar & Merge PR ]   [ 🔄 Reintentar ]   [ 🛑 Kill Switch ]
   ```
