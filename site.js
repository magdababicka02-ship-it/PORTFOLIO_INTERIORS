(() => {
  'use strict';
  const root = new URL('.', document.currentScript.src);
  const page = document.body.dataset.page || 'home';
  const requestedLanguage = new URL(location.href).searchParams.get('lang');
  const lang = ['pl','en','es'].includes(requestedLanguage) ? requestedLanguage : 'pl';
  const en = lang === 'en';
  const t = (pl, english) => {
    if (lang !== 'es') return en ? english : pl;
    if (Object.hasOwn(window.AOM_ES, english)) return window.AOM_ES[english];
    console.warn('Missing Spanish translation:', english);
    return english;
  };
  const text = value => Array.isArray(value) ? value[{pl:0,en:1,es:2}[lang]] : value;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset = path => new URL('assets/' + path, root).href;
  const href = path => {
    const url = new URL(path, root);
    url.searchParams.set('lang', lang);
    return url.href;
  };
  const img = (name, alt, extra = '') => `<img src="${esc(asset('images/' + name))}" alt="${esc(alt)}" loading="${extra.includes('fetchpriority="high"')?'eager':'lazy'}" decoding="async" ${extra}>`;
  const link = (path, title, type = 'arrow-link') => `<a class="${type}" href="${esc(href(path))}">${title}<span aria-hidden="true">→</span></a>`;
  const email = () => `<a class="email" href="mailto:${AOM.email}">${AOM.email}</a>`;
  const artworkPrice = p => Number.isFinite(p.price) && p.currency ? new Intl.NumberFormat({pl:'pl-PL',en:'en-GB',es:'es-ES'}[lang], {style:'currency',currency:p.currency,minimumFractionDigits:0,maximumFractionDigits:0,useGrouping:'always'}).format(p.price) : '';
  const eyebrow = title => `<div class="eyebrow">${title}</div>`;
  const paragraphs = value => text(value).split(/\n\s*\n/).map(p => '<p>'+esc(p)+'</p>').join('');
  function reviewMarkup(review, artwork = '') {
    const quoteLang = lang === 'pl' && review.originalLanguage === 'en' ? 'en' : lang;
    const translated = lang === 'es' || (en && review.originalLanguage === 'pl');
    const translationNote = review.originalLanguage === 'en' ? t('Tłumaczenie z języka angielskiego','Translated from English') : t('Tłumaczenie z języka polskiego','Translated from Polish');
    return '<figure class="client-review"><blockquote lang="'+quoteLang+'"><p>'+esc(text(review.quote))+'</p></blockquote><figcaption>— '+esc(text(review.author))+(artwork?'<span>'+esc(artwork)+'</span>':'')+(translated?'<small>'+esc(translationNote)+'</small>':'')+'</figcaption></figure>';
  }
  function testimonials() {
    return '<section class="light reviews-section"><div class="wrap">'+eyebrow(t('Opinie','Testimonials'))+'<h2>'+t('Sztuka w osobistych historiach.','Art in personal stories.')+'</h2><div class="reviews-grid">'+AOM.paintings.filter(p=>p.testimonial).map(p=>reviewMarkup(p.testimonial,text(p.title))).join('')+'</div></div></section>';
  }
  const spaceBetween = AOM.interiors.find(p=>p.id==='the-space-between');
  const stillness = AOM.interiors.find(p=>p.id==='the-art-of-stillness');
  const midnightGarden = AOM.interiors.find(p=>p.project?.slug==='midnight-garden');
  const interiorFilterKeys=['selected','all','residential','hospitality','art-design'];
  const requestedInteriorFilter=new URL(location.href).searchParams.get('filter');
  const initialInteriorFilter=interiorFilterKeys.includes(requestedInteriorFilter)?requestedInteriorFilter:'selected';
  const filteredInteriors=filter=>AOM.interiors.filter(p=>p.published!==false&&(filter==='selected'?p.featured:filter==='all'||p.category===filter));
  const activeProject = page.startsWith('project:') ? AOM.interiors.find(p=>p.project?.slug===page.slice(8)) : null;
  const route = page.startsWith('project:') ? 'interiors' : page.startsWith('detail:') ? (AOM.murals.some(p => 'detail:' + p.id === page) ? 'murals' : 'paintings') : page;
  const navItems = [['home','index.html','Portfolio','Portfolio'],['murals','murale.html','Murale','Murals'],['interiors','wnetrza.html','Wnętrza','Interiors'],['paintings','obrazy-na-zamowienie.html','Malarstwo','Paintings'],['contact','kontakt.html','Kontakt','Contact']];
  const nav = () => navItems.map(([id,path,pl,english]) => `<a href="${esc(href(path))}" ${route === id ? 'aria-current="page"' : ''}>${t(pl,english)}</a>`).join('');
  function languages() {
    return `<div class="languages" aria-label="${t('Wersja językowa','Language')}">${['pl','en','es'].map(code => {
      const url = new URL(location.href); url.searchParams.set('lang', code);
      return `<a href="${esc(url.href)}" lang="${code}" hreflang="${code}" aria-label="${({pl:'Polski',en:'English',es:'Español'})[code]}" ${lang === code ? 'aria-current="true"' : ''}>${code.toUpperCase()}</a>`;
    }).join('<span aria-hidden="true">|</span>')}</div>`;
  }
  function brandCrop(file, viewBox, width, height, className) {
    return `<svg class="${className}" viewBox="${viewBox}" aria-hidden="true" focusable="false"><image href="${asset('brand/'+file)}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet"></image></svg>`;
  }
  function brand(secondary = false) {
    const original='brand-wordmark-original.png';
    const artwork=secondary
      ? brandCrop('brand-original.png','644 1701 3272 4279',4500,8000,'brand-gold')
      : brandCrop(original,'850 1855 1039 1039',4500,4750,'brand-mark')+brandCrop(original,'1971 2197 1992 312',4500,4750,'brand-lettering');
    return `<a class="brand ${secondary?'brand-secondary':'brand-primary'}" href="${href('index.html')}" aria-label="Art of Meaning by Magdalena Babicka — ${t('strona główna','home')}">${artwork}</a>`;
  }
  const socials = () => `<div class="socials">${AOM.social.map(s => `<a href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="${s.name} — ${t('nowa karta','new tab')}">${img(s.icon,'', 'width="22" height="22"')}</a>`).join('')}</div>`;
  function header() {
    return `<a class="skip" href="#main">${t('Przejdź do treści','Skip to content')}</a><header class="site-header"><div class="wrap header-inner">${brand()}<button type="button" class="menu-toggle" aria-expanded="false" aria-controls="main-nav">${t('Menu','Menu')}</button><nav class="nav" id="main-nav" aria-label="${t('Menu główne','Main navigation')}">${nav()}${languages()}</nav></div></header>`;
  }
  function footer() {
    return `<footer class="site-footer wrap"><div class="footer-inner">${brand(route==='interiors')}<div class="footer-contact"><h3>${t('Porozmawiajmy o Twoim projekcie','Discuss your project')}</h3>${email()}<br>${link('kontakt.html',t('Napisz do mnie','Contact me'))}</div><nav class="footer-nav" aria-label="${t('Menu w stopce','Footer navigation')}">${nav()}</nav>${languages()}</div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Art of Meaning</span><a href="${href('polityka-prywatnosci.html')}">${t('Polityka prywatności','Privacy policy')}</a></div></footer>`;
  }
  function backgroundVideo(name, posterImage = null) {
    return `<div class="hero-media"><video class="background-video" autoplay muted loop playsinline preload="metadata" poster="${posterImage ? asset('images/' + posterImage) : asset('videos/' + name + '-poster-00001.jpg')}" aria-label="${t('Proces tworzenia muralu','The mural painting process')}"><source src="${asset('videos/' + name + '.mp4')}" type="video/mp4"></video></div><div class="hero-shade"></div><div class="video-controls"><button type="button" class="video-control video-pause" aria-label="${t('Wstrzymaj film','Pause video')}">Ⅱ</button><button type="button" class="video-control video-sound" aria-label="${t('Włącz dźwięk','Unmute video')}" aria-pressed="false">♪</button></div>`;
  }
  function home() {
    const artistBio = [
      "Przestrzeń nigdy nie pozostaje obojętna wobec człowieka. Kształtuje jego emocje, sposób myślenia i doświadczania codzienności. Jest nie tylko miejscem, w którym żyjemy, lecz także subtelnym odzwierciedleniem naszego wewnętrznego świata.\n\nWierzę, że architektura nadaje przestrzeni formę, a sztuka pozwala jej przemówić. To właśnie w ich wzajemnym przenikaniu odnajduję możliwość tworzenia miejsc, które wykraczają poza swoją funkcję i estetykę, nabierając głębszego, osobistego znaczenia.\n\nW swojej twórczości łączę malarstwo, autorskie murale i architekturę wnętrz. Traktuję przestrzeń jako wielowymiarowe płótno, na którym światło, materia, kolor i proporcje stają się językiem artystycznej ekspresji. Sztuka nie jest dla mnie dopełnieniem architektury, lecz sposobem nadawania jej duszy.\n\nWykształcenie artystyczne oraz wiedzę z zakresu architektury wnętrz łączę z doświadczeniem zdobytym przy projektach w Polsce i Hiszpanii, nieustannie poszukując harmonii pomiędzy intuicją a logiką, ekspresją a funkcjonalnością.\n\nArt of Meaning powstało z przekonania, że piękno nie musi być celem samym w sobie. Może być źródłem refleksji, emocji i głębszego połączenia człowieka z jego otoczeniem.",
      "Space is never neutral. It shapes how we feel, think and experience everyday life. It is both the place we inhabit and a subtle reflection of our inner world.\n\nI believe architecture gives space its form and art gives it a voice. Where the two meet, I find the possibility of creating places that go beyond function and aesthetics to take on a deeper, personal meaning.\n\nMy work brings together painting, original murals and interior architecture. I see space as a multidimensional canvas where light, material, colour and proportion become a language of artistic expression. For me, art is what gives architecture its soul.\n\nI draw on my artistic training, my knowledge of interior architecture and my experience working on projects in Poland and Spain. I continually seek a balance between intuition and logic, expression and functionality.\n\nArt of Meaning grew out of the belief that beauty can be more than an end in itself. It can invite reflection, stir emotion and deepen our connection with the places we inhabit.",
      "El espacio nunca es neutro. Moldea nuestras emociones, nuestra forma de pensar y de vivir el día a día. Es el lugar que habitamos y, al mismo tiempo, un reflejo sutil de nuestro mundo interior.\n\nCreo que la arquitectura da forma al espacio y el arte le da voz. En la unión de ambos veo la posibilidad de crear lugares que trascienden su función y su estética y adquieren un significado más profundo y personal.\n\nEn mi trabajo combino la pintura, los murales de autor y la arquitectura de interiores. Concibo el espacio como un lienzo multidimensional donde la luz, la materia, el color y las proporciones se convierten en un lenguaje de expresión artística. Para mí, el arte es lo que da alma a la arquitectura.\n\nAúno mi formación artística y mis conocimientos de arquitectura de interiores con la experiencia adquirida en proyectos en Polonia y España. Busco constantemente el equilibrio entre la intuición y la lógica, entre la expresión y la funcionalidad.\n\nArt of Meaning nació de la convicción de que la belleza puede ser algo más que un fin en sí misma. Puede invitar a la reflexión, despertar emociones y estrechar el vínculo con los lugares que habitamos."
    ];
    const artistQuote = [
      "„Architektura tworzy przestrzeń dla człowieka. Sztuka tworzy w niej przestrzeń dla jego duszy.”",
      "“Architecture creates space for people. Art makes room within it for the soul.”",
      "«La arquitectura crea un espacio para las personas. El arte crea en él un lugar para su alma.»"
    ];
    const areas = [
      ["murale.html","Magda-patrzy-na-mural.avif",t("Murale Artystyczne","Artistic Murals"),t("Ręcznie malowane ściany, które nadają przestrzeni sens, głębię i osobisty wymiar.","Hand-painted walls that give a space meaning, depth and a personal dimension.")],
      ["obrazy-na-zamowienie.html","business-darling.png",t("Obrazy Premium","Premium Paintings"),t("Unikalna sztuka do wnętrz prywatnych i komercyjnych.","Unique art for private and commercial interiors.")],
      ["wnetrza.html",spaceBetween.image,t("Projektowanie Wnętrz","Interior Design"),t("Artystyczne projektowanie, w którym mural lub obraz jest punktem wyjścia do stworzenia wyjątkowej przestrzeni.","An artistic approach to interior design, with a mural or painting as the starting point for a distinctive space.")]
    ];
    return `<section class="hero-home">${backgroundVideo('0731')}<div class="wrap hero-home-copy"><h1>Art of Meaning</h1><p class="lead">${t('Sztuka przekazu by Magdalena Babicka','Art with meaning by Magdalena Babicka')}</p></div></section>
      <section aria-labelledby="areas-heading"><div class="wrap areas-intro">${eyebrow(t('Obszary twórczości','Creative disciplines'))}<h2 id="areas-heading">${t('Murale. Obrazy. Wnętrza.','Murals. Paintings. Interiors.')}</h2><p class="lead">${t('Sztuka, która tworzy przestrzeń ze znaczeniem.','Art that creates spaces with meaning.')}</p></div><div class="areas-grid">${areas.map(([url,image,title,description]) => `<article><a class="area-image${url==='obrazy-na-zamowienie.html'?' painting-cover':''}" href="${href(url)}">${img(image,title)}</a><div class="area-copy"><h3>${title}</h3><p>${description}</p>${link(url,t('Zobacz więcej','Explore more'))}</div></article>`).join('')}</div></section>
      <section class="wrap about" id="o-artystce" aria-labelledby="artist-heading"><div>${eyebrow(t("O artystce","About the artist"))}<h2 id="artist-heading">Magdalena<br>Babicka</h2><p class="intro">${t("Artystka i projektantka wnętrz. Twórczyni Art of Meaning.","Artist and interior designer. Founder of Art of Meaning.")}</p>${paragraphs(artistBio)}<blockquote class="artist-quote"><p>${esc(text(artistQuote))}</p><cite>Magdalena Babicka</cite></blockquote>${link('kontakt.html',t("Porozmawiajmy o Twoim projekcie","Discuss your project"))}</div><figure class="portrait">${img(AOM.artistPortrait,t("Magdalena Babicka z pędzlem","Magdalena Babicka holding a paintbrush"),'width="3888" height="5184"')}</figure></section>`;
  }
  function muralFacts(m) {
    const facts = [['icon_time_work.svg',`${m.days} ${t('dni pracy','days of work')}`],['icon_space.svg',`${m.area} m²`],['icon_place.svg',text(m.city)]];
    return `<div class="project-facts">${facts.map(([icon,label]) => `<span class="fact">${img(icon,'')}<span>${label}</span></span>`).join('')}</div>`;
  }
  function contactBand(kind = 'mural') {
    return `<section class="wrap contact-band"><div>${eyebrow(t('Kontakt','Contact'))}<h2>${kind === 'mural' ? t('Porozmawiajmy<br>o Twoim muralu','Discuss your<br>mural') : t('Porozmawiajmy<br>o Twoim projekcie','Discuss your<br>project')}</h2>${email()}<p><a href="tel:${AOM.phone}">+48 533 128 055</a><br>${t('Polska i Hiszpania · współpraca zdalna','Poland and Spain · remote collaboration')}</p>${socials()}</div><div>${link('kontakt.html',t('Zapytaj o wycenę','Request a quotation'),'outline')}<small>${t('Opisz swój pomysł, miejsce i przybliżone wymiary. Wspólnie ustalimy kierunek oraz zakres współpracy.','Share your ideas, location and approximate dimensions. Together we will establish the direction and scope.')}</small></div></section>`;
  }
  function murals() {
    const steps = [
      [t("Twoja Wizja i Wstępna Wycena","Your Vision & Initial Quote"),t("Wszystko zaczyna się od Twojej wizji. Napisz do mnie, co Ci w duszy gra. Prześlij inspiracje, zdjęcia i przybliżone wymiary ściany. Na tej podstawie przygotuję dla Ciebie szybką wycenę.","Each project begins with your vision. Share your ideas and aspirations, inspiration, photographs and approximate wall dimensions. I will use these to prepare an initial quotation.")],
      [t("Konsultacja i Plan Działania","Consultation & a Plan of Action"),t("To moment, w którym dogłębnie poznaję Twoje potrzeby. Dzięki wiedzy z zakresu projektowania wnętrz doradzam najlepsze rozwiązania i upewniam się, że malowidło idealnie wkomponuje się w przestrzeń. Jeśli ściana wymaga specjalistycznego przygotowania podłoża – nie martw się, współpracuję z zaufanymi fachowcami.","This is when I get to know your needs in depth. Drawing on my knowledge of interior design, I advise on the best solutions and make sure the painting fits perfectly into the space. If the wall needs specialist surface preparation, do not worry — I work with trusted professionals.")],
      [t("Projekt i Akceptacja Wizualizacji","Design & Visualisation Approval"),t("Zanim pędzel dotknie ściany, otrzymasz ode mnie unikalny projekt z wizualizacją. To Twój czas, by upewnić się, że wszystko jest perfekcyjne. Ponieważ Twoje pełne zadowolenie jest dla mnie najważniejsze, przed realizacją pokażę Ci wizualizację z projektora, abyś mógł zobaczyć, jak będzie to wyglądać w rzeczywistości.","Before a brush touches the wall, you will receive a unique design and visualisation from me. This is your time to make sure everything is perfect. Your complete satisfaction matters most to me, so before painting I will show you the visualisation using a projector, allowing you to see how it will look in reality.")],
      [t("Realizacja premium","Premium Execution"),t("Gdy projekt jest zatwierdzony, a formalności i profesjonalizm za nami, przystępuję do działania. Perfekcyjnie zabezpieczam Twoją przestrzeń, korzystam wyłącznie z farb premium i z rzemieślniczą precyzją przenoszę wizję na ścianę. Wszystko w ustalonym terminie i z dbałością o najmniejszy szczegół.","Once the design is approved and the formalities and professional arrangements are taken care of, I get to work. I carefully protect your space, use only premium paints and bring the vision to the wall with the precision of a craftsperson. Everything is completed within the agreed timeframe and with attention to the smallest detail.")]
    ];
    return `<section class="mural-hero">${backgroundVideo('Intro-main-1-1')}<div class="wrap mural-hero-copy">${eyebrow(t('Murale / malarstwo ścienne','Murals / wall painting'))}<h1>${t('Sztuka wpisana<br>w <em>przestrzeń.</em>','Art that belongs<br>in your <em>space.</em>')}</h1><p>${t('Autorskie malowanie ścian i sufitów. Indywidualny projekt, który nadaje miejscu niepowtarzalny charakter.','Original wall and ceiling paintings. An individual design that gives a place its own character.')}</p><div class="hero-actions">${link('kontakt.html',t('Zapytaj o wycenę','Request a quotation'),'outline')}${link('murale.html#realizacje',t('Zobacz realizacje','View projects'))}</div></div></section>
      <section class="wrap mural-intro" id="realizacje">${eyebrow(t('Wybrane realizacje','Selected projects'))}<h2>${t('Murale, które<br>tworzą charakter miejsca.','Murals that shape<br>the character of a place.')}</h2><p>${t('Każdy projekt powstaje z myślą o konkretnej przestrzeni.','Every project begins with a particular space in mind.')}</p><a class="arrow-link" href="${esc(AOM.youtubePlaylists)}" target="_blank" rel="noopener noreferrer">${t('Filmy i playlisty na YouTube','Films and playlists on YouTube')} <span aria-hidden="true">→</span></a></section>
      <div class="wrap mural-list">${AOM.murals.map(m => `<article class="mural-project">${img(m.image,text(m.title))}<div class="shade"></div><div class="mural-description"><p class="type">${text(m.type)}</p><h3>${text(m.title)}</h3></div><div class="mural-bottom"><div class="mural-links"><a class="star-link" href="${href(m.id + '.html')}">${img('point_star.svg','')}${t('Zobacz projekt','View project')}</a><button class="play-link video-open" type="button" data-mural="${m.id}">▷ ${t('Film na YouTube','Film on YouTube')}</button></div>${muralFacts(m)}</div></article>`).join('')}</div>
      <section class="light process" id="jak-pracuje"><div class="wrap"><div class="process-intro"><div>${eyebrow(t('Jak pracuję','How I work'))}<h2>${t('Twój mural<br>w 4 krokach','Your mural<br>in 4 steps')}</h2><p>${t('Cały proces zaprojektowałam tak, by maksymalnie oszczędzić Twój czas i energię. Prowadzę Cię na każdym etapie – od pierwszej rozmowy aż po moment, w którym Twoja ściana zyska duszę.','The process is designed to respect your time and energy. I guide you through every stage — from the first conversation to the moment your wall gains its soul.')}</p></div>${img('process-emblem.svg','', 'class="process-symbol"')}</div><div class="steps">${steps.map(([title,description],i) => `<article class="step">${img(`process-step-${i+1}.svg`,'')}<h3>${title}</h3><p>${description}</p></article>`).join('')}</div></div></section>${contactBand()}`;
  }
  function artCard(p, i) {
    const detailsUrl = ['who-is-hunting','business-darling'].includes(p.id) ? `obrazy-na-zamowienie/${p.id}.html` : `obrazy-na-zamowienie/${p.id}.html`;
    return `<article class="art-card" data-status="${p.status || 'unknown'}" data-index="${i}"><div class="art-mask">${img(p.image,text(p.title))}${p.status === 'archive' ? '<span class="sold-tag">SOLD</span>' : ''}<div class="art-overlay"><h3>${esc(text(p.title))}</h3>${link(detailsUrl,t('Zobacz obraz','View artwork'))}</div></div><div class="art-caption"><h3>${esc(text(p.title))}</h3><p>${p.size || t('Wymiary do potwierdzenia','Dimensions to be confirmed')}${p.status === 'archive' ? ' · SOLD' : ''}</p>${artworkPrice(p) ? `<span class="price">${esc(artworkPrice(p))}</span>` : `<a class="price" href="${href('kontakt.html?artwork='+encodeURIComponent(text(p.title)))}">${p.status === 'archive' ? t('Zamów podobny obraz','Commission a similar work') : t('Zapytaj o cenę','Enquire about price')}</a>`}</div></article>`;
  }
  function paintings() {
    return `<section class="wrap painting-intro">${eyebrow(t('Malarstwo / Magdalena Babicka','Painting / Magdalena Babicka'))}<h1>${esc(text(AOM.paintingIntroduction.heading))}</h1>${paragraphs(AOM.paintingIntroduction.description)}${link('obrazy-na-zamowienie.html#kolekcja',t('Zobacz kolekcję','Explore the collection'))}</section>
      <section class="wrap collection" id="kolekcja"><div class="collection-top"><div>${eyebrow(t('Kolekcja','Collection'))}<h2>${t('Wybrane obrazy','Selected paintings')}</h2></div><div class="filters" role="group" aria-label="${t('Filtruj obrazy','Filter paintings')}">${[['all',t('Wszystkie','All')],['available',t('Dostępne','Available')],['archive',t('Archiwum','Archive')]].map(([filter,label]) => `<button type="button" class="filter" data-art-filter="${filter}" aria-pressed="${filter === 'all'}">${label}</button>`).join('')}</div></div><div class="art-grid">${AOM.paintings.map(artCard).join('')}</div><p class="empty" id="art-empty" hidden>${t('W tej kategorii nie ma obecnie obrazów.','There are currently no paintings in this category.')}</p><div class="collection-more"><button type="button" class="outline" id="more-art">${t('Zobacz całą kolekcję','View the full collection')} <span aria-hidden="true">↓</span></button></div></section>
      <section class="light commission" id="zamowienie"><div class="wrap">${eyebrow(t('Na zamówienie','Commissions'))}<div class="commission-grid"><figure class="commission-image has-artwork">${img(AOM.familyPortrait,t('Portret rodzinny trzech osób w ramie na drewnianej sztaludze','A framed family portrait of three people on a wooden easel'),'width="1254" height="1254"')}<figcaption>${t('Portret rodzinny — przykład zamówienia.','Family portrait — a commission example.')}</figcaption></figure><div><h2>${t('Twój pomysł.<br>Autorski obraz.','Your idea.<br>An original painting.')}</h2><p>${t('Portret, osobisty motyw lub obraz dopasowany do wnętrza — projekt powstaje na podstawie uzgodnionego tematu i formatu.','A portrait, a personal motif or a painting for your interior — each work begins with an agreed subject and format.')}</p><div class="commission-prices"><div><span>${t('Format i technika','Format and medium')}</span><span>${t('Ustalane indywidualnie','Agreed individually')}</span></div><div><span>${t('Wycena','Quote')}</span><span>${t('Po ustaleniu zakresu','After agreeing the scope')}</span></div></div>${link('kontakt.html?project=painting',t('Zapytaj o obraz','Enquire about a painting'))}</div></div></div></section>${testimonials()}<section class="wrap painting-contact">${eyebrow(t('Kontakt','Contact'))}<h2>${t('Znajdź obraz dla siebie.','Find your painting.')}</h2><p>${t('Napisz, która praca Cię zainteresowała, lub opowiedz mi o swoim pomyśle.','Let me know which artwork interests you, or describe a commission you have in mind.')}</p>${email()}</section>`;
  }
  const interiorCategories = {
    residential: ['Wnętrza prywatne','Residential','Interiores residenciales'],
    hospitality: ['Hospitality','Hospitality','Hospitality'],
    'art-design': ['Sztuka i design','Art & Design','Arte y diseño']
  };
  function interiorCard(p, index) {
    const isFlagship=p===spaceBetween && index===0;
    const visual=p.project.hero?.image===p.image?p.project.hero:null;
    const attributes=visual?`width="${visual.width}" height="${visual.height}"`:'';
    const title=esc(text(p.title));
    const summary=p.id==='private-spa-bathroom' ? text([
      'Kameralna łazienka z zabudową na wymiar i miękkim światłem.',
      'An intimate bathroom with bespoke joinery and soft lighting.',
      'Un baño íntimo con mobiliario a medida e iluminación suave.'
    ]) : p===spaceBetween ? text([
      'Autorskie malowidło sufitowe wpisane w architekturę salonu.',
      'An original ceiling painting integrated into the architecture of the living room.',
      'Una pintura de techo de autor integrada en la arquitectura del salón.'
    ]) : '';
    return `<article class="interior-card" data-interior-type="${esc(p.category)}" data-interior-id="${p.id}"><a class="interior-card-link" href="${esc(href(p.projectPage))}"><div class="interior-mask">${img(p.image,visual?text(visual.alt):text(p.title),attributes+(isFlagship?' fetchpriority="high"':''))}</div><div class="interior-card-copy"><div class="interior-card-meta"><span>${String(p.curatedRank).padStart(2,'0')}</span><span>${esc(text(interiorCategories[p.category]))}</span></div><h3>${title}</h3><p>${esc(text(p.id==='living'?p.project.status:p.project.shortStatus))}</p>${summary?'<p>'+esc(summary)+'</p>':''}<span class="interior-card-arrow" aria-hidden="true">→</span></div></a></article>`;
  }
  function interiorCollection(items) {
    return items.slice().sort((a,b)=>a.curatedRank-b.curatedRank).map(interiorCard).join('');
  }
  function projectVisual(visual, className = '', priority = false) {
    const action=visual.kind==='drawing'?t('Powiększ rysunek','Enlarge drawing'):visual.kind==='photo'?t('Powiększ zdjęcie','Enlarge photograph'):t('Powiększ wizualizację','Enlarge visualisation');
    return `<figure class="project-visual ${className}"><button type="button" class="project-image-open" data-project-image="${esc(visual.image)}" aria-label="${esc(action+': '+text(visual.caption))}">${img(visual.image,text(visual.alt),'width="'+visual.width+'" height="'+visual.height+'"'+(priority?' fetchpriority="high"':''))}<span class="project-image-action" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" focusable="false"><path d="M6 18 18 6M6 6h12v12" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></span></button>${visual.kind==='photo'?'<figcaption>'+esc(text(visual.caption))+'</figcaption>':''}</figure>`;
  }
  function photographicProject(p) {
    const project=p.project;
    const request='kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title));
    return `<section class="interior-project-hero photographic-project-hero">${img(project.hero.image,text(project.hero.alt),'class="project-hero-image" width="'+project.hero.width+'" height="'+project.hero.height+'" fetchpriority="high"')}<div class="wrap project-hero-copy">${eyebrow(esc(text(project.status)))}<h1>${esc(text(p.title))}</h1><p class="project-signature">${esc(text(project.tagline))}</p><p class="project-subtitle">${esc(text(project.subtitle))}</p><div class="hero-actions">${link(p.projectPage+'#koncepcja',t('Poznaj projekt','Explore the project'),'outline')}${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></div></section>
      <section class="wrap project-intro${project.arrival?'':' project-intro-text'}" id="koncepcja">${project.arrival?projectVisual(project.arrival,'project-arrival'):''}<div class="project-intro-copy">${eyebrow(t('O projekcie','Project overview'))}<h2>${esc(text(project.introduction.heading))}</h2><div class="project-prose">${paragraphs(project.introduction.body)}</div><dl class="interior-project-facts">${project.facts.map(f=>'<div><dt>'+esc(text(f.label))+'</dt><dd>'+esc(text(f.value))+'</dd></div>').join('')}</dl><p class="project-credit">${esc(text(project.credit))}</p></div></section>
      ${project.sections.map((section,i)=>`<section class="photo-project-section${i%2===0?' light':''}" id="${esc(section.id)}"><div class="wrap"><div class="project-reading"><div>${eyebrow(esc(text(section.eyebrow)))}<h2>${esc(text(section.heading))}</h2></div><div class="project-prose">${paragraphs(section.body)}</div></div>${section.visuals.length?`<div class="photo-project-gallery photo-project-gallery-${section.visuals.length}">${section.visuals.map(v=>projectVisual(v)).join('')}</div>`:''}${section.items?'<ul class="project-scope-list">'+section.items.map(item=>'<li>'+esc(text(item))+'</li>').join('')+'</ul>':''}${section.document?`<p class="project-document"><a class="arrow-link" href="${esc(asset('documents/'+section.document))}" target="_blank" rel="noopener noreferrer">${esc(text(section.documentLabel))} <span aria-hidden="true">↗</span></a></p>`:''}</div></section>`).join('')}
      <section class="wrap project-enquiry">${eyebrow(t('Współpraca','Collaboration'))}<h2>${t('Stwórzmy przestrzeń z własną historią.','Create a space with its own story.')}</h2><div class="hero-actions">${link(request,t('Porozmawiajmy o Twoim wnętrzu','Discuss your interior project'),'outline')}${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></section>`;
  }
  function privateSpaProject(p) {
    const project=p.project, story=project.editorial;
    const section=id=>project.sections.find(item=>item.id===id);
    const before=section('stan-istniejacy'), photos=section('realizacja').visuals;
    const planning=section('planowanie'), drawings=section('dokumentacja');
    const request='kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title));
    return `<article class="spa-project">
      <section class="spa-hero"><div class="spa-hero-copy"><p class="spa-status">${esc(text(project.status))}</p><h1>${esc(text(p.title))}</h1><p class="spa-location">${esc(text(project.subtitle))}</p><p class="spa-role">${esc(text(project.facts[2].value))}</p>${link(p.projectPage+'#koncepcja',t('Poznaj projekt','Explore the project'))}</div>${projectVisual(project.hero,'spa-realisation-cover',true)}</section>
      <section class="wrap spa-section spa-concept" id="koncepcja"><div class="spa-reading"><header><p class="spa-section-index">${text(['Koncepcja','The Concept','El concepto'])}</p><h2>${esc(text(story.concept.heading))}</h2></header><div class="spa-prose">${paragraphs(story.concept.body)}</div></div></section>
      <section class="wrap spa-section spa-before" id="stan-istniejacy"><div class="spa-reading"><h2>${esc(text(['Przed remontem','Before','Antes de la reforma']))}</h2><div class="spa-prose">${paragraphs(before.body)}</div></div><div class="spa-before-gallery">${before.visuals.map(visual=>projectVisual(visual)).join('')}</div></section>
      <section class="light" id="wizja"><div class="wrap spa-section"><div class="spa-reading"><header><p class="spa-section-index">${text(['Wizja projektowa','Design Vision','Visión de diseño'])}</p><h2>${esc(text(story.materiality.heading))}</h2></header><div class="spa-prose">${paragraphs(story.materiality.body)}${paragraphs(story.transformation.body)}</div></div>
        ${projectVisual(planning.visuals[0],'spa-board')}<details class="spa-technical-details" id="dokumentacja"><summary>${esc(text(['Rysunki i dokumentacja wykonawcza','Drawings and construction documentation','Planos y documentación de ejecución']))}<span aria-hidden="true">＋</span></summary><div class="spa-prose spa-documentation-note">${paragraphs(story.technical.body)}</div><p class="spa-technical-links"><a class="arrow-link" href="${esc(asset('documents/'+planning.document))}" target="_blank" rel="noopener noreferrer">${esc(text(planning.documentLabel))} <span aria-hidden="true">↗</span></a></p><div class="spa-documents-grid">${drawings.visuals.map(visual=>projectVisual(visual)).join('')}</div></details>
      </div></section>
      <section class="wrap spa-section" id="realizacja"><h2>${esc(text(['Realizacja','The Realisation','La obra terminada']))}</h2><div class="spa-realisation-gallery">${photos.map(visual=>projectVisual(visual)).join('')}</div></section>
      <section class="wrap project-enquiry"><h2>${esc(text(['Porozmawiajmy o Twoim wnętrzu','Discuss your interior project','Hablemos de tu proyecto de interiorismo']))}</h2><div class="hero-actions">${link(request,t('Napisz wiadomość','Contact me'),'outline')}${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></section></article>`;
  }
  function stillnessProject(p) {
    const project=p.project;
    const request='kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title));
    return `<article class="stillness-project"><div class="wrap stillness-hero">${projectVisual(project.hero,'',true)}</div>
      <section class="wrap stillness-intro"><header>${eyebrow(esc(text(project.status)))}<h1>${esc(text(p.title))}</h1><p class="project-signature">${esc(text(project.subtitle))}</p></header><div class="project-prose">${paragraphs(project.introduction.body)}<p class="project-credit">${esc(text(project.credit))}</p></div></section>
      <div class="wrap stillness-gallery">${project.sections[0].visuals.map(visual=>projectVisual(visual)).join('')}</div>
      <section class="wrap project-enquiry"><h2>${esc(text(['Porozmawiajmy o Twoim wnętrzu','Discuss your interior project','Hablemos de tu proyecto de interiorismo']))}</h2><div class="hero-actions">${link(request,t('Napisz wiadomość','Contact me'),'outline')}${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></section></article>`;
  }
  function apartmentProject(p) {
    const project=p.project;
    const section=id=>project.sections.find(item=>item.id===id);
    const spaces=section('przestrzenie'), development=section('rozwoj-projektu'), existing=section('stan-istniejacy'), scope=section('zakres-projektu');
    const lead=(item,number)=>`<div class="project-reading"><header>${eyebrow(number+' / '+esc(text(item.eyebrow)))}<h2>${esc(text(item.heading))}</h2></header><div class="project-prose">${paragraphs(item.body)}</div></div>`;
    const request='kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title));
    return `<article class="apartment-project"><section class="apartment-hero"><div class="apartment-hero-copy"><p class="apartment-status">${esc(text(project.status))}</p><h1>${esc(text(p.title))}</h1><p class="apartment-signature">${esc(text(project.tagline))}</p><p class="apartment-location">${esc(text(project.subtitle))}</p>${link(p.projectPage+'#koncepcja',t('Poznaj projekt','Explore the project'))}</div>${projectVisual(project.hero,'apartment-hero-visual',true)}</section>
      <section class="wrap apartment-section" id="koncepcja"><div class="project-reading"><header>${eyebrow('01 / '+t('Koncepcja projektu','Project concept'))}<h2>${esc(text(project.introduction.heading))}</h2></header><div class="project-prose">${paragraphs(project.introduction.body)}</div></div><dl class="interior-project-facts apartment-facts">${project.facts.map(f=>'<div><dt>'+esc(text(f.label))+'</dt><dd>'+esc(text(f.value))+'</dd></div>').join('')}</dl></section>
      <section class="wrap apartment-section" id="przestrzenie">${lead(spaces,'02')}<div class="apartment-spaces-gallery">${spaces.visuals.map(visual=>projectVisual(visual)).join('')}</div></section>
      <section class="light apartment-development" id="rozwoj-projektu"><div class="wrap apartment-section"><details class="apartment-technical-details"><summary>${esc(text(project.planLabel))}<span aria-hidden="true">＋</span></summary>${projectVisual(development.visuals[0])}</details></div></section>
      <section class="wrap apartment-section apartment-existing" id="stan-istniejacy"><div><header>${eyebrow('03 / '+esc(text(existing.eyebrow)))}<h2>${esc(text(existing.heading))}</h2></header><div class="project-prose">${paragraphs(existing.body)}</div></div>${projectVisual(existing.visuals[0])}</section>
      <section class="light apartment-responsibilities" id="zakres-projektu"><div class="wrap apartment-section">${lead(scope,'04')}<ul class="apartment-scope">${scope.items.map(item=>'<li>'+esc(text(item))+'</li>').join('')}</ul></div></section>
      <section class="wrap apartment-section apartment-closing"><h2>${esc(text(project.closing.heading))}</h2><div class="project-prose">${paragraphs(project.closing.body)}</div>${link(request,t('Porozmawiajmy o Twoim wnętrzu','Discuss your interior project'),'outline')}<p>${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</p></section></article>`;
  }
  function spisakStudio(p) {
    const project=p.project;
    const section=id=>project.sections.find(item=>item.id===id);
    const daylight=section('swiatlo'), moods=section('trzy-nastroje'), atmosphere=section('atmosfera');
    const photo=(visual,className='',priority=false,caption='')=>`<figure class="studio-photo ${className}" style="--studio-native-width:${visual.width}px"><button class="project-image-open" type="button" data-project-image="${esc(visual.image)}" aria-label="${esc(t('Powiększ zdjęcie','Enlarge photograph')+': '+text(visual.caption))}">${img(visual.image,text(visual.alt),'width="'+visual.width+'" height="'+visual.height+'"'+(priority?' fetchpriority="high"':''))}<span class="studio-zoom" aria-hidden="true">↗</span></button><figcaption>${caption||esc(text(visual.caption))}</figcaption></figure>`;
    const chapter=(number,label,heading)=>`<header class="studio-chapter-heading"><p class="studio-index">${number} / ${esc(text(label))}</p><h2>${esc(text(heading))}</h2></header>`;
    const request='kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title));
    return `<article class="studio-project"><section class="wrap studio-opening" id="koncepcja"><header class="studio-cover-title"><p class="studio-index">${esc(text(project.opening.label))}</p><h1>${text(p.title).split(' ').map(word=>'<span>'+esc(word)+'</span>').join(' ')}</h1></header>${photo(project.hero,'studio-overview',true)}<div class="studio-opening-copy"><p class="studio-tagline">${esc(text(project.tagline))}</p><div class="studio-prose">${paragraphs(project.opening.body)}</div><p class="studio-location">${esc(text(project.location))}</p><p class="studio-role">${esc(text(project.status))}</p>${link(p.projectPage+'#swiatlo',t('Odkryj studio','Explore the studio'))}</div></section>
      <section class="wrap studio-light-chapter" id="swiatlo">${photo(daylight.visuals[0],'studio-portrait')}<div class="studio-light-copy">${chapter('01',daylight.eyebrow,daylight.heading)}<div class="studio-prose">${paragraphs(daylight.body)}</div></div></section>
      <section class="studio-moods" id="trzy-nastroje"><div class="wrap"><div class="studio-moods-intro">${chapter('02',moods.eyebrow,moods.heading)}<div class="studio-prose">${paragraphs(moods.body)}</div></div><div class="studio-mood-grid">${moods.visuals.map((visual,i)=>photo(visual,'studio-mood studio-mood-'+i,false,`<span class="studio-set-number">0${i+1}</span><h3>${esc(text(moods.moods[i].name))}</h3><p>${esc(text(moods.moods[i].description))}</p>`)).join('')}</div></div></section>
      <section class="wrap studio-atmosphere" id="atmosfera"><div class="studio-atmosphere-intro">${chapter('03',atmosphere.eyebrow,atmosphere.heading)}<div class="studio-prose">${paragraphs(atmosphere.body)}</div></div><div class="studio-detail-grid">${photo(atmosphere.visuals[0],'studio-botanical')}${photo(atmosphere.visuals[1],'studio-warm-detail')}</div></section>
      <section class="studio-contribution" id="kierunek-kreatywny"><div class="wrap studio-contribution-grid">${chapter('04',project.contribution.eyebrow,project.contribution.heading)}<div><p class="studio-byline">${esc(text(project.contribution.byline))}</p><div class="studio-prose">${paragraphs(project.contribution.body)}</div><ul class="studio-scope">${project.contribution.scope.map(item=>'<li>'+esc(text(item))+'</li>').join('')}</ul>${link(request,esc(text(project.contribution.cta)),'outline')}<p class="studio-back">${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</p></div></div></section></article>`;
  }
  function ceremonialArrival(p) {
    const project=p.project, directions=project.sections[0];
    const request='kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title));
    return `<article class="arrival-project"><section class="arrival-hero"><div class="arrival-hero-copy"><p class="arrival-index">${esc(text(project.status))}</p><h1>${esc(text(p.title))}</h1><p class="arrival-subtitle">${esc(text(project.subtitle))}</p><p class="arrival-teaser">${esc(text(project.opening.teaser))}</p><p class="arrival-credit">${esc(text(project.credit))}</p><p class="arrival-location">${esc(text(project.location))}</p>${link(p.projectPage+'#trzy-interpretacje',t('Zobacz trzy propozycje','Explore the three proposals'))}</div>${projectVisual(project.hero,'arrival-hero-visual',true)}</section>
      <section class="wrap arrival-introduction" id="koncepcja"><header><p class="arrival-index">01 / ${esc(text(project.tagline))}</p><h2>${esc(text(project.introduction.heading))}</h2></header><div class="arrival-introduction-copy"><div class="project-prose">${paragraphs(project.introduction.body)}</div></div></section>
      <section class="arrival-directions" id="trzy-interpretacje"><div class="wrap"><header class="arrival-directions-heading"><p class="arrival-index">02 / ${t('Kierunki koncepcji','Concept directions')}</p><h2>${esc(text(directions.heading))}</h2><div class="project-prose">${paragraphs(directions.intro)}</div></header><div class="arrival-triptych">${directions.visuals.map((visual,i)=>`<div class="arrival-proposal arrival-proposal-${i+1}">${projectVisual(visual)}<div class="arrival-proposal-copy"><span class="arrival-proposal-number">0${i+1}</span><h3>${esc(text(directions.proposals[i].title))}</h3><div class="project-prose">${paragraphs(directions.proposals[i].body)}</div></div></div>`).join('')}</div></div></section>

      <section class="arrival-authorship" id="zakres-i-wspolpraca"><div class="wrap arrival-authorship-grid"><header><p class="arrival-index">03 / ${t('Zakres i współpraca','Scope and collaboration')}</p><h2>${esc(text(project.contribution.heading))}</h2></header><div><p class="arrival-credit">${esc(text(project.credit))}</p><p class="arrival-byline">${esc(text(project.contribution.byline))}</p><div class="project-prose">${paragraphs(project.contribution.body)}</div><ul class="arrival-scope">${project.contribution.scope.map(item=>'<li>'+esc(text(item))+'</li>').join('')}</ul>${link(request,esc(text(project.contribution.cta)),'outline')}<p class="arrival-back">${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</p></div></div></section></article>`;
  }
  function theSpaceBetween(p) {
    const project=p.project, copy=project.editorial, [fresco,perspective,material,closing]=project.sections[0].visuals;
    const translated=key=>esc(copy[key][lang]);
    return `<article class="space-project"><section class="space-opening" aria-labelledby="space-title"><div class="wrap space-opening-index"><span>${translated('category')}</span><span>Art of Meaning</span></div>${projectVisual(project.hero,'space-hero',true)}</section>
      <section class="wrap space-manifesto" id="koncepcja"><header><p class="space-index">01 / The Space Between</p><h1 id="space-title">${translated('title')}</h1><p class="space-subtitle">${translated('subtitle')}</p></header><div class="space-manifesto-copy"><p class="space-lead">${translated('heroLead')}</p><p class="space-body">${translated('intro')}</p><p class="space-credit">${esc(project.credit)}</p></div></section>
      <section class="space-art" id="malowidlo"><div class="wrap"><p class="space-index">02 / ${translated('artSectionTitle')}</p>${projectVisual(fresco,'space-fresco')}<blockquote class="space-statement"><p>${translated('statement')}</p></blockquote><div class="space-art-reading"><h2>${translated('artSectionTitle')}</h2><p class="space-body">${translated('artSection')}</p></div></div></section>
      <section class="space-perspective" aria-label="${esc(text(perspective.caption))}">${projectVisual(perspective)}</section>
      <section class="wrap space-materials" id="materialy">${projectVisual(material,'space-material-portrait')}<div class="space-material-copy"><p class="space-index">03 / The Space Between</p><h2>${translated('materialsTitle')}</h2><p class="space-body">${translated('materials')}</p></div></section>
      <section class="space-closing" id="dialog"><div class="space-final-visual">${projectVisual(closing)}</div><div class="wrap space-closing-copy"><header><p class="space-index">04 / Art of Meaning</p><h2>${translated('closingTitle')}</h2></header><div><p class="space-body">${translated('closing')}</p><p class="space-credit">${esc(project.credit)}</p></div></div><div class="wrap space-return">${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></section></article>`;
  }
  function lightAndMatter(p) {
    const project=p.project, dressing=project.sections[0];
    return `<article class="matter-project"><header class="wrap matter-title"><p class="matter-index">${esc(text(project.status))}</p><h1>${esc(text(p.title))}</h1></header><div class="matter-opening">${projectVisual(project.hero,'matter-hero',true)}</div><section class="wrap matter-reading" id="koncepcja"><h2>${esc(text(project.introduction.heading))}</h2><div class="project-prose">${paragraphs(project.introduction.body)}</div></section><section class="wrap matter-dressing" id="garderoba"><header><p class="matter-index">02 / ${esc(text(dressing.visuals[0].caption))}</p><h2>${esc(text(dressing.heading))}</h2><div class="project-prose">${paragraphs(dressing.body)}</div></header>${projectVisual(dressing.visuals[0])}</section><div class="wrap matter-links">${link('kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title)),t('Porozmawiajmy o Twoim wnętrzu','Discuss your interior project'),'outline')}${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></article>`;
  }
  const heatLabels = {
    play: ['Odtwórz','Play','Reproducir'],
    pause: ['Wstrzymaj','Pause','Pausar'],
    seek: ['Pozycja filmu','Video position','Posición del vídeo'],
    mute: ['Wycisz','Mute','Silenciar'],
    unmute: ['Włącz dźwięk','Unmute','Activar sonido'],
    error: ['Nie udało się odtworzyć filmu.','The video could not be played.','No se pudo reproducir el vídeo.'],
    enlarge: ['Powiększ wizualizację','Enlarge visualisation','Ampliar visualización'],
    previous: ['Poprzednie zdjęcie','Previous image','Imagen anterior'],
    next: ['Następne zdjęcie','Next image','Imagen siguiente']
  };
  function artisHeatProject(p) {
    const project=p.project, copy=project.copy, video=project.introVideo;
    const film=video.src
      ? `<video playsinline preload="metadata" width="576" height="1024" poster="${esc(asset('images/'+video.poster))}" aria-label="${esc(text(project.headline))}"><source src="${esc(asset(video.src))}" type="video/mp4"></video><div class="heat-film-controls"><button type="button" data-heat-play><span aria-hidden="true">▷</span><span class="heat-control-label">${text(heatLabels.play)}</span></button><input data-heat-seek type="range" min="0" max="0" step="0.1" value="0" aria-label="${text(heatLabels.seek)}" disabled><button type="button" data-heat-sound>${text(heatLabels.mute)}</button></div><p class="heat-film-error" role="status" hidden>${text(heatLabels.error)}</p>`
      : img(video.poster,text(project.hero.alt),'width="576" height="1024" fetchpriority="high"');
    const gallery=project.sections[0].visuals.map((visual,i)=>`<figure class="heat-gallery-item${i===0?' heat-gallery-wide':''}"><button type="button" class="heat-gallery-image" data-heat-photo="${i}" aria-label="${esc(text(heatLabels.enlarge)+': '+text(visual.caption))}">${img(visual.image,text(visual.alt),`width="${visual.width}" height="${visual.height}"`)}</button><figcaption>${esc(text(visual.caption))}</figcaption></figure>`).join('');
    return `<article class="heat-project"><section class="wrap heat-opening" id="koncepcja"><div class="heat-film">${film}</div><header class="heat-opening-copy"><p class="heat-partnership">${esc(project.subtitle)}</p><h1>${esc(text(project.headline))}</h1><p class="heat-lead">${esc(text(copy.lead))}</p></header></section><section class="wrap heat-collection" id="kolekcja" aria-label="${text(['Galeria ArtisHeat','ArtisHeat gallery','Galería ArtisHeat'])}"><div class="heat-gallery">${gallery}</div></section><section class="heat-functions"><div class="wrap"><h2>${esc(text(copy.functionsTitle))}</h2><div class="heat-functions-grid">${copy.functions.map((item,i)=>`<div><p class="heat-index">0${i+1}</p><h3>${esc(text(item.title))}</h3><p>${esc(text(item.body))}</p></div>`).join('')}</div></div></section><section class="heat-collaboration"><div class="wrap heat-collaboration-grid"><div><h2>${esc(text(copy.roleTitle))}</h2><div class="project-prose">${paragraphs(copy.roleBody)}</div><a class="arrow-link" href="${esc(project.partner.website)}" target="_blank" rel="noopener noreferrer">${esc(project.partner.name)} <span aria-hidden="true">→</span></a></div><div><h2>${esc(text(copy.processTitle))}</h2><ol class="heat-process">${copy.process.map(item=>'<li>'+esc(text(item))+'</li>').join('')}</ol></div></div></section><section class="wrap heat-enquiry"><div><p class="heat-index">${esc(text(copy.priceLabel))}</p><p class="heat-price">${new Intl.NumberFormat({pl:'pl-PL',en:'en-GB',es:'es-ES'}[lang],{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:0}).format(project.pricing.compositionFrom)}</p><p class="heat-price-note">${esc(text(copy.priceNote))}</p></div><div class="heat-enquiry-links">${link('kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title)),esc(text(copy.cta)),'outline')}<a class="arrow-link" href="${esc(asset(project.offer.path))}" target="_blank" rel="noopener noreferrer">${esc(text(project.offer.label))} <span aria-hidden="true">↓</span></a>${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></section></article>`;
  }
  function natureInRelief(p) {
    const project=p.project, copy=project.copy, video=project.introVideo;
    const filmRatio=/^\d+:\d+$/.test(video.aspectRatio)?video.aspectRatio.replace(':','/'):'9/16';
    const film=video.src
      ? `<video controls playsinline preload="metadata" poster="${esc(asset('images/'+video.poster))}" aria-label="${esc(text(p.title))}"><source src="${esc(/^https?:\/\//.test(video.src)?video.src:asset(video.src))}" type="video/mp4"></video>`
      : img(video.poster,text(project.hero.alt),'width="'+project.hero.width+'" height="'+project.hero.height+'" fetchpriority="high"');
    return `<article class="nature-project"><header class="wrap nature-title"><p class="nature-index">${esc(text(project.status))}</p><h1>${esc(text(p.title))}</h1><p class="nature-subtitle">${esc(text(project.subtitle))}</p></header><section class="wrap nature-introduction" id="koncepcja"><div><p class="nature-lead">${esc(text(copy.lead))}</p><div class="project-prose">${paragraphs(copy.intro)}</div><p class="nature-credit">${esc(text(project.credit))}</p></div><figure class="nature-film" style="aspect-ratio:${filmRatio}">${film}</figure></section><section class="nature-idea"><div class="wrap nature-idea-grid"><h2>${esc(text(copy.ideaTitle))}</h2><div class="project-prose">${paragraphs(copy.idea)}</div></div></section><section class="wrap nature-collection" id="kolekcja"><div class="nature-gallery">${project.sections[0].visuals.map((visual,i)=>`<div class="nature-view nature-view-${i+1}">${projectVisual(visual)}<h3>${esc(text(visual.caption))}</h3></div>`).join('')}</div></section><section class="nature-closing"><div class="wrap nature-closing-grid"><h2>${esc(text(copy.applicationsTitle))}</h2><div><div class="project-prose">${paragraphs(copy.applications)}</div><div class="nature-links">${link('kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title)),esc(text(copy.cta)),'outline')}${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></div></div></section></article>`;
  }
  function designComparison(fullFrame = true) {
    const study=midnightGarden.project.comparison;
    return `<section class="light comparison-section${fullFrame?' project-comparison':''}" id="studium-sufitu"><div class="wrap">${eyebrow(t('Sztuka zmienia wnętrze','Art transforms a space'))}<h2>${t('Ta sama przestrzeń. Inny wymiar.','The same space. A different dimension.')}</h2><p>Midnight Garden — ${t('Zobacz, jak autorska dekoracja zmienia odbiór wnętrza.','Explore how original artwork changes the experience of an interior.')}</p><div class="comparison"><div class="comparison-layer">${img(study.before.image,text(study.before.alt),'width="'+study.before.width+'" height="'+study.before.height+'"')}</div><div class="comparison-layer after">${img(study.after.image,text(study.after.alt),'width="'+study.after.width+'" height="'+study.after.height+'"')}</div><span class="comparison-label left">${esc(text(study.before.caption))}</span><span class="comparison-label right">${esc(text(study.after.caption))}</span><div class="comparison-divider"><span aria-hidden="true">↔</span></div><label class="sr-only" for="comparison-range">${t('Przesuń granicę porównania','Move the comparison divider')}</label><input id="comparison-range" type="range" min="0" max="100" value="50" aria-valuetext="50%"></div></div></section>`;
  }
  function interiorProject(p) {
    if(!p)return `<section class="wrap section"><h1>${t('Nie znaleziono pracy','Artwork not found')}</h1>${link('wnetrza.html',t('Wróć do wnętrz','Back to interiors'))}</section>`;
    if(p===stillness)return stillnessProject(p);
    if(p.id==='private-spa-bathroom')return privateSpaProject(p);
    if(p.project.kind==='apartment-editorial')return apartmentProject(p);
    if(p.project.kind==='studio-editorial')return spisakStudio(p);
    if(p.project.kind==='arrival-study')return ceremonialArrival(p);
    if(p.project.kind==='fresco-editorial')return theSpaceBetween(p);
    if(p.project.kind==='light-matter')return lightAndMatter(p);
    if(p.project.kind==='artisheat')return artisHeatProject(p);
    if(p.project.kind==='nature-relief')return natureInRelief(p);
    if(['photography','study'].includes(p.project.kind))return photographicProject(p);
    const project=p.project;
    const request='kontakt.html?project=interior&artwork='+encodeURIComponent(text(p.title));
    return `<section class="interior-project-hero">${img(project.hero.image,text(project.hero.alt),'class="project-hero-image" width="'+project.hero.width+'" height="'+project.hero.height+'" fetchpriority="high"')}<div class="hero-shade"></div><div class="wrap project-hero-copy">${eyebrow(esc(text(project.status)))}<h1>${esc(text(p.title))}</h1><p class="project-signature">${esc(text(project.tagline))}</p><p class="project-subtitle">${esc(text(project.subtitle))}</p><div class="hero-actions">${link(p.projectPage+'#koncepcja',t('Poznaj projekt','Explore the project'),'outline')}${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</div></div></section>
      <section class="wrap project-intro" id="koncepcja">${projectVisual(project.arrival,'project-arrival')}<div class="project-intro-copy">${eyebrow(t('Koncepcja projektu','Project concept'))}<h2>${esc(text(project.introduction.heading))}</h2><div class="project-prose">${paragraphs(project.introduction.body)}</div><dl class="interior-project-facts">${project.facts.map(f=>'<div><dt>'+esc(text(f.label))+'</dt><dd>'+esc(text(f.value))+'</dd></div>').join('')}</dl></div></section>
      <section class="light project-art"><div class="wrap project-reading"><div>${eyebrow(t('Autorskie malowidło','Bespoke ceiling art'))}<h2>${esc(text(project.art.heading))}</h2></div><div class="project-prose">${paragraphs(project.art.body)}</div></div></section>
      <section class="wrap project-materials" id="wizualizacje">${projectVisual(project.materialVisual)}<div>${eyebrow(t('Materiały i światło','Materials and light'))}<h2>${esc(text(project.materials.heading))}</h2><div class="project-prose">${paragraphs(project.materials.body)}</div></div></section>
      <section class="wrap project-landscape"><div class="project-reading"><h2>${esc(text(project.landscape.heading))}</h2><div class="project-prose">${paragraphs(project.landscape.body)}</div></div>${projectVisual(project.landscapeVisual)}</section>
      ${designComparison(true)}
      <section class="wrap project-enquiry">${eyebrow(t('Współpraca','Collaboration'))}<h2>${t('Stwórzmy przestrzeń z własną historią.','Create a space with its own story.')}</h2><p>${t('Projekt wnętrza lub autorskie malowidło — porozmawiajmy o kierunku Twojego projektu.','An interior concept or bespoke artwork — discuss the direction of your project.')}</p><div class="hero-actions">${link(request,t('Porozmawiajmy o Twoim wnętrzu','Discuss your interior project'),'outline')}${link('kontakt.html?project=mural&artwork='+encodeURIComponent(text(p.title)),t('Zapytaj o malowidło','Enquire about bespoke ceiling art'))}</div><p>${link('wnetrza.html#portfolio',t('Wróć do wnętrz','Back to interiors'))}</p></section>`;
  }
  function interiors() {
    const filters=[['selected',t('Wybrane','Selected')],['all',t('Wszystkie','All')],...Object.entries(interiorCategories).map(([key,label])=>[key,text(label)])];
    return `<section class="wrap interiors-opening"><h1>${esc(text(['Wnętrza, którym sztuka nadaje znaczenie.','Interiors shaped by art.','Interiores que cobran sentido a través del arte.']))}</h1><p>${esc(text(['Projektuję wnętrza prywatne i przestrzenie hospitality, łącząc architekturę wnętrz z autorskim kierunkiem artystycznym.','I design private interiors and hospitality spaces, combining interior architecture with original art direction.','Diseño viviendas y espacios de hostelería que combinan la arquitectura de interiores con una dirección artística de autor.']))}</p></section>
      <section class="wrap interior-portfolio" id="portfolio" aria-label="Portfolio"><div class="filters editorial-filters" role="group" aria-label="${t('Filtruj wnętrza','Filter interiors')}">${filters.map(([filter,label]) => `<button type="button" class="filter" data-interior-filter="${filter}" aria-pressed="${filter === initialInteriorFilter}" aria-controls="interior-projects">${esc(label)}</button>`).join('')}</div><div class="interior-grid" id="interior-projects" data-filter="${initialInteriorFilter}">${interiorCollection(filteredInteriors(initialInteriorFilter))}</div><div class="portfolio-more"><button type="button" class="arrow-link" id="interior-all" ${initialInteriorFilter==='selected'?'':'hidden'}>${esc(text(['Zobacz wszystkie projekty','View all projects','Ver todos los proyectos']))} <span aria-hidden="true">→</span></button></div></section>
      <div id="selected-comparison" ${initialInteriorFilter==='selected'?'':'hidden'}>${designComparison()}</div>
      <section class="light"><div class="wrap interior-cta"><div><h2>${esc(text(['Stwórzmy przestrzeń, która ma znaczenie.','Let’s create a space with meaning.','Creemos un espacio con significado.']))}</h2><p>${esc(text(['Wnętrza prywatne, hospitality i autorski kierunek artystyczny dopasowany do charakteru miejsca.','Private interiors, hospitality and original art direction tailored to the character of each place.','Viviendas, hostelería y dirección artística de autor adaptada al carácter de cada lugar.']))}</p></div>${link('kontakt.html?project=interior',esc(text(['Porozmawiajmy o projekcie','Let’s discuss your project','Hablemos de tu proyecto'])),'outline')}</div></section>`;
  }
  function field(name,label,type='text',required=false,full=false) {
    return `<label class="field ${full?'full':''}" for="${name}"><span>${label}${required?' *':''}</span><input id="${name}" name="${name}" type="${type}" ${required?'required':''} maxlength="${name==='email'?'254':'180'}" autocomplete="${({firstName:'given-name',lastName:'family-name',email:'email',company:'organization'})[name]||'off'}"></label>`;
  }

  function activationPanel() {
    if (page !== 'contact' || new URL(location.href).searchParams.get('activate') !== '1') return '';
    return '<section class="wrap activation-panel"><h2>'+t('Jednorazowa aktywacja formularza','One-time form activation')+'</h2><p>'+t('Panel dla właścicielki strony. Przycisk wyśle prośbę aktywacyjną do FormSubmit dla contact@artofmeaning.art. Następnie otwórz wiadomość w tej skrzynce i potwierdź adres. To nie jest potwierdzenie dostarczenia zapytania klienta.','Website owner setup. This button requests FormSubmit activation for contact@artofmeaning.art. Open that inbox and confirm the address. This is not confirmation of a customer enquiry being delivered.')+'</p><form method="post" action="'+esc(AOM.contact.endpoint.replace('/ajax/','/'))+'"><input type="hidden" name="name" value="Art of Meaning — activation"><input type="hidden" name="email" value="contact@artofmeaning.art"><input type="hidden" name="message" value="Please activate the Art of Meaning contact form for contact@artofmeaning.art."><input type="hidden" name="_subject" value="Art of Meaning — form activation"><input type="hidden" name="_next" value="'+esc(href('kontakt.html'))+'"><button type="submit" class="outline">'+t('Wyślij prośbę o aktywację','Request activation')+' →</button></form></section>';
  }
  function contact() {
    return `<section class="light"><div class="wrap contact-main"><div>${eyebrow(t('Kontakt','Contact'))}<h1>${t('Porozmawiajmy<br>o Twoim<br>projekcie.','Discuss<br>your<br>project.')}</h1><p class="intro">${t('Planujesz mural, autorski obraz lub projekt wnętrza? Opowiedz mi o swoim pomyśle — wspólnie ustalimy zakres współpracy.','Planning a mural, an original painting or an interior? Share your ideas so we can establish the scope of your project.')}</p><div class="contact-direct">${eyebrow(t('Napisz bezpośrednio','Write directly'))}${email()}<a href="tel:${AOM.phone}">+48 533 128 055</a><p>${t('Polska i Hiszpania · współpraca zdalna','Poland and Spain · remote collaboration')}</p></div><div class="contact-advice"><strong>${t('Nie wiesz, od czego zacząć?','Not sure where to begin?')}</strong><p>${t('Możemy zacząć od konsultacji i określenia kierunku projektu.','We can start with a consultation and establish the direction of your project.')}</p></div>${socials()}</div><form class="contact-form" id="contact-form" method="post" action="${esc(AOM.contact.endpoint.replace('/ajax/','/'))}"><h2>${t('Opowiedz mi o swoim pomyśle','Describe your project')}</h2><div class="form-grid">${field('firstName',t('Imię','First name'),'text',true)}${field('lastName',t('Nazwisko','Last name'))}${field('email',t('E-mail','Email'),'email',true,true)}${field('company',t('Firma (opcjonalnie)','Company (optional)'),'text',false,true)}<label class="field full" for="project"><span>${t('Rodzaj projektu','Project type')} *</span><select id="project" name="project" required><option value="">${t('Wybierz usługę','Choose a service')}</option><option value="mural">${t('Mural / malowanie sufitu','Mural / ceiling painting')}</option><option value="painting">${t('Obraz / portret na zamówienie','Painting / commissioned portrait')}</option><option value="interior">${t('Projekt wnętrza','Interior design')}</option><option value="consultation">${t('Konsultacja','Consultation')}</option></select></label>${field('location',t('Lokalizacja projektu','Project location'))}${field('budget',t('Budżet (opcjonalnie)','Budget (optional)'))}<label class="field full" for="message"><span>${t('Wiadomość','Message')} *</span><textarea id="message" name="message" required maxlength="6000" placeholder="${t('Opisz pomysł, przestrzeń i planowany termin.','Describe your idea, space and proposed timeline.')}"></textarea></label></div><div class="form-trap" aria-hidden="true"><label for="website-field">Website<input id="website-field" name="_honey" tabindex="-1" autocomplete="off"></label></div><p class="form-meta">${t('* Pola wymagane. Odpowiem na podany adres e-mail.','* Required fields. I will reply to the email address you provide.')}<br>${t('Informacje o przetwarzaniu danych znajdziesz w','Read about data processing in the')} <a href="${href('polityka-prywatnosci.html')}">${t('Polityce prywatności','Privacy policy')}</a>.</p><div class="form-action"><button class="solid" type="submit">${t('Wyślij zapytanie','Send enquiry')} <span aria-hidden="true">→</span></button></div><div id="form-status" class="form-status" role="status" aria-live="polite"></div></form></div></section>`;
  }
  function muralDetailHero(m) {
    return `<section class="mural-detail-hero" aria-labelledby="mural-project-title">${backgroundVideo(m.video,m.image)}<div class="wrap mural-detail-hero-copy">${eyebrow(text(m.type))}<h1 id="mural-project-title">${esc(text(m.title))}</h1><div class="hero-actions"><button type="button" class="outline video-open" data-mural="${m.id}">▷ ${t('Zobacz pełny film na YouTube','Watch the full film on YouTube')}</button></div></div></section>`;
  }
  function detail(id) {
    const mural = AOM.murals.find(m => m.id === id);
    const painting = AOM.paintings.find(p => p.id === id);
    const p = mural || painting;
    if (!p) return `<section class="wrap section"><h1>${t('Nie znaleziono pracy','Artwork not found')}</h1>${link('index.html',t('Wróć do portfolio','Back to portfolio'))}</section>`;
    const back = mural ? 'murale.html#realizacje' : 'obrazy-na-zamowienie.html#kolekcja';
    const detailLinks = `${link('kontakt.html?artwork='+encodeURIComponent(text(p.title)),t('Zapytaj o pracę','Enquire about this work'))}<p>${link(back,t('Wróć do kolekcji','Back to the collection'))}</p>`;
    return `${mural?muralDetailHero(mural):''}<section class="wrap detail${mural?' mural-detail':''}"><div class="detail-grid">${img(p.image,text(p.title),'class="detail-image"')}<div>${eyebrow(mural?t('O realizacji','About the project'):(p.size||t('Malarstwo','Painting')))}${mural?`<h2>${t('Historia tego miejsca.','The story of this place.')}</h2>`:`<h1>${esc(text(p.title))}</h1>`}${!mural && artworkPrice(p) ? `<p class="detail-price">${esc(artworkPrice(p))}</p>` : ''}<div class="detail-copy">${p.description?paragraphs(p.description):'<p>'+t('Opis tej pracy zostanie uzupełniony. Jeśli obraz Cię zainteresował, napisz do mnie.','The description for this artwork is forthcoming. Please contact me for further information.')+'</p>'}</div>${mural?'':`<p>${p.status==='archive'?t('SOLD — praca archiwalna.','SOLD — archive work.'):t('Obraz dostępny.','Available painting.')} ${p.status==='archive'?t('Możesz zapytać o indywidualne zamówienie.','You can enquire about a bespoke commission.'):artworkPrice(p)?'':t('Zapytaj o cenę.','Enquire about price.')}</p>${detailLinks}`}</div></div>${mural?`<div class="detail-gallery">${mural.gallery.map((image,i)=>img(image,text(mural.title)+' — '+t('detal','detail')+' '+(i+1))).join('')}</div>${muralFacts(mural)}${detailLinks}`:''}${p.testimonial?reviewMarkup(p.testimonial):''}${mural?`<p><a class="arrow-link" href="${mural.youtube}" target="_blank" rel="noopener noreferrer">${t('Otwórz film na YouTube','Open the film on YouTube')} <span aria-hidden="true">→</span></a></p><p><a class="arrow-link" href="${esc(AOM.youtubePlaylists)}" target="_blank" rel="noopener noreferrer">${t('Więcej filmów i playlist','More films and playlists')} <span aria-hidden="true">→</span></a></p>`:''}</section>`;
  }
  function privacy() {
    return `<section class="wrap legal"><h1>${t('Polityka prywatności','Privacy policy')}</h1><p>${t('Administratorem danych jest Magdalena Babicka, Art of Meaning. Kontakt:','The data controller is Magdalena Babicka, Art of Meaning. Contact:')} ${email()}.</p><h2>${t('Kontakt przez tę stronę','Contact through this website')}</h2><p>${t('Formularz na stronie Kontakt przekazuje podane dane do usługi FormSubmit w celu wysłania wiadomości na contact@artofmeaning.art. Przekazywane są imię, nazwisko, adres e-mail, treść zapytania oraz pozostałe dobrowolnie uzupełnione pola. Dane służą obsłudze zapytania; nie są zapisywane przez tę stronę w pamięci przeglądarki. Komunikat potwierdza przyjęcie zgłoszenia przez usługę wysyłkową, nie odczytanie wiadomości przez odbiorcę.','The Contact form passes the data you provide to FormSubmit to send a message to contact@artofmeaning.art. This includes your name, email address, enquiry and any optional fields you complete. The information is used to respond to your enquiry; this website does not store it in browser storage. The confirmation acknowledges acceptance by the sending service, not that the recipient has read the email.')}</p><h2>${t('Serwisy zewnętrzne','External services')}</h2><p>${t('Odnośniki do YouTube i profili społecznościowych prowadzą do odrębnych serwisów. Ich zasady przetwarzania danych obowiązują po przejściu na te strony. Czcionki, obrazy i filmy tej wersji są przechowywane lokalnie; krótkie ujęcia w tle odtwarzają się lokalnie. Pełny odtwarzacz YouTube w trybie rozszerzonej prywatności jest ładowany dopiero po kliknięciu przycisku filmu. Wtedy nawiązywane jest połączenie z YouTube; można również wybrać wersję lokalną.','Links to YouTube and social profiles lead to separate services. Their data policies apply when you visit them. Fonts, images and films in this version are hosted locally; short background clips play locally. The full YouTube player uses privacy-enhanced mode and is loaded only after you click a film button. This connects to YouTube; a local version is also available.')}</p><h2>${t('Dokument źródłowy','Source document')}</h2><p>${t('Pełną dotychczasową politykę prywatności z przekazanego eksportu znajdziesz poniżej. Dokument jest w języku polskim i wymaga przeglądu przed publikacją zmienionej strony.','The full existing privacy policy from the supplied export is linked below. It is in Polish and needs review before the updated website is published.')}</p><p><a href="${asset('documents/privacy-policy-pl.html')}">${t('Otwórz dotychczasową politykę prywatności (PL)','Open the existing privacy policy (Polish)')}</a></p></section>`;
  }
  const titles = {home:t('Portfolio','Portfolio'),murals:t('Murale','Murals'),interiors:t('Wnętrza','Interiors'),paintings:t('Malarstwo','Paintings'),contact:t('Kontakt','Contact'),privacy:t('Polityka prywatności','Privacy policy')};
  document.documentElement.lang = lang;
  document.title = (activeProject ? text(activeProject.project.seoTitle) : page.startsWith('detail:') ? text([...AOM.murals,...AOM.paintings].find(x=>x.id===page.slice(7))?.title)||'Art of Meaning' : titles[page]) + ' — Art of Meaning';
  const description = t('Art of Meaning by Magdalena Babicka — autorskie murale, obrazy i projektowanie wnętrz.','Art of Meaning by Magdalena Babicka — original murals, paintings and interior design.');
  const interiorDescription = [
    'Portfolio wnętrz Magdaleny Babickiej. Wnętrza prywatne, hospitality i autorski kierunek artystyczny Art of Meaning.',
    'Magdalena Babicka’s interior design portfolio. Private interiors, hospitality and original art direction by Art of Meaning.',
    'Portfolio de interiorismo de Magdalena Babicka. Viviendas, hostelería y dirección artística de Art of Meaning.'
  ];
  document.querySelector('meta[name="description"]').content = activeProject
    ? text(activeProject.project.seoDescription)
    : page==='interiors' ? text(interiorDescription) : description;
  if(['fresco-editorial','stillness-editorial'].includes(activeProject?.project.kind)){
    const socialMetadata={'og:title':document.title,'og:description':text(activeProject.project.seoDescription),'og:image':asset('images/'+activeProject.image),'og:image:alt':text(activeProject.project.hero.alt),'og:locale':({pl:'pl_PL',en:'en_GB',es:'es_ES'})[lang]};
    for(const [property,content] of Object.entries(socialMetadata))document.querySelector('meta[property="'+property+'"]').content=content;
  }
  const renderers = {home,murals,interiors,paintings,contact,privacy};
  document.getElementById('app').innerHTML = header()+`<main id="main">${page.startsWith('project:')?interiorProject(activeProject):page.startsWith('detail:')?detail(page.slice(7)):(renderers[page]||home)()}${activationPanel()}</main>`+footer()+`<dialog class="art-dialog" id="media-dialog" aria-labelledby="dialog-title"><button type="button" class="dialog-close" aria-label="${t('Zamknij','Close')}">×</button><div id="dialog-content"></div></dialog>`;
  const menuButton=document.querySelector('.menu-toggle');
  const mainNav=document.getElementById('main-nav');
  function closeMenu(){mainNav.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent=t('Menu','Menu');}
  menuButton.addEventListener('click',()=>{const open=mainNav.classList.toggle('is-open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?t('Zamknij','Close'):t('Menu','Menu');});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mainNav.classList.contains('is-open')){closeMenu();menuButton.focus();}});
  document.addEventListener('click',e=>{if(!mainNav.contains(e.target)&&!menuButton.contains(e.target))closeMenu();});
  mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.background-video').forEach(video=>{
    const section=video.closest('section');const pause=section.querySelector('.video-pause');const sound=section.querySelector('.video-sound');
    function update(){pause.textContent=video.paused?'▷':'Ⅱ';pause.setAttribute('aria-label',video.paused?t('Odtwórz film','Play video'):t('Wstrzymaj film','Pause video'));}
    if(reduced.matches){video.autoplay=false;video.pause();}
    pause.addEventListener('click',()=>{if(video.paused)video.play().catch(()=>update());else video.pause();});
    sound.addEventListener('click',()=>{video.muted=!video.muted;sound.setAttribute('aria-pressed',String(!video.muted));sound.setAttribute('aria-label',video.muted?t('Włącz dźwięk','Unmute video'):t('Wyłącz dźwięk','Mute video'));sound.textContent=video.muted?'♪':'♫';});
    video.addEventListener('play',update);video.addEventListener('pause',update);update();
  });
  const artCards=[...document.querySelectorAll('.art-card')];let artFilter='all',allArt=false;
  function filterArt(){let count=0;for(const card of artCards){const match=artFilter==='all'||card.dataset.status===artFilter;card.hidden=!match||(!allArt&&artFilter==='all'&&count>=4);if(match)count++;}const more=document.getElementById('more-art');if(more)more.closest('.collection-more').hidden=allArt||artFilter!=='all'||count<=4;const empty=document.getElementById('art-empty');if(empty)empty.hidden=count>0;}
  document.querySelectorAll('[data-art-filter]').forEach(button=>button.addEventListener('click',()=>{artFilter=button.dataset.artFilter;document.querySelectorAll('[data-art-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));filterArt();}));
  document.getElementById('more-art')?.addEventListener('click',()=>{allArt=true;filterArt();});filterArt();
  let interiorFilter=initialInteriorFilter;
  function renderInteriors(){const grid=document.querySelector('.interior-grid');if(!grid)return;grid.dataset.filter=interiorFilter;grid.innerHTML=interiorCollection(filteredInteriors(interiorFilter));}
  const allProjects=document.getElementById('interior-all');
  const selectedComparison=document.getElementById('selected-comparison');
  const interiorFilterButtons=[...document.querySelectorAll('[data-interior-filter]')];
  function selectInteriorFilter(button) {
    interiorFilter=button.dataset.interiorFilter;
    interiorFilterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    allProjects.hidden=interiorFilter!=='selected';
    selectedComparison.hidden=allProjects.hidden;
    const url=new URL(location.href);url.searchParams.set('filter',interiorFilter);history.replaceState(null,'',url);
    document.querySelectorAll('.languages a[lang]').forEach(anchor=>{const languageURL=new URL(url);languageURL.searchParams.set('lang',anchor.lang);anchor.href=languageURL.href;});
    renderInteriors();
  }
  interiorFilterButtons.forEach(button=>button.addEventListener('click',()=>selectInteriorFilter(button)));
  allProjects?.addEventListener('click',()=>{
    const allFilter=interiorFilterButtons.find(button=>button.dataset.interiorFilter==='all');
    selectInteriorFilter(allFilter);
    allFilter.focus();
  });
  const comparison=document.getElementById('comparison-range');comparison?.addEventListener('input',()=>{comparison.closest('.comparison').style.setProperty('--position',comparison.value+'%');comparison.setAttribute('aria-valuetext',comparison.value+'%');});
  const dialog=document.getElementById('media-dialog');let opener=null;
  let resumeVideos=[];
  function openDialog(content,button){resumeVideos=[...document.querySelectorAll('.background-video')].filter(v=>!v.paused);resumeVideos.forEach(v=>v.pause());opener=button;document.getElementById('dialog-content').innerHTML=content;dialog.showModal();dialog.querySelector('.dialog-close').focus();}
  function closeDialog(){dialog.close();}
  dialog.querySelector('.dialog-close').addEventListener('click',closeDialog);
  dialog.addEventListener('close',()=>{dialog.querySelectorAll('video').forEach(v=>v.pause());document.getElementById('dialog-content').replaceChildren();resumeVideos.forEach(v=>v.play().catch(()=>{}));resumeVideos=[];opener?.focus();});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
  if(activeProject?.project.kind==='artisheat'){
    const film=document.querySelector('.heat-film video');
    if(film){
      const play=document.querySelector('[data-heat-play]');
      const seek=document.querySelector('[data-heat-seek]');
      const sound=document.querySelector('[data-heat-sound]');
      const error=document.querySelector('.heat-film-error');
      const reportError=()=>{error.hidden=false;};
      const syncPlayback=()=>{
        play.firstElementChild.textContent=film.paused?'▷':'Ⅱ';
        play.lastElementChild.textContent=text(film.paused?heatLabels.play:heatLabels.pause);
      };
      play.addEventListener('click',()=>{
        if(film.paused){
          error.hidden=true;
          film.play().catch(reportError);
        }else film.pause();
      });
      film.addEventListener('play',syncPlayback);
      film.addEventListener('pause',syncPlayback);
      film.addEventListener('error',reportError);
      film.addEventListener('loadedmetadata',()=>{
        seek.max=film.duration;
        seek.disabled=false;
      });
      film.addEventListener('timeupdate',()=>{seek.value=film.currentTime;});
      seek.addEventListener('input',()=>{film.currentTime=Number(seek.value);});
      sound.addEventListener('click',()=>{
        film.muted=!film.muted;
        sound.textContent=text(film.muted?heatLabels.unmute:heatLabels.mute);
      });
    }
    const images=activeProject.project.sections[0].visuals;
    let current=0;
    function showHeatPhoto(index){
      current=(index+images.length)%images.length;
      const visual=images[current];
      const viewer=dialog.querySelector('.heat-viewer');
      const photo=viewer.querySelector('img');
      photo.src=asset('images/'+visual.image);
      photo.alt=text(visual.alt);
      photo.width=visual.width;
      photo.height=visual.height;
      viewer.querySelector('#dialog-title').textContent=text(visual.caption);
      viewer.querySelector('.heat-viewer-count').textContent=`${current+1} / ${images.length}`;
    }
    document.querySelectorAll('[data-heat-photo]').forEach(button=>button.addEventListener('click',()=>{
      film?.pause();
      openDialog(`<div class="heat-viewer"><img alt=""><div class="heat-viewer-bar"><button type="button" data-heat-step="-1" aria-label="${text(heatLabels.previous)}">←</button><div class="heat-viewer-caption" aria-live="polite"><h2 id="dialog-title"></h2><span class="heat-viewer-count"></span></div><button type="button" data-heat-step="1" aria-label="${text(heatLabels.next)}">→</button></div></div>`,button);
      showHeatPhoto(Number(button.dataset.heatPhoto));
      dialog.querySelectorAll('[data-heat-step]').forEach(control=>control.addEventListener('click',()=>showHeatPhoto(current+Number(control.dataset.heatStep))));
    }));
    dialog.addEventListener('keydown',event=>{
      if(!dialog.querySelector('.heat-viewer'))return;
      if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
        event.preventDefault();
        showHeatPhoto(current+(event.key==='ArrowLeft'?-1:1));
      }
    });
  }
  document.addEventListener('click',event=>{
    const localButton=event.target.closest('[data-local-video]');
    if(localButton){
      const m=AOM.murals.find(m=>m.id===localButton.dataset.localVideo);if(!m)return;
      const player=dialog.querySelector('.youtube-player');
      player.innerHTML=`<video controls autoplay playsinline tabindex="0" aria-label="${esc(text(m.title))}" poster="${asset('videos/'+m.video+'-poster-00001.jpg')}"><source src="${asset('videos/'+m.video+'.mp4')}" type="video/mp4"></video>`;
      localButton.hidden=true;player.querySelector('video').focus();return;
    }
    const videoButton=event.target.closest('.video-open');
    if(videoButton){
      const m=AOM.murals.find(m=>m.id===videoButton.dataset.mural);if(!m)return;
      const id=new URL(m.youtube).searchParams.get('v');
      openDialog(`<div class="film-dialog"><h2 id="dialog-title">${esc(text(m.title))}</h2><div class="youtube-player"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0&hl=${lang}" title="${esc(text(m.title))} — YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><div class="film-options"><a class="arrow-link" href="${esc(m.youtube)}" target="_blank" rel="noopener noreferrer">${t('Otwórz na YouTube','Open on YouTube')} <span aria-hidden="true">→</span></a><button type="button" class="arrow-link" data-local-video="${m.id}">${t('Odtwórz wersję lokalną','Play local version')} →</button></div></div>`,videoButton);return;
    }
    const projectButton=event.target.closest('[data-project-image]');
    if(projectButton && activeProject){
      const project=activeProject.project;
      const visual=[project.hero,project.arrival,project.materialVisual,project.landscapeVisual,...(project.sections||[]).flatMap(s=>[...s.visuals,s.supplement])].filter(Boolean).find(v=>v.image===projectButton.dataset.projectImage);
      if(!visual)return;
      const fullSize=visual.kind==='drawing'?t('Otwórz rysunek w pełnym rozmiarze','Open the full-size drawing'):visual.kind==='photo'?t('Otwórz zdjęcie w pełnym rozmiarze','Open the full-size photograph'):t('Otwórz wizualizację w pełnym rozmiarze','Open the full-size visualisation');
      openDialog(`<div class="project-viewer${project.kind==='studio-editorial'?' studio-viewer':['arrival-study','fresco-editorial','stillness-editorial','light-matter','artisheat','nature-relief'].includes(project.kind)?' native-viewer':''}"><h2 id="dialog-title">${esc(text(visual.caption))}</h2><img src="${asset('images/'+visual.image)}" alt="${esc(text(visual.alt))}" width="${visual.width}" height="${visual.height}"><a class="arrow-link" href="${asset('images/'+visual.image)}" target="_blank" rel="noopener noreferrer">${fullSize} <span aria-hidden="true">→</span></a></div>`,projectButton);return;
    }
    const interiorButton=event.target.closest('.interior-open');if(interiorButton){const p=AOM.interiors.find(x=>x.id===interiorButton.dataset.id);openDialog(`<div class="dialog-grid">${img(p.image,text(p.title))}<div>${eyebrow(t('Koncepcja / wizualizacja','Concept / visualisation'))}<h2 id="dialog-title">${esc(text(p.title))}</h2><p>${t('Autorska koncepcja wnętrza z przekazanych materiałów Art of Meaning.','An original interior concept by Art of Meaning.')}</p>${link('kontakt.html?project=interior',t('Porozmawiajmy o Twoim wnętrzu','Discuss your interior project'))}</div></div>`,interiorButton);}
  });
  const form=document.getElementById('contact-form');
  if(form){
    const params=new URL(location.href).searchParams;const artwork=params.get('artwork');const project=params.get('project');
    if(project&&['mural','painting','interior','consultation'].includes(project))form.elements.project.value=project;
    if(artwork)form.elements.message.value=t('Interesuje mnie praca: ','I am interested in: ')+artwork.slice(0,250);
    form.querySelectorAll('input,select,textarea').forEach(field=>{
      field.addEventListener('invalid',()=>{if(field.validity.valueMissing)field.setCustomValidity(t('Uzupełnij to pole.','Please complete this field.'));else if(field.validity.typeMismatch)field.setCustomValidity(t('Podaj poprawny adres e-mail.','Please enter a valid email address.'));});
      field.addEventListener('input',()=>{field.setCustomValidity('');document.getElementById('form-status').replaceChildren();});
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(form.dataset.sending==='true')return;
      for(const name of ['firstName','message']){
        if(!form.elements[name].value.trim())form.elements[name].setCustomValidity(t('Uzupełnij to pole.','Please complete this field.'));
      }
      if(!form.reportValidity())return;
      const status=document.getElementById('form-status');
      status.replaceChildren();
      status.dataset.state='pending';
      const submitButton=form.querySelector('button[type="submit"]');
      const originalButton=submitButton.innerHTML;
      const data=new FormData(form);
      const payload={
        language:lang,
        name:[data.get('firstName'),data.get('lastName')].filter(Boolean).map(v=>String(v).trim()).join(' '),
        email:String(data.get('email')).trim(),
        company:String(data.get('company')||'').trim(),
        project:form.elements.project.selectedOptions[0].textContent,
        location:String(data.get('location')||'').trim(),
        budget:String(data.get('budget')||'').trim(),
        message:String(data.get('message')).trim(),
        _subject:'Art of Meaning — '+form.elements.project.selectedOptions[0].textContent,
        _template:'table',
        _captcha:'false',
        _honey:String(data.get('_honey')||'')
      };
      if(payload._honey){status.textContent=t('Nie udało się wysłać wiadomości. Napisz bezpośrednio na contact@artofmeaning.art.','The message could not be sent. Please email contact@artofmeaning.art directly.');return;}
      form.dataset.sending='true';
      form.setAttribute('aria-busy','true');
      submitButton.disabled=true;
      submitButton.textContent=t('Wysyłanie…','Sending…');
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),20000);
      try{
        const response=await fetch(AOM.contact.endpoint,{
          method:'POST',
          headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify(payload),
          signal:controller.signal,
          credentials:'omit'
        });
        const result=await response.json();
        if(!response.ok || ![true,'true'].includes(result.success))throw new Error('Submission not accepted');
        status.dataset.state='accepted';
        status.textContent=t('Dziękuję. Zgłoszenie zostało przyjęte do wysyłki. Odpowiem na podany adres e-mail.','Thank you. Your enquiry has been accepted for sending. I will reply to the email address you provided.');
        form.reset();
      }catch(error){
        status.dataset.state='error';
        status.textContent=error.name==='AbortError'
          ?t('Usługa nie potwierdziła wysyłki w wymaganym czasie. Zachowałam treść formularza. ','The sending service did not confirm in time. Your form contents have been kept. ')
          :t('Nie udało się potwierdzić wysyłki. Zachowałam treść formularza. ','Sending could not be confirmed. Your form contents have been kept. ');
        const a=document.createElement('a');
        a.href='mailto:'+AOM.email;
        a.textContent=t('Napisz bezpośrednio: ','Email directly: ')+AOM.email;
        status.append(a);
      }finally{
        clearTimeout(timer);
        form.dataset.sending='false';
        form.removeAttribute('aria-busy');
        submitButton.disabled=false;
        submitButton.innerHTML=originalButton;
      }
    });
  }
})();
