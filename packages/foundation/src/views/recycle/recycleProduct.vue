<template>
  <div>
    <recycleTemplate
      :data="formItemss"
      title="产品列表"
      :getApi="ProductAPI.getProductList"
      :deleteApi="ProductAPI.removeProduct"
      :recycleApi="ProductAPI.reductionProduct"
      prefix="finishedProductCode"
      :query-params="{
        type: 'GC-FP-TY-FULL'
      }"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleProduct" lang="jsx">
import { Picture as IconPicture } from '@element-plus/icons-vue'
// import { ProductAPI, GlobalAPI } from '@/api/system'
import { ProductAPI, GlobalAPI } from '@api/index'
import { ElMessage, ElMessageBox, ElIcon } from 'element-plus'
import Pagination from '@qiyin/components/Pagination'
import { useHeight, useCol } from '@qiyin/hooks'
import { provide } from 'vue'
import recycleTemplate from '@/components/recycleTemplate'

// const updateTabel = function (value) {
//   queryForm.category = []
//   getProductPage({ page: 1 })
// }

// provide('updateTabel', updateTabel)

const formItemss = [
  {
    type: 'string',
    key: 'conditions',
    props: {
      placeholder: '产品名称'
    }
  }
]

const queryForm = reactive({
  page: 1,
  pageSize: 20,
  category: [],
  code: '',
  conditions: '',
  required: '',
  isDel: -1,
  type: 'GC-FP-TY-FULL'
})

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
      prop: 'tinyLogo',
      image: {
        width: '100%',
        height: 80,
        placeholder: true
      },
      width: 100
    },
    {
      label: '编码',
      prop: 'finishedProductCode'
    },
    {
      label: '名称',
      prop: 'finishedProductName'
    },
    {
      label: '分类名称',
      prop: 'productCateName',
      width: 160
    },
    {
      label: '类型',
      prop: 'productTypeCode',
      render(h, { row }) {
        return row.productTypeCode === 'GC-FP-TY-FULL' ? '成品' : '部件'
      },
      width: 70
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      },
      width: 70
    },
    {
      label: '备注',
      prop: 'remark'
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationRecycleProduct'
  }
)
// getAttrValue()
</script>
