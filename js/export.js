// Turns a ".sheet" element into a PNG. No library needed: the element is placed inside an SVG,
// the browser draws that SVG on a canvas. Every picture must be a data: URL, otherwise the
// browser blocks saving when the page is opened from disk.
window.sheetToPng = async function (sheet) {
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-20000px;top:0';
  host.append(sheet);
  document.body.append(host);
  window.Trades?.fit(sheet);
  try {
    await Promise.all([...sheet.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    const w = sheet.offsetWidth, h = Math.ceil(sheet.getBoundingClientRect().height);
    // 2x normally; less only when the sheet is so tall that the browser could not draw it.
    const scale = Math.min(2, 16000 / h);
    const css = document.getElementById('page-style').textContent;
    const W = Math.round(w * scale), H = Math.round(h * scale);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${w} ${h}">` +
      `<style><![CDATA[${css}]]></style><foreignObject width="${w}" height="${h}">` +
      new XMLSerializer().serializeToString(sheet) + '</foreignObject></svg>';
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    c.getContext('2d').drawImage(img, 0, 0, W, H);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    if (!blob) throw new Error('The browser could not create the picture');
    return blob;
  } finally {
    host.remove();
  }
};
