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
        :closable="closable"
        :disable-transitions="false"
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
  defaultData: {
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
  let flag = false
  // eslint-disable-next-line array-callback-return
  props.defaultData.split(',').map(value => {
    if (tag.attrValueDevelop ? tag.attrValueDevelop === value : tag.attrLimitDevelopValue === value) flag = true
  })
  if (flag) {
    return ElMessage.error('默认值不能删除')
  }
  data.value = data.value.filter(val => val[props.displayTemp] !== tag[props.displayTemp])
  add()
}
function add () {
  emit('returnData', data.value)
}
</script>

<style  scoped>

</style>
