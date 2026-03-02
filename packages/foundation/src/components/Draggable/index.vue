<template>
  <draggable
    v-model="data"
    :item-key="props.keyData"
    @start="drag=true"
    @end="add"
  >
    <template #item="{ element }">
      <el-tag
        :key="element[props.displayTemp]"
        style="margin-right: 6px; margin-top: 5px;"
        class="mx-1 cursor-move m-1"
        :closable="props.closable"
        :disable-transitions="false"
        @click="handleClick(element)"
        @close="handleClose(element)"
      >
        {{ element[props.displayTemp] }}
      </el-tag>
    </template>
  </draggable>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import draggable from 'vuedraggable'
const props = defineProps({
  dataTem: {
    type: Array,
    default: () => []
  },
  keyData: {
    type: String,
    default: ''
  },
  displayTemp: {
    type: String,
    default: ''
  },
  closable: {
    type: Boolean,
    default: true
  }
})
const emit = defineEmits(['close', 'returnData'])
const data = ref(props.dataTem)
watch(() => props.dataTem, () => {
  data.value = props.dataTem
})

function handleClose (tag) {
  data.value = data.value.filter(val => val[props.displayTemp] !== tag[props.displayTemp])
  add()
}

function handleClick(tag) {
  emit('tag-click', tag)
}
function add () {
  emit('returnData', data.value)
}
</script>

<style  scoped>

</style>
