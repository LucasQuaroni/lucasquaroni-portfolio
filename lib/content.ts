export type Lang = "es" | "en";

type Link = { label: string; href: string };
type Item = { name: string; text: string; tech?: string; href?: string };

export type Content = {
  lang: Lang;
  title: string;
  description: string;
  skip: string;
  nav: { label: string; items: [id: string, label: string][]; cv: string; cvHref: string; other: Link };
  hero: { role: string; lead: string; hint: string };
  profile: { title: string; text: string };
  enerminds: { role: string; when: string; title: string; lead: string; list: string[]; stack: string };
  lumarsoft: { role: string; when: string; title: string; lead: string; cases: Item[]; stack: string; link: Link };
  epredios: { role: string; when: string; title: string; lead: string; list: string[]; stack: string };
  projects: { title: string; lead: string; items: Item[] };
  stack: { title: string; groups: [string, string][] };
  studies: { title: string; lead: string; items: { year: string; name: string; place: string }[] };
  contact: { title: string; lead: string; cv: string; made: string };
};

export const links = {
  email: "lucas.quaroni@gmail.com",
  linkedin: "https://www.linkedin.com/in/lucasquaroni",
  github: "https://github.com/LucasQuaroni",
  lumarsoft: "https://lumarsoft.com",
};

const es: Content = {
  lang: "es",
  title: "Lucas Quaroni | Ingeniero en Sistemas y Full Stack Developer",
  description:
    "Lucas Quaroni, Ingeniero y Analista en Sistemas de Rosario, Argentina. Desarrollador full stack: Java, Spring Boot, React, Next.js, IA y WhatsApp.",
  skip: "Saltar al contenido",
  nav: {
    label: "Secciones",
    items: [
      ["enerminds", "Enerminds"],
      ["lumarsoft", "LumarSoft"],
      ["epredios", "e-Predios"],
      ["stack", "Stack"],
      ["studies", "Formación"],
      ["contact", "Contacto"],
    ],
    cv: "Bajar CV",
    cvHref: "/cv/CV_LucasQuaroni_ES.pdf",
    other: { label: "English", href: "/en" },
  },
  hero: {
    role: "Ingeniero en Sistemas",
    lead: "Diseño y construyo software de punta a punta. Este recorrido es lo que hice hasta acá.",
    hint: "Scrolleá y soltá la bolita",
  },
  profile: {
    title: "Una cosa lleva a la otra.",
    text: "Soy Ingeniero y Analista en Sistemas, y desarrollador full stack, de Rosario. En Enerminds hago software empresarial con Java y Spring Boot. En LumarSoft, el estudio que cofundé, construyo productos a medida con IA y WhatsApp.",
  },
  enerminds: {
    role: "Desarrollador Full Stack",
    when: "Junio de 2023 a hoy, remoto",
    title: "Enerminds",
    lead: "Aplicaciones web empresariales sobre microservicios. La bolita hace el camino de una petición: seguridad, API, persistencia y base de datos.",
    list: [
      "Desarrollo y mantengo servicios con Java, Spring Boot y Spring Security.",
      "Diseño APIs REST y lógica de negocio con Spring Data JPA.",
      "Modelo datos y optimizo consultas en Oracle y PostgreSQL.",
      "Contenerizo servicios con Docker y los despliego en AWS.",
      "Armo las interfaces en JavaScript, HTML y CSS que consumen esos servicios.",
      "Trabajo con Scrum: planificación, estimación y revisiones de sprint.",
    ],
    stack: "Java, Spring Boot, Oracle, PostgreSQL, Docker, AWS, Grafana",
  },
  lumarsoft: {
    role: "Cofundador, CEO y líder técnico",
    when: "2024 a hoy, Rosario",
    title: "LumarSoft",
    lead: "Un estudio de tres personas con más de 50 proyectos entregados. Llevo cada uno de punta a punta: requerimientos, arquitectura, desarrollo y despliegue.",
    cases: [
      { name: "Polisend", text: "Bot de WhatsApp con IA y panel de gestión para productores de seguros. Producto propio.", href: "https://polisend.com.ar" },
      { name: "UESEVI", text: "Portal donde más de 150 empresas presentan sus aportes sindicales.", href: "https://uesevi.org.ar" },
      { name: "John Pellegrini", text: "Web de seguros con cotizador online y bot con IA." },
      { name: "Heroica", text: "Tesorería, pagos y personal de varias sucursales en una sola plataforma." },
      { name: "Fly Spirits", text: "Tienda online de pesca con mosca, con envíos a todo el país.", href: "https://flyspirits.com.ar" },
    ],
    stack: "TypeScript, Next.js, React, React Native, Node.js, Python, WhatsApp Cloud API",
    link: { label: "Ver lumarsoft.com", href: links.lumarsoft },
  },
  epredios: {
    role: "Trabajo Final de Ingeniería",
    when: "UAI, 2026",
    title: "e-Predios",
    lead: "Un asistente que atiende, reserva y cobra la seña en el mismo WhatsApp que el complejo de pádel ya usa.",
    list: [
      "Dos personas nunca reservan el mismo turno: lo impide la base de datos, con una clave única de cancha y hora.",
      "La foto de un comprobante no confirma nada por sí sola. El sistema busca la transferencia real en MercadoPago y, si queda la duda, decide una persona.",
      "El bot, el panel y la app usan una sola API y una sola agenda.",
      "633 pruebas automáticas en 81 suites, sin fallas.",
    ],
    stack: "WhatsApp Cloud API, MercadoPago, IA para leer mensajes y comprobantes",
  },
  projects: {
    title: "Por mi cuenta",
    lead: "Proyectos independientes, de la primera reunión al despliegue.",
    items: [
      { name: "Fornax", text: "Reclamos y garantías de post-venta para una fábrica de cocinas, con paneles para administración, choferes y técnicos.", tech: "PHP, MySQL, JavaScript", href: "https://github.com/LucasQuaroni/fornaxpost" },
      { name: "Panadería Villa", text: "Sitio y pedidos para una panadería de Corral de Bustos.", tech: "Next.js, TypeScript", href: "https://panaderia-villa.vercel.app" },
      { name: "Solemm Cueros", text: "Tienda online de marroquinería artesanal.", tech: "Next.js, TypeScript", href: "https://solemm.vercel.app" },
      { name: "Wilson Barbers", text: "Reserva de turnos para una barbería, con panel de administración y recordatorios por mail.", tech: "Next.js, Supabase", href: "https://github.com/LucasQuaroni/wilsonbarbers" },
    ],
  },
  stack: {
    title: "Con qué trabajo",
    groups: [
      ["Lenguajes", "TypeScript, JavaScript, Java, Python, PHP, SQL"],
      ["Backend", "Spring Boot, Spring Security, Spring Data JPA, Node.js, APIs REST, microservicios"],
      ["Frontend y mobile", "React, Next.js, Angular, React Native"],
      ["Datos", "PostgreSQL, Oracle, MySQL, MongoDB, Firebase"],
      ["IA y automatización", "Integración de LLMs, chatbots, WhatsApp Business API"],
      ["Infraestructura", "AWS, Docker, Git, Grafana"],
      ["Idiomas", "Español nativo, inglés intermedio (B1)"],
    ],
  },
  studies: {
    title: "Me recibí de ingeniero.",
    lead: "Primero técnico, después analista y ahora ingeniero. La carrera la hice mientras trabajaba en Enerminds.",
    items: [
      { year: "2026", name: "Ingeniería en Sistemas Informáticos", place: "Universidad Abierta Interamericana" },
      { year: "2025", name: "Analista en Sistemas", place: "Universidad Abierta Interamericana, título intermedio" },
      { year: "2023", name: "Técnico Superior en Desarrollo de Software", place: "Instituto Belgrano" },
      { year: "2023", name: "English Academy, nivel Advanced", place: "Coderhouse" },
    ],
  },
  contact: {
    title: "Hablemos.",
    lead: "Escribime por un proyecto, una idea o una duda técnica.",
    cv: "Bajar CV",
    made: "Hecho en Rosario con Next.js y Three.js.",
  },
};

const en: Content = {
  lang: "en",
  title: "Lucas Quaroni | Systems Engineer and Full Stack Developer",
  description:
    "Lucas Quaroni, Systems Engineer and Systems Analyst from Rosario, Argentina. Full stack developer: Java, Spring Boot, React, Next.js, AI and WhatsApp.",
  skip: "Skip to content",
  nav: {
    label: "Sections",
    items: [
      ["enerminds", "Enerminds"],
      ["lumarsoft", "LumarSoft"],
      ["epredios", "e-Predios"],
      ["stack", "Stack"],
      ["studies", "Education"],
      ["contact", "Contact"],
    ],
    cv: "Download CV",
    cvHref: "/cv/CV_LucasQuaroni_EN.pdf",
    other: { label: "Español", href: "/" },
  },
  hero: {
    role: "Systems Engineer",
    lead: "I design and build software end to end. This run is what I've made so far.",
    hint: "Scroll to release the marble",
  },
  profile: {
    title: "One thing leads to another.",
    text: "I'm a Systems Engineer, Systems Analyst and full stack developer from Rosario, Argentina. At Enerminds I build enterprise software with Java and Spring Boot. At LumarSoft, the studio I co-founded, I build custom products with AI and WhatsApp.",
  },
  enerminds: {
    role: "Full Stack Developer",
    when: "June 2023 to present, remote",
    title: "Enerminds",
    lead: "Enterprise web applications on microservices. The marble takes the path of a request: security, API, persistence and database.",
    list: [
      "Build and maintain services with Java, Spring Boot and Spring Security.",
      "Design REST APIs and business logic with Spring Data JPA.",
      "Model data and optimize queries in Oracle and PostgreSQL.",
      "Containerize services with Docker and deploy them to AWS.",
      "Build the JavaScript, HTML and CSS interfaces that consume those services.",
      "Work in Scrum: sprint planning, estimation and reviews.",
    ],
    stack: "Java, Spring Boot, Oracle, PostgreSQL, Docker, AWS, Grafana",
  },
  lumarsoft: {
    role: "Co-founder, CEO and Tech Lead",
    when: "2024 to present, Rosario",
    title: "LumarSoft",
    lead: "A three-person studio with more than 50 projects delivered. I take each one end to end: requirements, architecture, development and deployment.",
    cases: [
      { name: "Polisend", text: "AI WhatsApp bot and management panel for insurance brokers. Our own product.", href: "https://polisend.com.ar" },
      { name: "UESEVI", text: "Portal where more than 150 companies file their union contributions.", href: "https://uesevi.org.ar" },
      { name: "John Pellegrini", text: "Insurance website with an online quoting tool and an AI bot." },
      { name: "Heroica", text: "Treasury, payments and staff for several branches on one platform." },
      { name: "Fly Spirits", text: "Online fly fishing store that ships across Argentina.", href: "https://flyspirits.com.ar" },
    ],
    stack: "TypeScript, Next.js, React, React Native, Node.js, Python, WhatsApp Cloud API",
    link: { label: "Visit lumarsoft.com", href: links.lumarsoft },
  },
  epredios: {
    role: "Engineering degree final project",
    when: "UAI, 2026",
    title: "e-Predios",
    lead: "An assistant that answers, books and collects the deposit on the same WhatsApp number the padel club already uses.",
    list: [
      "Two people can never book the same slot: the database prevents it with a unique key on court and time.",
      "A photo of a receipt confirms nothing on its own. The system looks for the actual transfer in MercadoPago and, if in doubt, a person decides.",
      "The bot, the admin panel and the app share one API and one calendar.",
      "633 automated tests across 81 suites, all passing.",
    ],
    stack: "WhatsApp Cloud API, MercadoPago, AI to read messages and receipts",
  },
  projects: {
    title: "On my own",
    lead: "Independent projects, from the first meeting to deployment.",
    items: [
      { name: "Fornax", text: "After-sales claims and warranties for a stove manufacturer, with panels for admins, drivers and technicians.", tech: "PHP, MySQL, JavaScript", href: "https://github.com/LucasQuaroni/fornaxpost" },
      { name: "Panadería Villa", text: "Website and orders for a bakery in Corral de Bustos.", tech: "Next.js, TypeScript", href: "https://panaderia-villa.vercel.app" },
      { name: "Solemm Cueros", text: "Online store for handmade leather goods.", tech: "Next.js, TypeScript", href: "https://solemm.vercel.app" },
      { name: "Wilson Barbers", text: "Appointment booking for a barbershop, with an admin panel and email reminders.", tech: "Next.js, Supabase", href: "https://github.com/LucasQuaroni/wilsonbarbers" },
    ],
  },
  stack: {
    title: "What I work with",
    groups: [
      ["Languages", "TypeScript, JavaScript, Java, Python, PHP, SQL"],
      ["Backend", "Spring Boot, Spring Security, Spring Data JPA, Node.js, REST APIs, microservices"],
      ["Frontend and mobile", "React, Next.js, Angular, React Native"],
      ["Data", "PostgreSQL, Oracle, MySQL, MongoDB, Firebase"],
      ["AI and automation", "LLM integration, chatbots, WhatsApp Business API"],
      ["Infrastructure", "AWS, Docker, Git, Grafana"],
      ["Spoken languages", "Native Spanish, intermediate English (B1)"],
    ],
  },
  studies: {
    title: "I'm an engineer now.",
    lead: "First the associate degree, then systems analyst and now engineer. I completed the degree while working at Enerminds.",
    items: [
      { year: "2026", name: "B.Eng. in Computer Systems Engineering", place: "Universidad Abierta Interamericana" },
      { year: "2025", name: "Systems Analyst", place: "Universidad Abierta Interamericana, intermediate degree" },
      { year: "2023", name: "Associate Degree in Software Development", place: "Instituto Belgrano" },
      { year: "2023", name: "English Academy, Advanced level", place: "Coderhouse" },
    ],
  },
  contact: {
    title: "Let's talk.",
    lead: "Write to me about a project, an idea or a technical question.",
    cv: "Download CV",
    made: "Made in Rosario with Next.js and Three.js.",
  },
};

export const content: Record<Lang, Content> = { es, en };
