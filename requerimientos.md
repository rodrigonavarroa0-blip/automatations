# Requerimientos del Sistema de Automatización

Para implementar este flujo de trabajo de manera robusta, escalable y segura, se definen los siguientes requerimientos divididos por capas:

---

## 1. Requerimientos de Software y Plataforma

### A. Orquestador de Flujos
* **n8n (Self-hosted o Cloud):**
  * Versión reciente con soporte para nodos Webhook, HTTP Request, Code (JavaScript/Python) y ejecutor de comandos CLI.
  * Configuración de variables de entorno seguras para gestión de tokens y credenciales.

### B. Modelo de Lenguaje (LLM)
* **API de Google Gemini:**
  * Acceso a modelos con ventana de contexto extendida (ej. Gemini 1.5 Pro / Flash).
  * API Key configurada en variables de entorno seguras.
  * Cuota de tokens y límites de consumo configurados en Google AI Studio / Google Cloud Console.

### C. Control de Versiones
* **Git:**
  * Repositorio Git local y remoto (GitHub, GitLab o Gitea).
  * Tokens de acceso personal (PAT) o claves SSH configuradas con permisos de lectura y escritura restringidos a ramas secundarias.

### D. Entorno de Ejecución Aislado (Sandbox)
* **Docker / Docker Compose:**
  * Contenedores efímeros para la compilación, instalación de dependencias y ejecución de pruebas.
  * Volúmenes montados con permisos estrictos de lectura/escritura únicamente en el directorio de trabajo asignado.

---

## 2. Requerimientos de Hardware y Configuración Local

* **Pantalla Dedicada / Workspace Separado:**
  * Terminal o Dashboard en segundo monitor mostrando el estado de n8n, logs de ejecución de Git y salidas de pruebas en tiempo real.
* **Recursos de Máquina:**
  * Mínimo: 4 núcleos CPU y 16 GB de RAM (para soportar Docker, n8n y herramientas de análisis local sin saturación).
* **Conectividad:**
  * Conexión a internet estable con acceso a las APIs de Gemini y repositorios remotos.

---

## 3. Requerimientos de Prompting y Formato de Datos

* **Respuestas Estructuradas:**
  * Todos los prompts enviados a Gemini deben exigir salidas en formato JSON validable con esquemas definidos (`JSON Schema`).
* **Inyección de Contexto Dinámico:**
  * Mecanismo para incluir únicamente los archivos relevantes del proyecto en el prompt, evitando saturación innecesaria de tokens.
