<template v-if="props.open">
  <qy-dialog
    :model-value="!!props.open"
    width="90vw"
    title="拼版方式列表"
    destroy-on-close
    append-to-body
    :layout="false"
    align-center
    draggable
    @closed="handleClosed"
  >
    <div>
      <div v-for="(comb, index) in props.data.widgetCombs" class="mb-2">
        <div class="border border-solid border-gray-200 p-2 text-xl text-center">
          组合方式 {{ index + 1 }}
        </div>
        <div>
          <div
            class="mx-10"
            v-for="([code, item], itemIndex) in Object.entries(comb).filter((i) => i[1])"
          >
            <div
              class="relative border border-solid border-gray-200 p-2 text-lg text-center mt-2"
            >
              <span>
                组合 {{ itemIndex + 1 }}
                <span class="text-primary">
                  【{{ item[0].widgetHeaderVO.widgetGroups }}】
                </span>
              </span>
              <el-button
                link
                type="primary"
                :loading="moreLoading"
                class="!absolute right-4 top-3"
                @click="more(item[0].widgetMoreBoxCacheKey)"
              >
                查看更多</el-button
              >
            </div>
            <div>
              <ItemComponent :product="item" :default-expand-all="false" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </qy-dialog>
  <qy-dialog
    :model-value="!!widgetMoreBoxMap"
    width="90vw"
    title="更多组合"
    destroy-on-close
    append-to-body
    :layout="false"
    align-center
    draggable
    @closed="widgetMoreBoxMap = null"
  >
    <div>
      <div v-for="[key, item] in Object.entries(widgetMoreBoxMap)" class="mb-2">
        <div class="border border-solid border-gray-200 p-2 text-xl text-center">
          {{ item[0].widgetHeaderVO.widgetName }} 【{{ key }}】
        </div>
        <div>
          <ItemComponent :product="item" />
        </div>
      </div>
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx" name="CombList">
import { useCol } from "@qiyin/hooks";
import ItemComponent from "../item";
import to from "await-to-js";
// import { QuoteAPI } from '@api/index'
import qyDialog from "@qiyin/components/qyDialog";

const emit = defineEmits(["close"]);
const combCacheKey = inject("combCacheKey");

const moreLoading = ref(false);
const widgetMoreBoxMap = ref();

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
    default: null,
  },
});

// async function more(widgetMoreBoxCacheKey) {
//   moreLoading.value = true
//   const [err, res] = await to(
//     QuoteAPI.getWidgetMoreBoxList({
//       cacheKey: widgetMoreBoxCacheKey
//     })
//   )
//   if (!err) {
//     widgetMoreBoxMap.value = res.data
//   }
//   moreLoading.value = false
// }

function handleClosed() {
  emit("close");
}
</script>
