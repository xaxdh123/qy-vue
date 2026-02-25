<template>
  <div class="app-container">
    <div v-if="initLoading" class="w-9/12 mx-auto">
      <el-skeleton :rows="17" animated />
    </div>
    <div v-else>
      <div class="flex items-center w-9/12 mx-auto">
        <router-link
          v-if="!props.showSubmit"
          :to="{ path: 'user' }"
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
              <el-col>
                <el-form-item label="商品列表" prop="waresList">
                  <div class="grid grid-cols-5 gap-4 wareShop">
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
                        <!-- <img
                          v-if="!isReadonly"
                          class="del absolute w-[25px] h-[25px] -top-2 -right-2 z-100 cursor-pointer"
                          src="@/assets/images/del.png"
                          alt=""
                          @click="delWare(index)"
                        /> -->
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
            <el-col>
              <el-form-item v-if="!isReadonly">
                <el-button
                  @click="submitForm"
                  type="primary"
                  :disabled="isReadonly"
                >
                  提交
                </el-button>
              </el-form-item>
            </el-col>
            <!-- </el-row> -->
          </el-form>
        </el-col>
      </el-row>
    </div>
    <selectShop
      v-if="dialogFlag"
      :open="dialogFlag"
      :selection="JSON.parse(JSON.stringify(goodsList))"
      :selectCate="category"
      @close="dialogFlag = false"
      @add-attribute="saveGoods"
    ></selectShop>
  </div>
</template>

<script setup>
import { AdminAPI } from '@api/index'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'

import selectShop from '@/components/selectShop'
import { useReload } from '@qiyin/hooks'

const router = useRouter()
const title = reactive({
  ManageVisible: '新增用户商品可见',
  ManageEdit: '用户商品可见编辑',
  ManageDetail: '用户商品可见详情'
})

const route = useRoute()
const dialogFlag = ref(false)
const goodsList = ref([])
const initLoading = ref(false)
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
  category.value = cate
  goodsList.value = data
  dialogFlag.value = false
}

/** 提交按钮 */
function submitForm() {
  userRef.value.validate((valid) => {
    console.log(category.value)
    if (valid) {
      const run = isEdit.value
        ? AdminAPI.updateUserVisibleWares
        : AdminAPI.addUserVisibleWares
      run({
        ...form.value,
        waresList: goodsList.value.map((val) => val.sellingWareCode).join(','),
        wareNameList: goodsList.value
          .map((val) => val.sellingWareName)
          .join(','),
        category: null
        // category: category.value
        //   .filter((item) => item.allSelect)
        //   .map((val) => val.code)
      }).then((response) => {
        ElMessage.success('提交成功')
        if (props.showSubmit) {
          emit('on-submit')
        } else {
          router.push({ name: 'Manage' })
        }

        // useSubmit({ to: 'Manage' })
      })
    }
  })
}

/** 查询用户列表 */
async function init() {
  initLoading.value = true
  if (route.query?.visibleId) {
    const res = await AdminAPI.getVisibleWaresDetails({
      code: Number(route.query.visibleId)
    })
    Object.assign(form.value, res.data)
    category.value = res.data.category
    goodsList.value = res.data.sellingWareList
  }

  initLoading.value = false
}
useReload('visibleId', init)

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
