// Cifras reales, con la redacción de la web (TrayectoriaSection.jsx y projects.js).
//
// Forma de cada entrada:
//   value   número final al que cuenta la cifra (entero)
//   prefix  texto antes del número, opcional (p. ej. '~')
//   suffix  texto después del número, opcional (p. ej. '+', ' %')
//   label   qué cuenta la cifra (frase corta)
//   context dónde (proyecto o empresa)
//   spoken  lectura para lector de pantalla, opcional (si no, prefix + value + suffix)
export const stats = [
  {
    value: 450,
    suffix: '+',
    label: 'tests unitarios',
    context: 'Microservicio .NET de identidad digital, en Kirey (Sportian)',
  },
  {
    value: 290,
    suffix: '+',
    label: 'tests en la integración continua',
    context: 'LegalDev',
  },
  {
    value: 93,
    suffix: ' %',
    label: 'de cobertura',
    context: 'LegalDev',
  },
  {
    value: 22,
    label: 'documentos legales',
    context: 'El sistema RAG de LegalDev',
  },
  {
    value: 9,
    label: 'herramientas de function calling',
    context: 'Panenka, el asistente de PachagasApp',
  },
  {
    value: 30,
    prefix: '~',
    label: 'jugadores, más o menos',
    context: 'PachagasApp, en producción',
    spoken: 'unos 30',
  },
]
