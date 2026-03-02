<template v-if="props.open">
  <qy-dialog
    :model-value="!!props.open"
    width="1050px"
    top="20px"
    :layout="false"
    title="拼版指导"
    destroy-on-close
    append-to-body
    align-center
    draggable
    @closed="handleClosed"
  >
    <div>
      <img class="w-full" :src="img" alt="" />
    </div>
  </qy-dialog>
</template>
<script setup lang="jsx">
import qyDialog from "@qiyin/components/qyDialog";
// import { QuoteAPI } from '@api/index'
import to from "await-to-js";

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  widgetHeader: {
    type: Object,
    default: null,
  },
});
const img = ref();

const emit = defineEmits(["close"]);

async function init() {
  const rectType = props.widgetHeader.intermediateBoxList.find(
    (i) => i.basicAttrCode === "specType"
  );
  const [err, res] = await to(
    QuoteAPI.getImage(
      {
        result: {
          paint: props.widgetHeader.resultPaintUrl,
        },
        rectType: rectType?.basicAttrValue ?? "",
      },
      {
        responseType: "blob",
      }
    )
  );

  var reader = new FileReader();

  // 当读取完成时触发的事件处理程序
  reader.onload = function (event) {
    // event.target.result 包含转换后的 Base64 字符串
    var base64String = event.target.result;
    img.value = base64String;
  };
  reader.readAsDataURL(res);
}

// init()
// const imgUrl = computed(
//   () =>
//     `${import.meta.env.VITE_APP_ACTUAL_API}/quote/image?imagePath=${
//       props.widgetHeader.resultPaintUrl
//     }`
// )

function handleClosed() {
  emit("close");
}
</script>
