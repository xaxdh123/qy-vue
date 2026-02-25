import { useBottomBar } from '@qiyin/hooks'
import type { Options } from '@qiyin/hooks/useBottomBar'
import type { RenderFunction } from 'vue'

export default function (render: (h: RenderFunction) => any, opts?: Options) {
  return useBottomBar(render, opts)
}
