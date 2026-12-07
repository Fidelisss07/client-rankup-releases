'use strict';
// Points the download buttons at the newest installer of the latest GitHub release, and shows its
// version and size. Without the API (offline, rate limit), the buttons keep the release page link.

const REPO = 'Fidelisss07/client-rankup-releases';

const mb = (bytes) => `${Math.round(bytes / 1048576)} MB`;
const date = (iso) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));

async function latest() {
  const response = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) throw new Error(String(response.status));
  const release = await response.json();
  const asset = release.assets.find((item) => /^Client-Rankup-Setup-.*\.exe$/.test(item.name));
  if (!asset) throw new Error('no installer');
  return { version: release.tag_name.replace(/^v/, ''), url: asset.browser_download_url, name: asset.name, size: asset.size, date: release.published_at };
}

latest().then((release) => {
  for (const link of document.querySelectorAll('[data-download]')) link.href = release.url;
  document.getElementById('meta').textContent = `Versão ${release.version} · ${mb(release.size)} · ${date(release.date)}`;
  document.getElementById('file-name').textContent = release.name;
}).catch(() => {
  // The links already open the release page, where the installer is the first file.
});

const isWindows = /Windows/i.test(navigator.userAgent) && !/Windows Phone/i.test(navigator.userAgent);
const status = document.getElementById('status');
if (!isWindows) {
  status.textContent = 'Você não está no Windows: o Client Rankup só roda no Windows 10 e 11. Mande este link para o seu PC.';
  status.classList.add('warn');
}

for (const link of document.querySelectorAll('[data-download]')) {
  link.addEventListener('click', () => {
    if (!isWindows) return;
    status.textContent = 'O download começou. Quando terminar, abra o arquivo. Se o Windows avisar, veja o passo 2.';
    status.classList.remove('warn');
    document.getElementById('passo-2').classList.add('focus');
  });
}
