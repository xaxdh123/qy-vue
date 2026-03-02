<template>
  <div class="app-container home p-0 typeset-dashboard">
    <div>
      <div class="mb-4">
        <div
          class="flex items-center justify-between space-x-1 text-2xl font-bold mb-2 text-black"
        >
          <span> 店铺列表 </span>
          <div>
            <el-input
              :prefix-icon="Search"
              placeholder="请输入店铺名"
              v-model="typesetStoreNameSearchString"
              @keydown.enter="handleFilterStore"
            ></el-input>
          </div>
        </div>
        <el-scrollbar
          v-loading="getShopLoading"
          class="overflow-hidden border border-gray-300 border-solid rounded-md"
        >
          <div class="grid grid-rows-2 grid-flow-col p-2">
            <div
              v-for="shop in shops"
              :key="shop.shopName"
              @click="showTypeset(shop.shopName)"
              class="flex items-center p-4 hover:bg-gray-100 rounded transition-all cursor-pointer"
            >
              <div
                class="flex mr-2 items-center justify-center bg-indigo-500 text-xl text-white rounded-full aspect-square h-[45px]"
              >
                {{ shop.shopName[0] }}
              </div>
              <div class="space-y-2">
                <div class="text-sky-800 text-md font-bold whitespace-nowrap">
                  <span>
                    {{ shop.shopName }}
                  </span>
                  <span
                    class="text-[0.5rem] ml-1 border border-solid rounded p-0.5 whitespace-nowrap mb-0.5"
                  >
                    {{ shop.merchName }}
                  </span>
                </div>
                <div
                  class="space-x-2 whitespace-nowrap text-gray-500 text-[0.78rem]"
                >
                  <span>{{ shop.contacts }}</span>
                  <span>{{ shop.mobile }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-scrollbar>
      </div>
    </div>
    <div class="flex items-stretch space-x-4 h-[calc(100vh-370px)]">
      <div class="basis-8/12">
        <div class="flex items-end mb-2 justify-between">
          <div
            class="flex items-center space-x-1 text-2xl font-bold mr-2 text-black"
          >
            <span> 加急未完成 </span>
          </div>
          <div>
            <el-button plain icon="refresh" @click="getUnListType">
              刷新
            </el-button>
            <el-button
              plain
              :loading="loading"
              icon="refresh"
              @click="get_prod_data"
            >
              同步状态
            </el-button>
          </div>
        </div>
        <div
          v-loading="uncompleteLoading"
          class="p-6 w-full border border-gray-300 border-solid rounded-md h-[calc(100%-59px)]"
        >
          <div class="flex mb-4 justify-between">
            <div class="flex">
              <span class="text-xl font-bold text-black mr-4">
                未完成大版
              </span>
              <div class="flex justify-end">
                <div
                  class="flex items-center text-right mr-3"
                  v-for="color in colors"
                >
                  <div
                    class="w-4 h-4 rounded mr-1"
                    :style="{ backgroundColor: color.value }"
                  ></div>
                  <span class="">{{ color.text }}</span>
                </div>
              </div>
            </div>
            <div>
              <el-button plain @click="addTypeset" class="ml-2" icon="Plus">
                <span> 添加 </span>
              </el-button>
              <el-input
                v-model="inputValue"
                placeholder="请输入文件名,按回车模糊搜索"
                :suffix-icon="Search"
                style="width: 240px; margin-left: 4px"
                @change="changeInput"
              >
              </el-input>
            </div>
          </div>
          <div class="h-[calc(100%-40px)]">
            <qy-table
              class="[&_.el-table\_\_header_th]:!bg-indigo-50 [&_.el-table\_\_header_th]:!h-[50px]"
              size="small"
              height="100%"
              row-key="produceTypesetNo"
              :data="unTypeList"
            >
              <incomplete-cols />
            </qy-table>
          </div>
        </div>
      </div>
      <div class="basis-4/12 h-full">
        <div class="h-[40%]">
          <div class="flex items-center justify-between mb-2">
            <div class="text-2xl font-bold text-black">
              <span> 加急已完成 </span>
            </div>
            <div>
              <el-button plain icon="refresh" @click="getListType">
                刷新
              </el-button>
            </div>
          </div>
          <div
            class="p-4 w-full grow border border-gray-300 border-solid rounded-md h-[calc(100%-50px)]"
          >
            <div class="text-md font-bold text-black">
              今日已完成目标大版(共有{{ TypeList.length }}条)
            </div>
            <el-scrollbar>
              <div class="overflow-hidden">
                <div v-if="!TypeList.length" class="text-center text-lg">
                  <el-empty :image-size="60" class="!py-2" />
                </div>
                <div v-else>
                  <div class="w-full grid grid-cols-2">
                    <div
                      v-for="(item, index) in TypeList"
                      :key="item.produceOrderId"
                      :column="1"
                      border
                    >
                      <div class="w-[90%] truncate">
                        {{ index + 1 }}. {{ item.produceTypesetNo }}
                        {{ MMDD(item.updateTime) }}
                        {{ item.delUserName }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </el-scrollbar>
          </div>
        </div>
        <div class="h-[60%]">
          <div class="flex justify-between items-center">
            <div class="text-2xl font-bold text-black mb-2">
              <span> 旺旺号搜单 </span>
            </div>
            <div>
              <el-input
                :prefix-icon="Search"
                placeholder="输入旺旺号按回车搜索"
                v-model="OrderFileName"
                @keydown.enter="getTypesettingRelByWwNo"
              ></el-input>
            </div>
          </div>
          <div
            class="p-4 w-full border border-gray-300 border-solid rounded-md h-[calc(100%-59px)]"
          >
            <qy-table
              class="[&_.el-table\_\_header_th]:!bg-indigo-50"
              :data="wwOrders"
              height="100%"
              size="small"
            >
              <cols />
            </qy-table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="TypesetDashboard" lang="jsx">
import { useRouter } from 'vue-router'
import { OrderAPI, DianSanAPI, GlobalAPI, ShopAPI } from '@api/index'
import addAttribute from '@/components/addUrgent'
import { MMDD } from '@qiyin/utils'
import to from 'await-to-js'
import {
  dayjs,
  ElMessage,
  ElMessageBox,
  ElDialog,
  ElInput,
  ElButton
} from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import typeset from '../../label/shops/typeset'
import { useCol, useHeight, useCreateInstance } from '@qiyin/hooks'
import { getCurrentInstance, onBeforeUnmount, ref } from 'vue'
import qyDialog from '@qiyin/components/qyDialog'

const list = ref()
const add = ref(false)
const startTime = ref()
const unTypeList = ref([])
const TypeList = ref([])
const isLoading = ref(false)
const loading = ref(false)
const uncompleteLoading = ref(false)
const shops = ref([])
const typesetStoreNameSearchString = ref('')
const getShopLoading = ref(false)
const OrderFileName = ref('')
const inputValue = ref()
const wwOrders = ref([])

const createInstance = useCreateInstance()

const colors = [
  {
    value: '#E63415',
    label: 1,
    text: '已割',
    tag: 'rgba(230,52,21,opacity)',
    icon: 'icon-[material-symbols--cut]'
  },
  {
    value: '#FFDE0A',
    label: 2,
    text: '已打印',
    tag: 'rgba(255,222,10,opacity)',
    icon: 'icon-[material-symbols--print-connect-outline]'
  },
  {
    value: '#1EC79D',
    label: 3,
    text: '已覆膜',
    tag: 'rgba(30,199,157,opacity)',
    icon: 'icon-[fluent-mdl2--processing]'
  },
  {
    value: '#4167F0',
    label: 4,
    text: '已切纸',
    tag: 'rgba(65,103,240,opacity)',
    icon: 'icon-[mdi--scissors-cutting]'
  },
  {
    value: '#999999',
    label: 5,
    text: '外发中',
    tag: 'rgba(153,153,153,opacity)',
    icon: 'icon-[solar--outgoing-call-linear]'
  }
]

const { cols } = useCol(
  [
    {
      label: '缩略图',
      type: 'image',
      prop: 'fileUrl',

      width: 80
    },
    {
      label: '大版号',
      prop: 'produceTypesetNo',
      width: 120
    },
    {
      label: '文件名',
      prop: 'orderFileName'
    }
  ],
  { showOverflowTooltip: true }
)

const { cols: incompleteCols } = useCol(
  [
    { type: 'setup' },
    {
      label: '缩略图',
      type: 'image',
      prop: 'typesetOrder.typesetImage',
      width: 70,
      image: {
        size: 32,
        compressor: {
          w: 32,
          h: 32
        }
      }
    },
    {
      label: '大版号',
      prop: 'produceTypesetNo',
      copy: true,
      width: 120
    },
    {
      label: '文件名',
      prop: 'typesetOrder.typesetFileName',
      render(h, { row: item }) {
        return (
          <div class="flex">
            <el-select
              class="mr-2"
              size="small"
              onChange={(v) => changeColor(v, item)}
            >
              {{
                default() {
                  return colors.map((item) => {
                    return (
                      <el-option
                        key={item.value}
                        label={item.label}
                        value={item.value}
                        class="flex items-center justify-center !p-0"
                      >
                        <el-tag class="!w-6 !h-6" color={item.value} />
                      </el-option>
                    )
                  })
                }
              }}
            </el-select>
            {item.typesetOrder.typesetFileName}
          </div>
        )
      },
      width: 200
    },
    {
      label: '状态',
      prop: 'typesetStatus'
    },
    {
      label: '标志',
      prop: 'flagColor',
      width: 100,
      render(h, { row }) {
        if (!row.flagColor) return null
        const target = colors.find((item) => item.label === row.flagColor)
        const color = `text-[${target.value}]`

        return (
          <div
            class={'flex items-center space-x-2 justify-center rounded'}
            style={{
              backgroundColor: target.tag.replace('opacity', '0.1')
            }}
          >
            <span
              class={target.icon + ` text-[14px] font-bold `}
              role="img"
              style={{ color: target.value }}
              aria-hidden="true"
            ></span>
            <span class={'font-bold mt-[2px]'} style={{ color: target.value }}>
              {target.text}
            </span>
          </div>
        )
      }
    },
    {
      label: '数量',
      prop: 'typesetOrder.count'
    },
    {
      label: '备注',
      prop: 'remark'
    },
    {
      label: '创建者',
      prop: 'createUserName',
      width: 100,
      type: 'profile',
      profiles: ({ row }) => [
        {
          label: row.createUserName,
          value: row.createUser
        }
      ]
    },
    {
      label: '创建时间',
      prop: 'createTime',
      width: 130,
      render(h, { row }) {
        return dayjs(new Date(row.createTime)).format('MM-DD HH:mm:ss')
      }
    },
    {
      label: '操作',
      type: 'menu',
      width: 50,
      menus: [
        {
          label: '删除大版',
          function({ row }) {
            deleteFun(row.produceOrderId)
          }
        },
        {
          label: '修改备注',
          function({ row }) {
            modifyRemark(row)
          }
        }
      ]
    }
  ],
  { showOverflowTooltip: true, id: 'TypesetListUncompleteTable' }
)

function showTypeset(shopName) {
  const { destroy } = createInstance(
    <typeset storeName={shopName} onClose={() => destroy()} />
  )
}

async function getList() {
  isLoading.value = false
  const res = await OrderAPI.getErpProduceCount()
  const time = await GlobalAPI.getConfig({ num: 22 })
  startTime.value = time.data[0].globalValue
  list.value = res.data
  isLoading.value = true
}

// 已完成刷新
async function getListType() {
  // isLoading.value = false

  const data = await DianSanAPI.getCompletedTypeset()
  TypeList.value = data.data
  // isLoading.value = true
}

async function getTypesettingRelByWwNo() {
  if (OrderFileName.value.length < 3) return ElMessage.error('至少输入三位字符')
  const [err, res] = await to(
    DianSanAPI.getTypesettingRelByWwNo({
      orderFileName: OrderFileName.value
    })
  )
  if (!err) {
    wwOrders.value = res.data
  }
}

// 未完成刷新
async function getUnListType(value) {
  uncompleteLoading.value = true
  const body = {
    name: value ? value : ''
  }
  // isLoading.value = false
  const unData = await DianSanAPI.getUnCompletedTypeset(body)
  if (unData.code !== 200) return
  unTypeList.value = unData.data
  uncompleteLoading.value = false
  // isLoading.value = true
}

// 未完成同步
async function get_prod_data() {
  loading.value = true
  const [err, res] = await to(DianSanAPI.syncTypesetHurry())
  if (!err) {
    ElMessage.success('同步成功')
    if (!res.data.length) {
      res.data.forEach((val) => {
        const index = unTypeList.value.findIndex(
          (el) => el.produceOrderId === val
        )
        if (index > -1) {
          unTypeList.value[index].typesetStatus = '已完成'
        }
      })
    }
  }
  loading.value = false
}

async function getShop(shopName) {
  const [err, res] = await to(
    ShopAPI.getErpShopList({
      pageSize: 999,
      page: 1,
      shopName
    })
  )
  if (!err) {
    shops.value = res.data.records
  }
}

function changeInput() {
  getUnListType(inputValue.value)
}

function modifyRemark(r) {
  const remark = ref('')
  const { destroy } = createInstance(
    <qyDialog
      width={550}
      title="修改备注"
      layout={false}
      append-to-body={false}
      onCancel={() => destroy()}
      onConfirm={() => updateRemark(r, remark.value, destroy)}
    >
      {{
        footer({ layouts }) {
          return <div>{Object.values(layouts)}</div>
        },
        default() {
          return (
            <div>
              <ElInput
                type="textarea"
                v-model={remark.value}
                rows={5}
              ></ElInput>
            </div>
          )
        }
      }}
    </qyDialog>
  )
}

function addTypeset() {
  const { destroy } = createInstance(
    <addAttribute
      open
      startTime={startTime.value}
      title="添加未完成大版"
      onClose={() => destroy()}
      onAdd={() => {
        getUnListType()
        destroy()
      }}
    />
  )
}

async function updateRemark(row, remark, destroy) {
  const [err, res] = await to(
    DianSanAPI.updateHurryRemark({
      remark: remark,
      produceOrderId: row.produceOrderId
    })
  )
  if (!err) {
    ElMessage.success('编辑成功')
    getUnListType()
    destroy()
  }
}

async function changeColor(color, value) {
  const index = colors.findIndex((val) => val.value === color)
  if (index > -1) {
    const body = {
      produceOrderId: value.produceOrderId,
      flagColor: colors[index].label
    }
    const res = await DianSanAPI.updateHurryColor(body)
    if (res.code === 200) {
      getUnListType()
    }
  }
}

async function handleFilterStore() {
  getShopLoading.value = true
  const [err, res] = await to(
    ShopAPI.getErpShopList({
      pageSize: 999,
      page: 1,
      shopName: typesetStoreNameSearchString.value
    })
  )
  if (!err) {
    if (!res.data.records.length) {
      ElMessage.error('未找到店铺')
    } else {
      shops.value = res.data.records
    }
  }
  getShopLoading.value = false
}

async function deleteFun(val) {
  ElMessageBox({
    title: '删除大版',
    message: '确认要删除该大版吗？',
    type: 'warning',
    showCancelButton: true,
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    beforeClose: async (action, instance, done) => {
      if (action === 'confirm') {
        instance.confirmButtonLoading = true
        instance.confirmButtonText = '删除中...'
        const [err, res] = await to(
          DianSanAPI.delTypesetHurry({ produceOrderId: val })
        )
        if (err) return
        getUnListType()
        getListType()
        ElMessage.success('删除成功')
        done()
      } else {
        done()
      }
    }
  })
}

// getTypesettingRelByWwNo()
getListType()
getUnListType()
getList()
getShop()

setInterval(() => {
  getListType()
  getUnListType()
}, 300000)
</script>

<style scoped lang="scss">
.home {
  .col-item {
    margin-bottom: 20px;
  }

  .text-big {
    font-family:
      Avenir,
      Helvetica Neue,
      Arial,
      Helvetica,
      sans-serif;
    font-size: 24px;
    font-weight: 900;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: 'open sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h3 {
    font-size: 22px;
    color: #2c73eb;
  }

  p {
    margin-top: 10px;
  }

  .yuliu,
  .user {
    height: 200px;
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.12),
      0 0 6px rgba(0, 0, 0, 0.04);
    position: relative;
    display: flex;
    align-items: center;
    padding: 10px 20px;
    border-radius: 10px;
  }

  .info {
    height: 90px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
  }

  .branch {
    padding: 5px 8px;
    background-color: #e8ffea;
    color: #00b42a;
  }

  .cl {
    width: 50%;
    height: 95%;
    border: 1px solid rgba(0, 0, 0, 0.03);
  }

  .p_title {
    font-size: 22px;
    color: #3d3d3d;
  }

  .el-divider--vertical {
    height: 10rem !important;
  }

  .yuliu {
    padding: 10px 40px;
  }

  .t_title {
    font-size: 14px;
    color: #1f2d3d;
  }
}

.scBox {
  display: flex;
  flex-direction: column;
  text-align: center;
  justify-content: center;
}

.scTitle {
  font-size: 18px;
  color: #1f2d3d;
  font-weight: 800;
}

.scInfo2 {
  width: 100%;
  // font-size: 38px;
  margin-top: 10px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  /* 强制不换行 */
  cursor: pointer;
}

.text {
  width: 95%;
  text-indent: 2em;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}
.el-tag {
  border: none;
  aspect-ratio: 1;
}
</style>
<style>
.typeset-dashboard .el-select__caret {
  margin-left: 0px !important;
}
</style>
