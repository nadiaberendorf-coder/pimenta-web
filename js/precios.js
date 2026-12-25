/*
  Arma la tabla de precios con los números de js/datos.js (acá no se cambia ningún precio).
  La usan dos: la web (js/main.js) y la publicación (herramientas/escribir-precios.js),
  que deja los precios escritos en index.html para que los lean los buscadores.
*/
window.PIMENTA_PRECIOS = function (d) {
  var tarifas = d.tarifas || [];
  var plata = function (n) { return "$" + Math.round(n).toLocaleString("es-AR"); };
  // la fila con mejor precio por hora se destaca sola
  var mejor = tarifas.reduce(function (m, t, i) {
    return (m < 0 || t.web / t.horas < tarifas[m].web / tarifas[m].horas) ? i : m;
  }, -1);
  // Seña como fracción (de "70%" sale 0.7). Si está escrita en pesos, no se calcula.
  var senaPct = /^\s*(\d+(?:[.,]\d+)?)\s*%\s*$/.exec(d.sena || "");
  var senaFrac = senaPct ? parseFloat(senaPct[1].replace(",", ".")) / 100 : 0;
  // "Desde $X la hora" en la portada: el precio web del paquete más chico (1 hora)
  var desde = tarifas.reduce(function (m, t) { return (!m || t.horas < m.horas) ? t : m; }, null);

  return {
    filas: tarifas.map(function (t, i) {
      var ahorro = t.lista - t.web;
      var sena = senaFrac > 0 && senaFrac < 1 ? Math.round(t.web * senaFrac) : 0;
      return '<tr' + (i === mejor ? ' class="fila-top"' : '') + '>' +
        '<td class="t-horas">' + t.horas + '<small>' + (t.horas === 1 ? 'hora' : 'horas') + '</small></td>' +
        '<td>' + (ahorro > 0 ? '<span class="t-lista">Lista ' + plata(t.lista) + '</span>' : '') +
          '<span class="t-web">' + plata(t.web) + '</span>' +
          (ahorro > 0 ? '<span class="t-ahorro">Ahorrás ' + plata(ahorro) + '</span>' : '') +
          (t.horas > 1 ? '<span class="t-hora-eq">Te sale ' + plata(t.web / t.horas) + ' la hora</span>' : '') +
          (i === mejor ? '<span class="t-mejor">Mejor precio por hora</span>' : '') +
          (sena ? '<span class="t-sena"><span>Seña ' + d.sena.replace(/\s+/g, "") + ': ' + plata(sena) + '</span> <span>Saldo el día: ' + plata(t.web - sena) + '</span></span>' : '') +
          '<a href="#reservar" class="t-reservar" data-calendly data-horas="' + t.horas + '">Reservar ' + t.horas + ' h<span class="fl fl-ne">→</span></a>' + '</td>' +
      '</tr>';
    }),
    desde: desde ? plata(desde.web) + (desde.horas > 1 ? " las " + desde.horas + " horas" : " la hora") : "",
    plata: plata
  };
};
