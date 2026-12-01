/** Hydrated own-account UI with synthetic actions/MFA; never calls external auth.
 * NODE_PATH=/tmp/ieht-signup-tools/node_modules node scripts/verify-account-ui.cjs
 * External tools esbuild0.27.3 + Playwright; Chromium via CHROMIUM_PATH.
 */
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert/strict'), esbuild = require('esbuild'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'), out = '/tmp/ieht-account-ui';
fs.mkdirSync(out, { recursive: true });
(async () => {
    await esbuild.build({ stdin: { contents: `import React from 'react';import{createRoot}from'react-dom/client';import{PasswordForm,SessionsForm}from'./components/myieht/account-forms';import{TwoFactorSettings}from'./components/myieht/two-factor-settings';import'./app/myieht/portal.css';createRoot(document.getElementById('root')).render(<main className="portal"><div className="portal-content"><h1>My account</h1><section className="portal-panel"><h2>Profile</h2><dl className="portal-facts"><div><dt>Name</dt><dd>Alex Player</dd></div><div><dt>Email</dt><dd>customer@example.test</dd></div><div><dt>Phone</dt><dd>5550000000</dd></div></dl></section><section className="portal-panel"><h2>Password</h2><PasswordForm/></section><section className="portal-panel"><h2>Two-factor authentication</h2><TwoFactorSettings/></section><section className="portal-panel"><h2>Sessions</h2><SessionsForm/></section></div></main>);`, resolveDir: root, loader: 'tsx' }, bundle: true, jsx: 'automatic', platform: 'browser', outfile: out + '/bundle.js', define: { 'process.env.NODE_ENV': '"development"' }, plugins: [{ name: 'accountfake', setup(b) { b.onResolve({ filter: /^(next\/navigation|@\/app\/myieht\/account\/actions|@\/lib\/myieht\/client)$/ }, a => ({ path: a.path, namespace: 'mock' })); b.onLoad({ filter: /.*/, namespace: 'mock' }, a => ({ loader: 'js', contents: a.path === 'next/navigation' ? `export function useRouter(){return{refresh(){window.refreshed=true}}}` : a.path.endsWith('/actions') ? `export async function changePassword(s,f){window.actions.push({op:'password'});return{success:'Password updated'}}export async function signOutAll(){return{error:'Fixture sign-out failure'}}` : `export function createPortalBrowserClient(){return{auth:{mfa:{listFactors:async()=>({data:{totp:window.verified?[{id:'factor',friendly_name:'MyIEHT',status:'verified'}]:[],all:[]}}),enroll:async()=>({data:{id:'factor',totp:{qr_code:'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"/%3E',secret:'TESTONLY'}}}),challengeAndVerify:async()=>{window.verified=true;return{}},unenroll:async()=>{window.verified=false;return{}}}}}}` })); } }] });
    const css = (await require('postcss')([require('@tailwindcss/postcss')()]).process(fs.readFileSync(root + '/app/globals.css', 'utf8'), { from: root + '/app/globals.css' })).css;
    const server = http.createServer((req, res) => { if (req.url === '/bundle.js' || req.url === '/bundle.css') {
        res.setHeader('Content-Type', req.url.endsWith('.js') ? 'text/javascript' : 'text/css');
        return res.end(fs.readFileSync(out + req.url));
    } if (req.url === '/global.css') {
        res.setHeader('Content-Type', 'text/css');
        return res.end(css);
    } res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/global.css"><link rel="stylesheet" href="/bundle.css"></head><body><div id="root"></div><script>window.actions=[];window.verified=false</script><script src="/bundle.js"></script></body></html>'); });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const base = `http://127.0.0.1:${server.address().port}`;
        await page.route('**/*', r => new URL(r.request().url()).origin === base ? r.continue() : r.abort());
        for (const width of [1440, 390, 320]) {
            await page.setViewportSize({ width, height: 1000 });
            await page.goto(base);
            await page.getByRole('button', { name: 'Set up authenticator' }).waitFor();
            assert.equal(await page.getByText('customer@example.test', {exact:true}).count(), 1);
            assert.equal(await page.locator('input[type=file],input[name=name],input[name=phone]').count(), 0);
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
            await page.getByLabel('New password', { exact: true }).fill('long fixture passphrase');
            await page.getByLabel('Confirm new password', { exact: true }).fill('long fixture passphrase');
            await page.getByRole('button', { name: 'Update password' }).click();
            await page.getByText('Password updated', { exact: true }).waitFor();
            await page.getByRole('button', { name: 'Set up authenticator' }).click();
            await page.getByLabel('Verification code', { exact: true }).fill('123456');
            await page.getByRole('button', { name: 'Verify and enable' }).click();
            await page.getByText(/Two-factor authentication is enabled/).waitFor();
            await page.getByRole('button', { name: 'Remove', exact: true }).click();
            await page.getByLabel('Verification code', { exact: true }).fill('123456');
            await page.getByRole('button', { name: 'Verify and remove' }).click();
            await page.getByText('Authenticator removed.', { exact: true }).waitFor();
            await page.getByRole('button', { name: 'Sign out of all devices' }).click();
            await page.getByRole('alert').filter({ hasText: 'Fixture sign-out failure' }).waitFor();
            await page.screenshot({ path: out + '/account-' + width + '.png', fullPage: true });
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
            console.log(JSON.stringify({ width, readonlyProfile: true, password: true, mfaEnableRemove: true, signoutFailure: true }));
        }
        assert.deepEqual(errors, []);
    }
    finally {
        await browser.close();
        server.close();
    }
})().catch(e => { console.error(e); process.exit(1); });
