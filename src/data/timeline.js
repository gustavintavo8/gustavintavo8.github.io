// Textos de NowSection.jsx y TrayectoriaSection.jsx (web actual). Los metadatos que iban unidos
// con « · » se escriben con comas; «Enfocado en» se omite porque repite «Sobre mí».

export const now = [
  {
    label: 'Trabajando en',
    text: 'Kirey España, como desarrollador backend .NET en el proyecto Sportian: la identidad digital de los fans (OAuth 2.0 / OpenID Connect, CIAM) sobre Azure. En octubre de 2026, nombrado integrador de la plataforma de identidad.',
  },
  {
    label: 'Aprendiendo',
    text: 'Arquitecturas de agentes con LangGraph. TypeScript avanzado. Optimización de consultas PostgreSQL.',
  },
  {
    label: 'Cursando',
    text: '4º de Ingeniería Informática en TI, Universidad de Oviedo (fin previsto: junio de 2027). Trabajando el TFG.',
  },
  { label: 'Idiomas', text: 'Español (nativo) e inglés (B2)' },
  { label: 'Ubicación', text: 'Mieres, Asturias, España' },
]

// `year` es el texto visible de la fecha (o del inicio, si hay `until`); `datetime`, su valor
// legible por máquina para <time>.
export const timeline = [
  {
    year: 'Jul. 2026',
    until: 'actualidad',
    datetime: '2026-07',
    title: 'Kirey España',
    subtitle: 'Software Developer .NET, proyecto Sportian, en remoto',
    desc: 'Identidad digital de los fans: OAuth 2.0 / OpenID Connect, CIAM, Azure API Management y AKS. Microservicio .NET con 450+ tests unitarios y migración just-in-time de usuarios. En octubre de 2026, nombrado integrador de la plataforma de identidad.',
  },
  {
    year: '2026',
    datetime: '2026',
    title: 'LegalDev',
    subtitle: 'Proyecto personal, en producción',
    desc: 'API RAG de normativa legal para developers. Python, FastAPI, ChromaDB, LangChain. CI con 290+ tests y 93% de cobertura.',
  },
  {
    year: '2026',
    datetime: '2026',
    title: 'PachagasApp',
    subtitle: 'Proyecto personal, en producción',
    desc: 'Plataforma full-stack para organizar partidos de fútbol. Unos 30 jugadores. Next.js, Supabase, Vercel AI SDK.',
  },
  {
    year: '2025',
    datetime: '2025',
    title: 'Matrícula de Honor',
    subtitle: 'Universidad de Oviedo',
    desc: 'Inteligencia de Negocio & IA. Máxima calificación.',
  },
  {
    year: '2020',
    datetime: '2020',
    title: 'Inicio del Grado',
    subtitle: 'Ingeniería Informática en TI, EPI Gijón',
    desc: 'Universidad de Oviedo. Especialización en backend, sistemas y desarrollo de software.',
  },
]
