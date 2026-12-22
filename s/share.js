'use strict';
const get = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const token = params.get('id');
const valid = params.size === 1 && /^[a-f0-9]{64}$/.test(token);
const url = 'https://vocby.com/s/?id=' + token;
const language = code => {
  try { return new Intl.DisplayNames(['en'], {type:'language'}).of(code); }
  catch { return code; }
};

function render(data) {
  const {title, learningCode, translationCode, level, previewWords, wordCount, colorRGB} = data;
  if (!Number.isInteger(wordCount) || wordCount < 1 || wordCount > 100 ||
      !Array.isArray(previewWords) || typeof title !== 'string') throw Error();
  const pairs = previewWords.slice(0, Math.min(5, Math.floor(wordCount/2)));
  for (const {word,translation} of pairs) {
    const row = document.createElement('div');
    row.className = 'pair';
    for (const value of [word,translation]) {
      const cell = document.createElement('span');
      cell.dir = 'auto';
      cell.textContent = value;
      row.append(cell);
    }
    get('#pairs').append(row);
  }
  if (Number.isInteger(colorRGB) && colorRGB >= 0 && colorRGB <= 0xffffff) {
    const hex = colorRGB.toString(16).padStart(6,'0');
    get('.cover').style.backgroundColor = 'color-mix(in srgb, #' + hex + ' 55%, white)';
  }
  get('#languages').textContent = language(learningCode) + ' → ' + language(translationCode);
  get('#level').textContent = level;
  get('#level').hidden = false;
  get('h1').textContent = title;
  get('#count').textContent = wordCount + (wordCount === 1 ? ' word' : ' words');
  if (pairs.length) {
    get('#more').textContent = '+ ' + (wordCount - pairs.length) + ' more in Vocby';
    get('#more').hidden = false;
  }
}

async function load() {
  let unavailable = !valid;
  if (valid) {
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      get('#open').href = 'vocby-list://s?id=' + token;
      get('#open').hidden = false;
    }
    try {
      const response = await fetch('https://dlfyhwhwozcehoyuxvlu.supabase.co/functions/v1/get-list-preview?id=' + token,
        {cache:'no-store', credentials:'omit', signal:AbortSignal.timeout(12000)});
      if (response.ok) {
        render(await response.json());
        get('section').hidden = false;
        return;
      }
      unavailable = response.status === 404 && (await response.json()).error === 'unavailable';
    } catch { /* Keep the app link available when the preview is offline. */ }
  }
  get('h1').textContent = unavailable ? 'List unavailable' : 'Preview unavailable';
  get('#message').textContent = unavailable
    ? 'This link is invalid, expired or disabled. Ask the sender for a new link.'
    : 'We couldn’t load the preview. Try again in a minute.';
  get('#retry').hidden = unavailable;
  if (unavailable) {
    get('#open').hidden = true;
    get('#copy').hidden = true;
    get('#instructions').hidden = true;
    get('#discover').hidden = false;
    get('#learn').hidden = false;
  }
  get('section').hidden = false;
}
get('#retry').onclick = () => location.reload();
get('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(url);
    get('#copy').textContent = 'Link copied';
  } catch {
    const input = get('input');
    input.value = url;
    input.hidden = false;
    input.select();
  }
};
load();
