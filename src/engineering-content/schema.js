export const pair = (ko, en) => ({ ko, en });
export function lesson(data) {
  for (const key of ['title', 'intro', 'concept', 'mechanism', 'tradeoff', 'applications', 'diagnosis', 'question', 'answer', 'wrong', 'explanation', 'fault']) {
    if (!data[key]?.ko || !data[key]?.en) throw new Error(`${data.slug}: missing ${key}`);
  }
  if (data.steps.length < 3 || !data.code || !data.expected) throw new Error(`Incomplete lesson: ${data.slug}`);
  return data;
}
export const refs = {
  async: ['Microsoft · async/await', 'https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/'],
  channels: ['Microsoft · Channels', 'https://learn.microsoft.com/en-us/dotnet/core/extensions/channels'],
  interop: ['Microsoft · Native interop', 'https://learn.microsoft.com/en-us/dotnet/standard/native-interop/best-practices'],
  csharp: ['Microsoft · C# language reference', 'https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/'],
  video: ['FFmpeg · Send/receive API', 'https://ffmpeg.org/doxygen/trunk/group__lavc__encdec.html'],
  calendar: ['IETF · RFC 5545', 'https://www.rfc-editor.org/rfc/rfc5545'],
  vector: ['Qdrant · Vector search', 'https://qdrant.tech/documentation/overview/vector-search/'],
};
