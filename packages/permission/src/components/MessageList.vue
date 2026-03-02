<template>
  <div class="message-list">
    <div class="font-sans text-2xl mt-6 mb-4 flex justify-between items-center">
      <div class="flex items-center">
        <el-badge
          :value="board.filter((i) => i.unreadFlag === true).length"
          :hidden="!board.filter((i) => i.unreadFlag === true).length"
          class="item"
          ><span class="text-gray-800 font-bold">近30天消息</span></el-badge
        >

        <span class="text-sm ml-3 text-gray-500">Message List</span>
      </div>
      <el-button
        size="small"
        v-if="board.filter((i) => i.unreadFlag === true).length"
        @click="markAllRead"
        >全部已读</el-button
      >
    </div>
    <div
      class="divide-y px-4 bg-white shadow-lg rounded-xl py-4 max-h-[500px] overflow-auto"
    >
      <div
        v-for="(msg, index) in board"
        :key="msg.noticeId || index"
        class="py-3"
        @click="setMessageRead(msg)"
      >
        <div class="flex justify-start items-start">
          <template v-if="msg.noticeType === '1'">
            <div class="bg-sky-100 dashboard-icon">
              <div
                class="icon-[tabler--message] text-sky-500"
                role="img"
                aria-hidden="true"
              ></div>
            </div>
          </template>
          <template v-else-if="msg.noticeType === '2'">
            <div class="bg-blue-100 dashboard-icon">
              <div
                class="icon-[tabler--message] text-blue-500"
                role="img"
                aria-hidden="true"
              ></div>
            </div>
          </template>
          <template v-else>
            <div class="bg-red-100 dashboard-icon">
              <div
                class="icon-[pajamas--warning] text-red-500"
                role="img"
                aria-hidden="true"
              ></div>
            </div>
          </template>
          <div class="w-full">
            <div class="text-black font-medium text-sm">
              {{ msg.noticeTitle }}
              <span
                v-if="msg.unreadFlag"
                class="inline-block w-2 h-2 bg-red-500 rounded-full ml-2 align-middle"
              />
            </div>
            <div
              class="text-xs text-gray-600 mt-1.5 w-full break-all [&_a]:text-blue-500 [&_a]:underline [&_a]:font-bold"
              v-html="replaceAllLinkText(msg.noticeContent)"
            ></div>
            <div class="text-right mt-1 text-xs text-gray-500">
              {{ msg.createTime }}
            </div>
          </div>
        </div>
        <el-divider
          v-if="index !== board.length - 1"
          class="!my-3"
        ></el-divider>
      </div>
    </div>
  </div>
</template>

<script setup>
import { watch, onMounted, ref } from 'vue'
import to from 'await-to-js'
import request from '@/utils/request'
import { ElMessage } from 'element-plus'

const props = defineProps({
  board: {
    type: Array,
    default: () => []
  }
})

// localStorage key (可根据需要改名或加版本号)
const STORAGE_KEY = 'permission_read_notices_v1'

function loadReadIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Set()
    const arr = JSON.parse(raw)
    return new Set(arr.map((i) => String(i)))
  } catch (e) {
    console.warn('读取已读消息失败', e)
    return new Set()
  }
}

function saveReadIds(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)))
  } catch (e) {
    console.warn('保存已读消息失败', e)
  }
}

const readIds = ref(loadReadIds())

// 将 props.board 标记为已读/未读（修改对象内属性以便模板显示）
function applyLocalReadState() {
  if (!props.board || !props.board.length) return
  props.board.forEach((item) => {
    const id = String(item.noticeId ?? item.id ?? '')
    // 如果本地记录中存在，则视为已读
    item.unreadFlag = !readIds.value.has(id)
  })
}

function replaceAllLinkText(htmlString) {
  // 1. 创建一个临时的 DOM 元素（在内存中，不会渲染到页面）
  const tempContainer = document.createElement('div')

  // 2. 将HTML字符串设置到临时元素中，使其被解析为DOM
  tempContainer.innerHTML = htmlString

  // 3. 在这个临时DOM中查找所有的 <a> 标签
  const links = tempContainer.querySelectorAll('a')

  // 4. 遍历所有找到的 <a> 标签
  links.forEach((link) => {
    // 5. 将它们的文本内容替换为 "网页链接"
    // 注意：使用 textContent 会移除 <a> 标签内部可能存在的其他HTML标签（如 <span> 或 <img>）
    link.textContent = '网页链接'
  })

  // 6. 返回修改后元素的 innerHTML
  return tempContainer.innerHTML
}

// 当 board 发生变化时应用本地读状态
watch(
  () => props.board,
  () => {
    applyLocalReadState()
  },
  { immediate: true }
)

onMounted(() => {
  applyLocalReadState()
})

function markAllRead() {
  try {
    if (!props.board || !props.board.length) return
    const unreadItems = props.board.filter((i) => i.unreadFlag === true)
    if (!unreadItems.length) {
      ElMessage.info('暂无未读消息')
      return
    }

    // 更新本地状态并保存到 localStorage
    unreadItems.forEach((item) => {
      const id = String(item.noticeId ?? item.id ?? '')
      if (id) readIds.value.add(id)
      item.unreadFlag = false
    })
    saveReadIds(readIds.value)
  } catch (e) {
    console.error('全部标记已读失败', e)
    ElMessage.error('全部标记已读失败')
  }
}

async function setMessageRead(row) {
  try {
    // 标记本地已读并保存
    const id = String(row.noticeId ?? row.id ?? '')
    if (id) {
      readIds.value.add(id)
      saveReadIds(readIds.value)
      row.unreadFlag = false
    }
  } catch (e) {
    console.error('标记消息已读失败', e)
    ElMessage.error('标记已读失败')
  }
}
</script>

<style scoped lang="scss">
.dashboard-icon {
  @apply flex items-center justify-center rounded-lg p-2.5 text-2xl mr-4;
}
</style>
