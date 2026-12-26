export type Lang = "es" | "en";

export const translations = {
  es: {
    nav: {
      home: "Inicio",
      about: "Nosotros",
      products: "Productos",
      contact: "Contacto",
      cta: "Cotizar",
    },
    catalog: {
      kicker: "LA HERRAMIENTA ADECUADA, SIEMPRE",
      title: "Explorar productos",
      intro:
        "Instrumentos dentales y esenciales para su clínica, listos para su equipo.",
      searchPlaceholder: "Buscar producto o SKU...",
      allProducts: "Todos los productos",
      shown: "mostrados",
      priceNote: "ESTIMADO · MXN",
      noMatches: "No se encontraron resultados",
      tryAnother: "Intente con otro término de búsqueda.",
      disclaimer:
        "Solo estimaciones en MXN; solicite una cotización para confirmar precios.",
      dialogHeader: "INSTRUMENTO FILOX / DETALLES DEL PRODUCTO",
      estimatedPriceEach: "Precio estimado (unidad)",
      estimateNote:
        "Solo estimado. Confirme el precio final con nuestro equipo.",
      selectQuantity: "SELECCIONAR CANTIDAD",
      estimatedTotal: "Total estimado",
      placeOrder: "Realizar pedido · Solicitar cotización",
      orderNotice: "Ingrese sus datos para enviar por WhatsApp o correo.",
      namePlaceholder: "Su nombre *",
      phonePlaceholder: "Teléfono / WhatsApp *",
      cityPlaceholder: "Ciudad (ej. Chihuahua)",
      notePlaceholder: "Nota / personalización (opcional)",
      sendWhatsApp: "Enviar por WhatsApp",
      sendEmail: "Enviar por correo",
      sending: "Enviando...",
      back: "← Volver",
      emailSuccess:
        "¡Correo enviado con éxito! Nuestro equipo se pondrá en contacto pronto.",
      emailRequired: "Por favor ingrese su nombre y teléfono / WhatsApp primero.",
    },
    contact: {
      kicker: "ENVIAR UNA CONSULTA",
      title: "Escríbanos",
      intro:
        "Complete los datos y su consulta se enviará directamente a nuestro equipo.",
      nameLabel: "Su nombre",
      optional: "(opcional)",
      emailLabel: "Su correo electrónico",
      subjectLabel: "Asunto",
      subjectPlaceholder: "Consulta de producto",
      messageLabel: "Mensaje",
      messagePlaceholder: "¿Cómo podemos ayudarle?",
      sendBtn: "Enviar consulta",
      sending: "Enviando...",
      note: "Se envía directamente a nuestro equipo; no se requiere app de correo.",
      success:
        "¡Consulta enviada con éxito! Nuestro equipo responderá pronto.",
      talkTitle: "Hable con nuestro equipo",
      talkIntro:
        "Preguntas sobre productos, disponibilidad, pedidos o OEM — estamos listos para ayudarle.",
    },
    chat: {
      title: "Filox Assistant",
      subtitle: "En línea · Ayuda del catálogo dental",
      welcome:
        "¡Hola! Soy Filox Assistant, bienvenido a FILOX German Inox. Pregúnteme sobre nuestros instrumentos dentales, precios estimados en MXN o cotizaciones OEM.",
      placeholder: "Pregunte sobre productos o precios...",
      typing: "Escribiendo...",
      errorFallback:
        "Tengo problemas para conectarme en este momento. Por favor escríbanos por WhatsApp:",
    },
  },
  en: {
    nav: {
      home: "Home",
      about: "About",
      products: "Products",
      contact: "Contact",
      cta: "Get a quote",
    },
    catalog: {
      kicker: "THE RIGHT TOOL, EVERY TIME",
      title: "Explore products",
      intro:
        "Dental instruments and practice essentials, ready for your team.",
      searchPlaceholder: "Search products or SKU...",
      allProducts: "All products",
      shown: "shown",
      priceNote: "ESTIMATED · MXN",
      noMatches: "No matches found",
      tryAnother: "Try another search term.",
      disclaimer:
        "MXN estimates only; request a quote to confirm pricing.",
      dialogHeader: "FILOX INSTRUMENT / PRODUCT DETAILS",
      estimatedPriceEach: "Estimated price (each)",
      estimateNote: "Estimate only. Confirm final price with our team.",
      selectQuantity: "SELECT QUANTITY",
      estimatedTotal: "Estimated total",
      placeOrder: "Place order · Request quote",
      orderNotice: "Enter your details to send via WhatsApp or Email.",
      namePlaceholder: "Your name *",
      phonePlaceholder: "Phone / WhatsApp *",
      cityPlaceholder: "City (e.g. Chihuahua)",
      notePlaceholder: "Note / customization (optional)",
      sendWhatsApp: "Send on WhatsApp",
      sendEmail: "Send via Email",
      sending: "Sending...",
      back: "← Back",
      emailSuccess:
        "Email sent successfully! Our team will contact you shortly.",
      emailRequired: "Please enter your name and phone / WhatsApp first.",
    },
    contact: {
      kicker: "SEND AN INQUIRY",
      title: "Write to us",
      intro:
        "Fill in the details below and your inquiry will be sent directly to our team.",
      nameLabel: "Your name",
      optional: "(optional)",
      emailLabel: "Your email",
      subjectLabel: "Subject",
      subjectPlaceholder: "Product enquiry",
      messageLabel: "Message",
      messagePlaceholder: "How can we help?",
      sendBtn: "Send inquiry",
      sending: "Sending...",
      note: "Sent directly to our team; no email app required.",
      success: "Inquiry sent successfully! Our team will contact you soon.",
      talkTitle: "Talk to our team",
      talkIntro:
        "Product questions, availability, orders, or OEM enquiries — we’re ready to help.",
    },
    chat: {
      title: "Filox Assistant",
      subtitle: "Online · Dental Catalog Helper",
      welcome:
        "Hello! I'm Filox Assistant, welcome to FILOX German Inox. Ask me about our dental instruments, estimated MXN prices, or OEM quotes.",
      placeholder: "Ask about products or prices...",
      typing: "Typing...",
      errorFallback:
        "I'm having trouble connecting right now. Please message us on WhatsApp:",
    },
  },
} as const;
