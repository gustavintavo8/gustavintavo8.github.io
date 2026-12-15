// Capacidades y herramientas, literales de la web anterior. Sin iconos.
export const stack = [
  { title: 'Lenguajes', items: ['C#', 'Python 3.11', 'TypeScript', 'Java', 'SQL', 'C++'] },
  {
    title: 'Backend & Datos',
    items: ['.NET', 'ASP.NET Core', 'FastAPI', 'PostgreSQL', 'Supabase', 'ChromaDB', 'Docker'],
  },
  {
    title: 'Identidad & Azure',
    items: ['OAuth 2.0', 'OpenID Connect', 'JWT', 'Azure API Management', 'AKS', 'Application Insights'],
  },
  { title: 'IA & LLMs', items: ['LangChain', 'RAG', 'Function calling', 'Groq', 'Vercel AI SDK'] },
  { title: 'Frontend', items: ['React 19', 'Next.js', 'Tailwind CSS', 'Framer Motion'] },
  { title: 'DevOps & Testing', items: ['Git', 'Docker', 'xUnit', 'Playwright', 'pytest', 'Linux'] },
]

// Para la cinta: las mismas herramientas sin repetir (Docker sale dos veces), en dos filas.
export const ribbonItems = [...new Set(stack.flatMap((c) => c.items))]
const half = Math.ceil(ribbonItems.length / 2)
export const ribbonRows = [ribbonItems.slice(0, half), ribbonItems.slice(half)]
