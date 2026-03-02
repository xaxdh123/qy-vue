<template>
  <div class="app-container">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="flex items-center w-9/12 mx-auto">
        <router-link
          v-if="!props.showSubmit"
          :to="{ path: 'manageList' }"
          style="display: flex"
          class="hover:text-blue-500 transition-colors"
        >
          <el-icon :size="24" style="margin: auto">
            <Back />
          </el-icon>
          <h1>{{ title[route.name] }}</h1>
        </router-link>
        <h2 v-else>新增可见范围</h2>
      </div>
      <el-row justify="center">
        <el-col :span="12">
          <el-form
            ref="userRef"
            :label-width="100"
            :rules="rules"
            :model="form"
            label-position="right"
          >
            <el-col>
              <el-form-item label="可见名称" prop="visibleName">
                <el-input
                  v-model="form.visibleName"
                  placeholder="请输入可见名称"
                  :disabled="isReadonly"
                />
              </el-form-item>
              <el-form-item label="关联用户" prop="relUserIdList">
                <div
                  :class="[
                    'flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap',
                    route.name === 'DetailRoyaltyStrategy'
                      ? 'bg-[#f5f7fa] cursor-no-drop'
                      : ''
                  ]"
                >
                  <el-tag
                    v-for="item in userList"
                    :closable="route.name !== 'ManageDetail'"
                    class="mr-1 mb-1"
                    @close="delUser(item)"
                  >
                    {{ item.userName }}
                  </el-tag>
                  <el-button
                    v-if="userList.length === 0"
                    size="small"
                    type="primary"
                    @click="dialogOpen = true"
                    :disabled="isReadonly"
                    >添加</el-button
                  >
                  <el-button
                    v-else
                    size="small"
                    type="primary"
                    @click="dialogOpen = true"
                    :disabled="isReadonly"
                    >修改</el-button
                  >
                </div>
              </el-form-item>
              <el-col>
                <el-form-item label="商品列表" prop="waresList">
                  <!-- <div class="grid grid-cols-5 gap-4 wareShop">
                    <div
                      class="w-[128px] h-[128px] border border-solid border-gray-300 items-center static"
                      v-for="(item, index) in goodsList"
                    >
                      <div class="ware text-center w-full h-full pt-2 static">
                        <img
                          class="img w-[80px] h-[80px]"
                          :src="item.sellingWareUrl"
                          alt=""
                        />
                        <div class="desc">
                          {{ item.sellingWareName }}
                        </div>
                      
                        <span
                          v-if="!isReadonly"
                          class="del absolute icon-[el--remove-circle] text-red-500 h-[20px] w-[20px] cursor-pointer"
                          @click="delWare(index)"
                        ></span>
                      </div>
                    </div>
                    <el-icon
                      class="avatar-uploader-icon w-[128px] h-[128px] border border-dashed border-gray-300 items-center"
                      v-if="!isReadonly"
                      @click="dialogFlag = true"
                    >
                      <Plus />
                    </el-icon>
                  </div> -->
                  <div
                    :class="[
                      'flex min-h-[35px] items-center py-1 border border-solid rounded border-gray-200 w-full px-2 flex-wrap',
                      isReadonly ? 'bg-[#f5f7fa] cursor-no-drop' : ''
                    ]"
                  >
                    <el-tooltip
                      class="box-item"
                      effect="light"
                      trigger="click"
                      placement="bottom"
                      v-for="(item, index) in cateProduct"
                    >
                      <el-badge
                        :value="`${item.products.length}/${item.productList.length}`"
                        class="item"
                        :offset="[-30, 0]"
                      >
                        <el-tag
                          :closable="!onlyready"
                          class="mr-4 mb-1 cursor-pointer"
                          @close="delCate(index)"
                        >
                          {{ item.cateName }}
                        </el-tag>
                      </el-badge>
                      <template #content>
                        <el-scrollbar max-height="500px">
                          <div class="max-w-[1000px] grid grid-cols-4 gap-2">
                            <el-checkbox
                              v-for="product in item.productList"
                              :label="product.sellingWareName"
                              @change="
                                (val) => {
                                  changeProduct(val, index, product)
                                }
                              "
                              :checked="
                                item.products.find(
                                  (i) =>
                                    i.sellingWareCode == product.sellingWareCode
                                )
                              "
                            ></el-checkbox>
                          </div>
                        </el-scrollbar>
                      </template>
                    </el-tooltip>
                    <el-button
                      size="small"
                      type="primary"
                      @click="dialogFlag = true"
                      v-if="!isReadonly && cateProduct.length === 0"
                      >添加</el-button
                    >
                    <el-button
                      size="small"
                      type="primary"
                      @click="dialogFlag = true"
                      v-if="!isReadonly && cateProduct.length"
                      >修改</el-button
                    >
                  </div>
                </el-form-item>
                <el-col>
                  <el-form-item label="是否默认">
                    <el-radio-group
                      v-model="form.isDefault"
                      style="margin: -4px 20px"
                      :disabled="isReadonly"
                    >
                      <el-radio :label="1" size="large"> 是 </el-radio>
                      <el-radio :label="0" size="large"> 否 </el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="状态">
                    <el-radio-group
                      v-model="form.curStatus"
                      style="margin: -4px 20px"
                      :disabled="isReadonly"
                    >
                      <el-radio :label="0" size="large"> 启用 </el-radio>
                      <el-radio :label="-1" size="large"> 禁用 </el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="可见商品描述" prop="visibleDesc">
                    <el-input
                      :disabled="isReadonly"
                      v-model="form.visibleDesc"
                      placeholder="请输入可见商品描述"
                      type="textarea"
                      rows="6"
                    />
                  </el-form-item>
                </el-col>
              </el-col>
            </el-col>
            <!-- <el-col>
              <el-form-item v-if="!isReadonly">
                <el-button
                  @click="submitForm"
                  type="primary"
                  :disabled="isReadonly"
                >
                  提交
                </el-button>
              </el-form-item>
            </el-col> -->
            <!-- </el-row> -->
          </el-form>
        </el-col>
      </el-row>
    </div>
    <SelectSellingware
      v-if="dialogFlag"
      :open="dialogFlag"
      :single="false"
      :get-category-request="SellingAPI.getCategory"
      :get-page-request="SellingAPI.getList"
       :selection="JSON.parse(JSON.stringify(goodsList))"
      @select="saveGoods"
      @close="dialogFlag = false"
    />
    <SelectStaff
      v-if="dialogOpen"
      :open="dialogOpen"
      :defaultCodes="userList.map((item) => item.userId)"
      @close="dialogOpen = false"
      @add="saveUser"
    ></SelectStaff>
  </div>
</template>

<script setup>
import { WareAPI, SellingAPI } from '@api/index'
import { ElMessage, ElButton } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import SelectStaff from '@qiyin/components/SelectStaff'
import { useReload, useBottomBar } from '@qiyin/hooks'
import { afterSubmit } from '@/hooks'
import { arrayToTree, addPropertyToTree } from '@/utils/dataProcess'
import SelectSellingware from '@qiyin/components/SelectSellingware/index.vue'
const router = useRouter()
const title = reactive({
  ManageVisible: '新增用户商品可见',
  ManageEdit: '用户商品可见编辑',
  ManageDetail: '用户商品可见详情'
})
const useSubmit = afterSubmit()
const route = useRoute()
const dialogFlag = ref(false)
const goodsList = ref([])
const initLoading = ref(false)
const userList = ref([])
const cateProduct = ref([])
const productList = ref([])
const cateList = ref([])
const dialogOpen = ref(false)
const submitLoading = ref(false)
const props = defineProps({
  showSubmit: {
    type: Boolean,
    default: false
  }
})
const data = reactive({
  form: {
    visibleId: 0,
    createUser: '',
    isDefault: 0,
    waresList: '',
    visibleName: '',
    visibleDesc: '',
    curStatus: 0,
    isDel: 0,
    createTime: '',
    updateTime: '',
    wareNameList: ''
  },
  rules: {
    visibleName: [
      { required: true, message: '可见名称不能为空', trigger: 'blur' }
    ],
    waresList: [
      {
        required: true,
        trigger: 'blur',
        asyncValidator: (rule, value) => {
          return new Promise((resolve, reject) => {
            if (!goodsList.value.length) {
              reject('商品列表不能为空') // reject with error message
            } else {
              resolve()
            }
          })
        }
      }
    ]
  }
})

const emit = defineEmits(['on-submit'])

const isEdit = computed(() => route.name === 'ManageEdit')
const isReadonly = computed(() => route.name === 'ManageDetail')

const userRef = ref()
const category = ref([])

const { form, rules } = toRefs(data)

/** 删除商品  */
const delWare = (i) => {
  goodsList.value.splice(i, 1)
}

const saveGoods = (data, cate) => {
  cateProduct.value = changeCate(data)
  category.value = cate
  goodsList.value = data
  dialogFlag.value = false
}

/** 提交按钮 */
function submitForm() {
  userRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      const run = isEdit.value
        ? WareAPI.updateVisibleWares
        : WareAPI.addVisibleWares
      run({
        ...form.value,
        waresList: goodsList.value.map((val) => val.sellingWareCode).join(','),
        relUserIdList: userList.value.map((val) => val.userId),
        wareNameList: goodsList.value
          .map((val) => val.sellingWareName)
          .join(','),
        category: null
        // category: category.value
        //   .filter((item) => item.allSelect)
        //   .map((val) => val.code)
      })
        .then((response) => {
          ElMessage.success('提交成功')
          if (props.showSubmit) {
            emit('on-submit')
          } else {
            useSubmit({ to: 'ManageList' })
          }
          submitLoading.value = false
          // useSubmit({ to: 'Manage' })
        })
        .catch((e) => {
          submitLoading.value = false
        })
    }
  })
}

/** 查询用户列表 */
async function init() {
  initLoading.value = true
  await getProductList()
  await getCate()
  if (route.query?.visibleId) {
    const res = await WareAPI.getVisibleWaresDetails({
      id: Number(route.query.visibleId)
    })
    Object.assign(form.value, res.data)
    category.value = res.data.category
    goodsList.value = res.data.sellingWareList
    cateProduct.value = changeCate(goodsList.value)
    console.log(cateProduct.value, 88)
    userList.value = Object.keys(res.data.relUserMap).map((item) => {
      return {
        userId: item,
        userName: res.data.relUserMap[item]
      }
    })
  }

  initLoading.value = false
}
useReload('visibleId', init)
const saveUser = (data) => {
  userList.value = data
  dialogOpen.value = false
}
const delUser = (item) => {
  userList.value = userList.value.filter((val) => val.userId !== item.userId)
}
const changeCate = (val) => {
  const categoryArr = val.reduce((acc, item) => {
    const cateCode = item.sellingWareCateCode

    const rootCateCode = findRootCate(cateCode)
    console.log(rootCateCode, 88)
    const existingIndex = acc.findIndex(
      (group) => group.cateCode === rootCateCode
    )
    if (existingIndex === -1) {
      acc.push({
        cateCode: rootCateCode,
        cateName: rootCateCode.cateName,
        products: [item]
      })
    } else {
      acc[existingIndex].products.push(item)
    }
    return acc
  }, [])
  categoryArr.forEach(async (item) => {
    if (!item.productList) {
      let arr = getChildrenCateCodes(item.cateCode.sellingWareCateCode)
      let array = []

      productList.value.forEach((product) => {
        let index = arr.findIndex((i) => i == product.sellingWareCateCode)
        if (index != -1) {
          array.push(product)
        }
      })
      item.productList = array
    }
  })
  return categoryArr
}
const getChildrenCateCodes = (cateProductCode) => {
  const result = []
  const findChildren = (node) => {
    result.push(node.sellingWareCateCode)
    node.children.forEach((child) => {
      findChildren(child)
    })
  }
  cateList.value.forEach((node) => {
    if (node.sellingWareCateCode === cateProductCode) {
      findChildren(node)
    }
  })
  return result
}

const getCate = async () => {
  const res = await SellingAPI.getCategory({})
  const tree = arrayToTree(res.data, 'sellingWareCateCode')
  addPropertyToTree(tree, 'cateName', 'sellingWareCateCode')
  cateList.value = tree
  console.log(cateList.value, 444)
}
const getProductList = async () => {
  const res = await SellingAPI.getList({
    category: [],
    code: '',
    conditions: '',
    page: 1,
    pageSize: 99999
  })
  if (res.code === 200) {
    productList.value = res.data.records
  }
}
const delProduct = (val, index) => {
  if (onlyready.value) return
  goodsList.value = goodsList.value.filter(
    (i) => i.sellingWareCode !== val.sellingWareCode
  )
  cateProduct.value[index].products = cateProduct.value[index].products.filter(
    (i) => i.sellingWareCode !== val.sellingWareCode
  )
}
const delList = () => {
  const codes = selection.value.map((item) => item.sellingWareCode)
  goodsList.value = goodsList.value.filter(
    (item) => !codes.includes(item.sellingWareCode)
  )
  selection.value = []
  ElMessage.success('删除成功')
}

const delCate = (i) => {
  cateProduct.value[i].products.forEach((item) => {
    goodsList.value = goodsList.value.filter(
      (i) => i.sellingWareCode !== item.sellingWareCode
    )
  })
  cateProduct.value.splice(i, 1)
}
const changeProduct = (val, i, product) => {
  if (val) {
    goodsList.value.push(product)
    cateProduct.value[i].products.push(product)
  } else {
    goodsList.value = goodsList.value.filter(
      (i) => i.sellingWareCode != product.sellingWareCode
    )
    cateProduct.value[i].products = cateProduct.value[i].products.filter(
      (i) => i.sellingWareCode != product.sellingWareCode
    )
  }
}
const findRootCate = (code) => {
  const find = (currentCode) => {
    // 深度优先搜索查找当前分类
    const findCate = (list, code) => {
      for (const cate of list) {
        if (cate.sellingWareCateCode === code) {
          return cate
        }
        if (cate.children && cate.children.length > 0) {
          const found = findCate(cate.children, code)
          if (found) return found
        }
      }
      return null
    }

    // 查找当前分类
    const currentCate = findCate(cateList.value, currentCode)
    if (!currentCate) return null

    // 如果当前分类没有父分类，返回当前分类
    if (currentCate.parentCateCode === '') {
      return currentCate
    }

    // 递归查找父分类
    const parentCate = findCate(cateList.value, currentCate.parentCateCode)

    // 如果父分类存在，继续递归查找
    if (parentCate) {
      return find(parentCate.sellingWareCateCode)
    }

    // 如果父分类不存在，返回当前分类
    return currentCate
  }
  return find(code)
}
useBottomBar((h) => {
  return route.name === 'ManageDetail'
    ? null
    : h('div', {}, [
        h(
          ElButton,
          {
            type: 'primary',
            loading: submitLoading.value,
            onClick() {
              submitForm()
            }
          },
          { default: () => '提交' }
        )
      ])
})

init()
</script>
<style scoped>
.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 128px;
  height: 128px;
  text-align: center;
}
.ware {
  text-align: center;
  font-size: 12px;
  position: relative;
  margin-right: 10px;

  .del {
    right: -10px;
    top: -10px;
  }

  .desc {
    margin-left: 5px;
    padding-right: 5px;
    width: 98%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    /* 或 nowrap, 这取决于你想要省略的文本是否换行 */
  }
}
</style>
