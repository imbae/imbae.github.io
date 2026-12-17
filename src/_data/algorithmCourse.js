import { readdirSync, readFileSync } from 'node:fs';
const directory = new URL('./lessons/', import.meta.url);
export default function () {
  const lessons = readdirSync(directory).filter(name => /^day-\d+\.json$/.test(name)).map(name => JSON.parse(readFileSync(new URL(name, directory), 'utf8')));
  return [{day:1,ko:{title:'숫자 하나를 찾으며, 알고리즘 이해하기',summary:'배열 · 선형 탐색 · 시간 복잡도'},en:{title:'Find a number, understand an algorithm',summary:'Arrays · Linear search · Big O'}},...lessons].sort((a,b)=>a.day-b.day);
}
