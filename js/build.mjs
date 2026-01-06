import * as esbuild from 'esbuild'
import fs from 'node:fs'

let CSSMinifyPlugin = {
    name: "CSSMinify",
    setup(build) {
        build.onLoad({ filter: /\.css$/ }, async (args) => {
            let text = await fs.promises.readFile(args.path, "utf8")
            return {
                contents: (await esbuild.transform(text, { loader: "css", minify: true })).code,
                loader: "text",
            }
        })
    },
}

let workerPlugin = {
    name: "worker",
    setup(build) {
        build.onLoad({ filter: /worker\.js$/ }, async (args) => {
            let text = await fs.promises.readFile(args.path, "utf8")
            return {
                contents: (await esbuild.transform(text, { minify: true })).code,
                loader: "text",
            }
        })
    },
}

await esbuild.build({
    entryPoints: ["src/worker.ts"],
    bundle: true,
    target: ["es2020"],
    outfile: "dist/worker.js",
})

await esbuild.build({
    entryPoints: ["src/main.tsx"],
    bundle: true,
    minify: true,
    loader: { ".wasm": "binary" },
    target: ["es2020"],
    outfile: "dist/powcaptcha.js",
    plugins: [CSSMinifyPlugin, workerPlugin],
})
