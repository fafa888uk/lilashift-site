// Official diagrams are linked, not mirrored or presented as footage of LilaShift.
// The device/region limitations on the publisher's page take precedence.
const apple='https://support.apple.com/zh-cn/';
const entries=[
  [[107],'guide/shortcuts/apd735880972/ios','把快捷指令添加到主屏幕'],
  [[111],'120692','用库乐队制作自定义铃声'],
  [[129],'104997','管理健康数据及其来源'],
  [[25],'guide/iphone/iph31c1ca6c7/27/ios/27','使用音频混合'],
  [[95,122],'https://developer.apple.com/help/account/reference/supported-capabilities-ios/','Apple 签名能力一览'],
  [[0,7,8,11,12,79], '127035','Apple 智能在中国大陆的适用条件'],
  [[9],'123720','iPhone 实时翻译使用条件'],
  [[9],'123185','通过 AirPods 实时翻译'],
  [[10],'121429','照片中「消除」的使用要求'],
  [[14,15,90],'102647','管理设备定位权限'],
  [[20],'108055','充电上限和优化电池充电'],
  [[21,40,41,42,43,44],'guide/iphone/iph5a0b5b9c5/ios','唤醒、解锁和锁定 iPhone'],
  [[22],'guide/iphone/iph0c397b154/27/ios/27','相机控制使用图解'],
  [[23],'guide/iphone/iphe89d61d66/27/ios/27','系统操作按钮设置'],
  [[24],'104959','车祸检测适用条件'],
  [[29],'https://support.apple.com/zh-hans/guide/watch/apd7c37bb802/27/watchos/27','Apple Watch 高血压通知的使用条件'],
  [[30],'https://support.apple.com/zh-hans/guide/ipad/ipad47ee2e98/ipados','Apple Pencil 型号兼容性'],
  [[30],'108788','排查 Apple Pencil 配对问题'],
  [[31],'105075','iPad 台前调度设置'],
  [[39],'guide/iphone/iph28f50d10d/27/ios/27','在灵动岛查看实时活动'],
  [[3,4],'102478','eSIM 激活排查'],
  [[17,18],'123879','在中国大陆使用 eSIM'],
  [[45,54,57,60,61],'102638','设置 iPhone 墙纸'],
  [[37,86,87,98,116,121],'108771','Apple 整机备份方式对比'],
  [[104,105],'118431','设备温度提示与处理'],
  [[105],'118575','iPhone 和 iPad 软件更新'],
  [[120],'guide/iphone/iphb2517689c/27/ios/27','安装和管理字体']
];
export const readingFor=route=>entries.filter(([ids])=>ids.includes(route)).map(([,path,label])=>[path.startsWith('https:')?path:apple+path,label+' ↗']);
