# Autonomous Daily Coding Pipeline v2.0
### *Intelligent Planning (.MD) + Dynamic Skills Router + Telegram Remote Control + Docker Sandbox*

Sistema autónomo de desarrollo de software diario con arquitectura de 2 fases: genera automáticamente la triada de documentación técnica previa (`idea_y_arquitectura.md`, `precauciones.md`, `requerimientos.md`), enruta e inyecta dinámicamente skills especializadas según la tarea, ejecuta pruebas en un sandbox hermético de Docker y permite aprobar cada hito desde tu teléfono móvil vía Telegram.

---

## 📂 Estructura del Repositorio

```
.
├── docker/
│   ├── Dockerfile.sandbox               # Sandbox no-root (Node 20, Python 3.11, Jest, Pytest)
│   └── docker-compose.sandbox.yml        # Orquestación con n8n y runner (2GB RAM, 2 CPUs, no-network)
├── n8n/
│   ├── workflow_autonomous_dev.json     # Workflow v1 (1 Fase continua)
│   └── workflow_autonomous_dev_v2.json  # Workflow v2 (2 Fases: Plan .MD + Skills + Aprobación Táctica)
├── scripts/
│   ├── build_skills_manifest.js         # Utilidad para generar el catálogo de skills
│   ├── parser_node.js                   # Parser regex de código + validación de seguridad
│   ├── plan_parser_node.js              # Parser de la triada .MD y selector de skills
│   └── skill_injector_node.js           # Inyector dinámico de directrices de skills en el prompt
├── prompts/
│   ├── system_prompt_planner.md         # Prompt Fase 1: Planificación y selección de skills
│   ├── system_prompt_coder.md           # Prompt Fase 2: Generación de código + tests (cero placeholders)
│   └── system_prompt_fixer.md           # Prompt Feedback Loop: Auto-reparación tras fallos de test
├── docs/
│   └── guia_implementacion.md           # Guía paso a paso de despliegue y pruebas desde el celular
├── skills_manifest.json                 # Catálogo indexado de skills disponibles para enrutamiento
├── idea_y_arquitectura.md               # Documento base de arquitectura del sistema
├── precauciones.md                      # Políticas de ciberseguridad, contención y kill switch
└── requerimientos.md                    # Requerimientos de plataforma, hardware y formato
```

---

## 🧠 ¿Cómo Funciona la Planificación Inteligente y las Skills Dinámicas?

1. **Fase 1 (Planner & Skills Router):**
   - Cuando envías un mensaje a Telegram (ej: *"Hacer endpoint seguro con JWT"* vs *"Crear flujo n8n para webhooks"*), Gemini consulta [`skills_manifest.json`](file:///Users/rodrigonavarroalvarez/Desktop/projects/automatations/skills_manifest.json).
   - Selecciona automáticamente las 1 a 3 skills técnicas exactas (Ciberseguridad, n8n, Frontend/React, etc.).
   - Redacta la triada completa de documentos (`idea_y_arquitectura.md`, `precauciones.md`, `requerimientos.md`) y los guarda en `docs/tasks/[taskId]/` en la rama Git.
   - Te envía un resumen táctico a Telegram con el botón `[ ✅ Aprobar Plan y Codificar ]`.

2. **Fase 2 (Coder con Skills Inyectadas & Sandbox Docker):**
   - Al pulsar el botón de aprobación, el inyector inyecta las directrices de las skills y los 3 archivos `.md` en Gemini Coder.
   - Gemini escribe el código completo y las pruebas unitarias.
   - Docker ejecuta las pruebas de forma aislada (sin internet, usuario sin privilegios, límites de memoria).
   - Recibes los resultados en Telegram con botones para hacer el merge del Pull Request o reintentar.

---

## 🚀 Inicio Rápido

1. Consulta la guía detallada en [`docs/guia_implementacion.md`](file:///Users/rodrigonavarroalvarez/Desktop/projects/automatations/docs/guia_implementacion.md).
2. Construye el sandbox: `docker build -t autonomous-dev-sandbox:latest -f docker/Dockerfile.sandbox docker/`.
3. Levanta el stack: `docker compose -f docker/docker-compose.sandbox.yml up -d`.
4. Importa [`n8n/workflow_autonomous_dev_v2.json`](file:///Users/rodrigonavarroalvarez/Desktop/projects/automatations/n8n/workflow_autonomous_dev_v2.json) en n8n (`http://localhost:5678`).
5. Configura tus tokens en el archivo `.env`.
