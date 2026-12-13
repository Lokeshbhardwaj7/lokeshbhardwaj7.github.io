(function () {
  var scriptEl = document.currentScript;
  if (!scriptEl) return;

  var preset = scriptEl.getAttribute('data-preset') || 'bitriol';
  var lang = scriptEl.getAttribute('data-lang') || 'en';
  var origin = scriptEl.src ? new URL(scriptEl.src).origin : window.location.origin;
  var label = scriptEl.getAttribute('data-label') || '24/7 AI Reception';

  if (document.getElementById('lokesh-ai-embed-root')) return;

  var root = document.createElement('div');
  root.id = 'lokesh-ai-embed-root';
  root.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:system-ui,-apple-system,sans-serif;';

  var panel = document.createElement('div');
  panel.style.cssText = 'display:none;width:min(400px,calc(100vw - 24px));height:min(620px,calc(100vh - 100px));margin-bottom:12px;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,0.14);box-shadow:0 24px 60px rgba(0,0,0,0.45);background:#060709;';

  var iframe = document.createElement('iframe');
  iframe.title = 'AI Receptionist Widget';
  iframe.style.cssText = 'width:100%;height:100%;border:0;';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = label;
  btn.style.cssText = 'display:inline-flex;align-items:center;gap:8px;padding:12px 18px;border-radius:9999px;border:1px solid rgba(52,211,153,0.4);background:#0B0D11;color:#F5F3EE;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 12px 32px rgba(0,0,0,0.35);';

  var open = false;
  btn.addEventListener('click', function () {
    open = !open;
    if (open && !iframe.src) {
      iframe.src = origin + '/?demo=' + encodeURIComponent(preset) + '&lang=' + encodeURIComponent(lang) + '&embed=1';
    }
    panel.style.display = open ? 'block' : 'none';
  });

  panel.appendChild(iframe);
  root.appendChild(panel);
  root.appendChild(btn);
  document.body.appendChild(root);
})();
