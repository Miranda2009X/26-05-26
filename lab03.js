// lab03.js
const https = require('https');
const URL_BASE = 'https://toscrape.com';

function buscarHTML(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let html = '';
      res.on('data', chunk => html += chunk);
      res.on('end', () => resolve(html));
    }).on('error', err => reject(err));
  });
}

function extrairLinks(html) {
  const regex = /href="([^"]+)"/g;
  const matches = [...html.matchAll(regex)];
  return matches.map(m => m[1]);
}

/**
 * Recebe um array de links (mistos) e a URL base.
 * Retorna um array de URLs absolutas únicas.
 * Links que não sejam http/https devem ser ignorados (ex: mailto:, javascript:).
 */
function normalizarLinks(links, urlBase) {
  const urlsAbsolutas = new Set();

  links.forEach(link => {
    try {
      // TODO 1: usar new URL(link, urlBase) para resolver links relativos
      const urlNormalizada = new URL(link, urlBase);

      // TODO 2: filtrar apenas protocolos http e https
      if (urlNormalizada.protocol === 'http:' || urlNormalizada.protocol === 'https:') {
        // TODO 3: remover duplicatas adicionando ao Set
        urlsAbsolutas.add(urlNormalizada.href);
      }
    } catch (e) {
      // Ignora links inválidos (ex: javascript:void(0), mailto:, etc)
    }
  });

  return Array.from(urlsAbsolutas);
}

// Execução integrada
buscarHTML(URL_BASE)
  .then(html => {
    const linksBrutos = extrairLinks(html);
    const linksNormalizados = normalizarLinks(linksBrutos, URL_BASE);

    console.log(`Total de links normalizados e únicos: ${linksNormalizados.length}`);
    linksNormalizados.forEach(link => console.log(link));
  })
  .catch(err => console.error('Erro:', err.message));
