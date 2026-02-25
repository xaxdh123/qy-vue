<template>
 <div>
    <el-skeleton v-if="loading" />
    <recycleTemplate
      v-else
      :data="formItemss"
      title="材质列表"
      :getApi="MaterialAPI.getMaterialList"
      :deleteApi="MaterialAPI.removeSpu"
      :recycleApi="MaterialAPI.reductionSpu"
      prefix="originMaterialSpuCode"
    >
      <template #cols>
        <cols />
      </template>
    </recycleTemplate>
  </div>
</template>

<script setup name="RecycleMaterial" lang="jsx">
// import { MaterialAPI, GlobalAPI } from '@/api/system'
import { MaterialAPI, GlobalAPI } from '@api/index'
import { useCol, useHeight } from '@qiyin/hooks'
import recycleTemplate from '@/components/recycleTemplate'

import { provide } from 'vue'
const updateTabel = function (value) {
  queryForm.category = []
  getMaterial({ page: 1 })
}

provide('updateTabel', updateTabel)
const loading = ref(false)
const queryForm = reactive({
  page: 1,
  pageSize: 20,
  code: '',
  conditions: '',
  category: [],
  type: '',
  isDel: -1,
  productOriginMaterialSpuPage: {
    originMaterialSpuCode: '',
    materialSpuName: '',
    materialCateCode: '',
    page: 0,
    pageSize: 0,
    code: '',
    conditions: '',
    category: '',
    type: ''
  }
})
const formItemss = ref([])

async function init() {
  loading.value = true

  formItemss.value = [
    {
      type: 'string',
      key: 'conditions',
      props: {
        placeholder: '材质名称',
        clearable: true
      }
    }
  ]
  loading.value = false
}
init()

const router = useRouter()

const { wrapper, vCompute } = useHeight({
  defaultHeight: '180px'
})

const mappings = {
  GC_G: '克',
  GC_PRICE: '枚',
  GC_VOLUME: '卷',
  GC_SHEET: '张',
  GC_PCS: '个',
  GC_KG: '千克',
  GC_T: '吨',
  GC_CM: '厘米',
  GC_MM: '毫米',
  'GC-NULL': '无',
  'GC-G': '克',
  'GC-PRICE': '枚',
  'GC-VOLUME': '卷',
  'GC-SHEET': '张',
  'GC-PCS': '个',
  'GC-KG': '千克',
  'GC-T': '吨',
  'GC-CM': '厘米',
  'GC-MM': '毫米'
}

const { cols: colsku } = useCol(
  [
    {
      label: 'SKU编码',
      prop: 'originMaterialSkuCode'
    },
    {
      label: '名称',
      prop: 'materialSkuName'
    },
    {
      label: '排序',
      prop: 'sortNo'
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      }
    }
  ],
  {
    showOverflowTooltip: true
  }
)

const { cols } = useCol(
  [
    {
      type: 'setup'
    },
    {
      type: 'selection'
    },
    {
      type: 'expand',
      render(h, { row }) {
        return (
          <div class="px-4">
            <ElTable data={row.productOriginMaterialSkuVoList}>
              <colsku />
            </ElTable>
          </div>
        )
      }
    },
    {
      label: 'SPU编码',
      prop: 'originMaterialSpuCode'
    },
    {
      label: '名称',
      prop: 'materialSpuName'
    },
    {
      label: '分类名称',
      prop: 'materialCateName',
      width:160
    },
    {
      label: '单位',
      prop: 'materialSpuUnit',
      render(h, { row }) {
        return mappings[row.materialSpuUnit]
      },
      width:70
    },
    {
      label: '排序',
      prop: 'sortNo',
      width:70
    },
    {
      label: '状态',
      prop: 'curStatus',
      render(h, { row }) {
        return row.curStatus === 0 ? '启用' : '禁用'
      },
      width:70
    },
    {
      label: '备注',
      prop: 'remark'
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationRecycleMaterials'
  }
)
</script>
