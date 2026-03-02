<template>
  <div>
    <router-link
      :to="{ name: 'TypeDashboard' }"
      class="hover:text-blue-500 transition-colors px-40"
    >
      <el-icon :size="24" style="margin: auto">
        <Back />
      </el-icon>
      <span class="text-3xl">大版详情</span>
    </router-link>
    <div class="px-40 mt-4">
      <el-form label-width="120" ref="formRef" v-bind="getFormProps()">
        <div class="grid grid-cols-2 gap-x-10 items-start">
          <formItems />
        </div>
      </el-form>
    </div>
    <div>
      <div class="mt-4">
        <div class="flex justify-between">
          <span>订单信息</span>
        </div>
        <div class="mt-4">
          <qy-table ref="ordersTableRef" border :data="orders" height="400">
            <cols />
          </qy-table>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="jsx">
import { useCol, useFormItem } from '@qiyin/hooks'
import { DianSanAPI } from '@api/index'
import { ElForm, ElTable } from 'element-plus'
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import to from 'await-to-js'

const route = useRoute()
const orders = ref([])
const ordersTableRef = ref(null)
const formRef = ref(null)

const emit = defineEmits(['select-widgets', 'set-typesetting', 'next'])

const { cols } = useCol(
  [
    {
      type: 'selection'
    },

    {
      label: '生产id',
      prop: 'relId',
      width:80,
    },
    {
      label: '设计单号',
      prop: 'designNo',
      width:130,
    },
    {
      prop: 'produceTypesetNo',
      label: '大版号',
      width:130,
    },
    {
      label: '文件名',
      prop: 'orderFileName',
      width:430,
    },
    {
      label: '订单号',
      prop: 'orderNo'
    },
    {
      label: '点三属性',
      prop: 'diansanCurprop',
      width: 400,
      render(h, { row }) {
        const prop = JSON.parse(row.diansanCurprop)
        return (
          <div class="grid grid-cols-2">
            {prop.cusProps
              ? Object.entries(prop.cusProps).map(([propName, propValue]) => {
                  return (
                    <div class="flex">
                      <div class="font-bold mr-2 whitespace-nowrap">
                        {propName}:
                      </div>
                      <div class="text-red-500">
                        {Array.isArray(propValue)
                          ? propValue.join(',')
                          : propValue}
                      </div>
                    </div>
                  )
                })
              : null}
          </div>
        )
      }
    },
    {
      label: '长',
      prop: 'prodLength',
      width: '60'
    },
    {
      label: '宽',
      prop: 'prodWidth',
      width: '60'
    },
    {
      label: '数量',
      prop: 'prodCount',
      width: '60'
    },
    {
      label: '数量',
      prop: 'produceOrderId',
      width: '60'
    },
    {
      label: '文件图片',
      prop: 'fileUrl',
      type: 'image',
      image: {
        trigger: 'click'
      },
      width: '60'
    }
  ],
  {
    showOverflowTooltip: true
  }
)
const { modelForm, formItem, getFormProps, formItems, reset } = useFormItem([
  {
    label: '生产id',
    key: 'produceOrderId',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '大版号',
    key: 'produceTypesetNo',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '文件大版名',
    key: 'typesetFileName',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '创建人',
    key: 'createUser',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '工序',
    key: 'processNameList',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '工序类型',
    key: 'processType',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '材质名称',
    key: 'skuName',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '总数量',
    key: 'totalCount',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'string',
    props: {
      disabled: true
    }
  },
  {
    label: '工序备注',
    key: 'processRemark',
    type: 'string',
    props: {
      disabled: true
    }
  },
])

async function init() {
  const [err, res] = await to(
    DianSanAPI.getTypesetDetails({
      produceTypesetNo: route.query.produceTypesetNo
    })
  )
  if (err || !res.data) return

  for (const key in modelForm) {
    modelForm[key] = res.data[key]
  }
  orders.value = res.data.orderRelList
}

init()
</script>
