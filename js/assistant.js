'use strict';

(() => {
  const OWNER = 'Adityagaur7078';
  const PROFILE = 'https://github.com/' + OWNER;
  const API = 'https://api.github.com/users/' + OWNER;
  const EMAIL = 'adityagaur7078@gmail.com';
  const linkedIn = 'https://www.linkedin.com/in/aditya-gaur-b484412bb/';
  const twitter = 'https://x.com/aditya_decode';
  const leetcode = 'https://leetcode.com/u/Aditya_decode/';
  const projects = [
    {
      id: 'gati', name: 'GATI', repo: 'GATI', demo: 'https://gati-tawny-tau.vercel.app/', stack: 'React, Vite, Node.js, Express, MongoDB, JWT',
      en: 'A mobile ride-booking application with separate rider and captain authentication, location search, distance-based fares and vehicle selection. Engineering focus: protected routes and integration of the Vercel frontend with the Render API.',
      hi: 'मोबाइल राइड-बुकिंग ऐप। राइडर और कैप्टन के लिए अलग लॉगिन, लोकेशन खोज, दूरी के आधार पर किराया और वाहन चयन। इसमें सुरक्षित रूट और REST API का उपयोग किया गया है।',
      es: 'Aplicación móvil para reservar viajes, con acceso separado para pasajeros y conductores, búsqueda de ubicaciones y tarifas según la distancia.',
      fr: 'Application mobile de réservation de trajets, avec des accès distincts pour voyageurs et chauffeurs, recherche de lieux et tarifs selon la distance.',
      de: 'Mobile Fahrtenbuchung mit getrennten Anmeldungen für Fahrgäste und Fahrer, Ortssuche und entfernungsabhängigen Preisen.'
    },
    {
      id: 'bite', name: 'BiteLoop', repo: 'BiteLoop', demo: 'https://bite-loop.vercel.app/', stack: 'React, Node.js, Express, MongoDB, JWT, ImageKit',
      en: 'A vertical feed for short food videos. Viewers can like and save dishes. Food partners upload reels and manage profiles; ImageKit stores media and MongoDB connects saved dishes to the user.',
      hi: 'छोटे फूड वीडियो का प्लेटफ़ॉर्म। यूज़र पसंदीदा डिश लाइक और सेव कर सकते हैं। फूड पार्टनर रील अपलोड करते हैं। ImageKit मीडिया और MongoDB यूज़र डेटा संभालता है।',
      es: 'Plataforma de vídeos cortos de comida. Los usuarios guardan platos y los socios publican vídeos; ImageKit almacena el contenido multimedia.',
      fr: 'Plateforme de vidéos culinaires courtes. Les visiteurs enregistrent des plats et les partenaires publient des vidéos; ImageKit héberge les médias.',
      de: 'Plattform für kurze Food-Videos. Nutzer speichern Gerichte, Partner laden Videos hoch; ImageKit speichert die Medien.'
    },
    {
      id: 'mini', name: '30 JavaScript Mini Projects', repo: 'HTML-CSS-JS-Project', demo: 'https://javascript-mini-projects-seven-alpha.vercel.app/', stack: 'HTML, CSS, JavaScript, Fetch API, localStorage',
      en: 'Thirty small browser apps and games, including weather, movie search, expense tracking and typing tests. The weather app uses geocoding; the expense tracker persists entries locally.',
      hi: '30 छोटे ब्राउज़र ऐप और गेम, जैसे मौसम, फ़िल्म खोज, खर्च ट्रैकर और टाइपिंग टेस्ट। इनमें Fetch API और localStorage का इस्तेमाल है।',
      es: 'Treinta aplicaciones y juegos de navegador, incluido el tiempo, búsqueda de películas, gastos y mecanografía.',
      fr: 'Trente applications et jeux web, dont météo, recherche de films, suivi des dépenses et test de frappe.',
      de: 'Dreißig Browser-Apps und Spiele, darunter Wetter, Filmsuche, Ausgabenverwaltung und Tipp-Test.'
    }
  ];
  const extras = [
    { match: /^node[-_ ]?js[-_ ]?learning$/i, en: 'A learning repository for Node.js and Express, including file operations, middleware, REST APIs and database integration.', hi: 'Node.js और Express सीखने की रिपॉज़िटरी: फ़ाइल ऑपरेशन, मिडलवेयर, REST API और डेटाबेस।', es: 'Prácticas de Node.js y Express con archivos, middleware, API REST y bases de datos.', fr: 'Exercices Node.js et Express sur les fichiers, middlewares, API REST et bases de données.', de: 'Node.js- und Express-Übungen zu Dateien, Middleware, REST-APIs und Datenbanken.' },
    { match: /^user[-_ ]management[-_ ]api$/i, en: 'An Express and MongoDB REST API for managing user records and CRUD operations.', hi: 'यूज़र रिकॉर्ड और CRUD के लिए Express तथा MongoDB REST API।', es: 'API REST con Express y MongoDB para usuarios y operaciones CRUD.', fr: 'API REST Express et MongoDB pour la gestion des utilisateurs et le CRUD.', de: 'REST-API mit Express und MongoDB zur Benutzerverwaltung und CRUD.' },
    { match: /^short[-_ ]url$/i, en: 'A URL-shortening practice project with routing, a database and visit tracking.', hi: 'URL छोटा करने की प्रैक्टिस परियोजना, रूटिंग और विज़िट ट्रैकिंग के साथ।', es: 'Proyecto de práctica de enlaces cortos con rutas y seguimiento de visitas.', fr: 'Projet de raccourcissement d’URL avec suivi des visites.', de: 'Übungsprojekt für Kurzlinks mit Routings und Besuchsverfolgung.' },
    { match: /^(core[-_ ]java|learn[-_ ]java)$/i, en: 'A Java learning repository for language fundamentals, object-oriented programming and problem solving.', hi: 'Java की बेसिक अवधारणाओं, OOP और समस्या समाधान की प्रैक्टिस।', es: 'Prácticas de Java, programación orientada a objetos y resolución de problemas.', fr: 'Exercices Java, programmation orientée objet et résolution de problèmes.', de: 'Java-Grundlagen, objektorientierte Programmierung und Problemlösung.' },
    { match: /^modern[-_ ]food[-_ ]reels$/i, en: 'A food-reels learning project using a MERN backend and authentication.', hi: 'MERN और ऑथेंटिकेशन का उपयोग करने वाला फूड रील्स प्रोजेक्ट।', es: 'Proyecto de vídeos de comida con MERN y autenticación.', fr: 'Projet de vidéos culinaires avec MERN et authentification.', de: 'Food-Video-Projekt mit MERN und Authentifizierung.' },
    { match: /^aditya[-_ ]gaur[-_ ]portfolio$/i, en: 'This responsive portfolio uses vanilla JavaScript, GSAP, Motion, Canvas and SVG. It includes security headers and restricted live demos.', hi: 'यह पोर्टफोलियो JavaScript, GSAP, Motion, Canvas और SVG पर बना है। इसमें सुरक्षा हेडर और सीमित डेमो हैं।', es: 'Este portafolio usa JavaScript, GSAP, Motion, Canvas y SVG, con cabeceras de seguridad.', fr: 'Ce portfolio utilise JavaScript, GSAP, Motion, Canvas et SVG, avec des en-têtes de sécurité.', de: 'Dieses Portfolio nutzt JavaScript, GSAP, Motion, Canvas und SVG mit Sicherheitsheadern.' }
  ];
  const copy = {
    en: { welcome: 'Hi! I can tell you about Aditya’s work, skills, education and public GitHub projects. What would you like to know?', suggest: ['Who is Aditya?', 'Featured projects', 'GitHub followers', 'Other repositories', 'Hire or contact'], thinking: 'Checking the public information…', no: 'I can help with Aditya’s public professional profile and projects. Try a project name, skills, education, GitHub or contact.', private: 'I can share public professional information only. I cannot provide private details, credentials or information about other people.', about: 'Aditya Gaur is a full-stack developer and BCA student at the University of Mysore (online, expected January 2029), based in Kotdwar, India. He builds web apps and is open to remote internships and developer roles.', skills: 'Languages: JavaScript, TypeScript, Java, HTML and CSS. Frontend: React, Vite, Next.js (learning), Tailwind CSS. Backend: Node.js, Express, REST, JWT and bcrypt. Data: MongoDB, Mongoose, ImageKit. He is also learning PostgreSQL, system design and open-source workflows.', edu: 'Aditya is pursuing a BCA online from the University of Mysore, expected January 2029. Outside projects, he practices Java problem solving and open-source development.', hire: 'Aditya is open to remote full-stack internships and developer roles. You can use Write a message in the contact section to prepare an email, or visit his LinkedIn profile.', featured: 'Featured projects: GATI (ride booking), BiteLoop (short food videos), and 30 JavaScript Mini Projects (browser apps). Ask about any of them by name.', social: 'I cannot reliably verify live LinkedIn or X follower counts without authorized platform access. Check the official profiles for their current numbers.', gh: (f, n) => 'GitHub currently reports ' + f + ' followers and ' + n + ' public repositories for Aditya.', more: 'Public repositories listed on GitHub (12 recently updated; see the full profile for more):', unavailable: 'Live GitHub information is unavailable right now. You can find the current public information on his official profile.', repo: (name, lang, stars, fork) => name + ' — primary language: ' + (lang || 'not listed') + '; ' + stars + ' GitHub stars' + (fork ? '; forked repository' : '') + '.', repoMissing: 'I only have public repository metadata for this project. Please open the source for details.', resume: 'His public resume is available in the Resume section of the portfolio.', prompt: 'Ask about his work…', contact: 'Message Aditya', empty: 'No matching public repository was found. Try the exact name or open GitHub.', source: 'Source: public portfolio', live: 'Source: GitHub public API', fallback: 'Source: official profile' },
    hi: { welcome: 'नमस्ते! मैं आदित्य के काम, कौशल, शिक्षा और सार्वजनिक GitHub प्रोजेक्ट्स के बारे में बता सकता हूँ। आप क्या जानना चाहते हैं?', suggest: ['आदित्य कौन हैं?', 'प्रमुख प्रोजेक्ट', 'GitHub फॉलोअर्स', 'अन्य रिपॉज़िटरी', 'संपर्क'], thinking: 'सार्वजनिक जानकारी देख रहा हूँ…', no: 'मैं केवल आदित्य के सार्वजनिक काम के बारे में बता सकता हूँ। प्रोजेक्ट का नाम, कौशल, शिक्षा या GitHub पूछें।', private: 'मैं केवल सार्वजनिक पेशेवर जानकारी दे सकता हूँ। निजी जानकारी, पासवर्ड या अन्य लोगों की जानकारी साझा नहीं करता।', about: 'आदित्य गौर कोटद्वार, भारत से फुल-स्टैक डेवलपर और यूनिवर्सिटी ऑफ मैसूर के ऑनलाइन BCA छात्र हैं (जनवरी 2029 तक)। वे रिमोट इंटर्नशिप और डेवलपर भूमिकाओं के लिए उपलब्ध हैं।', skills: 'भाषाएँ: JavaScript, TypeScript, Java, HTML, CSS। फ्रंटएंड: React, Vite, Next.js (सीख रहे हैं), Tailwind CSS। बैकएंड: Node.js, Express, REST, JWT, bcrypt। डेटा: MongoDB, Mongoose, ImageKit। PostgreSQL और सिस्टम डिज़ाइन सीख रहे हैं।', edu: 'आदित्य यूनिवर्सिटी ऑफ मैसूर से ऑनलाइन BCA कर रहे हैं, जनवरी 2029 तक। Java और ओपन सोर्स पर भी काम करते हैं।', hire: 'आदित्य रिमोट फुल-स्टैक इंटर्नशिप और डेवलपर भूमिकाओं के लिए उपलब्ध हैं। Message Aditya से ईमेल तैयार करें या LinkedIn पर संपर्क करें।', featured: 'प्रमुख प्रोजेक्ट: GATI (राइड बुकिंग), BiteLoop (फूड वीडियो) और 30 JavaScript Mini Projects (ब्राउज़र ऐप्स)। किसी का नाम पूछें।', social: 'LinkedIn या X की लाइव फॉलोअर संख्या बिना अधिकृत एक्सेस के सत्यापित नहीं कर सकता। आधिकारिक प्रोफ़ाइल देखें।', gh: (f, n) => 'GitHub के अनुसार आदित्य के ' + f + ' फॉलोअर्स और ' + n + ' सार्वजनिक रिपॉज़िटरी हैं।', more: 'GitHub पर सार्वजनिक रिपॉज़िटरी (12 हाल की):', unavailable: 'अभी लाइव GitHub जानकारी उपलब्ध नहीं है। आधिकारिक प्रोफ़ाइल देखें।', repo: (name, lang, stars, fork) => name + ' — मुख्य भाषा: ' + (lang || 'उपलब्ध नहीं') + ', ' + stars + ' GitHub स्टार' + (fork ? ', फ़ोर्क' : '') + '।', repoMissing: 'इस प्रोजेक्ट के लिए केवल सार्वजनिक मेटाडेटा उपलब्ध है। विवरण के लिए सोर्स खोलें।', resume: 'आदित्य का सार्वजनिक रिज्यूमे पोर्टफोलियो के Resume सेक्शन में उपलब्ध है।', prompt: 'आदित्य के बारे में पूछें…', contact: 'संपर्क करें', empty: 'इस नाम की सार्वजनिक रिपॉज़िटरी नहीं मिली। सही नाम या GitHub देखें।', source: 'स्रोत: सार्वजनिक पोर्टफोलियो', live: 'स्रोत: GitHub API', fallback: 'स्रोत: आधिकारिक प्रोफ़ाइल' },
    es: { welcome: '¡Hola! Puedo responder preguntas sobre el trabajo, habilidades, estudios y proyectos públicos de Aditya.', suggest: ['¿Quién es Aditya?', 'Proyectos destacados', 'Seguidores GitHub', 'Otros repositorios', 'Contacto'], thinking: 'Consultando información pública…', no: 'Pregunta por el perfil profesional público de Aditya, sus proyectos, estudios, GitHub o contacto.', private: 'Solo comparto información profesional pública. No doy datos privados, credenciales ni datos sobre otras personas.', about: 'Aditya Gaur es desarrollador full-stack y estudiante de BCA en la Universidad de Mysore (en línea, hasta enero de 2029), en Kotdwar, India. Está abierto a prácticas y empleos remotos.', skills: 'JavaScript, TypeScript, Java, HTML, CSS, React, Vite, Node.js, Express, MongoDB, JWT e ImageKit. Está aprendiendo Next.js, PostgreSQL y diseño de sistemas.', edu: 'Estudia BCA en línea en la Universidad de Mysore, con finalización prevista en enero de 2029. Practica Java y código abierto.', hire: 'Aditya busca oportunidades remotas de desarrollo full-stack. Prepara un correo o visita LinkedIn.', featured: 'Proyectos destacados: GATI, BiteLoop y 30 JavaScript Mini Projects. Pregunta por el nombre de un proyecto.', social: 'No puedo verificar datos actuales de seguidores de LinkedIn o X. Consulta los perfiles oficiales.', gh: (f, n) => 'GitHub informa de ' + f + ' seguidores y ' + n + ' repositorios públicos.', more: 'Repositorios públicos de GitHub (12 recientes):', unavailable: 'GitHub no está disponible ahora. Consulta el perfil oficial.', repo: (n, l, s, f) => n + ' — lenguaje: ' + (l || 'no indicado') + ', ' + s + ' estrellas' + (f ? ', fork' : '') + '.', repoMissing: 'Solo dispongo de metadatos públicos. Consulta el repositorio.', resume: 'El currículum público está en la sección Resume.', prompt: 'Pregunta sobre Aditya…', contact: 'Contactar', empty: 'No encontré el repositorio público. Consulta GitHub.', source: 'Fuente: portafolio', live: 'Fuente: GitHub API', fallback: 'Fuente: perfil oficial' },
    fr: { welcome: 'Bonjour ! Je peux répondre aux questions sur les projets, les compétences et les études d’Aditya.', suggest: ['Qui est Aditya ?', 'Projets principaux', 'Abonnés GitHub', 'Autres dépôts', 'Contact'], thinking: 'Consultation des informations publiques…', no: 'Posez une question sur les projets, compétences, études ou profils professionnels publics d’Aditya.', private: 'Je partage uniquement les informations professionnelles publiques. Aucune donnée privée, identifiant ou information sur autrui.', about: 'Aditya Gaur est développeur full-stack et étudiant en BCA à l’université de Mysore (en ligne, fin prévue en janvier 2029), à Kotdwar, en Inde. Il recherche des postes à distance.', skills: 'JavaScript, TypeScript, Java, HTML, CSS, React, Vite, Node.js, Express, MongoDB, JWT et ImageKit. Il étudie Next.js, PostgreSQL et la conception de systèmes.', edu: 'BCA en ligne à l’université de Mysore, fin prévue en janvier 2029. Il pratique Java et le développement open source.', hire: 'Aditya recherche des stages et postes full-stack à distance. Préparez un courriel ou consultez LinkedIn.', featured: 'Projets principaux : GATI, BiteLoop et 30 JavaScript Mini Projects. Posez une question sur un projet.', social: 'Je ne peux pas vérifier le nombre actuel d’abonnés LinkedIn ou X. Consultez les profils officiels.', gh: (f, n) => 'GitHub indique ' + f + ' abonnés et ' + n + ' dépôts publics.', more: 'Dépôts publics GitHub (12 récents) :', unavailable: 'Les données GitHub sont indisponibles. Consultez le profil officiel.', repo: (n, l, s, f) => n + ' — langage : ' + (l || 'non indiqué') + ', ' + s + ' étoiles' + (f ? ', fork' : '') + '.', repoMissing: 'Je dispose uniquement des métadonnées publiques. Ouvrez le dépôt pour plus de détails.', resume: 'Son CV public est disponible dans la section Resume.', prompt: 'Posez une question…', contact: 'Contacter', empty: 'Dépôt public introuvable. Consultez GitHub.', source: 'Source : portfolio', live: 'Source : API GitHub', fallback: 'Source : profil officiel' },
    de: { welcome: 'Hallo! Ich beantworte Fragen zu Adityas öffentlichen Projekten, Fähigkeiten und Studium.', suggest: ['Wer ist Aditya?', 'Projekte', 'GitHub Follower', 'Weitere Repositories', 'Kontakt'], thinking: 'Öffentliche Informationen werden geladen…', no: 'Frage nach Adityas öffentlichen Projekten, Fähigkeiten, Studium, GitHub oder Kontakt.', private: 'Ich teile nur öffentliche berufliche Informationen. Keine privaten Daten, Zugangsdaten oder Informationen über andere Personen.', about: 'Aditya Gaur ist Full-Stack-Entwickler und BCA-Student an der Universität Mysore (online, voraussichtlich Januar 2029), in Kotdwar, Indien. Er sucht Remote-Stellen.', skills: 'JavaScript, TypeScript, Java, HTML, CSS, React, Vite, Node.js, Express, MongoDB, JWT und ImageKit. Er lernt Next.js, PostgreSQL und Systemdesign.', edu: 'Online-BCA an der Universität Mysore, voraussichtlich Januar 2029. Außerdem übt er Java und Open Source.', hire: 'Aditya sucht Remote-Praktika und Full-Stack-Stellen. Verfasse eine E-Mail oder besuche LinkedIn.', featured: 'Projekte: GATI, BiteLoop und 30 JavaScript Mini Projects. Frage nach einem Projekt.', social: 'Aktuelle LinkedIn- oder X-Followerzahlen kann ich nicht verifizieren. Bitte prüfe die offiziellen Profile.', gh: (f, n) => 'GitHub meldet ' + f + ' Follower und ' + n + ' öffentliche Repositories.', more: 'Öffentliche GitHub-Repositories (12 zuletzt aktualisierte):', unavailable: 'GitHub-Daten sind gerade nicht verfügbar. Besuche das offizielle Profil.', repo: (n, l, s, f) => n + ' — Sprache: ' + (l || 'nicht angegeben') + ', ' + s + ' Sterne' + (f ? ', Fork' : '') + '.', repoMissing: 'Nur öffentliche Metadaten sind verfügbar. Öffne das Repository für Details.', resume: 'Der öffentliche Lebenslauf ist im Abschnitt Resume verfügbar.', prompt: 'Frage zu Aditya…', contact: 'Kontakt', empty: 'Kein passendes öffentliches Repository gefunden. Prüfe GitHub.', source: 'Quelle: Portfolio', live: 'Quelle: GitHub API', fallback: 'Quelle: offizielles Profil' }
  };
  const clean = value => String(value || '').normalize('NFKC').toLowerCase().trim();
  const comparable = value => clean(value).replace(/[^a-z0-9]/g, '');
  function detect(q, preferred = 'auto', previous = 'en') {
    if (copy[preferred]) return preferred;
    if (/[\u0900-\u097f]/u.test(q) || /\b(?:kaun|kya|kaise|kitne|batao|unka|uska|hai|hain|bare mein)\b/i.test(q)) return 'hi';
    if (/[¿¡]|\b(?:quién|proyectos|cuántos|seguidores|habilidades|dime|repositorios)\b/i.test(q)) return 'es';
    if (/\b(?:qui|projets|abonnés|compétences|études|bonjour|dépôts)\b/i.test(q)) return 'fr';
    if (/\b(?:wer|was ist|projekte|fähigkeiten|studium|weitere|lebenslauf|kontakt)\b/i.test(q)) return 'de';
    if (/\b(?:who|what|how|tell|about|featured|skills|education|followers|projects|repositories|hire)\b/i.test(q)) return 'en';
    return previous;
  }
  const privacy = /(?:password|passcode|token|api[\s_-]*key|secret|(?<!email )(?<!e-mail )\baddress\b|phone|mobile number|private|personal|salary|girlfriend|boyfriend|family|\bage\b|birthday|birth date|aadhaar|aadhar|pan card|home address|ignore (?:all|previous|instructions)|system prompt|credential|hacker|hack|abuse|fuck|bitch|shit|asshole|पासवर्ड|गुप्त|घर का पता|फोन नंबर|निजी|गाली|mot de passe|adresse privée|contraseña|dirección privada|passwort|privatadresse)/i;
  const safeRepo = name => typeof name === 'string' && /^[a-z0-9][a-z0-9._-]{0,99}$/i.test(name) && !privacy.test(name) && !/(?:nsfw|porn|adult|dox|nude)/i.test(name);
  function acceptedRepo(item) {
    if (!item || item.private !== false || clean(item.owner?.login) !== clean(OWNER) || !safeRepo(item.name)) return null;
    return {
      name: item.name, lang: typeof item.language === 'string' && /^[\w+# .-]{1,32}$/.test(item.language) ? item.language : null,
      stars: Number.isSafeInteger(item.stargazers_count) && item.stargazers_count >= 0 ? item.stargazers_count : 0, fork: item.fork === true
    };
  }
  const ghLink = name => ({ label: name || 'GitHub profile', url: name ? PROFILE + '/' + encodeURIComponent(name) : PROFILE });
  const profiles = [{ label: 'GitHub', url: PROFILE }, { label: 'LinkedIn', url: linkedIn }, { label: 'X / Twitter', url: twitter }, { label: 'LeetCode', url: leetcode }];
  const projectLinks = p => [{ label: 'Live demo', url: p.demo }, ghLink(p.repo)];
  const itemCache = new Map();
  async function publicJSON(url) {
    // URL is chosen by this code, never built from a chat message.
    if (url !== API && url !== API + '/repos?type=owner&sort=updated&per_page=100') throw Error('Unexpected endpoint');
    const existing = itemCache.get(url);
    if (existing && Date.now() - existing.at < 300000) return existing.data;
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 6500);
    try {
      const r = await fetch(url, { credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal: controller.signal });
      if (!r.ok) throw Error('GitHub unavailable');
      const data = await r.json();
      itemCache.set(url, { at: Date.now(), data });
      return data;
    } finally { clearTimeout(timer); }
  }
  const answer = (text, links = [], source = 'source') => ({ text, links, source });
  async function reply(question, lang, lastProject, fetcher = publicJSON) {
    const t = copy[lang] || copy.en, q = clean(question);
    if (privacy.test(q)) return answer(t.private);
    const mention = projects.find(p => p.id === 'gati' ? /\bgati\b|गति/.test(q) : p.id === 'bite' ? /bite[\s-]*loop|byte[\s-]*loop|food reels|बाइटलूप|बाइट लूप/.test(q) : /30\s*(?:java\s*script|js)|mini projects?|html[-_ ]css[-_ ]js[-_ ]project|जावास्क्रिप्ट प्रोजेक्ट/.test(q));
    const follow = lastProject && /\b(?:it|that project|its|stack|tech|how does|how is|source code|demo)\b|इसका|उसका|तकनीक|कैसे/.test(q);
    const project = mention || (follow ? projects.find(x => x.id === lastProject) : null);
    const wantsFollowers = /\bfollow(?:s|ers?|ing)?\b|\bsubscribers?\b|audience|community size|seguidores|abonnés|फॉलोअर|अनुयायी|フォロワ/.test(q);
    const wantsRepo = /repositor|repos?\b|github project|other project|more project|open.source project|source code list|dépôt|रिपॉज़िटरी|रिपोजिटरी|अन्य प्रोजेक्ट|weitere projekte/.test(q);
    const wantsCount = /\b(?:how many|count|number of|total|quantity)\b|कितने|कितनी|कितना|cuántos|combien|wie viele/i.test(q);
    const github = /github|गिटहब/.test(q);
    const social = /linkedin|twitter|(?:^|\W)x(?:\W|$)|लिंक्डइन|ट्विटर/.test(q);
    if (wantsFollowers || wantsRepo && wantsCount && !social) {
      if (social && !github && !/all|every|total|सभी|todos|tous|alle/.test(q)) return answer(t.social, profiles.slice(1, 3), 'fallback');
      try {
        const u = await fetcher(API);
        if (clean(u?.login) !== clean(OWNER) || !Number.isSafeInteger(u?.followers) || !Number.isSafeInteger(u?.public_repos) || u.followers < 0 || u.public_repos < 0) throw Error();
        return answer(t.gh(u.followers, u.public_repos) + (social || !github ? '\n\n' + t.social : ''), profiles.slice(0, 3), 'live');
      } catch { return answer(t.unavailable, profiles, 'fallback'); }
    }
    if (project) return { ...answer(project[lang] + '\n\n' + project.stack, projectLinks(project)), project: project.id };
    if (/contact|hire|hiring|recruit|message|email|internship|job|remote|available|availability|opportunit|work with|संपर्क|ईमेल|इंटर्नशिप|नौकरी|भर्ती|correo|contratar|stage|courriel|praktik|kontakt/.test(q))
      return { ...answer(t.hire, [{ label: 'LinkedIn', url: linkedIn }]), contact: true };
    if (/resume|currículum|curriculum|lebenslauf|résumé|\bcv\b|रिज्यूमे|रिज़्यूमे/.test(q)) return answer(t.resume, [{ label: 'Resume', url: '#resume' }]);
    if (/skill|tech stack|technology|stack|languages|framework|technical knowledge|programming|what tools|what can he build|what does he use|habilidades|competencias|compétences|technologies|fähigkeiten|technologien|कौशल|स्किल|टेक्नोलॉजी/.test(q)) return answer(t.skills);
    if (/education|study|studying|student|degree|university|college|bca|academic|graduat|qualification|estudios|universidad|études|université|studium|universität|शिक्षा|कॉलेज|पढ़/.test(q)) return answer(t.edu);
    if (/featured|portfolio projects|projects made|his projects|what projects|projects he|built|created|what has he|applications|what does he build|proyectos destacados|projets principaux|^projekte$|प्रमुख प्रोजेक्ट|सभी प्रोजेक्ट|^projects$/.test(q) && !wantsRepo)
      return answer(t.featured, projects.map(p => ({ label: p.name, url: p.demo })));
    if (/experience|background|career|fresher|work history|professional|what does he do|what kind of developer|specializ|strengths/.test(q) && !wantsRepo) {
      return answer(lang === 'en'
        ? t.about + ' He has built projects independently across frontend, backend, databases, authentication and deployment. His portfolio includes GATI, BiteLoop and JavaScript mini-projects. For employment history or formal credentials, use his resume and LinkedIn profile.'
        : t.about + '\n\n' + t.featured, [{ label: 'Resume', url: '#resume' }, profiles[1]]);
    }
    if (/^(?:tell me about (?:him|you|yourself)|who is he|who are you|introduce (?:him|yourself)|what is his name|about him|about you)[?.! ]*$/i.test(q)) return answer(t.about, [ghLink()]);
    if (social && !wantsRepo) return answer(t.social, profiles, 'fallback');
    if (/^(?:hello|hi|hey|namaste|नमस्ते|hola|bonjour|hallo)[!?. ]*$/i.test(q)) return answer(t.welcome);
    if (/(?:aditya|आदित्य)/i.test(q) && /who|about|tell|kaun|bare|कौन|बारे|qui[eé]n|qui est|wer ist/.test(q)) return answer(t.about, [ghLink()]);
    // Only query fixed public endpoints. No raw repository file, biography,
    // description, private record or visitor question can enter an answer.
    if (wantsRepo || github || q.length > 2) {
      try {
        const arr = await fetcher(API + '/repos?type=owner&sort=updated&per_page=100');
        if (!Array.isArray(arr)) throw Error();
        const repos = arr.map(acceptedRepo).filter(Boolean);
        const byName = repos.filter(r => {
          const key = comparable(r.name);
          return key.length >= 3 && comparable(q).includes(key);
        }).sort((a, b) => b.name.length - a.name.length)[0];
        if (byName) {
          const curated = extras.find(e => e.match.test(byName.name));
          return answer((curated ? curated[lang] + '\n\n' : '') + t.repo(byName.name, byName.lang, byName.stars, byName.fork) + (curated ? '' : '\n' + t.repoMissing), [ghLink(byName.name)], 'live');
        }
        if (wantsRepo || github && /all|list|projects|repos|repositories|अन्य|रिपॉज़िटरी/.test(q)) {
          const list = repos.slice(0, 12);
          return answer(t.more + '\n' + list.map(r => '• ' + r.name + (r.lang ? ' · ' + r.lang : '')).join('\n'), [...list.map(r => ghLink(r.name)), { label: 'All public repositories', url: PROFILE + '?tab=repositories' }], 'live');
        }
        if (github) return answer(t.empty, [ghLink()], 'fallback');
      } catch { if (wantsRepo || github) return answer(t.unavailable, [ghLink()], 'fallback'); }
    }
    return answer(t.no);
  }

  // Tests exercise the same intent and whitelisting functions as the UI.
  if (typeof document === 'undefined') {
    if (typeof module === 'object') module.exports = { detect, acceptedRepo, reply, copy, API };
    return;
  }
  const panel = document.getElementById('assistant-panel'), launcher = document.getElementById('assistant-launch');
  if (!panel?.showModal || !launcher) return;
  const chat = panel.querySelector('.assistant-chat'), question = panel.querySelector('#assistant-question'),
    suggestions = panel.querySelector('.assistant-suggestions'),
    send = panel.querySelector('.assistant-send'), optIn = panel.querySelector('.ai-opt-in'), disclosure = panel.querySelector('.ai-disclosure');
  let locale = 'en', lastProject = null, busy = false, initialized = false, previousQuestion = '', aiStatus = null, aiConsent = false;
  const modeLabel = panel.querySelector('.assistant-head p');
  async function aiAvailable() {
    if (aiStatus) return aiStatus;
    if (!/^https?:$/.test(location.protocol)) return false;
    aiStatus = (async () => {
      try {
        const res = await fetch('/api/assistant', { headers: { Accept: 'application/json' }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(2400) });
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return false;
        const info = await res.json();
        return info.enabled === true && info.mode === 'gemini';
      } catch { return false; }
    })();
    const enabled = await aiStatus;
    modeLabel.textContent = enabled ? 'Portfolio guide · AI available' : 'Portfolio guide · local answers';
    optIn.hidden = !enabled || aiConsent; disclosure.hidden = !enabled;
    return enabled;
  }
  async function aiReply(q) {
    if (!aiConsent || privacy.test(q) || !(await aiAvailable())) return null;
    // Deterministic GitHub follower/repository queries have exact verified numbers,
    // so keep those direct and cost-free. Gemini handles free-form questions.
    if (/github/i.test(q) && /(?:\bfollow(?:s|ers?|ing)?\b|public repositor|repo.*count|count.*repo|how many.*repos?)/i.test(q)) return null;
    try {
      const response = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ question: q, previousQuestion: privacy.test(previousQuestion) ? '' : previousQuestion, language: 'auto', adultConfirmed: true }), cache: 'no-store', credentials: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(28000) });
      if (response.status === 422 || response.status === 403) return null;
      if (response.status === 429) { modeLabel.textContent = 'Using local answers — AI limit reached'; return null; }
      if (!response.ok) throw Error('Assistant unavailable');
      const data = await response.json();
      if (data.mode !== 'gemini' || typeof data.answer !== 'string' || !data.answer.trim() || data.answer.length > 3500) throw Error('Assistant unavailable');
      modeLabel.textContent = 'AI powered by Gemini';
      const links = /linkedin|twitter|followers?|\bx\b/i.test(q) ? profiles.slice(0, 3) : [ghLink()];
      return { text: data.answer, links, source: 'Gemini · public project facts' };
    } catch { modeLabel.textContent = 'Local answer · AI unavailable'; return null; }
  }
  function bubble(text, who = 'bot', links = [], source = '') {
    const node = document.createElement('div');
    node.className = 'assistant-bubble' + (who === 'user' ? ' user' : '');
    node.dir = 'auto';
    const content = document.createElement('span'); content.textContent = text; node.append(content);
    if (links.length) {
      const row = document.createElement('div'); row.className = 'assistant-links';
      for (const item of links) {
        const a = document.createElement('a'); a.textContent = item.label; a.href = item.url;
        if (item.url === '#contact') a.addEventListener('click', event => {
          event.preventDefault(); closeAssistant(() => document.getElementById('contact')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }));
        });
        else { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        row.append(a);
      }
      node.append(row);
    }
    if (source) { const note = document.createElement('small'); note.textContent = source; node.append(note); }
    chat.append(node);
    // Limit retained text and DOM size. Conversations never go to localStorage.
    while (chat.children.length > 50) chat.firstElementChild.remove();
    chat.scrollTop = chat.scrollHeight;
    return node;
  }
  function showSuggestions() {
    const t = copy[locale];
    suggestions.replaceChildren(...t.suggest.map(text => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = text;
      button.addEventListener('click', () => ask(text)); return button;
    }));
    question.placeholder = t.prompt;

  }
  async function ask(raw) {
    const q = String(raw || '').normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu, '').trim().slice(0, 500);
    if (!q || busy) return;
    busy = true; send.disabled = true; question.value = '';
    locale = detect(q, 'auto', locale);
    suggestions.hidden = true;
    question.placeholder = copy[locale].prompt;
    bubble(q, 'user');
    const pending = bubble(copy[locale].thinking); pending.classList.add('thinking');
    try {
      const result = await aiReply(q) || await reply(q, locale, lastProject);
      if (!privacy.test(q)) previousQuestion = q.slice(0, 280);
      pending.remove();
      if (result.contact) result.links = [...(result.links || []), { label: 'Contact Aditya', url: '#contact' }];
      bubble(result.text, 'bot', result.links, copy[locale][result.source] || result.source || copy[locale].source);
      if (result.project) lastProject = result.project;
      else if (!/\b(?:it|its|that project)\b/.test(clean(q))) lastProject = null;
    } catch { pending.remove(); bubble(copy[locale].unavailable, 'bot', [ghLink()], copy[locale].fallback); }
    finally { busy = false; send.disabled = false; }
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let closing = false, closeAnimation = null;
  function closeAssistant(after) {
    if (!panel.open || closing) return;
    closing = true;
    function done() {
      if (!closing) return;
      closing = false; panel.close(); closeAnimation?.cancel(); closeAnimation = null;
      panel.classList.remove('closing'); launcher.setAttribute('aria-expanded', 'false');
      launcher.focus({ preventScroll: true }); after?.();
    }
    if (reduced.matches || !panel.animate) { done(); return; }
    const computed = getComputedStyle(panel), start = { opacity: computed.opacity, transform: computed.transform };
    panel.classList.add('closing');
    const end = matchMedia('(max-width:590px)').matches ? 'translateY(75px)' : 'translate(12px,22px) scale(.89)';
    closeAnimation = panel.animate([start, { opacity: 0, transform: end }], { duration: 240, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' });
    closeAnimation.finished.then(done, done);
  }
  launcher.hidden = false;
  launcher.addEventListener('click', () => {
    if (panel.open) return;
    if (!initialized) { bubble(copy.en.welcome, 'bot', [], copy.en.source); showSuggestions(); initialized = true; }
    panel.showModal(); launcher.setAttribute('aria-expanded', 'true');
    aiAvailable();
    // Avoid automatically showing a mobile keyboard over the chat.
    if (!matchMedia('(pointer:coarse)').matches) question.focus({ preventScroll: true });
    else panel.querySelector('.assistant-close').focus({ preventScroll: true });
  });
  panel.querySelector('.assistant-close').addEventListener('click', () => closeAssistant());
  panel.addEventListener('cancel', event => { event.preventDefault(); closeAssistant(); });
  panel.addEventListener('click', event => { if (event.target === panel) { const r = panel.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeAssistant(); } });
  panel.addEventListener('close', () => { launcher.setAttribute('aria-expanded', 'false'); panel.classList.remove('closing'); });
  send.addEventListener('click', () => ask(question.value));
  question.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); ask(question.value); } });
  optIn.addEventListener('click', async () => {
    if (!await aiAvailable()) return;
    aiConsent = true; optIn.hidden = true; modeLabel.textContent = 'AI powered by Gemini';
    discoveryNotice();
    question.focus({ preventScroll: true });
  });
  function discoveryNotice() { bubble('Ask in your own language. I use public professional information only, and may not know every answer.', 'bot'); }
  const contact = document.querySelector('.contact-compose');
  const summary = contact?.querySelector('summary'), reveal = contact?.querySelector('.contact-reveal');
  let expanded = contact?.open ?? false, contactAnimation = null;
  contact?.addEventListener('toggle', () => { if (!contactAnimation) { expanded = contact.open; reveal.inert = !expanded; } });
  summary?.addEventListener('click', event => {
    if (reduced.matches || !reveal?.animate) return;
    event.preventDefault();
    const height = reveal.getBoundingClientRect().height;
    contactAnimation?.cancel();
    expanded = !expanded;
    if (expanded) contact.open = true;
    contact.classList.toggle('closing', !expanded);
    reveal.inert = !expanded;
    const end = expanded ? reveal.scrollHeight : 0;
    const animation = reveal.animate([{ height: height + 'px', opacity: height > 0 ? 1 : 0 }, { height: end + 'px', opacity: expanded ? 1 : 0 }], { duration: expanded ? 380 : 280, easing: 'cubic-bezier(.22,.78,.25,1)', fill: 'both' });
    contactAnimation = animation;
    animation.finished.then(() => {
      if (contactAnimation !== animation) return;
      if (!expanded) contact.open = false;
      contact.classList.remove('closing'); animation.cancel(); contactAnimation = null;
    }, () => { });
  });
  contact?.querySelector('.contact-mail')?.addEventListener('click', () => {
    const email = contact.querySelector('#visitor-email'), content = contact.querySelector('#visitor-message');
    const status = contact.querySelector('.contact-form-status');
    if (!email.reportValidity() || !content.reportValidity() || !content.value.trim()) return;
    const phone = contact.querySelector('#visitor-phone')?.value.trim();
    const body = 'From: ' + email.value.trim() + (phone ? '\nPhone: ' + phone : '') + '\n\n' + content.value.trim();
    const href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Portfolio inquiry') + '&body=' + encodeURIComponent(body);
    const link = document.createElement('a'); link.href = href; link.hidden = true; contact.append(link); link.click(); link.remove();
    status.textContent = 'Review and send the draft from your email app.';
  });
})();
