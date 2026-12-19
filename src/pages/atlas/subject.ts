import './subject.css';

export function subjectArt(code: string) {
  const prefix = code.toUpperCase().match(/^[A-Z]+/)?.[0];
  switch (prefix) {
    case 'ENGR':
    case 'ME':
    case 'VM':
    case 'MSE':
    case 'KE':
      return 'blueprint';
    case 'MATH':
    case 'STAT':
    case 'CS':
    case 'DS':
    case 'AI':
    case 'ECON':
    case 'BUS':
    case 'BUSS':
      return 'formulas';
    case 'PHYS':
    case 'ECE':
    case 'VE':
    case 'CHEM':
    case 'GEOS':
    case 'MUSI':
      return 'waves';
    default:
      return 'manuscript';
  }
}
