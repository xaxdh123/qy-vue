<template>
  <el-dialog
    v-model="props.open"
    title="移动分组"
    center
    width="300px"
    @closed="close"
    @opened="getCateList"
    align-center
    append-to-body
    draggable
    z-index="2000"
  >
    <el-form
      ><el-form-item label="分类">
        <el-tree-select
          v-model="cateCode"
          class="cate"
          :data="cateList"
          clearable
          placeholder="请选择分类"
          check-strictly
          :render-after-expand="false" /></el-form-item
    ></el-form>

    <el-row justify="center">
      <el-button style="width: 240px" type="primary" @click="save"
        >确定</el-button
      ></el-row
    >
  </el-dialog>
</template>
<script setup>
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ref, defineProps, defineEmits } from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  selectData: {
    type: Array,
    default: []
  },
  tableApi: {
    type: Function,
    default: () => {}
  },
  cateApi: {
    type: Function,
    default: () => {}
  },
  keyCateCode: {
    type: String,
    default: ''
  },
  keyCode: {
    type: String,
    default: ''
  }
})
const emit = defineEmits()
const cateCode = ref('')
const cateList = ref([])
const getCateList = async () => {
  const { data } = await props.cateApi()
  const tree = arrayToTree(data, props.keyCateCode)
  addPropertyToTree(tree, 'cateName', props.keyCateCode)
  cateList.value = tree
}
const close = () => {
  emit('close')
}
const save = async () => {
  let codeList = props.selectData.map((item) => {
    return item[props.keyCode]
  })
  const res = await props.tableApi({
    code: codeList,
    categoryCode: cateCode.value
  })
  if (res.code == 200) {
    ElMessage({
      message: '移动分组成功',
      type: 'success'
    })
    emit('save')
  }
}
</script>
<style>
.cate {
  width: 200px;
  margin-bottom: 30px;
}
</style>
