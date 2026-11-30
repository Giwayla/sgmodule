YouTube Shadowrocket / 小火箭

导入地址（固定地址，后续更新沿用）：
https://raw.githubusercontent.com/Giwayla/sgmodule/master/YouTube.Shadowrocket.sgmodule

安装：小火箭 > 配置 > 模块 > +，粘贴上方地址下载并启用。
停用其他 YouTube 模块和重复响应脚本，保持当前配置 HTTPS 解密开启且证书受信任。
重连代理，从后台关闭 YouTube 后重新打开，下拉刷新首页。
不需要手动安装 JS：模块从本 fork 下载增强响应脚本和原版请求脚本。

更新：在小火箭中更新此远程模块，并更新/重新下载引用的脚本缓存。
如果模块内容未变化而只修改了 JS，也需要刷新脚本缓存。
回退：停用此模块，恢复之前的 YouTube 模块。

响应增强：移除 pagead 检查的 1000 字节门槛；逐卡片检查而不依赖历史字段/布局缓存；
检查所有未知字段；支持 ArrayBuffer 响应；保留普通 Shorts 和导航按钮。
原有请求脚本使用本 fork 的 Script/Youtube/youtube.request.js，保留其 Worker 播放处理。

验证：在本文件所在目录执行 node verify-youtube-shadowrocket.cjs。
已通过人工构造 protobuf 首页响应的过滤/重编码及模拟完整脚本调用。
未在真实 iPhone、Shadowrocket 引擎或实际账号首页抓包上验证。
无法保证移除全部广告；frameworkUpdates/mutations 内的新结构尚未针对真实样本适配。

源项目：https://github.com/Maasea/sgmodule
许可证：仓库根目录 LICENSE（Apache-2.0）。修改说明：NOTICE.Shadowrocket.txt。

完整配置（根据用户提供的墨鱼配置合并）：
https://raw.githubusercontent.com/Giwayla/sgmodule/master/Shadowrocket.conf
小火箭 > 配置 > +，输入该地址下载并选用。
没有内置节点和地区策略组；所有代理分流使用 PROXY，即首页当前选中的节点。
因此 OpenAI/Google Voice 也使用当前节点，不再固定美国组。
原配置其余分流、Hosts、网页变身和脚本转换保留。已移除与新请求脚本重叠的旧播放重写。
首次使用此配置需确认 HTTPS 解密证书已安装并信任。
完整配置已包含 YouTube 脚本，不要再同时启用 YouTube.Shadowrocket.sgmodule。
更新完整配置，并刷新脚本缓存，即可获取仓库中的后续更改。
