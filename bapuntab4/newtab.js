// ── CLOCK ──────────────────────────────────────────────
function tick() {
  var n  = new Date();
  var h  = n.getHours();
  var m  = n.getMinutes();
  var s  = n.getSeconds();
  var ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;

  document.getElementById('hh').textContent = String(h).padStart(2, '0');
  document.getElementById('mm').textContent = String(m).padStart(2, '0');
  document.getElementById('ap').textContent = ap;
  document.getElementById('ft').textContent =
    String(h).padStart(2,'0') + ':' +
    String(m).padStart(2,'0') + ':' +
    String(s).padStart(2,'0') + ' ' + ap;

  var hr = n.getHours();
  var gr = hr < 12 ? '🌅 Good Morning'
         : hr < 17 ? '☀️ Good Afternoon'
         : hr < 21 ? '🌆 Good Evening'
         : '🌙 Good Night';
  document.getElementById('greet').textContent = gr;

  var DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var MONS = ['January','February','March','April','May','June',
              'July','August','September','October','November','December'];
  document.getElementById('dt').textContent =
    DAYS[n.getDay()] + ', ' + MONS[n.getMonth()] + ' ' + n.getDate() + ' ' + n.getFullYear();
}
tick();
setInterval(tick, 1000);

// ── WEATHER ────────────────────────────────────────────
var ICONS = {
  0:'☀️',1:'🌤️',2:'⛅',3:'☁️',
  45:'🌫️',48:'🌫️',
  51:'🌦️',53:'🌦️',55:'🌧️',
  61:'🌧️',63:'🌧️',65:'🌧️',
  71:'❄️',73:'❄️',75:'❄️',77:'🌨️',
  80:'🌦️',81:'🌧️',82:'⛈️',
  95:'⛈️',96:'⛈️',99:'⛈️'
};
var DESCS = {
  0:'Clear Sky',1:'Mainly Clear',2:'Partly Cloudy',3:'Overcast',
  45:'Foggy',48:'Icy Fog',
  51:'Light Drizzle',53:'Drizzle',55:'Heavy Drizzle',
  61:'Light Rain',63:'Rain',65:'Heavy Rain',
  71:'Light Snow',73:'Snow',75:'Heavy Snow',77:'Snow Grains',
  80:'Showers',81:'Heavy Showers',82:'Violent Showers',
  95:'Thunderstorm',96:'Thunderstorm',99:'Heavy Thunderstorm'
};

function showWeather(code, temp, feels, hum, wind, city) {
  var icon = ICONS[code] || '🌡️';
  var desc = DESCS[code] || 'Unknown';
  document.getElementById('weatherBox').innerHTML =
    '<div class="w-top">' +
      '<div>' +
        '<div class="w-desc">' + desc + '</div>' +
        '<div class="w-temp">' + temp + '<sup>°C</sup></div>' +
      '</div>' +
      '<div class="w-icon">' + icon + '</div>' +
    '</div>' +
    '<div class="w-divider"></div>' +
    '<div class="w-stats">' +
      '<div class="wstat"><div class="wi">💧</div><div><div class="wv">' + hum + '%</div><div class="wl">Humidity</div></div></div>' +
      '<div class="wstat"><div class="wi">🌡️</div><div><div class="wv">' + feels + '°C</div><div class="wl">Feels like</div></div></div>' +
      '<div class="wstat"><div class="wi">💨</div><div><div class="wv">' + wind + ' km/h</div><div class="wl">Wind</div></div></div>' +
      '<div class="wstat"><div class="wi">📍</div><div><div class="wv" style="font-size:.7rem">' + city + '</div><div class="wl">Location</div></div></div>' +
    '</div>';
}

function fetchWeather(lat, lon, city) {
  var url = 'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + lat + '&longitude=' + lon +
    '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weathercode' +
    '&timezone=auto';

  fetch(url)
    .then(function(r) { return r.json(); })
    .then(function(d) {
      var c    = d.current;
      var code = c.weathercode;
      var temp = Math.round(c.temperature_2m);
      var feels= parseFloat(c.apparent_temperature).toFixed(1);
      var hum  = c.relative_humidity_2m;
      var wind = Math.round(c.wind_speed_10m);
      showWeather(code, temp, feels, hum, wind, city);
    })
    .catch(function() {
      document.getElementById('weatherBox').innerHTML =
        '<div class="w-err">🌐 Weather unavailable<br/><small style="color:var(--text3)">Check your internet</small></div>';
    });
}

function initWeather() {
  // Method 1: IP-based (no permission popup needed)
  fetch('https://ipapi.co/json/')
    .then(function(r) { return r.json(); })
    .then(function(d) {
      if (d.latitude && d.longitude) {
        fetchWeather(d.latitude, d.longitude, d.city || 'Your City');
      } else {
        tryGPS();
      }
    })
    .catch(function() { tryGPS(); });
}

function tryGPS() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      function(pos) {
        var lat = pos.coords.latitude;
        var lon = pos.coords.longitude;
        fetch('https://nominatim.openstreetmap.org/reverse?lat=' + lat + '&lon=' + lon + '&format=json')
          .then(function(r) { return r.json(); })
          .then(function(d) {
            var city = (d.address && (d.address.city || d.address.town || d.address.village)) || 'Your City';
            fetchWeather(lat, lon, city);
          })
          .catch(function() { fetchWeather(lat, lon, 'Your City'); });
      },
      function() { fetchWeather(12.9716, 77.5946, 'Bengaluru'); },
      { timeout: 5000 }
    );
  } else {
    fetchWeather(12.9716, 77.5946, 'Bengaluru');
  }
}

initWeather();
setInterval(initWeather, 600000);

// ── SEARCH ─────────────────────────────────────────────
var ENGINES = {
  google:     'https://www.google.com/search?q=',
  bing:       'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q='
};
var activeEng = 'google';

var engBtns = document.querySelectorAll('.eng');
engBtns.forEach(function(btn) {
  btn.addEventListener('click', function() {
    engBtns.forEach(function(b) { b.classList.remove('on'); });
    btn.classList.add('on');
    activeEng = btn.getAttribute('data-e');
    document.getElementById('sq').focus();
  });
});

function doSearch() {
  var q = document.getElementById('sq').value.trim();
  if (!q) return;
  var isUrl = /^https?:\/\//.test(q) || /^www\./.test(q) || /\.(com|org|net|io|in|co|dev|edu)/.test(q);
  if (isUrl) {
    window.location.href = /^https?:\/\//.test(q) ? q : 'https://' + q;
  } else {
    window.location.href = ENGINES[activeEng] + encodeURIComponent(q);
  }
}

document.getElementById('sgo').addEventListener('click', doSearch);
document.getElementById('sq').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') doSearch();
});

setTimeout(function() { document.getElementById('sq').focus(); }, 500);

// ── QUICK LINKS ────────────────────────────────────────
var DEFAULTS = [
  {name:'YouTube',  url:'https://youtube.com',       emoji:'📺'},
  {name:'GitHub',   url:'https://github.com',         emoji:'💻'},
  {name:'Gmail',    url:'https://mail.google.com',    emoji:'📧'},
  {name:'WhatsApp', url:'https://web.whatsapp.com',   emoji:'💬'},
  {name:'Netflix',  url:'https://netflix.com',        emoji:'🎬'},
  {name:'LinkedIn', url:'https://linkedin.com',       emoji:'💼'},
  {name:'Twitter',  url:'https://twitter.com',        emoji:'🐦'},
  {name:'ChatGPT',  url:'https://chat.openai.com',    emoji:'🤖'}
];

function getLinks() {
  try {
    var s = localStorage.getItem('bt_links');
    return s ? JSON.parse(s) : DEFAULTS;
  } catch(e) { return DEFAULTS; }
}

function saveLinks(links) {
  try { localStorage.setItem('bt_links', JSON.stringify(links)); } catch(e) {}
}

function renderLinks() {
  var links = getLinks();
  var c = document.getElementById('lc');
  c.innerHTML = '';
  links.forEach(function(l) {
    var a = document.createElement('a');
    a.className   = 'chip';
    a.href        = l.url;
    a.innerHTML   = '<span class="fi">' + l.emoji + '</span>' + l.name;
    c.appendChild(a);
  });
}

renderLinks();

// ── MODAL ──────────────────────────────────────────────
document.getElementById('addBtn').addEventListener('click', function() {
  document.getElementById('ov').classList.add('open');
  document.getElementById('ln').focus();
});

function closeModal() {
  document.getElementById('ov').classList.remove('open');
  document.getElementById('ln').value = '';
  document.getElementById('lu').value = '';
  document.getElementById('le').value = '';
}

document.getElementById('mc').addEventListener('click', closeModal);

document.getElementById('ms').addEventListener('click', function() {
  var name  = document.getElementById('ln').value.trim();
  var url   = document.getElementById('lu').value.trim();
  var emoji = document.getElementById('le').value.trim() || '🔗';
  if (!name || !url) return;
  var links = getLinks();
  links.push({
    name:  name,
    url:   /^https?:\/\//.test(url) ? url : 'https://' + url,
    emoji: emoji
  });
  saveLinks(links);
  renderLinks();
  closeModal();
});

document.getElementById('ov').addEventListener('click', function(e) {
  if (e.target === document.getElementById('ov')) closeModal();
});

// Press / to focus search
document.addEventListener('keydown', function(e) {
  if (e.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) {
    e.preventDefault();
    document.getElementById('sq').focus();
  }
});
