// СВОИ БАННЕРЫ: сайт «Новая Европа». Где какой стоит, настраивается в ads.js словами europe, articles, news.
// Текст и язык открываемой страницы следуют за языком посетителя (на хинди и китайском сайта нет, там открывается английский).
window.HOUSE = {
  url: 'https://neweuropeworld.duckdns.org/',
  langs: ['ru', 'en', 'de', 'it'],
  kinds: {
    europe: {art: 'ne-dome', hash: ''},
    articles: {art: 'ne-temple', hash: '#stati'},
    news: {art: 'ne-laurel', hash: '#novosti'}
  },
  // [строка под названием, кнопка]
  text: {
    ru: {
      europe: ['История, искусство, философия и новости Европы', 'Открыть сайт'],
      articles: ['Статьи об истории и искусстве Европы', 'Читать статьи'],
      news: ['Новости Европы и мира', 'Читать новости']
    },
    en: {
      europe: ['History, art, philosophy and news of Europe', 'Visit the site'],
      articles: ['Essays on European history and art', 'Read the essays'],
      news: ['News from Europe and the world', 'Read the news']
    },
    de: {
      europe: ['Geschichte, Kunst, Philosophie und Nachrichten aus Europa', 'Zur Website'],
      articles: ['Artikel über Geschichte und Kunst Europas', 'Artikel lesen'],
      news: ['Nachrichten aus Europa und der Welt', 'Nachrichten lesen']
    },
    it: {
      europe: ['Storia, arte, filosofia e notizie d’Europa', 'Vai al sito'],
      articles: ['Articoli di storia e arte europea', 'Leggi gli articoli'],
      news: ['Notizie dall’Europa e dal mondo', 'Leggi le notizie']
    },
    hi: {
      europe: ['यूरोप का इतिहास, कला, दर्शन और समाचार', 'साइट खोलें (अंग्रेज़ी)'],
      articles: ['यूरोप के इतिहास और कला पर लेख', 'लेख पढ़ें (अंग्रेज़ी)'],
      news: ['यूरोप और दुनिया के समाचार', 'समाचार पढ़ें (अंग्रेज़ी)']
    },
    zh: {
      europe: ['欧洲的历史、艺术、哲学与新闻', '访问网站（英文）'],
      articles: ['关于欧洲历史与艺术的文章', '阅读文章（英文）'],
      news: ['欧洲与世界新闻', '阅读新闻（英文）']
    }
  },
  // k — баннер, slot — место на странице
  make(k, slot) {
    const l = document.documentElement.lang.slice(0, 2),
      d = this.kinds[k],
      t = (this.text[l] || this.text.en)[k],
      a = document.createElement('a');
    a.className = `ne ne-${slot} ne-k-${k}`;
    a.target = '_blank';
    a.rel = 'noopener';
    a.href = `${this.url}?lang=${this.langs.includes(l) ? l : 'en'}${d.hash}`;
    a.innerHTML = `<img src="${window.ROOT || ''}img/${d.art}.svg" alt="" loading="lazy" decoding="async"><span class="ne-t"><b lang="en">New Europe${k === 'news' ? ' News' : ''}</b><span class="ne-s">${t[0]}</span></span><span class="ne-b">${t[1]}</span>`;
    return a;
  }
};
