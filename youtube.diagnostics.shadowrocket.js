// On-device YouTube diagnostics. No network requests, headers or payload collection.
// This script intercepts only http://example.com/yt-sr-diagnostics.
(() => {
  if (!/^http:\/\/example\.com\/yt-sr-diagnostics\/?(?:\?.*)?$/.test($request.url)) {
    $done({});
    return;
  }
  let history = [];
  let storageStatus = '可读取';
  try {
    const value = JSON.parse($persistentStore.read('YT_SR_DIAG_V1') || '[]');
    if (Array.isArray(value)) history = value;
  } catch (error) {
    storageStatus = '读取失败：' + String(error).slice(0, 150);
  }
  // Render only allowlisted fields, even if another script modifies this storage key.
  const fields = ['version','time','endpoint','stage','bytes','changed','seenItems','removedItems','error'];
  const safeHistory = history.slice(-24).map(record => {
    const safe = {};
    if (!record || typeof record !== 'object') return safe;
    for (const field of fields) {
      const value = record[field];
      if (typeof value === 'string') safe[field] = value.slice(0, 200);
      else if (typeof value === 'number' || typeof value === 'boolean') safe[field] = value;
    }
    return safe;
  });
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const rows = safeHistory.slice().reverse().map(record => '<pre>' + escape(JSON.stringify(record, null, 2)) + '</pre>').join('');
  const body = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>YouTube 本机诊断 r4</title>' +
    '<style>body{font:17px system-ui;max-width:800px;margin:24px auto;padding:0 16px;color:#162333;background:#f3f5f7}h1{font-size:26px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:16px;border-radius:12px;font-size:14px}.hint{line-height:1.6}</style>' +
    '<h1>YouTube 本机诊断 r4</h1><p class="hint">本页已由小火箭在设备上拦截生成。不会上传记录。请刷新 YouTube 首页后，重新加载本页。</p>' +
    '<p>存储状态：' + escape(storageStatus) + '</p><p>记录数：' + safeHistory.length + '</p>' +
    (rows || '<p class="hint">暂无响应脚本记录。先打开 YouTube App 刷新首页；仍无记录时，检查响应脚本是否被触发、配置是否生效及存储是否可用。</p>') +
    '<p class="hint">invoked：已触发；processed：已处理；no-body：没有响应体；error：处理异常。时间为 UTC。seenItems/removedItems 是已识别卡片数/删除数。</p></html>';
  $done({response:{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"},body}});
})();
