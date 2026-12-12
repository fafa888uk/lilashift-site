# 紫序 LilaShift 5.6.0 · 界面预览

以下图片来自 iOS 26.5 模拟器上的独立界面测试。点按图片可查看原图。

版本 5.6.0（56000001） · [查看测试记录](https://github.com/fafa888uk/LilaShift-3.0/actions/runs/49018877369) · [原图摘要](./evidence.json)

<table>
<tr><td width="245"><a href="./screens/home.png"><img src="./screens/home.png" width="235" alt="首页的设备摘要、常用功能和当前状态"></a></td><td><h3>首页</h3><p>先看设备和可用空间，再打开常用功能。快捷操作可以换顺序，也可以整组隐藏。</p></td></tr>
<tr><td width="245"><a href="./screens/tools.png"><img src="./screens/tools.png" width="235" alt="工具页的搜索栏、分类和收藏入口"></a></td><td><h3>工具</h3><p>输入名称或关键词，直接打开对应页面。常用的工具可以长按收藏，最近打开的也能单独查看。</p></td></tr>
<tr><td width="245"><a href="./screens/network.png"><img src="./screens/network.png" width="235" alt="网络页展示本地资料数量和网络状态"></a></td><td><h3>网络</h3><p>查看网络路径、订阅和节点。更新完成后，按结果查看失败项目并重试。</p></td></tr>
<tr><td width="245"><a href="./screens/studio.png"><img src="./screens/studio.png" width="235" alt="创作页有图片导入和素材库入口"></a></td><td><h3>创作</h3><p>从照片或“文件”导入作品，搜索、收藏或排序。裁剪和转换格式会另存副本。</p></td></tr>
<tr><td width="245"><a href="./screens/profile.png"><img src="./screens/profile.png" width="235" alt="我的页面展示紫序版本、设备详情、更新和备份入口"></a></td><td><h3>我的</h3><p>查看设备详情和更新，调整偏好。恢复前可以先核对差异，当前设置会另存一份。</p></td></tr>
</table>

## 详情与操作

- [设备详情](./screens/device.png)　区分营销型号、硬件标识和 CPU 架构，模拟器数据单独标明来源。
- [外观与偏好](./screens/settings.png)　在这里调整快捷操作、工具显示顺序和专业模式。
- [搜索工具](./screens/flow-tools-search.png)　查找 DNS 会进入网络中心。搜索结果使用和底部导航相同的页面。
- [回到订阅页](./screens/flow-returned-to-subscriptions.png)　从订阅页切换到创作再返回，随后退到系统主屏幕并重新激活应用。订阅页保持打开，没有跳回首页。
- [文件缺失](./screens/network-backup-error.png)　所选备份文件不存在时，错误显示在当前页面，便于重新选择。
- [管理本机备份](./screens/flow-preferences-actions.png)　点按日期预览差异，点按右侧箭头展开这份备份的导出和删除操作。偏好备份不包含订阅地址和凭据。
- [删除确认](./screens/flow-preferences-confirm.png)　删除前先核对备份时间。点按取消后，原来的备份仍可重新打开。
- [作品详情](./screens/artwork-detail.png)　把紫序标记导入临时素材库，再打开作品预览。测试还核对了导入前后的文件内容。
- [iPad 创作页](./screens/ipad-studio.png)　同一份界面代码在 iPad 模拟器中运行，展示原生平板窗口下的布局。

首页显示模拟器读数，未运行的设备检查保留未检测状态。网络页使用空资料库和基础兼容模式。测试使用的图片来自紫序自带资源。当前预览不提供安装包，整包、签名及真机覆盖安装仍未验证。

对应的应用提交为 `0bb65217bbec50b06b6e13ff087b38f6c45350a7`。
