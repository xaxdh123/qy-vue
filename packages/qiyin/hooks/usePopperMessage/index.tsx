import { h, nextTick, ref } from 'vue'
import { useCreateInstance } from '..'
import clsx from 'clsx'
import './index.css'

type MessageType = 'success' | 'error' | 'warning'
interface ClickObj {
  x: number
  y: number
}

function getMousePosition(e: MouseEvent): ClickObj {
  return {
    x: e.clientX,
    y: e.clientY
  }
}

export default function () {
  const createInstance = useCreateInstance()
  let lastMousePosition: ClickObj = { x: 0, y: 0 }

  // 跟踪鼠标位置
  if (typeof window !== 'undefined') {
    window.addEventListener('mousemove', (e: MouseEvent) => {
      lastMousePosition = getMousePosition(e)
    })
  }

  function showMessage(
    el: HTMLElement | ClickObj | 'mouse',
    msg: string,
    opts: {
      duration?: number
      type?: MessageType
    } = {}
  ) {
    const toaster = ref<HTMLDivElement>()
    opts = Object.assign(
      {
        duration: 1500,
        type: 'success'
      },
      opts
    )

    const rect =
      el === 'mouse'
        ? lastMousePosition
        : el instanceof HTMLElement
        ? el.getBoundingClientRect()
        : {
            x: el.x,
            y: el.y
          }

    const bgColor: Record<MessageType, string> = {
      success: 'bg-green-400',
      error: 'bg-red-400',
      warning: 'bg-yellow-500'
    }

    const { destroy } = createInstance(
      <div
        class={clsx(
          'qiyin__msg select-none border fixed z-[10000] text-[0.6rem] text-white px-1.5 py-1 rounded',
          bgColor[opts.type]
        )}
        style={`left: ${rect.x}px; top: ${rect.y}px;`}
      >
        {msg}
      </div>
    )

    setTimeout(() => {
      destroy()
    }, opts.duration)
    return { destroy }
  }

  return showMessage
}
