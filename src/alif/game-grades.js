const levels = [
  [],
  [1,2,3,4,5,6,7,8,10,11,12,14,15,18,19,22,23,24,25,26,27,28,29,32,33,37,38,39,40,41,42],
  [7,8,9,12,13,14,16,17,18,19,20,21,22,23,24,26,27,28,29,30,31,34,35,36,37,38,39,40,41,42],
  [9,13,17,21,23,24,26,27,30,31,34,35,36,38,40,41,42],
  [21,23,24,26,30,31,35,38,40,41,42]
];

let selectedGrade = 0;
export function selectGrade(grade) {
  selectedGrade = levels[grade] ? grade : 0;
}
export function forGrade(item, grade = selectedGrade) {
  return grade === 0 || (item.grade ? grade === item.grade : levels[grade].includes(item.id));
}
