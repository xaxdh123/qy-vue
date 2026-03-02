// @ts-nocheck

import { generateApi, generateTemplates } from 'swagger-typescript-api'
import path from 'path'
import fs from 'fs'

export default function (baseUrl, docs, opts = {}) {
  const OUTPUT_DIR = path.resolve(baseUrl, opts.output ?? '../../src/api/__generated__')

  generateApi({
    commonUrl: '/permission-api/',
    base: opts.base ? `"${opts.base}"` : '(import.meta as any).env.VITE_APP_BASE_API',
    output: OUTPUT_DIR,
    modular: true,
    templates: path.resolve(__dirname, './templates'),
    routeTypes: true,
    httpClientType: 'axios',
    generateClient: true,
    codeGenConstructs: (constructs) => ({
      ...constructs
    }),
    primitiveTypeConstructs: (constructs) => ({
      ...constructs,
      object: () => 'any'
    }),
    hooks: {
      onFormatRouteName: (routeInfo, templateRouteName) => {
        if (routeInfo.operationId.includes('_')) {
          return routeInfo?.operationId?.match(/(.*)_/)[1]
        }
        return templateRouteName
      },
      onPrepareConfig: (configuration) => {
      // configuration.routes.combined = configuration.routes.combined.filter(route => route.moduleName !== "ws")
      },
      onCreateComponent: (component) => {},
      onCreateRequestParams: (rawType) => {},
      onCreateRoute: (routeData) => {},
      onCreateRouteName: (routeNameInfo, rawRouteInfo) => {},
      onFormatTypeName: (typeName, rawTypeName, schemaType) => {},
      onInit: (configuration) => {
        deleteDirectory(OUTPUT_DIR)
      },
      onPreParseSchema: (originalSchema, typeName, schemaType) => {},
      onParseSchema: (originalSchema, parsedSchema) => {}
    },
    url: docs
  }).then(async ({ files, configuration }) => {
    for (const file of files) {
      await fs.writeFileSync(getOutputFilename(file), file.fileContent)
    }
    try {
      await fs.writeFileSync(getOutputFilename({ fileName: 'index' }), indexExport(files))
    } catch(e) {
      console.log(e.message);
    }

  })
    .catch(e => console.error(e))

  function indexExport (files) {
    const NON_API = ['data-contracts', 'http-client']
    
    const contents = files
      .filter(i => !NON_API.includes(i.fileName))
      .map(({ fileName }) => {
        return `export { default as ${hyphenToCamelCase(fileName)}API } from './${fileName.replace(/\.[^.]+$/, '')}'`
      })
    return contents.join('\n')
  }

  function getOutputFilename ({ fileName }) {
    return `${OUTPUT_DIR}\\${fileName}.ts`
  }

  function hyphenToCamelCase (str) {
    return str.replace(/[-]([a-z])/g, function (match, group) {
      return group.toUpperCase()
    }).replace(/\.[^.]+$/, '')
  }

  function lintDisabled (content) {
    return `/* eslint-disable */\n/* tslint:disable */\n\n${content}`
  }

  function deleteDirectory (dirPath) {
    if (fs.existsSync(dirPath)) {
      const files = fs.readdirSync(dirPath)

      files.forEach(file => {
        const curPath = path.join(dirPath, file)

        if (fs.lstatSync(curPath).isDirectory()) {
          deleteDirectory(curPath)
        } else {
          fs.unlinkSync(curPath)
        }
      })

      // 删除目录
      fs.rmdirSync(dirPath)
      console.log(`目录 "${dirPath}" 已被删除！`)
    } else {
      console.log(`目录 "${dirPath}" 不存在！`)
    }
  }
}
