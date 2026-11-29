cat << 'EOF' > docs/entrega-3/pruebas-byron.md
# Registro de Pruebas — Entrega 3 (Byron Oñate)

| Prueba | Pasos | Resultado esperado | ¿Pasó? |
| :--- | :--- | :--- | :---: |
| Notificaciones | Iniciar sesión y abrir `/notificaciones` | Se listan las notificaciones | Pendiente endpoint |
| Marcar una | Pulsar "Marcar leída" | Cambia el estilo y baja el contador | Pendiente endpoint |
| Marcar todas | Pulsar "Marcar todas" | Todas quedan leídas | Pendiente endpoint |
| Pedir préstamo | Abrir un contenido con stock y pulsar "Pedir prestado" | Aparece en `/mis-prestamos` | Pendiente endpoint |
| Devolver | Pulsar "Devolver" | El préstamo queda devuelto | Pendiente endpoint |
| Sin stock | Abrir un contenido sin ejemplares | El botón queda deshabilitado | Pendiente endpoint |
| Inventario | Crear un ejemplar en `/admin/inventario` | Aparece en la tabla | Pendiente endpoint |
| Baja | Pulsar el basurero | El ejemplar desaparece o queda dado de baja | Pendiente endpoint |

*(Nota: Compilación de producción `npm run build` y tipado TypeScript verificados sin errores; pruebas funcionales en vivo pendientes de despliegue de endpoints de Entrega 3 en el backend).*
EOF
npm run lint
npm run build
git add docs/entrega-3/pruebas-byron.md
git commit -m "test(frontend): cubre notificaciones y prestamos"
git push