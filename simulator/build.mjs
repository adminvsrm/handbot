import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const license=await readFile(createRequire(import.meta.url).resolve('three').replace(/build[\\/]three.cjs$/,'LICENSE'),'utf8')
const js=await build({entryPoints:['scene.mjs'],bundle:true,minify:true,write:false})
const html=await readFile('template.html','utf8')
await writeFile('HandBot.html',html.replace('<!-- app -->',()=>`<!-- ${license} --><script>${js.outputFiles[0].text}</script>`))
