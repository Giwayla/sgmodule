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

20261130-r2 修复版
补齐 youtubei-att.googleapis.com 的匹配、解密和 UDP 规则，启用 HTTP/2 解密。
请求和响应脚本兼容 body/bodyBytes、ArrayBuffer、TypedArray 和字节数组。
逐个首页卡片检查其已解析子消息中的广告标记，保留无标记卡片及未知数据。
日志前缀 [YT-SR r2]：invoked 表示已触发；changed=1 表示已改写；ERROR 表示执行异常。
日志不打印请求参数、请求头、响应内容、Cookie 或令牌，也不会上传诊断信息。
有 invoked 而首页 changed=0：需要该广告卡片的去敏响应样本来进一步适配。
完全无 invoked：请检查配置选用、证书、HTTPS 解密和脚本下载状态。
上游另有 player/ad_break 新接口报告；其响应结构尚未确认，本版未盲目拦截该接口。
本次未回退到旧配置；你的原始附件仍保留在本地。

20261130-r3 增强功能
画中画、后台播放沿用上游实现；字幕翻译默认 zh-Hans，开启可翻译字幕轨。
恢复较早上游 MPLYt 歌词页的翻译流程：向 Google Translate 发送歌词文本，原文与译文并列。
支持当前 schema 内的定时歌词和单段静态歌词；翻译超时、失败或逐行不对齐时保留原歌词。
单页超过 3500 字符时保留原文，避免过大请求影响页面加载。并非为所有歌曲补充缺失歌词。
这些增强仍需对应 App/账号/接口支持；广告过滤和增强功能都尚未在实际 iPhone 验证。

r4 本机诊断页
更新完整配置并使用配置后，在 Safari 打开 http://example.com/yt-sr-diagnostics
页面由小火箭请求脚本直接返回，不需要 HTTPS 解密；不会请求或上传任何诊断数据到网站。
仅保留本机最近 24 条触发/处理/异常记录，包含时间、接口名、字节数及卡片数量。
不保存请求头、Cookie、令牌、请求参数、视频 ID 或响应内容。刷新 YouTube 首页后重新加载此页。
invoked：已触发；processed：已处理；no-body：未取得响应体；error：处理出错。
seenItems/removedItems 显示本次已识别卡片和删除卡片数量，不代表所有广告结构都已识别。
若无记录，不等于一定未触发，也可能是持久存储不可用；若出现 error 请提供诊断页截图。
