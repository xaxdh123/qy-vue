<template>
  <div>
    <div>
      <el-alert
        title="当前属性被循环引用"
        type="error"
        :closable="false"
        center
      />
    </div>
    <div class="mt-4 flex flex-wrap">
      <div
        v-for="(i, index) in simples"
        :key="i.value"
        class="flex items-center mb-2"
      >
        <router-link
          :to="getCodePath(i.value.split(':')[1])"
          target="_blank"
        >
          <el-button
            :type="i.dup ? 'danger' : 'primary'"
            link
          >
            {{ i.value }}
          </el-button>
        </router-link>
        <el-icon
          v-if="index !== simples.length - 1"
          class="mx-1"
        >
          <ArrowRightBold class="text-blue-400" />
        </el-icon>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getCodePath } from '@/utils'
const props = defineProps({
  isSimple: {
    type: String,
    default: ''
  }
})

const simples = computed(() => {
  const items = props.isSimple.split('==>')
  const circular = findDuplicates(items)

  return items.map(i => ({
    value: i,
    dup: circular.includes(i)
  }))
})

function findDuplicates (arr) {
  const duplicates = []

  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j] && !duplicates.includes(arr[i])) {
        duplicates.push(arr[i])
      }
    }
  }

  return duplicates
}
</script>
