(() => {
  const base = 'images/besaz-store/';
  const reels = [
    { title: 'چرا باید پروژه‌ات در مرکز دید باشد؟', file: 'q23.mp4', note: 'جذب سازندگان مستقل با تشبیه مغازه در کوچه بن‌بست و فروشگاه در پاساژ.' },
    { title: 'معرفی اپلیکیشن پشت دست', file: 'pushtedast-reel-v7.mp4', note: 'معرفی ابزار اطلاع از قیمت طلا، تتر، ارز و دلار.' },
    { title: 'معرفی ۵ اپلیکیشن ایرانی', file: 'besaz-5-iranian-apps-reel-final.mp4', note: 'معرفی مجموعه‌ای از اپلیکیشن‌های کاربردی ایرانی.' },
  ];
  const carousels = [
    { title: 'معرفی اپلیکیشن پول‌بین', folder: 'carousel-poolbin', slides: [1, 3, 4, 7, 9, 10, 11] },
    { title: 'جدیدترین اپ‌های ایرانی رو از کجا پیدا کنی؟', folder: 'carousel-discovery', slides: [1, 2, 3, 4, 5, 6, 7] },
    { title: 'معرفی اپلیکیشن یوتیوب‌بین', folder: 'carousel-youtubebin', slides: [1, 2, 3, 4, 5, 6, 7] },
  ];

  function card(title, index, note) {
    const article = document.createElement('article');
    article.className = 'besaz-media-card';
    const head = document.createElement('div');
    head.className = 'besaz-card-top';
    const heading = document.createElement('h4');
    heading.textContent = title;
    const number = document.createElement('span');
    number.className = 'besaz-number';
    number.textContent = String(index + 1).padStart(2, '0');
    head.append(heading, number);
    article.append(head);
    if (note) {
      const description = document.createElement('p');
      description.className = 'besaz-media-note';
      description.textContent = note;
      article.append(description);
    }
    return article;
  }

  function imageButton(src, title) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'besaz-thumb';
    button.setAttribute('aria-label', `بزرگ‌نمایی ${title}`);
    const image = document.createElement('img');
    image.src = src;
    image.alt = title;
    image.loading = 'lazy';
    image.width = 1080;
    image.height = 1350;
    button.append(image);
    button.addEventListener('click', () => openLightbox(src, title));
    return button;
  }

  const storyGallery = document.getElementById('besazStoryGallery');
  fetch(`${base}stories.json`, { cache: 'no-cache' })
    .then((response) => {
      if (!response.ok) throw new Error('Story manifest is unavailable');
      return response.json();
    })
    .then((groups) => renderStories(storyGallery, groups))
    .catch(() => renderStories(storyGallery, []));

  const reelGrid = document.getElementById('besaz-reels');
  reels.forEach((reel, index) => {
    const article = card(reel.title, index, reel.note);
    const video = document.createElement('video');
    video.className = 'besaz-video';
    video.controls = true;
    video.preload = 'metadata';
    video.playsInline = true;
    video.src = `${base}${reel.file}#t=0.1`;
    video.setAttribute('aria-label', reel.title);
    video.addEventListener('play', () => {
      reelGrid.querySelectorAll('video').forEach((otherVideo) => {
        if (otherVideo !== video) otherVideo.pause();
      });
    });
    article.append(video);
    reelGrid.append(article);
  });

  const carouselGrid = document.getElementById('besaz-carousels');
  carousels.forEach((carousel, index) => {
    const article = card(carousel.title, index, 'کاروسل · اسلایدها با اسکرول افقی');
    const strip = document.createElement('div');
    strip.className = 'besaz-carousel-strip';
    strip.tabIndex = 0;
    strip.setAttribute('aria-label', carousel.title);
    carousel.slides.forEach((slide) => {
      const file = `${base}${carousel.folder}/slide-${String(slide).padStart(2, '0')}.jpg`;
      strip.append(imageButton(file, `${carousel.title}، اسلاید ${slide}`));
    });
    article.append(strip);
    carouselGrid.append(article);
  });
})();
