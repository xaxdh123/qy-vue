<template>
  <span @click="setTemplate"> 报价模板 </span>
</template>

<script setup lang="jsx">
import { GlobalAPI, QuoteAPI } from '@/api/__generated__'
import qyDialog from '@qiyin/components/qyDialog'
import { useCreateInstance, useMessage } from '@qiyin/hooks'
import { copy } from '@qiyin/utils'
import to from 'await-to-js'
import { ElMessage, ElTreeSelect } from 'element-plus'
import { useRoute } from 'vue-router'

const props = defineProps([
  'quoteTemplate',
  'standardTemplate',
  'categories',
  'defaultTemplate',
  'defaultStandardTemplate',
  'quoteDataType'
])
const emit = defineEmits(['set-template', 'set-standard-template'])
const msg = useMessage()
const route = useRoute()

const createInstance = useCreateInstance()

async function setTemplate() {
  if (props.quoteDataType === 'qy') {
    await setQuoteTemplate()
  } else {
    await setStandardTempalte()
  }
}

async function setQuoteTemplate() {
  const template = ref(props.quoteTemplate)
  const syncLoading = ref(false)
  const info =
    '横线以下内容不会复制，如果需要组合字段，则使用以下方式：${表达式}，例如：单个体积其表达式为：$[volume]/$[count]，则只需在文本中加入：单个体积；${$[volume]/$[count]}'
  const { destroy } = createInstance(
    <qyDialog
      title="报价模板"
      model-value={true}
      top="25px"
      layout={false}
      append-to-body
      align-center
      width="90vw"
      onCancel={() => destroy()}
      onConfirm={() => {
        handleSetTemplate()
        destroy()
      }}
    >
      {{
        default: () => {
          return (
            <div>
              <div class="flex text-center items-center justify-start flex-wrap sm:grid sm:grid-cols-4">
                {[
                  { label: '产品名', value: 'name' },
                  { label: '报价单', value: 'quoteSnapshotCode' },
                  { label: '尺寸', value: 'size' },
                  { label: '规格参数', value: 'specParams' },
                  { label: '材质', value: 'mate' },
                  { label: '部件', value: 'widget' },
                  { label: '款数', value: 'ks' },
                  { label: '数量', value: 'count' },
                  { label: '工艺', value: 'craft' },
                  { label: '小计', value: 'price' },
                  { label: '单价', value: 'fee' },
                  { label: '拼板方式', value: 'combType' },
                  { label: '生产方式', value: 'produceType' },
                  { label: '不含税单价', value: 'noTaxFee' },
                  { label: '含税价', value: 'amount' },
                  { label: '不含税价', value: 'noTaxAmount' },
                  { label: '重量', value: 'weight' },
                  { label: '体积', value: 'volume' },
                  { label: '运费', value: 'freight' },
                  { label: '其他费用', value: 'otherFee' },
                  { label: '预计发货时间', value: 'deliveryTime' }
                ].map((item) => {
                  return (
                    <div
                      class="basis-[9.5%] mr-1 mb-1 cursor-pointer"
                      onClick={() => {
                        copy(`$[${item.value}]`)
                        msg('mouse', '复制成功')
                      }}
                    >
                      <div class="text-gray-500">{item.label}</div>
                      <div class="font-extrabold bg-blue-100 text-blue-400 px-2 py-1 rounded text-xs">
                        {item.value}
                      </div>
                    </div>
                  )
                })}
              </div>

              <ElInput
                v-loading={syncLoading.value}
                class="mt-2"
                v-model={template.value}
                type="textarea"
                rows={15}
              ></ElInput>
              <div class="text-gray-400 bg-gray-100 px-4 py-2 mt-2 text-xs rounded">
                {info}
              </div>
            </div>
          )
        },
        footer: ({ layoutsNode }) => {
          return (
            <div>
              <ElButton
                type="success"
                plain
                loading={syncLoading.value}
                onClick={async () => {
                  syncLoading.value = true
                  const [err, res] = await to(GlobalAPI.getGlobalList([99]))
                  if (!err) {
                    const target = res.data.find(
                      (i) => i.globalKey === route.query.code
                    )
                    if (!target) {
                      template.value = res.data.find(
                        (i) => i.globalKey === 'GC_QUO_M_DEF'
                      ).globalValue
                    } else {
                      template.value = target.globalValue
                    }
                  }
                  syncLoading.value = false
                }}
              >
                拉取线上模板
              </ElButton>
              <ElButton
                type="primary"
                plain
                onClick={() => {
                  template.value = props.defaultTemplate
                }}
              >
                默认模板
              </ElButton>
              <ElButton
                type="warning"
                plain
                loading={syncLoading.value}
                onClick={async () => {
                  const cates = []
                  const allCate = []
                  const treeSelect = ref()
                  const saveLoading = ref(false)
                  function trans(c, list) {
                    let temp = {
                      label: c.cateName,
                      value: c.sellingWareCateCode,
                      children: []
                    }
                    list.push(temp)
                    allCate.push(c)
                    if (c?.children?.length) {
                      for (const item of c?.children) {
                        trans(item, temp.children)
                      }
                    }
                  }
                  for (const item of props.categories) {
                    trans(item, cates)
                  }

                  const { destroy: d } = createInstance(
                    <qyDialog
                      width={500}
                      title="保存至分类"
                      confirm-props={computed(() => ({
                        loading: saveLoading.value
                      }))}
                      onCancel={() => d()}
                      onConfirm={async () => {
                        if (!treeSelect.value?.length) return
                        const items = []
                        function trans(i) {
                          for (const item of i) {
                            if (item?.children?.length) {
                              trans(item.children)
                            } else {
                              items.push(...item.sellingWare)
                            }
                          }
                        }
                        trans(
                          allCate.filter((i) =>
                            treeSelect.value.includes(i.sellingWareCateCode)
                          )
                        )
                        saveLoading.value = true
                        const res = await Promise.all(
                          items.map((item) => {
                            return new Promise(async (resolve, reject) => {
                              const [err, res] = await to(
                                QuoteAPI.cacheUserCommodity({
                                  key: `templateCache:${item.sellingWareCode}`,
                                  cacheList: [
                                    { sellingWareCateName: template.value }
                                  ]
                                })
                              )
                              if (!err) resolve()
                              else reject()
                            })
                          })
                        )
                        saveLoading.value = false
                        ElMessage.success('已保存模板至对应分类下产品')
                        if (
                          items
                            .map((i) => i.sellingWareCode)
                            .includes(route.query.code)
                        ) {
                          emit('set-template', template.value)
                        }
                        d()
                      }}
                    >
                      <ElForm inline>
                        <ElFormItem label="分类">
                          <ElTreeSelect
                            multiple
                            v-model={treeSelect.value}
                            style="width:400px"
                            data={cates}
                            clearable
                            placeholder="请选择分类"
                            check-strictly
                            render-after-expand={false}
                          />
                        </ElFormItem>
                      </ElForm>
                    </qyDialog>
                  )
                }}
              >
                保存至分类
              </ElButton>
              {layoutsNode[0]}
              {layoutsNode[1]}
            </div>
          )
        }
      }}
    </qyDialog>
  )

  async function handleSetTemplate() {
    const [err, res] = await to(
      QuoteAPI.cacheUserCommodity({
        key: `templateCache:${route.query.code}`,
        cacheList: [{ sellingWareCateName: template.value }]
      })
    )
    emit('set-template', template.value)
  }
}

async function setStandardTempalte() {
  const template = ref(props.standardTemplate)
  const syncLoading = ref(false)
  const info =
    '横线以下内容不会复制，如果需要组合字段，则使用以下方式：${表达式}，例如：单个体积其表达式为：$[volume]/$[count]，则只需在文本中加入：单个体积；${$[volume]/$[count]}'

  const { destroy } = createInstance(
    <qyDialog
      title="标准报价模板"
      model-value={true}
      top="25px"
      layout={false}
      append-to-body
      align-center
      width="90vw"
      onCancel={() => destroy()}
      onConfirm={() => {
        handleSetTemplate()
        destroy()
      }}
    >
      {{
        default: () => {
          return (
            <div>
              <div class="flex text-center items-center justify-start flex-wrap sm:grid sm:grid-cols-4">
                {[
                  { label: '产品名', value: 'name' },
                  { label: '报价单', value: 'quoteSnapshotCode' },
                  { label: '尺寸', value: 'size' },
                  { label: '规格参数', value: 'specParams' },
                  { label: '材质', value: 'mate' },
                  { label: '部件', value: 'widget' },
                  { label: '款数', value: 'ks' },
                  { label: '数量', value: 'count' },
                  { label: '工艺', value: 'craft' },
                  { label: '小计', value: 'price' },
                  { label: '单价', value: 'fee' },
                  { label: '拼板方式', value: 'combType' },
                  { label: '生产方式', value: 'produceType' },
                  { label: '不含税单价', value: 'noTaxFee' },
                  { label: '含税价', value: 'amount' },
                  { label: '不含税价', value: 'noTaxAmount' },
                  { label: '重量', value: 'weight' },
                  { label: '其他费用', value: 'otherFee' },
                  { label: '预计发货时间', value: 'deliveryTime' }
                ].map((item) => {
                  return (
                    <div
                      class="basis-[9.5%] mr-1 mb-1 cursor-pointer"
                      onClick={() => {
                        copy(`$[${item.value}]`)
                        msg('mouse', '复制成功')
                      }}
                    >
                      <div class="text-gray-500">{item.label}</div>
                      <div class="font-extrabold bg-blue-100 text-blue-400 px-2 py-1 rounded text-xs">
                        {item.value}
                      </div>
                    </div>
                  )
                })}
              </div>

              <ElInput
                v-loading={syncLoading.value}
                class="mt-2"
                v-model={template.value}
                type="textarea"
                rows={15}
              ></ElInput>
              <div class="text-gray-400 bg-gray-100 px-4 py-2 mt-2 text-xs rounded">
                {info}
              </div>
            </div>
          )
        },
        footer: ({ layoutsNode }) => {
          return (
            <div>
              <ElButton
                type="success"
                plain
                loading={syncLoading.value}
                onClick={async () => {
                  syncLoading.value = true
                  const [err, res] = await to(GlobalAPI.getGlobalList([99]))
                  if (!err) {
                    const target = res.data.find(
                      (i) => i.globalKey === route.query.code
                    )
                    if (!target) {
                      template.value = res.data.find(
                        (i) => i.globalKey === 'GC_QUO_M_STA'
                      ).globalValue
                    } else {
                      template.value = target.globalValue
                    }
                  }
                  syncLoading.value = false
                }}
              >
                拉取线上模板
              </ElButton>
              <ElButton
                type="primary"
                plain
                onClick={() => {
                  template.value = props.defaultStandardTemplate
                }}
              >
                默认模板
              </ElButton>
              <ElButton
                type="warning"
                plain
                loading={syncLoading.value}
                onClick={async () => {
                  const cates = []
                  const allCate = []
                  const treeSelect = ref()
                  const saveLoading = ref(false)
                  function trans(c, list) {
                    let temp = {
                      label: c.cateName,
                      value: c.sellingWareCateCode,
                      children: []
                    }
                    list.push(temp)
                    allCate.push(c)
                    if (c?.children?.length) {
                      for (const item of c?.children) {
                        trans(item, temp.children)
                      }
                    }
                  }
                  for (const item of props.categories) {
                    trans(item, cates)
                  }

                  const { destroy: d } = createInstance(
                    <qyDialog
                      width={500}
                      title="保存至分类"
                      confirm-props={computed(() => ({
                        loading: saveLoading.value
                      }))}
                      onCancel={() => d()}
                      onConfirm={async () => {
                        if (!treeSelect.value?.length) return
                        const items = []
                        function trans(i) {
                          for (const item of i) {
                            if (item?.children?.length) {
                              trans(item.children)
                            } else {
                              items.push(...item.sellingWare)
                            }
                          }
                        }
                        trans(
                          allCate.filter((i) =>
                            treeSelect.value.includes(i.sellingWareCateCode)
                          )
                        )
                        saveLoading.value = true
                        const res = await Promise.all(
                          items.map((item) => {
                            return new Promise(async (resolve, reject) => {
                              const [err, res] = await to(
                                QuoteAPI.cacheUserCommodity({
                                  key: `standardTemplateCache:${item.sellingWareCode}`,
                                  cacheList: [
                                    { sellingWareCateName: template.value }
                                  ]
                                })
                              )
                              if (!err) resolve()
                              else reject()
                            })
                          })
                        )
                        saveLoading.value = false
                        ElMessage.success('已保存模板至对应分类下产品')
                        if (
                          items
                            .map((i) => i.sellingWareCode)
                            .includes(route.query.code)
                        ) {
                          emit('set-standard-template', template.value)
                        }
                        d()
                      }}
                    >
                      <ElForm inline>
                        <ElFormItem label="分类">
                          <ElTreeSelect
                            multiple
                            v-model={treeSelect.value}
                            style="width:400px"
                            data={cates}
                            clearable
                            placeholder="请选择分类"
                            check-strictly
                            render-after-expand={false}
                          />
                        </ElFormItem>
                      </ElForm>
                    </qyDialog>
                  )
                }}
              >
                保存至分类
              </ElButton>
              {layoutsNode[0]}
              {layoutsNode[1]}
            </div>
          )
        }
      }}
    </qyDialog>
  )

  async function handleSetTemplate() {
    const [err, res] = await to(
      QuoteAPI.cacheUserCommodity({
        key: `standardTemplateCache:${route.query.code}`,
        cacheList: [{ sellingWareCateName: template.value }]
      })
    )
    emit('set-standard-template', template.value)
  }
}
</script>
