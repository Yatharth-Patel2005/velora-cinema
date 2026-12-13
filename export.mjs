import {cpSync,readFileSync,writeFileSync} from 'node:fs'
cpSync('public','web',{recursive:true})
cpSync('app/globals.css','web/style.css')
cpSync('licenses','web/licenses',{recursive:true})
writeFileSync('web/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Velora — Cinema & Live</title><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><main id="root"></main><script type="module" src="/main.js"></script></html>')
const client=readFileSync('public/main.js','utf8'),adapter=readFileSync('local.js','utf8')
writeFileSync('web/main.js',client.slice(0,client.indexOf('const api ='))+adapter+'\n'+client.slice(client.indexOf('const art =')).replace('Illustrative formats','Browser-local demo · Illustrative formats'))
