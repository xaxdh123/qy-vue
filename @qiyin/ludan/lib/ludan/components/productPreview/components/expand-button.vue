<template>
  <el-button type="primary" link size="small" v-bind="attrs">
    <div class="flex items-center space-x-1 bg-white px-1">
      <template v-if="context.view === 'flat'">
        <span
          v-if="!expand"
          class="icon-[bx--expand-alt]"
          role="img"
          aria-hidden="true"
        ></span>
        <span
          v-else
          class="icon-[bx--collapse-alt]"
          role="img"
          aria-hidden="true"
        ></span>
      </template>
      <span
        v-else
        class="icon-[carbon--popup]"
        role="img"
        aria-hidden="true"
      ></span>
      <span>
        {{
          context.view === 'flat' ? (props.expand ? '收缩' : '展开') : '查看'
        }}
      </span>
    </div>
  </el-button>
</template>
<script setup>
import { useStore } from '../context'
const props = defineProps({
  expand: {
    type: Boolean,
    default: false
  }
})

const { context } = useStore()
const attrs = useAttrs()
</script>
