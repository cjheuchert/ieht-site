/** Isolated hydrated portal pages: real React components, synthetic RPC/action data.
 * No auth bypass in app code, no database credentials, no external requests/emails.
 * Install tools separately: npm install --prefix /tmp/ieht-signup-tools esbuild@0.27.3 playwright@1.58.2
 * NODE_PATH=/tmp/ieht-signup-tools/node_modules node scripts/verify-myieht-ui.cjs
 * CHROMIUM_PATH default /usr/bin/chromium. Artifacts /tmp/ieht-myieht-ui.
 * SQL authorization is verified separately in PlayerDB/Registrations fixtures.
 */
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert/strict'), esbuild = require('esbuild'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'), out = '/tmp/ieht-myieht-ui';
fs.mkdirSync(out, { recursive: true });
const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const player = { player_number: '12345678', first_name: 'Alex', last_name: 'Example', date_of_birth: '2016-05-04', height_cm: 145, weight_kg: 38, shoots_catches: 'left', position: 'forward', is_creator: true };
const program = { id: id(1), name: 'Summer skills — U11', program_type: 'clinic', season: 'Summer', year: 2027, price_cents: 12000, capacity: 24, enrolled_count: 18, venue: 'Burnaby Eight Rinks', birth_year_min: 2015, birth_year_max: 2016 };
const registration = { id: id(2), player_number: player.player_number, first_name: player.first_name, last_name: player.last_name, offering_id: program.id, program_name: program.name, program_type: 'clinic', status: 'confirmed', can_manage: true, created_at: '2026-11-24T12:00:00Z' };
const session = { id: id(3), registration_id: registration.id, player_number: player.player_number, player_name: 'Alex Example', offering_id: program.id, program_name: program.name, starts_at: '2027-07-12T16:00:00Z', ends_at: '2027-07-12T17:00:00Z', venue: program.venue, status: 'scheduled', revision: 2 };
const payment = { id: id(4), amount_cents: 12000, method: 'etransfer', reference: 'Fixture receipt', paid_at: '2026-11-24T12:00:00Z', receipt_number: '2001' };
const invoice = { id: id(5), invoice_number: '1001', enrolment_id: registration.id, program_name: program.name, player_number: player.player_number, player_name: 'Alex Example', total_cents: 12000, currency: 'CAD', status: 'paid', paid_cents: 12000, balance_cents: 0, issued_at: '2026-11-24T12:00:00Z', lines: [{ description: program.name, quantity: 1, unit_price_cents: 12000, total_cents: 12000 }], payments: [payment] };
const fixtures = { player, program, registration, session, invoice, account: { link_handle: id(6), name: 'Taylor Linked', revoked: false } };
const files = ['dashboard', 'players', 'players/new', 'players/link', 'players/[number]', 'registrations', 'registrations/new', 'registrations/[id]', 'billing', 'billing/[id]', 'billing/[id]/receipts/[payment]'];
const imports = files.map((f, i) => `import P${i} from './app/myieht/${f}/page';`).join('\n');
const entry = `import React from 'react';import {createRoot} from 'react-dom/client';import Layout from './app/myieht/layout';${imports}
const path=location.pathname.slice('/myieht/'.length);let index=${JSON.stringify(files)}.indexOf(path);let params={};if(index<0&&/^players\\/\\d{8}$/.test(path)){index=4;params.number=path.split('/')[1]}if(index<0&&path.startsWith('registrations/')){index=7;params.id=path.split('/')[1]}if(index<0&&path.startsWith('billing/')){index=path.includes('/receipts/')?10:9;params.id=path.split('/')[1];params.payment=path.split('/')[3]}
async function resolveServer(node){if(Array.isArray(node))return Promise.all(node.map(resolveServer));if(!React.isValidElement(node))return node;if(typeof node.type==='function'&&node.type.constructor.name==='AsyncFunction')return resolveServer(await node.type(node.props));if(node.props.children)return React.cloneElement(node,{},await resolveServer(node.props.children));return node;}
try{const page=await [${files.map((_, i) => 'P' + i).join(',')}][index]({params:Promise.resolve(params)});createRoot(document.getElementById('root')).render(await resolveServer(await Layout({children:page})))}catch(error){if(error.message==='NOT_FOUND')document.getElementById('root').textContent='Record unavailable';else throw error}`;
const authMock = `export async function requirePortal(){return {account:{name:'Fixture Account'}}}export async function portalRead(schema,rpc,args={}){const f=window.fixture,mode=new URL(location.href).searchParams.get('mode'),denied=mode==='empty'||(mode==='linked'&&sessionStorage.revoked==='true');if(rpc==='my_players')return denied?[]:[{...f.player,is_creator:mode!=='linked'}];if(rpc==='other_accounts')return [{...f.account,revoked:sessionStorage.revoked==='true'}];if(rpc==='customer_registrations')return denied?[]:[{...f.registration,can_manage:mode!=='linked'}];if(rpc==='customer_calendar')return denied?[]:[f.session];if(rpc==='customer_billing')return mode==='linked'||denied?[]:[f.invoice];if(rpc==='customer_programs')return [f.program,{...f.program,id:'${id(7)}',name:'Spring Team U11',program_type:'team',enrolled_count:24}];throw Error('Unknown fixture RPC '+rpc)}`;
(async () => {
    await esbuild.build({ stdin: { contents: entry, resolveDir: root, loader: 'tsx' }, bundle: true, format: 'esm', platform: 'browser', jsx: 'automatic', outfile: path.join(out, 'bundle.js'), define: { 'process.env.NODE_ENV': '"development"' }, plugins: [{ name: 'portal-fixture', setup(build) { build.onResolve({ filter: /^(next\/(link|navigation)|@\/lib\/myieht\/auth|@\/app\/myieht\/actions)$/ }, a => ({ path: a.path, namespace: 'fixture' })); build.onLoad({ filter: /.*/, namespace: 'fixture' }, a => ({ loader: 'jsx', resolveDir: root, contents: a.path === 'next/link' ? `import React from 'react';export default function Link({children,...props}){return <a {...props}>{children}</a>}` : a.path === 'next/navigation' ? `export function notFound(){throw Error('NOT_FOUND')}export function usePathname(){return location.pathname}` : a.path.endsWith('/auth') ? authMock : `export async function portalMutation(state,data){const fields=Object.fromEntries(data);window.actions.push(fields);if(fields.operation==='account-access')sessionStorage.revoked=String(fields.allow!=='true');return {success:'Fixture action completed'}}` })); } }] });
    const css = (await require('postcss')([require('@tailwindcss/postcss')()]).process(fs.readFileSync(path.join(root, 'app/globals.css'), 'utf8'), { from: path.join(root, 'app/globals.css') })).css;
    fs.writeFileSync(path.join(out, 'global.css'), css);
    const server = http.createServer((req, res) => { const url = new URL(req.url, 'http://localhost'); if (['/bundle.js', '/bundle.css', '/global.css'].includes(url.pathname)) {
        res.setHeader('content-type', url.pathname.endsWith('.js') ? 'text/javascript' : 'text/css');
        return res.end(fs.readFileSync(path.join(out, url.pathname)));
    } res.setHeader('content-type', 'text/html; charset=utf-8'); res.end('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/global.css"><link rel="stylesheet" href="/bundle.css"></head><body><div id="root"></div><script>window.fixture=' + JSON.stringify(fixtures) + ';window.actions=[];window.print=()=>{window.printCalled=true}</script><script type="module" src="/bundle.js"></script></body></html>'); });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
        page.on('dialog', dialog => dialog.accept());
        const base = `http://127.0.0.1:${server.address().port}`;
        await page.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
        const routes = ['dashboard', 'players', 'players/new', 'players/link', 'players/12345678', 'registrations', 'registrations/new', 'registrations/' + registration.id, 'billing', 'billing/' + invoice.id, 'billing/' + invoice.id + '/receipts/' + payment.id];
        for (const width of [1440, 390]) {
            await page.setViewportSize({ width, height: 1000 });
            for (const route of routes) {
                await page.goto(base + '/myieht/' + route);
                await page.locator('.portal').waitFor();
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, route);
                if (route === 'players/link') {
                    await page.getByLabel('Name and date of birth', { exact: true }).check();
                    await page.getByLabel('First name', { exact: true }).fill('Alex');
                    await page.getByLabel('Last name', { exact: true }).fill('Example');
                    await page.getByLabel('Date of birth', { exact: true }).fill('2016-05-04');
                    assert.equal(await page.locator('[name=player_number]').count(), 0);
                    await page.getByRole('button', { name: 'Link player', exact: true }).click();
                    await page.getByRole('status').waitFor();
                    const action = await page.evaluate(() => actions[0]);
                    assert.equal(action.method, 'identity');
                    assert.equal(action.date_of_birth, '2016-05-04');
                }
                if (route === 'registrations/new') {
                    await page.locator('select[name=player_number]').selectOption(player.player_number);
                    await page.locator('select[name=offering_id]').selectOption(id(7));
                    await page.getByText(/Team registration · no scheduled sessions/).waitFor();
                    await page.getByText(/Full — registration joins the waitlist/).waitFor();
                    await page.locator('select[name=offering_id]').selectOption(program.id);
                    await page.getByRole('button', {name:'Submit registration',exact:true}).click();
                    await page.getByRole('status').waitFor();
                    const submitted = await page.evaluate(() => actions[0]);
                    assert.equal(submitted.offering_id, program.id);
                    assert.equal(submitted.player_number, player.player_number);
                    assert.equal(submitted.account_id, undefined);
                }
                if (route === 'players/12345678') {
                    await page.getByRole('heading', { name: 'Taylor Linked' }).waitFor();
                    assert.equal(await page.getByText('linked@example.invalid').count(), 0);
                }
                if (route.includes('/receipts/')) {
                    await page.getByRole('button', { name: 'Print / save PDF' }).click();
                    assert.equal(await page.evaluate(() => printCalled), true);
                    await page.emulateMedia({ media: 'print' });
                    assert.equal(await page.getByRole('button', { name: 'Print / save PDF' }).isVisible(), false);
                    await page.emulateMedia({ media: 'screen' });
                }
                await page.screenshot({ path: path.join(out, route.replaceAll('/', '_') + '-' + width + '.png'), fullPage: true });
                console.log(JSON.stringify({ route, width, passed: true }));
            }
            await page.goto(base + '/myieht/players/12345678?mode=linked');
            await page.locator('.portal').waitFor();
            assert.equal(await page.getByRole('heading', { name: 'Other linked accounts' }).count(), 0);
            await page.goto(base + '/myieht/registrations/' + registration.id + '?mode=linked');
            await page.locator('.portal').waitFor();
            assert.equal(await page.getByRole('button', { name: 'Cancel registration' }).count(), 0);
            await page.goto(base + '/myieht/billing/' + invoice.id + '?mode=linked');
            await page.getByText('Record unavailable', { exact: true }).waitFor();
            await page.goto(base + '/myieht/players/12345678');
            await page.getByRole('button', { name: 'Remove access', exact: true }).click();
            await page.getByRole('status').waitFor();
            await page.goto(base + '/myieht/dashboard?mode=linked');
            await page.locator('.portal').waitFor();
            assert.match(await page.locator('.portal-stats').innerText(), /0\s+Linked players/);
            assert.equal(await page.getByText(program.name, { exact: true }).count(), 0);
            await page.goto(base + '/myieht/players/12345678');
            await page.getByRole('button', { name: 'Restore access', exact: true }).click();
            await page.getByRole('status').waitFor();
            await page.goto(base + '/myieht/dashboard?mode=linked');
            await page.locator('.portal').waitFor();
            assert.match(await page.locator('.portal-stats').innerText(), /1\s+Linked players/);
        }
        assert.deepEqual(errors, []);
    }
    finally {
        await browser.close();
        server.close();
    }
})().catch(e => { console.error(e); process.exit(1); });
