import { debounce } from 'lodash-es'

export const vSelectLoadMore = {
  mounted(el, binding) {
    const { key, load } = binding.value || {}
    if (!key || typeof load !== 'function') return

    const bindDropdown = () => {
      const popper = document.querySelector(`.single-select-loadmore-${key}`)
      if (!popper) return

      const wrap = popper.querySelector('.el-scrollbar__wrap')
      if (!wrap || wrap._binded) return
      wrap._binded = true

      let lastScrollTop = 0
      let reachedBottom = false

      const debouncedLoad = debounce(
        () => {
          load()
        },
        160,
        {
          leading: true,
          trailing: false
        }
      )

      const onScroll = function () {
        const { scrollTop, scrollHeight, clientHeight } = this
        const isScrollDown = scrollTop > lastScrollTop
        const isBottom = scrollHeight - (scrollTop + clientHeight) <= 5

        // 只有：向下滚 + 第一次触底 才触发
        if (isScrollDown && isBottom && !reachedBottom) {
          reachedBottom = true
          debouncedLoad()
        }

        // 只要离开底部，重置锁
        if (!isBottom) {
          reachedBottom = false
        }

        lastScrollTop = scrollTop
      }

      wrap.addEventListener('scroll', onScroll)

      el._wrap = wrap
      el._onScroll = onScroll
    }

    el.addEventListener('click', bindDropdown)
    el._bindDropdown = bindDropdown
  },

  beforeUnmount(el) {
    if (el._wrap && el._onScroll) {
      el._wrap.removeEventListener('scroll', el._onScroll)
    }
    if (el._bindDropdown) {
      el.removeEventListener('click', el._bindDropdown)
    }
  }
}
