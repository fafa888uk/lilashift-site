export const channelGroups = Object.freeze({
  stable: 'stable', 'aurora-stable': 'stable',
  beta: 'beta', 'aurora-beta': 'beta',
  nightly: 'nightly'
});
export function channelGroup(id) {
  if (Object.hasOwn(channelGroups,id)) return channelGroups[id];
  // Unknown future channels must never silently vanish under a filter:
  // classify by name when obvious, otherwise 'unknown' (always visible).
  if (typeof id==='string' && id.includes('nightly')) return 'nightly';
  if (typeof id==='string' && id.includes('beta')) return 'beta';
  if (typeof id==='string' && id.includes('stable')) return 'stable';
  return 'unknown';
}
export function recommendedBeta(stable,beta) {
  if (!beta || beta.status !== 'released' || beta.asset?.status !== 'verified')
    return '测试版暂无已校验的公开安装包。';
  if (Number.isSafeInteger(stable?.build) && Number.isSafeInteger(beta.build)) {
    if (beta.build < stable.build) return `较早测试版本 · Build ${beta.build} 早于正式版 Build ${stable.build}。日常使用请选择正式版。`;
    if (beta.build === stable.build) return '与正式版构建号相同，但发布轨道不同；不代表包含更新功能。';
  }
  return '独立预发布，用于兼容性验证；不代表功能更新或可覆盖正式版。';
}
