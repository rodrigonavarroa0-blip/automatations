# Precauciones y Seguridad para Automatización Total

La ejecución autónoma de código requiere salvaguardas estrictas para proteger el sistema operativo anfitrión, el código fuente y los costos de infraestructura. A continuación se detallan las medidas obligatorias:

---

## 1. Contención de Ejecución (Sandboxing)

* **Nunca ejecutar directamente en el Host:**
  * Todo comando de construcción (`npm install`, `pip install`, `make`, etc.) debe correr dentro de un contenedor Docker aislado.
* **Usuario No-Root:**
  * Configurar el usuario dentro del contenedor como no-root (`UID` sin privilegios administrativos) para evitar escalado de privilegios.
* **Límites de Recursos:**
  * Asignar topes estrictos de memoria RAM y núcleos de CPU a los contenedores de prueba (ejemplo: `--memory=2g --cpus=2`).
* **Aislamiento de Red:**
  * Bloquear el acceso a la red local (LAN) desde el contenedor de pruebas para evitar escaneos internos o accesos indebidos.

---

## 2. Seguridad en Control de Versiones

* **Protección de Ramas Principales (Branch Protection):**
  * La rama `main` / `master` debe tener bloqueado el push directo. Ningún script automatizado debe tener privilegios para escribir directamente en ramas protegidas.
* **Uso Exclusivo de Ramas Efímeras:**
  * Toda generación debe ocurrir en ramas temporales (`feature/auto-build-...`).
* **Snapshots y Backups Previos:**
  * Crear un tag o snapshot local del repositorio antes de iniciar cualquier sesión de refactorización o generación masiva.

---

## 3. Prevención de Alucinaciones y Ataques de Supply Chain

* **Lista Blanca de Dependencias:**
  * Bloquear la instalación libre de librerías externas no declaradas previamente en el archivo de configuración del proyecto (`package.json`, `requirements.txt`).
  * Previene la instalación accidental de paquetes maliciosos generados por alucinaciones de nombres de librerías.
* **Bloqueo de Comandos Peligrosos:**
  * Aplicar filtros regex para abortar la ejecución si el plan generado contiene comandos destructivos (ej. `rm -rf`, `format`, `dd`, `drop database`).

---

## 4. Control de Bucles, Costos y Kill Switch

* **Circuit Breakers (Interruptores de Emergencia):**
  * **Límite de Iteraciones:** Máximo 3 intentos de autocorrección. Si el código no compila tras 3 intentos, el flujo se detiene y genera una alerta.
  * **Timeouts Estrictos:** Ninguna ejecución de pruebas o generación de código puede superar los 10 minutos en total.
* **Control de Costos de API:**
  * Establecer cuotas duras de presupuesto mensual en la consola de Google Cloud / Gemini API para evitar cobros inesperados ante bucles descontrolados.
* **Mecanismo de "Kill Switch":**
  * Habilitar un botón de parada de emergencia en n8n o un comando local rápido que detenga instantáneamente todos los contenedores y procesos activos.
