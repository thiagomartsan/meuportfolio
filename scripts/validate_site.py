from pathlib import Path
from bs4 import BeautifulSoup
import sys,re
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
GA_ID = 'G-1WBRRW7W12'
errors = []

for p in ROOT.rglob('*.html'):
    s = p.read_text(encoding='utf-8')
    soup = BeautifulSoup(s, 'html.parser')

    # Consent loader must gate Analytics until the visitor chooses analysis cookies.
    if '/js/consent.js' not in s:
        errors.append(f'{p}: consent.js ausente')
    if '/js/analytics.js' not in s:
        errors.append(f'{p}: analytics.js ausente')

    if p.name == '404.html':
        continue

    if not soup.title or not soup.title.get_text(strip=True):
        errors.append(f'{p}: title ausente')
    if not soup.find('meta', attrs={'name':'description'}):
        errors.append(f'{p}: description ausente')
    if not soup.find('link', rel='canonical'):
        errors.append(f'{p}: canonical ausente')
    if len(soup.find_all('h1')) != 1:
        errors.append(f'{p}: esperado 1 H1, encontrou {len(soup.find_all("h1"))}')
    if 'tm21-eta.vercel.app' in s:
        errors.append(f'{p}: domínio antigo encontrado')
    if re.search(r'SEU[-_ ]?DOMINIO|LOREM IPSUM|\[NOME\]', s, re.I):
        errors.append(f'{p}: placeholder encontrado')


consent_js = (ROOT / 'js' / 'consent.js').read_text(encoding='utf-8')
if GA_ID not in consent_js:
    errors.append('consent.js: ID GA4 ausente')
if 'googletagmanager.com/gtag/js' not in consent_js:
    errors.append('consent.js: carregamento da tag Google ausente')
if 'tm21_cookie_choice' not in consent_js:
    errors.append('consent.js: preferência de cookies ausente')

analytics_js = (ROOT / 'js' / 'analytics.js').read_text(encoding='utf-8')
for event in ['click_whatsapp', 'click_email', 'click_linkedin', 'view_project', 'generate_lead', 'form_submit_success', 'form_submit_error', 'page_not_found']:
    if event not in analytics_js:
        errors.append(f'analytics.js: evento {event} ausente')

# Public sitemap URLs must resolve to canonical, indexable HTML files.
origin = 'https://tm21.com.br'
ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
required_public = {origin + '/lucro-com-visao/', origin + '/lucro-com-visao/materiais-gratuitos/'}
intentional_noindex = {'lucro-com-visao/obrigado/index.html', 'lucro-com-visao/privacidade/index.html'}
seen = set()
try:
    sitemap = ET.parse(ROOT / 'sitemap.xml')
    for loc in sitemap.findall('s:url/s:loc', ns):
        url = (loc.text or '').strip()
        parsed = urlsplit(url)
        if parsed.scheme != 'https' or parsed.netloc != 'tm21.com.br' or parsed.query or parsed.fragment or '..' in parsed.path.split('/'):
            errors.append(f'sitemap: URL invalida {url}')
            continue
        if url in seen:
            errors.append(f'sitemap: URL duplicada {url}')
        seen.add(url)
        p = ROOT / parsed.path.lstrip('/')
        if parsed.path.endswith('/'):
            p = p / 'index.html'
        if not p.is_file():
            errors.append(f'sitemap: arquivo ausente {url}')
            continue
        soup = BeautifulSoup(p.read_text(encoding='utf-8'), 'html.parser')
        canonical = soup.find('link', rel='canonical')
        if not canonical or canonical.get('href') != url:
            errors.append(f'sitemap: canonical divergente {url}')
        for tag in soup.find_all('meta'):
            if tag.get('name', '').lower() in ('robots', 'googlebot') and re.search(r'\\b(?:noindex|none)\\b', tag.get('content', ''), re.I):
                errors.append(f'sitemap: indexacao bloqueada {url}')
    for url in sorted(required_public - seen):
        errors.append(f'sitemap: pagina publica obrigatoria ausente {url}')
except (ET.ParseError, OSError, ValueError) as exc:
    errors.append(f'sitemap: {exc}')

for rel in sorted(intentional_noindex):
    p = ROOT / rel
    if not p.is_file():
        errors.append(f'{rel}: pagina auxiliar ausente')
        continue
    soup = BeautifulSoup(p.read_text(encoding='utf-8'), 'html.parser')
    if not any(re.search(r'\\b(?:noindex|none)\\b', tag.get('content', ''), re.I) for tag in soup.find_all('meta', attrs={'name': 'robots'})):
        errors.append(f'{rel}: noindex intencional ausente')

if errors:
    print('\n'.join(errors))
    sys.exit(1)

print('TM21 QA: SEO, domínio, GA4 e eventos principais OK')
