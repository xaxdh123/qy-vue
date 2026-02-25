<template>
  <qy-dialog
    :title="`商品列表 - ${shopInfo.shopName}`"
    width="95%"
    :model-value="visible"
    @update:model-value="$emit('update:visible', $event)"
    :layout="false"
    @cancel="emit('close')"
  >
    <div class="flex justify-between">
      <div class="flex">
        <el-form class="flex space-x-2">
          <form-items />
        </el-form>
        <el-button type="primary" class="ml-2" @click="handleQuery">
          查询
        </el-button>
      </div>
      <div class="text-right mb-2">
        <el-button
          type="danger"
          :loading="batchMatchLoading"
          @click="batchDelMatch"
        >
          批量删除
        </el-button>
        <el-button
          type="primary"
          :loading="batchMatchLoading"
          @click="batchMatch"
        >
          批量匹配
        </el-button>
        <el-button
          type="primary"
          :loading="btnLoading"
          @click="handleAutoMatch"
        >
          自动分配
        </el-button>
      </div>
    </div>

    <div style="height: 75vh; overflow: auto">
      <qy-table
        ref="tableRef"
        v-loading="loading"
        :data="data"
        border
        stripe
        height="100%"
        show-overflow-tooltip
      >
        <productCols />
      </qy-table>
    </div>

    <div class="flex justify-end mt-2">
      <el-select class="!w-32 mr-2" v-model="pageSize" @change="handleQuery">
        <el-option
          v-for="size in [10,20, 50, 100, 500, 1000]"
          :key="size"
          :label="`${size}条/页`"
          :value="size"
        />
      </el-select>
      <el-button :disabled="page <= 1" @click="handlePrevPage">
        上一页
      </el-button>
      <span class="bg-gray-100 text-gray-700 mx-2 px-3 py-1 flex items-center">
        {{ page }}
      </span>
      <el-button :disabled="!hasNext" @click="handleNextPage">
        下一页
      </el-button>
    </div>
  </qy-dialog>
</template>

<script setup lang="ts">
import { RequestAPI, S3API } from '@/api/__generated__'
import to from 'await-to-js'
import { ref, computed, h } from 'vue'
import {
  ElButton,
  ElForm,
  ElMessage,
  ElOption,
  ElSelect,
  ElTag,
  ElCheckbox,
  ElMessageBox
} from 'element-plus'
import { refPlatform } from '@/views/dsOrder/afterSales/jsonConfig'
import { useCol, useFormItem, useCreateInstance } from '@qiyin/hooks'
import { timeFormat } from '@qiyin/utils'
import SelectGoods from '@qiyin/components/SelectSellingware'

interface Props {
  visible: boolean
  shopInfo: {
    shopCode: string
    shopName: string
  }
}

type GoodsMatchFormModel = {
  outerIds?: string
  refSkuIds?: string
  refSpuIds?: string
  notMatch: boolean
}

type NotMatchRenderContext = {
  modelForm: GoodsMatchFormModel
}

const props = defineProps<Props>()
const emit = defineEmits(['close'])

const hasNext = ref(false)
const data = ref([])
const page = ref(1)
const loading = ref(false)
const btnLoading = ref(false)
const pageSize = ref(20)
const batchMatchLoading = ref(false)
const tableRef = ref()

const createInstance = useCreateInstance()

const { modelForm, formItems } = useFormItem([
  {
    label: '商品编码',
    key: 'outerIds',
    type: 'string'
  },
  {
    label: '商品skuID',
    key: 'refSkuIds',
    type: 'string'
  },
  {
    label: '商品spuID',
    key: 'refSpuIds',
    type: 'string'
  },
  {
    key: 'notMatch',
    value: false,
    render: (h, ctx) => {
      const { modelForm } = ctx as NotMatchRenderContext
      return h(
        'div',
        { class: 'flex items-center' },
        h(ElCheckbox, {
          label: '未匹配商品',
          size: 'small',
          checked: modelForm.notMatch,
          onChange: (val) => {
            modelForm.notMatch = val
          }
        })
      )
    }
  }
])

const { cols: productCols } = useCol(
  [
    { type: 'setup', fixed: 'left' },
    {
      type: 'selection'
    },
    {
      label: '标题',
      width: 220,
      prop: 'title',
      showOverflowTooltip: true
    },
    {
      label: '图片',
      width: 100,
      prop: 'picUrl',
      render(h, { row }) {
        var a = h('img', { src: row.picUrl, style: { width: '100%' } })
        var b = h('span', '优化隐藏')
        return pageSize.value > 100 ? b : a
      }
    },
    {
      label: '平台sku状态',
      width: 120,
      filters: [
        { text: '上架', value: 'ON' },
        { text: '下架', value: 'OFF' },
        { text: '删除', value: 'DELETE' }
      ],
      filterMethod: (v, row) => {
        return row['status'] === v
      },
      prop: 'status',
      render: (h, { row }) => {
        return h(ElTag, { type: getStatusType(row.status) }, () =>
          getStatusText(row.status)
        )
      }
    },
    {
      label: '匹配状态',
      width: 120,
      prop: 'matchStatus',
      filters: [
        { text: '已匹配', value: '已匹配' },
        { text: '未匹配', value: '未匹配' },
        { text: '匹配失败', value: '匹配失败' }
      ],
      filterMethod: (v, row) => {
        return row['matchStatus'] === v
      },
      render: (h, { row }) => {
        return h(
          ElTag,
          {
            type:
              row.matchStatus == '已匹配'
                ? 'success'
                : row.matchStatus == '未匹配'
                  ? 'warning'
                  : 'danger'
          },
          () => row.matchStatus
        )
      }
    },
    {
      label: '匹配数据',
      width: 110,
      prop: 'matchType',
      render: (h, { row }) => {
        return h('div', row.match?.sellingWare?.sellingWareName)
      }
    },
    {
      label: '匹配商品图',
      width: 110,
      prop: 'match.sellingWare.sellingWareUrl',
      render(h, { row }) {
        var a = h('img', { src: row.picUrl, style: { width: '100%' } })
        var b = h('span', '优化隐藏')
        return pageSize.value > 100 ? b : a
      }
    },
    { label: '价格', width: 110, prop: 'price' },
    { label: '拼团价', width: 110, prop: 'groupPrice' },
    { label: '库存', width: 100, prop: 'num' },
    { label: '外部ID', width: 140, prop: 'outerId' },
    { label: '系统外部ID', width: 160, prop: '系统SKU编码' },
    { label: '平台spuId', width: 140, prop: 'refSpuId' },
    { label: '平台skuId', width: 140, prop: 'refSkuId' },
    { label: '系统skuId', width: 120, prop: 'skuId' },
    { label: '系统SpuId', width: 120, prop: 'productId' },
    { label: '条码', width: 160, prop: 'barcode' },
    { label: '规格', width: 120, prop: 'standards' },
    { label: '类目ID', width: 120, prop: 'cid' },
    {
      label: '店铺平台类型',
      width: 160,
      prop: 'refPlatform',
      formatter(r, c, v) {
        return getRefPlatformLabel(r.refPlatform)
      }
    },
    { label: '店铺商品类型', width: 140, prop: 'thirdSkuType' },
    {
      label: '应用类型',
      width: 120,
      prop: 'refType',
      formatter(r, c, v) {
        return getRefTypeLabel(r.refType)
      }
    },
    {
      label: '货品销售类型',
      width: 140,
      prop: 'marketType',
      formatter(r, c, v) {
        return getMarketTypeLabel(r.marketType)
      }
    },
    { label: '平台品牌名称', width: 120, prop: 'refBrandName' },
    { label: '来源ID：店铺Id|仓库Id', width: 260, prop: 'refSourceId' },
    { label: '来源编码：店铺编码|仓库编码', width: 260, prop: 'refSourceCode' },
    {
      label: '链接',
      width: 100,
      prop: 'url',
      render: (h, { row }) => {
        return row.url
          ? h(
              'a',
              {
                href: row.url,
                target: '_blank',
                class: 'text-primary underline'
              },
              '链接'
            )
          : h('span', '-')
      }
    },
    {
      label: '同步错误消息',
      width: 180,
      prop: 'syncErrMsg',
      showOverflowTooltip: true
    },
    {
      label: '创建时间',
      width: 180,
      prop: 'createTime',
      formatter: timeFormat
    },
    {
      label: '更新时间',
      width: 180,
      prop: 'updateTime',
      formatter: timeFormat
    },
    {
      label: '用户自行输入的子属性名和属性值',
      width: 260,
      prop: 'inputStr',
      showOverflowTooltip: true
    },
    {
      label: '操作',
      width: 80,
      type: 'menu-horizontal',
      fixed: 'right',
      menus: [
        {
          label: '匹配',
          function({ row }) {
            handleMatch(row)
          }
        }
      ]
    }
  ],
  { id: 'd3ShopProductList' }
)

async function _getList(pageNum: number) {
  loading.value = true
  const [err, res] = await to(
    S3API.getShopGoods({
      posCode: props.shopInfo.shopCode,
      pageNo: pageNum,
      pageSize: pageSize.value,
      ...modelForm
    })
  )
  if (!err) {
    data.value = res.data.content.map((item) => {
      return {
        ...item,
        matchStatus: !item.match
          ? '未匹配'
          : item.match.sellingWare
            ? '已匹配'
            : '匹配有误'
      }
    })
    hasNext.value = res.data.hasNext
  } else {
    loading.value = false
    throw new Error(res.msg)
  }
  loading.value = false
}

function getStatusType(status: string) {
  const map = {
    ON: 'success',
    OFF: 'danger',
    DELETE: 'info'
  }
  return map[status] || 'info'
}

function getStatusText(status: string) {
  const map = {
    ON: '上架',
    OFF: '下架',
    DELETE: '删除'
  }
  return map[status] || status
}

function getRefPlatformLabel(value: string) {
  return refPlatform.find((i) => i.value === value)?.label ?? value
}

function getRefTypeLabel(value: string) {
  const map = {
    MALL: '商城',
    WMS: '仓储',
    LOGISTICS: '物流'
  }
  return map[value]
}

function getMarketTypeLabel(value: string) {
  const map = {
    PRACTICALITY: '单品',
    SUIT: '套装'
  }
  return map[value]
}

async function handleQuery() {
  await _getList(1)
  page.value = 1
}

async function handleAutoMatch() {
  btnLoading.value = true
  const list = data.value.filter((i) => !i.match)
  const [err, res] = await to(
    S3API.saveS3ProductMatch(
      list.map((i) => ({
        productCode: i.outerId.startsWith('SW-')
          ? i.outerId
          : `SW-${i.outerId}`,
        refSpuId: i.refSpuId,
        refSkuId: i.refSkuId
      }))
    )
  )
  if (!err) {
    ElMessage.success('匹配成功')
    await _getList(page.value)
  }
  btnLoading.value = false
}

function handleMatch(row: any) {
  // 打开商品选择对话框
  const selectGoodsInstance = createInstance((destroy) => {
    return h(SelectGoods, {
      open: true,
      single: true,
      getCategoryRequest: RequestAPI.getOriginalCategory,
      getPageRequest: RequestAPI.getAllSellingWarePage,
      searchApi: RequestAPI.getSellingChildCategory,
      onClose: () => {
        destroy()
      },
      onSelect: async (good) => {
        const [err, res] = await to(
          S3API.saveS3ProductMatch([
            {
              productCode: good[0].sellingWareCode,
              refSpuId: row.refSpuId,
              refSkuId: row.refSkuId
            }
          ])
        )
        if (!err) {
          destroy()
          await _getList(page.value)
          ElMessage.success('匹配成功')
        }
      }
    })
  })
}

async function batchMatch() {
  // 获取选中的行数据
  const selectedRows = tableRef.value?.getSelectionRows()
  if (!selectedRows || selectedRows.length === 0) {
    return ElMessage.warning('请先选择要匹配的商品')
  }

  // // 检查选中项的refSpuId是否一致
  // const refSpuIds = [
  //   ...new Set(selectedRows.map((row) => row.refSpuId).filter(Boolean))
  // ]
  // if (refSpuIds.length > 1) {
  //   return ElMessage.warning(
  //     '选中的商品平台spuId不一致，请手动取消选中不一致的商品'
  //   )
  // }

  // if (refSpuIds.length === 0) {
  //   return ElMessage.warning('选中的商品没有平台spuId')
  // }

  // 打开商品选择对话框
  const selectGoodsInstance = createInstance((destroy) => {
    return h(SelectGoods, {
      open: true,
      single: true,
      getCategoryRequest: RequestAPI.getOriginalCategory,
      getPageRequest: RequestAPI.getAllSellingWarePage,
      searchApi: RequestAPI.getSellingChildCategory,
      onClose: () => {
        destroy()
      },
      onSelect: async (goods) => {
        if (goods.length !== 1) {
          return ElMessage.error('请选择要一个要匹配的商品')
        }

        // 构建匹配数据
        const matchData = selectedRows.map((row) => ({
          productCode: goods[0].sellingWareCode,
          refSpuId: row.refSpuId,
          refSkuId: row.refSkuId
        }))

        const [err, res] = await to(S3API.saveS3ProductMatch(matchData))
        if (!err) {
          destroy()
          await _getList(page.value)
          ElMessage.success('批量匹配成功')
        }
      }
    })
  })
}
const batchDelMatch = () => {
  const selectedRows = tableRef.value?.getSelectionRows()
  if (!selectedRows || selectedRows.length === 0) {
    return ElMessage.warning('请先选择要匹配的商品')
  }
  let arr = selectedRows.filter((i) => i.match)
  if (arr.length == 0) return ElMessage.warning('请选择已匹配的商品')

  ElMessageBox.confirm('确定批量删除匹配的商品吗?', '批量删除', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    loading.value = true
    const [err, res] = await to(
      S3API.delBatchS3ProductMatch(arr.map((item) => item.match.id))
    )
    if (!err) {
      ElMessage.success('删除成功')

      await _getList(page.value)
      tableRef.value.clearSelection()
    } else loading.value = false
    loading.value = false
  })
}
async function handlePrevPage() {
  if (page.value > 1) {
    await _getList(--page.value)
  }
}

async function handleNextPage() {
  if (hasNext.value) {
    await _getList(++page.value)
  }
}

// 初始化数据
if (props.visible) {
  _getList(1)
}
</script>
