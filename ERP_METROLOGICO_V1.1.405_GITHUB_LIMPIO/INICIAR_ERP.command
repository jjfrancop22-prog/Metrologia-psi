#!/bin/zsh
cd "$(dirname "$0")" || exit 1
printf '\n=== ERP METROLÓGICO V1.1.276 · INICIO LOCAL ===\n'
if [ ! -d node_modules ]; then
  echo 'Instalando dependencias por primera vez...'
  npm install || { echo 'Falló npm install'; read '?Presione Enter para cerrar...'; exit 1; }
fi
if ! node scripts/restore-firebase-env.mjs; then
  echo ''
  echo 'No se encontró automáticamente la configuración Firebase.'
  echo 'Puede arrastrar aquí el archivo .env de una versión que funcione y pulsar Enter.'
  echo 'La ruta se usará solo para copiarlo a esta versión (no se sube a GitHub).'
  read '?Ruta del archivo .env (Enter para cancelar): ' ENV_PATH
  ENV_PATH=${ENV_PATH#\"}; ENV_PATH=${ENV_PATH%\"}
  ENV_PATH=${ENV_PATH#\\}; ENV_PATH=${ENV_PATH//\\ / }
  if [ -n "$ENV_PATH" ] && [ -f "$ENV_PATH" ]; then
    cp "$ENV_PATH" .env && chmod 600 .env
    node scripts/restore-firebase-env.mjs
  else
    echo 'No se seleccionó un archivo válido.'
    read '?Presione Enter para cerrar...'
    exit 1
  fi
fi
if ! node scripts/check-firebase-env.mjs; then
  echo 'Revise que el .env sea de PSI y esté completo.'
  read '?Presione Enter para cerrar...'
  exit 1
fi
printf '\nIniciando servidor local en http://localhost:5173/ ...\n'
npm run dev -- --port 5173 --strictPort
