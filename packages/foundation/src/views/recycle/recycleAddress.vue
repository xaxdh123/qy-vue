<template>
  <el-skeleton v-if="loading" />
  <recycleTemplate
    v-else
    :data="formItemss"
    title="工厂地址列表"
    :getApi="AddressAPI.getAddressList"
    :deleteApi="AddressAPI.removeAddress"
    :recycleApi="AddressAPI.reductionAddress"
    prefix="factoryAddressId"
    :response-formatter="formatRes"
  >
    <template #cols>
      <cols />
    </template>
  </recycleTemplate>
</template>

<script setup name="RecycleAddress" lang="jsx">
// import { AddressAPI } from '@/api/system'
import { AddressAPI } from '@api/index'
import { provide } from 'vue'
import { ROUTE_NAME_ENUM } from '@/utils/enum'
import { useCol } from '@qiyin/hooks'
import recycleTemplate from '@/components/recycleTemplate'


const loading = ref(false)

const formItemss = ref([])

const router = useRouter()

async function init() {
  loading.value = true
  formItemss.value = [
    {
      type: 'string',
      key: 'conditions',
      props: {
        placeholder: '工厂名称',
        clearable: true
      }
    }
  ]
  loading.value = false
}
init()

function formatRes(res) {
  return {
    data: {
      records: res.data,
      total: 0
    }
  }
}

// 表格 prop
const { cols } = useCol(
  [
    { type: 'setup' },
    { type: 'selection', align: 'center', label: '选择', width: 35 },
    {
      prop: 'factoryAddressName',
      align: 'left',
      label: '工厂名称',
      render: (h, { row }) => {
        return (
          <div class="table-op">
            <a
              class="text-blue-600"
              style="padding-bottom: 1PX;border-bottom: 1PX #254fc5 solid;text-decoration: none;"
              v-hasPermi={[['product:address:detail']]}
              onClick={() => {
                router.push({
                  name: ROUTE_NAME_ENUM.FACTORY_ADDRESS_DETAIL_ROUTE,
                  query: { factoryAddressId: row.factoryAddressId }
                })
              }}
            >
              <span>{row.factoryAddressName}</span>
            </a>
          </div>
        )
      }
    },
    { prop: 'administrator', label: '负责人' },
    { prop: 'adminPhone', label: '联系方式' },
    {
      prop: 'addressDetail',
      label: '详细地址',
      width: 450,
      render(h, { row }) {
        return (
          <span>
            {`${row.addressProvince}${row.addressCity}${row.addressArea}${row.addressDetail}`}
          </span>
        )
      }
    },
    {
      prop: 'curStatus',
      label: '状态',
      width: 70,
      render: (h, { row }) => (
        <span> {row.curStatus === 0 ? '启用' : '禁用'}</span>
      )
    },
    {
      label: '备注',
      prop: 'remark'
    }
  ],
  {
    showOverflowTooltip: true,
    id: 'foundationRecycleAddress'
  }
)

</script>
