<template>
  <div>
    <el-form v-bind="getFormProps()" ref="formRef" label-width="110px">
      <el-form-item prop="originMaterialSpuCode">
        <el-input
          v-model="form.originMaterialSpuCode"
          placeholder="请输入"
          class="input-with-select"
          :prefix-icon="Search"
        >
          <template #prepend>
            <el-select placeholder="请选择" style="width: 115px">
              <el-option label="Restaurant" value="1" />
              <el-option label="Order No." value="2" />
              <el-option label="Tel" value="3" />
            </el-select>
          </template>
        </el-input>
      </el-form-item>
      <div class="w-full text-center">
        <el-popover placement="bottom" :width="280" trigger="click">
          <template #reference>
            <el-button class="m-2"
              >分类<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>
            <el-input
              v-model="keywords"
              placeholder="输入关键字进行过滤"
              class="input-with-select"
              @change="selectWord"
            >
            </el-input>
            <el-checkbox-group v-model="form.type">
              <el-checkbox
                v-for="item in cates"
                :key="item.key"
                :disabled="item.disabled"
                :label="item.label"
              >
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </el-popover>
        <el-popover
          placement="bottom"
          title="标签"
          :width="200"
          trigger="click"
        >
          <template #reference>
            <el-button class="m-2"
              >标签<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>nihao</div>
        </el-popover>
        <el-popover placement="bottom" :width="280" trigger="click">
          <template #reference>
            <el-button class="m-2"
              >颜色<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>
            <el-color-picker
              v-model="color"
              show-alpha
              :predefine="predefineColors"
            />
          </div>
        </el-popover>
        <el-popover placement="bottom" :width="200" trigger="click">
          <template #reference>
            <el-button class="m-2"
              >尺寸<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>
            <div class="w-full flex">
              <span class="m-1">宽</span
              ><el-input placeholder="最小" size="small"></el-input>
              <el-col :span="2" class="text-center">
                <span class="text-gray-500">-</span>
              </el-col>
              <el-input placeholder="最大" size="small"></el-input>
            </div>
          </div>
          <div style="margin-top: 5px">
            <div class="w-full flex">
              <span class="m-1">高</span
              ><el-input placeholder="最小" size="small"></el-input>
              <el-col :span="2" class="text-center">
                <span class="text-gray-500">-</span>
              </el-col>
              <el-input placeholder="最大" size="small"></el-input>
            </div>
          </div>
        </el-popover>
        <el-popover placement="bottom" :width="200" trigger="click">
          <template #reference>
            <el-button class="m-2"
              >类型<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>
            <el-checkbox-group v-model="form.type">
              <el-checkbox
                v-for="item in cates"
                :key="item.key"
                :disabled="item.disabled"
                :label="item.label"
              >
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </el-popover>
        <el-popover placement="bottom" :width="200" trigger="click">
          <template #reference>
            <el-button class="m-2"
              >形状<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>
            <el-checkbox-group v-model="form.type">
              <el-checkbox
                v-for="item in cates"
                :key="item.key"
                :disabled="item.disabled"
                :label="item.label"
              >
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </el-popover>
        <el-popover
          placement="bottom"
          title="分类"
          :width="200"
          trigger="click"
        >
          <template #reference>
            <el-button class="m-2"
              >评分<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>nihao</div>
        </el-popover>
        <el-popover
          placement="bottom"
          title="分类"
          :width="200"
          trigger="click"
        >
          <template #reference>
            <el-button class="m-2"
              >修改时间<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>
            <el-radio-group v-model="form.resource">
              <el-radio  v-for="item in times" :key="item.key" :label="item.label"/>
            </el-radio-group>
          </div>
        </el-popover>
        <el-popover
          placement="bottom"
          title="分类"
          :width="200"
          trigger="click"
        >
          <template #reference>
            <el-button class="m-2"
              >创建时间<el-icon><CaretBottom /></el-icon
            ></el-button>
          </template>
          <div>
            <el-radio-group v-model="form.resource">
              <el-radio  v-for="item in times" :key="item.key" :label="item.label"/>
              <!-- <el-radio label="Venue" /> -->
            </el-radio-group>
          </div>
        </el-popover>
      </div>
    </el-form>

    <div class="w-full">
<div></div>
    </div>
  </div>
</template>

<script setup>
import { useFormItem } from '@/hooks'
import {FileAPI} from '@api/index'
import { Search } from '@element-plus/icons-vue'

const popoverRef = ref(null)
const dialog = reactive({
  cate: false
})
const keywords = ref(null)
const { modelForm, formItems, getFormProps } = useFormItem([
  {
    key: 'systemOrderNoInfo',
    type: 'string',
    rules: [
      {
        required: true,
        message: '请输入订单编号',
        trigger: 'change'
      }
    ]
  }
])
const form = reactive({
  type: undefined,
  originMaterialSpuCode: undefined,
  resource:undefined
})
const color = ref('rgba(255, 69, 0, 0.68)')
const predefineColors = ref([
  '#ff4500',
  '#ff8c00',
  '#ffd700',
  '#90ee90',
  '#00ced1',
  '#1e90ff',
  '#c71585',
  'rgba(255, 69, 0, 0.68)',
  'rgb(255, 120, 0)',
  'hsv(51, 100, 98)',
  'hsva(120, 40, 94, 0.5)',
  'hsl(181, 100%, 37%)',
  'hsla(209, 100%, 56%, 0.73)',
  '#c7158577'
])

const cates = ref([
  {
    key: 1,
    label: '1'
  },
  {
    key: 2,
    label: '2'
  },
  {
    key: 3,
    label: '3'
  },
  {
    key: 4,
    label: '4'
  },
  {
    key: 5,
    label: '5'
  },
  {
    key: 6,
    label: '6'
  }
])
const times = ref([
  {
    key: 1,
    label: '1'
  },
  {
    key: 2,
    label: '2'
  },
  {
    key: 3,
    label: '3'
  },
  {
    key: 4,
    label: '4'
  },
  {
    key: 5,
    label: '5'
  },
  {
    key: 6,
    label: '6'
  }
])

const list = reactive({
  colors: [],
  labels: [],
  industry: [],
  times: [],
  shape: []
})

async function handleTagAll() {
  const selection = ['颜色', '标签', '行业', '时间', '形状'].map((val) => {
    return new Promise((resolve) => {
      FileAPI.getErpProduceFileTag({
        page: 1,
        pageSize: 20,
        type: val
      }).then((res) => resolve(res.data))
    })
  })

  const res = await Promise.all(selection)
  list.colors = res[0]
  list.labels = res[1]
  list.industry = res[2]
  list.times = res[3]
  list.shape = res[4]
}

// 搜索词过滤
function selectWord() {
  dialog.cate = true
  console.log(dialog.cate)
}

handleTagAll()
</script>
<style lang="scss" scoped>
</style>
