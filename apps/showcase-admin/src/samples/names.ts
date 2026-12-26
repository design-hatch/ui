// 示例里凑数用的人名：姓加一个数字，拼音拿来写邮箱

const SURNAMES = [
  ["何", "he"],
  ["郭", "guo"],
  ["马", "ma"],
  ["罗", "luo"],
  ["梁", "liang"],
  ["宋", "song"],
  ["唐", "tang"],
  ["许", "xu"],
  ["韩", "han"],
  ["冯", "feng"],
  ["邓", "deng"],
  ["曹", "cao"],
] as const;
const NUMBERS = [
  ["一", "yi"],
  ["二", "er"],
  ["三", "san"],
  ["四", "si"],
  ["五", "wu"],
  ["六", "liu"],
  ["七", "qi"],
  ["八", "ba"],
  ["九", "jiu"],
  ["十", "shi"],
] as const;

/** 第几个人，从 0 开始，每次一样。名字用完一轮后会重复，拼音后面加上 2、3，邮箱不会重复 */
export function nameAt(index: number): { name: string; spelling: string } {
  const [surname, spelling] = SURNAMES[index % SURNAMES.length] as (typeof SURNAMES)[number];
  const [number, sound] = NUMBERS[
    Math.floor(index / SURNAMES.length) % NUMBERS.length
  ] as (typeof NUMBERS)[number];
  const round = Math.floor(index / (SURNAMES.length * NUMBERS.length));
  return {
    name: surname + number,
    spelling: spelling + sound + (round > 0 ? round + 1 : ""),
  };
}
