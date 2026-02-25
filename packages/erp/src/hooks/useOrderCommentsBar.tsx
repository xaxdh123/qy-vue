import { useBottomBar } from '@qiyin/hooks'
import { computed, ref, Ref, watch } from 'vue'
//@ts-ignore
import OrderComments from '@/components/OrderComments'
import { ElIcon } from 'element-plus'
import { Close } from '@element-plus/icons-vue'

export default function (
  flowId: Ref<number>,
  id: string,
  defaultSlot = () => null
) {
  const showCommentsBar = ref(true)
  const ishideing = ref(true)
  const { hide, show, setHeight } = useBottomBar(
    (h) => {
      return computed(() => {
        let bar = null
        if (flowId.value && showCommentsBar.value) {
          bar = (
            <div class="relative bottom-bar-content">
              <span
                onClick={() => {
                  hideCommentsBar()
                }}
                class="rounded inline-flex transition-all items-center justify-center p-2 shadow hover:shadow-md text-black cursor-pointer hover:text-primary bg-white absolute right-1 top-1 z-10"
              >
                <ElIcon size={20} class="">
                  <Close></Close>
                </ElIcon>
              </span>
              <OrderComments flow-id={flowId.value} />
            </div>
          )
        }
        const hideCommentsBar = defaultSlot
          ? () => {
              // showCommentsBar.value = false
              setHeight(48)
            }
          : hide
        if (bar) {
          return (
            <div class="flex-col">
              {defaultSlot()}
              {bar}
            </div>
          )
        } else {
          return defaultSlot()
        }
      })
    },
    { id }
  )

  watch(flowId, () => {
    if (flowId.value) {
      console.log(flowId.value, 'flowId.value')
      setHeight?.(300)
      showCommentsBar.value = true
      ishideing.value = true
    }
  })
}
