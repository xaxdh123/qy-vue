<template>
  <qy-dialog
    :model-value="props.open"
    width="94vw"
    title="新增发票"
    destroy-on-close
    draggable
    @opened="init"
    @closed="handleClosed"
    @confirm="confirmHandle"
    @cancel="cancelHandle"
  >
   <!-- 连接：.... -->
   <span @click="openLink" class="underline text-[18px] break-all">
    https://admin.qiyinbz.com/erp/customerManager/addInvoice?no_layout=1&orderNo={{ orderNo }}

   </span>
    <!-- <el-form
      v-bind="getFormProps()"
      ref="formRef"
      label-position="top"
      class="
       [&_.el-form-item\_\_label]:!text-[11px]
      "
    > -->
    <!-- [&_.el-form-item\_\_label]:!pb-0
    [&_.el-form-item]:!mb-[2px] -->
    <!-- <div class="grid gap-x-1 grid-cols-2 h-[600px]">
        <formItems></formItems>
    </div>
    </el-form> -->
  </qy-dialog>
</template>

<script setup lang="jsx">
import to from 'await-to-js'
import { defineEmits } from 'vue'
import qyDialog from '@lib/ludan/components/qyDialog/index.vue'
import { OrderAPI } from '@lib/api'
import { useFormItem } from '@lib/hooks'
import { reactive, ref, watch, getCurrentInstance, toRefs } from 'vue'
const emit = defineEmits(['confirm', 'cancel'])
const shopList = ref([])
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  orderNo: {
    type: String,
    default: ''
  }
})
const { modelForm, formItems, formItem, getFormProps, reset } = useFormItem(
  [
    {
      label: '订单编号',
      key: 'orderNo',
      type: 'string',
      props: {
        disabled: true,
      }
    },
    {
      label: '店铺名称',
      key: 'shopName',
      type: 'string',
        render(h, { modelForm, Component }) {
        return (
            <el-autocomplete
            v-model={modelForm.shopName}
            fetch-suggestions={shopSearch}
            />
        )
        },
    },
    {
      label: '昵称',
      key: 'nickName',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '发票类型',
      key: 'invoiceType',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '购买方名称',
      key: 'buyerName',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '购买方纳税人识别号',
      key: 'buyerTaxNo',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '购买方地址',
      key: 'buyerAddress',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '购买方电话',
      key: 'buyerPhone',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '购买方开户银行',
      key: 'buyerBankName',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '购买方邮箱',
      key: 'buyerEmail',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '品名',
      key: 'itemName',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '数量',
      key: 'quantity',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '金额',
      key: 'amount',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '开票税盘信息',
      key: 'taxDiskInfo',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '开票日期',
      key: 'invoiceDate',
      type: 'string',
      props: {
        size: 'small'
      }
    },
    {
      label: '开票编号',
      key: 'invoiceNo',
      type: 'string',
      props: {
        size: 'small'
      }
    }
  ],
  {
    form: {
      selectFlags: [],
      _generateCompleteTime: null
    }
  }
)

async function confirmHandle(params) {
    emit('confirm')
}
async function cancelHandle(params) {
    emit('cancel')
}
async function getShop() {
  let [err, res] = await to(
    OrderAPI.getErpShopList({
      page: 1,
      pageSize: 999
    })
  )
  if (!err) {
    shopList.value = res.data.records.map((item) => {
      return {
        label: item.shopName,
        value: item.shopName
      }
    })
  }
}
function shopSearch(queryString, cb) {
  const results = queryString
    ? shopList.value.filter(createFilter(queryString))
    : shopList.value
  // call callback function to return suggestions
  cb(results)
}
const createFilter = (queryString) => {
  return (restaurant) => {
    return (
      restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0
    )
  }
}
async function init() {
    // reset()
    // getShop()
    if(props.orderNo) {
        modelForm.orderNo = props.orderNo
    }
}
function openLink() {
    window.open('https://admin.qiyinbz.com/erp/customerManager/addInvoice?no_layout=1&orderNo=' + props.orderNo, '_blank', 'noopener')
}
async function handleClosed() {}
</script>
