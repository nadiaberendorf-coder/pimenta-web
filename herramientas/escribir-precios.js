/*
  Escribe los precios de js/datos.js adentro de index.html: la tabla, el "desde" de la portada
  y los datos para Google. Corre solo cada vez que se publica (.github/workflows/publicar.yml).
  A mano: node herramientas/escribir-precios.js
*/
const fs = require("fs"), path = require("path"), vm = require("vm");
const raiz = path.join(__dirname, "..");
const leer = (f) => fs.readFileSync(path.join(raiz, f), "utf8");

const web = { window: {} };
vm.runInNewContext(leer("js/datos.js") + "\n" + leer("js/precios.js"), web);
const d = web.window.PIMENTA, tarifas = d.tarifas || [];
// Si un precio está mal escrito, no se publica nada y queda la web anterior
const bien = (n) => Number.isInteger(n) && n >= 1000;
if (!tarifas.length || !tarifas.every((t) => t.horas > 0 && bien(t.web) && (!t.lista || bien(t.lista)))) throw new Error("Hay un precio mal escrito en js/datos.js: va sin puntos ni signo, por ejemplo 79000");
const p = web.window.PIMENTA_PRECIOS(d);

let html = leer("index.html");
const cambiar = (busca, pone, que) => {
  if (!html.match(busca)) throw new Error("No encontré en index.html: " + que);
  html = html.replace(busca, pone);
};

cambiar(/(<tbody id="tabla-precios">)[\s\S]*?<\/tbody>/, (_, a) => a + "\n          " + p.filas.join("\n          ") + "\n        </tbody>", "la tabla de precios");
cambiar(/(<span class="hero-desde">)[^<]*(<\/span>)/g, (_, a, z) => a + p.desde + z, "el precio de la portada");
if (d.sena) cambiar(/(<span data-texto="sena">)[^<]*(<\/span>)/g, (_, a, z) => a + d.sena + z, "la seña");
cambiar(/(<script type="application\/ld\+json">\s*)([\s\S]*?)(\s*<\/script>)/, (_, a, json, z) => {
  const negocio = JSON.parse(json), valores = tarifas.map((t) => t.web);
  negocio.priceRange = p.plata(Math.min(...valores)) + " a " + p.plata(Math.max(...valores));
  negocio.makesOffer = tarifas.map((t) => ({
    "@type": "Offer",
    name: "Alquiler del estudio, " + t.horas + (t.horas === 1 ? " hora" : " horas"),
    description: "Para producciones de hasta 10 personas. Precio reservando online.",
    price: t.web,
    priceCurrency: "ARS",
    url: negocio.url + "#tarifas"
  }));
  return a + JSON.stringify(negocio, null, 2).replace(/\n/g, "\n  ") + z;
}, "los datos para Google");

if (html !== leer("index.html")) { fs.writeFileSync(path.join(raiz, "index.html"), html); console.log("Precios escritos en index.html"); }
else console.log("index.html ya tenía estos precios");
