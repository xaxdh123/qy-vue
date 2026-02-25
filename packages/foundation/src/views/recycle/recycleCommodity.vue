<template>
  <div>
    <el-skeleton v-if="loading" />
    <recycleTemplate
      v-else
      :data="formItemss"
      title="商品列表"
      :getApi="SellingAPI.getList"
      :deleteApi="SellingAPI.removeSellingWare"
      :recycleApi="SellingAPI.reductionSellingWare"
      prefix="sellingWareCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleCommodity" lang="jsx">
import { SellingAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CODE_ENUM, ROUTE_NAME_ENUM } from '@/utils/enum'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import recycleTemplate from '@/components/recycleTemplate'

const updateTabel = function (value) {
  queryForm.category = []
  getCrafts({ page: 1 })
}

provide('updateTabel', updateTabel)

const tableData = ref([])
const tableRef = ref(null)
const total = ref(0)
const loading = ref(false)

const selection = ref([])
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  isDel:-1,
  conditions: ''
})

const formItemss = ref([])

async function init() {
  loading.value = true
  formItemss.value = [
    {
      type: 'string',
      key: 'conditions',
      props: {
        placeholder: '商品名称',
        clearable: true
      }
    }
  ]
  loading.value = false
}
init()

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      type: 'image',
      prop: 'sellingWareUrl',
      image: {
        width: '100%',
        height: 80,
        placeholder: true
      },
      width: 100,
      
    },
    {
      label: '编码',
      prop: 'sellingWareCode',
    },
    {
      label: '名称',
      prop: 'sellingWareName'
    },
    {
      label: '分类名称',
      prop: 'sellingWareCateName'
    },
    {
      label: '排序',
      prop: 'sortNo'
    },
    {
      label: '商品说明',
      prop: 'sellingWareDescription'
    },
    {
      label: '产品名字',
      prop: 'finishedProductName'
    },
    {
      label: '是否上架',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '是' : '否'
      }
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationRecycleCommodity'
  }
)
</script>
