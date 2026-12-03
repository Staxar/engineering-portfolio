export const records = [
  {id:'faultlab', title:'FaultLab', url:'https://github.com/Staxar/faultlab',
   tags:'faultlab test tests testing testujesz testowanie testy resilience reliability frontend network slow failure offline API chromium extension mock błędy awarie sieć',
   en:'FaultLab lets developers exercise a frontend under controlled failures. Its Chromium side panel can simulate latency, offline requests and malformed data. A local recorder connects network events with investigation notes.',
   pl:'FaultLab pozwala sprawdzić zachowanie frontendu przy awariach. Panel rozszerzenia Chromium symuluje opóźnienia, brak sieci i błędne dane. Lokalny rejestrator zestawia zdarzenia sieciowe z notatkami.'},
  {id:'workspace', title:'Expo AI Workspace', url:'https://github.com/Staxar/expo-ai-workspace',
   tags:'AI artificial intelligence sztuczna inteligencja Ollama local models modele lokalne workflow tooling assistant coding workspace editor cline continue',
   en:'Expo AI Workspace packages a reproducible local-first setup for Expo and TypeScript. It brings Ollama models, Continue and Cline configurations, setup scripts and diagnostics into one repository.',
   pl:'Expo AI Workspace automatyzuje lokalne środowisko dla Expo i TypeScript. Łączy modele Ollama, konfigurację Continue i Cline, skrypty instalacyjne oraz diagnostykę w jednym repozytorium.'},
  {id:'growlo', title:'Growlo', url:'https://github.com/Staxar/GrowloExpoApp',
   tags:'growlo mobile native expo firebase marketplace food harvest mobile app aplikacja aplikacje mobilne mobilna żywność jedzenie rolnicy chat',
   en:'Growlo is a React Native marketplace for surplus food. Sellers add photos and pickup locations. Buyers browse nearby listings and message sellers. The app uses Expo and Firebase.',
   pl:'Growlo to aplikacja React Native do sprzedaży nadwyżek żywności. Sprzedający dodają zdjęcia i miejsce odbioru. Kupujący przeglądają oferty i uzgadniają odbiór na czacie. Aplikacja korzysta z Expo i Firebase.'},
  {id:'about',title:'Engineering experience',url:'#about',
   tags:'experience background skills stack leadership lead architecture playwright typescript react nextjs frontend engineer career doświadczenie umiejętności technologie lider architektura praca',
   en:'Marcin leads frontend work with React, TypeScript and Next.js. His experience covers authentication, search, checkout, code reviews and browser testing with Playwright.',
   pl:'Marcin prowadzi prace frontendowe w React, TypeScript i Next.js. Zajmuje się uwierzytelnianiem, wyszukiwaniem, procesem zakupowym, przeglądami kodu i testami przeglądarkowymi w Playwright.'},
  {id:'work',title:'Selected work',url:'#work', tags:'projects portfolio project built przykłady projekty projekt zbudował',
   en:'Explore FaultLab for frontend resilience, Expo AI Workspace for local development tooling, and Growlo for mobile product design.',
   pl:'FaultLab pokazuje testowanie odporności frontendu, Expo AI Workspace lokalne narzędzia programistyczne, a Growlo projektowanie produktu mobilnego.'},
  {id:'contact', title:'Contact',url:'#contact',tags:'contact kontakt email mail reach hire skontaktować napisać linkedin',
   en:'You can reach Marcin by email or LinkedIn. Both links are in the contact section.',pl:'Do Marcina możesz napisać przez e-mail lub LinkedIn. Oba odnośniki znajdziesz w sekcji kontaktowej.'}
];
const normalize = text => text.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/\p{M}/gu,'');
const tokens = text => new Set(normalize(text).match(/[a-z0-9]+/g) || []);
const index = records.map(record => tokens(record.tags));
export function retrieve(question) {
  const words = tokens(question);
  const scores = index.map(topic => [...words].reduce((score, word) =>
    score + (topic.has(word) ? 1 / index.filter(set => set.has(word)).length : 0), 0));
  const best = Math.max(...scores);
  return best > 0 ? records[scores.indexOf(best)] : null;
}
export function language(question) {
  return /[ąćęłńóśźż]/i.test(question) || /\b(jak|czy|co|kto|jaki|opowiedz|masz|pokaz|kontakt|projekty|jakie|pracujesz)\b/i.test(question) ? 'pl' : 'en';
}
// A model can select a source. The UI only renders vetted text and links from that source.
export async function lookup(question, signal, model = globalThis.LanguageModel) {
  const local = retrieve(question);
  const lang = language(question);
  const options = {expectedInputs:[{type:'text', languages:['en']}], expectedOutputs:[{type:'text', languages:['en']}]};
  if (model && lang === 'en') {
    let session;
    try {
      if (await model.availability(options) === 'available' && !signal.aborted) {
        session = await model.create({...options, signal});
        const catalog = records.map(r => r.id + ' — ' + r.en).join('\n');
        const result = await session.prompt('Select the most relevant entry for this visitor question. Return only its exact ID, or NONE if the catalog cannot answer.\n' + catalog + '\nVisitor question: ' + JSON.stringify(question), {signal});
        return {record:records.find(r => r.id === result.trim()) || null, lang, mode:'On-device AI'};
      }
    } catch { /* Local search also works on devices without an available model. */ }
    finally { session?.destroy(); }
  }
  return {record:local, lang, mode:lang === 'pl' ? 'Wyszukiwanie lokalne' : 'Local search'};
}
