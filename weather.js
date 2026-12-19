(() => {
  const toggle = document.querySelector('#weather-toggle');
  const dialog = document.querySelector('#weather');
  toggle.hidden = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const woodlands = { latitude: 1.4485, longitude: 103.7698, name: 'Woodlands, Singapore' };

  dialog.setAttribute('aria-labelledby', 'weather-title');
  dialog.innerHTML = `
    <div class="weather-panel">
      <button type="button" class="weather-close" aria-label="Close weather" autofocus>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M6 18 18 6"/></svg>
      </button>
      <p class="weather-label">Local weather</p>
      <h2 id="weather-title"></h2>
      <p class="weather-status" role="status"></p>
      <div class="weather-scene">
        <video muted loop playsinline aria-label="A street in Woodlands, Singapore"></video>
        <button type="button" class="weather-play" aria-label="Play weather scene" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
        </button>
      </div>
      <div class="weather-actions">
        <button type="button" class="weather-location" aria-describedby="weather-note">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 1v3.5M1 12h3.5M12 23v-3.5M23 12h-3.5"/></svg>
          <span>Use my location</span>
        </button>
        <a href="weather-video-previews.html">View all scenes
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </a>
      </div>
      <p id="weather-note">Weather by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. If you share your location, Open-Meteo receives approximate coordinates. Closing this view clears them from the page.</p>
    </div>`;

  const title = dialog.querySelector('#weather-title');
  const status = dialog.querySelector('.weather-status');
  const video = dialog.querySelector('video');
  const play = dialog.querySelector('.weather-play');
  const locate = dialog.querySelector('.weather-location');
  const locationLabel = locate.querySelector('span');
  let place = woodlands;
  let request;
  let refresh;
  let playing;

  function woodlandsTime() {
    const hour = (new Date().getUTCHours() + 8) % 24;
    return hour >= 7 && hour < 19 ? 'day' : 'night';
  }

  function posterFor(scene) {
    return scene.startsWith('day') ? 'assets/jasper-woodlands-sun-start.jpg' : 'assets/jasper-woodlands-night-start.jpg';
  }

  function describe(code) {
    if (code === 0) return ['Clear', 'clear'];
    if (code === 1) return ['Mostly clear', 'clear'];
    if (code === 2) return ['Partly cloudy', 'cloud'];
    if (code === 3) return ['Overcast', 'cloud'];
    if (code === 45 || code === 48) return ['Fog', 'cloud'];
    if (code >= 95) return ['Thunderstorm', 'rain'];
    if (code >= 80 && code <= 82) return ['Showers', 'rain'];
    if (code >= 51 && code <= 67) return [code < 61 ? 'Drizzle' : 'Rain', 'rain'];
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['Snow', 'cloud'];
    return ['Local conditions', 'cloud'];
  }

  function showScene(scene) {
    const src = 'assets/weather-' + scene + '.mp4';
    if (video.getAttribute('src') === src) return;
    video.poster = posterFor(scene);
    video.src = src;
    play.hidden = false;
    updatePlayback();
    if (playing) video.play().catch(() => {}); // Browsers can require a tap to play.
  }

  function updatePlayback() {
    play.classList.toggle('playing', !video.paused);
    play.setAttribute('aria-label', video.paused ? 'Play weather scene' : 'Pause weather scene');
  }

  video.addEventListener('play', updatePlayback);
  video.addEventListener('pause', updatePlayback);
  video.addEventListener('error', () => {
    play.hidden = true;
    status.textContent += ' · Video unavailable';
  });
  play.addEventListener('click', () => {
    playing = video.paused;
    if (playing) video.play().catch(() => {});
    else video.pause();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      playing = false;
      video.pause();
    }
  });

  // Replace the pending lookup and its refresh when the visitor switches locations.
  async function loadWeather(location, notice = '') {
    clearTimeout(refresh);
    request?.abort();
    const controller = request = new AbortController();
    place = location;
    title.textContent = place.name;
    locationLabel.textContent = place === woodlands ? 'Use my location' : 'Use Woodlands';
    status.textContent = notice + 'Checking conditions…';
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const query = new URLSearchParams({
        latitude: place.latitude, longitude: place.longitude,
        current: 'weather_code,is_day,temperature_2m', timezone: 'auto'
      });
      const response = await fetch('https://api.open-meteo.com/v1/forecast?' + query, {
        cache: 'no-store', signal: controller.signal
      });
      if (!response.ok) throw new Error('Weather unavailable');
      const { current } = await response.json();
      if (request !== controller) return;
      if (!Number.isFinite(current?.weather_code) || ![0, 1].includes(current.is_day)) throw new Error('Missing weather');
      const [conditions, scene] = describe(current.weather_code);
      const temperature = Number.isFinite(current.temperature_2m) ? Math.round(current.temperature_2m) + ' °C · ' : '';
      status.textContent = notice + temperature + conditions + (current.is_day ? ' · Day' : ' · Night');
      showScene((current.is_day ? 'day-' : 'night-') + scene);
    } catch {
      if (request !== controller) return;
      status.textContent = notice + 'Weather unavailable. Showing a clear scene in Woodlands.';
      showScene(woodlandsTime() + '-clear');
    } finally {
      clearTimeout(timeout);
      if (request === controller) refresh = setTimeout(() => loadWeather(place), 15 * 60 * 1000);
    }
  }

  locate.addEventListener('click', () => {
    if (place !== woodlands) return loadWeather(woodlands);
    // Ignore any pending permission callback if this dialog closes and reopens.
    request?.abort();
    clearTimeout(refresh);
    const permission = request = new AbortController();
    locate.disabled = true;
    status.textContent = 'Waiting for location permission…';
    const unavailable = () => {
      if (permission.signal.aborted) return;
      locate.disabled = false;
      loadWeather(woodlands, 'Location unavailable. ');
    };
    if (!navigator.geolocation) return unavailable();
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (permission.signal.aborted) return;
      locate.disabled = false;
      loadWeather({
        name: 'Your location',
        latitude: coords.latitude.toFixed(2),
        longitude: coords.longitude.toFixed(2)
      });
    }, unavailable, { timeout: 10000, maximumAge: 300000 });
  });

  toggle.addEventListener('click', () => {
    playing = !reducedMotion.matches && document.documentElement.dataset.motion !== 'off';
    video.poster = posterFor(woodlandsTime());
    dialog.showModal();
    loadWeather(woodlands);
  });
  dialog.querySelector('.weather-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(refresh);
    request?.abort();
    request = null;
    place = woodlands;
    locate.disabled = false;
    play.hidden = true;
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
    updatePlayback();
  });
})();
