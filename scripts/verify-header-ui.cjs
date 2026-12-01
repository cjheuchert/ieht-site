/** Isolated hydrated real header. No credentials/network auth. External tooling:
 * npm install --prefix /tmp/ieht-signup-tools esbuild@0.27.3 playwright@1.58.2
 * NODE_PATH=/tmp/ieht-signup-tools/node_modules node scripts/verify-header-ui.cjs
 * Chromium: CHROMIUM_PATH or /usr/bin/chromium. Screenshots /tmp/ieht-header-ui.
 */
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert/strict'), esbuild = require('esbuild'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'), out = '/tmp/ieht-header-ui';
fs.mkdirSync(out, { recursive: true });
(async () => {
    await esbuild.build({ stdin: { contents: `import React from 'react';import {createRoot} from 'react-dom/client';import {HeaderAccount} from './components/header-account';import {SiteNavigation} from './components/site-navigation';const mode=new URL(location.href).searchParams.get('mode');const profile=mode==='guest'?null:{name:'Alex Player With A Longer Family Name',avatarUrl:mode==='avatar'?'/avatar.svg':mode==='broken'?'/broken.png':null};createRoot(document.getElementById('root')).render(<><header className="site-header"><div className="header-inner"><a className="brand" href="/"><img src="/logo.svg" alt="Inside Edge" width="178" height="77"/></a><SiteNavigation items={[{label:'Programs',url:'/programs'},{label:'Our story',url:'/about'},{label:'Our coaches',url:'/coaches'},{label:'News',url:'/blog'},{label:'Contact',url:'/contact'}]}/><HeaderAccount profile={profile}/></div></header><main style={{padding:30}}><h1>Header fixture</h1><button id="outside" style={{marginTop:400}}>Outside control</button></main></>);`, resolveDir: root, loader: 'tsx' }, bundle: true, jsx: 'automatic', platform: 'browser', outfile: path.join(out, 'bundle.js'), define: { 'process.env.NODE_ENV': '"development"' }, plugins: [{ name: 'nextfixture', setup(build) { build.onResolve({ filter: /^(next\/(link|navigation)|@\/app\/myieht\/account\/actions)$/ }, a => ({ path: a.path, namespace: 'mock' })); build.onLoad({ filter: /.*/, namespace: 'mock' }, a => ({ loader: 'jsx', resolveDir: root, contents: a.path.endsWith('/actions') ? `export async function signOutAccount(){window.signedOut=true}` : a.path === 'next/link' ? `import React from 'react';export default function Link({children,onClick,href,...props}){return <a {...props} href={href} onClick={event=>{onClick?.(event);event.preventDefault();history.pushState({},'',href);window.dispatchEvent(new PopStateEvent('popstate'));}}>{children}</a>}` : `import {useSyncExternalStore} from 'react';const subscribe=callback=>{window.addEventListener('popstate',callback);return()=>window.removeEventListener('popstate',callback)};const router={refresh(){window.refreshCount=(window.refreshCount||0)+1}};export function usePathname(){return useSyncExternalStore(subscribe,()=>location.pathname)}export function useRouter(){return router}` })); } }] });
    const css = (await require('postcss')([require('@tailwindcss/postcss')()]).process(fs.readFileSync(path.join(root, 'app/globals.css'), 'utf8'), { from: path.join(root, 'app/globals.css') })).css + '\n' + fs.readFileSync(path.join(root, 'app/account-menu.css'), 'utf8');
    const server = http.createServer((req, res) => { const url = new URL(req.url, 'http://localhost'); if (url.pathname === '/bundle.js') {
        res.setHeader('Content-Type', 'text/javascript');
        return res.end(fs.readFileSync(path.join(out, 'bundle.js')));
    } if (url.pathname === '/style.css') {
        res.setHeader('Content-Type', 'text/css');
        return res.end(css);
    } if (url.pathname === '/logo.svg') {
        res.setHeader('Content-Type', 'image/png');
        return res.end(fs.readFileSync(path.join(root, 'public/images/ie-logo-inverted.png')));
    } if (url.pathname === '/avatar.svg') {
        res.setHeader('Content-Type', 'image/svg+xml');
        return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="red"/></svg>');
    } if (url.pathname === '/broken.png') {
        res.statusCode = 404;
        return res.end();
    } res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/style.css"></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>'); });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const base = `http://127.0.0.1:${server.address().port}`;
        await page.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
        for (const width of [1440, 390, 320])
            for (const mode of ['guest', 'avatar', 'initials', 'broken']) {
                await page.setViewportSize({ width, height: 900 });
                await page.goto(base + '/?mode=' + mode);
                if (mode === 'guest') {
                    await page.getByRole('link', { name: 'Login', exact: true }).waitFor();
                    assert.match(await page.getByRole('link', { name: 'Login', exact: true }).getAttribute('href'), /^https:\/\/identity\.insideedgehockey\.com/);
                }
                else {
                    const button = page.locator('.account-trigger');
                    await button.waitFor();
                    assert.match(await button.getAttribute('aria-label'), /Account menu for Alex Player/);
                    if (mode === 'avatar')
                        assert.ok(await button.locator('img').evaluate(img => img.complete && img.naturalWidth > 0));
                    if (mode === 'broken') {
                        await page.waitForTimeout(100);
                        assert.equal(await button.locator('img').isVisible(), false);
                        assert.equal(await button.locator('.account-avatar span').innerText(), 'AP');
                    }
                    await button.focus();
                    await page.keyboard.press('Enter');
                    assert.equal(await button.getAttribute('aria-expanded'), 'true');
                    const menu = page.getByRole('navigation', { name: 'Your account' });
                    await menu.waitFor();
                    assert.equal(await menu.getByRole('link', { name: 'My account', exact: true }).getAttribute('href'), '/myieht/account');
                    assert.equal(await menu.locator('a[href*="apphub"],a[href="https://identity.insideedgehockey.com/account"]').count(), 0);
                    assert.deepEqual(await menu.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href'))), ['/myieht/dashboard','/myieht/account','/myieht/players','/myieht/registrations','/myieht/billing']);
                    assert.equal(await page.getByRole('navigation', {name:'Main navigation'}).getByRole('link', {name:'MyIEHT', exact:true}).count(), 0);
                    await page.keyboard.press('Tab');
                    assert.equal(await page.locator(':focus').getAttribute('href'), '/myieht/dashboard');
                    for (const href of ['/myieht/account','/myieht/players','/myieht/registrations','/myieht/billing']) {
                        await page.keyboard.press('Tab');
                        assert.equal(await page.locator(':focus').getAttribute('href'), href);
                    }
                    await page.keyboard.press('Tab');
                    assert.equal(await page.locator(':focus').innerText(), 'Sign out');
                    await page.keyboard.press('Enter');
                    await page.waitForFunction(() => window.signedOut === true);
                    if (!(await menu.count())) await button.click();
                    await page.screenshot({ path: `${out}/${mode}-${width}-open.png`, fullPage: true });
                    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
                    await page.keyboard.press('Escape');
                    assert.equal(await menu.count(), 0);
                    assert.equal(await button.evaluate(el => el === document.activeElement), true);
                    assert.equal(await button.getAttribute('aria-expanded'), 'false');
                    await button.click();
                    await page.locator('#outside').click();
                    assert.equal(await menu.count(), 0);
                    await button.click();
                    await page.keyboard.press('Tab');
                    assert.equal(await menu.isVisible(), true);
                    await page.locator('#outside').focus();
                    assert.equal(await menu.count(), 0);
                    for (const [label,href] of [['My account','/myieht/account'],['Players','/myieht/players']]) {
                        await button.click();
                        await menu.getByRole('link', {name:label,exact:true}).click();
                        await page.waitForURL(base + href);
                        assert.equal(await menu.count(), 0);
                        await button.click();
                        assert.equal(await menu.getByRole('link', {name:label,exact:true}).getAttribute('aria-current'), 'page');
                        await page.keyboard.press('Escape');
                    }
                    await button.click();
                    await page.evaluate(() => { history.pushState({},'', '/about'); window.dispatchEvent(new PopStateEvent('popstate')); });
                    await page.waitForFunction(() => !document.querySelector('.account-dropdown'));
                    await page.evaluate(() => { window.refreshCount=0;window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange')); });
                    assert.equal(await page.evaluate(() => window.refreshCount), 2);
                }
                if (width < 640) {
                    await page.getByRole('button', {name:'Menu',exact:true}).click();
                    const navigation = page.getByRole('navigation', {name:'Main navigation'});
                    await navigation.getByRole('link', {name:'Programs',exact:true}).waitFor();
                    assert.equal(await navigation.getByRole('link', {name:'MyIEHT',exact:true}).count(), 0);
                    await page.getByRole('button', {name:'Close menu',exact:true}).click();
                }
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
                console.log(JSON.stringify({ width, mode, passed: true }));
            }
        assert.deepEqual(errors, []);
    }
    finally {
        await browser.close();
        server.close();
    }
})().catch(e => { console.error(e); process.exit(1); });
