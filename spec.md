# LuxMeet   Plataforma de Contenido Exclusivo

Una aplicación web premium para creadores de contenido que permite compartir material exclusivo con suscriptores mediante pagos.

## Funcionalidades Principales

### Gestión de Usuarios
- Registro y autenticación exclusivamente mediante nickname (sin Principal ID)
- Pantalla de login minimalista que solicita únicamente el nickname (cualquier combinación de letras y números)
- Acceso directo sin pasos adicionales ni datos extra requeridos
- Creación y edición de perfiles personalizados
- Subida de fotos de perfil y banners
- Configuración de precios para contenido exclusivo
- Sistema de nicknames únicos para identificación de usuarios
- Búsqueda de contactos por nickname con soporte para cualquier combinación alfanumérica
- Experiencia visual premium con animaciones fluidas en login y gestión de contactos

### Sistema de Contactos
- Tab "Contactos" completamente funcional que muestra únicamente contactos realmente guardados
- Capacidad de agregar contactos usando únicamente nickname (letras, números o combinaciones) sin solicitar Principal ID
- Almacenamiento correcto y validado de contactos agregados en la base de datos
- Verificación de que los contactos aparezcan en la pestaña "Contactos" solo si fueron guardados exitosamente
- Inicio de chats directamente desde la lista de contactos
- Inicio de videollamadas directamente desde la lista de contactos usando el nickname del contacto como identificador único de sala
- Actualización inmediata del tab "Contactos" cuando se agrega un nuevo contacto

### Sistema de Mensajería
- Chat completamente funcional entre múltiples usuarios agregados como contactos
- Envío y recepción de mensajes en tiempo real con cualquier contacto agregado por nickname
- Entrega garantizada de mensajes donde el mensaje enviado por un usuario se muestra inmediatamente en la vista de chat del destinatario
- Almacenamiento correcto de mensajes para ambos usuarios (remitente y destinatario) en el backend
- Actualización inmediata de la interfaz de chat para ambos usuarios cuando se envía un mensaje
- Historial completo de conversaciones almacenado y mostrado correctamente en la vista detallada del chat
- Lista de conversaciones activas con múltiples contactos
- Integración con videollamadas desde chats individuales usando el nickname del contacto como identificador único
- Inicio correcto de conversaciones después de agregar contactos
- Visualización en tiempo real de conversaciones en la vista detallada del chat
- Sincronización bidireccional de mensajes entre usuarios para garantizar que ambos vean la conversación completa

### Contenido Exclusivo
- Subida de fotos y videos de alta calidad
- Organización de contenido por categorías
- Vista previa gratuita y contenido premium de pago
- Sistema de likes y comentarios en publicaciones

### Videollamadas en Vivo
- Videollamadas HD/HQ usando WebRTC con conexiones peer-to-peer estables y confiables
- Soporte para hasta 6 usuarios simultáneos con conexiones robustas entre todos los participantes
- Activación automática y garantizada de la cámara del usuario al unirse a una sala
- Visualización inmediata y confiable del stream local del usuario
- Renderizado estable de streams remotos de todos los participantes conectados
- Conexiones peer-to-peer resistentes a redes lentas o inestables
- Prevención de desconexiones automáticas después de unos segundos
- Mantenimiento de conexiones estables durante toda la duración de la llamada
- Calidad de video adaptativa según conexión
- Controles de audio y video durante las llamadas
- Botón de alternancia de cámara visible que permite cambiar entre cámara delantera y trasera durante la videollamada
- Compatibilidad con navegadores iOS para el cambio de cámara manteniendo calidad HD/HQ
- Programación de sesiones en vivo
- Manejo correcto de permisos de cámara y micrófono con retroalimentación visual
- Detección automática y conexión entre múltiples usuarios que ingresan el mismo identificador de sala
- Señalización WebRTC robusta y mejorada para establecer y mantener conexiones estables
- Gestión optimizada de peers para mostrar videos de todos los usuarios conectados simultáneamente
- Lógica de reconexión automática en caso de interrupciones temporales de red
- Transmisión bidireccional confiable de streams de video entre todos los participantes
- Funcionalidad reparada para unirse a salas de videollamada con conexiones duraderas
- Manejo mejorado de errores y retroalimentación visual durante el proceso de conexión
- Experiencia de usuario optimizada con indicadores precisos de estado de conexión
- Inicio de videollamadas directamente desde chats individuales y desde lista de contactos usando el nickname del contacto como identificador único de sala
- Proceso intuitivo de un solo toque para iniciar videollamadas desde contactos o chats sin requerir ID de sala separado

### Sistema de Pagos
- Procesamiento de pagos para acceder a contenido exclusivo
- Suscripciones mensuales a perfiles de creadores
- Pagos por videollamadas privadas
- Historial de transacciones para usuarios

### Información del Sistema
- Sección informativa simplificada que explica brevemente el diferencial de la señalización descentralizada en canisters ICP para WebRTC
- Comparación visual entre señalización tradicional versus LuxMeet descentralizado
- Destacar beneficios clave: resiliencia, privacidad y soberanía digital
- Mensaje claro y fácil de entender sin información técnica innecesaria
- Información accesible desde ajustes o menú de usuario
- Todo el contenido en español

### Interfaz de Usuario
- Diseño inspirado en WhatsApp con fondo negro/oscuro y tipografía clara
- Navegación inferior con 6 tabs: Novedades (feed de contenido), Llamadas (videollamadas), Explorar (descubrimiento de creadores), Chats (mensajes privados), Contactos (lista de contactos guardados), Ajustes (configuración y perfil)
- Tab dedicado de "Contactos" completamente funcional que muestra únicamente los contactos realmente guardados por el usuario
- Capacidad de iniciar chats y videollamadas directamente desde el tab de Contactos con un solo toque
- Actualización inmediata del tab "Contactos" cuando se agrega un nuevo contacto, proporcionando retroalimentación visual clara
- Estructura de listas similar a WhatsApp para chats, estados y contenido
- Cabeceras minimalistas con iconografía simple
- Marca LuxMeet con nuevo logo que incorpora elementos visuales del símbolo infinito con gradiente vibrante (azul a naranja/rosa) sobre fondo oscuro con marco metálico circular
- Integración del símbolo infinito con gradiente como elemento visual de marca en splash screen, fondos de pantalla y elementos de acento
- Animaciones suaves y transiciones fluidas
- Navegación intuitiva y completamente responsive
- Búsqueda integrada con barra de búsqueda estilo WhatsApp
- Notificaciones en tiempo real con diseño minimalista
- Botón "Unirse" responsivo en videollamadas con retroalimentación visual
- Manejo de errores con mensajes informativos en español
- Contenido de la aplicación completamente en español
- Diseño único y personalizado que evita apariencia genérica
- Tab de Chats completamente funcional con lista de conversaciones
- Interfaz de chat individual con historial de mensajes y visualización en tiempo real
- Búsqueda de contactos integrada en el tab de Chats
- Botón para iniciar videollamada desde chat individual con un solo toque usando el nickname como identificador
- Actualización inmediata de la interfaz de chat para ambos usuarios cuando se envía o recibe un mensaje

## Datos Almacenados en Backend
- Perfiles de usuarios con autenticación exclusivamente por nickname (sin Principal ID)
- Nicknames únicos de usuarios para identificación (soporte para cualquier combinación alfanumérica)
- Lista completa de contactos guardados por usuario con almacenamiento correcto y validado
- Estado de confirmación de contactos agregados con verificación de guardado exitoso
- Mensajes de chat y historial completo de conversaciones con múltiples contactos en tiempo real
- Almacenamiento bidireccional de mensajes para garantizar que tanto el remitente como el destinatario tengan acceso completo al historial
- Estado de inicialización de chats para evitar estados indefinidos
- Mapeo de nicknames a identificadores únicos de sala para videollamadas
- Contenido multimedia (fotos y videos)
- Historial de pagos y suscripciones
- Configuraciones de precios por creador
- Estadísticas de visualizaciones y ganancias
- Estado de salas de videollamada y participantes activos usando nicknames como identificadores
- Información de señalización WebRTC mejorada para coordinación de conexiones estables
- Registro de usuarios conectados por sala para emparejamiento automático
- Datos de señalización ICE optimizados para establecimiento de conexiones peer-to-peer duraderas
- Configuraciones de reconexión y mantenimiento de sesiones de videollamada

## Operaciones Backend
- Autenticación exclusivamente mediante nickname (sin Principal ID)
- Gestión de nicknames únicos con soporte para cualquier combinación alfanumérica
- Búsqueda de contactos por nickname únicamente
- Almacenamiento correcto, validado y recuperación de contactos guardados por usuario
- Confirmación y validación robusta de contactos agregados con verificación de guardado exitoso
- Verificación de que los contactos se reflejen correctamente en la interfaz después del guardado
- Almacenamiento y recuperación de mensajes de chat en tiempo real con múltiples contactos
- Almacenamiento bidireccional de mensajes donde cada mensaje se guarda para ambos usuarios (remitente y destinatario)
- Recuperación correcta del historial completo de mensajes para ambos participantes de una conversación
- Notificación en tiempo real a los destinatarios cuando reciben nuevos mensajes
- Inicialización correcta de conversaciones después de agregar contactos
- Gestión completa de listas de contactos por usuario con validación de datos
- Creación automática de identificadores únicos de sala basados en nicknames para videollamadas
- Procesamiento de pagos y suscripciones
- Almacenamiento y entrega de contenido multimedia
- Gestión de permisos de acceso a contenido premium
- Envío de notificaciones
- Generación de reportes de ganancias para creadores
- Coordinación robusta y mejorada de señalización WebRTC entre múltiples participantes usando nicknames como identificadores
- Gestión optimizada de salas de videollamada y lista de participantes conectados
- Facilitación mejorada del intercambio de ofertas y respuestas ICE entre peers
- Detección automática de usuarios en la misma sala para emparejamiento confiable
- Mantenimiento de conexiones estables y duraderas entre hasta 6 usuarios simultáneos
- Coordinación de señalización reparada para establecer conexiones bidireccionales robustas
- Gestión de intercambio de streams de video entre múltiples usuarios con conexiones persistentes
- Implementación de lógica de reconexión automática para mantener sesiones activas
- Monitoreo y reparación de conexiones peer-to-peer inestables o interrumpidas
- Provisión del ID público del canister para visualización en la interfaz de usuario
