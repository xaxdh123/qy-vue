<template>
  <div>
    <!-- 退换信息 -->
    <div class="orders-title mb-4">退换信息</div>
    <el-form
      ref="formRef"
      label-width="120px"
      label-position="top"
      v-bind="getFormProps()"
      class=""
    >
      <div class="gap-x-10 items-start">
        <div class="grid grid-cols-5 md:grid-cols-3 sm:grid-cols-2 gap-x-2">
          <form-items excludes="remark" />
          <form-item class="col-span-4 md:col-span-3 sm:col-span-2" prop="remark" />
        </div>
      </div>
    </el-form>
    <el-divider></el-divider>
    <!-- 收件信息 -->
    <div class="orders-title mb-4">收件信息</div>
    <div class="">
      <div class="mb-4">
        <el-button class="w-32" type="primary" @click="smartParse"
          >智能识别地址</el-button
        >
      </div>
      <div>
        <el-form
          ref="reciveFormRef"
          v-bind="reciveForm.getFormProps()"
          class="grid grid-cols-5 gap-4 md:grid-cols-2 sm:grid-cols-1"
        >
          <component :is="reciveForm.formItems" />
        </el-form>
      </div>
    </div>

    <div>
      <div class="mb-4">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="补发商品" name="products">
            <!-- <div class="flex items-center justify-between mb-4">
              <div class="flex items-center">
                <el-button type="primary" @click="handleAddProduct"
                  >添加商品</el-button
                >
                <el-input
                  v-model="searchKeyword"
                  placeholder="输入关键字查询货品"
                  class="ml-4 w-64"
                />
              </div>
              <div class="flex items-center space-x-4">
                <span>智能识别</span>
                <span>移除商品</span>
              </div>
            </div> -->

            <!-- 商品信息 -->
            <!-- <div class="bg-gray-50 p-4 rounded mb-4">
              <div class="grid grid-cols-4 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-1">SPU</label>
                  <el-select
                    v-model="modelForm.spu"
                    placeholder="请选择SPU"
                    class="w-full"
                  >
                    <el-option label="UV转印贴" value="UV转印贴" />
                  </el-select>
                </div>
                <div>
                  <label class="block text-sm font-medium mb-1">编码</label>
                  <el-input v-model="modelForm.code" value="UVZYT" disabled />
                </div>
                <div>
                  <label class="block text-sm font-medium mb-1">类型</label>
                  <el-input
                    v-model="modelForm.type"
                    value="成品/定制品"
                    disabled
                  />
                </div>
              </div>
            </div> -->

            <!-- 商品表格 -->
            <qy-table
              ref="tableRef"
              v-loading="loading"
              :data="productData"
              border
              height="400"
              tooltip-effect="dark"
              @selection-change="handleSelect"
            >
              <skuCols />
            </qy-table>
          </el-tab-pane>
          <el-tab-pane label="工单文件" name="files">
            <div class="text-center text-gray-500">
              <div
                id="editorId"
                v-html="props.data.afterSale.props.cusProp.workText"
                style="min-height: 200px"
              />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="jsx">
import { ref, computed } from 'vue'
import { ElCascader, ElIcon, ElMessage, ElMessageBox } from 'element-plus'
import qyTable from '@lib/ludan/components/qyTable'
import { useFormItem, useCol, useCreateInstance } from '@lib/hooks'
import { useRequest } from 'vue-request'
import { OrderAPI, RelationAPI, RequestAPI } from '@api/index'
import to from 'await-to-js'
import { addressParse } from '@lib/utils'
import qyDialog from '@lib/ludan/components/qyDialog'
import { regionData } from 'element-china-area-data'
import { Delete, Plus } from '@element-plus/icons-vue'
import Quill from 'quill'

const props = defineProps({
  data: {
    type: Object,
    default: () => ({})
  },
  row: {
    type: Object,
    default: () => ({})
  }
})

// 响应式数据
const formRef = ref(null)
const reciveFormRef = ref(null)
const tableRef = ref(null)
const loading = ref(false)
const select = ref([])
const recipientType = ref('original')
const activeTab = ref('products')
const searchKeyword = ref('')
const reason = ref([])
const productData = ref([])
const quillEditor = shallowRef()
const designerList = ref([])
const partnerList = ref([])

const selectMaterialList = ref([])
const selectCraftList = ref([])
const selectCateList = ref([])
const skuList = ref([])

const createInstance = useCreateInstance()

const { modelForm, formItems, formItem, getFormProps } = useFormItem(
  computed(() => {
    return [
      {
        label: '关联原始订单',
        key: 'refOid',
        type: 'string',
        props: {
          disabled: true
        },
        value: props.data.afterSale.refOid
      },
      {
        label: '关联设计单',
        key: 'designOrderNo',
        type: 'string',
        value: props.row.code,
        props: {
          disabled: true
        }
      },

      {
        label: '业务员',
        key: 'salesperson',
        type: 'string',
        value: props.row.auditOpName,
        props: {
          disabled: true
        }
      },
      {
        label: '店铺',
        key: 'store',
        type: 'string',
        value: '约克迪旗舰店',
        props: {
          disabled: true
        }
      },
      {
        label: '客户网名',
        key: 'customerNickname',
        type: 'string',
        value: props.data.afterSale.props.afterSaleBase.customerNick,
        rules: [
          {
            required: true,
            message: '请输入客户网名',
            trigger: 'change'
          }
        ]
      },

      {
        label: '设计师',
        key: 'designer',
        type: 'select',
        props: {
          filterable: true
        },
        value: props.row.workerId,
        options: designerList.value.map((designer) => ({
          label: designer.name,
          value: designer.id
        }))
      },
      {
        label: '责任人',
        key: 'responsiblePerson',
        value: props.data.afterSale.props.afterSaleBase.responsiblePerson,
        type: 'string',
        placeholder: '请输入责任人'
      },
      {
        label: '售后原因',
        key: 'reasonId',
        type: 'select',
        placeholder: '请选择售后原因',
        options: reason.value.map((i) => ({
          label: i.name,
          value: i.id
        })),
        rules: [
          {
            required: true,
            message: '请选择售后原因',
            trigger: 'change'
          }
        ]
      },
      {
        label: '处理方式',
        key: 'responsibleReason',
        type: 'string',
        placeholder: '请输入处理方式'
      },
      {
        label: '售后总成本',
        key: 'totalCost',
        type: 'string',
        placeholder: '请输入售后总成本'
      },
      {
        label: '物流',
        key: 'logisticsPartnerId',
        type: 'select',
        props: {
          filterable: true
        },
        value: props.data.afterSale.props.afterSaleBase.logisticsPartnerId,
        options: partnerList.value.map((partner) => ({
          label: partner.name,
          value: partner.id
        })),
        rules: [
          {
            required: true,
            message: '请输入物流',
            trigger: 'change'
          }
        ]
      },
      {
        label: '备注',
        key: 'remark',
        type: 'string'
      }
    ]
  })
)

const reciveForm = useFormItem(
  computed(() => {
    return [
      {
        label: '收件姓名',
        key: 'receiverName',
        type: 'string',
        value: props.data.afterSale.props.afterSaleBase.receiverName,
        rules: [
          {
            required: true,
            message: '请输入收件姓名',
            trigger: 'change'
          }
        ]
      },
      {
        label: '手机号',
        key: 'receiverMobile',
        type: 'string',
        value: props.data.afterSale.props.afterSaleBase.receiverMobile,
        rules: [
          {
            required: true,
            message: '请输入手机号',
            trigger: 'change'
          }
        ]
      },
      {
        label: '固话',
        key: 'receiverPhone',
        type: 'string',
        placeholder: '请输入固话',
        value: props.data.afterSale.props.afterSaleBase.receiverPhone
      },
      {
        label: '省市区/县',
        key: 'areaId',
        value: findValuePath(
          regionData,
          props.data.afterSale.props.afterSaleBase.areaId
        ),
        rules: [
          {
            required: true,
            message: '请选择省市区',
            trigger: 'change'
          }
        ],
        render(h, { modelForm }) {
          return (
            <ElCascader
              modelValue={modelForm.areaId}
              filterable
              options={regionData}
              props={{
                value: 'value',
                label: 'label',
                children: 'children',
                emitPath: true
              }}
              placeholder="请选择区域"
              clearable
              class="w-full"
              onChange={(val) => {
                console.log(val)
                modelForm.city = val
              }}
            />
          )
        }
      },
      {
        label: '详细地址',
        key: 'address',
        type: 'string',
        value: props.data.afterSale.props.afterSaleBase.address,
        rules: [
          {
            required: true,
            message: '请输入详细地址',
            trigger: 'change'
          }
        ]
      }
    ]
  })
)

const { cols: skuCols } = useCol(
  computed(() => {
    return [
      {
        type: 'selection'
      },
      {
        type: 'setup'
      },
      {
        label: 'SKU规格名称',
        prop: 'skuId',
        type: 'edit-select',
        controlProps: {
          filterable: true
        },
        options: ({ row }) => {
          return skuList.value.map((sku) => ({
            label: sku.standards,
            value: sku.id
          }))
        }
      },
      {
        label: '货品数量',
        prop: 'num',
        type: 'edit-input'
      },
      {
        label: '材质',
        prop: '材质',
        type: 'edit-select',
        controlProps: {
          filterable: true
        },
        options: ({ row }) => {
          return selectMaterialList.value.map((i) => ({
            label: i,
            value: i
          }))
        }
      },
      {
        label: '工艺',
        prop: '工艺',
        width: 220,
        type: 'edit-select',
        controlProps: {
          multiple: true,
          filterable: true
        },
        options: ({ row }) => {
          return selectCraftList.value.map((i) => ({
            label: i,
            value: i
          }))
        }
      },
      {
        label: '尺寸',
        prop: '尺寸',
        type: 'edit-input'
      },
      {
        label: '款数',
        prop: '款数',
        type: 'edit-input'
      },
      {
        label: '金额',
        prop: '金额',
        type: 'edit-input'
      },
      {
        label: '品类',
        prop: '品类',
        type: 'edit-select',
        options: ({ row }) => {
          return selectCateList.value.map((i) => ({
            label: i,
            value: i
          }))
        }
      },
      {
        label: '报价单号',
        prop: '报价单号',
        type: 'edit-input'
      },
      {
        label: '操作',
        width: 40,
        renderHeader(h) {
          return (
            <ElIcon
              onClick={() => {
                productData.value.push({
                  num: null,
                  品类: '',
                  尺寸: '',
                  工艺: [],
                  报价单号: '',
                  材质: '',
                  款数: '',
                  金额: null
                })
              }}
              class="font-bolder text-blue-500 cursor-pointer"
            >
              <Plus />
            </ElIcon>
          )
        },
        render(h, { row }) {
          return (
            <ElIcon
              class="font-bold text-blue-500 cursor-pointer"
              onClick={() => {
                productData.value = productData.value.filter((i) => i !== row)
              }}
            >
              <Delete />
            </ElIcon>
          )
        }
      }
    ]
  }),
  { id: 'AfterSaleDialogProductTable' }
)

function smartParse() {
  const address = ref('')
  const btnLoading = ref(false)
  const { destroy } = createInstance(
    <qyDialog
      width={600}
      modelValue={true}
      show-fullscreen={false}
      title="地址智能识别"
      confirmProps={computed(() => ({
        loading: btnLoading.value
      }))}
      onCancel={() => destroy()}
      onConfirm={async () => {
        btnLoading.value = true
        await handleConfirm()
        btnLoading.value = false
      }}
    >
      <div class="rounded bg-gray-100 text-gray-400 text-xs px-4 py-3 text-center">
        地址、姓名、电话、邮编用空格分开
      </div>
      <ElInput
        class="mt-2"
        type="textarea"
        rows={6}
        v-model={address.value}
      ></ElInput>
    </qyDialog>
  )

  async function handleConfirm() {
    const { modelFrom } = reciveForm
    const [
      err,
      {
        data: { express_extract: val }
      }
    ] = await to(addressParse(address.value))
    if (err) {
      return ElMessage.error('地址解析错误')
    }
    reciveForm.modelForm.address = `${val.prov ?? ''}${val.city ?? ''}${val.district ?? ''}${val.town ?? ''}`
    reciveForm.modelForm.flowRecvArea = `${val.addr_info ?? ''}`
    reciveForm.modelForm.receiverName = `${val.per ?? ''}`
    reciveForm.modelForm.receiverMobile = `${val.tel ?? ''}`
    destroy()
  }
}
function findValuePath(data, targetValue) {
  const stack = []

  for (const n of data) stack.push({ node: n, path: [n.value] })

  while (stack.length) {
    const { node, path } = stack.pop()
    if (+node.value === +targetValue) return path
    if (node.children?.length) {
      for (const child of node.children) {
        stack.push({ node: child, path: [...path, child.value] })
      }
    }
  }
  return []
}

function handleSelect(selection) {
  select.value = selection
}

onMounted(async () => {
  quillEditor.value = new Quill('#editorId', {
    theme: 'snow',
    modules: {
      toolbar: [
        ['bold', 'italic', 'underline', 'strike'], // 加粗，斜体，下划线，删除线
        ['blockquote', 'code-block'], // 引用，代码块

        [{ header: 1 }, { header: 2 }], // 标题级别
        [{ list: 'ordered' }, { list: 'bullet' }], // 有序列表，无序列表
        [{ script: 'sub' }, { script: 'sup' }], // 下标，上标
        [{ indent: '-1' }, { indent: '+1' }], // 减少缩进，增加缩进
        [{ direction: 'rtl' }], // 文字方向

        [{ size: ['small', false, 'large', 'huge'] }], // 字号
        [{ header: [1, 2, 3, 4, 5, 6, false] }], // 标题级别

        [{ color: [] }, { background: [] }], // 文字颜色，背景颜色
        [{ font: [] }], // 字体
        [{ align: [] }], // 对齐方式

        ['clean'], // 清除格式

        ['link', 'video', 'image'] // 链接，图片，视频
      ]
    }
  })
  await nextTick()
  quillEditor.value.getModule('toolbar').addHandler('image', async function () {
    // 确保编辑器获得焦点
    quillEditor.value.focus()

    // 获取当前选区，如果没有则设置为文档末尾
    let range = quillEditor.value.getSelection()
    if (!range) {
      const length = quillEditor.value.getLength()
      range = { index: length, length: 0 }
    }

    const input = document.createElement('input')
    input.setAttribute('type', 'file')
    input.setAttribute('accept', 'image/*')
    input.click()

    input.onchange = async function () {
      const file = input.files[0]
      if (!file) return

      // 验证文件类型
      const fileName = file.name.split('.')
      const fileExt = fileName[fileName.length - 1].toLowerCase()
      const validTypes = ['png', 'jpg', 'jpeg', 'gif', 'webp']
      if (!validTypes.includes(fileExt)) {
        ElMessage.error('请上传图片格式文件!')
        return
      }

      // 验证文件大小 (5MB)
      if (file.size / 1024 / 1024 > 5) {
        ElMessage.error('上传文件大小不能超过5MB!')
        return
      }

      const formData = new FormData()
      formData.append('files', file)

      const [err, res] = await to(
        request({
          url: '/permission-api/common/uploads',
          method: 'POST',
          data: formData
        })
      )

      if (!err) {
        quillEditor.value.insertEmbed(range.index, 'image', res.urls)
        quillEditor.value.setSelection(range.index + 1)
      } else {
        ElMessage.error('上传失败')
      }
    }
  })
  await nextTick()
  // 设置 quillEditor 的默认值为 props.detail?.sellingWareIntroduce
  if (props.detail?.sellingWareIntroduce) {
    quillEditor.value.root.innerHTML = props.detail.sellingWareIntroduce
  }
})

async function init() {
  RequestAPI.getAfterSaleReason().then((res) => {
    reason.value = res.data
    modelForm.reasonId = res.data[0].id
  })
  RequestAPI.getDesignerList().then((res) => (designerList.value = res.data))
  RelationAPI.getCustomProp({
    skuIds: props.data.afterSale.outLines.map((i) => i.skuId)
  }).then((res) => {
    props.data.afterSale.outLines.forEach((item) => {
      item.customProps = res.data[item.skuId]
    })
    const data = Object.values(res.data)[0].customProp
    selectMaterialList.value = data.find((i) => i.key === '材质').val
    selectCraftList.value = data.find((i) => i.key === '工艺').val
    selectCateList.value = data.find((i) => i.key === '品类').val
    skuList.value = res.data.simpleList
    productData.value = props.data.afterSale.outLines.map((sku) => {
      return {
        ...sku,
        ...Object.entries(sku.props.cusProp.spuCustomProp).reduce(
          (acc, [key, value]) => {
            acc[key] = value
            return acc
          },
          {}
        )
      }
    })
  })
  RequestAPI.getLogisticsPartner().then((res) => {
    partnerList.value = res.data.data
  })
}
init()

defineExpose({
  async validate() {
    const valid = await formRef.value.validate()
    const valid2 = await reciveFormRef.value.validate()
    if (!valid || !valid2) throw new Error('请完整填写表单')

    return true
  },
  getForm() {
    return {
      afterSale: {
        ...props.data.afterSale,
        reasonId: modelForm.reasonId,
        receiverAddress: reciveForm.modelForm.address,
        totalCostFee: modelForm.totalCost,
        outLines: productData.value.map((sku) => {
          const target = skuList.value.find(i => i.id === sku.skuId)
          return {
            num: sku.num,
            skuName: target.standards,
            skuCode: target.outerId,
            spuName: target.title,
            skuId: target.id,
            props: {
              cusProp: {
                spuCustomProp: {
                  品类: sku.品类,
                  金额: sku.金额,
                  尺寸: sku.尺寸,
                  工艺: sku.工艺,
                  报价单号: sku.报价单号,
                  材质: sku.材质,
                  款数: sku.款数
                }
              }
            }
          }
        }),
        props: {
          afterSaleBase: {
            ...props.data.afterSale.props.afterSaleBase,
            ...reciveForm.modelForm,
            logisticsPartnerId: modelForm.logisticsPartnerId,
            remark: modelForm.remark,
            responsiblePerson: modelForm.responsiblePerson,
            areaId:
              reciveForm.modelForm.areaId[
                reciveForm.modelForm.areaId.length - 1
              ]
          },
          cusProp: {
            ...props.data.afterSale.props.cusProp,
            designId: modelForm.designer,
            workText: quillEditor.value.getSemanticHTML(),
            responsibleReason: modelForm.responsibleReason
          }
        }
      }
    }
  }
})
</script>

<style lang="postcss" scoped>
.orders-title {
  @apply border-blue-500 border-l-[6px] pl-2 border-solid
          border-t-0 border-b-0 border-r-0
          text-2xl;
}

.page-header {
  @apply border-b border-gray-200 pb-4;
}
</style>

<style scoped>
:deep(.el-table__header) {
  thead {
    .el-table-column--selection {
      .cell {
        display: none;
      }
    }
  }
}
</style>
