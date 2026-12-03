// Display name of a steel grade. For HDG the coating class belongs to the full designation
// (EN 10346): grade "DX51D+Z" with coating "Z275" is shown as "DX51D+Z275".
// Display only: item.grade keeps the price-book name, because pricing, editing and the
// KTS Excel export (separate grade and coating columns) look the grade up by that name.

// "+Z" mark of a zinc-coated grade, optionally already followed by a coating mass. The
// lookahead keeps other coating systems such as "+ZM" (ZnAlMg) or "+ZA" (Galfan) untouched
// and, by also rejecting a digit, stops \d* from backtracking into a partial mass.
const HDG_COATING_MARK = /\+Z\d*(?![A-Z0-9])/i;

// HDG coating class as offered in the calculator: "Z" + coating mass in g/m², e.g. "Z275".
const HDG_COATING_CLASS = /^Z(\d+)$/i;

function hdgCoatingMass(coating: string | null | undefined): string | null {
  return HDG_COATING_CLASS.exec(coating?.trim() ?? '')?.[1] ?? null;
}

/** True when the HDG coating class is written into the grade's display name. */
export function isCoatingInGradeName(
  type: string,
  grade: string,
  coating: string | null | undefined,
): boolean {
  return type === 'HDG' && hdgCoatingMass(coating) !== null && HDG_COATING_MARK.test(grade);
}

/**
 * Full grade name for documents and lists: HDG "+Z" grades get the chosen coating mass
 * ("DX51D+Z" + "Z275" -> "DX51D+Z275"). Every other type, and an HDG grade without a "+Z"
 * mark (e.g. "CR3-GI"), keeps its name unchanged.
 */
export function fullGradeName(
  type: string,
  grade: string,
  coating: string | null | undefined,
): string {
  if (!isCoatingInGradeName(type, grade, coating)) return grade;
  return grade.replace(HDG_COATING_MARK, `+Z${hdgCoatingMass(coating)}`);
}
