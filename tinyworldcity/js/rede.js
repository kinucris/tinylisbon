// Downloads que tentam de novo: uma falha passageira da rede não pode deixar um buraco no mapa.
const espera = ms => new Promise(r => setTimeout(r, ms));
export async function pega(url, tipo = 'json', vezes = 3) {
  for (let i = 1; ; i++) try {
    const r = await fetch(url); if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { fim: r.status === 404 });
    return await r[tipo]();
  } catch (e) { if (e.fim || i >= vezes) throw e; await espera(600 * i * i); }
}
export async function pixels(url, vezes = 3) {
  const img = new Image();
  for (let i = 1; ; i++) try { img.src = url; await img.decode(); break; } catch (e) { if (i >= vezes) throw e; img.removeAttribute('src'); await espera(600 * i * i); }
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, img.width, img.height);
}
