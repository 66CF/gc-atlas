import './subject.css';

export function subjectArt(code: string) {
  const prefix = code.toUpperCase().match(/^[A-Z]+/)?.[0];
  switch (prefix) {
    case 'ENGR':
    case 'KE':
      return 'blueprint';
    case 'ME':
    case 'VM':
      return 'mechanical';
    case 'MSE':
      return 'graphene';
    case 'MATH':
    case 'STAT':
      return 'formulas';
    case 'AI':
    case 'DS':
      return 'nodes';
    case 'CS':
      return 'code';
    case 'BUS':
    case 'BUSS':
    case 'ECON':
      return 'trends';
    case 'PHYS':
    case 'MUSI':
      return 'waves';
    case 'VE':
      return 'chip';
    case 'ECE':
      return 'traces';
    case 'CHEM':
      return 'molecules';
    case 'GEOS':
    case 'SDG':
      return 'earth';
    case 'ART':
    case 'CUL':
      return 'floorplan';
    case 'HIS':
      return 'architecture';
    case 'POL':
    case 'MARX':
      return 'map';
    default:
      return 'manuscript';
  }
}

// A golden-ratio step separates consecutive IDs without changing on re-sort.
export function subjectPosition(id: number) {
  const x = (id * 37) % 101;
  const y = 8 + Math.floor(((id * 0.618034) % 1) * 85);
  return { backgroundPosition: `center, ${x}% ${y}%` };
}
