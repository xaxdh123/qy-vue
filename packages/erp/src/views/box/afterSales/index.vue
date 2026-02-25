<template>
  <div>
    <!-- 页面标题 -->
    <div class="page-header mb-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <span class="text-gray-500 mr-4">首页</span>
          <span class="text-blue-500 border-b-2 border-blue-500 pb-1">设计工单</span>
        </div>
        <h1 class="text-2xl font-bold">新建售后单</h1>
        <el-link type="primary" @click="handleBack">返回</el-link>
      </div>
    </div>

    <!-- 退换信息 -->
    <div class="orders-title mb-4">退换信息</div>
    <el-form
      ref="formRef"
      label-width="120px"
      v-bind="getFormProps()"
      class="pr-10 pl-10"
    >
      <div class="gap-x-10 gap-y-2 items-start">
        <div gap-x-10 class="grid grid-cols-4">
          <div
            v-for="(item, key) in afterSaleInfo"
            :key="key"
            :class="specialArr.includes(item) ? 'col-span-2' : ''"
          >
            <form-item :prop="item" />
          </div>
        </div>
      </div>
    </el-form>

    <el-divider></el-divider>

    <!-- 备注 -->
    <div class="orders-title mb-4">备注</div>
    <div class="pr-10 pl-10">
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="modelForm.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注"
        />
      </el-form-item>
    </div>

    <el-divider></el-divider>

    <!-- 收件信息 -->
    <div class="orders-title mb-4">收件信息</div>
    <div class="pr-10 pl-10">
      <div class="mb-4">
        <el-button 
          :type="recipientType === 'original' ? 'primary' : 'default'"
          @click="recipientType = 'original'"
          class="mr-4"
        >
          使用原订单收件信息
        </el-button>
        <el-button 
          :type="recipientType === 'manual' ? 'primary' : 'default'"
          @click="recipientType = 'manual'"
        >
          手动填写收件信息
        </el-button>
      </div>
      <div class="text-gray-500 text-sm mb-4">
        填入姓名 手机号 详细地址识别地址信息
      </div>
      <div class="grid grid-cols-4 gap-4">
        <div
          v-for="(item, key) in recipientInfo"
          :key="key"
          :class="specialArr.includes(item) ? 'col-span-2' : ''"
        >
          <form-item :prop="item" />
        </div>
      </div>
      <div class="flex justify-end mt-4">
        <el-button type="primary" @click="handleIdentify">识别</el-button>
      </div>
    </div>

    <el-divider></el-divider>

    <!-- 补发商品 -->
    <div class="orders-title mb-4">补发商品</div>
    <div class="pr-10 pl-10">
      <div class="mb-4">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="补发商品" name="products">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center">
                <el-button type="primary" @click="handleAddProduct">添加商品</el-button>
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
            </div>
            
            <!-- 商品信息 -->
            <div class="bg-gray-50 p-4 rounded mb-4">
              <div class="grid grid-cols-4 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-1">SPU</label>
                  <el-select v-model="modelForm.spu" placeholder="请选择SPU" class="w-full">
                    <el-option label="UV转印贴" value="UV转印贴" />
                  </el-select>
                </div>
                <div>
                  <label class="block text-sm font-medium mb-1">编码</label>
                  <el-input v-model="modelForm.code" value="UVZYT" disabled />
                </div>
                <div>
                  <label class="block text-sm font-medium mb-1">类型</label>
                  <el-input v-model="modelForm.type" value="成品/定制品" disabled />
                </div>
              </div>
            </div>

            <!-- 商品表格 -->
            <qy-table
              ref="tableRef"
              v-compute.target
              v-loading="loading"
              :data="productList"
              border
              height="400"
              tooltip-effect="dark"
              @selection-change="handleSelect"
            >
              <cols />
            </qy-table>
          </el-tab-pane>
          <el-tab-pane label="工单文件" name="files">
            <div class="text-center text-gray-500 py-8">
              工单文件功能开发中...
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div class="flex justify-center space-x-4 mt-8 pb-8">
      <el-button @click="handleReset">重置</el-button>
      <el-button type="primary" @click="handleSaveAndReview">保存并审核</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

<script setup lang="jsx">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import qyTable from '@qiyin/components/qyTable'
import { useFormItem, useCol } from '@/hooks'
import { useRequest } from 'vue-request'
import { OrderAPI } from '@api/index'

// 响应式数据
const formRef = ref(null)
const tableRef = ref(null)
const loading = ref(false)
const select = ref([])
const specialArr = ref(['remark', 'detailedAddress'])
const recipientType = ref('original')
const activeTab = ref('products')
const searchKeyword = ref('')

// 售后信息字段
const afterSaleInfo = ref([
  'originalOrderNo',
  'designOrderNo',
  'responsiblePerson',
  'afterSaleReason',
  'store',
  'processMethod',
  'customerNickname',
  'totalCost',
  'salesperson',
  'logistics',
  'designer'
])

// 收件信息字段
const recipientInfo = ref([
  'recipientName',
  'mobileNumber',
  'landline',
  'address',
  'detailedAddress'
])

// 表单配置
const formList = ref([
  {
    label: '关联原始订单',
    key: 'originalOrderNo',
    type: 'string',
    value: '2881505281775982956',
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.originalOrderNo}
            class="flex-1"
          />
          <el-button
            type="text"
            onClick={() => {
              modelForm.originalOrderNo = ''
            }}
          >
            <i class="el-icon-close"></i>
          </el-button>
          <el-button
            type="text"
            onClick={() => {
              handleSearchOrder()
            }}
          >
            <i class="el-icon-search"></i>
          </el-button>
        </div>
      )
    }
  },
  {
    label: '关联设计单',
    key: 'designOrderNo',
    type: 'string',
    value: 'SJ2508163161',
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.designOrderNo}
            class="flex-1"
          />
          <el-button
            type="text"
            onClick={() => {
              handleSearchDesign()
            }}
          >
            <i class="el-icon-search"></i>
          </el-button>
        </div>
      )
    }
  },
  {
    label: '责任人',
    key: 'responsiblePerson',
    type: 'string',
    placeholder: '请输入责任人'
  },
  {
    label: '*售后原因',
    key: 'afterSaleReason',
    type: 'select',
    placeholder: '请选择售后原因',
    options: [
      { label: '质量问题', value: 'quality' },
      { label: '尺寸问题', value: 'size' },
      { label: '颜色问题', value: 'color' },
      { label: '其他', value: 'other' }
    ],
    rules: [
      {
        required: true,
        message: '请选择售后原因',
        trigger: 'change'
      }
    ]
  },
  {
    label: '*店铺',
    key: 'store',
    type: 'string',
    value: '约克迪旗舰店',
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.store}
            class="flex-1"
          />
          <el-button type="text">
            <i class="el-icon-more"></i>
          </el-button>
        </div>
      )
    },
    rules: [
      {
        required: true,
        message: '请输入店铺',
        trigger: 'change'
      }
    ]
  },
  {
    label: '处理方式',
    key: 'processMethod',
    type: 'string',
    placeholder: '请输入处理方式'
  },
  {
    label: '*客户网名',
    key: 'customerNickname',
    type: 'string',
    value: '我素咪哆呦',
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.customerNickname}
            class="flex-1"
          />
          <el-button type="text">
            <i class="el-icon-more"></i>
          </el-button>
        </div>
      )
    },
    rules: [
      {
        required: true,
        message: '请输入客户网名',
        trigger: 'change'
      }
    ]
  },
  {
    label: '售后总成本',
    key: 'totalCost',
    type: 'string',
    placeholder: '请输入售后总成本'
  },
  {
    label: '业务员',
    key: 'salesperson',
    type: 'string',
    value: '章学良'
  },
  {
    label: '*物流',
    key: 'logistics',
    type: 'string',
    value: '中通快递灵溪',
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.logistics}
            class="flex-1"
          />
          <el-button type="text">
            <i class="el-icon-more"></i>
          </el-button>
        </div>
      )
    },
    rules: [
      {
        required: true,
        message: '请输入物流',
        trigger: 'change'
      }
    ]
  },
  {
    label: '设计师',
    key: 'designer',
    type: 'string',
    value: '陈俊杰',
    render(h, { row }) {
      return (
        <div class="flex items-center w-full">
          <el-input
            v-model={modelForm.designer}
            class="flex-1"
          />
          <el-button type="text">
            <i class="el-icon-more"></i>
          </el-button>
          <el-button type="text">
            <i class="el-icon-arrow-down"></i>
          </el-button>
        </div>
      )
    }
  },
  // 收件信息
  {
    label: '*收件姓名',
    key: 'recipientName',
    type: 'string',
    value: '乐**',
    rules: [
      {
        required: true,
        message: '请输入收件姓名',
        trigger: 'change'
      }
    ]
  },
  {
    label: '*手机号',
    key: 'mobileNumber',
    type: 'string',
    value: '***********',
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
    key: 'landline',
    type: 'string',
    placeholder: '请输入固话'
  },
  {
    label: '*省市区/县',
    key: 'address',
    type: 'cascader',
    value: ['内蒙古自治区', '兴安盟', '乌兰浩特市'],
    options: [
      {
        value: '内蒙古自治区',
        label: '内蒙古自治区',
        children: [
          {
            value: '兴安盟',
            label: '兴安盟',
            children: [
              {
                value: '乌兰浩特市',
                label: '乌兰浩特市'
              }
            ]
          }
        ]
      }
    ],
    rules: [
      {
        required: true,
        message: '请选择省市区',
        trigger: 'change'
      }
    ]
  },
  {
    label: '*详细地址',
    key: 'detailedAddress',
    type: 'string',
    value: '城*街道物流二**号**单元***',
    rules: [
      {
        required: true,
        message: '请输入详细地址',
        trigger: 'change'
      }
    ]
  }
])

// 商品表格列配置
const { cols } = useCol([
  {
    type: 'selection'
  },
  {
    label: '#',
    prop: 'index',
    width: 60,
    render(h, { row, $index }) {
      return $index + 1
    }
  },
  {
    label: 'SKU规格名称',
    prop: 'skuName',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <span>{row.skuName}</span>
          <i class="el-icon-arrow-down ml-1"></i>
        </div>
      )
    }
  },
  {
    label: 'SKU编码',
    prop: 'skuCode'
  },
  {
    label: '图片',
    prop: 'image',
    width: 80,
    render(h, { row }) {
      return row.image ? (
        <el-image
          src={row.image}
          style="width: 40px; height: 40px"
          fit="cover"
        />
      ) : (
        <div class="w-10 h-10 bg-gray-200 flex items-center justify-center">
          <i class="el-icon-picture-outline text-gray-400"></i>
        </div>
      )
    }
  },
  {
    label: '货品数量',
    prop: 'quantity',
    width: 100
  },
  {
    label: '材质',
    prop: 'material',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <span>{row.material}</span>
          <i class="el-icon-arrow-down ml-1"></i>
        </div>
      )
    }
  },
  {
    label: '工艺',
    prop: 'process',
    render(h, { row }) {
      return (
        <div class="flex flex-wrap gap-1">
          {row.process?.map((item, index) => (
            <el-tag
              key={index}
              closable
              onClose={() => handleRemoveProcess(row, index)}
            >
              {item}
            </el-tag>
          ))}
        </div>
      )
    }
  },
  {
    label: '尺寸',
    prop: 'size',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <span>{row.size}</span>
          <el-button
            type="text"
            onClick={() => handleRemoveSize(row)}
          >
            <i class="el-icon-close"></i>
          </el-button>
        </div>
      )
    }
  },
  {
    label: '款数',
    prop: 'styles',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <span>{row.styles}</span>
          <el-button
            type="text"
            onClick={() => handleRemoveStyles(row)}
          >
            <i class="el-icon-close"></i>
          </el-button>
        </div>
      )
    }
  },
  {
    label: '金额',
    prop: 'amount',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <span>{row.amount}</span>
          <el-button
            type="text"
            onClick={() => handleRemoveAmount(row)}
          >
            <i class="el-icon-close"></i>
          </el-button>
        </div>
      )
    }
  },
  {
    label: '品类',
    prop: 'category',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <span>{row.category}</span>
          <i class="el-icon-arrow-down ml-1"></i>
        </div>
      )
    }
  },
  {
    label: '报价单号',
    prop: 'quotationNo',
    render(h, { row }) {
      return (
        <div class="flex items-center">
          <span>{row.quotationNo}</span>
          <el-button
            type="text"
            onClick={() => handleRemoveQuotation(row)}
          >
            <i class="el-icon-delete"></i>
          </el-button>
          <i class="el-icon-arrow-down ml-1"></i>
        </div>
      )
    }
  }
])

// 商品列表数据
const productList = ref([
  {
    skuName: 'UV转印贴',
    skuCode: 'UVZYT-1',
    image: '',
    quantity: 1,
    material: 'UV转印贴-PET透明...',
    process: ['不覆膜', '裁切'],
    size: '15*15厘米',
    styles: '5款',
    amount: '75',
    category: '打样',
    quotationNo: 'BJ202508165'
  }
])

// 表单相关
const { modelForm, formItems, formItem, getFormProps } = useFormItem(formList.value)

// 方法
function handleBack() {
  ElMessageBox.confirm('确定要返回吗？未保存的数据将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 返回逻辑
    history.back()
  })
}

function handleSearchOrder() {
  ElMessage.info('搜索订单功能开发中...')
}

function handleSearchDesign() {
  ElMessage.info('搜索设计单功能开发中...')
}

function handleIdentify() {
  ElMessage.info('地址识别功能开发中...')
}

function handleAddProduct() {
  ElMessage.info('添加商品功能开发中...')
}

function handleSelect(selection) {
  select.value = selection
}

function handleRemoveProcess(row, index) {
  row.process.splice(index, 1)
}

function handleRemoveSize(row) {
  row.size = ''
}

function handleRemoveStyles(row) {
  row.styles = ''
}

function handleRemoveAmount(row) {
  row.amount = ''
}

function handleRemoveQuotation(row) {
  row.quotationNo = ''
}

function handleReset() {
  ElMessageBox.confirm('确定要重置表单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    formRef.value?.resetFields()
    ElMessage.success('表单已重置')
  })
}

async function handleSave() {
  try {
    await formRef.value?.validate()
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('表单验证失败')
  }
}

async function handleSaveAndReview() {
  try {
    await formRef.value?.validate()
    ElMessage.success('保存并审核成功')
  } catch (error) {
    ElMessage.error('表单验证失败')
  }
}

// 暴露方法
defineExpose({
  modelForm: async () => {
    await formRef.value?.validate()
    return modelForm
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
