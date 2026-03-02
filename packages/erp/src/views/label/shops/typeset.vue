<template>
  <el-dialog
    title="店铺大版"
    :model-value="!!storeName"
    @closed="handleClose"
    align-center
    width="80vw"
  >
    <el-tabs v-model="activeName" class="">
      <el-tab-pane label="七日内未完成大版" name="7days"> </el-tab-pane>
      <el-tab-pane label="所有未完成大版" name="allIncomplete"> </el-tab-pane>
      <el-tab-pane label="三十日内已完成大版" name="allComplete"> </el-tab-pane>
      <div v-loading="loading">
        <div class="flex justify-end mb-2 space-x-2">
          <el-select
            placeholder="分类搜索"
            :prefix-icon="Search"
            v-model="processType"
            @change="getData"
            class="!w-72"
          >
            <el-option
              v-for="item in ['打样', '拼版', '写真', '卷标']"
              :key="item"
              :value="item"
              :label="item"
            ></el-option>
          </el-select>
          <el-input
            placeholder="文件名搜索"
            :prefix-icon="Search"
            v-model="searchStr"
            @keydown.enter="getData"
            class="!w-72"
          ></el-input>
          <el-button @click="typesetDone">完成大版</el-button>
        </div>
        <qy-table ref="tableRef" border :data="data" height="65vh">
          <cols />
        </qy-table>
      </div>
    </el-tabs>
  </el-dialog>
</template>
<script setup>
import { DianSanAPI } from '@api/index'
import { useCol } from '@qiyin/hooks'
import to from 'await-to-js'
import { Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
const props = defineProps({
  storeName: {
    type: String,
    default: null
  }
})

const data = ref([])
const loading = ref(false)
const activeName = ref('7days')
const searchStr = ref('')
const processType = ref()
const tableRef = ref()
const emit = defineEmits(['close'])

watch(
  activeName,
  () => {
    if (!props.storeName) return
    getData()
  },
  { immediate: true }
)

const { cols } = useCol(
  [
    {
      type: 'selection'
    },
    {
      label: '大版号',
      prop: 'produceTypesetNo'
    },
    {
      label: '图片',
      type: 'image',
      prop: 'typesetImage'
    },
    {
      label: '大版文件名',
      prop: 'typesetFileName'
    },
    {
      label: '创建人',
      prop: 'createUser'
    },
    {
      label: '印数',
      prop: 'totalCount'
    },
    {
      label: '工序列表',
      prop: 'processNameList'
    },
    {
      label: '工序品类',
      prop: 'processType'
    },
    {
      label: '创建时间',
      prop: 'createTime'
    },
    {
      label: '状态',
      prop: 'typesetStatus'
    }
  ],
  {
    showOverflowTooltip: true
  }
)

async function typesetDone() {
  const selection = tableRef.value.getSelectionRows()
  if (!selection.length) return

  loading.value = true
  const [err, res] = await to(
    DianSanAPI.completeTypesettingStatus([
      ...selection.map((i) => i.produceTypesetNo)
    ])
  )
  if (!err) {
    ElMessage.success('操作成功')
    getData()
  }
  loading.value = false
}

function handleClose() {
  data.value = []
  searchStr.value = ''
  emit('close')
}

async function getData() {
  loading.value = true
  const mappings = {
    '7days': DianSanAPI.getTypesettingBySevenDay,
    allIncomplete: DianSanAPI.getTypesettingByStore,
    allComplete: DianSanAPI.getTypesettingCompleted
  }
  const [err, res] = await to(
    mappings[activeName.value]({
      storeName: props.storeName,
      typesetFileName: searchStr.value,
      processType: processType.value
    })
  )
  if (!err) {
    data.value = res.data
  }
  loading.value = false
}
</script>
<style></style>
