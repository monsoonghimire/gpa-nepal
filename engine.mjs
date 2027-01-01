// GPA Nepal | Letter Grading Directive 2083, Annex 1.
// Separate pure calculation functions from DOM/UI so tests can run in Node.
export const bands = Object.freeze([
  [90, "A+", 4], [80, "A", 3.6], [70, "B+", 3.2],
  [60, "B", 2.8], [50, "C+", 2.4], [40, "C", 2],
  [35, "D", 1.6], [0, "NG", null]
].map(Object.freeze));

// Product limits for manually configured rows, far above standard school values.
export const maxComponentCredits=100;
export const maxComponentMarks=10000;
export function validCredits(value) {return typeof value==="number"&&Number.isFinite(value)&&value>=0.01&&value<=maxComponentCredits;}
export function validFullMarks(value){return typeof value==="number"&&Number.isFinite(value)&&value>=1&&value<=maxComponentMarks;}

function validNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function gradeFromMarks(marks, fullMarks) {
  if (!validNumber(marks) || !validFullMarks(fullMarks) ||
       marks < 0 || marks > fullMarks)
    throw new RangeError("Enter marks between zero and the full marks.");
  const [, grade, points] = bands.find(([min]) => marks * 100 >= min * fullMarks);
  return { grade, points };
}

export function calculateGPA(components) {
  if (!Array.isArray(components) || components.length === 0)
    throw new Error("Add at least one component.");
  let credits = 0, weighted = 0;
  const warnings = [];
  for (const [i, row] of components.entries()) {
    if (!validCredits(row.credits))
      throw new RangeError("Row " + (i+1) + ": credit hours must be between 0.01 and 100.");
    if (!["TH", "IN"].includes(row.type)) throw new Error("Invalid component type.");
    const band = bands.find(([, grade]) => grade === row.grade);
    if (!band) throw new Error("Row " + (i+1) + ": select a valid grade.");
    const points = band[2];
    credits += row.credits;
    if (points === null || (row.type === "IN" && points < 2)) {
      warnings.push((row.subject || "Row " + (i+1)) + " ("+row.type+"): below the minimum grade");
    } else {
      weighted += points * row.credits;
    }
  }
  // Deliberately withhold an overall numeric result when minimums are not met.
  return { gpa: warnings.length ? null : weighted / credits, credits, warnings };
}
