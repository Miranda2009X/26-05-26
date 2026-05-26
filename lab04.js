// lab04.js
const https = require('https');
const fs = require('fs'); // módulo nativo para o desafio bônus

const visitados = new Set();
const todosLinks = new Set();
const LIMITE_PAGINAS = 5;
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

function normalizarLinks(links, urlBase) {
  const urlsAbsolutas = new Set();
  links.forEach(link => {
    try {
      const urlNormalizada = new URL(link, urlBase);
      if (urlNormalizada.protocol === 'http:' || urlNormalizada.protocol === 'https:') {
        urlsAbsolutas.add(urlNormalizada.href);
      }
    } catch (e) {}
  });
  return Array.from(urlsAbsolutas);
}

async function crawl(url, profundidade = 0) {
  if (visitados.size >= LIMITE_PAGINAS) return;
  if (visitados.has(url)) return;

  visitados.add(url);
  console.log(`[${visitados.size}/${LIMITE_PAGINAS}] Visitando: ${url}`);

  try {
    // TODO: buscar HTML, extrair links, normalizar
    const html = await buscarHTML(url);
    const linksBrutos = extrairLinks(html);
    const linksNormalizados = normalizarLinks(linksBrutos, URL_BASE);

    // Separar links internos para continuar o crawler na profundidade desejada
    const linksInternos = linksNormalizados.filter(link => {
      try {
        return new URL(link).hostname === new URL(URL_BASE).hostname;
      } catch {
        return false;
      }
    });

    // TODO: acumular todos os links em todosLinks
    linksNormalizados.forEach(link => todosLinks.add(link));

    // TODO: se profundidade < 1, chamar crawl para cada link interno
    if (profundidade < 1) {
      for (const linkInterno of linksInternos) {
        if (visitados.size >= LIMITE_PAGINAS) break;
        await crawl(linkInterno, profundidade + 1);
      }
    }
  } catch (err) {
    console.error(`Falha ao rastrear a URL: ${url} - ${err.message}`);
  }
}

// Inicialização do Crawler
crawl(URL_BASE).then(() => {
  console.log(`\nTotal de links únicos: ${todosLinks.size}`);
  console.log(`Páginas visitadas: ${visitados.size}`);

  // --- DESAFIO EXTRA (BÓNUS) ---
  // Salvar todos os links coletados num ficheiro links.json
  const dadosParaSalvar = JSON.stringify(Array.from(todosLinks), null, 2);
  
  fs.writeFile('links.json', dadosParaSalvar, 'utf8', (err) => {
    if (err) {
      console.error('Erro ao salvar o arquivo links.json:', err.message);
    } else {
      console.log('✅ Desafio Bônus concluído: Links salvos com sucesso em "links.json"!');
    }
  });
});
