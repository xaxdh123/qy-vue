import buildApi from '@qiyin/build/api-build/api-types'
import path from 'path'

buildApi(
  __dirname,
  'http://192.168.22.102:31400/v3/api-docs',
  {
    output: path.resolve(__dirname, '../../api/__generated__'),
    base: `(import.meta as any).env.VITE_APP_BASE_API`
  }
)
