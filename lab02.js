// lab02.js
const https = require('https');
const URL_ALVO = 'https://toscrape.com';
const DOMINIO_BASE = '://toscrape.com';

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

function classificarLinks(links, dominio) {
  // TODO: separar links em internos e externos
  const internos = [];
  const externos = [];

  links.forEach(link => {
    // Verifica se começa com '/' (relativo) ou se contém o domínio base
    if (link.startsWith('/') || link.includes(dominio)) {
      internos.push(link);
    } else {
      externos.push(link);
    }
  });

  return { internos, externos };
}

// Execução integrando as etapas anteriores
buscarHTML(URL_ALVO)
  .then(html => {
    const links = extrairLinks(html);
    const resultado = classificarLinks(links, DOMINIO_BASE);

    console.log(`=== Links Internos: ${resultado.internos.length} ===`);
    resultado.internos.forEach(link => console.log(link));

    console.log(`\n=== Links Externos: ${resultado.externos.length} ===`);
    resultado.externos.forEach(link => console.log(link));
  })
  .catch(err => console.error('Erro:', err.message));
